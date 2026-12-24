// <section class="carousel" data-carousel><ul class="carousel-track" tabindex="0">…</ul>
//   <div class="carousel-bar"><output></output><div class="cluster"><button data-prev> <button data-next></div></div></section>
// The browser scrolls; this adds the two buttons, "2 of 6", mouse dragging and an honest end (no fake loop).
import { clamp, listen, motion, rtl } from "./env.js";

export default function mount(el) {
  const { on, off } = listen();
  const track = el.querySelector(".carousel-track"), cards = [...track.children];
  const prev = el.querySelector("[data-prev]"), next = el.querySelector("[data-next]"), count = el.querySelector("output");
  const side = () => (rtl(track) ? -1 : 1);
  const step = () => (cards[1] ? Math.abs(cards[1].offsetLeft - cards[0].offsetLeft) : track.clientWidth);
  const update = () => {
    const at = Math.abs(track.scrollLeft), end = track.scrollWidth - track.clientWidth;
    const first = Math.round(at / step()), fits = Math.max(1, Math.floor((track.clientWidth + 8) / step()));
    el.toggleAttribute("data-ready", end > 4);
    prev?.setAttribute("aria-disabled", at < 4);
    next?.setAttribute("aria-disabled", at > end - 4);
    const last = at > end - 4 ? cards.length : Math.min(cards.length, first + fits);
    if (count) count.textContent = fits > 1 ? `${last - fits + 1}–${last} of ${cards.length}` : `${last} of ${cards.length}`;
  };
  const go = (way) => track.scrollBy({ left: way * side() * step(), behavior: motion.reduced ? "auto" : "smooth" });
  if (prev) on(prev, "click", () => go(-1));
  if (next) on(next, "click", () => go(1));
  on(track, "scroll", update, { passive: true });
  on(track, "keydown", (e) => { if (e.target === track && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); go((e.key === "ArrowRight" ? 1 : -1) * side()); } });

  // mouse drag with a throw; touch and trackpad keep the native feel
  let start = null, moved = 0, speed = 0, last = 0;
  on(track, "pointerdown", (e) => { if (e.pointerType === "mouse" && e.button === 0) { start = { x: e.clientX, left: track.scrollLeft }; moved = speed = 0; last = e.clientX; } });
  on(window, "pointermove", (e) => {
    if (!start) return;
    moved = e.clientX - start.x;
    speed = speed * 0.6 + (e.clientX - last) * 0.4;
    last = e.clientX;
    if (Math.abs(moved) > 5) { track.dataset.grabbing = ""; track.scrollLeft = start.left - moved; }
  });
  on(window, "pointerup", () => {
    if (!start) return;
    start = null;
    if (!("grabbing" in track.dataset)) return;
    const goal = clamp(0, Math.round((Math.abs(track.scrollLeft) - side() * speed * 14) / step()), cards.length - 1);
    delete track.dataset.grabbing;
    track.scrollTo({ left: side() * goal * step(), behavior: motion.reduced ? "auto" : "smooth" });
  });
  on(track, "click", (e) => { if (Math.abs(moved) > 5) { e.preventDefault(); moved = 0; } }, { capture: true });
  on(track, "dragstart", (e) => e.preventDefault());
  const size = new ResizeObserver(update);
  size.observe(track);
  return { destroy() { off(); size.disconnect(); el.removeAttribute("data-ready"); } };
}
