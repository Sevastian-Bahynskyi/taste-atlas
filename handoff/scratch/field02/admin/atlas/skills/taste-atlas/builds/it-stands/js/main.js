import { calm, compute, draw, layout, ramp, read, show, world } from "./page.js";
import { pulling } from "./pull.js";
import { ground } from "./ground.js";

const main = document.querySelector("main");
await Promise.race([document.fonts.load('400 20px "Anybody"'), new Promise((r) => setTimeout(r, 2500))]);
read(main); document.documentElement.classList.add("set"); layout();

// One clock for everything that moves. It runs only while something is still moving, and draws only what is on screen.
const moving = new Set(); let asked = 0, last = 0;
export function wake(job) { if (job) moving.add(job); if (!asked) asked = requestAnimationFrame(tick); }
function tick(now) {
  asked = 0; const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
  for (const job of [...moving]) if (job(dt) === false) moving.delete(job);
  compute(); for (const s of world.storeys) if (s.seen) draw(s); end.frame();
  if (moving.size) wake(); else last = 0;
}
const eye = new IntersectionObserver((es) => { for (const e of es) { const s = world.storeys.find((x) => x.root === e.target); show(s, e.isIntersecting); if (s.seen) draw(s); } }, { rootMargin: "20% 0px" });
for (const s of world.storeys) eye.observe(s.root);

// The first second: the page takes up its load.
if (!calm()) { ramp.t = 0; let t = 0; wake((dt) => { t += dt / 1.5; ramp.t = 1 - (1 - Math.min(1, t)) ** 3; return t < 1; }); }

// Once, so that you see it can be touched: a load walks along the first headline.
const first = world.storeys[0]; let walk = 0, touched = calm();
for (const kind of ["pointerdown", "pointermove", "keydown", "wheel", "touchstart"]) addEventListener(kind, () => { touched = true; }, { once: true, passive: true });
setTimeout(() => { if (touched || scrollY > 200) return; wake((dt) => { walk += dt / 2.6; const t = Math.min(1, walk); first.leanAt = 0.04 + 0.92 * (t * t * (3 - 2 * t)); first.leanAim = first.leanAt; first.lean = touched ? first.lean * 0.8 : Math.sin(Math.PI * t) * 1.1; if (t < 1 && !(touched && first.lean < 0.01)) return; if (!first.leanTo) first.lean = 0; return false; }); }, 2300);

// Lean on a headline: your pointer or thumb is a load, about two thirds of what the headline itself weighs.
for (const s of world.storeys) {
  const lean = (x) => { s.leanAim = Math.max(0.01, Math.min(0.99, (x - world.left) / world.W)); if (s.lean < 0.02) s.leanAt = s.leanAim; s.leanTo = 1; wake(ease); };
  const off = () => { s.leanTo = 0; wake(ease); };
  const ease = (dt) => { const f = calm() ? 1 : 1 - Math.exp(-dt * 11); s.lean += (s.leanTo - s.lean) * f; s.leanAt += ((s.leanAim ?? 0.5) - s.leanAt) * f; if (Math.abs(s.leanTo - s.lean) < 0.002 && Math.abs(s.leanAim - s.leanAt) < 0.001) { s.lean = s.leanTo; return false; } };
  s.beam.addEventListener("pointermove", (e) => { if (e.pointerType !== "touch") lean(e.clientX); }); s.beam.addEventListener("pointerleave", off);
  s.beam.addEventListener("touchstart", (e) => lean(e.touches[0].clientX), { passive: true }); s.beam.addEventListener("touchmove", (e) => lean(e.touches[0].clientX), { passive: true });
  for (const end of ["touchend", "touchcancel"]) s.beam.addEventListener(end, off);
}
const blocks = pulling(wake, () => end.tally()), end = ground(wake, blocks);

let was = innerWidth; const again = () => { layout(); end.size(); };
addEventListener("resize", () => { if (innerWidth !== was) { was = innerWidth; again(); } });
