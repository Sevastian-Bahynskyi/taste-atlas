// The picture pulled apart: six sets of slices leave the print, each finds its own place and grows into a whole drawing.
import { horse, print } from "./horse.js";
import { slice, SLICES, INK, TURF } from "./fence.js";
const $ = (s, el) => el.querySelector(s), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k;

export function stride(el) {
  const c = $(".plate", el), g = c.getContext("2d"), names = [...el.querySelectorAll(".six li")], say = $(".say", el);
  let one, six, poses, H;
  return {
    el,
    size(m) {
      H = c.parentElement.clientHeight;                  // in a low window the picture is taller than the screen
      const top = say.offsetTop + say.offsetHeight + (m.phone ? 14 : 24), room = H - top - 10, cols = m.phone ? 2 : 3, rows = 6 / cols;
      const side = m.phone ? 10 : parseFloat(getComputedStyle(say).left), cw = (m.W - side * 2) / cols, label = cw < 300 ? 50 : 40, ch = room / rows;
      const s = Math.min((cw * 0.97) / 368, (ch - label) / 226);
      six = Array.from({ length: 6 }, (_, k) => ({ x: side + cw * (k % cols + 0.5) + 6 * s, y: top + ch * Math.floor(k / cols) + ch - label, s }));
      names.forEach((n, k) => { n.style.left = six[k].x - 180 * s + "px"; n.style.top = six[k].y + 6 + "px"; n.style.width = 360 * s + "px"; });
      const S = Math.min((m.W * (m.phone ? 1.05 : 0.8)) / 372, (room * 0.92) / 226);
      one = { x: m.phone ? m.W - 180 * S : m.W * 0.51, y: top + room * 0.95, s: S };
      const r = m.day.runners[6]; poses = Array.from({ length: SLICES }, (_, k) => [horse(k / SLICES, r.build), r]);
    },
    draw(m) { c.width = Math.round(m.W * m.dpr); c.height = Math.round(H * m.dpr); },
    release() { c.width = 0; },
    frame(m, p) {
      const apart = clamp((p - 0.16) / 0.4), grow = ease(clamp((p - 0.52) / 0.2)), told = clamp((p - 0.7) / 0.06);
      g.setTransform(m.dpr, 0, 0, m.dpr, 0, 0); g.clearRect(0, 0, m.W, H);
      for (let k = 0; k < SLICES; k++) {
        const e = ease(clamp(apart * 1.5 - k * 0.1)), x = mix(one.x, six[k].x, e), y = mix(one.y, six[k].y, e), s = mix(one.s, six[k].s, e);
        g.save(); g.translate(x, y); g.scale(s, s);
        g.fillStyle = INK; g.globalAlpha = told; g.fillRect(-180, 0, 360, 2 / s); g.globalAlpha = 1;
        const pitch = m.pitch * 1.25 / one.s;            // the slices keep their place on the horse while it shrinks
        if (grow < 1) { g.translate(-200, -240); g.clip(slice(k, { w: 400, h: 252, x0: 200, y0: 240, pitch, wide: 1 + grow * 5 })); g.translate(200, 240); }
        print(g, poses[k][0], { ink: INK, ground: TURF, silk: poses[k][1].silk, number: 7, gap: 2.4 });
        g.restore();
      }
      names.forEach((n) => { n.style.opacity = told; });
    },
  };
}
