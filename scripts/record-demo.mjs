// Headless demo recorder. Spawns a static HTTP server for ./public, drives a
// headless Chromium via CDP, calls window.__demoFrame(t) once per frame, and
// captures PNG screenshots. ffmpeg then stitches them into MP4.
//
// Run inside `nix develop .#record` so chromium + ffmpeg are on PATH.
//
// Usage:
//   nix develop .#record --command node scripts/record-demo.mjs
//   node scripts/record-demo.mjs --fps 30 --duration 10 --out demo.mp4 --width 1280 --height 720
//   node scripts/record-demo.mjs --frames 5      # POC: capture just 5 frames

import http from 'node:http';
import { createReadStream, statSync, existsSync, mkdirSync, rmSync, writeFileSync, readFileSync, renameSync, symlinkSync } from 'node:fs';
import { extname, resolve, join } from 'node:path';
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import WebSocket from 'ws';

// --- Args -------------------------------------------------------------------
const argv = (() => {
  const a = {};
  for (let i = 2; i < process.argv.length; i++) {
    const arg = process.argv[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = process.argv[i + 1];
      if (next && !next.startsWith('--')) { a[key] = next; i++; } else { a[key] = true; }
    }
  }
  return a;
})();

// FPS / DURATION default to whatever the manuscript declares; we discover
// those after the page's __demoReady fires. CLI flags still override.
const ARG_FPS      = argv.fps ? parseInt(argv.fps) : null;
const ARG_DURATION = argv.duration ? parseFloat(argv.duration) : null;
const ARG_FRAMES   = argv.frames ? parseInt(argv.frames) : null;
// --start <t> renders a single manuscript shot in isolation (e.g. dragon
// shot is t=31..42). Combine with --duration to cap how much to capture.
const ARG_START    = argv.start ? parseFloat(argv.start) : 0;
// Presets to skip flag-juggling during iteration.
//   --iter  → 854x480 @ 15fps (fast)
//   --final → 1920x1080 @ 60fps (slow, for the keeper)
const PRESET = argv.iter ? 'iter' : argv.final ? 'final' : null;
const PRESET_W = PRESET === 'iter' ? 854  : PRESET === 'final' ? 1920 : null;
const PRESET_H = PRESET === 'iter' ? 480  : PRESET === 'final' ? 1080 : null;
const PRESET_F = PRESET === 'iter' ? 15   : PRESET === 'final' ? 60   : null;
const WIDTH    = parseInt(argv.width || PRESET_W || '1280');
const HEIGHT   = parseInt(argv.height || PRESET_H || '720');
const OUT_ARG  = argv.out;
const ARCHIVE  = !!argv.archive;
const LABEL    = argv.label || (PRESET ? PRESET : '');
// When --archive (or no --out), name the output with a timestamp so prior
// recordings are preserved.
const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-'); // YYYY-MM-DD-HH-MM
const defaultName = `montage-${stamp}${LABEL ? '-' + LABEL : ''}.mp4`;
const OUT      = resolve(OUT_ARG || (ARCHIVE ? `recordings/archive/${defaultName}` : `recordings/${defaultName}`));
const LATEST   = resolve('recordings/latest.mp4');
// ffmpeg encodes here and the file is renamed into place when complete, so an
// interrupted run can never leave a truncated mp4 that "skip if exists" batch
// logic would treat as finished.
const OUT_PART = OUT.replace(/(\.[^./]+)?$/, `.part-${process.pid}$1`);
// Per-process FRAMES_DIR keeps parallel renders from clobbering each other's
// frame_NNNNN.png files. Override with --frames-dir for debugging.
const FRAMES_DIR = resolve(argv['frames-dir'] || `recordings/frames-${process.pid}`);
const KEEP     = !!argv.keep;
const NO_MP4   = !!argv['no-mp4'];

