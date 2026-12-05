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
  let s = await bot.state();
  const t = s.places.find((p: any) => p.temple && p.realm === ORDER[8]);
  await bot.goRealm(ORDER[8]); await game.step(500);
  if (!t) throw new Error("no Temple of Victory found");
  await bot.enter(t); await game.step(800);
  for (let k = 0; k < 200; k++) {
    s = await bot.state();
    if (s.altar || !s.toAltar) break;
    await bot.keys(bot.arrows(s.toAltar.dx, s.toAltar.dy, 0.1)); await game.step(50);
  }
  await bot.keys(new Set()); await game.step(500);
  await game.shot(`${dir}/victory.png`);
  s = await bot.state();
  console.log(`victory temple: altar=${s.altar} game time ${Math.floor(s.time / 60)}:${String(Math.floor(s.time % 60)).padStart(2, '0')} -> ${dir}/victory.png`);
} finally { await game.close(); }
