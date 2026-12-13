// Mux the user's Suno song "Snow in the Server Room" across the 13 Christmas n10
// grids in REVERSE order (day 1 = last song window), then emit the yt-batch
// manifest. Daily 17:00Z 12-13..12-25. Spares not used: xmas-sleigh (builds
// overflow the frame), xmas-rocking-horse (dark, Haiku tiny).
//   nix develop .#record --command node marathon/christmas-batch.mjs --song "recordings/audio/Snow in the Server Room.wav"
import { writeFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve, dirname, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SH = resolve(REPO, 'recordings/shorts-mode');
const arg = (k) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : undefined; };
if (!arg('song')) { console.error('usage: christmas-batch.mjs --song <file> [--name "Song title"]'); process.exit(1); }
const SONG = resolve(REPO, arg('song'));
const SONG_NAME = arg('name') || basename(SONG, extname(SONG));
const CLIP = 10;
const START_DATE = '2026-12-13T17:00:00Z';
const DAY1_OVERRIDE = arg('day1') || null;   // ISO time if the first 17:00Z slot is missed
const VIEWER = 'https://loathwine.github.io/craftplan/models.html?subject=';

// Publish order (day 1 first). grid = which render generation holds the clip.
// prompt = exactly what the models saw (marathon/christmas-grids.sh).
const SUBJECTS = [
  { key: 'xmas-lucia',             grid: 'n10', emoji: '🕯️', short: 'Saint Lucia',       prompt: 'Saint Lucia wearing a crown of candles',          tags: ['lucia','saintlucia','sweden'],          htag: 'lucia' },
  { key: 'xmas-snowman',           grid: 'n10', emoji: '⛄', short: 'snowman',           prompt: 'a snowman with a top hat and a carrot nose',      tags: ['snowman','snow','winter'],              htag: 'snowman' },
  { key: 'xmas-nutcracker',        grid: 'n10', emoji: '💂', short: 'nutcracker',        prompt: 'a nutcracker soldier',                            tags: ['nutcracker','toysoldier','ballet'],     htag: 'nutcracker' },
  { key: 'xmas-gingerbread-house', grid: 'n10', emoji: '🍬', short: 'gingerbread house', prompt: 'a gingerbread house',                             tags: ['gingerbread','gingerbreadhouse','candy'], htag: 'gingerbread' },
  { key: 'xmas-krampus',           grid: 'n10', emoji: '👹', short: 'Krampus',           prompt: 'Krampus',                                         tags: ['krampus','folklore','monster'],         htag: 'krampus' },
  { key: 'xmas-yule-goat',         grid: 'n10', emoji: '🐐', short: 'Yule goat',         prompt: 'a giant straw Yule goat',                         tags: ['yulegoat','julbock','sweden'],          htag: 'yule' },
  { key: 'xmas-angel',             grid: 'n10', emoji: '🎺', short: 'angel',             prompt: 'a Christmas angel blowing a trumpet',             tags: ['angel','christmasangel','trumpet'],     htag: 'angel' },
  { key: 'xmas-polar-bear',        grid: 'n10', emoji: '🎅', short: 'polar bear',        prompt: 'a polar bear wearing a Santa hat',                tags: ['polarbear','santahat','arctic'],        htag: 'polarbear' },
  { key: 'xmas-elf',               grid: 'n10', emoji: '🎁', short: 'elf',               prompt: 'a Christmas elf carrying a tower of presents',    tags: ['elf','christmaself','presents'],        htag: 'elf' },
  { key: 'xmas-workshop',          grid: 'n10', emoji: '🔨', short: "Santa's workshop",  prompt: "Santa's workshop at the North Pole",              tags: ['santasworkshop','northpole','santa'],   htag: 'northpole' },
  { key: 'xmas-tree',              grid: 'n10', emoji: '🎄', short: 'Christmas tree',    prompt: 'a decorated Christmas tree with a star on top',   tags: ['christmastree','tree','star'],          htag: 'christmastree' },
  { key: 'xmas-santa-chimney',     grid: 'n10', emoji: '🎅', short: 'Santa',             prompt: 'Santa Claus climbing down a chimney',             tags: ['santa','santaclaus','chimney'],         htag: 'santa' },
  { key: 'xmas-nativity',          grid: 'n10', emoji: '⭐', short: 'nativity scene',    prompt: 'a nativity scene in a stable under a bright star', tags: ['nativity','bethlehem','christmasstar'], htag: 'nativity' },
];
const FROM = +(arg('from') || 1), TO = +(arg('to') || SUBJECTS.length);

// Prompt first: only ~40 chars show in the Shorts feed. Versions live in the
// description + tags.
const titleFor = (s) => [`"${s.prompt}" ${s.emoji} Haiku vs Sonnet vs Opus vs Fable`].find(t => [...t].length <= 100);

