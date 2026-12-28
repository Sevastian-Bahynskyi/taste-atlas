// The last bit of fence. Four slices still gallop. The other two hold a horse that stands, and the last words.
// They come into the gaps exactly when the page has no more way to go.
import { horse, print } from "./horse.js";
import { slice, INK, TURF, LEAN, SLICES } from "./fence.js";
const $ = (s, el) => el.querySelector(s), mod = (a, n) => ((a % n) + n) % n;

export function ending(el) {
  const rail = $(".rail", el), bars = $(".bars", rail), fence = $(".fence", rail), root = document.documentElement;
  const c = document.createElement("canvas"); $(".print", rail).append(c);
  let W, H, start = 0, state, near = false;
  // Push the fence here and the horse gallops again. Let go and it comes to rest on the next place where it stands.
  const settle = () => {
    if (!near || state.pulled === start) return;
    const to = start + Math.round((state.pulled - start) / state.pitch) * state.pitch;
    if (state.calm || Math.abs(to - state.pulled) < 0.2) { state.pulled = to; return state.ask(); }
    state.pulled += (to - state.pulled) * 0.2; state.ask(); going = requestAnimationFrame(settle);
  };
  let going = 0;
  for (const t of ["pointerup", "pointercancel", "keyup"]) addEventListener(t, () => { cancelAnimationFrame(going); settle(); });
  for (const t of ["pointerdown", "keydown"]) addEventListener(t, () => cancelAnimationFrame(going));
  return {
    el,
    size(m) { state = m; W = rail.clientWidth; H = rail.clientHeight; },
    draw(m) {
      start = m.pulled;                                  // what the hand did before does not count here
      const g = (c.width = Math.round(W * m.dpr), c.height = Math.round(H * m.dpr), c.getContext("2d")); c.style.width = W + "px"; c.style.height = H + "px";
      const r = m.follow || m.day.runners.find((q) => q.finish === 1), wide = W / H > 1.25;
      const s = wide ? (H * 0.86) / 246 : Math.min((H * 0.5) / 246, (W * 0.98) / 330), x = wide ? W - 170 * s : W * 0.5, y = H * 0.965;
      for (let k = 0; k < SLICES; k++) {
        const still = k > 3;
        g.save(); g.scale(m.dpr, m.dpr); g.clip(slice(k, { w: W, h: H, pitch: m.pitch }));
        g.fillStyle = TURF; g.fillRect(0, 0, W, H);
        if (still) {                                    // the words belong to the horse that has stopped
          const lines = wide ? ["Now", "you can", "stop."] : ["Now you", "can stop."], face = (px) => `700 ${px}px "Rail Numbers", "Arial Black", sans-serif`;
          g.fillStyle = INK; g.font = face(100); g.letterSpacing = "-0.01em";
          const room = wide ? W - 330 * s : W * 0.92, size = Math.min((100 * room) / Math.max(...lines.map((t) => g.measureText(t).width)), (H * (wide ? 0.9 : 0.42)) / (lines.length * 0.86));
          g.font = face(size);
          lines.forEach((t, i) => g.fillText(t, wide ? W * 0.032 : W * 0.04, fence.clientTop + size * (0.82 + i * 0.84)));
        }
        g.translate(x, y); g.scale(s, s);
        print(g, horse(still ? 0 : 0.2 + k * 0.25, { ...r.build, stand: still }), { ink: INK, ground: TURF, silk: r.silk, number: r.number, gap: 2.4 });
        g.restore();
      }
    },
    release() { c.width = 0; near = false; },
    frame(m) {
      near = true;
      const left = m.calm ? 0 : Math.max(0, root.scrollHeight - m.H - m.y) / m.H;        // screens still to go
      const x = -(6 * m.pitch) / SLICES - fence.clientTop * LEAN + left * m.pitch + (m.pulled - start);
      bars.style.transform = `translate3d(${mod(x, m.pitch) - m.pitch}px,0,0) skewX(-6deg)`;
    },
  };
}
