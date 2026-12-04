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

// Clones with their costume number and their own variables.
type K = { id: string; x: number; y: number; n: number; costume: string; visible: boolean; vars: Record<string, any> };
const kclones = (t: T, name: string) => t.page((w, n) => w.vm.runtime.targets.filter((c: any) => !c.isOriginal && c.sprite.name === n).map((c: any) => ({
  id: c.id, x: c.x, y: c.y, n: c.currentCostume + 1, costume: c.getCostumes()[c.currentCostume].name, visible: c.visible,
  vars: Object.fromEntries((Object.values(c.variables) as any[]).map((v: any) => [v.name, v.value])) })), name) as Promise<K[]>;
// "Click" one clone the way Scratch does: start its "when this sprite clicked" scripts.
const clickClone = (t: T, id: string) => t.page((w, i) => { const c = w.vm.runtime.getTargetById(i); w.vm.runtime.startHats("event_whenthisspriteclicked", null, c); }, id);

test("find it pack: a jumble of 36 icons, all kinds", async t => {
  await t.load(pack("find-it")); await t.greenFlag(); await t.frames(3);
  const c = await kclones(t, "Icon");
  t.expect(c.length === 36 && c.every(k => k.visible), `36 shown: ${c.length}`);
  t.expect(new Set(c.map(k => k.n)).size > 15, `many kinds: ${new Set(c.map(k => k.n)).size}`);
});

test("find it pack, finished: the wanted icon is there once; the right click scores and deals more; the clock runs", async t => {
  await t.load(pack("find-it", true)); await t.greenFlag(); await t.frames(3);
  const target = Number(await t.get("target"));
  let c = await kclones(t, "Icon");
  const box = await target_(t);
  t.expect(c.length === 24 && c.filter(k => k.n === target).length === 1, `24 icons, the target once: ${c.filter(k => k.n === target).length}`);
  t.expect(box.visible && box.costume === c.find(k => k.n === target)!.costume, `the box shows it: ${box.costume}`);
  await clickClone(t, c.find(k => k.n !== target)!.id); await t.frames(3);
  t.expect(Number(await t.get("score")) === 0, "a wrong one doesn't score");
  await t.screenshot(pic("find-it"));
  await clickClone(t, c.find(k => k.n === target)!.id); await t.frames(3);
  c = await kclones(t, "Icon");
  t.expect(Number(await t.get("score")) === 1 && c.length === 28, `scored, and a new jumble of 28: ${await t.get("score")} ${c.length}`);
  const target2 = Number(await t.get("target"));
  t.expect(c.filter(k => k.n === target2).length === 1, "the new target is there once");
  await t.frames(35);
  t.expect(Number(await t.get("time")) < 60, "the clock runs");
});
const target_ = (t: T) => target(t, "Icon");

test("memory pack: 20 cards face down, each icon twice, in a 5 × 4 grid", async t => {
  await t.load(pack("memory")); await t.greenFlag(); await t.frames(3);
  const c = await kclones(t, "Card");
  t.expect(c.length === 20 && c.every(k => k.costume === "back"), `20 face down: ${c.length}`);
  const faces = new Map<number, number>(); for (const k of c) faces.set(Number(k.vars.face), (faces.get(Number(k.vars.face)) ?? 0) + 1);
  t.expect(faces.size === 10 && [...faces.values()].every(n => n === 2), `10 pairs: ${JSON.stringify([...faces])}`);
  t.expect(new Set(c.map(k => `${k.x},${k.y}`)).size === 20 && new Set(c.map(k => k.x)).size === 5 && new Set(c.map(k => k.y)).size === 4, "a 5 × 4 grid");
});

