// Artwork for the Elf Workshop scene pack: a warm wooden workshop (two wall colours), elves in four poses and two
// outfits, a workbench, eight toys, gifts, a sack, a fireplace with flickering flames, a cuckoo clock, a sleeping cat,
// tools and sparkles. Sprites that stand on the floor have their centre at their feet.
import type { Project } from "../../lib/sb3.ts";
import { INK, svg, ol, grad, glowDef, defs, shadow, rnd, snowCap } from "../scene-kit.ts";

// ---------------------------------------------------------------- the workshop
function workshop(wall: [string, string], plank: string) {
  const r = rnd(5);
  const toys = [[70, "#e2483d"], [100, "#ffd23f"], [130, "#4aa3f0"], [330, "#7bdc65"], [362, "#ff8ad8"], [394, "#ffd23f"], [426, "#e2483d"]]
    .map(([x, c], i) => i % 3 === 0 ? `<rect x="${+x - 9}" y="${i < 3 ? 86 : 126}" width="18" height="18" rx="3" fill="${c}" stroke="${INK}" stroke-width="1.5"/>`
      : i % 3 === 1 ? `<circle cx="${x}" cy="${(i < 3 ? 95 : 135)}" r="9.5" fill="${c}" stroke="${INK}" stroke-width="1.5"/>`
      : `<path d="M${+x - 10} ${i < 3 ? 104 : 144} L${x} ${i < 3 ? 84 : 124} L${+x + 10} ${i < 3 ? 104 : 144}z" fill="${c}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`).join("");
  return svg(480, 360, defs(grad("wl", wall), grad("fl", ["#b9804c", "#8a5a33"]), grad("nt", ["#0c1440", "#35509c"]), glowDef("warm", "#ffcf7a", 0.55), glowDef("lg", "#fff2a8", 0.8)) +
    `<rect width="480" height="270" fill="url(#wl)"/>` +
    Array.from({ length: 13 }, (_, i) => `<path d="M${i * 40} 0 V270" stroke="${plank}" stroke-width="2" opacity="0.55"/>`).join("") +
    Array.from({ length: 30 }, () => `<path d="M${(r() * 480).toFixed(0)} ${(r() * 250).toFixed(0)} q6 3 12 0" fill="none" stroke="${plank}" stroke-width="1.5" opacity="0.5"/>`).join("") +
    `<ellipse cx="240" cy="150" rx="300" ry="170" fill="url(#warm)"/>` +
    // The arched window with a snowy night outside.
    `<path d="M176 190 V96 A64 64 0 0 1 304 96 V190z" fill="#7a4a2a" ${ol(3)}/><path d="M186 182 V98 A54 54 0 0 1 294 98 V182z" fill="url(#nt)"/>` +
    Array.from({ length: 16 }, () => `<circle cx="${(190 + r() * 100).toFixed(0)}" cy="${(52 + r() * 110).toFixed(0)}" r="${(1 + r() * 1.3).toFixed(1)}" fill="#fff" opacity="0.9"/>`).join("") +
    `<path d="M186 160 Q215 140 240 156 T294 150 V182 H186z" fill="#eef4ff"/><path d="M228 150 l8 -22 l8 22z M252 156 l6 -16 l6 16z" fill="#2d6f55"/>` +
    `<path d="M240 44 V182 M186 116 H294" stroke="#7a4a2a" stroke-width="6"/>` + snowCap(172, 308, 190, 7, 3) +
    // Shelves with toys, a garland with lights.
    [[40, 106], [300, 146]].map(([x, y]) => `<rect x="${x}" y="${y}" width="140" height="8" rx="2" fill="#8a5a33" ${ol(2)}/><path d="M${x + 12} ${y + 8} v10 M${x + 128} ${y + 8} v10" stroke="${INK}" stroke-width="3"/>`).join("") + toys +
    `<path d="M0 22 Q60 54 120 26 T240 26 T360 26 T480 22" fill="none" stroke="#2f8f4e" stroke-width="9" stroke-linecap="round"/>` +
    Array.from({ length: 12 }, (_, i) => { const x = 20 + i * 40, y = 36 + Math.sin(i * 1.6) * 6, c = ["#ff5d5d", "#ffd23f", "#5fd0ff", "#7bdc65"][i % 4];
      return `<circle cx="${x}" cy="${y}" r="11" fill="url(#lg)"/><circle cx="${x}" cy="${y}" r="5" fill="${c}" stroke="${INK}" stroke-width="1.2"/>`; }).join("") +
    // The floor and a rug.
    `<rect y="270" width="480" height="90" fill="url(#fl)"/><rect y="266" width="480" height="8" fill="#6b4226"/>` +
    Array.from({ length: 5 }, (_, i) => `<path d="M0 ${288 + i * 17} H480" stroke="#6b4226" stroke-width="1.5" opacity="0.6"/>`).join("") +
    Array.from({ length: 9 }, () => { const x = r() * 480, y = 274 + Math.floor(r() * 5) * 17; return `<path d="M${x.toFixed(0)} ${y} v17" stroke="#6b4226" stroke-width="1.5" opacity="0.6"/>`; }).join("") +
    `<ellipse cx="240" cy="322" rx="150" ry="24" fill="#b23a48" stroke="${INK}" stroke-width="2.5"/><ellipse cx="240" cy="322" rx="126" ry="17" fill="none" stroke="#ffd9a0" stroke-width="3" stroke-dasharray="8 6"/>`);
}

