// The photo finish, made the way the camera at the post makes it. One gap looks at one line of the course and never
// moves. Film runs past it. Every column of this picture is therefore another moment of the race, and each horse is
// drawn at the stride it had when that part of it crossed the line. The film runs only while you scroll.
import { horse, print } from "./horse.js";
import { INK, TURF, WHITE } from "./fence.js";
const $ = (s, el) => el.querySelector(s), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (k) => k * k * (3 - 2 * k);

const LENGTH = 240, STRIDE = 700;                       // centimetres: one horse length, one stride
const GAP = { "a nose": 0.05, "a short head": 0.1, "a head": 0.2, "a neck": 0.3, "half a length": 0.5, "a length": 1 };
const LANES = [2, 0, 3, 1, 3, 0, 2, 1, 3, 0, 2], PLACE = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "last"];

export function finish(el, drag) {
  const film = $(".film", el), strip = $(".strip", film), c = $("canvas", strip), list = $(".result", el), yours = $(".yours", el);
  let g, STEP = 3, runs = [], total = 0, s = 1, done = 0, W = 0, H = 0, slit = 0, hand = 0, m;
  drag(film, (dx) => { hand += dx; m.ask(); });
  film.addEventListener("keydown", (e) => { const d = { ArrowRight: -60, ArrowLeft: 60 }[e.key]; if (d) { e.preventDefault(); hand += d; m.ask(); } });

  /** Exposes the film between two moments. */
  function expose(a, b) {
    for (let t = a; t < b; t += STEP) {
      const x = (total - t - STEP) * s;
      g.save(); g.beginPath(); g.rect(x, 0, STEP * s, H); g.clip();
      g.fillStyle = TURF; g.fillRect(x, 0, STEP * s + 1, H);
      g.fillStyle = WHITE; g.fillRect(x, H * 0.31, STEP * s + 1, 5 * s); g.fillRect(x, H * 0.41, STEP * s + 1, 2.5 * s); g.fillRect(x, H - 5 * s, STEP * s + 1, 5 * s);   // the far rail and the line: they never move
      for (const r of runs) {
        const since = t + STEP / 2 - r.at, at = r.nose - since * r.speed;
        if (at > 186 || at < -205) continue;
        g.save(); g.translate(x + (STEP / 2) * s, H - 14 * s - r.lane * 34 * s); g.scale(s / r.speed, s); g.translate(-at, 0);
        print(g, horse(r.start + (since * r.speed) / STRIDE, r.r.build), { ink: INK, ground: TURF, silk: r.r.silk, number: r.r.number, gap: 2.6 });
        g.restore();
      }
      g.restore();
    }
  }

  return {
    el,
    size(state) {
      m = state; const order = [...m.day.runners].sort((a, b) => a.finish - b.finish);
      W = film.clientWidth; H = film.clientHeight; s = H / 344; slit = $(".slit", film).offsetWidth; hand = 0;
      let at = 50;
      runs = order.map((r, i) => {
        if (i) at += GAP[r.by] * LENGTH;
        const start = r.phase, shape = horse(start, r.build), nose = shape.joints.hn.H(62.5, 0)[0];
        return { r, at, start, nose, lane: LANES[i], speed: 1.05 - i * 0.012 };                   // the last ones are slower, so the film stretches them
      });
      // A column of film is about three centimetres wide, and always a whole number of screen dots, or the seams show.
      const dot = s * m.dpr; STEP = Math.max(1, Math.round(3 * dot)) / dot; total = Math.ceil((at + 420) / STEP) * STEP; runs.sort((a, b) => b.lane - a.lane);
      strip.querySelectorAll("i").forEach((n) => n.remove());
      for (const k of runs) { const n = document.createElement("i"), b = document.createElement("b"); b.textContent = k.r.finish; b.style.top = ((k.r.finish - 1) % 3) * 1.75 + "rem"; n.style.left = (total - k.at) * s + "px"; if (k.r === m.follow) n.className = "mine"; n.append(b); strip.append(n); }
      list.replaceChildren(...order.map((r) => { const li = document.createElement("li"), b = document.createElement("b"); b.textContent = r.finish; li.append(b, ` ${r.name}`); if (r.by) { const by = document.createElement("span"); by.textContent = r.by; li.append(" ", by); } if (r === m.follow) li.className = "mine"; return li; }));
      const f = m.follow;
      yours.textContent = f ? `You followed number ${f.number}, ${f.name}. It came ${PLACE[f.finish]}${f.finish === 1 ? ". Well spotted." : `, ${f.by} behind ${order[f.finish - 2].name}.`}` : `${order[0].name} won by ${order[1].by}. You followed nobody this time.`;
      done = 0;
    },
    draw() { c.width = Math.round(total * s * m.dpr); c.height = Math.round(H * m.dpr); c.style.width = total * s + "px"; c.style.height = H + "px"; g = c.getContext("2d"); g.scale(m.dpr, m.dpr); done = 0; },
    release() { c.width = 0; done = 0; },
    frame(_, p) {
      const run = clamp(p / 0.66), back = ease(clamp((p - 0.68) / 0.2)), want = Math.round((run * total) / STEP) * STEP;
      // A jump down the page exposes the film in small bites, so the page never stops answering.
      const t0 = performance.now(); while (done < want - STEP / 2 && performance.now() - t0 < 14) { expose(done, done + STEP / 2); done += STEP; }
      if (done < want - STEP / 2) m.ask();
      const seen = Math.min(done, run * total);
      // While it runs the newest column lies in the gap. Afterwards the judge draws the film back to the first nose.
      const live = slit * 0.42 - (total - seen) * s, judge = Math.max(W - total * s, m.W * (m.phone ? 0.9 : 0.94) - (total - 50) * s);
      const lo = W - total * s - 40, hi = Math.max(lo, slit), x = clamp(live + (Math.min(live, judge) - live) * back + (back ? hand : 0), Math.min(lo, live), hi);
      if (!back) hand = 0;
      strip.style.transform = `translate3d(${x}px,0,0)`;
      el.classList.toggle("judged", p > 0.86 && done >= want - STEP / 2);
    },
  };
}
