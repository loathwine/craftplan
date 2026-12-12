// Shared AI sandbox: builder primitives + Claude CLI wrapper.
// Used by both the bot (chat builds) and the server (per-task structures).
import { spawn, spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { Block } from '../public/js/Textures.js';

// Single source of truth: every block defined in Textures.js except BEDROCK
// (world floor, not placeable).
const BUILD_BLOCKS = Object.fromEntries(Object.entries(Block).filter(([k]) => k !== 'BEDROCK'));
const VALID_BLOCKS = new Set(Object.values(BUILD_BLOCKS));
const DEFAULT_MAX_BLOCKS = 5000;
// Raw collection cap: runaway-loop protection only. The *budget* (maxBlocks)
// is applied to SOLID blocks after dedup in runSandbox — if it were applied
// to raw ops in collection order, a site-clearing AIR pass would eat the
// whole cap before the build started (cathedral June 2026: three runs in a
// row returned exactly budget×AIR, 0 solid, because the model opened with
// cube(...AIR) over the footprint and everything after was truncated).
const RAW_OP_CAP = 400000;

export const SANDBOX_API_DOC = `AVAILABLE FUNCTIONS:
  block(x, y, z, id)                           single block
  cube(x1, y1, z1, x2, y2, z2, id)             filled box (inclusive both ends)
  hollowCube(x1, y1, z1, x2, y2, z2, id)       box shell (edges) only
  sphere(cx, cy, cz, radius, id)               filled sphere
  hollowSphere(cx, cy, cz, radius, id)         sphere shell
  cylinder(cx, cy, cz, radius, height, id)     vertical cylinder (grows +Y)
  hollowCylinder(cx, cy, cz, radius, height, id)
  line(x1, y1, z1, x2, y2, z2, id)             line of blocks
  disk(cx, cy, cz, radius, id)                 filled flat disk at Y=cy

BLOCK CONSTANTS (use the names):
  AIR — placing AIR DELETES the block at that position. Use to clear trees, dig caves, carve windows.
  Natural: GRASS, DIRT, STONE (gray), COBBLE, OAK_LOG (brown bark), LEAVES (green), SAND (pale tan),
           PLANKS (light wood), BRICK (red-brown), SNOW (white), ICE (pale cyan, translucent), GLASS (clear)
  Colors (matte, saturated): WHITE, LIGHT_GRAY, GRAY, BLACK, RED, ORANGE, YELLOW, LIME, GREEN,
           CYAN, LIGHT_BLUE, BLUE, PURPLE, MAGENTA, PINK, BROWN
  Metals (shiny, reflective): GOLD, IRON (silver/steel), COPPER
  Polished: OBSIDIAN (glossy black), MARBLE (polished white)
  Liquid: WATER (translucent, glossy blue)
  Glowing (emit light — use sparingly for eyes, fire, lamps, magic): LAVA (orange), GLOWSTONE (warm
           white), NEON_RED, NEON_BLUE
  Effects (invisible, animated particles — place in open air; FIRE and ELECTRIC also emit light):
           FIRE (flames + smoke rising from that cell: torches, campfires, dragon breath, burning ruins),
           ELECTRIC (crackling lightning bolts + sparks: Pikachu, Tesla coils, magic, storms),
           STEAM (white vapor puffing up from that cell: smokestacks, chimneys, engine vents,
           pistons, kettles, geysers, hot springs)
  Note: LAVA animates (flowing crust + embers); NEON blocks throw occasional sparks.
  Effects are VERY bright and each cell already spawns a long bolt / tall flame. Use ELECTRIC in
  3–12 cells total, STEAM in at most ~20 cells and FIRE in at most ~40 cells; never fill lines or volumes with them, or the
  glow swallows the build and the subject becomes unreadable.

Color guide: pick the closest real color — yellow → YELLOW, blue suit → BLUE, black armor → BLACK,
purple → PURPLE. Metal/armor/blades → IRON or GOLD, water → WATER, fire/lava → LAVA/ORANGE,
glowing eyes/energy → NEON_RED / NEON_BLUE / GLOWSTONE.

Math is available. You can define local helper functions.`;

const RUNNER = fileURLToPath(new URL('./sandbox-runner.mjs', import.meta.url));

// Run generated code in a throwaway child process (see sandbox-runner.mjs for
// why) and return the raw op list [{x,y,z,block}, ...] in emit order. Invalid
// ids are included; runSandbox filters them.
function collectOps(code, timeoutMs) {
  const r = spawnSync(process.execPath, [
    '--max-old-space-size=768',
    RUNNER,
    JSON.stringify({ rawCap: RAW_OP_CAP, blocks: BUILD_BLOCKS, timeoutMs }),
  ], {
    input: code,
    timeout: timeoutMs + 5000,     // backstop if the in-process vm timeout can't fire
    killSignal: 'SIGKILL',
    maxBuffer: 16 * RAW_OP_CAP + 4096,
    env: {},                       // nothing from the server's environment
    stdio: ['pipe', 'pipe', 'ignore'],
  });
  if (r.error) {
    throw new Error(r.error.code === 'ETIMEDOUT'
      ? `Script execution timed out after ${timeoutMs}ms`
      : `sandbox failed to run: ${r.error.message}`);
  }
  if (r.status === 3) {
    let info = {};
    try { info = JSON.parse(r.stdout.toString('utf8')); } catch { /* fall through */ }
    const err = new Error(info.message || 'sandbox error');
    err.name = info.name || 'Error';
    throw err;
  }
  if (r.status !== 0) {
    throw new Error(`sandbox crashed (${r.signal || `exit ${r.status}`}) — out of memory?`);
  }
  const buf = r.stdout;
  const ops = new Array(buf.length >> 4);
  for (let i = 0, j = 0; j < ops.length; i += 16, j++) {
    ops[j] = { x: buf.readInt32LE(i), y: buf.readInt32LE(i + 4), z: buf.readInt32LE(i + 8), block: buf.readInt32LE(i + 12) };
  }
  return ops;
}

export function extractCode(stdout) {
  const fence = stdout.match(/```(?:javascript|js)?\s*([\s\S]*?)```/);
  let code = fence ? fence[1].trim() : stdout.trim();
  // No fence: models sometimes narrate a sentence before the code
  // (e.g. "No stray file was created. Here's the Kirby build:\n\nconst ...").
  // Feeding that prose to the vm is a SyntaxError, so when the text doesn't
  // already start with code, drop leading lines up to the first line that
  // begins a JS statement (declaration, control flow, comment, or a call like
  // block(/cube(). If nothing looks like code, leave it be so it fails loudly.
  if (!fence) {
    const codeStart = /^\s*(?:\/\/|\/\*|export |const |let |var |function |async |for\s*\(|while\s*\(|if\s*\(|switch\s*\(|do\b|return\b|[A-Za-z_$][\w$.]*\s*\(|[{}[\]])/;
    const lines = code.split('\n');
    let i = 0;
    while (i < lines.length && !codeStart.test(lines[i])) i++;
    if (i > 0 && i < lines.length) code = lines.slice(i).join('\n').trim();
  }
  // The sandbox is a plain vm context, not an ES module. Models sometimes
  // prefix `export const meta = ...` (bleeding in the workflow-script
  // convention) or `export function`, which is a SyntaxError here. Strip
  // the leading `export ` token; the declaration itself stays valid.
  code = code.replace(/^[ \t]*export[ \t]+/gm, '');
  return code;
}

export function runSandbox(code, opts = {}) {
  const { maxX = 22, maxZ = 22, maxY = 40, minY = 0, maxBlocks = DEFAULT_MAX_BLOCKS } = opts;
  const ops = collectOps(code, opts.sandboxTimeoutMs ?? 10000);
  const inBounds = ops
    .filter(op => VALID_BLOCKS.has(op.block))
    .filter(op => Math.abs(op.x) <= maxX && Math.abs(op.z) <= maxZ && op.y >= minY && op.y <= maxY);
  // Last write per coordinate wins, same as placing the ops in a world.
  // Keeps op order (the survivor stays at its final write's position in
  // the stream) so throttled/animated replay still builds sensibly.
  const lastWrite = new Map();
  inBounds.forEach((op, i) => lastWrite.set(`${op.x},${op.y},${op.z}`, i));
  const result = [];
  let solids = 0;
  for (let i = 0; i < inBounds.length; i++) {
    const op = inBounds[i];
    if (lastWrite.get(`${op.x},${op.y},${op.z}`) !== i) continue;
    if (op.block !== 0) {
      if (solids >= maxBlocks) continue; // budget counts solids only; AIR is free
      solids++;
    }
    result.push(op);
  }
  return result;
}

// effort='max' is the right default — see the A/B note in scripts/cache-plan.mjs
// (lower levels produce shorter code that often emits AIR-only or sparse builds).
export function callClaude(prompt, model = 'claude-opus-4-8', timeoutMs = 360000, effort = 'max') {
  return new Promise((resolve, reject) => {
    // --output-format json: plain -p stdout dropped the HEAD of long
    // responses (seen twice with fable-5 at xhigh — raw stdout began
    // mid-expression). The json envelope's `result` field carries the
    // complete final text.
    const args = ['-p', '--model', model, '--output-format', 'json'];
    if (effort) args.push('--effort', effort);
    const proc = spawn('claude', args, { stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '', stderr = '';
    let timer = null;
    if (timeoutMs > 0) {
      timer = setTimeout(() => { proc.kill('SIGTERM'); reject(new Error(`claude timed out after ${timeoutMs}ms`)); }, timeoutMs);
    }
    proc.stdout.on('data', d => stdout += d);
    proc.stderr.on('data', d => stderr += d);
    proc.on('error', (e) => { if (timer) clearTimeout(timer); reject(e); });
    proc.on('close', (code) => {
      if (timer) clearTimeout(timer);
      if (code !== 0) return reject(new Error(`claude exit ${code}: ${stderr.slice(0, 150)}`));
      try {
        const envelope = JSON.parse(stdout);
        if (typeof envelope.result === 'string') return resolve(envelope.result);
      } catch { /* not json (older CLI?) — fall through to raw stdout */ }
      resolve(stdout);
    });
    proc.stdin.write(prompt);
    proc.stdin.end();
  });
}

export async function planWithAI(prompt, opts = {}) {
  const stdout = await callClaude(prompt, opts.model, opts.timeoutMs, opts.effort);
  const code = extractCode(stdout);
  if (!code) throw new Error('Empty AI response');
  try {
    return { code, plan: runSandbox(code, opts) };
  } catch (e) {
    // Attach the code (and raw stdout) so callers can dump them for
    // diagnosis — a sandbox SyntaxError with no surviving artifact is
    // undebuggable without re-paying for the LLM call.
    e.llmCode = code;
    e.llmStdout = stdout;
    throw e;
  }
}
