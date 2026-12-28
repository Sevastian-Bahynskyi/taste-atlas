// Four race days in one picture: the jackets of all four fields hang on the same eleven pegs, a quarter each.
// Choosing a day moves the fence by one slice.
import { days } from "./data.js";
import { slice, INK, TURF, LEAN } from "./fence.js";
import { jacket } from "./silks.js";
const $ = (s, el) => el.querySelector(s);

export function raceDays(el, { onDay, onFollow }) {
  const pegs = $(".pegs", el), c = $("canvas", pegs), bars = $(".bars", pegs), radios = [...el.querySelectorAll("input[name=day]")];
  let pitch = 16, now = 0, want = 0, last = 0, box;

  // a small jacket beside every name
  for (const d of days) for (const r of d.runners) {
    const i = document.createElement("canvas"); i.width = 88; i.height = 98; i.className = "silk"; i.setAttribute("aria-hidden", "true");
    const g = i.getContext("2d"); g.scale(0.87, 0.87); jacket(g, r.silk, INK, TURF);
    $(".no", r.li).after(i);
    $("button", r.li).addEventListener("click", () => onFollow(r));
  }
  radios.forEach((r, i) => r.addEventListener("change", () => { want = i; onDay(days[i]); }));

  // Slice k starts k + 1 slices to the left of a bar. The bars hang a little below the top of the picture, and they lean.
  const place = () => { const x = -((now + 1) * pitch) / 4 - $(".fence", pegs).clientTop * LEAN; bars.style.transform = `translate3d(${((x % pitch) + pitch) % pitch - pitch}px,0,0) skewX(-6deg)`; };
  return {
    el,
    /** Shows the chosen day everywhere in this section. */
    show(day) { want = days.indexOf(day); radios[want].checked = true; for (const d of days) d.el.hidden = d !== day; },
    follow(runner) { for (const d of days) for (const r of d.runners) $("button", r.li).setAttribute("aria-pressed", r === runner); },
    size(m) {
      pitch = m.phone ? 12 : 20; pegs.style.setProperty("--pitch", pitch + "px"); pegs.style.setProperty("--gap", pitch / 4 + "px");
      const W = pegs.clientWidth, cols = m.phone ? 3 : 6, rows = Math.ceil(11 / cols), cw = W / cols, s = Math.min(cw * 0.9, m.phone ? 112 : m.H * 0.235) / 100, rh = 112 * s + 22;
      box = { W, h: Math.ceil(rows * rh + 46), cols, cw, s, rh, y0: 0 };
      pegs.style.height = box.h + "px"; now = want; place();
    },
    draw(m) {
      const { W, h, cols, cw, s, rh } = box, g = (c.width = Math.round(W * m.dpr), c.height = Math.round(h * m.dpr), c.getContext("2d"));
      g.scale(m.dpr, m.dpr); g.fillStyle = TURF; g.fillRect(0, 0, W, h);
      days.forEach((d, k) => {
        g.save(); g.clip(slice(k, { w: W, h, pitch, of: 4 }));
        d.runners.forEach((r, i) => {
          const row = Math.floor(i / cols), inRow = Math.min(cols, 11 - row * cols), x = (W - inRow * cw) / 2 + (i % cols) * cw + (cw - 100 * s) / 2, y = 38 + row * rh;
          g.save(); g.translate(x, y); g.scale(s, s); jacket(g, r.silk, INK, INK); g.restore();
        });
        g.restore();
      });
    },
    release() { c.width = 0; },
    frame(m) {
      const t = performance.now(), dt = Math.min(50, t - last); last = t;
      if (m.calm) now = want; else if (Math.abs(want - now) > 0.002) { now += (want - now) * (1 - Math.exp(-dt / 110)); m.ask(); } else now = want;
      place();
    },
  };
}
