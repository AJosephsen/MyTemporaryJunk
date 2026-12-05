// Continues a finished game from its save and walks into the Temple of Victory (realm 9's temple), which shows the
// time of every realm. Usage: npm run victory -- <state dir>   (uses <state>/saves/realm9.json; writes <state>/victory.png)
import { readFileSync } from 'node:fs';
import { startGame } from './browser.ts';
import { Bot, ORDER } from './bot.ts';

const root = new URL('..', import.meta.url).pathname, dir = `${root}state/${process.argv[2] ?? 'one-run'}`;
const cfg = JSON.parse(readFileSync(root + 'config.json', 'utf8'));
const game = await startGame(cfg, { fast: true, savePath: `${dir}/saves/realm9.json` });
const bot = new Bot(game, cfg, dir);
try {
  await bot.start();
  const s = await bot.visitVictory();
  await game.shot(`${dir}/victory.png`);
  console.log(`victory temple: altar=${s.altar} game time ${Math.floor(s.time / 60)}:${String(Math.floor(s.time % 60)).padStart(2, '0')} -> ${dir}/victory.png`);
} finally { await game.close(); }
