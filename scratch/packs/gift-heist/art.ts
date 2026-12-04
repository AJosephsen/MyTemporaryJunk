// Artwork for the Grumble's Gift Heist scene pack. Grumble is an original character: a grumpy purple gremlin with big
// ears and a striped scarf, who tiptoes into a living room at night to take the presents (and may yet change his
// mind). Backdrops: the room at night, the room with the lights on, and Grumble's mountain lair. Sprites: Grumble in
// seven costumes, his loot sack, an indoor tree that can be stripped bare, a guard dog, a floor lamp, cookies and
// milk, and alert bubbles. (The gifts and the elf guard come from the Elf Workshop pack's drawings.)
import type { Project } from "../../lib/sb3.ts";
import { INK, svg, ol, grad, glowDef, defs, shadow, rnd } from "../scene-kit.ts";
import { gift, GIFTS, elf } from "../elf-workshop/art.ts";

// ---------------------------------------------------------------- the living room, dark or lit
function room(lit: boolean) {
  const r = rnd(4), wall = lit ? ["#e2a777", "#c47f55"] : ["#2c2a66", "#1b1946"], pattern = lit ? "#b56f48" : "#3a3880", floor = lit ? ["#a8703f", "#7d4f2b"] : ["#2a2140", "#1a1430"];
  return svg(480, 360, defs(grad("wl", wall), grad("fl", floor), grad("nt", ["#0c1440", "#35509c"]), glowDef("mg", "#fff8d8", 0.7), glowDef("em", "#ff8a3a", lit ? 0.75 : 0.55),
      grad("bk", lit ? ["#b5503f", "#8a362b"] : ["#4a3560", "#33264a"]), `<linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe0ff" stop-opacity="0.32"/><stop offset="1" stop-color="#cfe0ff" stop-opacity="0"/></linearGradient>`) +
    `<rect width="480" height="270" fill="url(#wl)"/>` +
    Array.from({ length: 6 }, (_, row) => Array.from({ length: 13 }, (_, c) => { const x = c * 40 + (row % 2) * 20, y = row * 46 + 20;
      return `<path d="M${x} ${y - 9} l7 9 l-7 9 l-7 -9z" fill="${pattern}" opacity="0.6"/>`; }).join("")).join("") +
    // The window with the moon, and its light across the floor.
    `<rect x="176" y="36" width="128" height="140" rx="6" fill="${lit ? "#f6e3c8" : "#4a4690"}" ${ol(3)}/><rect x="186" y="46" width="108" height="120" fill="url(#nt)"/>` +
    `<circle cx="262" cy="80" r="34" fill="url(#mg)"/><circle cx="262" cy="80" r="15" fill="#fff8e0"/>` +
    Array.from({ length: 14 }, () => `<circle cx="${(190 + r() * 100).toFixed(0)}" cy="${(50 + r() * 100).toFixed(0)}" r="${(1 + r()).toFixed(1)}" fill="#fff" opacity="0.9"/>`).join("") +
    `<path d="M186 146 Q215 130 240 142 T294 138 V166 H186z" fill="#eef4ff"/><path d="M240 46 V166 M186 104 H294" stroke="${lit ? "#f6e3c8" : "#4a4690"}" stroke-width="6"/>` + `<rect x="168" y="172" width="144" height="9" rx="3" fill="${lit ? "#f6e3c8" : "#4a4690"}" ${ol()}/>` +
    (lit ? "" : `<path d="M186 176 H294 L360 360 H90z" fill="url(#beam)"/>`) +
    // The fireplace with embers and two stockings; a picture; a little table under the window.
    `<rect x="336" y="150" width="130" height="120" rx="4" fill="url(#bk)" ${ol(3)}/><path d="M362 270 V214 A40 38 0 0 1 442 214 V270z" fill="#15101f" ${ol()}/>` +
    `<ellipse cx="402" cy="262" rx="44" ry="20" fill="url(#em)"/><path d="M380 266 L424 258 M384 258 L426 266" stroke="#5a3520" stroke-width="7" stroke-linecap="round"/>` +
    (lit ? `<path d="M388 262 Q384 240 398 228 Q396 244 406 236 Q414 246 410 262z" fill="#ff9f1c"/><path d="M394 262 Q394 250 400 244 Q406 252 404 262z" fill="#ffd23f"/>` : `<circle cx="394" cy="262" r="3" fill="#ff8a3a"/><circle cx="410" cy="260" r="2.4" fill="#ffb24a"/>`) +
    `<rect x="326" y="140" width="150" height="14" rx="3" fill="${lit ? "#c98a55" : "#5a4a78"}" ${ol(3)}/>` +
    [[352, "#e2483d"], [450, "#2f8f4e"]].map(([x, c]) => `<path d="M${+x - 6} 154 h12 v20 q0 8 -8 9 l-8 1 q-5 0 -5 -5 q0 -4 6 -5 l3 -1z" fill="${c}" ${ol(2)} opacity="${lit ? 1 : 0.75}"/><rect x="${+x - 8}" y="152" width="16" height="7" rx="2" fill="#ffffff" ${ol(1.8)} opacity="${lit ? 1 : 0.75}"/>`).join("") +
    `<rect x="46" y="60" width="74" height="56" rx="3" fill="${lit ? "#8a5a3b" : "#3f3a78"}" ${ol()}/><rect x="54" y="68" width="58" height="40" fill="${lit ? "#bfe3ff" : "#2e2c66"}"/><path d="M54 108 l18 -22 l12 12 l10 -16 l18 26z" fill="${lit ? "#7bbf8a" : "#3d3b80"}"/>` +
    `<rect y="270" width="480" height="90" fill="url(#fl)"/><rect y="266" width="480" height="8" fill="${lit ? "#6b4226" : "#120e22"}"/>` +
    Array.from({ length: 5 }, (_, i) => `<path d="M0 ${288 + i * 17} H480" stroke="${lit ? "#6b4226" : "#120e22"}" stroke-width="1.5" opacity="0.6"/>`).join("") +
    `<rect x="208" y="226" width="64" height="8" rx="3" fill="${lit ? "#8a5a3b" : "#3f3566"}" ${ol()}/><path d="M218 234 L212 290 M262 234 L268 290" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>` +
    `<ellipse cx="240" cy="326" rx="170" ry="24" fill="${lit ? "#b23a48" : "#3a2a5c"}" stroke="${INK}" stroke-width="2.5"/><ellipse cx="240" cy="326" rx="146" ry="17" fill="none" stroke="${lit ? "#ffd9a0" : "#5a4a88"}" stroke-width="3" stroke-dasharray="8 6"/>`);
}
// The lair: an icy cave high on the mountain, looking down on the village lights.
const lair = (() => { const r = rnd(8);
  return svg(480, 360, defs(grad("nt", ["#070b2c", "#1a2a6c", "#3f5aa8"]), grad("rk", ["#3a4468", "#1c2140"]), grad("ice", ["#dff3ff", "#8fc4ee"]), glowDef("mg", "#fff8d8", 0.6)) +
    `<rect width="480" height="360" fill="url(#nt)"/>` + Array.from({ length: 50 }, () => `<circle cx="${(90 + r() * 300).toFixed(0)}" cy="${(40 + r() * 150).toFixed(0)}" r="${(0.6 + r()).toFixed(1)}" fill="#fff" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`).join("") +
    `<circle cx="300" cy="90" r="50" fill="url(#mg)"/><circle cx="300" cy="90" r="20" fill="#fff8e0"/>` +
    `<path d="M80 250 L150 190 L200 226 L260 176 L330 230 L400 196 L420 250z" fill="#2c3e7c"/><path d="M260 176 L278 194 L262 192 L250 202 L242 192z" fill="#eaf2ff"/>` +
    `<path d="M80 250 Q240 226 420 250 V290 H80z" fill="#c5d6f7"/>` +
    Array.from({ length: 16 }, () => `<rect x="${(110 + r() * 270).toFixed(0)}" y="${(246 + r() * 22).toFixed(0)}" width="4" height="4" fill="#ffd27a" opacity="${(0.6 + r() * 0.4).toFixed(2)}"/>`).join("") +
    // The rock around the cave mouth, icicles along the top, the cave floor.
    `<path d="M0 0 H480 V360 H0z M96 290 Q70 200 110 120 Q150 40 250 46 Q360 40 392 130 Q420 210 396 290z" fill="url(#rk)" fill-rule="evenodd"/>` +
    `<path d="M96 290 Q70 200 110 120 Q150 40 250 46 Q360 40 392 130 Q420 210 396 290" fill="none" stroke="${INK}" stroke-width="4"/>` +
    [[130, 96, 38], [170, 64, 46], [214, 50, 30], [262, 46, 52], [310, 54, 34], [352, 80, 44], [382, 118, 30]].map(([x, y, l]) => `<path d="M${x - 8} ${y} L${x} ${y + l} L${x + 8} ${y}z" fill="url(#ice)" stroke="#6fa3d6" stroke-width="1.5"/>`).join("") +
    `<path d="M0 290 Q120 270 240 286 T480 280 V360 H0z" fill="#2a3158"/><path d="M0 290 Q120 270 240 286 T480 280" fill="none" stroke="#dff3ff" stroke-width="5" stroke-linecap="round"/>` +
    Array.from({ length: 14 }, () => `<ellipse cx="${(r() * 480).toFixed(0)}" cy="${(300 + r() * 50).toFixed(0)}" rx="${(6 + r() * 10).toFixed(0)}" ry="3" fill="#1c2140" opacity="0.7"/>`).join("") +
    // A "keep out" sign.
    `<rect x="42" y="232" width="6" height="64" fill="#8f5d38" ${ol(2)}/><rect x="14" y="214" width="64" height="30" rx="3" fill="#c98a55" ${ol()} transform="rotate(-6 46 229)"/>` +
    `<text x="46" y="234" font-family="Marker" font-size="13" text-anchor="middle" fill="#3a1f10" transform="rotate(-6 46 229)">KEEP OUT</text>`); })();