// --- Static server ----------------------------------------------------------
const PUBLIC_DIR = resolve('public');
const MIME = {
  '.html': 'text/html', '.js': 'application/javascript', '.mjs': 'application/javascript',
  '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml',
};
const staticServer = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  let filePath = join(PUBLIC_DIR, urlPath === '/' ? '/index.html' : urlPath);
  if (!filePath.startsWith(PUBLIC_DIR)) { res.statusCode = 403; res.end(); return; }
  try {
    const st = statSync(filePath);
    if (st.isDirectory()) filePath = join(filePath, 'index.html');
    const ct = MIME[extname(filePath)] || 'application/octet-stream';
    res.setHeader('Content-Type', ct);
    createReadStream(filePath).pipe(res);
  } catch (e) {
    res.statusCode = 404; res.end(`Not found: ${urlPath}`);
  }
});
const STATIC_PORT = await new Promise((r) => staticServer.listen(0, () => r(staticServer.address().port)));
// Forward shorts/orbit URL params from CLI flags. Any value not set gets
// the recorder's default behaviour.
const FORWARD_PARAMS = ['single', 'chunks', 'dur', 'orbitR', 'orbitH', 'camY', 'sweep', 'cx', 'cz', 'order', 'buildFrac', 'weather', 'cam', 'camStyle', 'promptText', 'faceAngleDeg', 'moonlight', 'fluids', 'winter', 'camVariant', 'bot', 'botColor', 'botScale', 'hideBot'];
// A single-build shot's camera move is timed by ?dur=, so --duration has to
// reach the page too or the capture length and the shot length disagree.
if (argv.single && argv.dur == null && ARG_DURATION != null) argv.dur = String(ARG_DURATION);
const extraParams = FORWARD_PARAMS
  .filter((k) => argv[k] != null)
  // Bare switches (`--winter`, `--moonlight`) mean "on"; the page tests === '1'.
  .map((k) => `${k}=${encodeURIComponent(argv[k] === true ? '1' : argv[k])}`)
  .join('&');
const PAGE_URL = `http://127.0.0.1:${STATIC_PORT}/?record=1&w=${WIDTH}&h=${HEIGHT}${extraParams ? '&' + extraParams : ''}`;
console.log(`[rec] static: http://127.0.0.1:${STATIC_PORT}`);

// --- Output dir -------------------------------------------------------------
if (existsSync(FRAMES_DIR)) rmSync(FRAMES_DIR, { recursive: true, force: true });
mkdirSync(FRAMES_DIR, { recursive: true });
mkdirSync(resolve(OUT, '..'), { recursive: true });

// --- Spawn chromium ---------------------------------------------------------
const profileDir = mkdtempSync(join(tmpdir(), 'craftplan-rec-'));
// detached: true puts chromium (and every renderer/gpu/zygote it forks) in
// its own process group, so a SIGKILL to -chrome.pid tears the whole tree
// down. Without this, killing this node script orphaned the GPU + renderer
// children, which would then spin at 100% CPU forever.
const chrome = spawn('chromium', [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--hide-scrollbars',
  '--mute-audio',
  '--disable-dev-shm-usage',
  '--no-first-run',
  '--enable-unsafe-swiftshader',
  '--use-gl=angle', '--use-angle=swiftshader',
  `--window-size=${WIDTH},${HEIGHT}`,
  // Port 0 = let chromium pick a free port (read back from DevToolsActivePort
  // below). A random fixed port occasionally collided with another browser's
  // and the recorder attached to the wrong one ("No page target found").
  '--remote-debugging-port=0',
  `--user-data-dir=${profileDir}`,
  PAGE_URL,
], { stdio: ['ignore', 'pipe', 'pipe'], detached: true });

let chromeStderr = '';
chrome.stderr.on('data', (d) => { chromeStderr += d.toString(); });
let captureDone = false;
chrome.on('exit', (code, signal) => {
  if (cleanedUp || captureDone) return;
  // Chromium dying mid-render would otherwise leave a CDP call pending
  // forever and stall the whole batch behind this process.
  console.error(`[rec] chromium exited unexpectedly (${signal || code})\n${chromeStderr.slice(-2000)}`);
  cleanup();
  process.exit(1);
});

let cleanedUp = false;
function cleanup() {
  if (cleanedUp) return;
  cleanedUp = true;
  // Kill the entire chromium process group, not just the parent. SIGKILL on
  // -pid signals every process in the group (gpu, renderer, zygote, etc.).
  try { process.kill(-chrome.pid, 'SIGKILL'); } catch {
    try { chrome.kill('SIGKILL'); } catch {}
  }
  try { staticServer.close(); } catch {}
  if (!KEEP) { try { rmSync(profileDir, { recursive: true, force: true }); } catch {} }
  // Frames are only kept on request; a failed run must not leave ~150 MB behind.
  if (!KEEP && !argv['frames-dir'] && !NO_MP4) { try { rmSync(FRAMES_DIR, { recursive: true, force: true }); } catch {} }
  try { rmSync(OUT_PART, { force: true }); } catch {}
}
process.on('SIGINT',  () => { cleanup(); process.exit(130); });
process.on('SIGTERM', () => { cleanup(); process.exit(143); });
// If anything throws past the top-level try/await, still clean up before
// crashing — otherwise the chromium tree would be orphaned.
process.on('uncaughtException', (e) => { console.error('[rec] uncaught:', e); cleanup(); process.exit(1); });
process.on('unhandledRejection', (e) => { console.error('[rec] failed:', e?.message || e); cleanup(); process.exit(1); });
process.on('exit', cleanup);

