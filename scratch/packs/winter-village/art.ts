// Artwork for the Winter Village scene pack: two backdrops (night and dusk) and the village: houses, a clock tower,
// pines, the town tree, a street lamp, a snowman, a deer, a robin, a bench, a signpost, chimney smoke and snowflakes.
// Every sprite's centre is at its feet (bottom middle), so "go to x: y:" puts it on the ground there.
import type { Project } from "../../lib/sb3.ts";
import { INK, svg, ol, grad, glowDef, defs, shadow, rnd, snowCap, snowSlope, litWindow } from "../scene-kit.ts";

// ---------------------------------------------------------------- backdrops
function village(p: { sky: string[]; glow: string; far: string; forest: string; snow: [string, string, string]; shade: string; moon: boolean }) {
  const r = rnd(7);
  const stars = Array.from({ length: 70 }, () => `<circle cx="${(r() * 480).toFixed(0)}" cy="${(r() * 170).toFixed(0)}" r="${(0.5 + r() * 1.1).toFixed(1)}" fill="#fff" opacity="${(0.35 + r() * 0.6).toFixed(2)}"/>`).join("");
  const forest = Array.from({ length: 40 }, (_, i) => { const x = i * 12.5 + r() * 6, h = 16 + r() * 16, y = 196 + Math.sin(i / 5) * 6;
    return `<path d="M${x} ${y - h} L${x + 7} ${y} H${x - 7}z"/>`; }).join("");
  return svg(480, 360, defs(grad("sky", p.sky), glowDef("mg", "#fff8d8", 0.55), glowDef("hz", p.glow, 0.6),
      grad("s1", [p.snow[0], p.snow[1]]), grad("s2", [p.snow[0], p.snow[2]]), grad("pond", ["#bfe3ff", "#7fb6ea"])) +
    `<rect width="480" height="360" fill="url(#sky)"/>${stars}` +
    `<ellipse cx="240" cy="205" rx="320" ry="70" fill="url(#hz)"/>` +
    (p.moon ? `<circle cx="392" cy="62" r="62" fill="url(#mg)"/><circle cx="392" cy="62" r="24" fill="#fff8e0"/><circle cx="384" cy="56" r="5" fill="#eadfb8" opacity="0.6"/><circle cx="399" cy="70" r="3.5" fill="#eadfb8" opacity="0.6"/>` : "") +
    // Aurora ribbons.
    `<path d="M-10 70 Q90 20 200 60 T420 40 T500 60 V86 Q400 70 300 92 T90 86 T-10 104z" fill="#7dffb0" opacity="0.10"/>` +
    `<path d="M-10 54 Q110 10 230 44 T500 30 V44 Q380 52 240 62 T-10 74z" fill="#7de3ff" opacity="0.10"/>` +
    // Far mountains with snowy tops, then the forest.
    `<path d="M0 205 L50 150 L86 180 L140 128 L196 186 L250 150 L300 190 L360 134 L420 184 L452 160 L480 180 V230 H0z" fill="${p.far}"/>` +
    `<path d="M140 128 L160 150 L146 146 L134 156 L124 144z M360 134 L378 152 L364 150 L352 160 L344 150z M50 150 L62 162 L52 160 L42 166z" fill="#eef4ff" opacity="0.85"/>` +
    `<g fill="${p.forest}">${forest}</g>` +
    // Three layers of snowy hills, the path and the pond.
    `<path d="M0 206 Q120 176 250 204 T480 196 V360 H0z" fill="url(#s1)"/>` +
    `<path d="M0 246 Q150 210 300 244 T480 232 V360 H0z" fill="url(#s2)"/>` +
    `<path d="M228 204 Q250 232 214 262 T250 360 H330 Q250 300 296 262 T264 204z" fill="${p.shade}" opacity="0.35"/>` +
    `<ellipse cx="396" cy="292" rx="70" ry="22" fill="url(#pond)" stroke="#ffffff" stroke-width="3"/><path d="M366 288 h30 M392 298 h36" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.8"/>` +
    `<path d="M0 300 Q140 280 260 306 T480 300 V360 H0z" fill="${p.snow[0]}"/>` +
    Array.from({ length: 22 }, () => `<ellipse cx="${(r() * 480).toFixed(0)}" cy="${(250 + r() * 105).toFixed(0)}" rx="${(5 + r() * 9).toFixed(0)}" ry="2.2" fill="${p.shade}" opacity="0.4"/>`).join(""));
}
const night = village({ sky: ["#070b2c", "#16245e", "#3b57a6"], glow: "#8fb4ff", far: "#2c3e7c", forest: "#16224d", snow: ["#f4f8ff", "#c5d6f7", "#aac0ee"], shade: "#8ea8de", moon: true });
const dusk = village({ sky: ["#2a1850", "#8d3f86", "#f08a6b", "#ffd08a"], glow: "#ffd9a8", far: "#6a4a86", forest: "#3a2456", snow: ["#fff3f0", "#f3c8d2", "#d9a9c9"], shade: "#c78fb6", moon: false });

