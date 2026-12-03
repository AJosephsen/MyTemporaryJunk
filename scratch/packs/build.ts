// Builds the starter packs: for each pack, packs/<name>/<name>.sb3 (the pack) and packs/<name>/<name>-finished.sb3
// (every idea added), and the packs page, packs/index.html, whose idea cards show the scripts each idea adds.
// Run: node --experimental-strip-types --no-warnings build.ts
import { writeFileSync, mkdirSync } from "node:fs";
import { projectJson } from "../lib/tutorial.ts";
import { projectScripts } from "../tools/scratchblocks/to-scratchblocks.ts";
import type { Pack } from "./pack.ts";
import { christmasCard } from "./christmas-card/pack.ts";
import { snowballFight } from "./snowball-fight/pack.ts";
import { findIt } from "./find-it/pack.ts";
import { memory } from "./memory/pack.ts";
import { BASIC_PACKS } from "./basic-packs.ts";

export const PACKS: Pack[] = [...BASIC_PACKS, christmasCard, snowballFight, findIt, memory];
// Which script is "the same one" in another version: a custom block by its definition line, any other script by its
// hat and first block.
const head = (s: string) => s.split("\n").slice(0, s.startsWith("define ") ? 1 : 2).join("\n");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const here = (f: string) => new URL(f, import.meta.url);

