// Hand-written (handmade.json), not generated. Original code; three.js MIT. Engine: _align.js.
// r11-align-orb-marquee · Orb Marquee (aligncanvas.com, look only). Spec: a single row of round photos, each a fifth of
// the frame wide with 30 % gaps, gliding at three quarters of an orb a second. Only a thin strip at each side (10 %)
// is glass, but it stretches hard: an orb entering it is pulled into a long, rainbow-fringed lozenge.
import { run } from "../../runtime.js";
import { alignTile, rel, edgeFade } from "./_align.js";

const GAP = 1.3;
export const tile = alignTile({
  id: "r11-align-orb-marquee", name: "Orb marquee: round photos stretched by thin glass", kind: "drag",
  feel: "A row of round photos glides through the frame; at each side a thin strip of glass pulls every orb into a long, rainbow-edged smear.",
  tech: "three.js · shared r11 align engine · circular card mask · narrow high-stretch edge glass · flow motion",
  source: { label: "AlignCanvas, Orb Marquee template (look only)", url: "https://aligncanvas.com/" },
  preset: {
    label: "A row of round photos", fov: 30, cardH: 0.46, aspect: 1, radius: 0.5, pics: [1, 2, 3, 4, 5, 6, 7, 0, 8, 9],
    glass: { l: 1, r: 1, w: 0.11, refr: 0.9, bulge: 0.25, disp: 0.95, soft: 0.12, haze: 0.15, hl: 0.15 },
    motion: { kind: "flow", speed: 0.75 },
    pitch: (E) => E.w * GAP,
    count: (E) => 2 * Math.ceil(E.vx / (E.w * GAP)) + 5,
    layout(i, E, L) {
      const r = rel(i, E.u, E.m);
      L.x = r * E.w * GAP; L.o = edgeFade(r, E.m); L.img = Math.round(E.u + r);
      return L;
    },
  },
});
export const mount = (el, opts = {}) => run(tile, el, { ...opts, css: [new URL("./_align.css", import.meta.url).href] });