// ---------------------------------------------------------------- elves
export function elf(o: { pose: "stand" | "wave" | "hammer" | "cheer" | "sleep" | "shock"; tunic: [string, string]; hat: string; skin: string }) {
  const up = o.pose === "cheer" || o.pose === "shock";
  const armL = up ? [22, 50, 8, 22] : [22, 52, 12, 76];
  const armR = o.pose === "stand" || o.pose === "sleep" ? [68, 52, 78, 76] : o.pose === "wave" ? [68, 50, 86, 26] : o.pose === "hammer" ? [68, 50, 84, 30] : [68, 50, 82, 22];
  const arm = ([x0, y0, x1, y1]: number[]) => `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M${x0} ${y0} L${x1} ${y1}" stroke="${o.tunic[1]}" stroke-width="7.5" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="5" fill="${o.skin}" ${ol(1.8)}/>`;
  const happy = o.pose === "cheer" || o.pose === "wave";
  return svg(100, 132, defs(grad("tu", o.tunic), grad("ht", [o.hat, INK])) + shadow(45, 124, 26, 5) +
    // Legs in striped stockings and curly shoes.
    [36, 54].map(x => `<rect x="${x - 5}" y="88" width="10" height="28" fill="#ffffff" ${ol(2)}/><path d="M${x - 5} 95 h10 M${x - 5} 103 h10 M${x - 5} 111 h10" stroke="#e2483d" stroke-width="3"/>` +
      `<path d="M${x - 7} 116 H${x + 8} Q${x + 18} 116 ${x + 16} 108 Q${x + 22} 118 ${x + 12} 124 H${x - 7}z" fill="${o.hat}" ${ol(2)}/>`).join("") +
    (o.pose === "hammer" ? `<g transform="rotate(20 84 30)"><rect x="82" y="4" width="5" height="30" rx="2" fill="#b9774a" ${ol(1.8)}/><rect x="74" y="0" width="21" height="11" rx="2" fill="#9aa6bd" ${ol(1.8)}/></g>` : "") +
    arm(armL) +
    `<path d="M24 46 Q45 38 66 46 L72 92 Q45 100 18 92z" fill="url(#tu)" ${ol()}/>` +
    `<path d="M18 88 l8 8 l8 -7 l8 8 l8 -8 l8 7 l8 -7 l6 4" fill="none" stroke="${INK}" stroke-width="2"/><rect x="20" y="68" width="50" height="7" fill="${INK}"/><rect x="39" y="66" width="12" height="11" rx="2" fill="#ffd23f" ${ol(1.8)}/>` +
    `<path d="M32 46 l13 10 l13 -10" fill="#ffffff" ${ol(2)}/>` + arm(armR) +
    // Head, ears, face, hat with a bell.
    `<path d="M24 28 L10 20 L24 36z M66 28 L80 20 L66 36z" fill="${o.skin}" ${ol(2)}/><circle cx="45" cy="30" r="20" fill="${o.skin}" ${ol()}/>` +
    (o.pose === "sleep" ? `<path d="M34 30 q4 3 8 0 M48 30 q4 3 8 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`
      : o.pose === "shock" ? `<circle cx="38" cy="29" r="4.4" fill="#fff" ${ol(1.6)}/><circle cx="52" cy="29" r="4.4" fill="#fff" ${ol(1.6)}/><circle cx="38" cy="29" r="1.8" fill="${INK}"/><circle cx="52" cy="29" r="1.8" fill="${INK}"/>`
      : `<circle cx="38" cy="30" r="2.6" fill="${INK}"/><circle cx="52" cy="30" r="2.6" fill="${INK}"/>`) +
    `<circle cx="33" cy="36" r="3.5" fill="#ff9a8a" opacity="0.6"/><circle cx="57" cy="36" r="3.5" fill="#ff9a8a" opacity="0.6"/>` +
    (o.pose === "shock" ? `<ellipse cx="45" cy="41" rx="4" ry="5" fill="#7a2a2a" ${ol(1.8)}/>`
      : o.pose === "sleep" ? `<ellipse cx="45" cy="40" rx="2.6" ry="2" fill="#7a2a2a"/><text x="70" y="12" font-family="Sans Serif" font-size="12" font-weight="bold" fill="#ffffff">z</text><text x="80" y="4" font-family="Sans Serif" font-size="9" font-weight="bold" fill="#ffffff" opacity="0.8">z</text>`
      : happy ? `<path d="M38 38 Q45 47 52 38z" fill="#7a2a2a" ${ol(1.8)}/>` : `<path d="M39 39 q6 4 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`) +
    `<path d="M24 22 Q30 2 52 4 Q76 2 88 22 Q72 14 62 20 Q46 12 24 22z" fill="url(#ht)" ${ol()}/><rect x="22" y="17" width="46" height="8" rx="4" fill="#ffffff" ${ol(2)}/><circle cx="88" cy="24" r="5" fill="#ffd23f" ${ol(2)}/>`);
}
const POSES = ["stand", "wave", "hammer", "cheer"] as const;

