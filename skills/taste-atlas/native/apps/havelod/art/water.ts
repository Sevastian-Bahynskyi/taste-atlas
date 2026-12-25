// The geometry of pouring. A bed is wet in patches, about a hand wide, and the can wets every patch its rose passes over.
import type { Bed } from "../model";
import { circle, rng, round } from "./shapes";

export type Patch = { bed: string; x: number; y: number; r: number; d: string };

export function patches(beds: Bed[]): Patch[] {
  return beds.filter((b) => b.crop).flatMap((b, n) => {
    const cols = Math.round(b.w / 58), rows = Math.round(b.h / 52), w = b.w / cols, h = b.h / rows;
    const r = Math.hypot(w, h) * 0.64;
    return Array.from({ length: cols * rows }, (_, i) => {
      const roll = rng(n * 17 + i + 3), a = roll() * 6, k = 6 + Math.floor(roll() * 3);
      const drops = Array.from({ length: 4 }, () => { const q = roll() * 6.28, far = r * (1.08 + roll() * 0.16); return circle(Math.cos(q) * far, Math.sin(q) * far, 2 + roll() * 3); }).join("");
      return { bed: b.id, x: b.x + ((i % cols) + 0.5) * w, y: b.y + (Math.floor(i / cols) + 0.5) * h, r, d: round(0, 0, (t) => r * (0.95 + 0.07 * Math.cos(k * t + a)), 32) + drops };
    });
  });
}

/** Where the rose is, seen from the thumb: a hand's width ahead, turned towards the middle of the garden. */
export const REACH = 92;
export function lean(x: number, width: number) {
  "worklet";
  return -((Math.max(0, Math.min(1, x / width)) - 0.42) * 1.1);
}

/** Drops on their way from the rose to the soil at one moment. One path, so sixteen drops cost as much as one. */
export function rain(x: number, y: number, angle: number, time: number) {
  "worklet";
  let d = "";
  for (let i = 0; i < 18; i++) {
    const t = (time * 1.9 + i * 0.381) % 1;
    const a = angle - Math.PI / 2 + (((i * 7) % 18) / 17 - 0.5) * 1.5;
    const far = 12 + t * 46, long = 9 * (1 - t * 0.55), wide = 3 * (1 - t * 0.35);
    const c = Math.cos(a), s = Math.sin(a), px = x + c * far, py = y + s * far;
    d += `M${px - s * wide} ${py + c * wide}L${px + c * long} ${py + s * long}L${px + s * wide} ${py - c * wide}A${wide} ${wide} 0 0 1 ${px - s * wide} ${py + c * wide}Z`;
  }
  return d;
}
