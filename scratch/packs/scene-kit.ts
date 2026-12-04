// Shared drawing helpers for the scene packs (Winter Village, Elf Workshop, Sleigh Ride): a richer style than the flat
// icons, with gradients, glows, soft shadows and snow caps, and a dark blue outline that reads on any backdrop.
export const INK = "#1b2440";
export const svg = (w: number, h: number, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
export const ol = (w = 2.5, c = INK) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
/** A top-to-bottom gradient (or left-to-right with horizontal). Use as fill="url(#id)". */
export const grad = (id: string, stops: string[], horizontal = false) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="${horizontal ? 1 : 0}" y2="${horizontal ? 0 : 1}">` +
  stops.map((c, i) => `<stop offset="${(i / (stops.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join("") + `</linearGradient>`;
/** A soft round glow that fades to nothing. */
export const glowDef = (id: string, colour: string, strength = 0.7) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="${colour}" stop-opacity="${strength}"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></radialGradient>`;
export const defs = (...d: string[]) => `<defs>${d.join("")}</defs>`;
/** A soft shadow on the ground under a sprite. */
export const shadow = (cx: number, cy: number, rx: number, ry = 5) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#0b1640" opacity="0.18"/>`;
/** A deterministic random number generator (the same picture on every build). */
export function rnd(seed: number) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
/** Snow lying on a line from (x0, y) to (x1, y): a lumpy white cap with a blue underside. */
export function snowCap(x0: number, x1: number, y: number, thick = 7, seed = 1): string {
  const r = rnd(seed), n = Math.max(2, Math.round((x1 - x0) / 14));
  let top = `M${x0} ${y}`, drip = "";
  for (let i = 0; i < n; i++) {
    const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i + 1) / n;
    top += ` Q${(a + b) / 2} ${y - thick - r() * 3} ${b} ${y - (i === n - 1 ? 0 : r() * 2)}`;
  }
  for (let i = n; i > 0; i--) {
    const a = x0 + (x1 - x0) * i / n, b = x0 + (x1 - x0) * (i - 1) / n;
    drip += ` Q${(a + b) / 2} ${y + 3 + r() * 4} ${b} ${y + (i === 1 ? 0 : 1)}`;
  }
  return `<path d="${top}${drip}Z" fill="#ffffff" stroke="#b9cdf0" stroke-width="1.2" stroke-linejoin="round"/>`;
}
/** Snow lying along a sloping roof edge from (x0, y0) to (x1, y1). */
export const snowSlope = (x0: number, y0: number, x1: number, y1: number, thick = 7) => {
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), nx = dy / len, ny = -dx / len, n = Math.max(2, Math.round(len / 22));
  const up = (ny < 0 ? 1 : -1);
  let d = `M${x0} ${y0}`;
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n, mx = x0 + dx * (t0 + t1) / 2 + nx * up * thick * 0.6, my = y0 + dy * (t0 + t1) / 2 + ny * up * thick * 0.6;
    d += ` Q${mx.toFixed(1)} ${my.toFixed(1)} ${(x0 + dx * t1).toFixed(1)} ${(y0 + dy * t1).toFixed(1)}`;
  }
  return `<path d="${d}" fill="none" stroke="#b9cdf0" stroke-width="${thick + 2}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="#ffffff" stroke-width="${thick}" stroke-linecap="round" stroke-linejoin="round"/>`;
};
/** A warm lit window with a frame and a glow around it. Needs glowDef("wg", "#ffd27a") and grad("win", ...) in defs. */
export const litWindow = (x: number, y: number, w: number, h: number, arched = false) =>
  `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w * 1.3}" ry="${h * 1.2}" fill="url(#wg)"/>` +
  (arched ? `<path d="M${x} ${y + h} V${y + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} V${y + h}z" fill="url(#win)" ${ol(2)}/>`
          : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="url(#win)" ${ol(2)}/>`) +
  `<path d="M${x + w / 2} ${y + (arched ? 2 : 0)} V${y + h} M${x} ${y + h * 0.55} H${x + w}" stroke="${INK}" stroke-width="1.6"/>` +
  `<rect x="${x - 2}" y="${y + h - 1}" width="${w + 4}" height="4" rx="1.5" fill="#ffffff" stroke="#b9cdf0" stroke-width="1"/>`;