// ---------------------------------------------------------------- furniture
const bench = svg(200, 104, defs(grad("wd", ["#c98a55", "#8f5d38"]), grad("tp", ["#e0a86e", "#b9774a"])) + shadow(100, 98, 90, 6) +
  `<rect x="16" y="34" width="14" height="62" fill="url(#wd)" ${ol()}/><rect x="170" y="34" width="14" height="62" fill="url(#wd)" ${ol()}/><rect x="30" y="64" width="140" height="8" fill="url(#wd)" ${ol(2)}/>` +
  `<rect x="4" y="20" width="192" height="16" rx="3" fill="url(#tp)" ${ol()}/><path d="M20 26 h40 M90 30 h50 M150 25 h30" stroke="#8f5d38" stroke-width="1.5" opacity="0.6"/>` +
  // A vice, wood shavings, a pot of paint.
  `<rect x="150" y="6" width="26" height="14" rx="2" fill="#7d8aa6" ${ol(2)}/><path d="M176 13 h12 M188 8 v10" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` +
  `<path d="M40 20 q4 -8 10 -2 q4 -6 8 2" fill="none" stroke="#f1d2a8" stroke-width="3" stroke-linecap="round"/>` +
  `<rect x="96" y="4" width="18" height="16" rx="2" fill="#e2483d" ${ol(2)}/><rect x="94" y="2" width="22" height="5" rx="2" fill="#ffd9d4" ${ol(1.6)}/>`);
