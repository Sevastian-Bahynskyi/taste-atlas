// The oldest moving picture: six drawings cut into slices, laid side by side, and a fence that hides most of them.
//
//   print   one still canvas per horse. Slice 0 shows the first sixth of the stride, slice 1 the second, and so on,
//           again and again across the picture. It is drawn once and never changes.
//   fence   white bars at the same spacing. A gap is a little wider than one slice: you see one moment, and the edge of the next.
//
// Nothing here is a film. If the bars do not move, nothing moves.
//
// Slices and bars lean by the same angle. The fence stands on the ground line of each horse, so a horse that
// is moved along the field meets the bars earlier or later and gallops faster or slower, as it would.

import { horse, print } from "./horse.js";

export const SLICES = 6, LEAN = Math.tan(6 * Math.PI / 180);
export const INK = "#0c1a12", TURF = "#35c45a", WHITE = "#fff";
const mod = (a, n) => ((a % n) + n) % n;

/** The path that lets one slice through, over a box of w × h whose slices are counted from (x0, y0). */
export function slice(k, { w, h, x0 = 0, y0 = 0, pitch, of = SLICES, lean = LEAN, wide = 1 }) {
  const p = new Path2D(), s = pitch / of, reach = h * lean + pitch;
  // Counted from right to left: a fence that passes to the left then plays the stride forwards.
  const first = Math.floor((-x0 - reach) / pitch) - 1, last = Math.ceil((w - x0 + reach) / pitch) + 1;
  for (let i = first; i <= last; i++) {
    const a = i * pitch - (k + 1) * s + x0, b = a + s * wide, top = y0 * lean, bottom = (y0 - h) * lean;
    p.moveTo(a + top, 0); p.lineTo(b + top, 0); p.lineTo(b + bottom, h); p.lineTo(a + bottom, h); p.closePath();
  }
  return p;
}

const BOX = { left: 192, right: 178, up: 236, down: 8 };       // centimetres of field around a horse

/** Prints one galloping horse into a canvas: six drawings, one sixth of each. */
export function printHorse(canvas, runner, { scale, pitch, dpr }) {
  const w = Math.ceil((BOX.left + BOX.right) * scale), h = Math.ceil((BOX.up + BOX.down) * scale);
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  canvas.style.width = w + "px"; canvas.style.height = h + "px";
  const g = canvas.getContext("2d"), x0 = BOX.left * scale, y0 = BOX.up * scale;
  for (let k = 0; k < SLICES; k++) {
    g.save(); g.scale(dpr, dpr);
    g.clip(slice(k, { w, h, x0, y0, pitch }));
    g.translate(x0, y0); g.scale(scale, scale);
    print(g, horse(k / SLICES + (runner.phase || 0), runner.build), { ink: INK, ground: TURF, silk: runner.silk, number: runner.number, gap: Math.max(2.2, 1.1 / scale) });
    g.restore();
  }
  return { x0, y0, w, h };
}

/** A stretch of fence with horses behind it. `el` holds .print and .bars. */
export class Rail {
  constructor(el) { this.el = el; this.print = el.querySelector(".print"); this.bars = el.querySelector(".bars"); this.fence = el.querySelector(".fence"); this.sprites = []; this.drawn = false; }

  /** runners: [{ runner, x, y, scale }] with x and y in pixels of the band, y on the ground line. */
  set(runners, { pitch, dpr }) {
    this.pitch = pitch; this.dpr = dpr; this.runners = runners; this.release();
  }
  draw() {
    if (this.drawn || !this.runners) return; this.drawn = true;
    this.sprites = this.runners.map((r) => {
      const c = document.createElement("canvas"), m = printHorse(c, r.runner, { scale: r.scale, pitch: this.pitch, dpr: this.dpr });
      this.print.append(c);
      return { ...r, c, m };
    });
  }
  /** Gives the memory back when the fence is far from the screen. */
  release() { for (const s of this.sprites) { s.c.width = 0; s.c.remove(); } this.sprites = []; this.drawn = false; this.last = null; }

  /** offset: how far the fence has passed. pan: how far every horse has moved, or a function of the horse. */
  place(offset, pan = 0) {
    const key = offset + "|" + (typeof pan === "function" ? this.key : pan);
    if (this.last === key) return; this.last = key;
    this.bars.style.transform = `translate3d(${mod(offset, this.pitch) - this.pitch}px,0,0) skewX(-6deg)`;
    for (const s of this.sprites) {
      const x = s.x + (typeof pan === "function" ? pan(s) : pan);
      s.c.style.transform = `translate3d(${x - s.m.x0}px,${s.y - s.m.y0}px,0)`;
    }
  }
}
