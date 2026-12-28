// Hand-written (handmade.json), not generated. Original code; three.js MIT. Engine: _align.js.
// r11-align-glass-gallery · Glass Gallery (aligncanvas.com, look only). Spec: one row of 4:5 photos, card height 43 %
// of the frame, gaps 6 % of a card; holds 1.1 s, then eases one card on in 0.9 s (cubic in-out). The left and right
// thirds of the frame are thick liquid glass: the row is pulled out across them in streaks, swells to full height at
// the rims and splits into a rainbow fringe. Drag, wheel or arrow keys step it; it springs to the nearest photo.
import { run } from "../../runtime.js";
import { alignTile, rel, edgeFade } from "./_align.js";

export const tile = alignTile({
  id: "r11-align-glass-gallery", name: "Glass gallery: a row bent by liquid-glass rims", kind: "drag",
  feel: "A clean row of photos steps along while the left and right rims of the frame bend them like thick liquid glass: streaks, swelling, a rainbow fringe.",
  tech: "three.js · shared r11 align engine · edge-glass post pass (streak, bulge, 7-tap dispersion, mip soften) · step motion with spring snap",
  source: { label: "AlignCanvas, Glass Gallery template (look only)", url: "https://aligncanvas.com/" },
  preset: {
    label: "A row of photos with liquid-glass rims", fov: 30, cardH: 0.86, aspect: 0.8,
    glass: { l: 1, r: 1, w: 0.34, refr: 0.9, bulge: 0.95, disp: 0.9, soft: 0.35, haze: 0.5, hl: 0.35 },
    motion: { kind: "step", hold: 1.1, move: 0.9 },
    pitch: (E) => E.w * 1.06,
    count: (E) => 2 * Math.ceil(E.vx / (E.w * 1.06)) + 5,
    layout(i, E, L) {
      const r = rel(i, E.u, E.m);
      L.x = r * E.w * 1.06; L.o = edgeFade(r, E.m); L.img = Math.round(E.u + r); L.mb = Math.min(0.012, Math.abs(E.v) * 0.0025);
      return L;
    },
  },
});
export const mount = (el, opts = {}) => run(tile, el, { ...opts, css: [new URL("./_align.css", import.meta.url).href] });