const fireplace = (frame: number) => {
  const r = rnd(20 + frame), flame = (x: number, h: number, c: string) => `<path d="M${x - 12} 128 Q${x - 16 + r() * 6} ${128 - h * 0.6} ${x + (r() - 0.5) * 8} ${128 - h} Q${x + 14 + r() * 4} ${128 - h * 0.5} ${x + 12} 128z" fill="${c}"/>`;
  return svg(190, 160, defs(grad("bk", ["#b5503f", "#8a362b"]), glowDef("fg", "#ffb24a", 0.7), grad("mt", ["#c98a55", "#8f5d38"])) +
    `<ellipse cx="95" cy="110" rx="95" ry="62" fill="url(#fg)"/>` + shadow(95, 154, 84, 6) +
    `<rect x="14" y="30" width="162" height="124" rx="4" fill="url(#bk)" ${ol()}/>` +
    Array.from({ length: 7 }, (_, row) => `<path d="M14 ${46 + row * 16} H176" stroke="#6e2a22" stroke-width="1.5"/>` +
      Array.from({ length: 5 }, (_, c) => `<path d="M${30 + c * 34 + (row % 2) * 17} ${30 + row * 16} v16" stroke="#6e2a22" stroke-width="1.5"/>`).join("")).join("") +
    `<path d="M48 154 V92 A47 44 0 0 1 142 92 V154z" fill="#2a1a1a" ${ol()}/>` +
    flame(78, 44, "#ff7a1f") + flame(110, 52, "#ff7a1f") + flame(94, 60, "#ff9f1c") + flame(86, 36, "#ffd23f") + flame(104, 40, "#ffd23f") + flame(95, 24, "#fff3b0") +
    `<path d="M62 150 L128 138 M68 138 L130 150" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M62 150 L128 138 M68 138 L130 150" stroke="#7a4a2a" stroke-width="6" stroke-linecap="round"/>` +
    `<rect x="4" y="20" width="182" height="14" rx="3" fill="url(#mt)" ${ol()}/>` +
    // Two stockings on the mantel.
    [[36, "#e2483d"], [150, "#2f8f4e"]].map(([x, c]) => `<path d="M${+x - 6} 34 h12 v20 q0 8 -8 9 l-8 1 q-5 0 -5 -5 q0 -4 6 -5 l3 -1z" fill="${c}" ${ol(2)}/><rect x="${+x - 8}" y="32" width="16" height="7" rx="2" fill="#ffffff" ${ol(1.8)}/>`).join(""));
};
const clock = (out: boolean) => svg(84, 124, defs(grad("cw", ["#a8703f", "#6f4526"]), grad("rf", ["#d9534f", "#a8322f"])) +
  `<path d="M30 96 v18 M54 96 v24" stroke="${INK}" stroke-width="2"/><path d="M26 112 l4 -6 l4 6 l-4 8z M50 118 l4 -6 l4 6 l-4 8z" fill="#8f5d38" ${ol(1.6)}/>` +
  `<path d="M14 40 H70 V96 H14z" fill="url(#cw)" ${ol()}/><path d="M6 44 L42 8 L78 44z" fill="url(#rf)" ${ol()}/>` +
  `<circle cx="42" cy="70" r="18" fill="#fffbe8" ${ol()}/><path d="M42 70 V58 M42 70 L50 74" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>` +
  [0, 1, 2, 3].map(i => { const a = i * Math.PI / 2; return `<circle cx="${42 + 14 * Math.cos(a)}" cy="${70 + 14 * Math.sin(a)}" r="1.4" fill="${INK}"/>`; }).join("") +
  (out ? `<rect x="34" y="26" width="16" height="16" rx="2" fill="#2a1a1a" ${ol(2)}/><ellipse cx="50" cy="32" rx="9" ry="7" fill="#5fb0f0" ${ol(2)}/><path d="M58 31 l8 2 l-8 3z" fill="#ffd23f" stroke="${INK}" stroke-width="1.2"/><circle cx="53" cy="30" r="1.6" fill="${INK}"/>`
       : `<rect x="34" y="26" width="16" height="16" rx="2" fill="#8f5d38" ${ol(2)}/><path d="M42 26 v16" stroke="${INK}" stroke-width="1.4"/>`));