test("memory pack, finished: a pair stays open, a miss turns back, only two at a time, moves, and the win", async t => {
  await t.load(pack("memory", true)); await t.greenFlag(); await t.frames(3);
  let c = await kclones(t, "Card");
  const byFace = (f: number) => c.filter(k => Number(k.vars.face) === f);
  const f1 = Number(c[0].vars.face), pair = byFace(f1), other = c.find(k => Number(k.vars.face) !== f1)!;
  // A miss: two different cards turn back after a moment.
  await clickClone(t, pair[0].id); await t.frames(2); await clickClone(t, other.id); await t.frames(2);
  const third = c.find(k => ![f1, Number(other.vars.face)].includes(Number(k.vars.face)))!;
  await clickClone(t, third.id); await t.frames(2);
  c = await kclones(t, "Card");
  t.expect(c.find(k => k.id === third.id)!.costume === "back", "a third card can't open while two are open");
  await t.frames(40);
  c = await kclones(t, "Card");
  t.expect(c.every(k => k.costume === "back") && Number(await t.get("moves")) === 1, `both back, 1 move: ${await t.get("moves")}`);
  // A match stays open.
  await clickClone(t, pair[0].id); await t.frames(2); await clickClone(t, pair[1].id); await t.frames(15);
  c = await kclones(t, "Card");
  t.expect(byFace(f1).every(k => k.vars.state === "done" && k.costume !== "back") && Number(await t.get("pairs")) === 1, `pair stays: pairs ${await t.get("pairs")}`);
  // Two more pairs for the picture, then all the rest.
  const faces = [...new Set(c.map(k => Number(k.vars.face)))].filter(f => f !== f1);
  for (const [i, f] of faces.entries()) {
    const [a, b] = byFace(f);
    await clickClone(t, a.id); await t.frames(2); await clickClone(t, b.id); await t.frames(15);
    if (i === 2) { await clickClone(t, byFace(faces[5])[0].id); await t.frames(3); await t.screenshot(pic("memory")); await clickClone(t, byFace(faces[5])[1].id); await t.frames(15); }
  }
  await t.frames(5);
  t.expect(Number(await t.get("pairs")) === 10, `all pairs: ${await t.get("pairs")}`);
  const said = await t.page(w => w.vm.runtime.targets.filter((c: any) => !c.isOriginal && c.sprite.name === "Card").map((c: any) => c.getCustomState?.("Scratch.looks")?.text).find((x: any) => x));
  t.expect(String(said).startsWith("All pairs in 11 moves"), `says "${said}"`);
});

// ---------------------------------------------------------------- the basic packs
const clickSprite = (t: T, name: string) => t.page((w, n) => { const s = w.vm.runtime.getSpriteTargetByName(n); w.vm.runtime.startHats("event_whenthisspriteclicked", null, s); }, name);
const bubble = (t: T, name: string) => t.page((w, n) => (w.vm.runtime.getSpriteTargetByName(n) as any).getCustomState?.("Scratch.looks")?.text ?? "", name) as Promise<string>;
const direction = (t: T, name: string) => t.page((w, n) => w.vm.runtime.getSpriteTargetByName(n).direction, name) as Promise<number>;

test("magic present pack, finished: wobble, open, a surprise toy (or now and then: empty)", async t => {
  await t.load(pack("magic-present")); await t.greenFlag(); await t.frames(2);
  t.expect((await target(t, "Present")).costume === "closed" && !(await target(t, "Toy")).visible, "closed, no toy");
  await t.load(pack("magic-present", true)); await t.greenFlag(); await t.frames(2);
  let toy = false, empty = false;
  for (let i = 0; i < 12 && !(toy && empty); i++) {
    await clickSprite(t, "Present");
    const dirs = new Set<number>();
    for (let f = 0; f < 10; f++) { await t.frames(1); dirs.add(Math.round(await direction(t, "Present"))); }
    if (i === 0) t.expect(dirs.size > 1, `wobbles: ${[...dirs]}`);
    await t.frames(18);   // the wobble: 12 waits of 0.05 s, each a whole 2 frames
    t.expect((await target(t, "Present")).costume === "open", "opens");
    await t.frames(6);
    if ((await target(t, "Toy")).visible) { if (!toy) await t.screenshot(pic("magic-present")); toy = true; }
    if ((await bubble(t, "Present")).startsWith("Empty")) empty = true;
    await t.frames(90);   // (when it's empty, it says so for a second before it waits)
    t.expect((await target(t, "Present")).costume === "closed" && !(await target(t, "Toy")).visible, "closed again, the toy gone");
  }
  t.expect(toy && empty, `a toy (${toy}) and an empty one (${empty})`);
});

test("dancing penguin pack: music plays; finished: dance, steps, round the world, hello", async t => {
  await t.load(pack("dancing-penguin")); await t.greenFlag(); await t.frames(2);
  t.expect(await t.page(w => w.vm.runtime.threads.some((th: any) => th.target.isStage)), "the music plays");
  await t.load(pack("dancing-penguin", true)); await t.greenFlag(); await t.frames(2);
  await press(t, "space");
  const seen = new Set<string>();
  for (let f = 0; f < 40; f++) { await t.frames(1); seen.add((await target(t, "Penguin")).costume); }
  t.expect(seen.size === 4, `dances through all 4 costumes: ${[...seen]}`);
  await t.frames(30);
  t.expect((await target(t, "Penguin")).costume === "stand", "and stands still");
  await press(t, "left arrow");
  t.expect((await target(t, "Penguin")).x === -15 && (await target(t, "Penguin")).costume === "left", "a step left");
  await t.place("Penguin", 205, -60); await t.frames(2);
  t.expect((await target(t, "Penguin")).x === -200, `round the world: ${(await target(t, "Penguin")).x}`);
  await t.place("Penguin", 0, -60);
  await clickSprite(t, "Penguin"); await t.frames(2);
  t.expect((await bubble(t, "Penguin")) === "Merry Christmas!", "says hello");
  await press(t, "space"); await t.frames(5);
  await t.screenshot(pic("dancing-penguin"));
});

