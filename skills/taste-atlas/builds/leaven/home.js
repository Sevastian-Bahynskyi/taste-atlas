import { clock, remedies, solve, span } from "./plan.js";
import { night, nextDoors } from "./state.js";
import { mountNight } from "./night.js";
import { mountTime } from "./time.js";
import { decks, loaves, sheet } from "./parts.js";
import { day, verdict } from "./words.js";

const $ = (s, root = document) => root.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const fixes = $("[data-verdict=fixes]"), written = new Map();          // a time is turned into bread the first time it is needed
const say = (key, text) => $$(`[data-text="${key}"]`).forEach((el) => { el.textContent = text; });
const write = (key, text) => $$(`[data-at="${key}"]`).forEach((el) => { if (!written.has(el)) written.set(el, mountTime(el)); written.get(el).set(text); });

function show(value) {
  const plan = solve(value), v = verdict(value, plan);
  say("open", clock(value.open, 0)); write("open", clock(value.open, 0)); if (plan) write("begin", clock(value.open, plan.begin));
  $("[data-verdict=title]").textContent = v.title; $("[data-verdict=text]").textContent = v.text + (v.more ? ` And ${v.more} more ${v.more === 1 ? "problem" : "problems"}.` : "");
  later(value, v);
  clearTimeout(rest); rest = setTimeout(() => below(value, plan), 30);
}
// The page under the planner may follow a moment later: nobody can see both at once.
let rest = 0;
function below(value, plan) {
  $("[data-decks]").innerHTML = decks(plan, value.open);
  if (!plan) return;
  const at = (min) => clock(value.open, min);
  write("firstBake", at(Math.min(...plan.loads.map((l) => l.bake.from)))); write("firstCut", at(Math.min(...plan.loads.map((l) => l.cut)))); write("feed", at(plan.first));
  const doors = nextDoors(value.open, plan.first), first = new Date(doors.getTime() + plan.first * 60000), away = Math.round((first - Date.now()) / 60000);
  $("[data-sheet]").innerHTML = sheet(plan, value.open, `${day(doors, { weekday: "long", day: "numeric", month: "long" })}<br>${plan.total} pieces, ${plan.loads.length} loads`);
  say("now", plan.feed ? "Feed the leaven." : "Start here.");
  say("nowline", `${plan.feed ? "That is where the night begins" : "That is the first job of the night"}, ${away < 60 ? `${away || 1} minutes from now` : away < 720 ? `${span(Math.round(away / 5) * 5)} from now` : `on ${day(first)}`}. Everything after it is already worked out.`);
}
// Looking for a way out takes a dozen more nights, so it waits until the picture has been drawn.
let waiting = 0;
function later(value, v) {
  clearTimeout(waiting);
  if (v.fits) { fixes.replaceChildren(); return; }
  waiting = setTimeout(() => {
    const ways = solve(value) ? remedies(value) : [];
    fixes.replaceChildren(...ways.map((w) => { const b = document.createElement("button"); b.className = "btn"; b.dataset.variant = "outline"; b.innerHTML = `<span>${w.label}</span>`; b.onclick = () => night.set(w.change); return b; }));
    if (!ways.length) fixes.textContent = "No single change saves this night. Take something off the list.";
  }, 180);
}

show(night.value); night.watch(show);
setTimeout(() => mountNight($("[data-night]"), { readout: $("[data-readout]") }));   // its own task, so the first tap is never kept waiting
document.addEventListener("click", (e) => { const b = e.target.closest("[data-open]"); if (b) night.set({ open: night.value.open + +b.dataset.open }); });
$("[data-reset]").onclick = () => night.reset();
$("[data-print]").onclick = () => print();
$("[data-share]").onclick = async ({ currentTarget: b }) => { const url = night.link(); try { await navigator.clipboard.writeText(url); b.firstElementChild.textContent = "Copied"; } catch { prompt("Copy this link", url); } setTimeout(() => { b.firstElementChild.textContent = "Copy a link to it"; }, 1600); };

const late = $("#late"), list = $(".loaves"), wait = () => { $("[for=late] output, output[for=late]").textContent = `${late.value} minutes`; list.innerHTML = loaves(+late.value); };
late.oninput = wait; wait();
