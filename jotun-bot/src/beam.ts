// Many full passes at once, realm by realm: after each realm keep the best `keep` runs, and continue each of them
// with width/keep new runs (different random seeds) for the next realm. Ranked like the tournament: time, with gold
// counted as the seconds it should save later (realm 9: time only).
// Usage: npm run beam -- [--strategy full] [--width 20] [--keep 5] [--from SAVE --realm K] [--to 9]
// Results: state/beam.jsonl, survivors as state/saves/beam-realmK-N.json.
import { spawn } from 'node:child_process';
import { readFileSync, appendFileSync, copyFileSync, existsSync, rmSync } from 'node:fs';

const root = new URL('..', import.meta.url).pathname;
const args = process.argv.slice(2);
const opt = (n: string, d: string) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : d; };
const sec = (t: string) => t.split(':').reduce((a, x) => a * 60 + +x, 0);
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const cfg = JSON.parse(readFileSync(root + 'config.json', 'utf8'));
const splits = (cfg.target.splits as string[]).map(sec), gold = cfg.target.gold as number[];
const goldPerSec = (k: number) => { k = Math.min(k, 9); return (gold[k - 1] - (k > 1 ? gold[k - 2] : 0)) / (splits[k - 1] - (k > 1 ? splits[k - 2] : 0)); };
const strategy = opt('strategy', 'full'), width = +opt('width', '20'), keep = +opt('keep', '5'), to = +opt('to', '9');
let realm = +opt('realm', '1');
let parents: string[] = [opt('from', '')];   // '' = a new game
let seed = 1000;

const run = (k: number, from: string, n: number) => new Promise<any>((done) => {
  const state = `beam-r${k}-${n}`, log = `${root}state/runs/${state}.txt`, s = ++seed;
  if (existsSync(log)) rmSync(log);
  const p = spawn('node', ['--experimental-strip-types', '--no-warnings', 'src/cli.ts', 'play', ...(from ? ['--from', from] : ['--fresh']),
    '--fast', '--until', String(k), '--strategy', strategy, '--state', state, '--seed', String(s)], { cwd: root });
  let out = '';
  p.stdout.on('data', (d) => { out += d; appendFileSync(log, d); });
  p.stderr.on('data', (d) => appendFileSync(log, d));
  p.on('close', () => {
    const m = out.match(new RegExp(`^realm realm=${k} cleared=(\\w+) time=([\\d:]+) .*gold=(\\d+) levels=(\\[[\\d,]+\\])`, 'm'));
    const levels = m ? JSON.parse(m[4]) as number[] : [];
    const r: any = { realm: k, from, n, seed: s, cleared: m?.[1] === 'true', seconds: m ? sec(m[2]) : Infinity, gold: m ? +m[3] : 0, levels,
      deaths: (out.match(/died=true/g) || []).length, save: `${root}state/${state}/saves/realm${k}.json` };
    r.wealth = r.gold + levels.reduce((a, l) => a + 50 * l * (l + 1), 0);
    r.score = !r.cleared ? Infinity : k >= 9 ? r.seconds : r.seconds - r.wealth / goldPerSec(k + 1);
    done(r);
  });
});

for (; realm <= to; realm++) {
  const per = Math.ceil(width / parents.length);
  console.log(`== realm ${realm}: ${parents.length} start(s) x ${per} runs (record ${clock(splits[realm - 1])})`);
  let n = 0;
  const rs = (await Promise.all(parents.flatMap((f) => Array.from({ length: per }, () => run(realm, f, ++n))))).sort((a, b) => a.score - b.score);
  for (const r of rs) appendFileSync(root + 'state/beam.jsonl', JSON.stringify(r) + '\n');
  const ok = rs.filter((r) => r.cleared && existsSync(r.save));
  if (!ok.length) { console.log('no run cleared the realm'); break; }
  const t = ok.map((r) => r.seconds);
  console.log(`realm ${realm}: ${ok.length}/${rs.length} cleared, best ${clock(t[0] === Math.min(...t) ? t[0] : Math.min(...t))}, ` +
    `median ${clock(t.slice().sort((a, b) => a - b)[t.length >> 1])}, worst ${clock(Math.max(...t))}; deaths ${rs.reduce((a, r) => a + r.deaths, 0)}`);
  parents = ok.slice(0, keep).map((r, i) => {
    const name = `beam-realm${realm}-${i + 1}`;
    copyFileSync(r.save, `${root}state/saves/${name}.json`);
    console.log(`  keep ${name}: ${clock(r.seconds)} wealth ${r.wealth} score ${Math.round(r.score)} levels ${JSON.stringify(r.levels)}`);
    return name;
  });
}
