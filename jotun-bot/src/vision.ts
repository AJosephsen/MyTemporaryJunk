// Reads the game canvas. `scan` runs inside the page, so it must be self-contained.

export interface Blob { x: number; y: number; n: number; left: number; width: number }
export interface Scene {
  hero: { x: number; y: number } | null;
  bars: Blob[]; // health bars (hero and monsters)
  gold: Blob[]; // gold bags on the ground
  flags: Blob[]; // red skull flags = lairs not yet cleared
}

export function scan(): Scene {
  const canvas = document.querySelector('canvas') as HTMLCanvasElement;
  const g = canvas.getContext('2d')!;
  const W = canvas.width, H = canvas.height;
  const sx = canvas.clientWidth / W, sy = canvas.clientHeight / H;
  const d = g.getImageData(0, 0, W, H).data;
  let hx = 0, hy = 0, hn = 0;
  const bars: number[][] = [], gold: number[][] = [], flags: number[][] = [];
  for (let y = 0; y < H; y += 2) {
    for (let x = 0; x < W; x += 2) {
      const i = (y * W + x) * 4, r = d[i], gg = d[i + 1], b = d[i + 2];
      if (r === 255 && gg === 51 && b === 221) { hx += x; hy += y; hn++; } // hero pink
      else if (r === 68 && gg === 221 && b === 68) bars.push([x, y]); // health bar green
      else if (r === 85 && gg === 17 && b === 17) flags.push([x, y]); // skull on a red flag
      else if ((r === 255 && gg === 255 && b === 153) || (r === 221 && gg === 153 && b === 51)) {
        if (!(x * sx > 850 && y * sy < 80)) gold.push([x, y]); // skip the gold counter
      }
    }
  }
  const cluster = (pts: number[][], rad: number): Blob[] => {
    const out: { x: number; y: number; n: number; minx: number; maxx: number }[] = [];
    for (const [x, y] of pts) {
      let o = out.find((o) => Math.abs(o.x / o.n - x) < rad && Math.abs(o.y / o.n - y) < rad);
      if (!o) { o = { x: 0, y: 0, n: 0, minx: x, maxx: x }; out.push(o); }
      o.x += x; o.y += y; o.n++; o.minx = Math.min(o.minx, x); o.maxx = Math.max(o.maxx, x);
    }
    return out.map((o) => ({ x: (o.x / o.n) * sx, y: (o.y / o.n) * sy, n: o.n, left: o.minx * sx, width: (o.maxx - o.minx) * sx }));
  };
  return {
    hero: hn > 20 ? { x: (hx / hn) * sx, y: (hy / hn) * sy } : null,
    bars: cluster(bars, 40),
    gold: cluster(gold, 20).filter((o) => o.n >= 4),
    flags: cluster(flags, 40).filter((o) => o.n >= 30),
  };
}
