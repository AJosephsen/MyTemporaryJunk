// Artwork for the Sleigh Ride scene pack: two night skies (aurora over mountains, and a rooftop skyline), a sleigh,
// reindeer in three galloping costumes (plain, and a leader with a glowing red nose), clouds, a moon, stars, a
// shooting star, snowy rooftops with chimneys, an owl, and gifts (also on a parachute).
import type { Project } from "../../lib/sb3.ts";
import { INK, svg, ol, grad, glowDef, defs, rnd, snowCap, snowSlope, litWindow } from "../scene-kit.ts";
import { gift, GIFTS } from "../elf-workshop/art.ts";

// ---------------------------------------------------------------- skies
const starfield = (seed: number, n: number, maxY: number) => { const r = rnd(seed);
  return Array.from({ length: n }, () => `<circle cx="${(r() * 480).toFixed(0)}" cy="${(r() * maxY).toFixed(0)}" r="${(0.5 + r() * 1.2).toFixed(1)}" fill="#fff" opacity="${(0.35 + r() * 0.6).toFixed(2)}"/>`).join(""); };
const aurora = svg(480, 360, defs(grad("sky", ["#050a2a", "#0f2358", "#1f5a7a"]), grad("au1", ["#7dffb0", "#7dffb0"]), grad("mt", ["#3a4f8f", "#22306a"]), grad("mt2", ["#2a3a78", "#18245a"])) +
  `<rect width="480" height="360" fill="url(#sky)"/>${starfield(3, 110, 260)}` +
  // Aurora: wide ribbons with rays.
  [["#5dffb0", 0.20, 40], ["#7de3ff", 0.14, 70], ["#c58aff", 0.12, 20]].map(([c, o, y], i) =>
    `<path d="M-20 ${+y + 60} Q80 ${+y - 10} 190 ${+y + 40} T400 ${+y + 10} T520 ${+y + 30} V${+y + 110} Q420 ${+y + 70} 300 ${+y + 110} T100 ${+y + 96} T-20 ${+y + 130}z" fill="${c}" opacity="${o}"/>` +
    Array.from({ length: 16 }, (_, k) => `<path d="M${k * 32 + i * 9} ${+y + 30 + Math.sin(k * 0.9 + i) * 18} v${50 + (k * 13 + i * 7) % 40}" stroke="${c}" stroke-width="5" stroke-linecap="round" opacity="${(+o * 0.55).toFixed(2)}"/>`).join("")).join("") +
  // Mountains in two ranges, moonlit snow, and a dark forest along the bottom.
  `<path d="M0 300 L60 236 L100 268 L170 204 L236 276 L290 240 L340 280 L410 214 L480 270 V360 H0z" fill="url(#mt)"/>` +
  `<path d="M170 204 L196 234 L178 228 L164 242 L150 226z M410 214 L434 240 L416 236 L402 250 L390 236z M60 236 L76 252 L62 250 L50 258z M290 240 L306 254 L292 252 L280 260z" fill="#eaf2ff" opacity="0.9"/>` +
  `<path d="M0 330 L50 286 L96 318 L150 280 L210 326 L270 292 L330 330 L390 288 L440 320 L480 300 V360 H0z" fill="url(#mt2)"/>` +
  `<g fill="#0c1640">${Array.from({ length: 34 }, (_, i) => { const x = i * 14.6, h = 14 + (i * 7) % 16; return `<path d="M${x} ${352 - h} l7 ${h} h-14z"/>`; }).join("")}<rect y="350" width="480" height="10"/></g>`);
const rooftops = (() => {
  const r = rnd(11), parts: string[] = [];
  let x = -10;
  while (x < 490) {
    const w = 46 + r() * 40, h = 60 + r() * 70, top = 360 - h, c = ["#1c2757", "#232f66", "#192250"][Math.floor(r() * 3)];
    parts.push(`<path d="M${x} 360 V${top} L${x + w / 2} ${top - w * 0.42} L${x + w} ${top} V360z" fill="${c}"/>`);
    parts.push(`<path d="M${x - 2} ${top + 2} L${x + w / 2} ${top - w * 0.42} L${x + w + 2} ${top + 2}" fill="none" stroke="#e8f0ff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`);
    parts.push(`<rect x="${x + w * 0.62}" y="${top - w * 0.36}" width="9" height="${w * 0.3}" fill="${c}"/><rect x="${x + w * 0.62 - 2}" y="${top - w * 0.36 - 3}" width="13" height="4" rx="2" fill="#e8f0ff"/>`);
    for (let wy = top + 12; wy < 350; wy += 22) for (let wx = x + 8; wx < x + w - 12; wx += 16)
      if (r() < 0.55) parts.push(`<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="8" height="11" rx="1" fill="#ffd27a" opacity="${(0.6 + r() * 0.4).toFixed(2)}"/>`);
    x += w - 2;
  }
  return svg(480, 360, defs(grad("sky", ["#070b2c", "#1a2a6c", "#4a5fb0"]), glowDef("hz", "#9fb8ff", 0.5)) +
    `<rect width="480" height="360" fill="url(#sky)"/>${starfield(9, 90, 230)}<ellipse cx="240" cy="330" rx="330" ry="110" fill="url(#hz)"/>${parts.join("")}`);
})();

