// <video data-video poster="p.avif" playsinline muted loop preload="none"><source data-src="clip.mp4" type="video/mp4"></video>
// Poster first; the file is requested only when the video comes near; one plays at a time; it stops off screen.
// Reduced motion, data saver or no autoplay: the poster stays and the browser's own controls appear.
import { listen, motion, onView } from "./env.js";
const all = new Set();

export default function mount(el, { near = "300px" } = {}) {
  const { on, off } = listen();
  const ambient = el.muted && el.loop, quiet = () => motion.reduced || navigator.connection?.saveData;
  let loaded = false, byHand = false;
  const load = () => { if (loaded) return; loaded = true; el.querySelectorAll("source[data-src]").forEach((s) => { s.src = s.dataset.src; }); el.load(); };
  const play = () => { load(); el.play().catch(() => { el.controls = true; }); };
  on(el, "play", () => { for (const other of all) if (other !== el) other.pause(); });
  on(el, "pointerdown", () => { byHand = true; load(); });
  on(el, "keydown", () => { byHand = true; load(); });
  if (!ambient || quiet()) el.controls = true;
  const unload = onView(el, (seen) => { if (seen && !quiet()) load(); }, { rootMargin: near });
  const unsee = onView(el, (seen) => { if (!seen) el.pause(); else if (ambient && !quiet() && !byHand) play(); }, { threshold: 0.4 });
  const forget = motion.onChange((reduced) => { if (reduced) { el.pause(); el.controls = true; } });
  all.add(el);
  return { destroy() { off(); unload(); unsee(); forget(); el.pause(); all.delete(el); } };
}
