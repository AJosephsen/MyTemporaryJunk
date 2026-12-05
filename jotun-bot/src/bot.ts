// The bot: reads the game state through the hook, decides, and presses keys / clicks like a player.
import type { Page } from 'playwright';
import { appendFileSync, mkdirSync } from 'node:fs';
import { saveGame, type Config, type Game } from './browser.ts';

export interface Thing { dx: number; dy: number; sx: number; sy: number }
export interface Monster extends Thing { name: string; level: number; hp: number; maxHp: number; size: number }
export interface Place { i: number; realm: number; found: boolean; cleared: boolean; temple: boolean; home: boolean; level?: number; stat?: number; name?: string; sx: number; sy: number }
export interface State {
  mode: number; zoom: number; gold: number; levels: number[]; stats: string[]; eff: number[]; hp: number; maxHp: number; dir: number;
  realm: number; hero: { sx: number; sy: number }; tile: number; time: number; altar: boolean; toAltar: { dx: number; dy: number } | null; splits: (number | undefined)[];
  monsters: Monster[]; bags: (Thing & { value: number })[]; places: Place[]; realms: { cleared: boolean; open: boolean }[];
}

/** Realm play order as grid cells (0 = top-left, 8 = bottom-right). Realm k's temple sells stat k. */
export const ORDER = [6, 7, 8, 5, 4, 3, 0, 1, 2];
const MODE = { title: -1, world: 0, realm: 1, lair: 2, temple: 3, home: 4 };

