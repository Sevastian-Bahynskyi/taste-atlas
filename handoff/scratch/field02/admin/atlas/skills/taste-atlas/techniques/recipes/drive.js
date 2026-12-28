// drive.js: the clock every recipe in svg/ and scenes/ runs on. No dependencies.
//
//   const d = drive(el, { render(p, t, dt) { … }, by: "scroll", track: section, still: 0.7, idle: true });
//   d.seek(0.4); d.play(); d.pause(); d.frame(0.4, 2.5); d.destroy();
//
// p is the story (0..1), t is seconds of life since mount. Recipes draw a whole frame from (p, t) and keep no other
// state, so any frame can be reached directly: scrubbing backwards, posters and frame strips all work.
//   by "scroll": p follows `track` (a tall section with a sticky stage: 0 when it pins, 1 when it lets go;
//                a track shorter than the screen runs from entering at the bottom to leaving at the top)
//   by "time":   p runs 0..1 in `duration` seconds when first seen, then rests (or loops)
//   by "none":   only seek() moves it
// `idle: true` keeps t running while on screen. Without it there are no callbacks once p has settled.
// Under prefers-reduced-motion one designed frame is drawn (`still`); seek() still works, so a slider can stay.

export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function drive(el, o) {
  const reduced = o.reduced ?? reducedMotion();
  const by = o.by ?? "none", duration = o.duration ?? 6, damping = o.damping ?? 9; // damping: 1/s; 9 settles in about 0.4 s
  let p = o.start ?? 0, target = p, t = 0, last = 0, raf = 0, seen = false, frozen = false, playing = by === "time" && !reduced;

  const draw = (dt) => o.render(p, t, dt);
  const wants = () => seen && !frozen && !document.hidden && (playing || Math.abs(target - p) > 1e-4 || (o.idle && !reduced));
  const tick = (now) => {
    raf = 0;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now; // a frame's timestamp can be earlier than the performance.now() that asked for it
    if (!reduced) t += dt;
    if (playing) {
      p += dt / duration;
      if (p >= 1) { p = o.loop ? p % 1 : 1; playing = !!o.loop; if (!o.loop) o.onEnd?.(); }
      target = p;
    } else {
      p += (target - p) * (reduced || damping === 0 ? 1 : 1 - Math.exp(-damping * dt));
      if (Math.abs(target - p) <= 1e-4) p = target;
    }
    draw(dt); wake();
  };
  const wake = () => { if (!raf && wants()) { if (!last || performance.now() - last > 100) last = performance.now(); raf = requestAnimationFrame(tick); } };

  const track = o.track ?? el;
  const onScroll = () => {
    const b = track.getBoundingClientRect(), vh = innerHeight;
    const q = b.height > vh * 1.2 ? -b.top / (b.height - vh) : (vh - b.top) / (vh + b.height);
    target = Math.min(1, Math.max(0, q)); wake();
  };
  const scrolls = by === "scroll" && !reduced;
  if (scrolls) { addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll); }

  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }, { rootMargin: "80px" });
  io.observe(el);
  document.addEventListener("visibilitychange", wake);

  if (reduced) { p = target = o.still ?? 1; t = o.stillTime ?? 0; }
  else if (scrolls) { onScroll(); p = target; }
  draw(0);

  return {
    reduced,
    get progress() { return p; },
    /** Ease to a point in the story; { now: true } jumps. Stops playback. */
    seek(q, { now = false } = {}) { playing = false; frozen = false; target = Math.min(1, Math.max(0, q)); if (now || reduced || !seen) { p = target; draw(0); } wake(); },
    play() { if (reduced) return; if (p >= 1) p = target = 0; playing = true; frozen = false; wake(); },
    pause() { playing = false; target = p; frozen = true; },
    /** Draw exactly (p, t) and stay there: posters, tests, frame strips. */
    frame(q, time = t) { frozen = true; playing = false; p = target = q; t = time; draw(0); },
    /** Redraw the current frame, for example after an option or the size changed. */
    redraw() { draw(0); wake(); },
    destroy() {
      cancelAnimationFrame(raf); frozen = true; io.disconnect();
      document.removeEventListener("visibilitychange", wake);
      removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll);
    },
  };
}
