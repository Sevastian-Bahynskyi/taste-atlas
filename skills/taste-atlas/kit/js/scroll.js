// <html data-smooth>: Lenis for wheel scrolling, loaded only for a mouse and full motion. Optional: most sites are better without
// it. Worth it when scroll drives a scene. In a bundler: npm i lenis, then mount(html, { load: () => import("lenis") }).
import { motion, mouse } from "./env.js";
const CDN = "https://cdn.jsdelivr.net/npm/lenis@1.3.32/dist/lenis.mjs";

export default function mount(el, { load = () => import(/* webpackIgnore: true */ /* @vite-ignore */ CDN), ...options } = {}) {
  let lenis, wanted = false;
  const set = async () => {
    wanted = mouse.matches && !motion.reduced;
    if (!wanted) { lenis?.destroy(); lenis = null; return; }
    if (lenis) return;
    const { default: Lenis } = await load().catch(() => ({}));
    if (!Lenis || !wanted || lenis) return;
    // stops for open dialogs and inner scrollers; anchors keep working
    lenis = new Lenis({ autoRaf: true, lerp: 0.12, anchors: true, prevent: (node) => node.matches?.("dialog, [popover], .carousel-track, [data-lenis-prevent]"), ...options });
  };
  const forget = motion.onChange(set);
  mouse.addEventListener("change", set);
  set();
  return { get lenis() { return lenis; }, destroy() { wanted = false; forget(); mouse.removeEventListener("change", set); lenis?.destroy(); lenis = null; } };
}
