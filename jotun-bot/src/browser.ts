// Starts the game in a headless (or visible) browser whose clock only moves when the bot steps it,
// and adds a read-only hook that exposes the game's own state as window.__jotun.state().
import { chromium, type Browser, type Page } from 'playwright';
import { readFileSync, existsSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { dirname } from 'node:path';

export interface Config {
  game: { pageUrl: string; password: string; seed: number; viewport: { width: number; height: number }; frameMs: number };
  tactics: Record<string, number>;
  upgrades: { stat: string; toLevel: number }[];
}

// Appended to the unpacked game code, inside its scope. Names are the minified ones of build v9:
// J hero, z entities, E lairs/temples, K realms, W camera, G world->screen, O tile scale, R/q world size,
// H2 monster class, x2 bullet class, N0 gold bag class, A stat table. A new upload of the game may rename them.
const HOOK = `;window.__jotun={t(){return typeof J<'u'&&J?J.time:0},state(){
  if(!J||!E.length)return{mode:-1};
  const r=15*O(),[hx,hy]=G(J.x,J.y),rel=e=>{const[x,y]=G(e.x,e.y);return{dx:(x-hx)/r,dy:(y-hy)/r,sx:x,sy:y}},
    tps=v=>{const[x]=G(J.x+t0(v,1),J.y);return Math.abs(x-hx)/r};   // a game speed in tiles per second
  return{mode:J.H,zoom:W.zoom,gold:J.N,levels:J.j.slice(),stats:A.map(a=>a[0]),eff:A.map((a,i)=>F(i)),hp:J.t,maxHp:J.i,dir:J.dir,
    realm:J.T,hero:{sx:hx,sy:hy},tile:r,time:J.time,splits:o3.map(s=>s&&s[0]),altar:!!Z,toAltar:J.H>=3&&X()&&J.L?(()=>{const[a,b]=a0(),[c,d]=d3(J.L,0);return{dx:(c-a)/r,dy:(d-b)/r}})():null,
    monsters:z.filter(e=>e instanceof H2&&e.t>0).map(e=>({name:e.name,level:e.level,hp:e.t,maxHp:e.i,size:e.size,shoots:!!e.b0,...rel(e)})),
    dying:z.filter(e=>e instanceof H2&&e.t<=0).length,
    bullets:z.filter(e=>e instanceof x2).map(e=>({vx:e.v0,vy:e.w0,size:e.size,wait:e.wait,speed:tps(e.speed),...rel(e)})),
    heroSpeed:tps(F(2)),
    bags:z.filter(e=>e instanceof N0).map(e=>({value:e.a0,...rel(e)})),
    places:E.map((l,i)=>{const[sx,sy]=G(l.x*R,l.y*q);return{i,realm:l._,found:!!l.X,cleared:!!l.G,temple:!!l.Z,home:!!l.$,
      level:l.level,stat:l.h0,name:l.name,sx,sy}}),
    realms:K.map(k=>({cleared:!!k.G,open:!!k.open}))}}};`;

export const MODES = ['world', 'realm', 'lair', 'temple', 'home'] as const;

export interface Game {
  browser: Browser; page: Page; step(ms: number): Promise<void>; shot(path: string): Promise<void>;
  /** The game's save string right now (as written when the tab is hidden). */
  snapshot(): Promise<string>;
  /** Reload the game from a save string (the page's clock stays under our control). */
  restore(save: string): Promise<void>;
  close(): Promise<void>;
}

export async function startGame(cfg: Config, opts: { headed?: boolean; fast?: boolean; savePath: string; video?: { dir: string; fps: number }; realtime?: boolean }): Promise<Game> {
  // realtime: a visible browser (on $DISPLAY) running on its own clock with sound, as a person would play,
  // so the screen and sound card can be recorded (src/record.ts). The bot then reacts in real time.
  const browser = await chromium.launch({ headless: !opts.headed && !opts.realtime,
    args: opts.realtime ? ['--autoplay-policy=no-user-gesture-required', '--window-position=0,0',
      `--window-size=${cfg.game.viewport.width},${cfg.game.viewport.height + 140}`] : [] });
  const ctx = await browser.newContext({ viewport: cfg.game.viewport });

  // 1. Find the current game URL behind the password page.
  // The page sometimes fails to load when many runs start at once: try a few times.
  const gate = await ctx.newPage();
  let m: RegExpMatchArray | null = null;
  for (let attempt = 0; attempt < 5 && !m; attempt++) {
    try {
      await gate.goto(cfg.game.pageUrl, { waitUntil: 'networkidle' });
      if (await gate.$('input[type=password]')) {
        await gate.fill('input[type=password]', cfg.game.password);
        await Promise.all([gate.waitForNavigation({ waitUntil: 'networkidle' }), gate.click('button:has-text("Submit")')]);
      }
      m = (await gate.content()).match(/https:\/\/html-classic\.itch\.zone\/html\/[^"'\s&]+\/index\.html/);
    } catch { /* retry */ }
    if (!m) await new Promise((r) => setTimeout(r, 3000 * (attempt + 1)));
  }
  if (!m) throw new Error('Could not find the game URL on the itch.io page (wrong password?)');
  const gameUrl = m[0];
  await gate.close();

  // 2. Same random numbers every run, and restore the last save.
  // A restore stores a new seed in sessionStorage, so a retried lair is not an exact replay.
  await ctx.addInitScript((seed: number) => {
    let s = (+(sessionStorage.__seed ?? seed)) >>> 0;
    Math.random = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }, cfg.game.seed);
  if (existsSync(opts.savePath)) {
    // Only on the first load: a later reload (restore) brings its own save.
    await ctx.addInitScript((v: string) => { if (!sessionStorage.__loaded) { localStorage.jotun13k = v; sessionStorage.__loaded = 1; } },
      readFileSync(opts.savePath, 'utf8'));
  }

  // Fast mode: skip all drawing. The bot reads game state, not pixels, so nothing is lost but screenshots.
  if (opts.fast) {
    await ctx.addInitScript(() => {
      (window as any).__fast = 1;
      const P = CanvasRenderingContext2D.prototype as any;
      for (const k of ['fillRect', 'strokeRect', 'clearRect', 'drawImage', 'fillText', 'strokeText', 'putImageData', 'fill', 'stroke']) {
        const f = P[k];
        // Only the visible canvas is skipped: sprites are drawn once into hidden canvases and must stay intact.
        P[k] = function (this: CanvasRenderingContext2D, ...a: unknown[]) { if (!(window as any).__fast || !this.canvas.isConnected) return f.apply(this, a); };
      }
    });
  }

  // 3. Serve the game page with the read-only hook added.
  await ctx.route(gameUrl + '*', async (route) => {
    const res = await route.fetch();
    let body = await res.text();
    if (!body.includes('eval(r)')) throw new Error('Unexpected game page: no eval(r) found');
    // In fast mode the terrain background (painted pixel by pixel every frame) gets a 1x1 buffer.
    // Drawing can be switched back on for a moment (window.__fast = 0) to take a screenshot.
    const bg = ['function a2(){return new ImageData(Math.ceil(R),Math.ceil(q))}', 'function a2(){return window.__fast?new ImageData(1,1):new ImageData(Math.ceil(R),Math.ceil(q))}'];
    body = body.replace('eval(r)', `window.__src=r;eval((window.__fast?r.replace(${JSON.stringify(bg[0])},${JSON.stringify(bg[1])}):r)+${JSON.stringify(HOOK)})`);
    await route.fulfill({ response: res, body });
  });

  const page = await ctx.newPage();
  if (!opts.realtime) await page.clock.install();
  await page.goto(gameUrl, { waitUntil: 'load' });
  // opts.video {dir, fps}: one frame per 1/fps of the game's own clock (J.time), named by game time
  // (index = seconds x fps), so frames of runs branched from each other's saves can be joined (src/video.ts).
  const video = opts.video as { dir: string; fps: number } | undefined;
  let nextT = -1;
  if (video) mkdirSync(video.dir, { recursive: true });
  const step = async (ms: number) => {
    if (opts.realtime) return new Promise<void>((r) => setTimeout(r, ms));
    if (!video) return page.clock.runFor(ms);
    const chunk = 1000 / video.fps / 2;
    while (ms > 0) {
      const d = Math.min(ms, chunk);
      await page.clock.runFor(d); ms -= d;
      const t = await page.evaluate(() => (window as any).__jotun?.t?.() ?? 0);
      if (!t || t < nextT) continue;
      const k = Math.round(t * video.fps);
      await page.screenshot({ path: `${video.dir}/${String(k).padStart(6, '0')}.jpg`, type: 'jpeg', quality: 75 });
      nextT = (k + 1) / video.fps;
    }
  };
  await step(1500);
  // Screenshot that also works in fast mode: draw a few frames, capture, stop drawing again.
  const shot = async (path: string) => {
    mkdirSync(dirname(path), { recursive: true });
    const fast = await page.evaluate(() => { const f = (window as any).__fast; (window as any).__fast = 0; return f; });
    await step(50);
    await page.screenshot({ path });
    await page.evaluate((f) => { (window as any).__fast = f; }, fast);
  };
  const snapshot = () => page.evaluate(() => { (document as any).onvisibilitychange?.(); return localStorage.jotun13k as string; });
  const restore = async (save: string) => {
    await page.evaluate(([v, seed]) => {
      (document as any).onvisibilitychange = null; window.onbeforeunload = null; localStorage.jotun13k = v; sessionStorage.__loaded = 1;
      sessionStorage.__seed = String(((+(sessionStorage.__seed ?? seed)) + 0x9e3779b9) >>> 0);
    }, [save, cfg.game.seed] as const);
    await page.reload({ waitUntil: 'load' });
    await step(1500);
  };
  return { browser, page, step, shot, snapshot, restore, close: () => browser.close() };
}

export async function saveGame(page: Page, path: string): Promise<string> {
  const v = await page.evaluate(() => {
    (document as any).onvisibilitychange?.();
    return localStorage.jotun13k as string;
  });
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, v ?? '');
  return v;
}
