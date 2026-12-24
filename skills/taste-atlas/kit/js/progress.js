// data-progress on a section: --progress 0 → 1 while it passes (or, with data-progress="held", while its .pin-stage is stuck).
// data-progress="page" on <html> or <body>: --page-progress. Listens only while on screen; no work at rest.
// Prefer CSS animation-timeline for a single effect; use this when several things, or JS, must follow one number.
import { clamp, listen, motion, onView } from "./env.js";

export function track(el, fn, { held = false } = {}) {
  const { on, off } = listen();
  let queued = 0, seen = false, last = -1;
  const measure = () => {
    queued = 0;
    const box = el.getBoundingClientRect(), room = held ? box.height - innerHeight : box.height + innerHeight;
    const p = held && motion.reduced ? 1 : room > 0 ? clamp(0, (held ? -box.top : innerHeight - box.top) / room, 1) : 1;
    if (p !== last) fn(last = p);
  };
  const ask = () => { if (seen && !queued) queued = requestAnimationFrame(measure); };
  const unsee = onView(el, (now) => { seen = now; measure(); }, { rootMargin: "20%" });
  on(window, "scroll", ask, { passive: true });
  on(window, "resize", ask);
  const forget = motion.onChange(measure);                     // reduced: a held section shows its end state
  return () => { off(); unsee(); forget(); cancelAnimationFrame(queued); };
}

export default function mount(el, { onProgress } = {}) {
  if (el.dataset.progress === "page") {
    const { on, off } = listen();
    const write = () => el.style.setProperty("--page-progress", clamp(0, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight), 1).toFixed(4));
    on(window, "scroll", write, { passive: true });
    write();
    return { destroy: off };
  }
  return { destroy: track(el, (p) => { el.style.setProperty("--progress", p.toFixed(4)); onProgress?.(p); el.dispatchEvent(new CustomEvent("progress", { detail: p })); }, { held: el.dataset.progress === "held" }) };
}
