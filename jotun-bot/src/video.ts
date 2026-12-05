// Video from frames named by game time (frame index = game seconds x fps). Several frame folders can be joined:
// a later folder takes over from its first frame on, so runs branched from each other's saves make one continuous video.
import { readdirSync, mkdirSync, rmSync, linkSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

/** audio(startSec, endSec): a WAV of that stretch of game time, added as the sound track. */
export function makeVideo(dirs: string[], out: string, fps: number, audio?: (start: number, end: number) => string) {
  const pick = new Map<number, string>();
  dirs.forEach((d, i) => {
    let files = readdirSync(d).filter((f) => f.endsWith('.jpg')).map((f) => +f.slice(0, -4)).sort((a, b) => a - b);
    if (i > 0) files = files.slice(fps);   // a continued run starts with its title screen and loading: skip 1 s
    if (!files.length) return;
    for (const k of [...pick.keys()]) if (k >= files[0]) pick.delete(k);   // this run takes over from here
    for (const f of files) pick.set(f, `${d}/${String(f).padStart(6, '0')}.jpg`);
  });
  const keys = [...pick.keys()].sort((a, b) => a - b), tmp = out + '.frames';
  rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
  let n = 0, last = '';
  for (let k = keys[0]; k <= keys[keys.length - 1]; k++) {   // fill gaps with the last frame
    last = pick.get(k) ?? last;
    linkSync(last, `${tmp}/${String(n++).padStart(6, '0')}.jpg`);
  }
  const wav = audio?.(keys[0] / fps, (keys[0] + n) / fps);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', `${tmp}/%06d.jpg`,
    ...(wav ? ['-i', wav, '-c:a', 'aac', '-b:a', '160k', '-shortest'] : []),
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '28', out]);
  rmSync(tmp, { recursive: true, force: true });
  return n;
}
