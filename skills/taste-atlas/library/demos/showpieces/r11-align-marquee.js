// Hand-written (handmade.json), not generated. Original code; three.js MIT. Engine: _align.js.
// r11-align-marquee · Bent Marquee (aligncanvas.com, look only; asked for as "marquee"). Spec: two ribbons of wide 5:4
// photos, each wrapped round its own unseen cylinder (radius ~1.1 × the half-width of the frame), tilted ±16° so they
// cross in an X; they scroll round in opposite directions, every card curved to its cylinder, dimming and fading as it
// turns away at the sides. One turn in 22 s with a gentle surge. Drag sideways to spin both.
import { run } from "../../runtime.js";
import { alignTile, wrap, sstep, TAU, PI, D2R } from "./_align.js";

const B = 2, CROSS = 16 * D2R;
export const tile = alignTile({
  id: "r11-align-marquee", name: "Marquee: two curved ribbons of photos crossing", kind: "drag",
  feel: "Two ribbons of photos wrap around unseen cylinders, tilted so they cross in an X, and scroll past each other in opposite directions.",
  tech: "three.js · shared r11 align engine · cards on tilted cylinders (Rz·Ry chain), bent to the cylinder · side fade and shade · surge in the flow",
  source: { label: "AlignCanvas, Bent Marquee template (look only)", url: "https://aligncanvas.com/" },
  preset: {
    label: "Two crossing ribbons of photos", fov: 30, cardH: 0.4, aspect: 1.25, segs: 24, pics: [3, 4, 5, 6, 7, 8, 9, 0, 1, 2],
    motion: { kind: "flow", speed: 1 },
    pitch: (E) => E.w * 1.08,
    fill(E) { const R = Math.max(1.35, E.vx * 1.1), per = Math.max(8, Math.floor((TAU * R) / (E.w * 1.08))); return { R, per }; },
    count: (E) => B * E.per,
    layout(i, E, L) {
      const b = Math.floor(i / E.per), j = i % E.per, R = E.R, dir = b % 2 ? -1 : 1, tilt = (b % 2 ? -1 : 1) * CROSS;
      const ph = (E.u / E.per) * TAU, flow = dir * (ph + 0.05 * Math.sin(2 * ph));
      const th = wrap((j / E.per) * TAU + flow + b * 0.7 + PI, TAU) - PI, front = Math.cos(th);
      const y = (b - (B - 1) / 2) * 0.35 * E.h * 2.1, zc = -R - b * 0.12 + 0.06, px = R * Math.sin(th), pz = R * front;
      L.x = px * Math.cos(tilt); L.y = y + px * Math.sin(tilt); L.z = zc + pz; L.rz = tilt; L.ry = th; L.rot = "ZYX"; L.bend = 1 / R;
      L.o = (0.3 + 0.7 * sstep(0, 0.55, front)) * sstep(-0.05, 0.2, front); L.b = 1 - 0.3 * (1 - front); L.img = j + b * 3;
      return L;
    },
  },
});
export const mount = (el, opts = {}) => run(tile, el, { ...opts, css: [new URL("./_align.css", import.meta.url).href] });
