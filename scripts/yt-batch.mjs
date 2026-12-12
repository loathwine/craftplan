// Batch YouTube Shorts uploader. Reads a manifest with videos +
// metadata + a startDate; uploads each, scheduled one day apart.
//
// Usage:
//   nix develop --command node scripts/yt-batch.mjs \
//     --manifest recordings/shorts-mode/upload-queue.json
//   add --dry-run to print the schedule without uploading.
//   add --allow-past to upload entries whose slot is already in the past
//     (YouTube publishes those IMMEDIATELY, so this is refused by default).
//
// Exit code: 0 only if every pending video was uploaded. Re-running is safe:
// uploaded entries carry a videoId in the manifest and are skipped.
//
// Per-video keys: file (required), title (required), tags (array),
//   description (optional, overrides manifest default),
//   hashtags (optional array, e.g. ["shorts","minecraft","ai"] — the VISIBLE
//     #tags appended to the description; first 3 show above the title. Falls
//     back to manifest-level `hashtags`, then to deriving from `tags`. Without
//     this every upload showed only a lone "#shorts".),
//   musicCredit (optional string — inserted before the hashtags; use for
//     CC-BY tracks that require attribution, e.g. Kevin MacLeod/Incompetech),
//   publishAt (optional ISO string, overrides the auto-generated slot).

import { readFileSync, existsSync, writeFileSync, renameSync, createReadStream } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import http from 'node:http';
import { google } from 'googleapis';
import { CLIENT_PATH, TOKEN_PATH, saveToken } from './yt-config.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(__dirname, '..');
const SCOPES = ['https://www.googleapis.com/auth/youtube.upload',
                'https://www.googleapis.com/auth/youtube'];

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

function fail(msg) { console.error(`[yt-batch] ${msg}`); process.exit(1); }

const MANIFEST = argv.manifest && resolve(argv.manifest);
if (!MANIFEST || !existsSync(MANIFEST)) fail('--manifest <queue.json> required');
const DRY = !!argv['dry-run'];
const CATEGORY_ID = argv.category || '20';

const queue = JSON.parse(readFileSync(MANIFEST, 'utf-8'));
const baseStart = new Date(queue.startDate);
if (isNaN(baseStart.getTime())) fail(`invalid startDate: ${queue.startDate}`);
const defaultDescription = queue.description || '';

