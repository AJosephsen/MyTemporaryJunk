// Artwork for the Christmas Card starter pack: a snowy night, a Christmas tree with three costumes of lights, a star,
// a snowman that can wave, a greeting in two costumes, and a snowflake. (The presents come from Gift Factory.)
import type { Project } from "../../lib/sb3.ts";

const INK = "#2b2238";
const svg = (w: number, h: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

const stars = Array.from({ length: 40 }, (_, i) =>
  `<circle cx="${(i * 71 + 13) % 480}" cy="${(i * 37 + 11) % 170}" r="${0.7 + (i % 3) * 0.5}" fill="#fff" opacity="${0.4 + (i % 4) * 0.15}"/>`).join("");
const backdrop = svg(480, 360,
  `<defs><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1340"/><stop offset="1" stop-color="#3b3f8f"/></linearGradient></defs>` +
  `<rect width="480" height="360" fill="url(#n)"/>${stars}<circle cx="400" cy="60" r="26" fill="#fdf6d8"/><circle cx="410" cy="54" r="24" fill="#2a2f73" opacity="0.35"/>` +
  // Far hills with little houses, then the snowy ground.
  `<path d="M0 260 Q80 220 170 250 T340 240 T480 250 V360 H0z" fill="#c9d6f2"/>` +
  [[60, 236], [120, 246], [300, 232], [360, 238]].map(([x, y]) => `<rect x="${x}" y="${y}" width="18" height="14" fill="#6b4a3a"/><path d="M${x - 3} ${y} l12 -10 l12 10z" fill="#f4f7ff"/><rect x="${x + 6}" y="${y + 4}" width="5" height="5" fill="#ffd166"/>`).join("") +
  `<path d="M0 290 Q120 262 240 288 T480 284 V360 H0z" fill="#eef3ff"/>` +
  Array.from({ length: 12 }, (_, i) => `<circle cx="${(i * 43) % 480}" cy="${300 + (i * 17) % 50}" r="2" fill="#c9d6f2"/>`).join(""));

// The tree: three layers of branches, baubles, and lights that light up in turns (one costume per turn).
const LIGHTS: [number, number][] = [[60, 62], [84, 72], [48, 92], [74, 102], [100, 96], [38, 128], [66, 136], [94, 132], [118, 140], [56, 160], [86, 166]];
const tree = (turn: number) => svg(160, 210,
  `<rect x="68" y="176" width="24" height="30" fill="#7a4a2a" stroke="${INK}" stroke-width="2.5"/>` +
  `<path d="M80 18 L136 182 Q80 196 24 182z" fill="#1f7a3f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
  `<path d="M80 18 L120 104 Q80 116 40 104z" fill="#2a9150"/><path d="M80 18 L108 66 Q80 74 52 66z" fill="#35a85d"/>` +
  `<path d="M46 110 Q80 126 116 110 M34 150 Q80 168 126 150" fill="none" stroke="#f4d35e" stroke-width="3" opacity="0.8"/>` +
  [[64, 120, "#e63946"], [104, 162, "#4361ee"], [46, 168, "#f4d35e"], [92, 84, "#e63946"]].map(([x, y, c]) =>
    `<circle cx="${x}" cy="${y}" r="7" fill="${c}" stroke="${INK}" stroke-width="2"/><circle cx="${+x - 2}" cy="${+y - 2}" r="2" fill="#fff" opacity="0.7"/>`).join("") +
  LIGHTS.map(([x, y], i) => {
    const on = (i + turn) % 3 === 0, c = ["#ff6b6b", "#ffd166", "#6ee7f9"][(i + turn) % 3];
    return (on ? `<circle cx="${x}" cy="${y}" r="9" fill="${c}" opacity="0.35"/>` : "") + `<circle cx="${x}" cy="${y}" r="4" fill="${on ? c : "#5b6475"}" stroke="${INK}" stroke-width="1"/>`;
  }).join(""));