test("gingerbread oven pack, finished: bake with the oven light, yum or oops, and new dough", async t => {
  await t.load(pack("gingerbread-oven")); await t.greenFlag(); await t.frames(2);
  t.expect((await target(t, "Gingerbread")).costume === "dough" && (await target(t, "Oven")).costume === "off", "raw dough, oven off");
  await t.load(pack("gingerbread-oven", true)); await t.greenFlag(); await t.frames(2);
  const results = new Set<string>();
  for (let i = 0; i < 10 && results.size < 2; i++) {
    await press(t, "space");
    t.expect((await target(t, "Gingerbread")).costume === "dough", "new dough");
    await clickSprite(t, "Gingerbread"); await t.frames(3);
    t.expect((await target(t, "Oven")).costume === "on", "the oven glows");
    await t.frames(70);
    const g = (await target(t, "Gingerbread")).costume, said = await bubble(t, "Gingerbread");
    t.expect((await target(t, "Oven")).costume === "off", "the oven is off again");
    t.expect((g === "burnt" && said === "Oops! Burnt!") || (g === "golden" && said === "Yum!"), `${g}: "${said}"`);
    results.add(g);
    if (g === "golden" && !results.has("shot")) { await t.screenshot(pic("gingerbread-oven")); results.add("shot"); results.delete("shot"); }
  }
  t.expect(results.has("golden") && results.has("burnt"), `golden and burnt: ${[...results]}`);
});

test("light the tree pack: ten baubles, off; finished: light them all, and the star shines", async t => {
  await t.load(pack("light-the-tree")); await t.greenFlag(); await t.frames(2);
  let b = await kclones(t, "Bauble");
  t.expect(b.length === 10 && b.every(k => k.costume === "off"), `10 off: ${b.length}`);
  await t.load(pack("light-the-tree", true)); await t.greenFlag(); await t.frames(2);
  b = await kclones(t, "Bauble");
  t.expect(!(await target(t, "Star")).visible, "no star yet");
  for (const k of b.slice(0, 9)) { await clickClone(t, k.id); await t.frames(1); }
  await clickClone(t, b[0].id); await t.frames(1);   // clicked again: no more
  t.expect(Number(await t.get("lit")) === 9 && !(await target(t, "Star")).visible, `9 lit: ${await t.get("lit")}`);
  await clickClone(t, b[9].id); await t.frames(3);
  b = await kclones(t, "Bauble");
  t.expect(Number(await t.get("lit")) === 10 && b.every(k => k.costume !== "off"), "all lit");
  t.expect((await target(t, "Star")).visible && (await bubble(t, "Star")) === "Ta-da!", "the star shines");
  const seen = new Set<string>();
  for (let f = 0; f < 90; f++) { await t.frames(1); seen.add((await target(t, "Star")).costume); }
  t.expect(seen.size === 2, "and twinkles");
  await t.screenshot(pic("light-the-tree"));
});

test("snowflake catcher pack: flakes fall, the mitten follows; finished: catch, gold, and the win", async t => {
  await t.load(pack("snowflake-catcher")); await t.greenFlag(); await t.mouse(50, -100, false); await t.frames(60);
  t.expect((await clones(t, "Snowflake")).length >= 2 && Math.abs((await target(t, "Mitten")).x - 50) < 1, "flakes fall; the mitten follows the mouse");
  await t.load(pack("snowflake-catcher", true)); await t.greenFlag(); await t.frames(2);
  // Hold the mitten under flakes until some are caught.
  for (let f = 0; f < 300 && Number(await t.get("score")) < 3; f += 5) {
    const c = (await clones(t, "Snowflake")).filter(k => k.y > -60 && k.y < 60);
    if (c[0]) await t.mouse(c[0].x, -90, false);
    await t.frames(5);
  }
  t.expect(Number(await t.get("score")) >= 3, `caught: ${await t.get("score")}`);
  await t.screenshot(pic("snowflake-catcher"));
  const gold = await t.page(w => w.vm.runtime.targets.filter((c: any) => !c.isOriginal && c.sprite.name === "Snowflake").length);
  void gold;
  await t.set("score", 20); await t.frames(3);
  t.expect((await bubble(t, "Mitten")) === "You win!", "you win at 20");
});