// ---------------------------------------------------------------- houses
function house(o: { w: number; h: number; wall: [string, string]; roof: string; door: string; floors: number; shop?: boolean; seed: number }) {
  const { w, h } = o, mid = w / 2, eave = 14 + (mid - 8) * 0.8, x0 = 16, x1 = w - 16, base = h - 10;
  const body: string[] = [defs(grad("wall", o.wall), grad("win", ["#fff3b8", "#ffc45a"]), glowDef("wg", "#ffd27a", 0.55), grad("door", [o.door, INK]))];
  body.push(shadow(mid, base + 2, mid - 6, 6));
  // Chimney (behind the roof), wall with its gable, timber lines.
  body.push(`<rect x="${x1 - 26}" y="${eave - 34}" width="15" height="34" fill="#9a5a48" ${ol()}/>` + snowCap(x1 - 29, x1 - 8, eave - 34, 6, o.seed));
  body.push(`<path d="M${x0} ${base} V${eave + 2} L${mid} ${eave - (mid - x0) * 0.8 + 2} L${x1} ${eave + 2} V${base}z" fill="url(#wall)" ${ol()}/>`);
  body.push(`<path d="M${x0} ${eave + 6} H${x1}" stroke="${INK}" stroke-width="1.5" opacity="0.35"/>`);
  // Windows and the door.
  const floorH = (base - eave - 8) / o.floors, ww = Math.min(20, (x1 - x0) / 5), wh = Math.min(24, floorH * 0.55);
  for (let f = 0; f < o.floors; f++) {
    const y = eave + 12 + f * floorH, ground = f === o.floors - 1;
    if (ground && o.shop) {
      body.push(`<ellipse cx="${x0 + 14 + (x1 - x0 - 50) / 2}" cy="${y + 16}" rx="${(x1 - x0) / 2}" ry="28" fill="url(#wg)"/>` +
        `<rect x="${x0 + 8}" y="${y + 2}" width="${x1 - x0 - 44}" height="${base - y - 10}" rx="2" fill="url(#win)" ${ol(2)}/>` +
        `<path d="M${x0 + 8 + (x1 - x0 - 44) / 2} ${y + 2} V${base - 8}" stroke="${INK}" stroke-width="1.6"/>` +
        [0, 1, 2].map(i => `<circle cx="${x0 + 20 + i * 16}" cy="${base - 14}" r="5" fill="#d9914a" stroke="${INK}" stroke-width="1"/>`).join("") +
        // The striped awning.
        Array.from({ length: 6 }, (_, i) => `<path d="M${x0 + 4 + i * ((x1 - x0 - 36) / 6)} ${y - 6} h${(x1 - x0 - 36) / 6} l3 10 h-${(x1 - x0 - 36) / 6 + 0}z" fill="${i % 2 ? "#ffffff" : "#e2483d"}" stroke="${INK}" stroke-width="1"/>`).join(""));
      body.push(`<rect x="${x1 - 30}" y="${base - 34}" width="18" height="34" rx="2" fill="url(#door)" ${ol(2)}/><circle cx="${x1 - 16}" cy="${base - 16}" r="1.8" fill="#ffd27a"/>`);
    } else if (ground) {
      body.push(litWindow(x0 + 8, y + 2, ww, wh), litWindow(x1 - 8 - ww, y + 2, ww, wh));
      body.push(`<path d="M${mid - 10} ${base} V${base - 26} A10 10 0 0 1 ${mid + 10} ${base - 26} V${base}z" fill="url(#door)" ${ol(2)}/><circle cx="${mid + 5}" cy="${base - 14}" r="1.8" fill="#ffd27a"/>` +
        `<circle cx="${mid}" cy="${base - 26}" r="6.5" fill="none" stroke="#2f8f4e" stroke-width="4"/><circle cx="${mid}" cy="${base - 20}" r="2.2" fill="#e2483d"/>`);
    } else {
      body.push(litWindow(x0 + 8, y, ww, wh), litWindow(x1 - 8 - ww, y, ww, wh));
      if (x1 - x0 > 76) body.push(litWindow(mid - ww / 2, y, ww, wh));
    }
  }
  body.push(`<ellipse cx="${mid}" cy="${eave - 12}" rx="14" ry="12" fill="url(#wg)"/><circle cx="${mid}" cy="${eave - 12}" r="7" fill="url(#win)" ${ol(2)}/><path d="M${mid - 7} ${eave - 12} h14 M${mid} ${eave - 19} v14" stroke="${INK}" stroke-width="1.4"/>`);
  // The roof: two thick beams with snow on top.
  const peakY = eave - (mid - 6) * 0.8;
  body.push(`<path d="M6 ${eave + 4} L${mid} ${peakY} L${w - 6} ${eave + 4}" fill="none" stroke="${INK}" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/>` +
    `<path d="M6 ${eave + 4} L${mid} ${peakY} L${w - 6} ${eave + 4}" fill="none" stroke="${o.roof}" stroke-width="8.5" stroke-linejoin="round" stroke-linecap="round"/>`);
  body.push(snowSlope(8, eave - 2, mid, peakY - 5, 6), snowSlope(mid, peakY - 5, w - 8, eave - 2, 6));
  // Snow piled against the wall.
  body.push(`<path d="M${x0 - 10} ${base + 2} Q${x0 + 6} ${base - 12} ${x0 + 26} ${base - 2} Q${mid} ${base - 8} ${x1 - 24} ${base - 2} Q${x1 - 6} ${base - 12} ${x1 + 10} ${base + 2}z" fill="#ffffff" stroke="#b9cdf0" stroke-width="1.2"/>`);
  return svg(w, h, body.join(""));
}
const HOUSES: [string, string][] = [
  ["red cottage", house({ w: 120, h: 118, wall: ["#e26a5a", "#b9403c"], roof: "#6d3b2c", door: "#3f6b4d", floors: 1, seed: 3 })],
  ["blue cottage", house({ w: 120, h: 118, wall: ["#6fa3e6", "#3f6bb0"], roof: "#3b3260", door: "#b9403c", floors: 1, seed: 5 })],
  ["tall house", house({ w: 104, h: 156, wall: ["#f6cf6a", "#d99a2e"], roof: "#7a3b3b", door: "#4a5aa8", floors: 2, seed: 9 })],
  ["bakery", house({ w: 140, h: 124, wall: ["#f3e3c8", "#d9bd93"], roof: "#7b4a35", door: "#8a4a2f", floors: 1, shop: true, seed: 11 })],
];

