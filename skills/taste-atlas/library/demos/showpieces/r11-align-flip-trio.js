// Hand-written (handmade.json), not generated. Original code; three.js MIT. Engine: _align.js.
// r11-align-flip-trio · Flip Trio (aligncanvas.com, look only). Spec: three photos in a row with wide gaps (a third of
// a card); a card's turn is tied to its slot, ry = −sign(r)·|r|·180°, so the side cards show their mirrored backs and
// each one flips round to face you as it steps into the middle. Side cards sit slightly back. Holds 1.4 s, steps in
// 1 s. Narrow wavy glass rims smear whatever reaches the frame edge.
import { run } from "../../runtime.js";
import { alignTile, rel, edgeFade, sgn, PI } from "./_align.js";

const GAP = 1.32;
export const tile = alignTile({
  id: "r11-align-flip-trio", name: "Flip trio: cards flip round as they take the middle", kind: "drag",
  feel: "Three cards step along; each one flips round to face you as it takes the middle, the side ones showing their mirrored backs, while the frame edges smear into glass.",
  tech: "three.js · shared r11 align engine · rotation tied to slot offset (180° per slot) · double-sided cards · step motion · edge glass",
  source: { label: "AlignCanvas, Flip Trio template (look only)", url: "https://aligncanvas.com/" },
  preset: {
    label: "Three cards that flip as they step", fov: 30, cardH: 0.78, aspect: 0.82, back: 0.9, segs: 2,
    glass: { l: 1, r: 1, w: 0.2, refr: 0.75, bulge: 0.5, disp: 0.9, soft: 0.2, haze: 0.35, hl: 0.3 },
    motion: { kind: "step", hold: 1.4, move: 1.0 },
    pitch: (E) => E.w * GAP,
    count: (E) => 2 * Math.ceil(E.vx / (E.w * GAP)) + 5,
    layout(i, E, L) {
      const r = rel(i, E.u, E.m), ar = Math.abs(r);
      L.x = r * E.w * GAP; L.z = -ar * 0.12; L.ry = -sgn(r) * ar * PI; L.o = edgeFade(r, E.m); L.img = Math.round(E.u + r);
      return L;
    },
  },
});
export const mount = (el, opts = {}) => run(tile, el, { ...opts, css: [new URL("./_align.css", import.meta.url).href] });
