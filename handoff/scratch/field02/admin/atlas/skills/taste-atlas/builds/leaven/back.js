// The loaf un-bakes. On the first screen by a little; at the end of the page all the way: the clock runs back through the visitor's own night
// and the loaf becomes dough, the dough flour and water, and that a bowl of leaven. Scroll is the only clock, so nothing runs while the page rests,
// except the leaven, which breathes.
import { motion, onView } from "../../kit/js/env.js";
import { SHAPE, leaven, loaf } from "./film.js";
import { START, clock, solve } from "./plan.js";
import { digitWidth, digits } from "./time.js";

const clamp = (v) => Math.min(1, Math.max(0, v)), ease = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
const canvasFit = (canvas) => { const dpr = Math.min(2, devicePixelRatio || 1), w = canvas.clientWidth, h = canvas.clientHeight; if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); } const ctx = canvas.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); return { ctx, w, h }; };

/** First screen: scrolling it away takes the loaf back to dough. */
export function mountFirst(el) {
  if (motion.reduced) return;
  const canvas = el.querySelector("canvas"), img = el.querySelector("img"); let raf = 0, shown = -1;
  const draw = () => {
    raf = 0; const box = el.getBoundingClientRect(); if (box.bottom < 0) return;
    const frame = clamp((scrollY - 10) / Math.max(320, (box.bottom + scrollY) * 0.62)) * 26; if (frame === shown) return;
    const { ctx, w } = canvasFit(canvas); if (loaf.draw(ctx, frame, 0, 0, w)) { shown = frame; img.style.visibility = "hidden"; }
  };
  const ask = () => { raf ||= requestAnimationFrame(draw); };
  const start = () => { loaf.load(() => { shown = -1; ask(); }, 26); addEventListener("scroll", ask, { passive: true }); addEventListener("resize", () => { shown = -1; ask(); }); };
  if (document.readyState === "complete") start(); else addEventListener("load", start, { once: true });
}

// Where the scroll stands (0..1), the frame that shows, and the ground of that hour.
const GROUND = { blue: [169, 210, 238], ember: [240, 115, 58], butter: [255, 203, 82], rye: [43, 23, 16], dusk: [52, 78, 120] };
const STOPS = [
  { at: 0, frame: 0, ground: "blue" }, { at: 0.13, frame: 4, ground: "ember" }, { at: 0.27, frame: 16, ground: "ember" }, { at: 0.42, frame: 27, ground: "butter" },
  { at: 0.55, frame: 34, ground: "rye" }, { at: 0.68, frame: 41, ground: "rye" }, { at: 0.8, frame: 53, ground: "dusk" }, { at: 0.94, frame: 53, ground: "blue" }, { at: 1, frame: 53, ground: "blue" },
];
/** Minutes before opening at each stop, from the first country loaves of this night (or of the usual one, if none are ordered). */
function minutes(night) {
  const plan = solve(night), mine = (p) => p?.loads.filter((l) => l.dough === "country").sort((a, b) => a.cut - b.cut)[0], p = mine(plan) ? plan : solve(START), l = mine(p), b = p.batches.find((q) => q.loads.includes(l)), step = (list, kind) => list.find((s) => s.kind === kind);
  const feed = p.feed ?? { from: -14 * 60 }, mixing = step(b.steps, "mix");
  return [0, l.bake.to, l.bake.from, step(l.steps, "shape").to, l.cut, Math.round((mixing.to + l.cut) / 10) * 5, mixing.from, feed.from, feed.from];
}

export function mountBack(el, night) {
  if (motion.reduced) return write(el, night);
  const canvas = el.querySelector("canvas"), stage = el.querySelector(".back-stage"), items = [...el.querySelectorAll("li")]; let raf = 0, near = false, when = minutes(night.value), current = -1, breath = 0, breathing = 0;
  el.dataset.live = "";
  function draw() {
    raf = 0; const box = el.getBoundingClientRect(), run = box.height - innerHeight, p = clamp(-box.top / run); if (box.bottom < -50 || box.top > innerHeight + 50) return;
    let i = STOPS.findIndex((s, k) => k === STOPS.length - 1 || p < STOPS[k + 1].at); if (i > STOPS.length - 2) i = STOPS.length - 2;
    const a = STOPS[i], b = STOPS[i + 1], raw = clamp((p - a.at) / (b.at - a.at)), t = ease(clamp((raw - 0.22) / 0.78)), frame = mix(a.frame, b.frame, t), min = Math.round(mix(when[i], when[i + 1], t) / 5) * 5;
    const ground = GROUND[a.ground].map((v, n) => Math.round(mix(v, GROUND[b.ground][n], ease(clamp((raw - 0.35) / 0.4))))), dark = ground[0] * 0.3 + ground[1] * 0.6 + ground[2] * 0.1 < 120;
    stage.style.backgroundColor = `rgb(${ground.join(" ")})`; stage.toggleAttribute("data-dark", dark); el.style.setProperty("--paper", `rgb(${ground.join(" ")})`);
    const { ctx, w, h } = canvasFit(canvas), wide = w >= 832, text = clock(night.value.open, min);
    // the clock: bread until the loaf has gone into the oven, dough before that
    const H = Math.min(h * (wide ? 0.52 : 0.3), (w * (wide ? 0.86 : 1.02)) / digitWidth(text)), top = wide ? h * 0.07 : h * 0.09;
    digits.row(ctx, text, "crust", (w - digitWidth(text) * H) / 2, top, H, 1); const doughy = clamp((frame - 13) / 5); if (doughy) digits.row(ctx, text, "dough", (w - digitWidth(text) * H) / 2, top, H, doughy);
    // the loaf stands in front of it, and hands over to the bowl at the end
    const bowl = ease(clamp((p - 0.84) / 0.07)), W = Math.min(wide ? w * 0.62 : w * 1.12, (h * (wide ? 0.66 : 0.46)) / SHAPE), x = (w - W) / 2, y = wide ? h * 0.985 - W * SHAPE : top + H * 0.72;
    if (bowl < 1) loaf.draw(ctx, frame, x - bowl * w * 0.5, y, W, 1 - bowl);
    if (bowl) leaven.draw(ctx, p > 0.97 ? 11 + Math.sin(breath) * 4 : clamp((p - 0.85) / 0.12) * 11, x + (1 - bowl) * w * 0.5, y, W, bowl);
    const now = Math.min(items.length - 1, raw > 0.5 ? i + 1 : i); if (now !== current) { current = now; items.forEach((li, n) => li.toggleAttribute("data-now", n === now)); }
    const breathe = p > 0.97 && near; if (breathe && !breathing) { breathing = performance.now(); loop(breathing); } else if (!breathe) breathing = 0;
  }
  function loop(t) { if (!breathing) return; breath = ((t - breathing) / 1000) * 1.1; draw(); if (breathing) requestAnimationFrame(loop); }
  const ask = () => { if (near && !breathing) raf ||= requestAnimationFrame(draw); else if (breathing) return; };
  onView(el, (seen) => { near = seen; if (seen) { loaf.load(ask); leaven.load(ask); digits.load().then(ask); ask(); } else breathing = 0; }, { rootMargin: "120% 0px" });
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask);
  night.watch((v) => { when = minutes(v); write(el, night); ask(); }); write(el, night);
}
/** The sentences. They are a plain list with pictures when nothing moves. */
function write(el, night) {
  const when = minutes(night.value);
  el.querySelectorAll("li").forEach((li, i) => { li.querySelector("time").textContent = clock(night.value.open, when[i]); });
}
