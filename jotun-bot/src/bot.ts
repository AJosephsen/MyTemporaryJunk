// The bot: reads the game state through the hook, decides, and presses keys / clicks like a player.
import type { Page } from 'playwright';
import { appendFileSync, mkdirSync } from 'node:fs';
import { saveGame, type Config, type Game } from './browser.ts';

export interface Thing { dx: number; dy: number; sx: number; sy: number }
export interface Monster extends Thing { name: string; level: number; hp: number; maxHp: number; size: number; shoots: boolean }
export interface Place { i: number; realm: number; found: boolean; cleared: boolean; temple: boolean; home: boolean; level?: number; stat?: number; name?: string; sx: number; sy: number }
export interface State {
  mode: number; zoom: number; gold: number; levels: number[]; stats: string[]; eff: number[]; hp: number; maxHp: number; dir: number;
  realm: number; hero: { sx: number; sy: number }; tile: number; time: number; altar: boolean; toAltar: { dx: number; dy: number } | null; splits: (number | undefined)[];
  monsters: Monster[]; dying: number; bullets: (Thing & { vx: number; vy: number; size: number; wait: number; speed: number })[]; heroSpeed: number; bags: (Thing & { value: number })[]; places: Place[]; realms: { cleared: boolean; open: boolean }[];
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
    // Escape leaves a lair or temple at once (no walk to the edge).
    // A short tap: held longer, the same key would also take the hero off the realm map.
    await this.keys(new Set());
    for (let k = 0; k < 4; k++) { await this.tap('Escape'); if (await this.waitFor((s) => s.mode < MODE.lair, 2000)) break; }
    // Clicks are ignored while the camera zooms out, so wait for the realm view (zoom about 3).
    await this.waitFor((s) => s.zoom < 3.2, 5000);
  }
  async goRealm(grid: number) {
    const T: number[] = [(await this.state()).time];
    await this.leave();
    const s = await this.state(); T.push(s.time);
    // zoom is about 1 on the world map and about 3 on a realm map (mode is the same for both).
    if (s.zoom > 1.5 && s.realm === grid) return;
    if (s.zoom > 1.5) {
      // Escape leaves the realm for the world map.
      // Escape is ignored while the camera still zooms in on the realm: wait for it, and try again if needed.
      await this.keys(new Set());
      for (let k = 0; k < 4; k++) {
        await this.waitFor((s) => s.zoom > 2.9 || s.zoom < 1.5, 3000);
        if ((await this.state()).zoom < 1.5) break;
        await this.tap('Escape');
        if (await this.waitFor((s) => s.zoom < 1.5, 3000)) break;
      }
      await this.keys(new Set());
      await this.waitFor((s) => s.zoom < 1.05, 3000);
    }
    T.push((await this.state()).time);
    const { width, height } = this.cfg.game.viewport;
    const x = ((grid % 3) + 0.5) * width / 3, y = (Math.floor(grid / 3) + 0.5) * height / 3;
    // The hero walks to the clicked realm (about 3 s to a neighbour). A click is sometimes ignored (camera still
    // settling): click again whenever the hero has not started moving within half a second.
    for (let k = 0; k < 16 && (await this.state()).realm !== grid; k++) {
      const h0 = (await this.state()).hero;
      await this.click(x, y);
      if (await this.waitFor((s) => s.realm === grid, 500)) break;
      const h1 = (await this.state()).hero;
      if (Math.hypot(h1.sx - h0.sx, h1.sy - h0.sy) > 2) await this.waitFor((s) => s.realm === grid, 6000);
    }
    T.push((await this.state()).time);
    await this.click(x, y);
    await this.waitFor((s) => s.realm === grid && s.zoom > 2.9, 5000);
    await this.step(300);
    T.push((await this.state()).time);
    this.log('go', { realm: ORDER.indexOf(grid) + 1, sec: T.slice(1).map((t, k) => +(t - T[k]).toFixed(1)) });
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

  /** Walk into the Temple of Victory (realm 9's temple) and stand at its altar, where the realm times are shown. */
  async visitVictory() {
    let s = await this.state();
    const t = s.places.find((p) => p.temple && p.realm === ORDER[8]);
    if (!t) throw new Error('no Temple of Victory found');
    await this.goRealm(ORDER[8]); await this.game.step(500);
    await this.enter(t); await this.game.step(800);
    for (let k = 0; k < 200; k++) {
      s = await this.state();
      if (s.altar || !s.toAltar) break;
      await this.keys(this.arrows(s.toAltar.dx, s.toAltar.dy, 0.1)); await this.game.step(50);
    }
    await this.keys(new Set()); await this.game.step(4000);   // a few seconds on the times screen
    return s;
  }

  // ---------- fighting ----------
  /** Fight until the lair is empty and the gold is picked up, or the hero dies. */
  /** Fight quality of the last fight: share of decisions with a monster inside sword reach, and how many on average. */
  onTarget = { decisions: 0, inReach: 0, monsters: 0, alive: 0 };
  async fight(): Promise<{ died: boolean; ms: number }> {
    this.onTarget = { decisions: 0, inReach: 0, monsters: 0, alive: 0 };
    const t = this.cfg.tactics, every = this.cfg.game.decideEveryMs;
    let ms = 0, lastTurn = -1e9, prev: State | null = null, lastKeys = new Set<string>(), shot = false;
    let hpLow = Infinity, lastProgress = 0;
    let bagChase = { n: Infinity, best: Infinity, since: 0 };
    for (; ms < t.lairTimeoutMs; ms += every) {
      const s = await this.state();
      if (s.mode !== MODE.lair || s.hp <= 0) {
        // Dead (the lair is left after a death animation) or walked out. Log the last moment before it happened.
        await this.keys(new Set());
        if (s.hp <= 0) await this.waitFor((x) => x.mode !== MODE.lair, 5000);
        if (prev) this.log(s.hp > 0 ? 'walked-out' : 'death', { hp: Math.round(prev.hp), maxHp: prev.maxHp, held: [...lastKeys],
          near: prev.monsters.filter((m) => Math.hypot(m.dx, m.dy) < 2.5).map((m) => `${m.name} L${m.level} s${m.size.toFixed(1)} @${m.dx.toFixed(2)},${m.dy.toFixed(2)}`),
          bullets: prev.bullets.map((b) => `@${b.dx.toFixed(2)},${b.dy.toFixed(2)} v${b.vx.toFixed(2)},${b.vy.toFixed(2)} s${b.size.toFixed(1)}`) });
        return { died: true, ms };
      }
      prev = s;
      // A fight is only given up when the monsters have lost no health for stallMs (a hard lair may simply be long).
      const hpNow = s.monsters.reduce((a, m) => a + m.hp, 0) + s.monsters.length * 1e6;
      if (hpNow < hpLow) { hpLow = hpNow; lastProgress = ms; }
      else if (ms - lastProgress > (t.stallMs ?? 30000)) { this.log('stalled', { sec: (ms - lastProgress) / 1000, monsters: s.monsters.length }); break; }
      if (!shot && ms >= (this.cfg.game.shotAtMs ?? 3000) && s.monsters.length && this.shotPath) {
        shot = true; await this.game.shot(this.shotPath);
      }
      const L = s.eff[3];
      // One hit per swing when any hit circle (centres lo..hi ahead, radius 0.3*size+0.15*L) overlaps the monster,
      // so stand near the far edge of that reach: safely outside touch range (0.3*(size+1)).
      const lo = (8 + 2 * L) / 15, hi = (8 + 8 * L) / 15;
      // With `strikeMid` a long sword aims at the middle of its reach (more monsters fit in), never inside touch range.
      const reach = (m: Monster) => {
        const tip = hi + 0.3 * m.size + 0.15 * L - t.reachMargin;
        return t.strikeMid ? Math.min(tip, Math.max(0.3 * (m.size + 1) + t.dodgeMargin + 0.4, (lo + hi) / 2)) : tip;
      };
      let want = new Set<string>();
      if (s.monsters.length) {
        const hit = s.monsters.filter((m) => { const r = 0.3 * m.size + 0.15 * L, x = m.dx * s.dir; return x > lo - r && x < hi + r && Math.abs(m.dy) < r; }).length;
        this.onTarget.decisions++; this.onTarget.monsters += hit; this.onTarget.alive += s.monsters.length; if (hit) this.onTarget.inReach++;
        // Target: the monster we can bring onto the sword point with the least movement; shooters first
        // (`shooterPriority` tiles of extra walking are accepted to reach one).
        const cost = (m: Monster) => Math.min(Math.hypot(m.dx - reach(m), m.dy), t.allowTurn ? Math.hypot(m.dx + reach(m), m.dy) + 0.3 : 1e9)
          - (m.shoots ? t.shooterPriority ?? 0 : 0);
        // keepLast: the last monster of a lair drops 5+ bags valued by its own level (others drop at most one), so the
        // highest-level monster must die last. Once it is within keepLast hits of dying, and weaker ones are still
        // alive, it is neither targeted nor (with group aim) kept in reach.
        const top = Math.max(...s.monsters.map((o) => o.level)), weaker = s.monsters.some((o) => o.level < top);
        const keep = (o: Monster) => !!t.keepLast && weaker && o.level === top && o.hp <= t.keepLast * s.eff[0];
        const pool = s.monsters.filter((o) => !keep(o));
        const m = [...(pool.length ? pool : s.monsters)].sort((a, b) => cost(a) - cost(b))[0], strike = reach(m);
        let side = !t.allowTurn ? 1 : Math.hypot(m.dx - strike, m.dy) <= Math.hypot(m.dx + strike, m.dy) ? 1 : -1;
        let mx = m.dx - side * strike, my = m.dy;
        // Group aim: a swing only hits on the facing side, so look for a safe standing spot (beside any monster, facing
        // either way) that puts the most monsters inside the sword's reach; walking further costs a little.
        if (t.groupAim) {
          const inReach = (px: number, py: number, sd: number) => s.monsters.reduce((a, o) => {
            const r = 0.3 * o.size + 0.15 * L, x = (o.dx - px) * sd;
            return a + (x > lo - r && x < hi + r && Math.abs(o.dy - py) < r ? (keep(o) ? -5 : 1) : 0);
          }, 0);
          const safe = (px: number, py: number) => s.monsters.every((o) => Math.hypot(o.dx - px, o.dy - py) > 0.3 * (o.size + 1) + t.dodgeMargin + 0.3);
          let best = { score: -Infinity, px: mx, py: my, sd: side };
          for (const o of pool.length ? pool : s.monsters) for (const sd of t.allowTurn ? [1, -1] : [1]) {
            const r = 0.3 * o.size + 0.15 * L;
            for (const d of [lo, (lo + hi) / 2, hi]) for (const k of [-0.6, 0, 0.6]) {
              const px = o.dx - sd * d, py = o.dy + k * r;
              if (!safe(px, py)) continue;
              const score = inReach(px, py, sd) - (t.groupWalkCost ?? 0.15) * Math.hypot(px, py) + (sd === s.dir ? 0.1 : 0);
              if (score > best.score) best = { score, px, py, sd };
            }
          }
          if (best.score > -Infinity) { side = best.sd; mx = best.px; my = best.py; }
        }
        if (side !== s.dir && ms - lastTurn > 250) { await this.tap('Space'); lastTurn = ms; }
        // Bullets are aimed at where we are: while one is in flight keep sliding up and down within sword reach.
        if (t.strafe && s.bullets.some((b) => b.wait <= 0)) {
          const band = Math.max(0.1, 0.3 * m.size + 0.15 * L - t.reachMargin) * t.strafe;
          if (Math.abs(m.dy + this.strafeDir * band) < t.deadZone * 1.5 || this.room(s, 0, -this.strafeDir) < 1) this.strafeDir = -this.strafeDir;
          my = m.dy + this.strafeDir * band;
        }
        // Margin grows as health drops: aggressive when healthy, careful when hurt.
        const margin = 1 + (t.lowHpCaution ?? 1) * (1 - s.hp / s.maxHp);
        // Danger: anything about to touch us. A monster on the sword may come a little closer, never into touch range.
        // Dodging then replaces the attack move, and we face the nearest threat so we keep hitting it while backing off.
        let ax = 0, ay = 0, near: Monster | null = null;
        for (const o of s.monsters) {
          const d = Math.hypot(o.dx, o.dy), contact = 0.3 * (o.size + 1);
          const onSword = o.dx * s.dir > lo - 0.3 * o.size && Math.abs(o.dy) < 0.3 * o.size + 0.15 * L;
          if (d < (contact + t.dodgeMargin) * margin && !(onSword && d > contact + 0.1)) {
            ax -= o.dx / (d || 0.01); ay -= o.dy / (d || 0.01);
            if (!near || d < Math.hypot(near.dx, near.dy)) near = o;
          }
        }
        if (near) {
          mx = ax * 3; my = ay * 3;
          const face = near.dx >= 0 ? 1 : -1;
          if (face !== s.dir && ms - lastTurn > 150) { await this.tap('Space'); lastTurn = ms; }
        }
        if (t.planner) { if (!t.groupAim) { mx = m.dx - side * strike; my = m.dy; } want = this.plan(s, mx, my, side, lo, hi, L); }
        else {
          [mx, my] = this.dodgeBullets(s, mx, my, near ? [ax * 3, ay * 3] : null);
          want = this.arrows(mx, my, t.deadZone);
        }
      } else if (s.dying) {
        want = new Set(); // bags appear when the death animation ends
      } else if (s.bags.length) {
        // A bag can land where the hero cannot reach it. Progress = a bag picked up or the nearest one closer;
        // after 3 s without progress the remaining bags are given up (the lair is already cleared).
        const b = [...s.bags].sort((a, b) => Math.hypot(a.dx, a.dy) - Math.hypot(b.dx, b.dy))[0], d = Math.hypot(b.dx, b.dy);
        if (s.bags.length < bagChase.n || d < bagChase.best - 0.05) bagChase = { n: s.bags.length, best: d, since: ms };
        else if (ms - bagChase.since > 3000) {
          this.log('bags-given-up', { bags: s.bags.length, gold: s.bags.reduce((a, x) => a + x.value, 0), dist: +d.toFixed(2) });
          await this.keys(new Set()); return { died: false, ms };
        }
        // The planner keeps off the room's edge, where bags often land: walk straight when nothing is flying.
        if (t.planner && s.bullets.length) want = this.plan(s, b.dx, b.dy);
        else { const [mx, my] = this.dodgeBullets(s, b.dx, b.dy); want = this.arrows(mx, my, 0.05); }
      } else { await this.keys(new Set()); return { died: false, ms }; }
      if (process.env.JOTUN_DEBUG && s.bullets.some((b) => Math.hypot(b.dx, b.dy) < 2))
        this.log('dbg', { ms, hp: Math.round(s.hp), want: [...want], hero: [Math.round(s.hero.sx), Math.round(s.hero.sy)], tile: +s.tile.toFixed(1),
          b: s.bullets.filter((b) => Math.hypot(b.dx, b.dy) < 2).map((b) => `${b.dx.toFixed(2)},${b.dy.toFixed(2)} v${b.vx.toFixed(2)},${b.vy.toFixed(2)} w${b.wait.toFixed(2)}`) });
      await this.keys(want); lastKeys = want;
      await this.step(every);
    }
    await this.keys(new Set());
    return { died: false, ms };
  }

  /** Step sideways out of the path of any bullet that would hit us within `tactics.bulletLookahead` tiles. */
  private dodgeSide: { x: number; y: number; tick: number } | null = null;
  private tick = 0;
  private strafeDir = 1;
  private orbitDir = 1;
  /**
   * Movement planner: try the 8 directions and standing still, look `planSec` ahead (bullets fly straight at their
   * speed after their wait, monsters are taken where they are), and take the move that stays clear of everything
   * while getting closest to the goal (gx, gy tiles from the hero). Walking off the screen leaves the lair: avoided.
   */
  plan(s: State, gx: number, gy: number, side = 0, lo = 0, hi = 0, L = 1): Set<string> {
    const t = this.cfg.tactics, H = t.planSec ?? 0.6, dt = 0.05, v = s.heroSpeed || 1.5;
    const margin = (t.dodgeMargin ?? 0.2) * (1 + (t.lowHpCaution ?? 1) * (1 - s.hp / s.maxHp));
    const g = Math.hypot(gx, gy), D = Math.SQRT1_2;
    const dirs: [number, number][] = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [D, D], [D, -D], [-D, D], [-D, -D]];
    // Orbit: aimed bullets miss a hero that keeps moving across the line of fire, so while a shooter is alive
    // reward moving sideways to the nearest one (one rotation direction, flipped at a wall) and punish standing still.
    const shooter = s.monsters.filter((m) => m.shoots).sort((a, b) => Math.hypot(a.dx, a.dy) - Math.hypot(b.dx, b.dy))[0];
    let tx = 0, ty = 0;
    if (shooter && t.orbit) {
      const d = Math.hypot(shooter.dx, shooter.dy) || 1;
      tx = (-shooter.dy / d) * this.orbitDir; ty = (shooter.dx / d) * this.orbitDir;
      if (this.room(s, tx, ty) < 1.2) { this.orbitDir = -this.orbitDir; tx = -tx; ty = -ty; }
    }
    let best: [number, number] = [0, 0], bestScore = -Infinity;
    for (const [ux, uy] of dirs) {
      let clear = Infinity, hitAt = Infinity;
      const room = ux || uy ? this.room(s, ux, uy) : Infinity;
      for (let k = 1; k * dt <= H + 1e-9; k++) {
        const tt = k * dt, step = Math.min(v * tt, Math.max(0, room - 0.6)), hx = ux * step, hy = uy * step;
        let c = Infinity;
        for (const b of s.bullets) {
          const bt = Math.max(0, tt - Math.max(0, b.wait)), bx = b.dx + b.vx * b.speed * bt, by = b.dy + b.vy * b.speed * bt;
          c = Math.min(c, Math.hypot(bx - hx, by - hy) - 0.3 * (b.size + 1) * 0.8 - margin);
        }
        for (const m of s.monsters) c = Math.min(c, Math.hypot(m.dx - hx, m.dy - hy) - 0.3 * (m.size + 1) - margin);
        clear = Math.min(clear, c);
        if (c < 0 && hitAt === Infinity) hitAt = tt;
      }
      const toward = g > 1e-6 ? ((ux * gx + uy * gy) / g) * Math.min(1, g / 0.3) : (ux || uy ? -0.2 : 0);
      const orbit = shooter && t.orbit ? t.orbit * (ux || uy ? ux * tx + uy * ty : -1) : 0;
      // `hitWeight`: reward ending up with more monsters inside the sword's reach (0.3 s ahead, facing `side`).
      let hits = 0;
      if (t.hitWeight && side) {
        const step = Math.min(v * 0.3, Math.max(0, room - 0.6)), px = ux * step, py = uy * step;
        for (const m of s.monsters) {
          const r = 0.3 * m.size + 0.15 * L, x = (m.dx - px) * side;
          if (x > lo - r && x < hi + r && Math.abs(m.dy - py) < r) hits++;
        }
      }
      const score = (hitAt < Infinity ? -100 + 50 * hitAt : 4 * Math.min(clear, 0.5)) + toward + orbit + (t.hitWeight ?? 0) * Math.min(hits, 3) - (room < 0.8 ? 5 : 0);
      if (score > bestScore) { bestScore = score; best = [ux, uy]; }
    }
    return this.arrows(best[0], best[1], 0.1);
  }

  /** `away`: escape vector from a monster about to touch us; the sidestep is then added to it, on its side. */
  dodgeBullets(s: State, mx: number, my: number, away: [number, number] | null = null): [number, number] {
    const t = this.cfg.tactics, ahead = t.bulletLookahead ?? 4;
    this.tick++;
    for (const b of s.bullets) {
      const hx = -b.dx, hy = -b.dy;                       // hero relative to bullet
      const along = hx * b.vx + hy * b.vy;                // > 0: bullet is coming toward us
      if (along < -0.3 || along > ahead) continue;
      const px = hx - along * b.vx, py = hy - along * b.vy; // closest-approach offset
      const miss = Math.hypot(px, py), hit = 0.3 * (b.size + 1) * 0.8 + (t.bulletMargin ?? 0.2);
      if (miss >= hit) continue;
      // Sideways direction: keep the side chosen in the last moments (flip-flopping keeps us on the line), else
      // move further the way we are already off the line, else the side with more room before the lair's edge.
      let sx = -b.vy, sy = b.vx;
      const c = this.dodgeSide;
      if (c && this.tick - c.tick < 8) { if (sx * c.x + sy * c.y < 0) { sx = -sx; sy = -sy; } }
      else if (miss > 0.1) { if (sx * px + sy * py < 0) { sx = -sx; sy = -sy; } }
      else if (this.room(s, sx, sy) < this.room(s, -sx, -sy)) { sx = -sx; sy = -sy; }
      if (away && sx * away[0] + sy * away[1] < 0) { sx = -sx; sy = -sy; }
      if (this.room(s, sx, sy) < 0.7) { sx = -sx; sy = -sy; } // no room that way: the edge exits the lair
      this.dodgeSide = { x: sx, y: sy, tick: this.tick };
      const k = 4 * (1 - miss / hit) + 1;
      mx = sx * k + (away ? away[0] : 0); my = sy * k + (away ? away[1] : 0); // dodging wins over attacking
    }
    return this.keepIn(s, mx, my);
  }
  /** Tiles of room from the hero to the screen edge (= lair edge) in direction (x, y). */
  room(s: State, x: number, y: number) {
    const { width: w, height: h } = this.cfg.game.viewport, n = Math.hypot(x, y) || 1;
    const tx = x > 0 ? (w - s.hero.sx) : s.hero.sx, ty = y > 0 ? (h - s.hero.sy) : s.hero.sy;
    return Math.min(Math.abs(x / n) > 0.1 ? tx / Math.abs(x / n) : 1e9, Math.abs(y / n) > 0.1 ? ty / Math.abs(y / n) : 1e9) / s.tile;
  }
  /** Walking off the screen leaves the lair: never move outward within `tactics.edgeTiles` of an edge. */
  keepIn(s: State, mx: number, my: number): [number, number] {
    const { width: w, height: h } = this.cfg.game.viewport, e = (this.cfg.tactics.edgeTiles ?? 1) * s.tile;
    if (s.hero.sx < e && mx < 0 || s.hero.sx > w - e && mx > 0) mx = 0;
    if (s.hero.sy < e && my < 0 || s.hero.sy > h - e && my > 0) my = 0;
    return [mx, my];
  }

  /** Gold per second of game time (entry to exit) measured for each lair the hero survived. */
  private rates = new Map<number, number>();
  private deaths = new Map<number, number>();
  private shotPath = '';
  private lairCount = 0;
  /**
   * Clear a lair. With `retry.variants` in the config, a death is undone: the save from just before the lair is
   * reloaded and the lair tried again with the next tactics variant (merged over `tactics`). Logs which one worked.
   */
  async clearLair(p: Place) {
    const variants = (this.cfg.retry?.variants ?? []) as Record<string, any>[];
    if (!variants.length) return this.attemptLair(p);
    await this.goRealm(p.realm);
    // tacticsByRealm: {"1": {...}} overrides tactics in that realm (early realms want other fighting than late ones).
    const all = this.cfg.tactics, realmT = this.cfg.tacticsByRealm?.[ORDER.indexOf(p.realm) + 1] ?? {};
    const save = await this.game.snapshot(), base = { ...all, ...realmT };
    this.cfg.tactics = base;
    try {
    for (let k = 0; ; k++) {
      const done = await this.attemptLair(p);
      this.cfg.tactics = base;
      if (done || !this.lastDied || k >= variants.length) {
        if (k > 0) this.log('retry-result', { realm: ORDER.indexOf(p.realm) + 1, level: p.level, tries: k + 1, won: done, variant: k ? variants[k - 1].name : 'base' });
        return done;
      }
      this.log('restore', { realm: ORDER.indexOf(p.realm) + 1, level: p.level, next: variants[k].name });
      await this.game.restore(save);
      await this.start();
      this.cfg.tactics = { ...base, ...variants[k] };
    }
    } finally { this.cfg.tactics = all; }
  }
  private lastDied = false;

  async attemptLair(p: Place) {
    await this.goRealm(p.realm);   // shopping may have taken us to another realm
    const before = await this.state();
    const realm = ORDER.indexOf(p.realm) + 1, n = ++this.lairCount;
    this.shotPath = `${this.dir}/shots/${String(n).padStart(3, '0')}-realm${realm}-level${p.level}.png`;
    await this.enter(p);
    let inside = await this.state();
    // Re-entering a lair spawns new monsters (Escape + enter costs about 2 s). tactics.reroll {tries, factor}:
    // re-enter while the spawn's expected gold per monster HP is below factor x the median seen in this realm.
    const rr = this.cfg.tactics.reroll;
    for (let k = 0; rr && k < rr.tries && inside.monsters.length; k++) {
      const v = this.spawnValue(inside), seen = (this.spawns[realm] ??= []);
      seen.push(v);
      const med = seen.slice().sort((a, b) => a - b)[Math.floor(seen.length / 2)];
      if (seen.length < 3 || v >= med * (rr.factor ?? 1)) break;
      this.log('reroll', { realm, level: p.level, value: +v.toFixed(3), median: +med.toFixed(3) });
      await this.leave(); await this.enter(p); inside = await this.state();
    }
    const t1 = inside.time;
    const r = await this.fight();
    const after = await this.state();
    await this.leave();
    const end = await this.state(), done = end.places[p.i].cleared && !r.died;
    this.lastDied = r.died;
    // Seconds of game time: walking in (incl. zoom), fighting, walking out (incl. zoom).
    const phases = [t1 - before.time, after.time - t1, end.time - after.time].map((x) => +x.toFixed(1));
    if (!r.died) this.rates.set(p.i, (after.gold - before.gold) / Math.max(1, end.time - before.time));
    // Calibrate fight seconds per (lair level / damage) for the shop's time-saved estimate (running average).
    if (done && p.level) { const k = phases[1] * this.dps(before.levels) / p.level; this.secPerLevel = this.secPerLevel ? 0.6 * this.secPerLevel + 0.4 * k : k; }
    // One line per lair visit in lairs.jsonl: what was fought, how long it took, with which upgrades, for how much gold.
    const count = new Map<string, number>();
    for (const m of inside.monsters) count.set(`${m.name} L${m.level}`, (count.get(`${m.name} L${m.level}`) || 0) + 1);
    appendFileSync(`${this.dir}/lairs.jsonl`, JSON.stringify({
      n, realm, lairLevel: p.level, died: r.died, cleared: end.places[p.i].cleared,
      start: +before.time.toFixed(1), seconds: { walkIn: phases[0], fight: phases[1], walkOut: phases[2], total: +(end.time - before.time).toFixed(1) },
      monsters: Object.fromEntries(count), monsterCount: inside.monsters.length, monsterHp: Math.round(inside.monsters.reduce((a, m) => a + m.maxHp, 0)),
      upgrades: Object.fromEntries(before.stats.map((name, i) => [name, before.levels[i]])),
      goldBefore: Math.round(before.gold), goldWon: Math.round(after.gold - before.gold),
      onTargetPct: Math.round((100 * this.onTarget.inReach) / Math.max(1, this.onTarget.decisions)),
      inReachAvg: +(this.onTarget.monsters / Math.max(1, this.onTarget.decisions)).toFixed(2),
      aliveAvg: +(this.onTarget.alive / Math.max(1, this.onTarget.decisions)).toFixed(2),
      hpLeft: Math.round(after.hp), shot: r.died ? null : this.shotPath.slice(this.dir.length + 1),
    }) + '\n');
    this.log('lair', { realm: ORDER.indexOf(p.realm) + 1, level: p.level, cleared: end.places[p.i].cleared, died: r.died, fightSec: +(r.ms / 1000).toFixed(1),
      gold: after.gold - before.gold, time: clock(after.time), goldPerMin: Math.round(((after.gold - before.gold) / Math.max(1, end.time - before.time)) * 60), phases,
      onTarget: Math.round((100 * this.onTarget.inReach) / Math.max(1, this.onTarget.decisions)) + '%',
      hitShare: Math.round((100 * this.onTarget.monsters) / Math.max(1, this.onTarget.alive)) + '%' });
    return done;
  }
  /** The cleared lair with the best measured gold rate, else the highest cleared lair of a cleared realm. */
  bestGrindLair(s: State): Place | null {
    const best = [...this.rates].filter(([i]) => s.places[i].cleared).sort((a, b) => b[1] - a[1])[0];
    if (best) return s.places[best[0]];
    return s.places.filter((p) => !p.temple && p.cleared && s.realms[p.realm].cleared).sort((a, b) => (b.level || 0) - (a.level || 0))[0] ?? null;
  }
  /** Replay the cleared lair with the best measured gold rate until a worthwhile purchase is affordable, then buy. */
  async grind() {
    for (let n = 0; n < (this.cfg.upgrades.maxGrindLairs ?? 6); n++) {
      if (await this.shop()) return;
      const s = await this.state();
      let best = [...this.rates].filter(([i]) => s.places[i].cleared).sort((a, b) => b[1] - a[1])[0];
      // No measurements yet (e.g. right after a restore): the highest cleared lair of a cleared realm.
      if (!best) {
        const c = s.places.filter((p) => !p.temple && p.cleared && s.realms[p.realm].cleared).sort((a, b) => (b.level || 0) - (a.level || 0))[0];
        if (c) best = [c.i, 0];
      }
      if (!best) break;
      const p = s.places[best[0]];
      this.log('grind', { realm: ORDER.indexOf(p.realm) + 1, level: p.level, goldPerMin: Math.round(best[1] * 60), gold: s.gold });
      await this.goRealm(p.realm);
      await this.clearLair(p);
    }
    await this.shop(true);
  }

  // ---------- shopping ----------
  /** Estimated gold per minute (relative units) with the given stat levels; see `model` in config.json. */
  private secPerLevel = 0;
  private spawns: Record<number, number[]> = {};
  /** Expected gold per monster HP of a spawn, from the game's rules: a bag is worth round(7 L / sqrt(1 + L/200)) for a
   *  level-L monster; every monster but the last drops one with chance 1 - 0.5^luck, the last drops 5 + luck + 0..5. */
  spawnValue(s: State) {
    const A = this.cfg.stats as [string, number, number][], luck = A[5][1] + A[5][2] * s.levels[5];
    const bag = (L: number) => Math.round(7 * L / Math.sqrt(1 + L / 200));
    const lv = s.monsters.map((m) => m.level).sort((a, b) => b - a);
    const gold = lv.slice(1).reduce((a, L) => a + (1 - 0.5 ** luck) * bag(L), 0) + (7 + luck) * bag(lv[0]);
    return gold / s.monsters.reduce((a, m) => a + m.maxHp, 0);
  }
  /** Damage per second relative to no upgrades: Strength x Fury x Length^lengthExp. */
  dps(lv: number[]) {
    const A = this.cfg.stats as [string, number, number][], e = (i: number) => (A[i][1] + A[i][2] * lv[i]) / A[i][1];
    return e(0) * e(4) * e(3) ** this.cfg.model.lengthExp;
  }
  /** Estimated fight seconds for the lairs still to clear in the current realm (the time a shop trip can save). */
  fightLeft(s: State, lv: number[]) {
    const realm = ORDER.find((r) => !s.realms[r].cleared);
    const k = this.secPerLevel || this.cfg.model.fightSec;
    return s.places.filter((p) => p.realm === realm && !p.temple && !p.cleared && p.level).reduce((a, p) => a + k * p.level! / this.dps(lv), 0);
  }
  goldPerMin(s: State, lv: number[]) {
    const m = this.cfg.model, A = this.cfg.stats as [string, number, number][];
    const eff = (i: number) => A[i][1] + A[i][2] * lv[i], base = (i: number) => A[i][1];
    const dps = (eff(0) / base(0)) * (eff(4) / base(4)) * (eff(3) / base(3)) ** m.lengthExp;
    // Fight time grows with the level of the lairs ahead (monster HP is proportional to level).
    const next = s.places.filter((p) => !p.temple && !p.cleared && p.level);
    const level = next.length ? Math.min(...next.map((p) => p.level!)) : 1;
    const luck = eff(5), gold = m.monsters * (1 - 0.5 ** luck) + 7.5 + luck;
    const sec = m.fightSec * level / dps + m.walkSec * base(2) / eff(2) + m.fixedSec;
    return gold / sec;
  }
  /** Spend gold greedily by weight / cost at open temples, visiting each temple once. */
  /** Buy only when it is worth the trip (`upgrades.minGain`, `minPerTemple` per temple), unless forced. */
  async shop(force = false) {
    let s = await this.state();
    const u = this.cfg.upgrades;
    const open = s.places.filter((p) => p.temple && !p.home && p.stat !== undefined && p.stat >= 0 && s.realms[p.realm].cleared);
    const lv = s.levels.slice(); let gold = s.gold - (this.cfg.upgrades.keepGold || 0);
    const buys = new Map<number, number>();
    // upgrades.minLevels: {"7": {"Movement": 10}} buys a stat up to that level first, from that realm on
    // (Movement keeps the hero out of bullet streams, which the gold model does not see).
    const realmNow = ORDER.findIndex((r) => !s.realms[r].cleared) + 1 || 9, need = new Set<number>();
    for (const [r, mins] of Object.entries(u.minLevels ?? {}) as [string, Record<string, number>][]) {
      if (realmNow < +r) continue;
      for (const p of open) {
        const want = mins[s.stats[p.stat!]];
        while (want && lv[p.stat!] < want && (lv[p.stat!] + 1) * 100 <= gold) {
          gold -= (lv[p.stat!] + 1) * 100; lv[p.stat!]++; buys.set(p.i, (buys.get(p.i) || 0) + 1); need.add(p.i);
        }
      }
    }
    // upgrades.focus: put the gold into one stat (the one whose bulk purchase gains the most, times its bias),
    // then spend what is left on the cheapest useful upgrades, so no gold stays idle.
    const filler = new Set<number>();   // temples visited only to spend the rest: they ride along with the main buy
    if (u.focus) {
      const now = this.goldPerMin(s, lv);
      let best: { p: Place; n: number; cost: number; gain: number } | null = null;
      for (const p of open) {
        let n = 0, cost = 0;
        while (cost + (lv[p.stat!] + n + 1) * 100 <= gold) { cost += (lv[p.stat!] + n + 1) * 100; n++; }
        if (!n) continue;
        const next = lv.slice(); next[p.stat!] += n;
        const gain = (this.cfg.model.bias?.[s.stats[p.stat!]] ?? 1) * (this.goldPerMin(s, next) / now - 1);
        if (gain > 0 && (!best || gain > best.gain)) best = { p, n, cost, gain };
      }
      if (best) { gold -= best.cost; lv[best.p.stat!] += best.n; buys.set(best.p.i, (buys.get(best.p.i) || 0) + best.n); }
      for (;;) {
        const o = open.map((p) => ({ p, cost: (lv[p.stat!] + 1) * 100 }))
          .filter((o) => o.cost <= gold && (this.cfg.model.bias?.[s.stats[o.p.stat!]] ?? 1) > 0 && (() => {
            const next = lv.slice(); next[o.p.stat!]++; return this.goldPerMin(s, next) > this.goldPerMin(s, lv);
          })()).sort((a, b) => a.cost - b.cost)[0];
        if (!o) break;
        gold -= o.cost; lv[o.p.stat!]++; buys.set(o.p.i, (buys.get(o.p.i) || 0) + 1); if (o.p.i !== best?.p.i) filler.add(o.p.i);
      }
    }
    for (; !u.focus;) {
      const now = this.goldPerMin(s, lv);
      const opts = open.map((p) => {
        const cost = (lv[p.stat!] + 1) * 100, next = lv.slice(); next[p.stat!]++;
        const bias = this.cfg.model.bias?.[s.stats[p.stat!]] ?? 1; // strategy knob: favour or avoid a stat
        return { p, cost, score: bias * (this.goldPerMin(s, next) / now - 1) / cost };
      })
        .filter((o) => o.score > 0 && o.cost <= gold).sort((a, b) => b.score - a.score);
      if (!opts.length) break;
      const o = opts[0]; gold -= o.cost; lv[o.p.stat!]++; buys.set(o.p.i, (buys.get(o.p.i) || 0) + 1);
    }
    // Held gold earns nothing, so buying now beats buying later unless the trip costs more than it saves.
    // upgrades.tripSec: a temple visit is worth it when the fights left in this realm get at least that many seconds shorter.
    if (u.tripSec != null && !force) {
      const left = this.fightLeft(s, s.levels);
      for (const [i, n] of [...buys]) {
        if (need.has(i) || filler.has(i)) continue;
        const only = s.levels.slice(); only[s.places[i].stat!] += n;
        if (left - this.fightLeft(s, only) < u.tripSec) buys.delete(i);
      }
      if ([...buys.keys()].every((i) => filler.has(i))) buys.clear();
      if (!buys.size) return false;
    } else {
    // Worth the trip only if the estimated gold per minute rises by at least `minGain` (0.2 = 20 %).
    const gain = this.goldPerMin(s, lv) / this.goldPerMin(s, s.levels) - 1;
    if (!force && !need.size && gain < (u.minGain ?? 0.2)) return false;
    // Each temple visit must pay for its own trip: at least `minTempleGain` from that temple's levels alone.
    for (const [i, n] of [...buys]) {
      if (need.has(i) || filler.has(i)) continue;
      const only = s.levels.slice(); only[s.places[i].stat!] += n;
      if (n < (force ? 1 : u.minPerTemple ?? 1) || (!force && this.goldPerMin(s, only) / this.goldPerMin(s, s.levels) - 1 < (u.minTempleGain ?? 0))) buys.delete(i);
    }
    if (!force && [...buys.keys()].every((i) => filler.has(i))) buys.clear();
    }
    for (const [i, n] of buys) {
      const p = s.places[i], t0 = (await this.state()).time;
      await this.goRealm(p.realm); const t1 = (await this.state()).time;
      await this.enter(p); const t2 = (await this.state()).time;
      for (let t = 0; t < 6000; t += 50) {   // steer the hero's feet onto the altar
        const x = await this.state();
        if (x.altar || x.mode !== MODE.temple || !x.toAltar) break;
        await this.keys(this.arrows(x.toAltar.dx, x.toAltar.dy, 0.1)); await this.step(50);
      }
      await this.keys(new Set());
      // One level per key press, no cooldown in the game: tap quickly, and check the level really went up.
      const stat = s.places[i].stat!, want = (await this.state()).levels[stat] + n;
      for (let k = 0; k < n + 5 && (await this.state()).levels[stat] < want; k++) { await this.tap('Space'); await this.step(40); }
      s = await this.state(); const t3 = s.time;
      await this.leave(); const t4 = (await this.state()).time;
      // Seconds per part of the trip: to the temple's realm, walk in, altar and buying, out.
      this.log('buy', { stat: p.name, times: n, levels: s.levels, gold: s.gold, time: clock(s.time),
        trip: [t1 - t0, t2 - t1, t3 - t2, t4 - t3].map((x) => +x.toFixed(1)) });
    }
    return buys.size > 0;
  }

  // ---------- the run ----------
  async clearRealm(k: number) {
    const grid = ORDER[k];
    for (let attempt = 0; attempt < 6; attempt++) {
      await this.goRealm(grid);
      const s = await this.state();
      // Nearest first, starting from the hero (walking is a large part of a realm's time), but the hardest lair last:
      // the gold from the others makes it safer.
      const left = s.places.filter((p) => p.realm === grid && !p.temple && !p.cleared), lairs: Place[] = [];
      const top = Math.max(...left.map((p) => p.level || 0)), last = left.length > 1 ? left.filter((p) => (p.level || 0) === top) : [];
      for (const p of last) left.splice(left.indexOf(p), 1);
      for (let x = s.hero.sx, y = s.hero.sy; left.length;) {
        left.sort((a, b) => Math.hypot(a.sx - x, a.sy - y) - Math.hypot(b.sx - x, b.sy - y));
        const p = left.shift()!; lairs.push(p); x = p.sx; y = p.sy;
      }
      lairs.push(...last);
      // lairOrder "level": easiest lair first (with Escape, walking costs little; early gold buys damage for the hard ones).
      if (this.cfg.tactics.lairOrder === 'level') lairs.sort((a, b) => (a.level || 0) - (b.level || 0));
      // "hard": hardest lair first (its gold buys upgrades early; the rest then go fast).
      if (this.cfg.tactics.lairOrder === 'hard') lairs.sort((a, b) => (b.level || 0) - (a.level || 0));
      if (!lairs.length) break;
      let failed = false;
      for (const p of lairs) {
        // No shopping after a realm's last lair: play() shops before the next realm, and after realm 9 the game is over.
        if (await this.clearLair(p)) { if (this.cfg.upgrades.shopBetweenLairs && p !== lairs[lairs.length - 1]) await this.shop(); continue; }
        // A single death is usually bad luck: retry at once. A second death means we are too weak: grind first.
        failed = true;
        const n = (this.deaths.get(p.i) || 0) + 1; this.deaths.set(p.i, n);
        if (n >= (this.cfg.upgrades.grindAfterDeaths ?? 2)) await this.grind();
        break;
      }
      if (!failed) break;
    }
    const s = await this.state();
    this.log('realm', { realm: k + 1, cleared: s.realms[grid].cleared, time: clock(s.time), target: this.cfg.target.splits[k], gold: s.gold, levels: s.levels });
    await saveGame(this.page, `${this.dir}/save.json`);
    if (s.realms[grid].cleared) await saveGame(this.page, `${this.dir}/saves/realm${k + 1}.json`);
    return s.realms[grid].cleared;
  }

  async play(untilRealm = 9) {
    await this.start();
    // byRealm: {"5": {tactics, upgrades, model}} is merged over the configuration while that realm is played,
    // so one strategy can use the best settings found for each realm.
    const base = this.cfg;
    const merge = (a: any, b: any): any => {
      if (typeof a !== 'object' || typeof b !== 'object' || Array.isArray(b) || !a) return b;
      const o = { ...a }; for (const k of Object.keys(b)) o[k] = merge(a[k], b[k]); return o;
    };
    for (let k = 0; k < untilRealm; k++) {
      this.cfg = base.byRealm?.[k + 1] ? merge(base, base.byRealm[k + 1]) : base;
      const s = await this.state();
      if (s.realms[ORDER[k]].cleared) continue;
      // `upgrades.preGrind`: { "8": 2 } replays the best-paying cleared lair twice before realm 8, to buy damage first.
      const pre = this.cfg.upgrades.preGrind?.[String(k + 1)] ?? 0;
      for (let n = 0; n < pre; n++) {
        const lair = this.bestGrindLair(await this.state());
        if (!lair) break;
        this.log('pre-grind', { before: k + 1, realm: ORDER.indexOf(lair.realm) + 1, level: lair.level, n: n + 1 });
        await this.clearLair(lair);
      }
      await this.shop();
      if (!(await this.clearRealm(k))) { this.log('stuck', { realm: k + 1 }); return; }
    }
  }
}
