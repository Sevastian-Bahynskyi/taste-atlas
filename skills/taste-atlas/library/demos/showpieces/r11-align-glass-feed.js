// Hand-written (handmade.json), not generated. Original code; three.js MIT. Engine: _align.js.
// r11-align-glass-feed · Glass Feed (aligncanvas.com, look only). Spec: one vertical column of 4:5 photos, each just
// under half the frame tall with an 8 % gap, rising at half a card a second like a phone feed; the top and bottom
// fifths of the frame are glass, so cards swell sideways and streak as they enter and leave.
import { run } from "../../runtime.js";
import { alignTile, rel, edgeFade } from "./_align.js";

const GAP = 1.06;
export const tile = alignTile({
  id: "r11-align-glass-feed", name: "Glass feed: a vertical feed melting into the top and bottom", kind: "scroll",
  feel: "A vertical feed of photos rises steadily and melts into liquid glass at the top and bottom of the frame.",
  tech: "three.js · shared r11 align engine · edge glass on the top and bottom rims · vertical flow, drag or wheel to scrub",
  source: { label: "AlignCanvas, Glass Feed template (look only)", url: "https://aligncanvas.com/" },
  preset: {
    label: "A vertical feed of photos", fov: 30, cardH: 0.8, aspect: 0.8, axis: "y", pics: [3, 4, 5, 6, 7, 8, 9, 0, 1, 2],
    glass: { t: 1, b: 1, w: 0.22, refr: 0.7, bulge: 0.3, disp: 0.85, soft: 0.35, haze: 0.45, hl: 0.3 },
    motion: { kind: "flow", speed: 0.5 },
    pitch: (E) => E.h * GAP,
    count: (E) => 2 * Math.ceil(E.vy / (E.h * GAP)) + 5,
    layout(i, E, L) {
      const r = rel(i, E.u, E.m);
      L.y = -r * E.h * GAP; L.o = edgeFade(r, E.m); L.img = Math.round(E.u + r);
      return L;
    },
  },
});
export const mount = (el, opts = {}) => run(tile, el, { ...opts, css: [new URL("./_align.css", import.meta.url).href] });