// ---------------------------------------------------------------- the clock tower
const tower = svg(120, 196, defs(grad("st", ["#c9b8a6", "#96826f"]), grad("win", ["#fff3b8", "#ffc45a"]), glowDef("wg", "#ffd27a", 0.55), grad("rf", ["#4a5a9c", "#2f3a70"]), grad("door", ["#7a4a2f", INK])) +
  shadow(60, 188, 52, 6) +
  // The nave, then the tower with its spire.
  `<path d="M8 186 V132 L34 112 H50 V186z" fill="url(#st)" ${ol()}/>` + litWindow(18, 146, 14, 22, true) + snowSlope(6, 133, 34, 110, 6) +
  `<rect x="44" y="70" width="52" height="116" fill="url(#st)" ${ol()}/>` +
  `<path d="M40 72 L70 8 L100 72z" fill="url(#rf)" ${ol()}/>` + snowSlope(42, 70, 70, 10, 6) + snowSlope(70, 10, 98, 70, 6) +
  `<path d="M70 8 V-2 M65 2 H75" stroke="#ffd27a" stroke-width="2.5" stroke-linecap="round" transform="translate(0 4)"/>` +
  `<ellipse cx="70" cy="98" rx="26" ry="24" fill="url(#wg)"/><circle cx="70" cy="98" r="15" fill="#fffbe8" ${ol()}/>` +
  Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<circle cx="${(70 + 11.5 * Math.cos(a)).toFixed(1)}" cy="${(98 + 11.5 * Math.sin(a)).toFixed(1)}" r="0.9" fill="${INK}"/>`; }).join("") +
  `<path d="M70 98 V88 M70 98 L77 102" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>` +
  litWindow(62, 124, 16, 22, true) +
  `<path d="M58 186 V162 A12 12 0 0 1 82 162 V186z" fill="url(#door)" ${ol(2)}/><path d="M70 152 V186" stroke="${INK}" stroke-width="1.4"/>` +
  snowCap(42, 98, 72, 5, 4) +
  `<path d="M0 188 Q16 174 36 184 Q60 178 84 184 Q104 174 120 188z" fill="#ffffff" stroke="#b9cdf0" stroke-width="1.2"/>`);

// ---------------------------------------------------------------- pines and the town tree
function pine(o: { w: number; h: number; layers: number; lights?: number; star?: boolean; seed: number }) {
  const { w, h } = o, mid = w / 2, base = h - 10, top = o.star ? 20 : 8, r = rnd(o.seed);
  const body: string[] = [defs(grad("pg", ["#3fae6c", "#1d6b45"]), glowDef("lg", "#fff2a8", 0.8), glowDef("sg", "#ffe680", 0.8))];
  body.push(shadow(mid, base + 2, w * 0.36, 5), `<rect x="${mid - 5}" y="${base - 12}" width="10" height="14" fill="#7a4a2a" ${ol(2)}/>`);
  const span = base - 10 - top, bulbs: [number, number][] = [];
  for (let i = o.layers - 1; i >= 0; i--) {
    const y0 = top + span * i / o.layers * 0.82, y1 = top + span * (i + 1) / o.layers + 4, half = (w / 2 - 6) * (0.42 + 0.58 * (i + 1) / o.layers);
    body.push(`<path d="M${mid} ${y0} L${mid + half} ${y1} Q${mid} ${y1 + 9} ${mid - half} ${y1}z" fill="url(#pg)" ${ol()}/>`);
    // Snow on the branch tips and a soft highlight down the left.
    body.push(`<path d="M${mid - half + 3} ${y1 - 1} Q${mid - half * 0.55} ${y1 - 12} ${mid - half * 0.2} ${y1 - 3} Q${mid - half * 0.5} ${y1 + 5} ${mid - half + 3} ${y1 - 1}z M${mid + half - 3} ${y1 - 1} Q${mid + half * 0.6} ${y1 - 11} ${mid + half * 0.3} ${y1 - 2} Q${mid + half * 0.6} ${y1 + 5} ${mid + half - 3} ${y1 - 1}z" fill="#ffffff" stroke="#b9cdf0" stroke-width="1"/>`);
    for (let k = 0; k < (o.lights ? 2 + i : 0); k++) bulbs.push([mid + (r() * 2 - 1) * half * 0.7, y1 - 6 - r() * (y1 - y0) * 0.35]);
  }
  body.push(`<path d="M${mid - 2} ${top + 6} Q${mid - 10} ${top + 22} ${mid - 6} ${top + 34}" fill="none" stroke="#8fe0a8" stroke-width="3" stroke-linecap="round" opacity="0.5"/>`);
  if (o.lights) bulbs.forEach(([x, y], i) => {
    const c = ["#ff5d5d", "#ffd23f", "#5fd0ff", "#ff8ad8"][i % 4], on = (i + o.lights!) % 2 === 0;
    body.push((on ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="url(#lg)"/>` : "") + `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="${on ? c : "#6f7f92"}" stroke="${INK}" stroke-width="1.2"/>`);
  });
  if (o.star) { const pts = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? 5 : 12; return `${(mid + d * Math.cos(a)).toFixed(1)},${(top - 4 + d * Math.sin(a)).toFixed(1)}`; }).join(" ");
    body.push(`<circle cx="${mid}" cy="${top - 4}" r="20" fill="url(#sg)"/><polygon points="${pts}" fill="#ffd23f" ${ol(2)}/>`); }
  else body.push(snowCap(mid - 7, mid + 7, top + 8, 5, o.seed));
  return svg(w, h, body.join(""));
}
const PINES: [string, string][] = [
  ["small pine", pine({ w: 70, h: 92, layers: 3, seed: 2 })], ["tall pine", pine({ w: 88, h: 140, layers: 4, seed: 6 })],
  ["pine with lights", pine({ w: 88, h: 140, layers: 4, lights: 1, seed: 6 })]];
