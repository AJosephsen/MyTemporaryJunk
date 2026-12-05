// Usage: node --experimental-strip-types src/cli.ts <play|state|saves|places> [--until N] [--headed] [--fresh] [--fast]
//        [--from NAME] [--save-as NAME] [--strategy NAME] [--state FOLDER]
// Snapshots live in state/saves/NAME.json; the bot writes realm1..realm9 there whenever it clears a realm.
import { readFileSync, rmSync, existsSync, copyFileSync, readdirSync, mkdirSync } from 'node:fs';
import { startGame, saveGame } from './browser.ts';
import { spawn } from 'node:child_process';
import { makeVideo } from './video.ts';
import { Bot, clock, ORDER } from './bot.ts';

const args = process.argv.slice(2);
const flag = (n: string) => args.includes(`--${n}`);
const opt = (n: string, d: string) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : d; };
const root = new URL('..', import.meta.url).pathname;
// --strategy NAME: strategies/NAME.json is merged over config.json and the run gets its own folder state/NAME,
// so several strategies can run side by side.
const merge = (a: any, b: any): any => {
  if (typeof a !== 'object' || typeof b !== 'object' || Array.isArray(b) || !a) return b;
  const o = { ...a }; for (const k of Object.keys(b)) o[k] = merge(a[k], b[k]); return o;
};
const strategy = opt('strategy', '');
let cfg = JSON.parse(readFileSync(root + 'config.json', 'utf8'));
if (strategy) cfg = merge(cfg, JSON.parse(readFileSync(`${root}strategies/${strategy}.json`, 'utf8')));
// --seed N: another random seed for the game (runs from the same save then play out differently).
if (opt('seed', '')) cfg.game.seed = +opt('seed', '');
const dir = root + 'state' + (opt('state', strategy) ? '/' + opt('state', strategy) : '');   // --state NAME: own folder
const saves = dir + '/saves';
mkdirSync(saves, { recursive: true });
if (args[0] === 'saves') { for (const f of readdirSync(saves).sort()) console.log(f.replace(/\.json$/, '')); process.exit(0); }
if (flag('fresh') && existsSync(dir + '/save.json')) rmSync(dir + '/save.json');
const from = opt('from', '');
if (from) {
  // A strategy's own snapshots first, then the shared ones in state/saves.
  const src = [`${saves}/${from}.json`, `${root}state/saves/${from}.json`].find((f) => existsSync(f));
  if (!src) throw new Error(`No snapshot ${from}; see: npm run saves`);
  copyFileSync(src, dir + '/save.json');
}

// --video FPS: record the run (drawing stays on) as dir/video.mp4, FPS frames per second of game time.
const fps = +opt('video', '0'), frames = dir + '/frames';
if (fps) rmSync(frames, { recursive: true, force: true });
// --record FILE: real-time play in a visible browser on $DISPLAY (Xvfb), recorded with ffmpeg from the screen and
// the PulseAudio sound card (default sink's monitor): what a screen recorder would capture, with the game's own sound.
const record = opt('record', '');
const game = await startGame(cfg, { headed: flag('headed'), fast: flag('fast') && !fps && !record, savePath: dir + '/save.json',
  video: fps ? { dir: frames, fps } : undefined, realtime: !!record });
let recorder: ReturnType<typeof spawn> | null = null;
if (record) {
  const box = await game.page.evaluate(() => ({ x: window.screenX + (window.outerWidth - window.innerWidth) / 2,
    y: window.screenY + window.outerHeight - window.innerHeight, w: window.innerWidth, h: window.innerHeight }));
  const even = (v: number) => Math.round(v / 2) * 2;
  recorder = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'x11grab', '-draw_mouse', '0', '-framerate', '60', '-video_size', `${even(box.w)}x${even(box.h)}`,
    '-i', `${process.env.DISPLAY}+${Math.round(box.x)},${Math.round(box.y)}`, '-f', 'pulse', '-i', 'default',
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', record], { stdio: ['pipe', 'inherit', 'inherit'] });
  console.log(`recording ${record} (screen ${JSON.stringify(box)})`);
}
const bot = new Bot(game, cfg, dir);
const wall = Date.now();
try {
  if (args[0] === 'play') await bot.play(+opt('until', '9'));
  // --victory: after the last realm, walk into the Temple of Victory (its screen shows every realm's time).
  if (args[0] === 'play' && flag('victory')) { await bot.visitVictory(); await game.shot(dir + '/victory.png'); console.log(`victory screen: ${dir}/victory.png`); }
  if (args[0] === 'places') {   // every lair and temple, in realm play order
    await bot.start();
    const s = await bot.state();
    for (const p of s.places.filter((p) => !p.home).sort((a, b) => ORDER.indexOf(a.realm) - ORDER.indexOf(b.realm) || (a.level || 0) - (b.level || 0)))
      console.log(JSON.stringify({ realm: ORDER.indexOf(p.realm) + 1, temple: p.temple, level: p.level, stat: p.temple ? s.stats[p.stat!] ?? p.name : undefined, cleared: p.cleared }));
  }
  await bot.start();
  const s = await bot.state();
  console.log(`game time ${clock(s.time)}, gold ${s.gold}, levels ${JSON.stringify(s.levels)}, real time ${((Date.now() - wall) / 1000).toFixed(0)} s`);
  await saveGame(game.page, dir + '/save.json');
  const as = opt('save-as', '');
  if (as) { copyFileSync(dir + '/save.json', `${saves}/${as}.json`); console.log(`saved snapshot ${as}`); }
  await game.page.screenshot({ path: dir + '/last.png' });
} finally {
  if (recorder) { recorder.stdin?.write('q'); await new Promise((r) => recorder!.on('close', r)); console.log(`recorded ${record}`); }
  await game.close();
  if (fps && !flag('frames-only')) console.log(`video ${dir}/video.mp4: ${makeVideo([frames], dir + '/video.mp4', fps)} frames`);
}
