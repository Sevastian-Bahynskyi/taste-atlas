// Hand-written (handmade.json), not generated. Original code; three.js MIT. Engine: _align.js.
// r11-align-tilt-grid · Tilt Grid (aligncanvas.com, look only). Spec: an endless wall of 4:5 photos laid back about
// 40° from the viewer, wide enough to overfill the frame, rows rolling away from you at about a third of a row a
// second; far rows dim and soften. All four rims are glass (18 %, the top a little weaker), so the wall bends into
// the frame edges on every side.
import { run } from "../../runtime.js";
import { alignTile, wrap, clamp } from "./_align.js";

const G = 1.12, TILT = 36;
export const tile = alignTile({
  id: "r11-align-tilt-grid", name: "Tilt grid: an endless tilted wall edged in glass", kind: "scroll",
  feel: "An endless wall of photos, tilted back like a table top, rolls away from you; all four edges of the frame bend it like glass.",
  tech: "three.js · shared r11 align engine · grid on a plane tilted 40° (group pose) wrapping by rows · far shade and blur · edge glass on four rims",
  source: { label: "AlignCanvas, Tilt Grid template (look only)", url: "https://aligncanvas.com/" },
  preset: {
    label: "A tilted wall of photos", fov: 34, cardH: 0.42, aspect: 0.8, axis: "y", pose: { rx: -TILT },
    glass: { l: 0.8, r: 0.8, t: 0.7, b: 1, w: 0.18, refr: 0.55, bulge: 0.2, disp: 0.85, soft: 0.3, haze: 0.4, hl: 0.25 },
    motion: { kind: "flow", speed: 0.32 },
    pitch: (E) => E.h * G * 0.7,
    fill: (E) => { const cols = 2 * Math.ceil((E.vx * 1.5) / (E.w * G)) + 1, rows = 2 * Math.ceil((E.vy * 2.4) / (E.h * G)) + 2; return { cols, rows }; },
    count: (E) => E.cols * E.rows,
    layout(i, E, L) {
      const c = i % E.cols, r = Math.floor(i / E.cols), ur = wrap(r + E.u, E.rows), y = (ur - (E.rows - 1) / 2) * E.h * G, f = clamp(0.5 + y / (E.vy * 3));
      L.x = (c - (E.cols - 1) / 2) * E.w * G; L.y = y; L.b = 1 - 0.22 * f; L.blur = 0.35 * f * f;
      L.o = clamp(ur * 1.2) * clamp((E.rows - ur) * 1.2 - 0.2); L.img = Math.floor(ur - E.u + 1000) * 7 + c * 3;
      return L;
    },
  },
});
export const mount = (el, opts = {}) => run(tile, el, { ...opts, css: [new URL("./_align.css", import.meta.url).href] });