// ---------------------------------------------------------------- Grumble (facing right)
type Look = { legs: 0 | 1 | 2; arms: "sneak" | "reach" | "up" | "rub" | "down" | "heart"; eyes: "grumpy" | "wide" | "sad" | "happy"; mouth: "grin" | "o" | "frown" | "smile"; droop?: boolean; extra?: string };
function grumble(o: Look) {
  const fur = ["#8a78f0", "#5a45c0"], dark = "#4a3aa8";
  const foot = (x: number, y: number) => `<path d="M${x - 9} ${y} q0 -9 10 -9 h8 q10 0 10 9z" fill="${dark}" ${ol()}/><path d="M${x + 3} ${y} v-4 M${x + 10} ${y} v-4" stroke="${INK}" stroke-width="1.6"/>`;
  const legPos: [number, number][] = o.legs === 0 ? [[46, 130], [74, 130]] : o.legs === 1 ? [[42, 130], [84, 122]] : [[52, 122], [78, 130]];
  const arm = (x0: number, y0: number, x1: number, y1: number) => `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M${x0} ${y0} L${x1} ${y1}" stroke="${fur[1]}" stroke-width="8.5" stroke-linecap="round"/>` +
    `<circle cx="${x1}" cy="${y1}" r="6.5" fill="${fur[0]}" ${ol(2)}/><path d="M${x1 + 3} ${y1 - 4} l5 -2 M${x1 + 5} ${y1} l5 0 M${x1 + 3} ${y1 + 4} l5 2" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`;
  const arms = { sneak: [[78, 82, 96, 92], [84, 76, 104, 80]], reach: [[78, 82, 108, 84], [84, 76, 114, 70]], up: [[44, 74, 26, 46], [86, 74, 108, 46]], rub: [[78, 84, 92, 96], [84, 80, 96, 92]],
    down: [[46, 82, 34, 106], [84, 82, 94, 106]], heart: [[78, 82, 98, 76], [84, 76, 104, 68]] }[o.arms];
  const earTip = o.droop ? [[24, 44], [126, 44]] : [[32, 2], [120, 6]];
  const ear = (bx0: number, by0: number, [tx, ty]: number[], bx1: number, by1: number) => `<path d="M${bx0} ${by0} L${tx} ${ty} L${bx1} ${by1}z" fill="${fur[0]}" ${ol()}/><path d="M${(bx0 + bx1) / 2} ${(by0 + by1) / 2} L${tx * 0.8 + (bx0 + bx1) / 2 * 0.2} ${ty * 0.8 + (by0 + by1) / 2 * 0.2}" stroke="#ff9ac0" stroke-width="5" stroke-linecap="round"/>`;
  const eyes = { grumpy: `<ellipse cx="68" cy="40" rx="6.5" ry="7.5" fill="#ffe14d" ${ol(2)}/><ellipse cx="90" cy="40" rx="6.5" ry="7.5" fill="#ffe14d" ${ol(2)}/><circle cx="70" cy="41" r="3" fill="${INK}"/><circle cx="92" cy="41" r="3" fill="${INK}"/><path d="M58 30 L76 36 M100 30 L84 36" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
    wide: `<circle cx="68" cy="38" r="9" fill="#fff" ${ol(2)}/><circle cx="90" cy="38" r="9" fill="#fff" ${ol(2)}/><circle cx="69" cy="39" r="2.6" fill="${INK}"/><circle cx="91" cy="39" r="2.6" fill="${INK}"/><path d="M58 24 q8 -6 16 -2 M84 22 q8 -4 16 2" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
    sad: `<ellipse cx="68" cy="41" rx="6.5" ry="6.5" fill="#ffe14d" ${ol(2)}/><ellipse cx="90" cy="41" rx="6.5" ry="6.5" fill="#ffe14d" ${ol(2)}/><circle cx="68" cy="43" r="3" fill="${INK}"/><circle cx="90" cy="43" r="3" fill="${INK}"/><path d="M58 36 L74 30 M100 36 L84 30" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M61 52 q-2 6 2 8" fill="#9fd8ff" stroke="#5fa8e0" stroke-width="1.2"/>`,
    happy: `<path d="M61 42 q7 -9 14 0 M83 42 q7 -9 14 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><circle cx="60" cy="50" r="4.5" fill="#ff9ac0" opacity="0.7"/><circle cx="98" cy="50" r="4.5" fill="#ff9ac0" opacity="0.7"/>` }[o.eyes];
  const mouth = { grin: `<path d="M62 54 Q80 70 100 52 Q84 60 62 54z" fill="#3a1f3a" ${ol(2)}/><path d="M72 57 l4 7 l4 -6z" fill="#fff" stroke="${INK}" stroke-width="1.2"/>`,
    o: `<ellipse cx="82" cy="58" rx="6" ry="7.5" fill="#3a1f3a" ${ol(2)}/>`, frown: `<path d="M70 60 q10 -7 22 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
    smile: `<path d="M66 54 Q82 68 98 54z" fill="#3a1f3a" ${ol(2)}/><path d="M74 55 h14 v4 h-14z" fill="#fff"/>` }[o.mouth];
  return svg(150, 142, defs(grad("fu", fur), grad("bl", ["#c9bfff", "#a394f0"])) + shadow(64, 132, 34, 6) +
    // Tail, feet, body, scarf, arms, then the head on top.
    `<path d="M36 104 Q8 104 12 78 Q14 66 24 68" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M36 104 Q8 104 12 78 Q14 66 24 68" fill="none" stroke="${fur[1]}" stroke-width="6" stroke-linecap="round"/><circle cx="25" cy="67" r="7" fill="${fur[0]}" ${ol(2)}/>` +
    foot(...legPos[0]) + foot(...legPos[1]) + arm(...(arms[0] as [number, number, number, number])) +
    `<ellipse cx="62" cy="94" rx="30" ry="33" fill="url(#fu)" ${ol()}/><ellipse cx="68" cy="100" rx="17" ry="21" fill="url(#bl)"/>` +
    `<path d="M40 66 Q64 78 92 66 L94 76 Q64 90 38 76z" fill="#e2483d" ${ol(2)}/><path d="M48 70 l2 9 M60 74 l1 9 M72 74 l-1 9 M84 70 l-2 9" stroke="#ffffff" stroke-width="4"/>` +
    `<path d="M42 72 Q22 74 14 90 L26 92 Q30 82 44 82z" fill="#e2483d" ${ol(2)}/><path d="M30 78 l3 8 M20 84 l5 7" stroke="#ffffff" stroke-width="3.5"/>` +
    arm(...(arms[1] as [number, number, number, number])) +
    ear(52, 34, earTip[0], 62, 14) + ear(98, 14, earTip[1], 106, 36) +
    `<circle cx="80" cy="42" r="29" fill="url(#fu)" ${ol()}/><path d="M68 15 l4 -11 l5 9 l5 -11 l4 12" fill="${fur[0]}" ${ol(2)}/>` +
    eyes + `<path d="M76 48 l5 5 l5 -5z" fill="${INK}"/>` + mouth + (o.extra ?? ""));
}
const heart = (x: number, y: number, s: number) => `<path d="M${x} ${y + s * 0.9} C${x - s * 1.6} ${y - s * 0.3} ${x - s * 0.7} ${y - s * 1.2} ${x} ${y - s * 0.3} C${x + s * 0.7} ${y - s * 1.2} ${x + s * 1.6} ${y - s * 0.3} ${x} ${y + s * 0.9}z" fill="#ff4d6d" ${ol(2)}/>`;
const GRUMBLE: [string, Look][] = [
  ["sneak 1", { legs: 1, arms: "sneak", eyes: "grumpy", mouth: "grin" }], ["sneak 2", { legs: 2, arms: "sneak", eyes: "grumpy", mouth: "grin" }],
  ["grab", { legs: 0, arms: "reach", eyes: "grumpy", mouth: "grin" }], ["rub hands", { legs: 0, arms: "rub", eyes: "grumpy", mouth: "grin" }],
  ["caught", { legs: 0, arms: "up", eyes: "wide", mouth: "o", extra: `<path d="M118 20 l8 -6 M122 30 l10 -2 M40 18 l-8 -6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` }],
  ["sorry", { legs: 0, arms: "down", eyes: "sad", mouth: "frown", droop: true }],
  ["happy", { legs: 0, arms: "heart", eyes: "happy", mouth: "smile", extra: heart(118, 56, 11) }],
];

