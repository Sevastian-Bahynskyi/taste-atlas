// The geometry of pouring. A bed is wet in patches, about a hand wide, and the can wets every patch its water reaches.
import type { Bed } from "../model";
import { rng } from "./shapes";

/** `look` chooses one of the soaked patches, `turn` lays it at an angle, so that no two edges are the same. */
export type Patch = { bed: string; x: number; y: number; r: number; look: number; turn: number };

export function patches(beds: Bed[]): Patch[] {
  return beds.filter((b) => b.crop).flatMap((b, n) => {
    const cols = Math.round(b.w / 48), rows = Math.max(2, Math.round(b.h / 44)), w = b.w / cols, h = b.h / rows;
    return Array.from({ length: cols * rows }, (_, i) => {
      const roll = rng(n * 17 + i + 3);
      return { bed: b.id, x: b.x + ((i % cols) + 0.5 + (roll() - 0.5) * 0.3) * w, y: b.y + (Math.floor(i / cols) + 0.5 + (roll() - 0.5) * 0.3) * h, r: Math.hypot(w, h) * (0.86 + roll() * 0.2), look: Math.floor(roll() * 4), turn: roll() * 360 };
    });
  });
}

/** How far to the side of your thumb the water lands, and how far below. The can turns round at the edges of the garden. */
export const REACH = 95, FALL = 34;
/** 1 pours to the left, -1 to the right. It only changes near an edge, so the can does not flap about in the middle. */
export function facing(x: number, now: number, width: number) {
  "worklet";
  return x < 104 ? -1 : x > width - 50 ? 1 : now;
}

/** Drops on their way from the rose to the soil at one moment, and the rings where they land. One path, so forty cost as much as one. */
export function rain(x: number, y: number, side: number, time: number) {
  "worklet";
  let d = "";
  for (let i = 0; i < 34; i++) {
    const t = (time * 2.1 + i * 0.381966) % 1, lane = ((i * 13) % 34) / 33;
    const px = x - side * (2 + (4 + lane * 20) * t), py = y + (lane - 0.5) * 11 + (6 + 30 * t) * t + 2 * t;
    const long = 3.4 + 3 * t, sx = -side * (0.28 + lane * 0.4), wide = 0.75 + 0.25 * ((i * 7) % 3);
    d += `M${px - wide} ${py}L${px + sx * long} ${py + long}L${px + wide} ${py}A${wide} ${wide} 0 0 0 ${px - wide} ${py}Z`;
    if (i % 3 === 0) { const r = 1.5 + 5 * ((time * 2.6 + i * 0.7) % 1), cx = x - side * (6 + lane * 22), cy = y + 38 + (((i * 5) % 34) / 33 - 0.5) * 18; d += `M${cx - r} ${cy}a${r} ${r * 0.6} 0 1 0 ${r * 2} 0a${r} ${r * 0.6} 0 1 0 ${-r * 2} 0ZM${cx - r + 0.6} ${cy}a${r - 0.6} ${(r - 0.6) * 0.6} 0 1 1 ${(r - 0.6) * 2} 0a${r - 0.6} ${(r - 0.6) * 0.6} 0 1 1 ${-(r - 0.6) * 2} 0Z`; }
  }
  return d;
}
