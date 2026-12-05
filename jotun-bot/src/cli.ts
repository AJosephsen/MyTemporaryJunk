// Usage: node --experimental-strip-types src/cli.ts <play|state> [--until N] [--headed] [--fresh] [--fast]
import { readFileSync, rmSync, existsSync } from 'node:fs';
import { startGame, saveGame } from './browser.ts';
import { Bot, clock } from './bot.ts';

const args = process.argv.slice(2);
const flag = (n: string) => args.includes(`--${n}`);
const opt = (n: string, d: string) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : d; };
const root = new URL('..', import.meta.url).pathname;
const cfg = JSON.parse(readFileSync(root + 'config.json', 'utf8'));
const dir = root + 'state';
if (flag('fresh') && existsSync(dir + '/save.json')) rmSync(dir + '/save.json');

const game = await startGame(cfg, { headed: flag('headed'), fast: flag('fast'), savePath: dir + '/save.json' });
const bot = new Bot(game, cfg, dir);
const wall = Date.now();
try {
  if (args[0] === 'play') await bot.play(+opt('until', '9'));
  await bot.start();
  const s = await bot.state();
  console.log(`game time ${clock(s.time)}, gold ${s.gold}, levels ${JSON.stringify(s.levels)}, real time ${((Date.now() - wall) / 1000).toFixed(0)} s`);
  await saveGame(game.page, dir + '/save.json');
  await game.page.screenshot({ path: dir + '/last.png' });
} finally { await game.close(); }
