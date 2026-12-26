import { Score } from "./score.js";
import { live } from "./time.js";
import { measure, fit } from "./fit.js";
import { numberAct } from "./number.js";
import { turnAct } from "./turn.js";
import { relayAct } from "./relay.js";
import { planner } from "./plan.js";
import { lastScreen } from "./mine.js";

const root = document.documentElement;

// The channel knob, as on the armrest of a conference seat.
const colour = document.querySelector('meta[name="theme-color"]');
document.querySelectorAll('input[name="channel"]').forEach(r => r.addEventListener("change", () => {
  if (r.value === "both") delete root.dataset.channel; else root.dataset.channel = r.value;
  colour.content = getComputedStyle(root).getPropertyValue("--g").trim();
}));

const font = '760 50px "Science Gothic"';
await Promise.race([document.fonts.load(font), new Promise(r => setTimeout(r, 4000))]);

const scores = live ? [...document.querySelectorAll(".both")].map(b => new Score(b)) : [];
const parts = [numberAct(() => wake()), turnAct(), relayAct(() => wake()), planner(), lastScreen()];

// headings that fill the page, set in their own letters so they can be read and copied
const lines = [...document.querySelectorAll("[data-fit] > span")].map(el => ({ el, word: { text: el.textContent, wt: 900, mod: 1 } }));
function fitHeadings() {
  measure(lines.map(l => l.word));
  for (const { el, word } of lines) {
    const box = getComputedStyle(el.parentElement), room = el.parentElement.clientWidth - parseFloat(box.paddingLeft) * 2;
    el.style.fontStretch = fit([word], room / parseFloat(box.fontSize), 1).stretch[0] * .995 + "%";
  }
}

let width = 0, height = 0;
function layout() {
  // on a phone the address bar changes the height all the time: only a real change counts
  if (root.clientWidth === width && Math.abs(innerHeight - height) < 160) return;
  width = root.clientWidth; height = innerHeight;
  scores.forEach(s => s.layout(width, height));
  parts.forEach(p => p.layout());
  fitHeadings();
  wake();
}

// The opening speaks by itself, one line a second, until the first window is full. Three lines have been said when you come in.
const open = scores[0];
let born = performance.now();
let first = true, asleep = true;
function frame(now) {
  asleep = true;
  let more = false;
  if (open) {
    const until = height - open.el.offsetTop, t = (now - born) / 1000;
    open.clock = Math.min((3 + t) * open.lead, until);
    if (first) { // the first three lines were said one, two and three seconds ago
      open.speaker.slice(0, 3).forEach((r, i) => { r.say(r.words.length, now - (3 - i) * 1000, true); });
    }
    if (open.clock < until && scrollY < height) more = true;
  }
  for (const s of scores) if (s.tick(now, height, first && s !== open)) more = true;
  for (const p of parts) if (p.tick?.(now)) more = true;
  dress();
  first = false;
  if (more) wake();
}
// the bar takes the ground of the scene under it
const bar = document.querySelector(".top"), grounds = [...document.querySelectorAll("main > *, .mine")];
function dress() {
  const under = grounds.find(g => g.getBoundingClientRect().bottom > bar.offsetHeight + 1);
  bar.dataset.ground = under?.classList.contains("flip") ? "flip-" + under.dataset.act : under?.dataset.ground ?? "";
}
function wake() { if (asleep) { asleep = false; requestAnimationFrame(frame); } }

layout();
document.fonts.ready.then(() => document.body.classList.add("ready"));
addEventListener("scroll", live ? wake : dress, { passive: true });
addEventListener("resize", layout);

// "Hear it again" takes all words back and starts the speech from the beginning.
document.querySelector('.small a[href="#start"]').addEventListener("click", e => {
  if (!live) return;
  e.preventDefault();
  scrollTo({ top: 0, behavior: "instant" });
  scores.forEach(s => s.hush());
  born = performance.now(); first = true; wake();
  document.querySelector(".mark").focus({ preventScroll: true });
});
document.addEventListener("visibilitychange", wake);
