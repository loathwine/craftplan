// Shared ffmpeg helpers for the pipeline scripts.
import { spawnSync } from 'node:child_process';
import { renameSync, rmSync } from 'node:fs';

// Run `ffmpeg <args> <out>` so that <out> only ever exists complete: encode to
// a sibling ".part-<pid>" file and rename on success. The batch scripts resume
// with "skip if the file exists", so a half-written mp4 from an interrupted
// run would otherwise be treated as done (and uploaded).
// Returns an exit code (0 = ok). A missing ffmpeg or a signal counts as failure
// (spawnSync reports those as status null, which process.exit() turns into 0).
export function ffmpegTo(out, args) {
  const part = out.replace(/(\.[^./]+)?$/, `.part-${process.pid}$1`);
  const r = spawnSync('ffmpeg', [...args, part], { stdio: 'inherit' });
  if (r.error) console.error(`[ffmpeg] could not run ffmpeg: ${r.error.message} (inside \`nix develop .#record\`?)`);
  if (r.status === 0) {
    renameSync(part, out);
    return 0;
  }
  rmSync(part, { force: true });
  return r.status ?? 1;
}

// Duration of a media file in seconds, or NaN if it can't be probed.
export function probeDuration(file) {
  const r = spawnSync('ffprobe', [
    '-v', 'error', '-show_entries', 'format=duration',
    '-of', 'default=noprint_wrappers=1:nokey=1', file,
  ], { encoding: 'utf-8' });
  return parseFloat((r.stdout || '').trim());
}
