// Gold per minute of cleared lairs, per realm, at the upgrades the bot had when it fought them.
// Usage: npm run goldrate [-- RUN ...]   (default: every state/*/lairs.jsonl)
// Time per lair = walk in + fight + walk out; a death adds its time but no gold.
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const root = new URL('..', import.meta.url).pathname + 'state/';
const runs = process.argv.slice(2).length ? process.argv.slice(2)
  : readdirSync(root).filter((d) => existsSync(root + d + '/lairs.jsonl'));
type Row = { realm: number; lairLevel: number; died: boolean; cleared: boolean; start: number; seconds: { total: number };
  goldWon: number; upgrades: Record<string, number> };
const power = (u: Record<string, number>) => `S${u.Strength} L${u.Length} F${u.Fury} M${u.Movement} Lk${u.Luck}`;

for (const run of runs) {
  const rows = readFileSync(root + run + '/lairs.jsonl', 'utf8').trim().split('\n').map((l) => JSON.parse(l) as Row);
  // Group consecutive lairs fought with the same upgrades, then by realm: realms fought at the same upgrades are comparable.
  const groups = new Map<string, Map<number, { gold: number; sec: number; n: number; deaths: number }>>();
  for (const r of rows) {
    const k = power(r.upgrades);
    const g = groups.get(k) ?? new Map(); groups.set(k, g);
    const a = g.get(r.realm) ?? { gold: 0, sec: 0, n: 0, deaths: 0 }; g.set(r.realm, a);
    a.gold += r.goldWon; a.sec += r.seconds.total; if (r.cleared) a.n++; if (r.died) a.deaths++;
  }
  const lines = [...groups].filter(([, g]) => g.size > 1);   // only upgrade sets where more than one realm was fought
  if (!lines.length) continue;
  console.log(`== ${run}`);
  for (const [k, g] of lines)
    console.log(`  ${k.padEnd(26)} ` + [...g].sort((a, b) => a[0] - b[0]).map(([realm, a]) =>
      `realm ${realm}: ${Math.round(a.gold / a.sec * 60)} gold/min (${a.n} lairs${a.deaths ? `, ${a.deaths} deaths` : ''})`).join('   '));
}