const TOWN_TREE: [string, string][] = [["lights 1", pine({ w: 150, h: 200, layers: 5, lights: 1, star: true, seed: 8 })], ["lights 2", pine({ w: 150, h: 200, layers: 5, lights: 2, star: true, seed: 8 })]];

// ---------------------------------------------------------------- lamp, snowman, animals, street furniture
const lamp = (lit: boolean) => svg(90, 130, defs(glowDef("lg", "#ffe08a", 0.75), grad("gl", lit ? ["#fff8cf", "#ffc94d"] : ["#aab6cc", "#7d8aa6"]), grad("iron", ["#4b5878", INK], true)) +
  (lit ? `<circle cx="45" cy="36" r="44" fill="url(#lg)"/>` : "") + shadow(45, 124, 14, 4) +
  `<rect x="42" y="50" width="6" height="72" fill="url(#iron)" ${ol(2)}/><rect x="37" y="116" width="16" height="8" rx="2" fill="url(#iron)" ${ol(2)}/>` +
  `<path d="M35 26 H55 L52 50 H38z" fill="url(#gl)" ${ol(2)}/><path d="M32 26 H58 L52 16 H38z" fill="url(#iron)" ${ol(2)}/><rect x="36" y="48" width="18" height="5" rx="2" fill="url(#iron)" ${ol(2)}/>` +
  `<path d="M45 26 V50" stroke="${INK}" stroke-width="1.4"/>` + snowCap(33, 57, 16, 5, 3) + `<path d="M45 16 V10" ${ol(2)}/>`);