const cat = (breath: boolean) => svg(96, 60, defs(grad("ct", ["#f0a35a", "#c9742e"])) + shadow(48, 54, 38, 4) +
  `<path d="M70 44 Q94 44 88 26 Q84 34 74 34z" fill="url(#ct)" ${ol(2)}/>` +
  `<ellipse cx="46" cy="${breath ? 36 : 38}" rx="34" ry="${breath ? 19 : 17}" fill="url(#ct)" ${ol()}/>` +
  `<path d="M36 28 q10 -6 20 0 M30 38 q16 -8 32 0" fill="none" stroke="#a85a1f" stroke-width="2.5" stroke-linecap="round"/>` +
  `<circle cx="22" cy="40" r="14" fill="url(#ct)" ${ol()}/><path d="M10 34 L8 20 L20 28z M26 27 L34 16 L36 31z" fill="url(#ct)" ${ol(2)}/>` +
  `<path d="M14 40 q3 3 6 0 M24 40 q3 3 6 0" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/><path d="M20 44 l2 2 l2 -2z" fill="#ff8aa0"/>` +
  (breath ? `<text x="52" y="14" font-family="Sans Serif" font-size="11" font-weight="bold" fill="#ffffff" opacity="0.9">z</text><text x="62" y="8" font-family="Sans Serif" font-size="8" font-weight="bold" fill="#ffffff" opacity="0.8">z</text>` : ""));
const sack = (full: boolean) => svg(110, 120, defs(grad("sk", ["#c48a4a", "#8f5d2e"])) + shadow(55, 114, 44, 6) +
  (full ? `<rect x="34" y="6" width="22" height="24" rx="3" fill="#4aa3f0" ${ol(2)}/><rect x="42" y="6" width="6" height="24" fill="#ffd23f"/><circle cx="68" cy="20" r="12" fill="#b07a46" ${ol(2)}/><circle cx="60" cy="10" r="5" fill="#b07a46" ${ol(2)}/><circle cx="76" cy="10" r="5" fill="#b07a46" ${ol(2)}/><circle cx="64" cy="18" r="1.6" fill="${INK}"/><circle cx="72" cy="18" r="1.6" fill="${INK}"/>` +
    `<path d="M22 34 Q55 18 88 34 Q104 70 96 108 Q55 120 14 108 Q6 70 22 34z" fill="url(#sk)" ${ol()}/><path d="M22 34 Q55 46 88 34" fill="none" stroke="${INK}" stroke-width="2.5"/>`
  : `<path d="M30 60 Q40 44 50 54 Q62 40 72 56 Q82 50 86 64 Q100 84 96 108 Q55 120 14 108 Q10 84 30 60z" fill="url(#sk)" ${ol()}/><path d="M34 62 Q50 72 84 64" fill="none" stroke="${INK}" stroke-width="2.5"/>`) +
  `<path d="M30 70 Q26 90 32 104 M60 74 Q64 92 58 110" fill="none" stroke="#6f4526" stroke-width="2.5" stroke-linecap="round" opacity="0.6"/>` +
  `<rect x="40" y="80" width="30" height="20" rx="3" fill="#e9d2a8" stroke="#8f5d2e" stroke-width="1.5"/><path d="M46 88 h18 M46 94 h12" stroke="#8f5d2e" stroke-width="2"/>`);