const sections: string[] = [];
for (const pack of PACKS) {
  mkdirSync(here(`${pack.name}/`), { recursive: true });
  const base = pack.build([]), finished = pack.build(pack.ideas.map(i => i.id));
  writeFileSync(here(`${pack.name}/${pack.name}.sb3`), base);
  writeFileSync(here(`${pack.name}/${pack.name}-finished.sb3`), finished);
  console.log(`${pack.name}.sb3: ${base.length} bytes; finished: ${finished.length} bytes`);
  const json = projectJson(base), before = projectScripts(json);
  // What's in the pack: each sprite with its costumes and sounds.
  const inside = json.targets.map((t: any) => `<li><b>${esc(t.isStage ? "Stage" : t.name)}</b>: ` +
    [t.costumes.length ? `${t.costumes.length} ${t.isStage ? "backdrop" : "costume"}${t.costumes.length > 1 ? "s" : ""}` : "",
     t.sounds.length ? `sound${t.sounds.length > 1 ? "s" : ""} ${t.sounds.map((s: any) => `<i>${esc(s.name)}</i>`).join(", ")}` : ""]
      .filter(Boolean).join(", ") + `</li>`).join("\n        ");
  // Each idea: the scripts it adds or changes, by sprite.
  // Ideas build on the ones before them (hits need throwing): idea n is compared with ideas 1 .. n-1.
  const ids = pack.ideas.map(i => i.id);
  const ideas = pack.ideas.map((idea, n) => {
    const prev = projectScripts(projectJson(pack.build(ids.slice(0, n)))), after = projectScripts(projectJson(pack.build(ids.slice(0, n + 1))));
    // Pair old and new scripts: the same script (by its head), or else the only old and new script with the same
    // hat block, is "changed"; a new script with no old partner is "new"; an old script with no new partner is removed.
    const hat = (x: string) => x.split("\n")[0];
    const panels: string[] = [], removed: string[] = [];
    for (const t of pack.targets) {
      const gone = (prev[t] ?? []).filter(o => !(after[t] ?? []).includes(o)), added = (after[t] ?? []).filter(s => !(prev[t] ?? []).includes(s));
      const partner = new Map<string, string>();
      for (const s of added) { const o = gone.find(o => !partner.has(o) && head(o) === head(s)); if (o) partner.set(o, s); }
      for (const s of added) if (![...partner.values()].includes(s)) {
        const sameHat = gone.filter(o => !partner.has(o) && hat(o) === hat(s)), addedSameHat = added.filter(a => ![...partner.values()].includes(a) && hat(a) === hat(s));
        if (sameHat.length === 1 && addedSameHat.length === 1) partner.set(sameHat[0], s);
      }
      for (const s of added) {
        const changed = [...partner.values()].includes(s);
        panels.push(`<div class="blocks-panel"><div class="label">${esc(t)} <span class="tag ${changed ? "changed" : "new"}">${changed ? "changed" : "new"}</span></div><pre class="blocks">${esc(s)}</pre></div>`);
      }
      for (const o of gone) if (!partner.has(o)) removed.push(`${esc(t)}: <code>${esc(o.split("\n").slice(0, 2).join(" … "))}</code>`);
    }
    if (!panels.length) throw new Error(`${pack.name}: idea ${idea.id} adds no scripts`);
    const note = removed.length ? `<p class="remove"><b>Remove</b> ${removed.join(", ")}: this idea replaces it.</p>` : "";
    return `      <article class="idea">
        <h4><span class="n">${n + 1}</span> ${esc(idea.title)}${(idea.concepts ?? []).map(c => ` <span class="chip ${c.toLowerCase()}">${esc(c)}</span>`).join("")}</h4>
        <p>${esc(idea.text)}</p>
        ${note}${panels.join("\n        ")}
      </article>`;
  }).join("\n");
  sections.push(`  <section class="pack" id="${pack.name}">
    <img class="shot" src="${pack.name}/${pack.name}.png" alt="${esc(pack.title)} starter pack" width="480" height="360" loading="lazy">
    <div class="head">
      <span class="eyebrow">Starter pack · ages ${esc(pack.age)}</span>
      <h2>${esc(pack.title)}</h2>
      <p>${esc(pack.about)}</p>
      <div class="buttons"><a class="btn" href="${pack.name}/${pack.name}.sb3" download>Download the pack</a>
        <a class="btn ghost" href="${pack.name}/${pack.name}-finished.sb3" download>Finished example</a></div>
    </div>
    <div class="cols">
      <div><h3>Already works</h3><ul>${pack.works.map(w => `<li>${esc(w)}</li>`).join("")}</ul></div>
      <div><h3>What's inside</h3><ul>
        ${inside}
      </ul></div>
    </div>
    <h3>Ideas to add</h3>
    <p class="hint">Each idea is a few blocks, in order: an idea may build on the ones before it. Every sprite also has a note in its code area with its idea.</p>
    <div class="ideas">
${ideas}
    </div>
  </section>`);
}

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Starter Packs</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&display=swap">
<style>
:root { --bg: #f2f5fb; --surface: #fff; --fg: #1d2033; --muted: #59607a; --line: #dce2ef; --accent: #b42335; --accent-soft: #fde8ea;
  --cool: #2c5aa0; --display: "Fredoka", "Trebuchet MS", system-ui, sans-serif; --body: "Atkinson Hyperlegible", "Segoe UI", system-ui, sans-serif; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg: #111524; --surface: #1a2033; --fg: #eaeefb; --muted: #a3abc6;
  --line: #2c3450; --accent: #ff8a98; --accent-soft: #3a1d26; --cool: #9cc2ff; color-scheme: dark; } }
:root[data-theme="dark"] { --bg: #111524; --surface: #1a2033; --fg: #eaeefb; --muted: #a3abc6; --line: #2c3450; --accent: #ff8a98;
  --accent-soft: #3a1d26; --cool: #9cc2ff; color-scheme: dark; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--fg); font: 18px/1.6 var(--body);
  padding: 40px max(16px, env(safe-area-inset-right, 0px)) 72px max(16px, env(safe-area-inset-left, 0px)); }
main { max-width: 900px; margin: 0 auto; display: grid; gap: 56px; }
main > * { min-width: 0; }
h1, h2, h3, h4 { font-family: var(--display); font-weight: 600; margin: 0; line-height: 1.15; }
h1 { font-size: clamp(2rem, 6vw, 2.9rem); } h2 { font-size: 1.8rem; } h3 { font-size: 1.2rem; } h4 { font-size: 1.1rem; }
p { margin: 0; max-width: 66ch; }
a { color: var(--cool); }
.eyebrow { font: 700 0.78rem var(--body); letter-spacing: 0.08em; text-transform: uppercase; color: var(--accent); }
.intro { display: grid; gap: 12px; } .intro p { color: var(--muted); }
.pack { display: grid; gap: 18px; background: var(--surface); border: 1px solid var(--line); border-radius: 16px; padding: 20px; }
.pack > * { min-width: 0; }
.shot { width: 100%; height: auto; border-radius: 10px; display: block; }
.head { display: grid; gap: 8px; }
.buttons { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 6px; }
.btn { background: var(--accent); color: #fff; text-decoration: none; font-weight: 700; padding: 9px 16px; border-radius: 9px; font-size: 0.95rem; }
.btn.ghost { background: transparent; color: var(--accent); border: 2px solid var(--accent); }
.cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 16px; }
.cols ul { margin: 6px 0 0; padding-left: 1.2em; color: var(--muted); font-size: 0.95rem; }
.hint { color: var(--muted); font-size: 0.95rem; }
.chip { font: 700 0.72rem var(--body); padding: 2px 8px; border-radius: 99px; vertical-align: middle; margin-left: 4px; color: #fff; }
.chip.event { background: #d99e00; } .chip.loop { background: #c88330; } .chip.condition { background: #3c8f5a; } .chip.looks { background: #7d5bd6; }
.concepts { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 190px), 1fr)); gap: 10px; }
.concepts div { background: var(--surface); border: 1px solid var(--line); border-radius: 12px; padding: 12px; font-size: 0.95rem; color: var(--muted); }
.concepts b { display: block; margin-bottom: 4px; }
.remove { background: #fef3c7; color: #92400e; border-radius: 8px; padding: 8px 12px; font-size: 0.95rem; }
.remove code { font-size: 0.85em; }
.ideas { display: grid; gap: 14px; }
.idea { border: 1px solid var(--line); border-radius: 12px; padding: 14px; display: grid; gap: 10px; }
.idea > * { min-width: 0; }
.idea .n { display: inline-grid; place-items: center; width: 1.6em; height: 1.6em; border-radius: 50%; background: var(--accent-soft); color: var(--accent); font-size: 0.9rem; margin-right: 4px; }
.blocks-panel { background: var(--bg); border-radius: 8px; padding: 10px; overflow-x: auto; }
.blocks-panel .label { font-weight: 700; font-size: 0.85rem; color: var(--muted); margin-bottom: 4px; }
.tag { font-size: 0.75rem; font-weight: 700; padding: 1px 7px; border-radius: 99px; margin-left: 4px; }
.tag.new { background: #dcfce7; color: #166534; } .tag.changed { background: #fef3c7; color: #92400e; }
pre.blocks { margin: 0; }
footer { color: var(--muted); font-size: 0.92rem; border-top: 2px solid var(--line); padding-top: 24px; }
</style>
</head>
<body>
<main>
  <header class="intro">
    <span class="eyebrow">Scratch starter packs · winter</span>
    <h1>Starter Packs</h1>
    <p>Ready-made sprites, sounds and a little code that already works. Open a pack in the Scratch editor (<b>File › Load from your computer</b>), click the green flag, and then add the ideas, one small script at a time. No tutorial needed: every sprite has a note in its code area that says what to try.</p>
  </header>
  <section class="concepts" aria-label="What the ideas teach">
    <div><b><span class="chip event">Event</span></b>"When something happens, do this": when the flag is clicked, when this sprite is clicked, when a key is pressed, when I receive a message.</div>
    <div><b><span class="chip loop">Loop</span></b>Do something again and again: <i>repeat 10</i> does it ten times, <i>forever</i> never stops.</div>
    <div><b><span class="chip condition">Condition</span></b>Only if something is true: <i>if … then</i>, <i>if … else</i>, and <i>wait until</i>.</div>
    <div><b><span class="chip looks">Looks</span></b>How a sprite looks and talks: costumes, <i>say</i>, size, colour, show and hide.</div>
  </section>
${sections.join("\n")}
  <footer>The artwork and sounds are original, made in code. Every idea is tested: the "finished example" has them all.</footer>
</main>
<script src="https://cdn.jsdelivr.net/npm/scratchblocks@3.6.4/build/scratchblocks.min.js"></script>
<script>
  scratchblocks.renderMatching("pre.blocks", { style: "scratch3", languages: ["en"], scale: 0.75 });
</script>
</body>
</html>
`;
writeFileSync(here("index.html"), page);
console.log("index.html written");
