// Hand-written (handmade.json), not generated. Original code; three.js MIT. Engine: _align.js.
// r11-align-melt-row · Melt Row (aligncanvas.com, look only). Spec: one row of 4:5 photos at half the frame height,
// gliding left at about half a card a second; the outer third on each side is deep, milky glass (full refraction,
// strong dispersion, heavy soften), so the row seems to melt into the rims. Drag or wheel throws it; it coasts
// back to its glide.
import { run } from "../../runtime.js";
import { alignTile, rel, edgeFade } from "./_align.js";

const GAP = 1.11;
export const tile = alignTile({
  id: "r11-align-melt-row", name: "Melt row: photos gliding into milky glass", kind: "drag",
  feel: "One row of photos glides sideways and melts into deep, milky glass at both sides of the frame, smearing into colour.",
  tech: "three.js · shared r11 align engine · edge-glass post pass at full refraction · flow motion with inertia",
  source: { label: "AlignCanvas, Melt Row template (look only)", url: "https://aligncanvas.com/" },
  preset: {
    label: "A row of photos melting into glass", fov: 30, cardH: 0.78, aspect: 0.8, pics: [1, 2, 3, 4, 5, 6, 7, 8, 9, 0],
    glass: { l: 1, r: 1, w: 0.34, refr: 1, bulge: 0.6, disp: 0.9, soft: 0.85, haze: 0.85, hl: 0.3 },
    motion: { kind: "flow", speed: 0.55 },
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