// ---------------------------------------------------------------- the sack, the tree, the dog, the lamp, cookies, alerts
const sack = (level: 0 | 1 | 2) => svg(120, 124, defs(grad("sk", ["#7d74a8", "#4f4878"])) + shadow(60, 118, 46, 6) +
  (level === 2 ? `<rect x="30" y="8" width="24" height="26" rx="3" fill="#f0625a" ${ol(2)}/><rect x="39" y="8" width="6" height="26" fill="#ffd23f"/><rect x="62" y="14" width="22" height="22" rx="3" fill="#5fa8f5" ${ol(2)}/><rect x="70" y="14" width="6" height="22" fill="#ffd9e6"/>` +
    `<path d="M88 8 l3 8 l8 1 l-6 6 l2 8 l-7 -4 l-7 4 l2 -8 l-6 -6 l8 -1z" fill="#ffd23f" ${ol(1.8)}/>` : level === 1 ? `<rect x="46" y="30" width="24" height="24" rx="3" fill="#4fbf6f" ${ol(2)}/><rect x="55" y="30" width="6" height="24" fill="#fff3d0"/>` : "") +
  (level === 0 ? `<path d="M26 92 Q36 76 50 84 Q62 72 76 86 Q92 80 98 96 Q106 108 100 114 Q60 122 20 114 Q14 106 26 92z" fill="url(#sk)" ${ol()}/><path d="M32 92 Q56 100 92 94" fill="none" stroke="${INK}" stroke-width="2.5"/>`
    : `<path d="M24 ${level === 2 ? 38 : 56} Q60 ${level === 2 ? 24 : 44} 96 ${level === 2 ? 38 : 56} Q114 78 104 112 Q60 124 16 112 Q6 78 24 ${level === 2 ? 38 : 56}z" fill="url(#sk)" ${ol()}/><path d="M24 ${level === 2 ? 38 : 56} Q60 ${level === 2 ? 52 : 68} 96 ${level === 2 ? 38 : 56}" fill="none" stroke="${INK}" stroke-width="2.5"/>`) +
  // Patches and a rope.
  `<rect x="34" y="88" width="18" height="16" rx="2" fill="#a59ad0" stroke="${INK}" stroke-width="1.5" stroke-dasharray="3 2"/><rect x="70" y="${level === 0 ? 98 : 78}" width="16" height="14" rx="2" fill="#d99a2e" stroke="${INK}" stroke-width="1.5" stroke-dasharray="3 2"/>` +
  (level === 0 ? "" : `<path d="M32 108 Q26 90 34 74" fill="none" stroke="#3a3460" stroke-width="2.5" stroke-linecap="round" opacity="0.6"/>`));