// --- Hashtags ---------------------------------------------------------------
// YouTube keyword `tags` are invisible to viewers; only #hashtags in the
// DESCRIPTION render (the first 3 show above the title). Without this, every
// upload showed a lone "#shorts". We derive a small visible hashtag line per
// video so discovery isn't left to invisible metadata.
//   priority: per-video `hashtags` > manifest `hashtags` > derived from `tags`
// YouTube ignores ALL hashtags if a description has >15, so we cap hard.
const HASHTAG_CAP = 6;
const sanitizeTag = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
function hashtagLineFor(v) {
  let words = v.hashtags || queue.hashtags
    || ['shorts', ...(v.tags || []).filter(t => sanitizeTag(t) !== 'shorts')];
  words = [...new Set(words.map(sanitizeTag).filter(Boolean))].slice(0, HASHTAG_CAP);
  return words.map(w => `#${w}`).join(' ');
}
// Append the hashtag line, first stripping any trailing hashtag-only lines the
// manifest description may already carry (e.g. a hardcoded "#shorts") so we
// never duplicate.
function withHashtags(desc, line) {
  if (!line) return desc;
  const lines = desc.replace(/\s+$/, '').split('\n');
  while (lines.length && /^(\s*#[\w]+\s*)+$/.test(lines[lines.length - 1])) lines.pop();
  while (lines.length && lines[lines.length - 1].trim() === '') lines.pop();
  return `${lines.join('\n')}\n\n${line}`;
}

// Compute schedule first; print it; then upload if not dry-run.
const plan = queue.videos.map((v, i) => {
  const publishAt = v.publishAt
    ? new Date(v.publishAt)
    : new Date(baseStart.getTime() + i * 24 * 60 * 60 * 1000);
  return { ...v, publishAt };
});

console.log('[yt-batch] schedule:');
for (const v of plan) {
  console.log(`  ${v.publishAt.toISOString()}  ${v.title}`);
  console.log(`                            file: ${v.file}`);
  console.log(`                            tags: ${hashtagLineFor(v)}`);
}
// --- Pre-flight: catch problems before the first upload, not halfway --------
const pending = plan.filter(v => !v.videoId);
const problems = [];
for (const v of pending) {
  if (!v.file || !existsSync(resolve(REPO, v.file))) problems.push(`missing file: ${v.file}`);
  if (!v.title) problems.push(`no title: ${v.file}`);
  if (isNaN(v.publishAt.getTime())) problems.push(`invalid publishAt: ${v.file}`);
  // A publishAt in the past makes YouTube publish the video right away.
  else if (!argv['allow-past'] && v.publishAt.getTime() < Date.now() + 10 * 60 * 1000) {
    problems.push(`slot ${v.publishAt.toISOString()} is in the past (or <10 min away) for "${v.title}" — it would go public immediately; fix startDate/publishAt or pass --allow-past`);
  }
}
if (problems.length) {
  for (const p of problems) console.error(`[yt-batch] ✗ ${p}`);
  if (!DRY) fail(`${problems.length} problem(s) — nothing uploaded`);
}
if (DRY) { console.log(`[yt-batch] --dry-run: not uploading (${pending.length} pending, ${problems.length} problem(s))`); process.exit(problems.length ? 1 : 0); }

// --- OAuth (re-use cached token) -------------------------------------------
if (!existsSync(CLIENT_PATH)) fail(`OAuth client missing: ${CLIENT_PATH}`);
const creds = JSON.parse(readFileSync(CLIENT_PATH, 'utf-8'));
const { client_id, client_secret } = creds.installed || creds.web;
const oauth2 = new google.auth.OAuth2(client_id, client_secret, `http://127.0.0.1:${process.env.YT_OAUTH_PORT || 9877}`);

if (existsSync(TOKEN_PATH)) {
  oauth2.setCredentials(JSON.parse(readFileSync(TOKEN_PATH, 'utf-8')));
} else {
  // Same one-time consent flow as yt-upload.mjs (kept here so this script
  // is usable standalone). Subsequent runs hit the cached token.
  const authUrl = oauth2.generateAuthUrl({ access_type: 'offline', scope: SCOPES, prompt: 'consent' });
  console.log('[yt-batch] Open this URL and grant access:\n', authUrl);
  const code = await new Promise((res, rej) => {
    const server = http.createServer((req, r) => {
      const c = new URL(req.url, `http://127.0.0.1:${process.env.YT_OAUTH_PORT || 9877}`).searchParams.get('code');
      r.end('You can close this tab.');
      if (c) { server.close(); res(c); }
    });
    server.listen(+(process.env.YT_OAUTH_PORT || 9877));
    setTimeout(() => { server.close(); rej(new Error('OAuth timed out')); }, 300000).unref();
  });
  const { tokens } = await oauth2.getToken(code);
  oauth2.setCredentials(tokens);
  saveToken(tokens);
}
const youtube = google.youtube({ version: 'v3', auth: oauth2 });

// --- Upload each item ------------------------------------------------------
let uploaded = 0, failed = 0, aborted = false;
for (const v of plan) {
  const file = resolve(REPO, v.file);
  if (v.videoId) { console.log(`[yt-batch] SKIP (already uploaded as ${v.videoId}): ${v.title}`); continue; }
  // musicCredit (per-video) is inserted between the body and the hashtag
  // line — required for CC-BY tracks (e.g. Kevin MacLeod / Incompetech).
  let body = v.description || defaultDescription;
  if (v.musicCredit) body += `\n\n${v.musicCredit}`;
  const description = withHashtags(body, hashtagLineFor(v));
  const tags = v.tags || [];
  const status = {
    selfDeclaredMadeForKids: false,
    privacyStatus: 'private',           // required so publishAt can flip it public
    publishAt: v.publishAt.toISOString(),
  };
  console.log(`[yt-batch] uploading "${v.title}" → scheduled ${status.publishAt}`);
  try {
    const res = await youtube.videos.insert({
      part: ['snippet', 'status'],
      requestBody: {
        snippet: { title: v.title, description, tags, categoryId: CATEGORY_ID },
        status,
      },
      media: { body: createReadStream(file) },
    });
    console.log(`[yt-batch]   ✓ https://youtube.com/shorts/${res.data.id}`);
    // Record the id in the manifest so a re-run (e.g. after hitting the daily
    // upload quota) skips it instead of uploading a duplicate.
    const q = JSON.parse(readFileSync(MANIFEST, 'utf-8'));
    const entry = q.videos.find(x => x.file === v.file && !x.videoId);
    if (entry) {
      entry.videoId = res.data.id;
      // tmp + rename: a crash mid-write must not truncate the manifest — it is
      // the only record of what has already been uploaded.
      writeFileSync(`${MANIFEST}.tmp`, JSON.stringify(q, null, 2));
      renameSync(`${MANIFEST}.tmp`, MANIFEST);
    } else {
      console.error(`[yt-batch]   ! could not record ${res.data.id} in the manifest for ${v.file} — add "videoId" by hand before re-running`);
    }
    uploaded++;
  } catch (e) {
    failed++;
    const reason = e.errors?.[0]?.reason || e.response?.data?.error || '';
    console.error(`[yt-batch]   ✗ ${e.message}${reason ? ` (${reason})` : ''}`);
    // Errors that will hit every remaining video too: stop instead of
    // hammering the API once per file.
    if (/quota|uploadLimitExceeded/i.test(`${e.message} ${reason}`)) {
      console.error('[yt-batch] upload quota/limit reached — re-run tomorrow; uploaded ones are skipped.');
      aborted = true; break;
    }
    if (/invalid_grant|unauthorized|invalid_client|insufficient|forbidden/i.test(`${e.message} ${reason}`) || e.code === 401) {
      console.error('[yt-batch] YouTube login rejected (the token expires every 7 days) — run `yt auth`, then re-run; uploaded ones are skipped.');
      aborted = true; break;
    }
  }
}
const left = pending.length - uploaded;
console.log(`[yt-batch] done: ${uploaded} uploaded, ${failed} failed, ${left} still pending${aborted ? ' (stopped early)' : ''}.`);
process.exit(left > 0 ? 1 : 0);