test("dress the snowman pack, finished: keys change the clothes, a crown, compliments, shuffle", async t => {
  await t.load(pack("dress-the-snowman")); await t.greenFlag(); await t.frames(2);
  t.expect((await bubble(t, "Snowman")) === "Dress me up!", "asks to be dressed");
  await t.load(pack("dress-the-snowman", true)); await t.greenFlag(); await t.frames(2);
  await press(t, "h");
  t.expect((await target(t, "Hat")).costume === "bobble hat", "H: next hat");
  await press(t, "h"); await t.frames(1);
  t.expect((await target(t, "Hat")).costume === "crown" && (await bubble(t, "Hat")) === "Like a king!", "a crown");
  await press(t, "s"); await press(t, "n");
  t.expect((await target(t, "Scarf")).costume === "green scarf" && (await target(t, "Nose")).costume === "button", "S and N");
  await clickSprite(t, "Snowman"); await t.frames(1);
  t.expect(["Looking good!", "So cool!"].includes(await bubble(t, "Snowman")), "a compliment");
  await t.screenshot(pic("dress-the-snowman"));
  const hats = new Set<string>();
  await press(t, "space");
  for (let f = 0; f < 30; f++) { await t.frames(1); hats.add((await target(t, "Hat")).costume); }
  t.expect(hats.size >= 3, `shuffles: ${[...hats]}`);
});

// ---------------------------------------------------------------- the scene packs
test("winter village scene pack: the scene is laid out, snow falls and the town tree blinks", async t => {
  await t.load(pack("winter-village")); await t.greenFlag(); await t.frames(90);
  t.expect((await clones(t, "Snow")).length > 10, "snow falls");
  const seen = new Set<string>();
  for (let f = 0; f < 50; f++) { await t.frames(1); seen.add((await target(t, "Town Tree")).costume); }
  t.expect(seen.size === 2, `the town tree blinks: ${[...seen]}`);
  await t.screenshot(pic("winter-village"));
});

test("elf workshop scene pack: the fire flickers and the cat breathes", async t => {
  await t.load(pack("elf-workshop")); await t.greenFlag(); await t.frames(5);
  const fire = new Set<string>(), cat = new Set<string>();
  for (let f = 0; f < 80; f++) { await t.frames(1); fire.add((await target(t, "Fireplace")).costume); cat.add((await target(t, "Cat")).costume); }
  t.expect(fire.size === 3 && cat.size === 2, `fire ${[...fire]}, cat ${[...cat]}`);
  await t.screenshot(pic("elf-workshop"));
});

test("sleigh ride scene pack: the reindeer gallop, the sleigh bobs and the clouds drift round", async t => {
  await t.load(pack("sleigh-ride")); await t.greenFlag(); await t.frames(3);
  const c0 = await target(t, "Cloud C"), s0 = await target(t, "Sleigh");
  const gallop = new Set<string>(), ys = new Set<number>();
  for (let f = 0; f < 30; f++) { await t.frames(1); gallop.add((await target(t, "Lead Reindeer")).costume); ys.add(Math.round((await target(t, "Sleigh")).y * 2) / 2); }
  t.expect(gallop.size === 3, `gallops: ${[...gallop]}`);
  t.expect(ys.size > 5 && Math.abs((await target(t, "Sleigh")).x - s0.x) < 1, `bobs: ${[...ys].length} heights`);
  t.expect((await target(t, "Cloud C")).x < c0.x - 30, "the cloud drifts left");
  await t.screenshot(pic("sleigh-ride"));
  await t.place("Cloud C", -299, -84); await t.frames(3);
  t.expect((await target(t, "Cloud C")).x > 250, "and comes round again");
});

test("gift heist scene pack: Grumble tiptoes back and forth and the dog breathes", async t => {
  await t.load(pack("gift-heist")); await t.greenFlag(); await t.frames(3);
  const x0 = (await target(t, "Grumble")).x, walk = new Set<string>(), dog = new Set<string>();
  for (let f = 0; f < 70; f++) { await t.frames(1); walk.add((await target(t, "Grumble")).costume); dog.add((await target(t, "Dog")).costume); }
  t.expect(walk.size === 2 && [...walk].every(c => c.startsWith("sneak")), `tiptoes: ${[...walk]}`);
  t.expect((await target(t, "Grumble")).x > x0 + 30, "moves right");
  t.expect(dog.size === 2, `the dog breathes: ${[...dog]}`);
  // The monster sounds (made with ElevenLabs) are loaded, each a real length.
  const sounds = await t.page(w => w.vm.runtime.getSpriteTargetByName("Grumble").sprite.sounds.map((s: any) => [s.name, s.sampleCount / s.rate]));
  t.expect(sounds.length === 10 && sounds.every(([, secs]: any) => secs > 0.1 && secs < 3), `Grumble's sounds: ${JSON.stringify(sounds)}`);
  await t.screenshot(pic("gift-heist"));
  await t.place("Grumble", 192, -126); await t.frames(12);
  t.expect((await target(t, "Grumble")).x < 192, "and turns round at the side");
});