function tree(decor: 0 | 1 | 2) {
  const w = 170, h = 220, mid = 85, base = 206, top = decor === 2 ? 26 : 14, r = rnd(12);
  const body: string[] = [defs(grad("pg", ["#3fae6c", "#1d6b45"]), glowDef("lg", "#fff2a8", 0.8), glowDef("sg", "#ffe680", 0.8), grad("pot", ["#d9534f", "#a8322f"]))];
  body.push(shadow(mid, base + 6, 54, 6), `<rect x="${mid - 6}" y="${base - 22}" width="12" height="16" fill="#7a4a2a" ${ol(2)}/><path d="M${mid - 22} ${base - 8} H${mid + 22} L${mid + 16} ${base + 8} H${mid - 16}z" fill="url(#pot)" ${ol()}/>`);
  const layers = 5, span = base - 26 - top, spots: [number, number][] = [];
  for (let i = layers - 1; i >= 0; i--) {
    const y0 = top + span * i / layers * 0.82, y1 = top + span * (i + 1) / layers + 4, half = (w / 2 - 8) * (0.4 + 0.6 * (i + 1) / layers);
    body.push(`<path d="M${mid} ${y0} L${mid + half} ${y1} Q${mid + half * 0.5} ${y1 + 10} ${mid} ${y1 + 2} Q${mid - half * 0.5} ${y1 + 10} ${mid - half} ${y1}z" fill="url(#pg)" ${ol()}/>`);
    for (let k = 0; k < 2 + i; k++) spots.push([mid + (r() * 2 - 1) * half * 0.7, y1 - 6 - r() * (y1 - y0) * 0.4]);
    if (decor === 2) body.push(`<path d="M${mid - half * 0.8} ${y1 - 8} Q${mid} ${y1 + 8} ${mid + half * 0.8} ${y1 - 8}" fill="none" stroke="#ffd23f" stroke-width="3" opacity="0.85"/>`);
    if (decor === 1 && i === 3) body.push(`<path d="M${mid - half * 0.8} ${y1 - 8} Q${mid - half * 0.2} ${y1 + 22} ${mid + half * 0.2} ${y1 + 26}" fill="none" stroke="#ffd23f" stroke-width="3" opacity="0.85"/>`);
  }
  body.push(`<path d="M${mid - 3} ${top + 8} Q${mid - 14} ${top + 30} ${mid - 8} ${top + 46}" fill="none" stroke="#8fe0a8" stroke-width="3" stroke-linecap="round" opacity="0.5"/>`);
  spots.forEach(([x, y], i) => { if (decor === 0 || (decor === 1 && i % 3 !== 0)) return;
    const c = ["#ff5d5d", "#ffd23f", "#5fd0ff", "#ff8ad8"][i % 4];
    body.push(i % 2 ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10" fill="url(#lg)"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="${c}" stroke="${INK}" stroke-width="1.2"/>`
      : `<circle cx="${x.toFixed(1)}" cy="${(y + 3).toFixed(1)}" r="6.5" fill="${c}" ${ol(1.8)}/><circle cx="${(x - 2).toFixed(1)}" cy="${(y + 1).toFixed(1)}" r="1.8" fill="#fff" opacity="0.8"/>`); });
  if (decor === 2) { const pts = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? 6 : 14; return `${(mid + d * Math.cos(a)).toFixed(1)},${(top - 6 + d * Math.sin(a)).toFixed(1)}`; }).join(" ");
    body.push(`<circle cx="${mid}" cy="${top - 6}" r="24" fill="url(#sg)"/><polygon points="${pts}" fill="#ffd23f" ${ol(2)}/>`); }
  if (decor === 0) body.push(`<circle cx="${mid + 44}" cy="${base + 2}" r="6.5" fill="#ff5d5d" ${ol(1.8)}/><path d="M${mid + 44} ${base - 4} q4 -6 8 -2" fill="none" stroke="${INK}" stroke-width="1.5"/>`);
  return svg(w, h, body.join(""));
}
const dog = (state: "asleep" | "breathe" | "awake" | "bark") => { const up = state === "awake" || state === "bark";
  return svg(120, 90, defs(grad("dg", ["#e8c79a", "#c49a66"]), grad("cu", ["#5fa8f5", "#3068b8"])) + shadow(60, 84, 50, 5) +
    `<ellipse cx="60" cy="70" rx="54" ry="14" fill="url(#cu)" ${ol()}/><ellipse cx="60" cy="66" rx="44" ry="8" fill="#8fc4ff" opacity="0.6"/>` +
    `<path d="M92 60 Q112 60 106 44 Q102 52 94 52z" fill="url(#dg)" ${ol(2)}/><ellipse cx="64" cy="${state === "breathe" ? 53 : 55}" rx="34" ry="${state === "breathe" ? 18 : 16}" fill="url(#dg)" ${ol()}/><ellipse cx="74" cy="50" rx="10" ry="7" fill="#8a5a34"/>` +
    (up ? `<circle cx="36" cy="34" r="17" fill="url(#dg)" ${ol()}/><path d="M24 24 Q10 22 12 44 Q20 44 26 34z M46 22 Q58 16 60 36 Q52 38 46 30z" fill="#8a5a34" ${ol(2)}/>` +
        `<circle cx="30" cy="32" r="2.6" fill="${INK}"/><circle cx="42" cy="32" r="2.6" fill="${INK}"/><ellipse cx="36" cy="40" rx="4" ry="3" fill="${INK}"/>` +
        (state === "bark" ? `<path d="M30 44 Q36 56 42 44z" fill="#7a2a2a" ${ol(1.8)}/><path d="M8 20 l-8 -6 M6 30 l-10 0 M10 12 l-4 -8" stroke="#fff" stroke-width="3" stroke-linecap="round" transform="translate(6 2)"/>` : `<path d="M31 45 q5 4 10 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`)
      : `<circle cx="34" cy="56" r="16" fill="url(#dg)" ${ol()}/><path d="M22 48 Q8 50 12 68 Q22 66 26 56z" fill="#8a5a34" ${ol(2)}/><path d="M28 56 q4 3 8 0 M38 54 q4 3 8 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><ellipse cx="42" cy="62" rx="3.6" ry="2.6" fill="${INK}"/>` +
        (state === "breathe" ? `<text x="52" y="30" font-family="Sans Serif" font-size="13" font-weight="bold" fill="#fff">z</text><text x="64" y="20" font-family="Sans Serif" font-size="10" font-weight="bold" fill="#fff" opacity="0.8">z</text>` : ""))); };
