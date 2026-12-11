// Hand-written (handmade.json), not generated. Original code; three.js MIT. Engine: _align.js.
// r11-align-glass-carousel · Glass Carousel (aligncanvas.com, look only). Spec: twelve tall 4:5 cards on a ring around
// the camera, each facing the centre and bent to the ring's own curve (concave); the camera stands just inside the
// ring (12 % of the radius from the middle) with a wide 58° lens, so the side cards swing in large and curved. The
// ring turns once in 30 s. Wide, strong glass rims (30 %) melt the side cards into rainbow-edged liquid.
import { run } from "../../runtime.js";
import { alignTile, TAU } from "./_align.js";

const N = 12, R = (N * 1.04 * 1.2) / TAU; // the ring keeps its radius; the cards are smaller than a slot, so gaps open up
export const tile = alignTile({
  id: "r11-align-glass-carousel", name: "Glass carousel: a ring of curved cards around you", kind: "drag",
  feel: "A ring of curved cards wrapped around the camera turns slowly; the side cards swing in close and melt into liquid-glass edges.",
  tech: "three.js · shared r11 align engine · ring of concave-bent cards, camera inside the ring, 58° lens · edge glass · flow motion",
  source: { label: "AlignCanvas, Glass Carousel template (look only)", url: "https://aligncanvas.com/" },
  preset: {
    label: "A ring of cards turning around you", fov: 58, cardH: 1.07, aspect: 0.8, segs: 48, minAsp: 1.15,
    glass: { l: 1, r: 1, w: 0.3, refr: 0.8, bulge: 0.45, disp: 0.95, soft: 0.35, haze: 0.5, hl: 0.25 },
    motion: { kind: "flow", speed: N / 30, dragScale: 0.8 },
    pitch: () => 1.0,
    camera: () => ({ eye: [0, 0, R * 0.12], target: [0, 0, -R] }),
    count: () => N,
    layout(i, E, L) {
      const a = ((i - E.u) / N) * TAU, c = Math.cos(a);
      L.x = R * Math.sin(a); L.z = -R * c; L.ry = -a; L.bend = -1 / R; L.o = c > -0.2 ? 1 : 0; L.img = i;
      return L;
    },
  },
});
export const mount = (el, opts = {}) => run(tile, el, { ...opts, css: [new URL("./_align.css", import.meta.url).href] });
