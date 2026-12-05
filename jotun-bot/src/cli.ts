// Usage: node --experimental-strip-types src/cli.ts <play|state|saves|places> [--until N] [--headed] [--fresh] [--fast]
//        [--from NAME] [--save-as NAME] [--strategy NAME] [--state FOLDER]
// Snapshots live in state/saves/NAME.json; the bot writes realm1..realm9 there whenever it clears a realm.
import { readFileSync, rmSync, existsSync, copyFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { startGame, saveGame } from './browser.ts';
import { makeVideo } from './video.ts';
import { mixAudio } from './audio.ts';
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
const game = await startGame(cfg, { headed: flag('headed'), fast: flag('fast') && !fps, savePath: dir + '/save.json',
  video: fps ? { dir: frames, fps } : undefined, audio: !!fps });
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
  // The logged sounds (see browser.ts, opts.audio) for the video's sound track.
  const snd = fps ? await game.sounds() : null;
  if (snd) writeFileSync(dir + '/sounds.json', JSON.stringify(snd));
  await game.close();
  if (fps && !flag('frames-only')) console.log(`video ${dir}/video.mp4: ${makeVideo([frames], dir + '/video.mp4', fps,
    snd ? (a, b) => mixAudio(snd.sounds, snd.samples, a, b, dir + '/audio.wav') : undefined)} frames`);
}