const lamp = (on: boolean) => svg(130, 190, defs(grad("sh", on ? ["#fff3b8", "#ffc45a"] : ["#6a6498", "#4a4478"]), glowDef("lg", "#ffe08a", 0.6), `<linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a8" stop-opacity="0.55"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></linearGradient>`) +
  (on ? `<circle cx="65" cy="40" r="62" fill="url(#lg)"/><path d="M42 58 H88 L128 182 H2z" fill="url(#cone)"/>` : "") + shadow(65, 184, 24, 5) +
  `<rect x="62" y="56" width="6" height="122" fill="#4b5878" ${ol(2)}/><ellipse cx="65" cy="180" rx="20" ry="6" fill="#4b5878" ${ol(2)}/>` +
  `<path d="M46 18 H84 L94 58 H36z" fill="url(#sh)" ${ol()}/><path d="M78 58 v14" stroke="${INK}" stroke-width="1.6"/><circle cx="78" cy="74" r="2.6" fill="#ffd23f" ${ol(1.2)}/>`);
const cookies = (eaten: boolean) => svg(84, 60, shadow(42, 56, 34, 3) + `<ellipse cx="34" cy="48" rx="30" ry="8" fill="#f4f6fb" ${ol(2)}/><ellipse cx="34" cy="46" rx="20" ry="4" fill="#d9deea"/>` +
  (eaten ? [[22, 44], [30, 47], [40, 43], [46, 47]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#b9814a"/>`).join("")
    : [[22, 40], [38, 38], [30, 32]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="6" fill="#e0a95e" ${ol(2)}/><circle cx="${x - 4}" cy="${y - 1}" r="1.6" fill="#5b3a29"/><circle cx="${x + 3}" cy="${y + 1}" r="1.6" fill="#5b3a29"/>`).join("")) +
  `<path d="M60 18 H78 L76 52 H62z" fill="#eef6ff" ${ol(2)} opacity="0.9"/>` + (eaten ? "" : `<path d="M61.5 26 H76.5 L75 50 H63z" fill="#ffffff"/>`));
const alert = (kind: "!" | "?" | "heart") => svg(60, 64, kind === "heart" ? heart(30, 30, 16)
  : `<path d="M30 2 l8 12 l14 -4 l-4 14 l12 8 l-12 8 l4 14 l-14 -4 l-8 12 l-8 -12 l-14 4 l4 -14 l-12 -8 l12 -8 l-4 -14 l14 4z" fill="#ffd23f" ${ol()}/>` +
    `<text x="30" y="44" font-family="Marker" font-size="34" text-anchor="middle" fill="#d9403c">${kind}</text>`);

export function heistArt(P: Project) {
  const feet = (name: string, s: string) => { const [, w, h] = s.match(/width="(\d+)" height="(\d+)"/)!; return P.costume(name, s, +w / 2, +h - 8); };
  const guard = (pose: "sleep" | "stand" | "shock" | "cheer") => P.costume(pose === "sleep" ? "asleep" : pose === "shock" ? "shocked" : pose, elf({ pose, tunic: ["#4fbf6f", "#2a8a4a"], hat: "#d9403c", skin: "#f6d1b1" }), 45, 124);
  return {
    backdrops: [P.costume("room at night", room(false), 240, 180), P.costume("lights on", room(true), 240, 180), P.costume("the lair", lair, 240, 180)],
    grumble: GRUMBLE.map(([n, look]) => P.costume(n, grumble(look), 64, 132)),
    sack: [feet("empty sack", sack(0)), feet("half full", sack(1)), feet("full sack", sack(2))],
    tree: [feet("decorated", tree(2)), feet("half bare", tree(1)), feet("bare", tree(0))],
    dog: (["asleep", "breathe", "awake", "bark"] as const).map(s => feet(s, dog(s))),
    lamp: [feet("off", lamp(false)), feet("on", lamp(true))],
    cookies: [feet("cookies and milk", cookies(false)), feet("crumbs", cookies(true))],
    alert: [P.costume("!", alert("!"), 30, 32), P.costume("?", alert("?"), 30, 32), P.costume("heart", alert("heart"), 30, 32)],
    gifts: GIFTS.map(([n, box, rib]) => feet(n, gift(box, rib))),
    guard: [guard("sleep"), guard("stand"), guard("shock"), guard("cheer")],
  };
}
