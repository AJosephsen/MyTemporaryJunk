// Realm by realm: play the next realm with several strategies in parallel from the same snapshot,
// keep the best clear (time, with gold counted as time saved later) as state/saves/tour-realmK.json and continue from it.
// Usage: npm run tournament -- [--from SAVE] --realm K [--to 9] [--strategies a,b,c,d | --plan tournament.json]
// Without --from the first realm starts from a new game. --plan: {"1": ["a","b"], ...} strategies per realm
// (the first one listed is the best so far, the others are adjusted variants).
// Results: state/tournament.jsonl (one line per strategy and realm) and the printed table.
import { spawn } from 'node:child_process';
import { readFileSync, appendFileSync, copyFileSync, existsSync, mkdirSync } from 'node:fs';

const root = new URL('..', import.meta.url).pathname;
const args = process.argv.slice(2);
const opt = (n: string, d: string) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : d; };
const sec = (t: string) => t.split(':').reduce((a, x) => a * 60 + +x, 0);
const strategies = opt('strategies', 't-noplan-str,t-plan-str,t-noplan,t-aggr-str').split(',');
const plan = opt('plan', '') ? JSON.parse(readFileSync(root + opt('plan', ''), 'utf8')) as Record<string, string[]> : null;
const splits = JSON.parse(readFileSync(root + 'config.json', 'utf8')).target.splits as string[];
let from = opt('from', ''), realm = +opt('realm', '1');
const to = +opt('to', '9');
const target = JSON.parse(readFileSync(root + 'config.json', 'utf8')).target;
const goldPerSec = (k: number) => {   // the record's gold per second in realm k (realm 9's rate after the last realm)
  k = Math.min(k, 9); const g = target.gold as number[], t = splits.map(sec);
  return (g[k - 1] - (k > 1 ? g[k - 2] : 0)) / (t[k - 1] - (k > 1 ? t[k - 2] : 0));
};
mkdirSync(root + 'state/runs', { recursive: true });

const run = (k: number, s: string) => new Promise<any>((done) => {
  const state = `t${k}-${s}`, log = `${root}state/runs/${state}.txt`;
  const p = spawn('node', ['--experimental-strip-types', '--no-warnings', 'src/cli.ts', 'play', ...(from ? ['--from', from] : ['--fresh']), '--fast', '--until', String(k),
    '--strategy', s, '--state', state], { cwd: root });
  let out = '';
  p.stdout.on('data', (d) => { out += d; appendFileSync(log, d); });
  p.stderr.on('data', (d) => appendFileSync(log, d));
  p.on('close', () => {
    const m = out.match(new RegExp(`^realm realm=${k} cleared=(\\w+) time=([\\d:]+) .*gold=(\\d+) levels=(\\[[\\d,]+\\])`, 'm'));
    const deaths = (out.match(/died=true/g) || []).length;
    done({ realm: k, strategy: s, state, cleared: m?.[1] === 'true', time: m?.[2], seconds: m ? sec(m[2]) : Infinity,
      gold: m ? +m[3] : 0, levels: m ? JSON.parse(m[4]) : null, deaths, save: `${root}state/${state}/saves/realm${k}.json` });
  });
});

for (; realm <= to; realm++) {
  console.log(`== realm ${realm} from ${from || 'a new game'} (record ${splits[realm - 1]})`);
  const rs = await Promise.all((plan?.[realm] ?? strategies).map((s) => run(realm, s)));
  // Gold is future damage: score = seconds - wealth / (the record's gold per second in the next realm).
  // Wealth = gold held + gold spent on upgrades (level n of a stat costs 100 n).
  for (const r of rs) {
    r.wealth = r.gold + (r.levels ?? []).reduce((a: number, n: number) => a + 50 * n * (n + 1), 0);
    r.score = realm >= 9 ? r.seconds : r.seconds - r.wealth / goldPerSec(realm + 1);   // after realm 9 only time counts
  }
  rs.sort((a, b) => a.score - b.score);
  for (const r of rs) {
    appendFileSync(root + 'state/tournament.jsonl', JSON.stringify({ from, ...r }) + '\n');
    console.log(`realm ${realm} ${r.strategy.padEnd(14)} ${r.cleared ? r.time : 'not cleared'} deaths=${r.deaths} wealth=${r.wealth} score=${Math.round(r.score)} gold=${r.gold} levels=${JSON.stringify(r.levels)}`);
  }
  const best = rs[0];
  if (!best.cleared || !existsSync(best.save)) { console.log('no strategy cleared the realm'); break; }
  from = `tour-realm${realm}`;
  // Also keep every winner as tour-realmK-<score>: runs vary a lot, and a later tournament overwrites tour-realmK.
  copyFileSync(best.save, `${root}state/saves/${from}.json`);
  copyFileSync(best.save, `${root}state/saves/${from}-${Math.round(best.score)}.json`);
  console.log(`best realm ${realm}: ${best.strategy} ${best.time} (record ${splits[realm - 1]})`);
}