const starPath = (cx: number, cy: number, R: number, r: number) => "M" + Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r : R;
  return `${(cx + d * Math.cos(a)).toFixed(1)} ${(cy + d * Math.sin(a)).toFixed(1)}`;
}).join(" L") + "z";
const star = (sparkle: boolean) => svg(70, 70,
  (sparkle ? `<circle cx="35" cy="35" r="32" fill="#fff6c2" opacity="0.35"/>` +
    Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M${35 + 22 * Math.cos(a)} ${35 + 22 * Math.sin(a)} L${35 + 33 * Math.cos(a)} ${35 + 33 * Math.sin(a)}" stroke="#fff6c2" stroke-width="3" stroke-linecap="round"/>`; }).join("") : "") +
  `<path d="${starPath(35, 37, 22, 10)}" fill="#ffd23f" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="${starPath(35, 37, 11, 5)}" fill="#fff3b0"/>`);

// The snowman: two costumes, the right arm down or waving.
const snowman = (wave: boolean) => svg(110, 140,
  `<ellipse cx="50" cy="132" rx="38" ry="6" fill="#c9d6f2"/>` +
  `<circle cx="50" cy="104" r="32" fill="#fbfdff" stroke="${INK}" stroke-width="2.5"/><circle cx="50" cy="58" r="23" fill="#fbfdff" stroke="${INK}" stroke-width="2.5"/>` +
  `<path d="M28 72 Q50 84 72 72 L74 80 Q50 92 26 80z" fill="#e63946" stroke="${INK}" stroke-width="2"/><path d="M66 78 l6 20 l8 -2 l-6 -18z" fill="#e63946" stroke="${INK}" stroke-width="2"/>` +
  `<rect x="34" y="20" width="32" height="20" rx="2" fill="#22223b"/><rect x="28" y="36" width="44" height="6" rx="2" fill="#22223b"/><rect x="34" y="31" width="32" height="5" fill="#e63946"/>` +
  `<circle cx="43" cy="54" r="2.6" fill="${INK}"/><circle cx="57" cy="54" r="2.6" fill="${INK}"/><path d="M50 60 l14 4 l-14 2z" fill="#f77f00"/>` +
  `<path d="M42 68 q8 5 16 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>` +
  [96, 110, 124].map(y => `<circle cx="50" cy="${y}" r="3" fill="${INK}"/>`).join("") +
  `<path d="M22 96 L4 78 M10 84 l-6 -2" stroke="#7a4a2a" stroke-width="3.5" stroke-linecap="round"/>` +
  (wave ? `<path d="M78 92 L100 60 M96 66 l8 -2 M94 72 l9 2" stroke="#7a4a2a" stroke-width="3.5" stroke-linecap="round"/>`
        : `<path d="M78 96 L100 110 M95 107 l4 6" stroke="#7a4a2a" stroke-width="3.5" stroke-linecap="round"/>`));

// The greeting: big letters in Scratch's Curly font, with an outline.
const greeting = (text: string, fill: string) => svg(380, 74,
  [`fill="${INK}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"`, `fill="${fill}"`].map(a =>
    `<text x="190" y="54" font-family="Curly" font-size="50" text-anchor="middle" ${a}>${text}</text>`).join(""));

const snowflake = svg(16, 16, `<g stroke="#fff" stroke-width="1.8" stroke-linecap="round">` +
  [0, 60, 120].map(a => `<path d="M8 1 V15" transform="rotate(${a} 8 8)"/>`).join("") + `</g><circle cx="8" cy="8" r="2" fill="#fff"/>`);

export function art(P: Project) {
  return {
    backdrop: P.costume("snowy night", backdrop, 240, 180),
    tree: [0, 1, 2].map(k => P.costume(`lights${k + 1}`, tree(k), 80, 110)),
    star: [P.costume("star", star(false), 35, 37), P.costume("sparkle", star(true), 35, 37)],
    snowman: [P.costume("snowman", snowman(false), 50, 80), P.costume("wave", snowman(true), 50, 80)],
    greeting: [P.costume("merry christmas", greeting("Merry Christmas!", "#ffd23f"), 190, 37), P.costume("happy new year", greeting("Happy New Year!", "#9be7ff"), 190, 37)],
    snowflake: [P.costume("snowflake", snowflake, 8, 8)],
  };
}