// --- Wait for CDP -----------------------------------------------------------
async function fetchJSON(url, retries = 100) {
  for (let i = 0; i < retries; i++) {
    try {
      const data = await new Promise((res, rej) => {
        const req = http.get(url, (r) => {
          let buf = '';
          r.on('data', (c) => buf += c);
          r.on('end', () => res(buf));
        });
        req.on('error', rej);
        req.setTimeout(800, () => req.destroy(new Error('timeout')));
      });
      return JSON.parse(data);
    } catch {
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  throw new Error(`CDP not reachable at ${url}`);
}

console.log('[rec] waiting for chromium...');
const CDP_PORT = await (async () => {
  const portFile = join(profileDir, 'DevToolsActivePort');
  for (let i = 0; i < 150; i++) {
    try {
      const port = parseInt(readFileSync(portFile, 'utf8').split('\n')[0]);
      if (port > 0) return port;
    } catch { /* not written yet */ }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`chromium never opened a DevTools port\n${chromeStderr.slice(-2000)}`);
})();
const version = await fetchJSON(`http://127.0.0.1:${CDP_PORT}/json/version`);
console.log(`[rec] ${version.Browser}`);

// Find the page target. Sometimes there are several (about:blank from a
// devtools setup); pick the one with our URL.
let targets = await fetchJSON(`http://127.0.0.1:${CDP_PORT}/json`);
let pageTarget = targets.find(t => t.type === 'page' && t.url.includes(`:${STATIC_PORT}`));
for (let i = 0; i < 20 && !pageTarget; i++) {
  await new Promise(r => setTimeout(r, 200));
  targets = await fetchJSON(`http://127.0.0.1:${CDP_PORT}/json`);
  pageTarget = targets.find(t => t.type === 'page' && t.url.includes(`:${STATIC_PORT}`));
}
if (!pageTarget) throw new Error(`No page target found. Targets:\n${JSON.stringify(targets, null, 2)}`);

// --- CDP client -------------------------------------------------------------
const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
const pending = new Map();
let nextId = 1;
const onEvents = [];

ws.on('message', (data) => {
  const msg = JSON.parse(data.toString());
  if (msg.id != null) {
    const p = pending.get(msg.id);
    if (!p) return;
    pending.delete(msg.id);
    if (msg.error) p.reject(new Error(`${msg.error.code}: ${msg.error.message}`));
    else p.resolve(msg.result);
  } else if (msg.method) {
    for (const cb of onEvents) cb(msg);
  }
});

const SEND_TIMEOUT_MS = 180000; // one software-rendered frame of a huge build can take a while
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = nextId++;
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error(`CDP ${method} got no reply in ${SEND_TIMEOUT_MS / 1000}s`));
    }, SEND_TIMEOUT_MS);
    pending.set(id, {
      resolve: (v) => { clearTimeout(timer); resolve(v); },
      reject: (e) => { clearTimeout(timer); reject(e); },
    });
    ws.send(JSON.stringify({ id, method, params }));
  });
}
ws.on('close', () => {
  for (const p of pending.values()) p.reject(new Error('CDP connection closed'));
  pending.clear();
});

await new Promise((r, rej) => { ws.once('open', r); ws.once('error', rej); });
ws.on('error', (e) => console.error(`[rec] CDP socket error: ${e.message}`));

await send('Runtime.enable');
await send('Page.enable');
// Force the rendered viewport to exactly WIDTHxHEIGHT regardless of any
// chrome UI the headless browser still reserves.
await send('Emulation.setDeviceMetricsOverride', {
  width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false,
});

// Capture console + errors from the page so we can debug
let pageError = null;
onEvents.push((msg) => {
  if (msg.method === 'Runtime.consoleAPICalled') {
    const args = msg.params.args.map(a => a.value ?? a.description).join(' ');
    console.log(`[page:${msg.params.type}] ${args}`);
  } else if (msg.method === 'Runtime.exceptionThrown') {
    const e = msg.params.exceptionDetails;
    console.error(`[page:error] ${e.text} ${e.exception?.description || ''}`);
    pageError ??= `${e.text} ${e.exception?.description || ''}`.trim();
  }
});

