// Page glue: header, programme order, the ninety-second paragraph. The hall itself is js/hall.js and loads after first paint.
import { start } from "../../../kit/js/kit.js";
import { motion } from "../../../kit/js/env.js";
import { walls } from "./wall.js";
start(); walls();
// the scene waits for the first paint; without WebGL the still pictures simply stay
const scene = () => import("./play.js").then((m) => m.play()).catch((e) => console.warn("hall: no live scene", e));
"requestIdleCallback" in window ? requestIdleCallback(scene, { timeout: 1200 }) : setTimeout(scene, 300);

// ---- header: clear over the hall, solid over paper, away while you read down, back when you turn round ----
const top = document.getElementById("top"), hall = document.querySelector(".hall"), end = document.querySelector(".end");
let lastY = scrollY;
const head = () => {
  const y = scrollY, over = (el) => el && el.getBoundingClientRect().top <= 40 && el.getBoundingClientRect().bottom > 60;
  over(hall) || over(end) ? (top.dataset.over ??= "hall") : delete top.dataset.over;
  if (Math.abs(y - lastY) > 6) { y > lastY && y > 200 && !over(hall) ? (top.dataset.away = "") : delete top.dataset.away; lastY = y; }
};
addEventListener("scroll", head, { passive: true }); head();

// ---- programme: by date or by echo ----
const list = document.getElementById("list");
document.querySelector(".sort")?.addEventListener("change", (e) => {
  const rows = [...list.children], key = e.target.value === "echo" ? (r) => -parseFloat(r.querySelector(".rings").style.getPropertyValue("--echo")) : (r) => r.querySelector("time").dateTime;
  const put = () => list.append(...rows.sort((a, b) => (key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0)));
  if (motion.reduced || !document.startViewTransition) return put();
  rows.forEach((r) => (r.style.viewTransitionName = r.id));
  document.startViewTransition(put).finished.finally(() => rows.forEach((r) => (r.style.viewTransitionName = "")));
});

// ---- the ride: every word lights up when you would be there ----
const ride = document.getElementById("ride"), text = document.getElementById("ride-text"), go = document.getElementById("ride-go"), clock = document.getElementById("ride-clock");
let words, timer = 0, from = 0;
const RIDE = 90;
function prepare() {
  const parts = text.textContent.trim().split(/\s+/), weight = parts.map((w) => 2 + w.length + (/[.:?]$/.test(w) ? 9 : /,$/.test(w) ? 4 : 0)), sum = weight.reduce((a, b) => a + b);
  const spoken = Object.assign(document.createElement("span"), { className: "sr-only", textContent: text.textContent.trim() }), shown = document.createElement("span"); shown.ariaHidden = "true"; text.replaceChildren(spoken, shown); let t = 0;
  words = parts.map((w, i) => { const s = document.createElement("span"); s.textContent = w; shown.append(s, " "); const at = (t / sum) * RIDE; t += weight[i]; return { s, at }; });
}
const label = (t) => (go.firstElementChild.textContent = t);
function stop(done) { clearInterval(timer); timer = 0; delete ride.dataset.riding; label(done ? "Ride again" : "Read it at lift speed"); clock.textContent = done ? "90 s" : ""; }
go.addEventListener("click", () => {
  if (timer) return stop(false);
  words ?? prepare(); words.forEach((w) => w.s.classList.remove("lit")); ride.dataset.riding = ""; label("Stop the lift"); from = performance.now();
  const step = () => { const t = (performance.now() - from) / 1000; clock.textContent = `${Math.min(RIDE, Math.floor(t))} s`; for (const w of words) w.s.classList.toggle("lit", w.at <= t); if (t >= RIDE) stop(true); };
  step(); timer = setInterval(step, 100);
});