const snowman = (wave: boolean) => svg(100, 124, defs(`<radialGradient id="sn" cx="0.38" cy="0.3"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9daf6"/></radialGradient>`, grad("hat", ["#3a3f6b", INK])) +
  shadow(50, 116, 34, 6) +
  `<circle cx="50" cy="86" r="30" fill="url(#sn)" ${ol()}/><circle cx="50" cy="46" r="21" fill="url(#sn)" ${ol()}/>` +
  `<path d="M30 58 Q50 70 70 58 L72 66 Q50 80 28 66z" fill="#e2483d" ${ol(2)}/><path d="M62 66 l5 20 l9 -3 l-5 -19z" fill="#e2483d" ${ol(2)}/><path d="M34 62 l2 6 M44 66 l1 6 M56 66 l-1 6" stroke="#ffb3a8" stroke-width="2"/>` +
  `<rect x="36" y="10" width="28" height="18" rx="2" fill="url(#hat)" ${ol(2)}/><rect x="29" y="25" width="42" height="6" rx="3" fill="url(#hat)" ${ol(2)}/><rect x="36" y="20" width="28" height="5" fill="#e2483d"/>` + snowCap(36, 64, 10, 4, 2) +
  `<circle cx="43" cy="42" r="2.6" fill="${INK}"/><circle cx="57" cy="42" r="2.6" fill="${INK}"/><path d="M50 47 l15 4 l-15 3z" fill="#ff8a1f" stroke="${INK}" stroke-width="1.4"/>` +
  `<path d="M42 55 q8 5 16 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>` + [78, 90, 102].map(y => `<circle cx="50" cy="${y}" r="2.8" fill="${INK}"/>`).join("") +
  `<path d="M24 78 L6 62 M12 67 l-6 -1" stroke="#7a4a2a" stroke-width="3.5" stroke-linecap="round"/>` +
  (wave ? `<path d="M76 76 L94 48 M90 54 l7 -2 M88 58 l8 2" stroke="#7a4a2a" stroke-width="3.5" stroke-linecap="round"/>` : `<path d="M76 80 L94 92 M89 89 l4 6" stroke="#7a4a2a" stroke-width="3.5" stroke-linecap="round"/>`));