// --- Wait for __demoReady ---------------------------------------------------
console.log('[rec] waiting for __demoReady...');
const READY_TIMEOUT_MS = 30000;
const readyStart = Date.now();
while (true) {
  const r = await send('Runtime.evaluate', { expression: 'window.__demoReady === true', returnByValue: true });
  if (r.result?.value === true) break;
  // An exception during setup (WebGL context creation, a missing plan file)
  // means ready will never come — fail now instead of after the full timeout.
  if (pageError) throw new Error(`page failed before ready: ${pageError}`);
  const setupErr = await send('Runtime.evaluate', { expression: 'window.__demoError || null', returnByValue: true });
  if (setupErr.result?.value) throw new Error(`page failed before ready: ${setupErr.result.value}`);
  if (Date.now() - readyStart > READY_TIMEOUT_MS) throw new Error('demo never signalled ready');
  await new Promise(r => setTimeout(r, 100));
}
const state = await send('Runtime.evaluate', { expression: 'JSON.stringify(window.__demoState)', returnByValue: true });
const pageState = JSON.parse(state.result.value);
console.log(`[rec] ready. ${state.result.value}`);

// Fetch audio markers (sidecar JSON for post-production music alignment)
const markersResult = await send('Runtime.evaluate', { expression: 'JSON.stringify(window.__demoMarkers || [])', returnByValue: true });
const markers = JSON.parse(markersResult.result.value);

const FPS      = ARG_FPS ?? PRESET_F ?? pageState.fps ?? 30;
const DURATION = ARG_DURATION ?? pageState.duration ?? 10;
const FRAMES   = ARG_FRAMES ?? Math.round(FPS * DURATION);
console.log(`[rec] ${FRAMES} frames at ${FPS}fps, ${WIDTH}x${HEIGHT} → ${OUT}`);

// --- Render & capture frames ------------------------------------------------
const t0 = Date.now();
for (let f = 0; f < FRAMES; f++) {
  const t = ARG_START + f / FPS;
  // Exceptions come back in the result, not as a rejection — unchecked, a
  // throwing frame function yields N identical frames and a "successful" mp4.
  const fr = await send('Runtime.evaluate', { expression: `window.__demoFrame(${t})` });
  if (fr.exceptionDetails) {
    const d = fr.exceptionDetails;
    throw new Error(`__demoFrame(${t}) threw: ${d.exception?.description || d.text}`);
  }
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  writeFileSync(join(FRAMES_DIR, `frame_${String(f).padStart(5, '0')}.png`), Buffer.from(shot.data, 'base64'));
  if (f % Math.max(1, Math.floor(FRAMES / 10)) === 0 || f === FRAMES - 1) {
    const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
    process.stdout.write(`\r[rec] frame ${f + 1}/${FRAMES} (${elapsed}s)   `);
  }
}
console.log('\n[rec] capture done');
captureDone = true;

ws.close();

// --- ffmpeg -----------------------------------------------------------------
if (!NO_MP4) {
  console.log(`[rec] ffmpeg → ${OUT}`);
  const ff = spawn('ffmpeg', [
    '-y', '-framerate', String(FPS),
    '-i', join(FRAMES_DIR, 'frame_%05d.png'),
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18',
    OUT_PART,
  ], { stdio: ['ignore', 'inherit', 'inherit'] });
  await new Promise((r, rej) => {
    ff.on('error', rej);
    ff.on('exit', (c, sig) => c === 0 ? r() : rej(new Error(`ffmpeg exited ${sig || c}`)));
  });
  renameSync(OUT_PART, OUT);
  // The PNGs are ~150 MB per 10s clip and useless once encoded (re-render to
  // regenerate). Keep them with --keep or an explicit --frames-dir.
  if (!KEEP && !argv['frames-dir']) rmSync(FRAMES_DIR, { recursive: true, force: true });
}

// Write the markers sidecar (same basename, .markers.json suffix)
try {
  const markersPath = OUT.replace(/\.mp4$/, '.markers.json');
  writeFileSync(markersPath, JSON.stringify({
    video: OUT.split('/').pop(),
    fps: FPS, duration: DURATION, width: WIDTH, height: HEIGHT,
    markers,
  }, null, 2));
  console.log(`[rec] markers -> ${markersPath}`);
} catch (e) {
  console.warn('[rec] markers write failed:', e.message);
}

cleanup();
// Keep a stable 'latest.mp4' pointer for ad-hoc renders so the same path
// always plays the freshest cut. Skipped for explicit --out (batch renders run
// several recorders in parallel and would race on the link), and never falls
// back to copying: writing through a stale link clobbered other recordings.
if (!OUT_ARG && !NO_MP4) {
  try {
    rmSync(LATEST, { force: true });
    symlinkSync(OUT, LATEST);
    console.log(`[rec] latest -> ${LATEST}`);
  } catch (e) { console.warn(`[rec] could not update latest.mp4: ${e.message}`); }
}
console.log(`[rec] done. ${OUT}`);
process.exit(0);