const BASE_TAGS = ['shorts','ai','claude','anthropic','minecraft','benchmark','aibenchmark','haiku','sonnet','opus','fable',
  'haiku 5.5','sonnet 5.5','opus 5.5','fable 5.2','voxel','christmas','xmas'];
const descFor = (s) => `Same prompt, byte for byte — "${s.prompt}" — given to the 4 newest Claude models: Haiku 5.5, Sonnet 5.5, Opus 5.5 and Fable 5.2, all at "high" thinking effort. Who builds the best ${s.short}?

Built in a voxel sandbox where Claude (the AI) is a player. Type "@Claude build X" in chat and it writes the build code itself — no mods, no prefabs.

Explore all 4 builds in 3D: ${VIEWER}${s.key}
Full 2-minute demo: https://youtu.be/GDJijs-ZlSk
Code: https://github.com/loathwine/craftplan`;

if (!existsSync(SONG)) { console.error('missing song:', SONG); process.exit(1); }
const probe = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', SONG], { encoding: 'utf8' });
const SONG_LEN = parseFloat(probe.stdout);
// Hand-picked 10s windows (ascending). "Snow in the Server Room" is 183.7s and
// fairly even (-16..-19dB); skipped: 40-45 dip, quiet bridge 135-150 (-23dB),
// fade from 180. The first window is slightly quieter, so it gets a boost.
const WINDOWS = [[5,1.25],[15],[25],[50],[60],[70],[80],[90],[100],[110],[120],[150],[163]];
if (WINDOWS.length !== SUBJECTS.length) { console.error(`${WINDOWS.length} windows for ${SUBJECTS.length} subjects`); process.exit(1); }
if (WINDOWS.at(-1)[0] + CLIP > SONG_LEN) { console.error(`song is ${SONG_LEN}s; last window doesn't fit`); process.exit(1); }

const videos = [];
let failed = 0;
SUBJECTS.forEach((s, i) => {
  if (i + 1 < FROM || i + 1 > TO) return;
  const silent = resolve(SH, `${s.key}-${s.grid}-grid-10s.mp4`);
  const out = resolve(SH, `${s.key}-${s.grid}-grid-10s-xmas.mp4`);
  const [start, gain = 1] = WINDOWS[SUBJECTS.length - 1 - i];
  const publishAt = i === 0 && DAY1_OVERRIDE ? DAY1_OVERRIDE : new Date(new Date(START_DATE).getTime() + i * 86400000).toISOString().replace('.000Z', 'Z');
  const title = titleFor(s);
  if (!title) { console.error(`  TITLE TOO LONG: ${s.key}`); failed++; return; }
  if (!existsSync(silent)) { console.error(`  MISSING silent master: ${s.key} (${basename(silent)})`); failed++; return; }
  const r = spawnSync('node', ['scripts/mux-audio.mjs', '--video', silent, '--music', SONG, '--start', String(start), '--volume', String(gain), '--out', out],
    { cwd: REPO, encoding: 'utf8' });
  if (r.status !== 0 || !existsSync(out)) { console.error(`  MUX FAILED: ${s.key}\n${(r.stderr||'')+(r.stdout||'')}`.slice(0,300)); failed++; return; }
  console.log(`  ${String(i+1).padStart(2)}. ${publishAt.slice(0,10)}  ${s.key.padEnd(18)} music ${String(start).padStart(4)}s${gain !== 1 ? ` x${gain}` : '    '}  (${[...title].length} ch)`);
  videos.push({
    file: `recordings/shorts-mode/${basename(out)}`,
    title,
    publishAt,
    tags: [...BASE_TAGS, ...s.tags],
    hashtags: ['shorts','minecraft','ai','claude','christmas', s.htag].filter((h, j, a) => a.indexOf(h) === j),
    description: descFor(s),
  });
});

const manifest = {
  '// note': `"${SONG_NAME}" (user's Suno song) split into hand-picked 10s windows in REVERSE: oldest upload = song end, newest = song start. Song ${SONG_LEN}s, windows ${WINDOWS.map(w => w[0]).join(',')} -> ${SUBJECTS.length} shorts, daily from ${START_DATE}. This manifest = days ${FROM}..${TO}.`,
  startDate: START_DATE,
  videos,
};
const outPath = resolve(SH, FROM === 1 && TO === SUBJECTS.length ? 'upload-queue-christmas.json' : `upload-queue-christmas-${FROM}-${TO}.json`);
writeFileSync(outPath, JSON.stringify(manifest, null, 2));
console.log(`\n${videos.length}/${TO - FROM + 1} muxed. Manifest -> ${outPath}${failed ? `  (${failed} FAILED)` : ''}`);
