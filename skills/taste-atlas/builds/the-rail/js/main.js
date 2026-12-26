// One number runs this page: how far you have moved. Every scene reads it, none of them keeps its own clock.
import { days } from "./data.js";
import { opening, race } from "./field.js";
import { stride } from "./stride.js";
import { going } from "./going.js";
import { raceDays } from "./days.js";
import { ticket } from "./ticket.js";
import { finish } from "./finish.js";
import { ending } from "./ending.js";

const root = document.documentElement, $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)");

const narrow = matchMedia("(max-width: 43.75em)");      // the same line as in rail.css, in em, so large text counts as a small screen
const GEAR = 0.0028;                                  // strides for every pixel of scroll: one screen is two or three
export const m = { W: 0, H: 0, dpr: 1, pitch: 24, phone: false, y: 0, pulled: 0, coming: 0, rest: 0, calm: calm.matches, day: days[0], follow: null };
/** Where the fence is, in pixels. It passes to the left when you go down the page. */
m.fence = () => m.rest + m.pulled + m.coming - (m.calm ? 0 : m.y * GEAR * m.pitch);
m.gear = () => (m.calm ? 0 : GEAR * m.pitch);

const card = raceDays($("#days"), { onDay, onFollow });
const pass = ticket($("#stand"), { onDay, drag });
const scenes = [opening($("#start")), race($("#race")), stride($("#still")), going($("#going"), drag), card, pass, finish($("#finish"), drag), ending($("#end"))];

/** Another race day: other runners and other colours, everywhere on the page. */
function onDay(day) { m.day = day; m.follow = null; card.show(day); card.follow(null); pass.show(m); measure(); }
function onFollow(runner) { m.follow = m.follow === runner ? null : runner; card.follow(m.follow); pass.show(m); measure(); }

let asked = false;
export const ask = () => { if (!asked) { asked = true; requestAnimationFrame(frame); } };
m.ask = ask;

function frame() {
  asked = false; m.y = scrollY;
  const end = root.scrollHeight - m.H, togo = Math.max(0, Math.ceil(8 * (1 - m.y / Math.max(1, end - m.H * 0.4)) - 0.001));
  const left = $(".top .left"); if (left.dataset.n !== String(togo)) { left.dataset.n = togo; left.firstElementChild.textContent = togo; left.lastElementChild.textContent = m.phone ? (togo ? "to go" : "Home") : togo === 1 ? "furlong to go" : togo ? "furlongs to go" : "furlongs. Home."; }
  for (const s of scenes) {
    const top = s.top - m.y, bottom = top + s.height;
    if (bottom < -m.H * 1.2 || top > m.H * 2.2) { if (s.on) { s.on = false; s.release(m); } continue; }
    if (!s.on) { s.on = true; s.draw(m); }
    if (bottom > -40 && top < m.H + 40) s.frame(m, Math.min(1, Math.max(0, -top / Math.max(1, s.height - m.H))), -top);
  }
}

function measure() {
  m.W = root.clientWidth; m.H = innerHeight; m.phone = narrow.matches; m.dpr = Math.min(devicePixelRatio || 1, 2);
  m.pitch = parseFloat(getComputedStyle(root).getPropertyValue("--pitch"));
  for (const s of scenes) { const b = s.el.getBoundingClientRect(); s.top = b.top + scrollY; s.height = b.height; if (s.on) s.release(m); s.on = false; s.size(m); }
  ask();
}
m.measure = measure;

addEventListener("scroll", ask, { passive: true });
let width = 0; addEventListener("resize", () => { if (m.phone && innerWidth === width) return ask(); width = innerWidth; measure(); });  // the address bar of a phone is not a new layout
calm.addEventListener("change", () => { m.calm = calm.matches; measure(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) for (const s of scenes) { if (s.on) s.release(m); s.on = false; } else ask(); });

// ── the hand ──────────────────────────────────────────────────────────────────
// Sideways on any fence. The bars are heavy: they go less far than the finger, so a stride stays readable.
function drag(el, move, done = () => {}) {
  let x = null, y = null;
  el.addEventListener("pointerdown", (e) => { if (e.button) return; x = e.clientX; y = e.clientY; el.setPointerCapture(e.pointerId); });
  el.addEventListener("pointermove", (e) => { if (x === null) return; move(e.clientX - x, e.clientY - y); x = e.clientX; y = e.clientY; });
  for (const t of ["pointerup", "pointercancel"]) el.addEventListener(t, () => { if (x !== null) { x = null; done(); } });
}
for (const el of $$(".rail")) drag(el, (dx) => { m.pulled += dx * 0.4; ask(); });

// Arrow keys push the fence for as long as they are held, at the pace of a gallop.
let push = 0, before = 0;
function walk(now) { if (!push) return; m.pulled -= push * Math.min(50, now - before) * 0.0022 * m.pitch; before = now; ask(); requestAnimationFrame(walk); }
addEventListener("keydown", (e) => {
  if (!["ArrowLeft", "ArrowRight"].includes(e.key) || e.target.matches("input, select, .slats, .window, .film") || e.metaKey || e.altKey) return;
  e.preventDefault(); const was = push; push = e.key === "ArrowRight" ? 1 : -1;
  if (!was) { before = performance.now(); m.pulled -= push * m.pitch / 6; ask(); requestAnimationFrame(walk); }
});
addEventListener("keyup", (e) => { if (e.key.startsWith("Arrow")) push = 0; });
addEventListener("blur", () => { push = 0; });

$(".lift").addEventListener("click", (e) => {
  const on = $(".open .rail").classList.toggle("lifted"); e.currentTarget.setAttribute("aria-pressed", on);
  e.currentTarget.textContent = on ? "Put it back" : "Lift the fence";
});

await document.fonts.ready;
card.show(m.day); pass.show(m);
measure();
if (!m.calm && scrollY < 40) {                         // you arrive walking, and stop
  const t0 = performance.now(), from = m.pitch * 2.6;
  (function arrive(now) { const k = Math.min(1, (now - t0) / 1500), left = from * (1 - k) ** 3; m.coming = left; ask(); if (k < 1) requestAnimationFrame(arrive); })(t0);
}