// ---------------------------------------------------------------- toys, gifts, tools, sparkles
const g2 = (id: string, a: string, b: string) => grad(id, [a, b]);
const TOYS: [string, string][] = [
  ["robot", defs(g2("a", "#9fb2d6", "#6f82a8")) + `<rect x="20" y="30" width="40" height="34" rx="6" fill="url(#a)" ${ol()}/><rect x="24" y="6" width="32" height="24" rx="6" fill="url(#a)" ${ol()}/><path d="M40 6 V-2" ${ol(2)} transform="translate(0 4)"/><circle cx="40" cy="3" r="3" fill="#e2483d" ${ol(1.5)}/>` +
    `<circle cx="33" cy="17" r="4" fill="#fff3b0" ${ol(1.8)}/><circle cx="47" cy="17" r="4" fill="#fff3b0" ${ol(1.8)}/><rect x="32" y="24" width="16" height="3" fill="${INK}"/><rect x="30" y="38" width="20" height="12" rx="2" fill="#5fd0ff" ${ol(1.8)}/><circle cx="35" cy="56" r="2" fill="#e2483d"/><circle cx="45" cy="56" r="2" fill="#ffd23f"/>` +
    `<path d="M20 38 h-10 v14 M60 38 h10 v14" fill="none" ${ol(4)}/><rect x="24" y="64" width="11" height="12" rx="2" fill="#6f82a8" ${ol(2)}/><rect x="45" y="64" width="11" height="12" rx="2" fill="#6f82a8" ${ol(2)}/>`],
  ["train", defs(g2("a", "#e2483d", "#a8322f"), g2("b", "#4aa3f0", "#2f6fb8")) + `<rect x="6" y="34" width="50" height="26" rx="4" fill="url(#a)" ${ol()}/><rect x="40" y="14" width="28" height="46" rx="4" fill="url(#b)" ${ol()}/><rect x="46" y="22" width="16" height="14" rx="2" fill="#fff3b0" ${ol(1.8)}/>` +
    `<rect x="14" y="16" width="12" height="18" fill="#3a3f6b" ${ol(2)}/><rect x="10" y="12" width="20" height="6" rx="2" fill="#3a3f6b" ${ol(2)}/><circle cx="20" cy="6" r="5" fill="#eef2fb" opacity="0.9"/><circle cx="30" cy="2" r="3.5" fill="#eef2fb" opacity="0.8"/>` +
    [18, 38, 58].map(x => `<circle cx="${x}" cy="62" r="9" fill="#ffd23f" ${ol()}/><circle cx="${x}" cy="62" r="3" fill="${INK}"/>`).join("") + `<path d="M4 50 h-4" ${ol(3)}/>`],
  ["teddy", defs(g2("a", "#c98a55", "#8f5d38")) + `<circle cx="22" cy="14" r="9" fill="url(#a)" ${ol()}/><circle cx="58" cy="14" r="9" fill="url(#a)" ${ol()}/><ellipse cx="40" cy="56" rx="22" ry="20" fill="url(#a)" ${ol()}/><circle cx="16" cy="48" r="8" fill="url(#a)" ${ol()}/><circle cx="64" cy="48" r="8" fill="url(#a)" ${ol()}/>` +
    `<circle cx="26" cy="72" r="9" fill="url(#a)" ${ol()}/><circle cx="54" cy="72" r="9" fill="url(#a)" ${ol()}/><circle cx="40" cy="28" r="20" fill="url(#a)" ${ol()}/><ellipse cx="40" cy="35" rx="9" ry="7" fill="#f0d9bd"/><circle cx="40" cy="32" r="3" fill="${INK}"/><circle cx="32" cy="24" r="2.4" fill="${INK}"/><circle cx="48" cy="24" r="2.4" fill="${INK}"/>` +
    `<ellipse cx="40" cy="58" rx="11" ry="10" fill="#f0d9bd"/><path d="M30 44 L40 49 L50 44 L40 54z" fill="#e2483d" ${ol(1.8)}/>`],
  ["rocket", defs(g2("a", "#ffffff", "#c9d6ef")) + `<path d="M40 2 Q60 22 56 58 H24 Q20 22 40 2z" fill="url(#a)" ${ol()}/><path d="M40 2 Q50 12 53 24 H27 Q30 12 40 2z" fill="#e2483d" ${ol()}/><circle cx="40" cy="38" r="8" fill="#5fd0ff" ${ol()}/>` +
    `<path d="M24 46 L10 66 L26 60z M56 46 L70 66 L54 60z" fill="#e2483d" ${ol()}/><path d="M30 58 h20 l-4 8 h-12z" fill="#6f82a8" ${ol(2)}/><path d="M34 66 Q40 82 46 66z" fill="#ff9f1c" ${ol(1.8)}/>`],
  ["duck", defs(g2("a", "#ffe066", "#f4b400")) + `<ellipse cx="38" cy="54" rx="28" ry="18" fill="url(#a)" ${ol()}/><path d="M12 50 L2 40 L18 42z" fill="url(#a)" ${ol(2)}/><circle cx="54" cy="28" r="16" fill="url(#a)" ${ol()}/><path d="M66 28 l14 2 l-13 6z" fill="#ff8a1f" ${ol(2)}/><circle cx="58" cy="24" r="2.8" fill="${INK}"/>` +
    `<path d="M26 52 q10 -8 22 0 q-10 10 -22 0z" fill="#f4b400" ${ol(2)}/><circle cx="24" cy="74" r="6" fill="#e2483d" ${ol(2)}/><circle cx="52" cy="74" r="6" fill="#e2483d" ${ol(2)}/>`],
  ["car", defs(g2("a", "#7bdc65", "#3f9f45")) + `<path d="M6 54 V40 Q8 34 18 32 L28 16 Q30 12 36 12 H54 Q60 12 62 18 L66 32 Q76 34 76 44 V54z" fill="url(#a)" ${ol()}/><path d="M32 18 H44 V32 H24z M48 18 H56 L60 32 H48z" fill="#d7f2ff" ${ol(1.8)}/>` +
    `<circle cx="22" cy="56" r="10" fill="#3a3f6b" ${ol()}/><circle cx="60" cy="56" r="10" fill="#3a3f6b" ${ol()}/><circle cx="22" cy="56" r="4" fill="#c9d6ef"/><circle cx="60" cy="56" r="4" fill="#c9d6ef"/><circle cx="72" cy="42" r="3" fill="#fff3b0" ${ol(1.5)}/>`],
  ["drum", defs(g2("a", "#e2483d", "#a8322f")) + `<path d="M10 26 V58 Q40 72 70 58 V26" fill="url(#a)" ${ol()}/><ellipse cx="40" cy="26" rx="30" ry="11" fill="#fff8e8" ${ol()}/><path d="M10 32 L22 62 L34 36 L46 66 L58 36 L70 60" fill="none" stroke="#ffd23f" stroke-width="3"/>` +
    `<path d="M20 2 L36 22 M60 2 L46 22" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/><path d="M20 2 L36 22 M60 2 L46 22" stroke="#c98a55" stroke-width="3.5" stroke-linecap="round"/>`],
  ["blocks", `<rect x="6" y="42" width="30" height="30" rx="4" fill="#4aa3f0" ${ol()}/><rect x="40" y="42" width="30" height="30" rx="4" fill="#ffd23f" ${ol()}/><rect x="23" y="10" width="30" height="30" rx="4" fill="#e2483d" ${ol()}/>` +
    `<text x="21" y="64" font-family="Sans Serif" font-size="20" font-weight="bold" text-anchor="middle" fill="#fff">A</text><text x="55" y="64" font-family="Sans Serif" font-size="20" font-weight="bold" text-anchor="middle" fill="#7a4a00">B</text><text x="38" y="32" font-family="Sans Serif" font-size="20" font-weight="bold" text-anchor="middle" fill="#fff">C</text>`],
];
export const gift = (box: [string, string], ribbon: string) => svg(72, 76, defs(grad("bx", box)) + shadow(36, 70, 28, 4) +
  `<rect x="10" y="30" width="52" height="38" rx="3" fill="url(#bx)" ${ol()}/><rect x="6" y="22" width="60" height="12" rx="3" fill="url(#bx)" ${ol()}/>` +
  `<rect x="31" y="22" width="10" height="46" fill="${ribbon}"/><rect x="10" y="44" width="52" height="7" fill="${ribbon}" opacity="0.9"/>` +
  `<path d="M36 22 C22 2 8 14 26 22 M36 22 C50 2 64 14 46 22" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M36 22 C22 2 8 14 26 22 M36 22 C50 2 64 14 46 22" fill="none" stroke="${ribbon}" stroke-width="5.5" stroke-linecap="round"/>` +
  `<circle cx="36" cy="22" r="5" fill="${ribbon}" ${ol(2)}/><path d="M16 36 v26" stroke="#ffffff" stroke-width="3" opacity="0.35" stroke-linecap="round"/>`);
