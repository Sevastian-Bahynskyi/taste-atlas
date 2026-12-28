// Hand-written (handmade.json), not generated. Original code; three.js MIT. Engine: _align.js.
// r11-align-side-push · Slide Push (aligncanvas.com, look only; asked for as "side push"). Spec: a row of 4:5 photos
// at half the frame height; every 1.6 s the row shoves one card on in 0.8 s, and while it moves each photo smears
// along the row (motion blur) and stretches a little wider. Narrow glass rims (18 % of the width) on both sides.
import { run } from "../../runtime.js";
import { alignTile, rel, edgeFade } from "./_align.js";

const GAP = 1.1;
export const tile = alignTile({
  id: "r11-align-side-push", name: "Side push: each photo shoves the last off with a motion blur", kind: "drag",
  feel: "A row of photos where each new one pushes the last off the frame with a quick, motion-blurred shove; the side rims are narrow glass.",
  tech: "three.js · shared r11 align engine · step motion (fast quint ease) · per-card motion blur and stretch from speed · edge glass",
  source: { label: "AlignCanvas, Slide Push template (look only)", url: "https://aligncanvas.com/" },
  preset: {
    label: "A row of photos pushed along one at a time", fov: 30, cardH: 0.96, aspect: 0.8, pics: [2, 3, 4, 5, 6, 7, 8, 9, 0, 1],
    glass: { l: 1, r: 1, w: 0.18, refr: 0.6, bulge: 0.5, disp: 0.8, soft: 0.35, haze: 0.45, hl: 0.3 },
    motion: { kind: "step", hold: 0.8, move: 0.8, ease: (t) => (t < 0.5 ? 16 * t ** 5 : 1 - Math.pow(-2 * t + 2, 5) / 2) },
    pitch: (E) => E.w * GAP,
    count: (E) => 2 * Math.ceil(E.vx / (E.w * GAP)) + 5,
    layout(i, E, L) {
      const r = rel(i, E.u, E.m), sp = Math.min(1, Math.abs(E.v) / 3.2);
      L.x = r * E.w * GAP; L.o = edgeFade(r, E.m); L.img = Math.round(E.u + r);
      L.mb = sp * 0.03; L.w = E.w * (1 + 0.14 * sp);
      return L;
    },
  },
});
export const mount = (el, opts = {}) => run(tile, el, { ...opts, css: [new URL("./_align.css", import.meta.url).href] });
