// Mixes the sounds logged during a recorded run (browser.ts, opts.audio) into a 16-bit stereo WAV.
// Each sound: a mono sample played at game time t with playback rate, gain and stereo pan, like the game's Web Audio graph.
import { writeFileSync } from 'node:fs';

export type Sound = { t: number; id: number; rate: number; gain: number; pan: number; master: number };
const RATE = 44100;

/** Mix the sounds between game seconds start and end into a WAV file. */
export function mixAudio(sounds: Sound[], samples: number[][], start: number, end: number, out: string) {
  const n = Math.max(1, Math.ceil((end - start) * RATE)), L = new Float32Array(n), R = new Float32Array(n);
  for (const s of sounds) {
    const src = samples[s.id], at = Math.round((s.t - start) * RATE), len = Math.floor(src.length / s.rate);
    if (!src || at + len < 0 || at >= n) continue;
    // Stereo panner (equal power) on a mono source.
    const p = (Math.max(-1, Math.min(1, s.pan)) + 1) * Math.PI / 4, g = s.gain * s.master;
    const gl = Math.cos(p) * g, gr = Math.sin(p) * g;
    for (let k = Math.max(0, -at); k < len && at + k < n; k++) {
      const x = k * s.rate, i = Math.floor(x), f = x - i, v = src[i] * (1 - f) + (src[i + 1] ?? 0) * f;
      L[at + k] += v * gl; R[at + k] += v * gr;
    }
  }
  const buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(RATE, 24); buf.writeUInt32LE(RATE * 4, 28);
  buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
  const clip = (v: number) => Math.round(Math.max(-1, Math.min(1, v)) * 32767);
  for (let i = 0; i < n; i++) { buf.writeInt16LE(clip(L[i]), 44 + i * 4); buf.writeInt16LE(clip(R[i]), 46 + i * 4); }
  writeFileSync(out, buf);
  return out;
}
