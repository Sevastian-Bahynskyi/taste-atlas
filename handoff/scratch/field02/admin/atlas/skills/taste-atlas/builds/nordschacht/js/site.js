// Page glue: header and programme. What the hall shows is js/play.js; the hall itself is js/hall.js and loads after first paint.
import { start } from "../../../kit/js/kit.js";
import { motion } from "../../../kit/js/env.js";
import { walls } from "./wall.js";
import { play } from "./play.js";
start(); walls(); play();

// ---- header: clear over the hall, solid over paper, away while you read down, back when you turn round ----
const top = document.getElementById("top"), dark = [...document.querySelectorAll("[data-over-dark]")];
let lastY = scrollY;
const head = () => {
  const y = scrollY, over = dark.find((q) => { const b = q.getBoundingClientRect(); return b.top <= 40 && b.bottom > 60; });
  over ? (top.dataset.over = "hall") : delete top.dataset.over;
  if (Math.abs(y - lastY) > 6) { y > lastY && y > 200 && !over?.matches(".hall, .end") ? (top.dataset.away = "") : delete top.dataset.away; lastY = y; }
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

// ---- six rows are enough to choose from; the rest are one press away ----
const more = document.getElementById("more"); list.dataset.short = "";
more.addEventListener("click", () => { delete list.dataset.short; more.parentElement.remove(); list.children[6].querySelector("a").focus({ preventScroll: true }); });