// ---------------------------------------------------------------- sleigh and reindeer (facing right)
const sleigh = (sack: boolean) => svg(170, 110, defs(grad("sl", ["#f0524a", "#a8262a"]), grad("gd", ["#ffe08a", "#d99a1e"]), grad("sk", ["#c48a4a", "#8f5d2e"])) +
  (sack ? `<rect x="30" y="18" width="20" height="20" rx="3" fill="#5fa8f5" ${ol(2)}/><rect x="37" y="18" width="6" height="20" fill="#ffd9e6"/><rect x="62" y="12" width="18" height="18" rx="3" fill="#4fbf6f" ${ol(2)}/><rect x="68" y="12" width="6" height="18" fill="#fff3d0"/>` +
    `<path d="M22 60 Q14 30 40 30 Q58 16 76 30 Q98 30 90 60z" fill="url(#sk)" ${ol()}/><path d="M34 40 Q56 50 80 40" fill="none" stroke="${INK}" stroke-width="2"/>` : "") +
  // The body with a curled front, gold trim, a seat; the runners with a curl.
  `<path d="M12 46 Q10 78 40 80 H120 Q150 80 150 52 Q150 34 136 34 Q146 40 142 50 Q138 58 126 56 Q112 54 108 46 H12z" fill="url(#sl)" ${ol(3)}/>` +
  `<path d="M14 52 H104 Q112 62 128 62 Q144 60 146 50" fill="none" stroke="url(#gd)" stroke-width="4" stroke-linecap="round"/>` +
  `<path d="M30 70 q10 -8 20 0 q10 -8 20 0 q10 -8 20 0" fill="none" stroke="#ffd9a0" stroke-width="2.5" stroke-linecap="round"/>` +
  `<path d="M44 80 V94 M112 80 V94" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>` +
  `<path d="M14 96 H132 Q156 96 158 78 Q160 66 150 66" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M14 96 H132 Q156 96 158 78 Q160 66 150 66" fill="none" stroke="url(#gd)" stroke-width="4" stroke-linecap="round"/>`);
// Legs per galloping frame: [front leg 1, front leg 2, back leg 1, back leg 2], each the hoof's (x, y).
const GALLOP: [number, number][][] = [
  [[104, 78], [92, 84], [24, 80], [38, 86]],      // stretched out
  [[84, 88], [76, 82], [52, 88], [60, 82]],       // gathered under
  [[96, 86], [84, 88], [34, 86], [48, 88]],       // in between
];
const reindeer = (frame: number, red: boolean) => {
  const leg = (from: [number, number], to: [number, number], back: boolean) =>
    `<path d="M${from[0]} ${from[1]} L${to[0]} ${to[1]}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M${from[0]} ${from[1]} L${to[0]} ${to[1]}" stroke="${back ? "#8a5a34" : "#a8703f"}" stroke-width="5.5" stroke-linecap="round"/><circle cx="${to[0]}" cy="${to[1]}" r="3.6" fill="${INK}"/>`;
  const L = GALLOP[frame];
  return svg(140, 104, defs(grad("dr", ["#c98a55", "#8a5a34"]), glowDef("ng", "#ff5a4a", 0.85)) +
    leg([84, 58], L[1], true) + leg([40, 58], L[3], true) +
    `<path d="M26 46 q-10 -6 -8 -14 q9 2 12 10z" fill="#fff6e8" ${ol(2)}/>` +
    `<ellipse cx="60" cy="52" rx="34" ry="17" fill="url(#dr)" ${ol()}/><ellipse cx="56" cy="60" rx="20" ry="6" fill="#f0d9bd" opacity="0.8"/>` +
    leg([88, 58], L[0], false) + leg([36, 58], L[2], false) +
    `<path d="M84 46 Q98 34 104 22" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round"/><path d="M84 46 Q98 34 104 22" fill="none" stroke="#b47a48" stroke-width="12.5" stroke-linecap="round"/>` +
    // The harness with a bell, the head, antlers.
    `<path d="M78 40 L92 56" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M78 40 L92 56" stroke="#e2483d" stroke-width="5" stroke-linecap="round"/><circle cx="92" cy="58" r="4.5" fill="#ffd23f" ${ol(1.8)}/>` +
    `<path d="M100 14 l-8 -6" stroke="#b47a48" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M104 10 L98 -6 M100 0 l-9 -3 M108 9 L116 -7 M113 0 l9 -2" stroke="#6b4a2c" stroke-width="3.2" stroke-linecap="round" transform="translate(0 8)"/>` +
    `<ellipse cx="112" cy="20" rx="14" ry="9.5" fill="url(#dr)" ${ol()} transform="rotate(14 112 20)"/><circle cx="112" cy="17" r="2.2" fill="${INK}"/>` +
    (red ? `<circle cx="125" cy="24" r="11" fill="url(#ng)"/><circle cx="125" cy="24" r="4.2" fill="#ff3b30" ${ol(1.6)}/>` : `<circle cx="125" cy="24" r="3.4" fill="${INK}"/>`));
};

