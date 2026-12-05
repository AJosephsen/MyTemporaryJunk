// What upgrades does each realm need to be cleared within the record's time for that realm?
// Usage: npm run plan [-- --multi 1.5]   (multi = extra damage factor from a long sword hitting several monsters)
//
// Model, fitted on state/**/lairs.jsonl:
//   monster HP of a lair  ~ hpPerLevel x lair level (the hardest lair of a realm ~ hpTop x level)
//   fight seconds         ~ HP / (damage per swing x swings per second x multi) / efficiency
//   damage per swing = 10 + 5 x Strength level, swings per second = 1.5 + 0.1 x Fury level
import { readFileSync } from 'node:fs';

const root = new URL('..', import.meta.url).pathname;
const args = process.argv.slice(2);
const opt = (n: string, d: number) => { const i = args.indexOf(`--${n}`); return i >= 0 ? +args[i + 1] : d; };
const cfg = JSON.parse(readFileSync(root + 'config.json', 'utf8'));
const m = { hpPerLevel: 55, hpTop: 85, efficiency: 0.65, overheadPerLair: 7, shopSec: 20, multi: opt('multi', 1), ...cfg.plan };

const sec = (t: string) => t.split(':').reduce((a, x) => a * 60 + +x, 0);
const splits = cfg.target.splits.map(sec) as number[];
const places = readFileSync(root + 'state/places.jsonl', 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const cost = (n: number) => 100 * n * (n + 1) / 2;             // gold for levels 1..n of one stat
const dps = (s: number, f: number) => (10 + 5 * s) * (1.5 + 0.1 * f);

console.log(`multi-hit factor ${m.multi}, efficiency ${m.efficiency}, HP ${m.hpPerLevel}/level (hardest lair ${m.hpTop}/level)\n`);
console.log('realm  budget  monster HP  needed dps  cheapest Strength + Fury   gold for them');
for (let r = 1; r <= 9; r++) {
  const lv = places.filter((p) => p.realm === r && !p.temple).map((p) => p.level as number).sort((a, b) => a - b);
  const hp = lv.slice(0, -1).reduce((a, l) => a + l * m.hpPerLevel, 0) + lv[lv.length - 1] * m.hpTop;
  const budget = splits[r - 1] - (r > 1 ? splits[r - 2] : 0);
  const fightSec = budget - lv.length * m.overheadPerLair - m.shopSec;
  const need = hp / (m.efficiency * fightSec * m.multi);
  let best = { s: 0, f: 0, g: Infinity };
  for (let s = 0; s < 80; s++) for (let f = 0; f < 60; f++) if (dps(s, f) >= need && cost(s) + cost(f) < best.g) best = { s, f, g: cost(s) + cost(f) };
  console.log(`${String(r).padStart(5)}  ${String(budget).padStart(5)} s  ${String(Math.round(hp)).padStart(10)}  ${need.toFixed(0).padStart(10)}  ` +
    `${('Strength ' + best.s + ' + Fury ' + best.f).padStart(25)}  ${String(best.g).padStart(13)}`);
}
