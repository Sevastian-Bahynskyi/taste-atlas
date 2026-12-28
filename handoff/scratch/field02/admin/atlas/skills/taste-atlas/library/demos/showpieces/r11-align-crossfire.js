// Hand-written (handmade.json), not generated. Original code; three.js MIT. Engine: _align.js.
// r11-align-crossfire · Crossfire (aligncanvas.com, look only). Spec: four lanes of small 4:5 photos at ±24°, two
// crossing in an X through the middle and two parallel ones offset either side, each lane a little deeper than the
// last and curving gently away; neighbouring lanes stream in opposite directions (about 0.4 photo a second). The
// whole set tips back 10°. Drag sideways to push every lane at once.
import { run } from "../../runtime.js";
import { alignTile, rel, edgeFade, D2R } from "./_align.js";

const ANG = 24 * D2R, OFF = 0.95, GAPF = 1.1;
export const tile = alignTile({
  id: "r11-align-crossfire", name: "Crossfire: four lanes of photos crossing at different depths", kind: "drag",
  feel: "Four lanes of photos cross in an X at different depths and stream past each other in opposite directions.",
  tech: "three.js · shared r11 align engine · four rotated lanes with alternating direction, depth per lane and a slight curve · group pose",
  source: { label: "AlignCanvas, Crossfire template (look only)", url: "https://aligncanvas.com/" },
  preset: {
    label: "Four crossing lanes of photos", fov: 30, cardH: 0.42, aspect: 0.8, segs: 8, pose: { rx: 10 },
    motion: { kind: "flow", speed: 0.4 },
    pitch: (E) => E.w * GAPF,
    fill: (E) => ({ lane: 2 * Math.ceil((Math.hypot(E.vx, E.vy) * 1.3) / (E.w * GAPF)) + 4 }),
    count: (E) => 4 * E.lane,
    layout(i, E, L) {
      const lane = Math.floor(i / E.lane), j = i % E.lane, dir = lane % 2 ? -1 : 1, a = dir * ANG, off = lane < 2 ? 0 : lane % 2 ? OFF : -OFF;
      const r = rel(j, dir * E.u, E.lane), d = r * E.w * GAPF;
      L.x = d * Math.cos(a) - off * Math.sin(a); L.y = d * Math.sin(a) + off * Math.cos(a); L.z = -lane * 0.4 - 0.35 * d * d * 0.12;
      L.rz = a; L.ry = -0.35 * d * 0.25; L.o = edgeFade(r, E.lane); L.img = Math.round(dir * E.u + r) + lane * 3;
      return L;
    },
  },
});
export const mount = (el, opts = {}) => run(tile, el, { ...opts, css: [new URL("./_align.css", import.meta.url).href] });
