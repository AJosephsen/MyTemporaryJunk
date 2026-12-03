// Artwork for the basic starter packs (Magic Present, Dancing Penguin, Gingerbread Oven, Light the Tree, Snowflake
// Catcher, Dress the Snowman). Flat colours with a dark outline, like the Christmas icons.
import type { Project } from "../lib/sb3.ts";

const O = "#2b2238";
const svg = (w: number, h: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const ol = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const night = `<rect width="120" height="90" fill="#1e2a5a"/>` + Array.from({ length: 14 }, (_, i) => `<circle cx="${(i * 37) % 110 + 5}" cy="${(i * 23) % 70 + 5}" r="1.5" fill="#fff"/>`).join("") +
  `<path d="M0 74 Q30 62 60 72 T120 68 V90 H0z" fill="#e8eef8"/>`;

// ---------------------------------------------------------------- Magic Present: a living room, a present
const livingRoom = svg(480, 360,
  `<rect width="480" height="360" fill="#f3e1c7"/>` + Array.from({ length: 16 }, (_, i) => `<rect x="${i * 32}" width="14" height="270" fill="#ecd3ae"/>`).join("") +
  `<g transform="translate(40 50)"><rect x="-6" y="-6" width="132" height="102" rx="6" fill="#8a5a3b"/>${night}<path d="M60 0 V90 M0 45 H120" stroke="#8a5a3b" stroke-width="5"/></g>` +
  `<rect y="270" width="480" height="90" fill="#a8703f"/>` + Array.from({ length: 5 }, (_, i) => `<rect y="${272 + i * 18}" width="480" height="2" fill="#8a5a33"/>`).join("") +
  `<rect x="140" y="248" width="200" height="16" rx="4" fill="#7a4a2a" ${ol()}/><rect x="156" y="264" width="12" height="70" fill="#7a4a2a" ${ol()}/><rect x="312" y="264" width="12" height="70" fill="#7a4a2a" ${ol()}/>` +
  `<path d="M300 40 Q340 70 380 40 Q420 70 460 40" fill="none" stroke="#2a9150" stroke-width="8" stroke-linecap="round"/>` +
  [320, 360, 400, 440].map((x, i) => `<circle cx="${x}" cy="${60}" r="6" fill="${["#e63946", "#ffd23f", "#4cc9f0", "#7bdc65"][i]}" ${ol(1.5)}/>`).join(""));
const present = (open: boolean) => svg(140, 130,
  (open ? `<path d="M22 58 H118 L112 120 H28z" fill="#e63946" ${ol()}/><path d="M28 58 H112 L106 66 H34z" fill="#5a1a22"/>` +
    `<rect x="64" y="58" width="12" height="62" fill="#ffd23f"/>` +
    `<g transform="rotate(-28 30 40)"><rect x="4" y="30" width="108" height="22" rx="3" fill="#e63946" ${ol()}/><rect x="52" y="30" width="12" height="22" fill="#ffd23f"/></g>` +
    [[70, 46, 70, 26], [52, 50, 40, 34], [88, 50, 100, 34]].map(([a, b, c, d]) => `<path d="M${a} ${b} L${c} ${d}" stroke="#ffd23f" stroke-width="4" stroke-linecap="round"/>`).join("")
  : `<rect x="22" y="58" width="96" height="62" rx="3" fill="#e63946" ${ol()}/><rect x="16" y="40" width="108" height="22" rx="3" fill="#e63946" ${ol()}/>` +
    `<rect x="64" y="40" width="12" height="80" fill="#ffd23f"/><rect x="22" y="80" width="96" height="10" fill="#ffd23f"/>` +
    `<path d="M70 40 C52 12 32 26 54 40 M70 40 C88 12 108 26 86 40" fill="none" stroke="#ffd23f" stroke-width="7" stroke-linecap="round"/><circle cx="70" cy="40" r="6" fill="#ffd23f" ${ol(2)}/>`));

// ---------------------------------------------------------------- Dancing Penguin: four costumes
const penguin = (pose: "stand" | "left" | "right" | "flap") => {
  const lean = pose === "left" ? -10 : pose === "right" ? 10 : 0;
  const flipper = (side: -1 | 1, up: boolean) => `<path d="M${60 + side * 30} 70 Q${60 + side * (up ? 58 : 44)} ${up ? 40 : 96} ${60 + side * (up ? 50 : 36)} ${up ? 34 : 104}" fill="none" stroke="#22223b" stroke-width="12" stroke-linecap="round"/>`;
  const happy = pose === "flap";
  return svg(130, 150, `<ellipse cx="65" cy="144" rx="40" ry="5" fill="#000" opacity="0.15"/><g transform="rotate(${lean} 65 140)">` +
    flipper(-1, pose === "left" || pose === "flap") + flipper(1, pose === "right" || pose === "flap") +
    `<ellipse cx="65" cy="80" rx="34" ry="54" fill="#22223b" ${ol()}/><ellipse cx="65" cy="90" rx="22" ry="40" fill="#fbfdff"/>` +
    (happy ? `<path d="M52 54 q5 -5 10 0 M68 54 q5 -5 10 0" fill="none" stroke="#fbfdff" stroke-width="3" stroke-linecap="round"/>`
           : `<circle cx="56" cy="54" r="5" fill="#fbfdff"/><circle cx="74" cy="54" r="5" fill="#fbfdff"/><circle cx="57" cy="55" r="2.4" fill="${O}"/><circle cx="75" cy="55" r="2.4" fill="${O}"/>`) +
    `<path d="M58 64 L65 74 L72 64z" fill="#f77f00" ${ol(2)}/><path d="M50 132 h14 M66 132 h14" stroke="#f77f00" stroke-width="7" stroke-linecap="round"/>` +
    `<path d="M38 30 Q65 8 92 30" fill="none" stroke="#e63946" stroke-width="8"/><circle cx="92" cy="30" r="6" fill="#fbfdff" ${ol(2)}/></g>`);
};

// ---------------------------------------------------------------- Gingerbread Oven: a kitchen, an oven, a gingerbread
const kitchen = svg(480, 360,
  `<rect width="480" height="360" fill="#e7f1f4"/>` + Array.from({ length: 12 }, (_, r) => Array.from({ length: 16 }, (_, c) =>
    `<rect x="${c * 30 + 1}" y="${r * 22 + 1}" width="28" height="20" fill="${(r + c) % 2 ? "#d6e7ec" : "#e7f1f4"}"/>`).join("")).join("") +
  `<rect y="262" width="480" height="98" fill="#b5835a"/><rect y="256" width="480" height="10" fill="#8a5a3b"/>` +
  `<g transform="translate(330 40)"><rect width="110" height="80" rx="6" fill="#fff" ${ol()}/><path d="M55 0 V80" ${ol(2)}/><circle cx="48" cy="40" r="3" fill="${O}"/><circle cx="62" cy="40" r="3" fill="${O}"/></g>` +
  `<path d="M30 40 Q90 64 150 40" fill="none" stroke="#2a9150" stroke-width="7" stroke-linecap="round"/>`);
// The oven's centre is the middle of its window, so the gingerbread sits there at the same x, y.
const oven = (on: boolean) => svg(220, 200,
  `<rect x="10" y="10" width="200" height="186" rx="12" fill="#d64545" ${ol()}/><rect x="10" y="10" width="200" height="36" rx="12" fill="#b83232" ${ol()}/>` +
  [40, 80, 120, 160].map(x => `<circle cx="${x + 10}" cy="28" r="8" fill="#f4f4f4" ${ol(2)}/>`).join("") +
  `<rect x="40" y="60" width="140" height="100" rx="10" fill="${on ? "#ff9f1c" : "#3b3346"}" ${ol()}/>` +
  (on ? `<rect x="40" y="60" width="140" height="100" rx="10" fill="#ffd166" opacity="0.5"/>` : `<path d="M54 74 L76 74" stroke="#5a5266" stroke-width="5" stroke-linecap="round"/>`) +
  `<rect x="60" y="172" width="100" height="10" rx="5" fill="#f4f4f4" ${ol(2)}/>`);
const ginger = (state: "dough" | "golden" | "burnt") => {
  const fill = { dough: "#f1d6ac", golden: "#c1782f", burnt: "#3a2a22" }[state];
  return svg(80, 90, `<path d="M40 6 a12 12 0 0 1 12 12 a12 12 0 0 1 -4 9 h17 a6 6 0 0 1 0 13 h-11 v11 l11 16 a6 6 0 0 1 -10 8 l-15 -16 l-15 16 a6 6 0 0 1 -10 -8 l11 -16 v-11 h-11 a6 6 0 0 1 0 -13 h17 a12 12 0 0 1 -4 -9 a12 12 0 0 1 12 -12z" fill="${fill}" ${ol()}/>` +
    (state === "golden" ? `<circle cx="35" cy="16" r="2.2" fill="${O}"/><circle cx="45" cy="16" r="2.2" fill="${O}"/><path d="M34 22 q6 5 12 0" fill="none" stroke="#fbfdff" stroke-width="2.5"/><circle cx="40" cy="38" r="2.6" fill="#fbfdff"/><circle cx="40" cy="47" r="2.6" fill="#fbfdff"/><path d="M14 34 h5 M61 34 h5" stroke="#fbfdff" stroke-width="3"/>`
      : state === "burnt" ? `<path d="M30 4 q-4 -6 0 -10 M50 4 q-4 -6 0 -10" fill="none" stroke="#8a8a8a" stroke-width="3" stroke-linecap="round"/><path d="M33 14 l5 4 m0 -4 l-5 4 M43 14 l5 4 m0 -4 l-5 4" stroke="#f4f4f4" stroke-width="2"/>`
      : `<circle cx="35" cy="16" r="2" fill="#c9a77a"/><circle cx="45" cy="16" r="2" fill="#c9a77a"/>`));
};

// ---------------------------------------------------------------- Light the Tree: a tree without lights, baubles
const bigTree = svg(260, 260,
  `<rect x="112" y="224" width="36" height="34" fill="#7a4a2a" ${ol()}/>` +
  `<path d="M130 8 L250 228 Q130 246 10 228z" fill="#1f7a3f" ${ol(3.5)}/><path d="M130 8 L206 148 Q130 160 54 148z" fill="#2a9150"/><path d="M130 8 L170 82 Q130 90 90 82z" fill="#35a85d"/>` +
  `<path d="M70 120 Q130 140 190 120 M46 180 Q130 204 214 180" fill="none" stroke="#f4d35e" stroke-width="4" opacity="0.8"/>`);
const bauble = (c: string) => svg(32, 36, `<rect x="12" y="1" width="8" height="6" rx="1" fill="#f4b400" ${ol(1.5)}/><circle cx="16" cy="21" r="13" fill="${c}" ${ol(2.5)}/><path d="M9 17 q3 -6 9 -7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.7"/>`);

// ---------------------------------------------------------------- Snowflake Catcher: a mitten, snowflakes
const mitten = svg(70, 80, `<path d="M18 62 V22 Q18 6 34 6 Q50 6 50 22 V34 L60 28 Q68 26 66 38 L52 56 V62z" fill="#e63946" ${ol()}/>` +
  `<rect x="14" y="60" width="42" height="16" rx="4" fill="#fbfdff" ${ol()}/><path d="M24 24 h18 M24 36 h18 M24 48 h18" stroke="#ff9aa6" stroke-width="3"/>`);
const flake = (c: string) => svg(40, 40, `<g stroke="${c}" stroke-width="3.5" stroke-linecap="round">` +
  [0, 60, 120].map(a => `<path d="M20 3 V37" transform="rotate(${a} 20 20)"/>`).join("") + `</g><g stroke="${c}" stroke-width="2.5" stroke-linecap="round" fill="none">` +
  [0, 60, 120, 180, 240, 300].map(a => `<path d="M15 8 L20 12 L25 8" transform="rotate(${a} 20 20)"/>`).join("") + `</g><circle cx="20" cy="20" r="3.5" fill="${c}"/>`);

// ---------------------------------------------------------------- Dress the Snowman: the snowman, hats, scarves, noses
const snowBody = svg(170, 240, `<ellipse cx="85" cy="232" rx="66" ry="7" fill="#c9d6f2"/>` +
  `<circle cx="85" cy="172" r="60" fill="#fbfdff" ${ol()}/><circle cx="85" cy="76" r="42" fill="#fbfdff" ${ol()}/>` +
  `<circle cx="71" cy="66" r="4.5" fill="${O}"/><circle cx="99" cy="66" r="4.5" fill="${O}"/>` +
  [86, 94, 102, 110].map((x, i) => `<circle cx="${x - 13}" cy="${94 + [0, 2, 2, 0][i]}" r="2.5" fill="${O}"/>`).join("") +
  [150, 174, 198].map(y => `<circle cx="85" cy="${y}" r="5" fill="${O}"/>`).join("") +
  `<path d="M30 150 L2 118 M12 128 l-8 -2 M142 150 L168 118 M158 128 l8 -2" stroke="#7a4a2a" stroke-width="5" stroke-linecap="round"/>`);
// Hats: their centre is the middle of the brim. "no hat" is empty.
const hats: [string, string][] = [
  ["top hat", `<rect x="32" y="4" width="56" height="52" rx="3" fill="#22223b" ${ol()}/><rect x="14" y="52" width="92" height="10" rx="4" fill="#22223b" ${ol()}/><rect x="32" y="40" width="56" height="9" fill="#e63946"/>`],
  ["bobble hat", `<path d="M22 58 Q22 14 60 14 Q98 14 98 58z" fill="#4361ee" ${ol()}/><rect x="18" y="50" width="84" height="14" rx="5" fill="#9bb0ff" ${ol()}/><circle cx="60" cy="12" r="10" fill="#fbfdff" ${ol()}/><path d="M40 30 h40 M34 42 h52" stroke="#9bb0ff" stroke-width="4"/>`],
  ["crown", `<path d="M20 60 L16 18 L40 38 L60 8 L80 38 L104 18 L100 60z" fill="#ffd23f" ${ol()}/><circle cx="40" cy="50" r="5" fill="#e63946"/><circle cx="60" cy="50" r="5" fill="#4cc9f0"/><circle cx="80" cy="50" r="5" fill="#7bdc65"/>`],
  ["party hat", `<path d="M30 60 L60 2 L90 60z" fill="#f15bb5" ${ol()}/><path d="M42 36 l8 6 M54 20 l8 6 M66 44 l8 6" stroke="#fee440" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="4" r="6" fill="#fee440" ${ol(2)}/>`],
  ["no hat", ``],
];
// Scarves: their centre is the middle of the knot at the neck.
const scarf = (main: string, stripe: string) => svg(140, 90, `<path d="M14 20 Q70 40 126 20 L128 36 Q70 58 12 36z" fill="${main}" ${ol()}/>` +
  `<path d="M86 40 L96 86 H78 L72 42z" fill="${main}" ${ol()}/><path d="M28 28 l3 10 M48 34 l2 10 M70 36 v10 M92 34 l-2 10 M112 28 l-3 10 M80 58 h12 M82 72 h12" stroke="${stripe}" stroke-width="4"/>`);
const noses: [string, string][] = [
  ["carrot", `<path d="M4 18 L58 24 L4 30z" fill="#f77f00" ${ol(2.5)}/><path d="M16 21 l3 3 M28 22 l3 3" stroke="#c45a00" stroke-width="2"/>`],
  ["button", `<circle cx="14" cy="24" r="10" fill="#7a4a2a" ${ol(2.5)}/><circle cx="11" cy="21" r="1.8" fill="#fbfdff"/><circle cx="17" cy="21" r="1.8" fill="#fbfdff"/><circle cx="11" cy="27" r="1.8" fill="#fbfdff"/><circle cx="17" cy="27" r="1.8" fill="#fbfdff"/>`],
  ["cherry", `<circle cx="14" cy="26" r="11" fill="#d62839" ${ol(2.5)}/><path d="M14 15 Q16 4 26 2" fill="none" stroke="#2a9150" stroke-width="3"/><circle cx="10" cy="22" r="3" fill="#fff" opacity="0.7"/>`],
];

export function basicArt(P: Project) {
  return {
    livingRoom: P.costume("living room", livingRoom, 240, 180),
    present: [P.costume("closed", present(false), 70, 80), P.costume("open", present(true), 70, 80)],
    penguin: (["stand", "left", "right", "flap"] as const).map(p => P.costume(p, penguin(p), 65, 75)),
    kitchen: P.costume("kitchen", kitchen, 240, 180),
    oven: [P.costume("off", oven(false), 110, 110), P.costume("on", oven(true), 110, 110)],
    ginger: (["dough", "golden", "burnt"] as const).map(g => P.costume(g, ginger(g), 40, 45)),
    tree: [P.costume("tree", bigTree, 130, 130)],
    bauble: [P.costume("off", bauble("#9aa3b5"), 16, 21), P.costume("red", bauble("#e63946"), 16, 21), P.costume("gold", bauble("#ffd23f"), 16, 21), P.costume("blue", bauble("#4cc9f0"), 16, 21)],
    mitten: [P.costume("mitten", mitten, 35, 40)],
    flake: [P.costume("snowflake", flake("#ffffff"), 20, 20), P.costume("gold", flake("#ffd23f"), 20, 20)],
    snowBody: [P.costume("snowman", snowBody, 85, 120)],
    hats: hats.map(([n, b]) => P.costume(n, svg(120, 66, b), 60, 58)),
    scarves: [["red scarf", "#e63946", "#fbfdff"], ["green scarf", "#2a9150", "#ffd23f"], ["blue scarf", "#4361ee", "#9bb0ff"]].map(([n, m, s]) => P.costume(n, scarf(m, s), 70, 32)),
    noses: noses.map(([n, b]) => P.costume(n, svg(64, 48, b), 4, 24)),
  };
}
