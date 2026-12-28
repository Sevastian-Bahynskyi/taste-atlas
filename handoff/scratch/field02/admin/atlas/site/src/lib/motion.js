// GSAP + Lenis on one ticker. The shader stage renders after the scroll moves, so tiles never lag the DOM.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { CustomEase } from "gsap/CustomEase";
import { Observer } from "gsap/Observer";
import Lenis from "lenis";
import { render } from "./stage.js";

gsap.registerPlugin(ScrollTrigger, SplitText, Flip, Draggable, InertiaPlugin, ScrambleTextPlugin, CustomEase, Observer);
CustomEase.create("out", "0.2, 0.8, 0.2, 1");
CustomEase.create("inOut", "0.65, 0, 0.35, 1");
CustomEase.create("snap", "0.3, 1.4, 0.5, 1");
CustomEase.create("leave", "0.5, 0, 0.75, 0");
/** The durations of base.css (--d-*), in seconds, for gsap. */
export const D = { press: 0.12, hover: 0.2, ui: 0.35, move: 0.6, scene: 0.9, stagger: 0.06 };

export const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
// Wheel smoothing is a short exponential follow (lerp, frame-rate independent), not a 1.1 s tween per notch:
// the page answers the first notch at once and settles in about a quarter second instead of drifting.
export const lenis = new Lenis({ lerp: 0.18, smoothWheel: !reduced, wheelMultiplier: 1 });
window.__lenis = lenis;
lenis.on("scroll", ScrollTrigger.update);

/**
 * Scroll position and viewport size for per-frame code. Reading window.scrollY or innerHeight inside a frame
 * forces a synchronous layout whenever an earlier hook or tween has written styles; these never touch layout.
 */
export const view = { y: lenis.scroll, w: innerWidth, h: innerHeight };
addEventListener("resize", () => { view.w = innerWidth; view.h = innerHeight; });

const frameHooks = new Set();
/** Run fn(timeMs, dtMs) every frame after scroll and tweens, before the stage draws. Read view.y, not scrollY. */
export function onFrame(fn) { frameHooks.add(fn); return () => frameHooks.delete(fn); }

// Scroll first (before tweens render), so Lenis's scrollTo meets a clean layout and ScrollTrigger scrubs land in
// the same frame; then the hooks and the stage after the tweens.
gsap.ticker.add((t) => { lenis.raf(t * 1000); view.y = lenis.scroll; }, false, true);
let last = performance.now();
gsap.ticker.add((t) => {
  const now = t * 1000;
  const dt = now - last; last = now;
  for (const fn of frameHooks) fn(now, dt);
  render(now);
});
gsap.ticker.lagSmoothing(0);

/** Raise the lines of a section opening (.open in base.css) once, as it comes into view. */
export function opening(el) {
  if (reduced) return;
  const lines = el.querySelectorAll(".open-l > span"), foot = el.querySelectorAll(".open-foot > *");
  gsap.set(lines, { yPercent: 108 }); gsap.set(foot, { opacity: 0, y: 14 });
  ScrollTrigger.create({ trigger: el, start: "top 80%", once: true, onEnter() {
    gsap.to(lines, { yPercent: 0, duration: D.scene, ease: "out", stagger: 0.09 });
    gsap.to(foot, { opacity: 1, y: 0, duration: D.move, ease: "out", stagger: D.stagger, delay: 0.3 });
  } });
}

export { gsap, ScrollTrigger, SplitText, Flip, Draggable, InertiaPlugin, Observer };