const deer = (graze: boolean) => svg(124, 112, defs(grad("dr", ["#c98a55", "#8a5a34"])) + shadow(58, 104, 40, 5) +
  [38, 48, 70, 80].map((x, i) => `<path d="M${x} 70 L${x + (i % 2 ? 2 : -2)} 100" stroke="${INK}" stroke-width="8.5" stroke-linecap="round"/><path d="M${x} 70 L${x + (i % 2 ? 2 : -2)} 100" stroke="${i < 2 ? "#8a5a34" : "#a8703f"}" stroke-width="5" stroke-linecap="round"/>`).join("") +
  `<ellipse cx="58" cy="62" rx="32" ry="18" fill="url(#dr)" ${ol()}/><ellipse cx="54" cy="70" rx="20" ry="7" fill="#f0d9bd" opacity="0.8"/>` +
  `<path d="M26 56 q-8 -6 -6 -12 q8 2 10 8z" fill="#fff6e8" ${ol(2)}/>` + [44, 54, 64].map((x, i) => `<circle cx="${x}" cy="${52 + (i % 2) * 4}" r="2.4" fill="#f6e3c8"/>`).join("") +
  (graze
    ? `<path d="M80 56 Q98 64 102 84" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M80 56 Q98 64 102 84" fill="none" stroke="#b47a48" stroke-width="11.5" stroke-linecap="round"/>` +
      `<ellipse cx="106" cy="92" rx="12" ry="8" fill="url(#dr)" ${ol()} transform="rotate(35 106 92)"/><circle cx="113" cy="98" r="3" fill="${INK}"/><circle cx="102" cy="88" r="1.8" fill="${INK}"/>` +
      `<path d="M96 82 l-10 -6 M98 80 l-4 -12 M94 74 l-8 -2" stroke="#6b4a2c" stroke-width="3" stroke-linecap="round"/><path d="M96 86 l-8 2" stroke="#b47a48" stroke-width="5" stroke-linecap="round"/>`
    : `<path d="M80 56 Q92 40 94 26" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M80 56 Q92 40 94 26" fill="none" stroke="#b47a48" stroke-width="11.5" stroke-linecap="round"/>` +
      `<ellipse cx="100" cy="24" rx="13" ry="9" fill="url(#dr)" ${ol()} transform="rotate(12 100 24)"/><circle cx="112" cy="27" r="3" fill="${INK}"/><circle cx="101" cy="21" r="2" fill="${INK}"/>` +
      `<path d="M88 18 l-8 -6" stroke="#b47a48" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M94 14 L90 0 M92 6 l-8 -3 M98 13 L104 -1 M102 5 l8 -2" stroke="#6b4a2c" stroke-width="3" stroke-linecap="round" transform="translate(0 6)"/>`));
const robin = (flap: boolean) => svg(48, 44, defs(grad("rb", ["#8a6a4a", "#5e4630"])) +
  `<path d="M8 26 L0 20 L2 30z" fill="#5e4630" ${ol(1.5)}/><ellipse cx="22" cy="24" rx="15" ry="13" fill="url(#rb)" ${ol(2)}/>` +
  `<path d="M22 14 Q36 16 36 28 Q30 38 20 36 Q26 26 22 14z" fill="#f2622e"/>` +
  `<circle cx="31" cy="18" r="2.2" fill="${INK}"/><circle cx="31.8" cy="17.2" r="0.7" fill="#fff"/><path d="M36 20 l8 2 l-8 3z" fill="#f4b400" stroke="${INK}" stroke-width="1.2"/>` +
  (flap ? `<path d="M12 22 Q8 2 24 8 Q22 18 14 24z" fill="#6b5038" ${ol(2)}/>` : `<path d="M10 22 Q16 16 24 24 Q18 32 10 30z" fill="#6b5038" ${ol(2)}/>`) +
  `<path d="M18 37 v5 M26 37 v5" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`);