export const GIFTS: [string, [string, string], string][] = [["red gift", ["#f0625a", "#b9403c"], "#ffd23f"], ["green gift", ["#4fbf6f", "#2a8a4a"], "#fff3d0"],
  ["blue gift", ["#5fa8f5", "#3068b8"], "#ffd9e6"], ["purple gift", ["#a47be8", "#6a45b0"], "#b9f0ff"]];
const hammer = svg(60, 60, `<g transform="rotate(-35 30 30)"><rect x="27" y="14" width="7" height="42" rx="3" fill="#b9774a" ${ol(2)}/><rect x="14" y="6" width="32" height="15" rx="3" fill="#9aa6bd" ${ol()}/><rect x="14" y="6" width="8" height="15" rx="2" fill="#7d8aa6"/></g>`);
const brush = svg(60, 60, `<g transform="rotate(40 30 30)"><rect x="27" y="22" width="7" height="34" rx="3" fill="#b9774a" ${ol(2)}/><rect x="25" y="16" width="11" height="9" fill="#9aa6bd" ${ol(2)}/><path d="M25 16 Q24 4 30.5 0 Q37 4 36 16z" fill="#e2483d" ${ol(2)}/></g>`);
const sparkle = (big: boolean) => { const R = big ? 16 : 10; return svg(40, 40, defs(glowDef("sg", "#fff2a8", 0.8)) + `<circle cx="20" cy="20" r="${R + 3}" fill="url(#sg)"/>` +
  `<path d="M20 ${20 - R} Q21.5 18.5 ${20 + R} 20 Q21.5 21.5 20 ${20 + R} Q18.5 21.5 ${20 - R} 20 Q18.5 18.5 20 ${20 - R}z" fill="#fff8d0" stroke="#ffd23f" stroke-width="1.2"/>`); };

