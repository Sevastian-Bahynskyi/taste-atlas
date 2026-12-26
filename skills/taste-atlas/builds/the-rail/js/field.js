// The two places where you simply stand at the fence: the opening, and the race itself.
import { Rail, LEAN, SLICES } from "./fence.js";
const REST = 5;                                       // the drawing you find when you come: all four feet in the air
const $ = (s, el) => el.querySelector(s), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (k) => k * k * (3 - 2 * k);

export function opening(el) {
  const rail = new Rail($(".rail", el));
  return {
    el,
    size(m) {
      const h = rail.el.clientHeight, scale = (h * 0.885) / 224, step = 366 * scale, y = h * 0.972, r = m.day.runners;
      // On a phone one horse is wider than the screen. Its head stays in, its tail may go.
      const x = m.phone ? m.W - 172 * scale : m.W * 0.5;
      const all = [{ runner: r[6], x, y, scale }, { runner: r[3], x: x - step, y, scale }, { runner: r[7], x: x + step, y, scale }];
      if (m.W / h > 3) all.push({ runner: r[0], x: x - 2 * step, y, scale }, { runner: r[1], x: x + 2 * step, y, scale });
      // Where the fence stands before anybody moves it: one whole slice of the middle horse in the middle of every gap.
      const s = m.pitch / SLICES, gap = parseFloat(getComputedStyle(rail.el).getPropertyValue("--open")) * m.pitch;
      m.rest = x - (REST + 0.5) * s - gap / 2 + (y - rail.fence.clientTop) * LEAN;
      rail.set(all.filter((s) => s.x + 170 * scale > 0 && s.x - 190 * scale < m.W), m);
    },
    draw(m) { rail.draw(); }, release() { rail.release(); },
    frame(m) { rail.place(m.fence()); },
  };
}

// Who runs where. Depth 0 is the far side of the course, 1 is right behind the fence.
// `at` counts from the leader back, in horse lengths; `gain` is what a horse wins or loses while you watch.
const PACK = [
  [0.00, 0.68, 0.25], [0.55, 0.04, -0.15], [0.78, 1.0, 0.2], [1.2, 0.36, 0.1], [1.72, 0.74, -0.2], [1.95, 0.0, 0.2],
  [2.35, 1.0, 0.1], [2.6, 0.4, -0.1], [3.2, 0.08, 0.15], [3.3, 0.78, 0], [4.0, 0.42, -0.2],
];

export function race(el) {
  const rail = new Rail($(".rail", el)), boards = [...el.querySelectorAll(".board")], say = $(".say", el);
  const LIFT = 0.7, GONE = 0.86;                       // from here the fence scrolls away, and here it is gone
  let travel = 0, h = 0, body = 0;
  return {
    el,
    size(m) {
      h = rail.el.clientHeight;
      const near = m.phone ? (m.W * 0.76) / 372 : Math.min((m.W * 0.385) / 372, (h * 0.5) / 224), far = near * 0.62;
      body = 372 * near * (m.phone ? 0.33 : 0.45);
      const order = [...m.day.runners].sort((a, b) => a.finish - b.finish), topY = h * (m.phone ? 0.44 : 0.585), lowY = h * 0.975;
      // At first you see the leaders. When the fence goes up, the whole field is in front of you.
      const start = m.W * (m.phone ? 0.5 : 0.42);
      travel = body * 4 - start + m.W * (m.phone ? 0.3 : 0.12);
      rail.set(PACK.map(([at, depth, gain], i) => ({ runner: order[i], depth, gain, x: start - at * body, y: topY + (lowY - topY) * depth, scale: far + (near - far) * depth })).sort((a, b) => a.depth - b.depth), m);
    },
    draw() { rail.draw(); }, release() { rail.release(); },
    frame(m, p, px) {
      const q = clamp(p / LIFT), pan = travel * q;
      // The field goes by, and the fence goes with it, only a little slower. The difference is the gallop.
      const f = m.fence() + pan;
      rail.key = p; rail.place(f, (s) => pan + s.gain * body * q);
      const up = clamp((p - LIFT) / (GONE - LIFT)); rail.fence.style.transform = `translate3d(0,${-up * 101}%,0)`;
      const drift = travel - m.gear() * LIFT * (this.height - m.H);
      boards.forEach((b, i) => {
        // Nailed to the bars: it moves with the fence. The next one comes when this one has gone.
        const at = [0.09, 0.45, 0.82][i], x = (q - at) * drift + (m.W - b.offsetWidth) * (m.phone ? 0.5 : [0.1, 0.74, 0.36][i]);
        b.style.transform = `translate3d(${x}px,${h * 0.07 + 64 - up * (h + 200)}px,0)`;
        b.style.visibility = Math.abs(q - at) < 0.18 ? "" : "hidden";
      });
      say.style.opacity = clamp((p - GONE + 0.03) / 0.05);
    },
  };
}
