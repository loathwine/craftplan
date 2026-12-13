// Compose a "one model at a time" Short: N full-frame clips back to back, each
// with a coloured name badge and a persona banner, then the 2×2 grid as the
// payoff, with one continuous piece of music underneath.
//
//   node scripts/stitch-sequence.mjs \
//     --clip "HAIKU 5.5||22c55e|a.mp4|cards/haiku.png" \
//     --clip "SONNET 5.5||3b82f6|b.mp4" ... \
//     --grid recordings/shorts-mode/x-grid-10s.mp4 --gridFrom 5.5 --gridDur 4.5 \
//     --header '"a nutcracker soldier"' \
//     --music "recordings/audio/Song.wav" --start 50 \
//     --out recordings/shorts-mode/x-sequence.mp4
//
// --clip fields: LABEL | tagline (optional; the banner shows LABEL without it) |
// rrggbb | file [| persona image]. The persona
// image (any size, ideally a transparent PNG) slides up beside the banner for
// the first seconds of that model's segment.

import { writeFileSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { ffmpegTo, probeDuration } from './lib/ffmpeg.mjs';

const argv = (() => {
  const a = { clip: [] };
  for (let i = 2; i < process.argv.length; i++) {
    const arg = process.argv[i];
    if (arg.startsWith('--')) {
      const k = arg.slice(2), n = process.argv[i + 1];
      const v = n && !n.startsWith('--') ? (i++, n) : true;
      if (k === 'clip') a.clip.push(v); else a[k] = v;
    }
  }
  return a;
})();
const die = (m) => { console.error(m); process.exit(1); };

const CLIPS = argv.clip.map((s) => {
  const [label, tagline, color, file, card] = s.split('|');
  if (!label || !file || !/^[0-9a-f]{6}$/i.test(color || '')) die(`bad --clip "${s}" (want "LABEL|tagline|rrggbb|file.mp4[|card.png]")`);
  return { label, tagline: tagline || '', color, file: resolve(file), card: card ? resolve(card) : null };
});
if (!CLIPS.length) die('need at least one --clip');
for (const c of CLIPS) {
  if (!existsSync(c.file)) die(`missing clip: ${c.file}`);
  if (c.card && !existsSync(c.card)) die(`missing persona image: ${c.card}`);
  c.dur = probeDuration(c.file);
  if (!(c.dur > 0)) die(`cannot read duration: ${c.file}`);
}
const GRID = argv.grid ? resolve(argv.grid) : null;
if (GRID && !existsSync(GRID)) die(`missing grid: ${GRID}`);
const GRID_FROM = parseFloat(argv.gridFrom ?? '5.5');
const GRID_DUR = parseFloat(argv.gridDur ?? '4.5');
const MUSIC = argv.music ? resolve(argv.music) : null;
if (MUSIC && !existsSync(MUSIC)) die(`missing music: ${MUSIC}`);
const MUSIC_START = parseFloat(argv.start ?? '0');
const OUT = resolve(argv.out || 'sequence.mp4');
const HEADER = typeof argv.header === 'string' ? argv.header : '';
const W = 1080, H = 1920;
const total = CLIPS.reduce((n, c) => n + c.dur, 0) + (GRID ? GRID_DUR : 0);
if (MUSIC && MUSIC_START + total > probeDuration(MUSIC)) die(`music window ${MUSIC_START}..${(MUSIC_START + total).toFixed(1)}s runs past the end of the song`);

const tmp = mkdtempSync(join(tmpdir(), 'seq-'));
const textFile = (name, text) => { const f = join(tmp, name); writeFileSync(f, text); return f; };
const headerFs = Math.min(54, Math.floor((W - 60) / (Math.max(1, HEADER.length) * 0.53)));
const headerFile = HEADER ? textFile('header.txt', HEADER) : null;

// Shorts UI covers roughly the bottom 380px and the right 130px, so the banner
// sits above that and everything hugs the left.
const BANNER_Y = 1290, BANNER_H = 170, BANNER_SECS = 2.6;
const inputs = [];
const parts = [];
let idx = 0;
CLIPS.forEach((c, i) => {
  inputs.push('-i', c.file);
  const v = idx++;
  const label = textFile(`label${i}.txt`, c.label);
  // The banner carries the model name unless a tagline was given.
  const tag = textFile(`tag${i}.txt`, (c.tagline || c.label).toUpperCase());
  const count = textFile(`count${i}.txt`, `${i + 1}/${CLIPS.length}`);
  // Banner slides in from the left over 0.25s, holds, then fades.
  // With persona art, a small copy of the character stays beside the badge.
  const BX = c.card ? 230 : 40;
  const slide = `min(0\\,-${W}+${W}*t/0.25)`;
  const on = `lt(t\\,${BANNER_SECS})`;
  let chain = `[${v}:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},setsar=1,fps=30,` +
    // always-on badge, top left, in the model's colour
    `drawbox=x=${BX}:y=150:w=420:h=84:color=0x${c.color}@0.92:t=fill,` +
    `drawtext=textfile='${label}':fontsize=54:fontcolor=white:borderw=3:bordercolor=black@0.6:x=${BX}+(420-text_w)/2:y=150+(84-text_h)/2,` +
    `drawtext=textfile='${count}':fontsize=40:fontcolor=white@0.85:borderw=3:bordercolor=black:x=${BX + 440}:y=172,` +
    // persona banner
    `drawbox=x='${slide}':y=${BANNER_Y}:w=860:h=${BANNER_H}:color=0x${c.color}@0.9:t=fill:enable='${on}',` +
    `drawbox=x='${slide}':y=${BANNER_Y + BANNER_H}:w=860:h=10:color=white@0.9:t=fill:enable='${on}',` +
    `drawtext=textfile='${tag}':fontsize=72:fontcolor=white:borderw=4:bordercolor=black@0.7:x='60+${slide}':y=${BANNER_Y + 50}:enable='${on}'`;
  if (HEADER) chain += `,drawtext=textfile='${headerFile}':fontsize=${headerFs}:fontcolor=yellow:borderw=5:bordercolor=black:x=(w-text_w)/2:y=262`;
  if (c.card) {
    inputs.push('-loop', '1', '-t', String(c.dur), '-i', c.card);
    const k = idx++;
    // Persona art rises from below the banner and stands on it.
    chain += `[b${i}];[${k}:v]format=rgba,split[ka${i}][kb${i}];` +
      `[ka${i}]scale=720:720:force_original_aspect_ratio=decrease[k${i}];` +
      // Kept above the prompt line (y=262) so it never covers the text.
      `[kb${i}]scale=190:190:force_original_aspect_ratio=decrease[m${i}];` +
      `[b${i}][m${i}]overlay=x=24+(190-w)/2:y=56+(190-h)/2:shortest=1[c${i}];` +
      `[c${i}][k${i}]overlay=x=W-w-140:y='max(${BANNER_Y}-h+40\\,H-(H-${BANNER_Y}+h)*t/0.3)':enable='${on}':shortest=1`;
  }
  parts.push(`${chain}[s${i}]`);
});
let n = CLIPS.length;
if (GRID) {
  inputs.push('-ss', String(GRID_FROM), '-t', String(GRID_DUR), '-i', GRID);
  let g = `[${idx++}:v]scale=${W}:${H},setsar=1,fps=30`;
  // The grid's quadrants are in clip order. Each cell gets a title strip in
  // the model's colour (covering the grid's own white label) and its character
  // in the top-right corner.
  if (CLIPS.length === 4) {
    const cw = W / 2, chh = H / 2;
    CLIPS.forEach((c, i) => {
      const x = (i % 2) * cw, y = Math.floor(i / 2) * chh;
      const label = textFile(`glabel${i}.txt`, c.label);
      g += `,drawbox=x=${x + 2}:y=${y + 22}:w=${cw - 4}:h=84:color=0x${c.color}@1:t=fill` +
        `,drawtext=textfile='${label}':fontsize=52:fontcolor=white:borderw=3:bordercolor=black@0.6:x=${x + 26}:y=${y + 22}+(84-text_h)/2`;
    });
    CLIPS.forEach((c, i) => {
      if (!c.card) return;
      inputs.push('-loop', '1', '-t', String(GRID_DUR), '-i', c.card);
      const x = (i % 2) * cw + cw - 216, y = Math.floor(i / 2) * chh + 8;
      g += `[g${i}];[${idx++}:v]format=rgba,scale=210:210:force_original_aspect_ratio=decrease[q${i}];` +
        `[g${i}][q${i}]overlay=x=${x}+(210-w)/2:y=${y}:shortest=1`;
    });
  }
  parts.push(`${g}[s${n}]`);
  n++;
}
let graph = parts.join(';') + ';' + Array.from({ length: n }, (_, i) => `[s${i}]`).join('') + `concat=n=${n}:v=1:a=0[v]`;
const maps = ['-map', '[v]'];
if (MUSIC) {
  inputs.push('-ss', String(MUSIC_START), '-t', String(total), '-i', MUSIC);
  graph += `;[${idx}:a]afade=t=in:d=0.15,afade=t=out:st=${(total - 0.6).toFixed(2)}:d=0.6[a]`;
  maps.push('-map', '[a]', '-c:a', 'aac', '-b:a', '192k');
} else maps.push('-an');

console.log(`[stitch-sequence] ${CLIPS.length} clips${GRID ? ' + grid' : ''}, ${total.toFixed(1)}s → ${OUT}`);
const code = ffmpegTo(OUT, [
  '-y', '-hide_banner', '-loglevel', 'warning', ...inputs,
  '-filter_complex', graph, ...maps,
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
]);
rmSync(tmp, { recursive: true, force: true });
process.exit(code);