const bench = svg(100, 62, defs(grad("wd", ["#b9774a", "#8a5433"])) + shadow(50, 56, 40, 4) +
  `<path d="M14 30 V54 M86 30 V54 M22 44 V56 M78 44 V56" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>` +
  `<rect x="8" y="12" width="84" height="8" rx="3" fill="url(#wd)" ${ol(2)}/><rect x="8" y="24" width="84" height="8" rx="3" fill="url(#wd)" ${ol(2)}/>` +
  `<rect x="4" y="38" width="92" height="9" rx="3" fill="url(#wd)" ${ol(2)}/>` + snowCap(6, 94, 38, 6, 5) + snowCap(10, 90, 12, 4, 7));
const sign = svg(84, 100, defs(grad("wd", ["#c98a55", "#93603a"])) + shadow(42, 94, 14, 4) +
  `<rect x="38" y="14" width="8" height="80" fill="url(#wd)" ${ol(2)}/>` +
  `<path d="M10 22 H62 L74 32 L62 42 H10z" fill="url(#wd)" ${ol(2)}/><path d="M74 50 H22 L10 60 L22 70 H74z" fill="url(#wd)" ${ol(2)}/>` +
  `<text x="37" y="36" font-family="Sans Serif" font-size="9" font-weight="bold" text-anchor="middle" fill="#fff6e0">NORTH POLE</text>` +
  `<text x="46" y="64" font-family="Sans Serif" font-size="9" font-weight="bold" text-anchor="middle" fill="#fff6e0">VILLAGE</text>` + snowCap(8, 64, 22, 5, 9) + snowCap(36, 48, 14, 4, 1));
const smoke = svg(60, 50, [[18, 32, 13], [32, 24, 15], [44, 34, 11], [28, 36, 12]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#eef2fb" opacity="0.75"/>`).join("") +
  `<circle cx="28" cy="20" r="6" fill="#ffffff" opacity="0.8"/>`);
const flake = (big: boolean) => big
  ? svg(20, 20, `<g stroke="#ffffff" stroke-width="2" stroke-linecap="round">${[0, 60, 120].map(a => `<path d="M10 2 V18" transform="rotate(${a} 10 10)"/>`).join("")}</g><circle cx="10" cy="10" r="2" fill="#fff"/>`)
  : svg(10, 10, `<circle cx="5" cy="5" r="3.5" fill="#ffffff" opacity="0.9"/>`);

export function villageArt(P: Project) {
  const feet = (name: string, s: string) => { const [, w, h] = s.match(/width="(\d+)" height="(\d+)"/)!; return P.costume(name, s, +w / 2, +h - 8); };
  return {
    backdrops: [P.costume("village at night", night, 240, 180), P.costume("village at dusk", dusk, 240, 180)],
    houses: HOUSES.map(([n, s]) => feet(n, s)),
    tower: [feet("clock tower", tower)],
    pines: PINES.map(([n, s]) => feet(n, s)),
    townTree: TOWN_TREE.map(([n, s]) => feet(n, s)),
    lamp: [feet("lit", lamp(true)), feet("dark", lamp(false))],
    snowman: [feet("snowman", snowman(false)), feet("wave", snowman(true))],
    deer: [feet("stand", deer(false)), feet("graze", deer(true))],
    robin: [P.costume("sit", robin(false), 24, 40), P.costume("flap", robin(true), 24, 40)],
    bench: [feet("bench", bench)], sign: [feet("signpost", sign)],
    smoke: [P.costume("smoke", smoke, 30, 25)],
    flake: [P.costume("flake", flake(true), 10, 10), P.costume("dot", flake(false), 5, 5)],
  };
}
