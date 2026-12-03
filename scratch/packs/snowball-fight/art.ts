// Artwork for the Snowball Fight starter pack: a winter park, three snow forts (a sprite, so they stand in front of
// the snowmen hiding behind them), snowmen (and a hit costume), the player (ready and throwing), snowballs (and a
// splat), and the snowmen's ice balls.
import type { Project } from "../../lib/sb3.ts";

const INK = "#24304a";
const svg = (w: number, h: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
export const FORT_X = [-160, 0, 160];

const pine = (x: number, y: number, s: number) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="40" width="8" height="12" fill="#5b4636"/>` +
  `<path d="M0 0 L24 44 H-24z" fill="#2f6f5e"/><path d="M0 0 L14 22 Q0 28 -14 22z" fill="#f4f8ff"/></g>`;
const backdrop = svg(480, 360,
  `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ec5ff"/><stop offset="1" stop-color="#dff0ff"/></linearGradient></defs>` +
  `<rect width="480" height="360" fill="url(#s)"/><circle cx="70" cy="56" r="22" fill="#fff8d0"/>` +
  `<path d="M0 150 Q90 110 200 140 T420 128 T480 136 V200 H0z" fill="#c9dcf2"/>` +
  [[30, 108, 1], [96, 118, 0.8], [300, 102, 1.1], [370, 114, 0.9], [440, 106, 1]].map(([x, y, s]) => pine(x, y, s)).join("") +
  `<rect y="170" width="480" height="190" fill="#f4f8ff"/><path d="M0 170 Q240 150 480 170" fill="#f4f8ff"/>` +
  Array.from({ length: 16 }, (_, i) => `<ellipse cx="${(i * 67) % 480}" cy="${220 + (i * 29) % 130}" rx="10" ry="3" fill="#dbe7f7"/>`).join(""));

// The forts: three snow walls with the gaps between them see-through.
const forts = svg(480, 98, FORT_X.map(fx => {
  const x = fx + 240;
  return `<path d="M${x - 58} 96 V20 Q${x - 58} 6 ${x - 44} 6 H${x + 44} Q${x + 58} 6 ${x + 58} 20 V96z" fill="#f7fbff" stroke="${INK}" stroke-width="2.5"/>` +
    // Brick lines, kept inside the wall (every other row shifted by half a brick).
    [24, 42, 60, 78].map((y, r) => Array.from({ length: 4 }, (_, i) => x - 54 + (i + (r % 2) * 0.5) * 28).filter(bx => bx + 22 <= x + 54)
      .map(bx => `<path d="M${bx} ${y} h22" stroke="#c6d6ec" stroke-width="2"/>`).join("")).join("") +
    `<path d="M${x - 50} 10 q10 -6 20 0 q10 -6 20 0 q10 -6 20 0 q10 -6 20 0" fill="none" stroke="#ffffff" stroke-width="5"/>`;
}).join(""));

const snowman = (hit: boolean) => svg(64, 84,
  `<circle cx="32" cy="58" r="22" fill="#fbfdff" stroke="${INK}" stroke-width="2.5"/><circle cx="32" cy="28" r="16" fill="#fbfdff" stroke="${INK}" stroke-width="2.5"/>` +
  `<g transform="${hit ? "rotate(-18 32 14)" : ""}"><rect x="20" y="0" width="24" height="14" rx="2" fill="#3a2e5c"/><rect x="15" y="12" width="34" height="5" rx="2" fill="#3a2e5c"/></g>` +
  (hit ? `<circle cx="30" cy="27" r="10" fill="#e8f1ff" stroke="#b7c9e6" stroke-width="2"/><path d="M22 20 l-5 -4 M38 20 l5 -4 M24 36 l-4 4 M37 35 l5 3" stroke="#b7c9e6" stroke-width="2"/>` +
    `<path d="M24 25 l4 3 m0 -3 l-4 3 M36 25 l4 3 m0 -3 l-4 3" stroke="${INK}" stroke-width="1.8"/>`
    : `<circle cx="26" cy="25" r="2.4" fill="${INK}"/><circle cx="38" cy="25" r="2.4" fill="${INK}"/><path d="M32 30 l10 3 l-10 2z" fill="#f77f00"/>` +
      `<path d="M25 37 q7 4 14 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`) +
  `<path d="M18 42 Q32 50 46 42 L47 47 Q32 55 17 47z" fill="#2a9d8f" stroke="${INK}" stroke-width="2"/>`);

// The player, seen from behind: a red coat, a green bobble hat; one arm up to throw.
const player = (throwing: boolean) => svg(64, 84,
  `<ellipse cx="32" cy="80" rx="20" ry="4" fill="#c9d6ea"/>` +
  `<rect x="20" y="62" width="10" height="16" rx="3" fill="#2d3a5c"/><rect x="34" y="62" width="10" height="16" rx="3" fill="#2d3a5c"/>` +
  `<path d="M16 36 Q32 28 48 36 L50 66 H14z" fill="#d62839" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` +
  `<circle cx="32" cy="24" r="13" fill="#7a4a2a" stroke="${INK}" stroke-width="2.5"/>` +
  `<path d="M19 22 Q32 4 45 22z" fill="#2a9d4f" stroke="${INK}" stroke-width="2.5"/><circle cx="32" cy="8" r="5" fill="#fff" stroke="${INK}" stroke-width="2"/>` +
  `<path d="M17 40 L8 58" stroke="#d62839" stroke-width="7" stroke-linecap="round"/>` +
  (throwing ? `<path d="M47 40 L56 14" stroke="#d62839" stroke-width="7" stroke-linecap="round"/><circle cx="57" cy="10" r="5" fill="#f4f8ff" stroke="${INK}" stroke-width="1.5"/>`
            : `<path d="M47 40 L56 58" stroke="#d62839" stroke-width="7" stroke-linecap="round"/>`));

const ball = svg(18, 18, `<circle cx="9" cy="9" r="7.5" fill="#fbfdff" stroke="${INK}" stroke-width="1.8"/><circle cx="7" cy="7" r="2" fill="#dfe9f7"/>`);
const splat = svg(40, 30, `<path d="M20 4 l4 7 l8 -3 l-3 8 l8 3 l-8 4 l3 7 l-8 -3 l-4 7 l-4 -7 l-8 3 l3 -7 l-8 -4 l8 -3 l-3 -8 l8 3z" fill="#fbfdff" stroke="#b7c9e6" stroke-width="1.5"/>`);
const iceball = svg(18, 18, `<circle cx="9" cy="9" r="7.5" fill="#bfe6ff" stroke="#2c6cb0" stroke-width="1.8"/><path d="M5 9 h8 M9 5 v8" stroke="#ffffff" stroke-width="1.5"/>`);

export function art(P: Project) {
  return {
    backdrop: P.costume("winter park", backdrop, 240, 180),
    forts: [P.costume("forts", forts, 240, 49)],
    snowman: [P.costume("snowman", snowman(false), 32, 42), P.costume("hit", snowman(true), 32, 42)],
    player: [P.costume("ready", player(false), 32, 42), P.costume("throw", player(true), 32, 42)],
    snowball: [P.costume("ball", ball, 9, 9), P.costume("splat", splat, 20, 15)],
    iceball: [P.costume("iceball", iceball, 9, 9)],
  };
}