export function clock(sec: number) {
  const s = Math.floor(sec);
  return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export class Bot {
  page: Page;
  private held = new Set<string>();
  private game: Game;
  private cfg: Config & any;
  private dir: string;
  constructor(game: Game, cfg: Config & any, dir: string) {
    this.game = game; this.cfg = cfg; this.dir = dir;
    this.page = game.page;
    mkdirSync(dir, { recursive: true });
  }

  // ---------- basics ----------
  state(): Promise<State> { return this.page.evaluate(() => (window as any).__jotun.state()); }
  step(ms: number) { return this.game.step(ms); }
  log(event: string, data: Record<string, unknown> = {}) {
    appendFileSync(`${this.dir}/log.jsonl`, JSON.stringify({ event, ...data }) + '\n');
    console.log(event, Object.entries(data).map(([k, v]) => `${k}=${typeof v === 'object' ? JSON.stringify(v) : v}`).join(' '));
  }
  async keys(want: Set<string>) {
    for (const k of [...this.held]) if (!want.has(k)) { await this.page.keyboard.up(k); this.held.delete(k); }
    for (const k of want) if (!this.held.has(k)) { await this.page.keyboard.down(k); this.held.add(k); }
  }
  async tap(key: string) { await this.page.keyboard.down(key); await this.step(20); await this.page.keyboard.up(key); }
  async click(x: number, y: number) { await this.page.mouse.move(x, y); await this.page.mouse.down(); await this.step(20); await this.page.mouse.up(); }
  arrows(mx: number, my: number, dead: number) {
    const w = new Set<string>();
    if (Math.abs(mx) > dead) w.add(mx > 0 ? 'ArrowRight' : 'ArrowLeft');
    if (Math.abs(my) > dead) w.add(my > 0 ? 'ArrowDown' : 'ArrowUp');
    return w;
  }
  async waitFor(cond: (s: State) => boolean, ms: number) {
    for (let t = 0; t < ms; t += 50) { const s = await this.state(); if (cond(s)) return s; await this.step(50); }
    return null;
  }

  // ---------- navigation ----------
  async start() {
    for (let i = 0; i < 4 && (await this.state()).mode === MODE.title; i++) { await this.click(320, 300); await this.step(1200); }
  }
  /** Walk out of a lair, temple or home back to the realm map. */
  async leave() {
    const s = await this.state();
    if (s.mode < MODE.lair) return;
    await this.keys(new Set(['ArrowLeft']));
    await this.waitFor((s) => s.mode < MODE.lair, 8000);
    await this.keys(new Set());
    await this.step(300);
  }
  async goRealm(grid: number) {
    await this.leave();
    const s = await this.state();
    // zoom is about 1 on the world map and about 3 on a realm map (mode is the same for both).
    if (s.zoom > 1.5 && s.realm === grid) return;
    if (s.zoom > 1.5) {
      // Leave the realm by walking off its edge, toward the target realm.
      const dc = (grid % 3) - (s.realm % 3), dr = Math.floor(grid / 3) - Math.floor(s.realm / 3);
      await this.keys(this.arrows(dc, dr, 0));
      await this.waitFor((s) => s.zoom < 1.5, 10000);
      await this.keys(new Set());
      await this.waitFor((s) => s.zoom < 1.05, 3000);
    }
    const { width, height } = this.cfg.game.viewport;
    const x = ((grid % 3) + 0.5) * width / 3, y = (Math.floor(grid / 3) + 0.5) * height / 3;
    await this.click(x, y);
    await this.waitFor((s) => s.realm === grid, 8000);
    await this.click(x, y);
    await this.waitFor((s) => s.realm === grid && s.zoom > 2.9, 5000);
    await this.step(300);
  }
  /** On the realm map: walk to a place (this also reveals hidden lairs) and enter it. */
  async enter(p: Place) {
    for (let tries = 0; tries < 3; tries++) {
      const s = await this.state();
      const q = s.places[p.i];
      await this.click(q.sx, q.sy);
      await this.waitFor((s) => Math.hypot(s.hero.sx - s.places[p.i].sx, s.hero.sy - s.places[p.i].sy) < 8 || s.mode >= MODE.lair, 8000);
      if ((await this.state()).mode >= MODE.lair) break;
      const q2 = (await this.state()).places[p.i];
      await this.click(q2.sx, q2.sy);
      if (await this.waitFor((s) => s.mode >= MODE.lair, 3000)) break;
    }
    // The mode switches before the camera finishes zooming in; moving earlier walks straight out again.
    await this.waitFor((s) => s.zoom > 29, 4000);
  }

  // ---------- fighting ----------
  /** Fight until the lair is empty and the gold is picked up, or the hero dies. */
  async fight(): Promise<{ died: boolean; ms: number }> {
    const t = this.cfg.tactics, every = this.cfg.game.decideEveryMs;
    let ms = 0, lastTurn = -1e9;
    for (; ms < t.lairTimeoutMs; ms += every) {
      const s = await this.state();
      if (s.mode !== MODE.lair) { await this.keys(new Set()); return { died: true, ms }; }
      const L = s.eff[3];
      const lo = (8 + 2 * L) / 15, hi = (8 + 8 * L) / 15, strike = lo + t.strikeAt * (hi - lo);
      let want = new Set<string>();
      if (s.monsters.length) {
        // Target: the monster we can bring onto the sword point with the least movement.
        const cost = (m: Monster) => Math.min(Math.hypot(m.dx - strike, m.dy), t.allowTurn ? Math.hypot(m.dx + strike, m.dy) + 0.3 : 1e9);
        const m = [...s.monsters].sort((a, b) => cost(a) - cost(b))[0];
        const side = !t.allowTurn ? 1 : Math.hypot(m.dx - strike, m.dy) <= Math.hypot(m.dx + strike, m.dy) ? 1 : -1;
        if (side !== s.dir && ms - lastTurn > 250) { await this.tap('Space'); lastTurn = ms; }
        let mx = m.dx - side * strike, my = m.dy;
        // Dodge anything that is about to touch us and is not on the sword.
        for (const o of s.monsters) {
          const d = Math.hypot(o.dx, o.dy), touch = 0.3 * (o.size + 1) + t.dodgeMargin;
          const onSword = o.dx * side > lo - 0.3 * o.size && Math.abs(o.dy) < 0.3 * o.size + 0.15 * L;
          if (d < touch && !onSword) { mx -= (o.dx / (d || 0.01)) * 2; my -= (o.dy / (d || 0.01)) * 2; }
        }
        want = this.arrows(mx, my, t.deadZone);
      } else if (s.bags.length) {
        const b = [...s.bags].sort((a, b) => Math.hypot(a.dx, a.dy) - Math.hypot(b.dx, b.dy))[0];
        want = this.arrows(b.dx, b.dy, 0.05);
      } else { await this.keys(new Set()); return { died: false, ms }; }
      await this.keys(want);
      await this.step(every);
    }
    await this.keys(new Set());
    return { died: false, ms };
  }

  async clearLair(p: Place) {
    const before = await this.state();
    await this.enter(p);
    const r = await this.fight();
    const after = await this.state();
    await this.leave();
    const done = (await this.state()).places[p.i].cleared;
    this.log('lair', { realm: ORDER.indexOf(p.realm) + 1, level: p.level, cleared: done, died: r.died, fightSec: +(r.ms / 1000).toFixed(1),
      gold: after.gold - before.gold, time: clock(after.time) });
    return done;
  }

  // ---------- shopping ----------
  /** Spend gold greedily by weight / cost at open temples, visiting each temple once. */
  async shop() {
    let s = await this.state();
    const w = this.cfg.upgrades.weights as Record<string, number>;
    const open = s.places.filter((p) => p.temple && !p.home && p.stat !== undefined && p.stat >= 0 && s.realms[p.realm].open);
    const lv = s.levels.slice(); let gold = s.gold - (this.cfg.upgrades.keepGold || 0);
    const buys = new Map<number, number>();
    for (;;) {
      const opts = open.map((p) => ({ p, cost: (lv[p.stat!] + 1) * 100, score: (w[s.stats[p.stat!]] || 0) / ((lv[p.stat!] + 1) * 100) }))
        .filter((o) => o.score > 0 && o.cost <= gold).sort((a, b) => b.score - a.score);
      if (!opts.length) break;
      const o = opts[0]; gold -= o.cost; lv[o.p.stat!]++; buys.set(o.p.i, (buys.get(o.p.i) || 0) + 1);
    }
    for (const [i, n] of buys) {
      const p = s.places[i];
      await this.goRealm(p.realm);
      await this.enter(p);
      for (let t = 0; t < 6000; t += 50) {   // steer the hero's feet onto the altar
        const x = await this.state();
        if (x.altar || x.mode !== MODE.temple || !x.toAltar) break;
        await this.keys(this.arrows(x.toAltar.dx, x.toAltar.dy, 0.1)); await this.step(50);
      }
      await this.keys(new Set());
      for (let k = 0; k < n; k++) { await this.tap('Space'); await this.step(300); }
      s = await this.state();
      this.log('buy', { stat: p.name, times: n, levels: s.levels, gold: s.gold, time: clock(s.time) });
      await this.leave();
    }
  }

  // ---------- the run ----------
  async clearRealm(k: number) {
    const grid = ORDER[k];
    for (let attempt = 0; attempt < 4; attempt++) {
      await this.goRealm(grid);
      const s = await this.state();
      const lairs = s.places.filter((p) => p.realm === grid && !p.temple && !p.cleared).sort((a, b) => (a.level || 0) - (b.level || 0));
      if (!lairs.length) break;
      let failed = false;
      for (const p of lairs) { if (!(await this.clearLair(p))) { failed = true; break; } }
      if (failed) await this.shop();
    }
    const s = await this.state();
    this.log('realm', { realm: k + 1, cleared: s.realms[grid].cleared, time: clock(s.time), target: this.cfg.target.splits[k], gold: s.gold, levels: s.levels });
    await saveGame(this.page, `${this.dir}/save.json`);
    return s.realms[grid].cleared;
  }

  async play(untilRealm = 9) {
    await this.start();
    for (let k = 0; k < untilRealm; k++) {
      const s = await this.state();
      if (s.realms[ORDER[k]].cleared) continue;
      await this.shop();
      if (!(await this.clearRealm(k))) { this.log('stuck', { realm: k + 1 }); return; }
    }
  }
}