// ---------------------------------------------------------------- sky things
const cloud = (k: number) => { const shapes = [[[30, 44, 22], [58, 34, 28], [92, 40, 24], [120, 48, 18], [76, 52, 26]], [[26, 40, 18], [50, 32, 24], [80, 38, 20], [62, 46, 22]], [[34, 46, 24], [70, 32, 30], [110, 36, 26], [146, 46, 20], [90, 52, 28], [56, 52, 22]]][k];
  const w = [150, 110, 176][k];
  return svg(w, 84, defs(grad("cl", ["#ffffff", "#b9cdf5"])) + shapes.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 2}" fill="#8fa8e0" opacity="0.5"/>`).join("") +
    shapes.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#cl)"/>`).join("") + shapes.slice(0, 2).map(([x, y, r]) => `<path d="M${x - r * 0.5} ${y - r * 0.4} q${r * 0.4} -${r * 0.5} ${r} -${r * 0.4}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.9"/>`).join("")); };
const moon = (full: boolean) => svg(150, 150, defs(glowDef("mg", "#fff8d8", 0.6), `<radialGradient id="mo" cx="0.4" cy="0.35"><stop offset="0" stop-color="#fffdf0"/><stop offset="1" stop-color="#f1e2a8"/></radialGradient>`) +
  `<circle cx="75" cy="75" r="74" fill="url(#mg)"/>` +
  (full ? `<circle cx="75" cy="75" r="40" fill="url(#mo)"/><circle cx="62" cy="64" r="8" fill="#e6d596" opacity="0.6"/><circle cx="90" cy="86" r="6" fill="#e6d596" opacity="0.6"/><circle cx="84" cy="58" r="4" fill="#e6d596" opacity="0.6"/>`
        : `<path d="M88 36 A40 40 0 1 0 114 92 A32 32 0 1 1 88 36z" fill="url(#mo)"/>`));
const star = (big: boolean) => { const R = big ? 15 : 9; return svg(40, 40, defs(glowDef("sg", "#fff2a8", 0.8)) + `<circle cx="20" cy="20" r="${R + 4}" fill="url(#sg)"/>` +
  `<path d="M20 ${20 - R} Q21.5 18.5 ${20 + R} 20 Q21.5 21.5 20 ${20 + R} Q18.5 21.5 ${20 - R} 20 Q18.5 18.5 20 ${20 - R}z" fill="#fffbe0"/>`); };
const shooting = svg(120, 60, defs(`<linearGradient id="tl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#fff2a8"/></linearGradient>`, glowDef("sg", "#fff2a8", 0.9)) +
  `<path d="M4 6 L100 46 L96 52z" fill="url(#tl)"/><circle cx="100" cy="48" r="11" fill="url(#sg)"/><circle cx="100" cy="48" r="4.5" fill="#fffbe0"/>`);
const roof = (k: number) => { const wall = [["#e26a5a", "#b9403c"], ["#6fa3e6", "#3f6bb0"], ["#f6cf6a", "#d99a2e"]][k], rf = ["#6d3b2c", "#3b3260", "#7a3b3b"][k];
  return svg(190, 120, defs(grad("wall", wall), grad("win", ["#fff3b8", "#ffc45a"]), glowDef("wg", "#ffd27a", 0.55)) +
    // The chimney (with a dark opening to drop gifts into), the gable, the roof beams with snow.
    `<rect x="124" y="14" width="26" height="52" fill="#9a5a48" ${ol()}/><rect x="120" y="10" width="34" height="9" rx="2" fill="#7a4438" ${ol()}/><ellipse cx="137" cy="12" rx="11" ry="3" fill="#1a1a2a"/>` + snowCap(120, 132, 10, 4, k + 1) + snowCap(144, 154, 10, 4, k + 4) +
    `<path d="M22 120 V84 L95 30 L168 84 V120z" fill="url(#wall)" ${ol()}/>` + litWindow(84, 74, 22, 26, true) +
    `<path d="M8 92 L95 26 L182 92" fill="none" stroke="${INK}" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/><path d="M8 92 L95 26 L182 92" fill="none" stroke="${rf}" stroke-width="9.5" stroke-linejoin="round" stroke-linecap="round"/>` +
    snowSlope(10, 86, 95, 20, 7) + snowSlope(95, 20, 180, 86, 7)); };
const owl = (flap: boolean) => svg(120, 80, defs(grad("ow", ["#b08a66", "#7a5a40"])) +
  (flap ? `<path d="M40 40 Q14 4 2 26 Q22 30 36 52z M80 40 Q106 4 118 26 Q98 30 84 52z" fill="url(#ow)" ${ol()}/>`
        : `<path d="M40 38 Q10 30 0 50 Q24 48 38 56z M80 38 Q110 30 120 50 Q96 48 82 56z" fill="url(#ow)" ${ol()}/>`) +
  `<ellipse cx="60" cy="46" rx="24" ry="27" fill="url(#ow)" ${ol()}/><ellipse cx="60" cy="54" rx="14" ry="15" fill="#f0e0c4"/>` +
  `<path d="M40 24 L44 12 L52 24z M80 24 L76 12 L68 24z" fill="url(#ow)" ${ol(2)}/>` +
  `<circle cx="50" cy="38" r="9" fill="#fff8e0" ${ol(2)}/><circle cx="70" cy="38" r="9" fill="#fff8e0" ${ol(2)}/><circle cx="51" cy="39" r="4" fill="${INK}"/><circle cx="69" cy="39" r="4" fill="${INK}"/>` +
  `<path d="M56 46 L60 54 L64 46z" fill="#f4b400" ${ol(1.6)}/><path d="M52 58 q4 4 8 0 M60 58 q4 4 8 0 M54 64 q6 4 12 0" fill="none" stroke="#b08a66" stroke-width="1.8"/>`);
const parachuteGift = (() => { const g = gift(["#f0625a", "#b9403c"], "#ffd23f").replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replace(/<ellipse[^>]*opacity="0.18"\/>/, "");
  return svg(100, 150, defs(grad("pc", ["#ff8a80", "#d9403c"])) +
    `<path d="M6 46 Q50 -18 94 46 Q80 38 72 46 Q60 38 50 46 Q40 38 28 46 Q20 38 6 46z" fill="url(#pc)" ${ol()}/><path d="M28 46 Q36 14 50 6 M72 46 Q64 14 50 6 M50 6 V46" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.7"/>` +
    `<path d="M6 46 L34 98 M94 46 L66 98 M28 46 L42 96 M72 46 L58 96" stroke="${INK}" stroke-width="1.5"/><g transform="translate(14 74)">${g}</g>`); })();

export function sleighArt(P: Project) {
  const feet = (name: string, s: string) => { const [, w, h] = s.match(/width="(\d+)" height="(\d+)"/)!; return P.costume(name, s, +w / 2, +h - 8); };
  const mid = (name: string, s: string) => { const [, w, h] = s.match(/width="(\d+)" height="(\d+)"/)!; return P.costume(name, s, +w / 2, +h / 2); };
  return {
    backdrops: [P.costume("aurora", aurora, 240, 180), P.costume("rooftops", rooftops, 240, 180)],
    sleigh: [mid("sleigh with sack", sleigh(true)), mid("sleigh", sleigh(false))],
    reindeer: [0, 1, 2].map(f => mid(`gallop ${f + 1}`, reindeer(f, false))),
    leader: [0, 1, 2].map(f => mid(`gallop ${f + 1}`, reindeer(f, true))),
    clouds: [0, 1, 2].map(k => mid(`cloud ${k + 1}`, cloud(k))),
    moon: [mid("full moon", moon(true)), mid("crescent", moon(false))],
    star: [mid("star", star(false)), mid("twinkle", star(true))],
    shooting: [mid("shooting star", shooting)],
    roofs: [0, 1, 2].map(k => P.costume(["red roof", "blue roof", "yellow roof"][k], roof(k), 95, 120)),
    owl: [mid("glide", owl(false)), mid("flap", owl(true))],
    gifts: [...GIFTS.map(([n, box, rib]) => feet(n, gift(box, rib))), mid("parachute gift", parachuteGift)],
  };
}
