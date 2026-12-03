// Tests for the starter packs (packs/): what already works in each pack, and every idea in its finished example.
import { test, type T } from "../workbench/testing.ts";

const pack = (name: string, finished = false) => `packs/${name}/${name}${finished ? "-finished" : ""}.sb3`;
const pic = (name: string) => new URL(`../packs/${name}/${name}.png`, import.meta.url).pathname;
type S = { x: number; y: number; size: number; costume: string; visible: boolean };
const target = (t: T, name: string) => t.page((w, n) => { const s = w.vm.runtime.getSpriteTargetByName(n);
  return { x: s.x, y: s.y, size: s.size, costume: s.getCostumes()[s.currentCostume].name, visible: s.visible }; }, name) as Promise<S>;
const clones = (t: T, name: string) => t.page((w, n) => w.vm.runtime.targets.filter((c: any) => !c.isOriginal && c.sprite.name === n)
  .map((c: any) => ({ x: c.x, y: c.y })), name) as Promise<{ x: number; y: number }[]>;
const click = async (t: T, x: number, y: number) => { await t.mouse(x, y, true); await t.frames(1); await t.mouse(x, y, false); await t.frames(1); };

test("christmas card pack: the snow already falls; the other sprites wait for ideas", async t => {
  await t.load(pack("christmas-card")); await t.greenFlag();
  await t.frames(60);
  const a = await clones(t, "Snowflake");
  await t.frames(10);
  const b = await clones(t, "Snowflake");
  t.expect(a.length >= 8 && b.length >= 8, `snowflakes: ${a.length}`);
  t.expect(b[0].y < a[0].y, `falling: ${a[0].y} -> ${b[0].y}`);
  const tree = await target(t, "Tree");
  await t.frames(30);
  t.expect((await target(t, "Tree")).costume === tree.costume, "the lights don't blink yet");
});

test("christmas card pack, finished: blinking lights, waving snowman, twinkling star, jumping present, growing greeting, music", async t => {
  await t.load(pack("christmas-card", true)); await t.greenFlag();
  await t.frames(2);
  const g0 = await target(t, "Greeting");
  t.expect(g0.size < 30, `the greeting starts tiny: ${g0.size}`);
  const costumes = new Set<string>(), sizes = new Set<number>();
  for (let i = 0; i < 30; i++) { await t.frames(1); costumes.add((await target(t, "Tree")).costume); sizes.add(Math.round((await target(t, "Star")).size)); }
  t.expect(costumes.size >= 2, `the lights blink: ${[...costumes]}`);
  t.expect(sizes.size >= 5, `the star grows and shrinks: ${[...sizes]}`);
  t.expect((await target(t, "Greeting")).size >= 99, "the greeting has grown in");
  const music = await t.page(w => w.vm.runtime.threads.some((th: any) => th.target.isStage));
  t.expect(music, "the Stage plays music");
  // The snowman waves when clicked, and puts his arm down again.
  const sm = await target(t, "Snowman");
  await click(t, sm.x, sm.y);
  t.expect((await target(t, "Snowman")).costume === "wave", "waves");
  await t.frames(30);
  t.expect((await target(t, "Snowman")).costume === "snowman", "arm down again");
  // The present jumps and comes down in a new colour.
  const p0 = await target(t, "Present");
  await click(t, p0.x, p0.y);
  await t.frames(5);
  t.expect((await target(t, "Present")).y > p0.y + 20, "jumps");
  await t.frames(15);
  const p1 = await target(t, "Present");
  t.expect(p1.y === p0.y && p1.costume !== p0.costume, `down again, ${p0.costume} -> ${p1.costume}`);
  // The star sparkles when clicked.
  const st = await target(t, "Star");
  await click(t, st.x, st.y);
  t.expect((await target(t, "Star")).costume === "sparkle", "sparkles");
  await click(t, sm.x, sm.y);
  await t.frames(2);
  await t.screenshot(pic("christmas-card"));
});

const snowmen = (t: T) => clones(t, "Snowman");
const press = async (t: T, k: string, n = 1) => { await t.hold(k); await t.frames(n); await t.release(k); await t.frames(1); };

test("snowball fight pack: the arrow keys move the player; snowmen pop up behind the forts", async t => {
  await t.load(pack("snowball-fight")); await t.greenFlag(); await t.frames(2);
  await press(t, "right arrow", 10);
  t.expect((await target(t, "Player")).x >= 50, `moved right: ${(await target(t, "Player")).x}`);
  await press(t, "left arrow", 20);
  t.expect((await target(t, "Player")).x <= -50, `moved left: ${(await target(t, "Player")).x}`);
  const ys = new Set<number>();
  for (let i = 0; i < 40; i++) { await t.frames(5); for (const s of await snowmen(t)) ys.add(Math.round(s.y)); }
  t.expect((await snowmen(t)).length === 3 && ys.has(-30) && ys.has(40), `three snowmen, down and up: ${[...ys].sort()}`);
  await press(t, "space");
  t.expect((await clones(t, "Snowball")).length === 0, "no throwing yet");
});

test("snowball fight pack, finished: throw, hit a snowman for a point, get hit by an ice ball, and the countdown", async t => {
  await t.load(pack("snowball-fight", true)); await t.greenFlag(); await t.frames(2);
  // Wait for a snowman to be up, stand under it and throw (a few tries: it may duck in time).
  // (Up snowmen also throw ice balls down at the player, so count a hit when the score goes up from one frame to the next.)
  let hits = 0;
  for (let tries = 0; tries < 8 && hits < 1; tries++) {
    let up: { x: number; y: number } | undefined;
    for (let f = 0; f < 150 && !up; f++) { await t.frames(1); up = (await snowmen(t)).find(s => s.y >= 39); }
    if (!up) continue;
    await t.place("Player", up.x, -145);
    await press(t, "space");
    const ball = (await clones(t, "Snowball"))[0];
    t.expect(!!ball && Math.abs(ball.x - up.x) < 1, "a snowball flies from the player");
    let last = Number(await t.get("score"));
    for (let f = 0; f < 30 && hits < 1; f++) { await t.frames(1); const now = Number(await t.get("score")); if (now > last) hits++; last = now; }
  }
  t.expect(hits >= 1, `a hit scores a point`);
  await t.screenshot(pic("snowball-fight"));
  // An ice ball from above the player costs a point.
  const before = Number(await t.get("score")), px = (await target(t, "Player")).x;
  await t.set("throw x", px);
  await t.page(w => { const rt = w.vm.runtime, s = rt.getSpriteTargetByName("Iceball"); rt.addTarget(s.makeClone()); });
  for (let f = 0; f < 60 && Number(await t.get("score")) >= before; f++) await t.frames(1);
  t.expect(Number(await t.get("score")) < before, `hit by an ice ball: ${before} -> ${await t.get("score")}`);
  // The countdown: 30 seconds, then the player says the score and everything stops.
  t.expect(Number(await t.get("time")) < 30, `counting down: ${await t.get("time")}`);
  await t.until(v => Number(v.time) === 0, { max: 1000, what: "the time to run out" });
  await t.frames(2);
  const said = await t.page(w => (w.vm.runtime.getSpriteTargetByName("Player") as any).getCustomState?.("Scratch.looks")?.text);
  t.expect(String(said).startsWith("Time's up"), `says "${said}"`);
});
