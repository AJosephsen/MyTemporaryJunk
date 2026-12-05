// Realm by realm: play the next realm with several strategies in parallel from the same snapshot,
// keep the best clear (time, with gold counted as time saved later) as state/saves/tour-realmK.json and continue from it.
// Usage: npm run tournament -- [--from SAVE] --realm K [--to 9] [--strategies a,b,c,d | --plan tournament.json]
// Without --from the first realm starts from a new game. --plan: {"1": ["a","b"], ...} strategies per realm
// (the first one listed is the best so far, the others are adjusted variants).
// Results: state/tournament.jsonl (one line per strategy and realm) and the printed table.
import { spawn } from 'node:child_process';
import { makeVideo } from './video.ts';
import { offerBest, loadBest } from './best.ts';
import { readFileSync, appendFileSync, copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';

const root = new URL('..', import.meta.url).pathname;
const args = process.argv.slice(2);
const opt = (n: string, d: string) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : d; };
const sec = (t: string) => t.split(':').reduce((a, x) => a * 60 + +x, 0);
const strategies = opt('strategies', 't-noplan-str,t-plan-str,t-noplan,t-aggr-str').split(',');
// Read again for every realm, so the plan of later realms can be edited while a tournament runs.
const planFor = (k: number) => opt('plan', '') ? (JSON.parse(readFileSync(root + opt('plan', ''), 'utf8')) as Record<string, string[]>)[k] : undefined;
const splits = JSON.parse(readFileSync(root + 'config.json', 'utf8')).target.splits as string[];
let from = opt('from', ''), realm = +opt('realm', '1');
// Where the realm started (game seconds and gold earned), to judge what a realm alone took. Unknown with --from
// unless --start-seconds and --start-wealth are given.
let prev: { seconds: number; wealth: number } | null = from ? (opt('start-seconds', '') ? { seconds: +opt('start-seconds', '0'), wealth: +opt('start-wealth', '0') } : null) : { seconds: 0, wealth: 0 };
const to = +opt('to', '9');
// --video FPS: every run records frames; the winners' frames are joined into one video (state/tournament-video.mp4).
const fps = +opt('video', '0'), winners: string[] = [];
const target = JSON.parse(readFileSync(root + 'config.json', 'utf8')).target;
const goldPerSec = (k: number) => {   // the record's gold per second in realm k (realm 9's rate after the last realm)
  k = Math.min(k, 9); const g = target.gold as number[], t = splits.map(sec);
  return (g[k - 1] - (k > 1 ? g[k - 2] : 0)) / (t[k - 1] - (k > 1 ? t[k - 2] : 0));
};
mkdirSync(root + 'state/runs', { recursive: true });

const run = (k: number, s: string) => new Promise<any>((done) => {
  // "name#r2": the same strategy once more, in its own folder.
  const state = `t${k}-${s.replace('#', '-')}`, log = `${root}state/runs/${state}.txt`;
  const p = spawn('node', ['--experimental-strip-types', '--no-warnings', 'src/cli.ts', 'play', ...(from ? ['--from', from] : ['--fresh']), '--fast', '--until', String(k),
    '--strategy', s.split('#')[0], '--state', state, ...(fps ? ['--video', String(fps), '--frames-only'] : []),
    // a seed per run folder, so copies of a strategy ("name#b") play out differently
    '--seed', String([...state].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7))], { cwd: root });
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
  // --from-best: every realm starts from the end of the best recorded previous realm (best.json), not from this
  // tournament's own winner.
  if (opt('from-best', '') && realm > 1) {
    const b = loadBest()[realm - 1];
    if (!b?.save || !b.end) { console.log(`no recorded save for the best realm ${realm - 1}`); break; }
    from = `best-realm${realm - 1}`; writeFileSync(`${root}state/saves/${from}.json`, b.save); prev = b.end;
  }
  console.log(`== realm ${realm} from ${from || 'a new game'} (record ${splits[realm - 1]})`);
  // --goal "8=1267": replay realm 8 (up to --rounds times) until a clear by 21:07 game time; keep the best of all rounds.
  const goal = Object.fromEntries(opt('goal', '').split(',').filter(Boolean).map((g) => g.split('=').map(Number)));
  let rs: any[] = [];
  for (let round = 1; round <= +opt('rounds', '4'); round++) {
    const got = await Promise.all((planFor(realm) ?? strategies).map((s) => run(realm, round > 1 ? `${s}#r${round}` : s)));
    rs.push(...got);
    const fast = Math.min(...rs.map((r) => r.seconds));
    if (!goal[realm] || fast <= goal[realm]) break;
    console.log(`realm ${realm} round ${round}: best ${fast} s, goal ${goal[realm]} s: again`);
  }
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
  // Every clear is a candidate for the best of this realm (best.json), judged by what this realm alone took.
  // Each run against the best recorded for this realm, judged by this realm alone.
  if (prev) {
    const b = loadBest()[realm], gps = goldPerSec(realm + 1);
    for (const r of rs) {
      if (!r.cleared) { console.log(`vs best realm ${realm} ${r.strategy.padEnd(14)} not cleared`); continue; }
      const sec = r.seconds - prev.seconds, earned = r.wealth - prev.wealth, score = Math.round(realm >= 9 ? sec : sec - earned / gps);
      console.log(`vs best realm ${realm} ${r.strategy.padEnd(14)} ${sec} s, ${earned} gold, score ${score}: ` +
        (!b ? 'first' : score < b.score ? `BETTER by ${b.score - score}` : `worse by ${score - b.score}`) + (b ? ` (best ${b.strategy} ${b.seconds} s, ${b.goldEarned} gold, score ${b.score})` : ''));
    }
  }
  if (prev) for (const r of rs.filter((r) => r.cleared))
    if (offerBest(realm, r.strategy, r.seconds - prev.seconds, r.wealth - prev.wealth, from || 'new game', { seconds: r.seconds, wealth: r.wealth }, r.save)) console.log(`new best for realm ${realm}: ${r.strategy}`);
  prev = { seconds: best.seconds, wealth: best.wealth };
  from = `${opt('tag', 'tour')}-realm${realm}`;   // --tag NAME: separate save names for a second tournament
  // Also keep every winner as tour-realmK-<score>: runs vary a lot, and a later tournament overwrites tour-realmK.
  copyFileSync(best.save, `${root}state/saves/${from}.json`);
  copyFileSync(best.save, `${root}state/saves/${from}-${Math.round(best.score)}.json`);
  if (fps) {
    winners.push(`${root}state/${best.state}/frames`);
    console.log(`video so far: ${makeVideo(winners, `${root}state/tournament-video.mp4`, fps)} frames`);
  }
  console.log(`best realm ${realm}: ${best.strategy} ${best.time} (record ${splits[realm - 1]})`);
}