export function workshopArt(P: Project) {
  const feet = (name: string, s: string) => { const [, w, h] = s.match(/width="(\d+)" height="(\d+)"/)!; return P.costume(name, s, +w / 2, +h - 8); };
  const elves = (tunic: [string, string], hat: string, skin: string) => POSES.map(pose => { const s = elf({ pose, tunic, hat, skin }); return P.costume(pose, s, 45, 124); });
  return {
    backdrops: [P.costume("workshop", workshop(["#d9a066", "#a86a3a"], "#8a5a33"), 240, 180), P.costume("green workshop", workshop(["#7fb08a", "#4a7a5a"], "#3f6a4d"), 240, 180)],
    elfGreen: elves(["#4fbf6f", "#2a8a4a"], "#d9403c", "#f6d1b1"), elfRed: elves(["#f0625a", "#b9403c"], "#2a8a4a", "#d9a87c"),
    bench: [feet("workbench", bench)],
    fireplace: [feet("fire 1", fireplace(1)), feet("fire 2", fireplace(2)), feet("fire 3", fireplace(3))],
    clock: [P.costume("clock", clock(false), 42, 60), P.costume("cuckoo", clock(true), 42, 60)],
    cat: [feet("asleep", cat(false)), feet("breathe", cat(true))],
    sack: [feet("empty sack", sack(false)), feet("full sack", sack(true))],
    toys: TOYS.map(([n, b]) => P.costume(n, svg(80, 84, b + ""), 40, 76)),
    gifts: GIFTS.map(([n, box, rib]) => feet(n, gift(box, rib))),
    tools: [P.costume("hammer", hammer, 30, 30), P.costume("paintbrush", brush, 30, 30)],
    sparkle: [P.costume("small", sparkle(false), 20, 20), P.costume("big", sparkle(true), 20, 20)],
  };
}
