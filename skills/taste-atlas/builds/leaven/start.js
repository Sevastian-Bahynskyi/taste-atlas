// Sign-up in three questions. Each step has its own address, so Back, reload and a second tab all behave.
import form from "../../kit/js/form.js";
import { timeSvg } from "./digits.js";
import { DOUGHS, LIMITS, clock, solve } from "./plan.js";
import { night, nextDoors } from "./state.js";
import { mountTime } from "./time.js";
import { sheet } from "./parts.js";
import { day, jobs, verdict } from "./words.js";

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const memo = { get: (k) => { try { return sessionStorage.getItem(`leaven-${k}`); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(`leaven-${k}`, v); } catch {} } };
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], CODE = "1625";

// ── the way through ──────────────────────────────────────────────────────────────────────────────────────────
const allowed = { email: () => true, known: () => memo.get("email"), code: () => memo.get("email"), bakery: () => memo.get("proved"), done: () => memo.get("bakery") };
function step() { const s = location.hash.slice(1); return allowed[s]?.() ? s : "email"; }
function show(focus = true) {
  const s = step();
  $$("[data-step]").forEach((el) => { el.hidden = el.dataset.step !== s; });
  $(".start-grid").dataset.atStep = s;
  $$("[data-email]").forEach((el) => { el.textContent = memo.get("email") ?? ""; });
  if (s === "code") again();
  if (s === "done") finish();
  if (focus) { const field = $(`[data-step="${s}"] input:not([type=checkbox])`) ?? $(`[data-step="${s}"] h1`); if (field.matches("h1")) field.tabIndex = -1; field.focus({ preventScroll: true }); scrollTo(0, 0); }
}
const go = (s) => { history.pushState(null, "", `#${s}`); show(); };
addEventListener("popstate", () => show()); addEventListener("hashchange", () => show());
document.addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (b) go(b.dataset.go); });

// ── a stand-in for the server ────────────────────────────────────────────────────────────────────────────────
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = false;
async function server(email = "") {
  if (!navigator.onLine) throw new Error("You are offline. What you typed stays here. Try again when you have signal.");
  await wait(email.startsWith("slow@") ? 4000 : 700);
  if (email.startsWith("down@") && !failed) { failed = true; throw new Error("That was us, not you. Nothing is lost. Press the button once more."); }
}

form($("#form-email"), { send: async (data) => {
  const email = data.get("email").trim();
  await server(email); memo.set("email", email);
  setTimeout(() => go(email.startsWith("taken@") ? "known" : "code"), 350);
} });

// the code is typed as raw dough
const code = $("#code"), shown = $(".digits-show");
const drawCode = () => { const v = code.value; shown.innerHTML = [0, 1, 2, 3].map((i) => (v[i] ? timeSvg(v[i], "dough") : `<i class="${i === v.length ? "next" : ""}"></i>`)).join(""); };
code.addEventListener("input", () => { code.value = code.value.replace(/\D/g, "").slice(0, 4); drawCode(); if (code.value.length === 4) $("#form-code").requestSubmit(); });
drawCode();
let tries = 0;
form($("#form-code"), { keep: false, send: async (data) => {
  await server();
  if (data.get("code") !== CODE) { tries++; code.value = ""; drawCode(); throw new Error(tries < 3 ? "That is not the code we sent. Look for the newest mail." : "Three wrong codes. Ask for a new one below, the old one no longer works."); }
  memo.set("proved", "1"); setTimeout(() => go("bakery"), 350);
} });
let ticking = 0;
function again(seconds = 30) {
  const b = $("[data-again]"), note = $("[data-again-in]"); clearInterval(ticking); b.disabled = true;
  const tell = () => { note.textContent = seconds ? `in ${seconds} s` : ""; if (!seconds) { b.disabled = false; clearInterval(ticking); } seconds--; };
  tell(); ticking = setInterval(tell, 1000);
}
$("[data-again]").onclick = () => { tries = 0; again(); $("[data-again-in]").textContent = "Sent."; };

// ── the bakery, filled in from the plan ──────────────────────────────────────────────────────────────────────
const kept = (memo.get("days") ?? "Tue,Wed,Thu,Fri,Sat,Sun").split(",");
$(".days-row").innerHTML = DAYS.map((d) => `<label><input class="sr-only" type="checkbox" name="days" value="${d}" ${kept.includes(d) ? "checked" : ""}>${d}</label>`).join("");
const doors = $("#doors");
form($("#form-bakery"), { send: async (data) => {
  const days = data.getAll("days"), error = $("#days-error");
  error.textContent = days.length ? "" : "Choose at least one morning.";
  if (!days.length) { $("[name=days]").focus(); throw new Error("Choose at least one morning."); }
  await server(); memo.set("bakery", data.get("bakery").trim()); memo.set("days", days.join(",")); setTimeout(() => go("done"), 350);
} });
doors.value = clock(night.value.open, 0);
doors.addEventListener("change", () => { if (doors.validity.valid && doors.value) { const [h, m] = doors.value.split(":").map(Number); night.set({ open: h * 60 + m }); } });
document.addEventListener("click", (e) => { const b = e.target.closest("[data-set]"); if (b) night.set({ [b.dataset.set]: night.value[b.dataset.set] + +b.dataset.by }); });

// ── the plan that is being kept ──────────────────────────────────────────────────────────────────────────────
const ticket = $("[data-ticket]");
ticket.innerHTML = `<p>You open at</p><span data-time="crust">06:30</span><p>so you start mixing at</p><span data-time="dough">22:35</span><ul role="list"></ul><p class="not"></p>`;
const [opening, mixing] = [...ticket.querySelectorAll("[data-time]")].map(mountTime);
function plan() {
  const v = night.value, p = solve(v), said = verdict(v, p);
  opening.set(clock(v.open, 0)); if (p) mixing.set(clock(v.open, p.begin));
  ticket.querySelector("ul").innerHTML = DOUGHS.filter((d) => v.orders[d.id]).map((d) => `<li><span>${d.name}</span><span>${v.orders[d.id]}</span></li>`).join("");
  ticket.querySelector(".not").textContent = said.fits ? `It fits, with ${v.ovens} ${v.ovens === 1 ? "oven" : "ovens"} and ${v.hands} ${v.hands === 1 ? "person" : "people"}.` : `${said.title} You can keep it and mend it later.`;
  $$("[data-of]").forEach((o) => { o.textContent = v[o.dataset.of]; });
  $$("[data-set]").forEach((b) => { const [lo, hi] = LIMITS[b.dataset.set], n = v[b.dataset.set]; b.disabled = b.dataset.by < 0 ? n <= lo : n >= hi; });
}
plan(); night.watch(plan);

// ── done: something to use tonight ───────────────────────────────────────────────────────────────────────────
function finish() {
  const v = night.value, p = solve(v), name = memo.get("bakery");
  $("[data-name]").textContent = name;
  if (!p) return;
  const open = nextBake(v, p), first = new Date(open.getTime() + p.first * 60000);
  $("[data-next]").textContent = `The first job is on ${day(first)} at ${clock(v.open, p.first)}: ${p.feed ? "feed the leaven" : "start mixing"}. Doors open on ${day(open, { weekday: "long", day: "numeric", month: "long" })} at ${clock(v.open, 0)}.`;
  $("[data-sheet]").innerHTML = sheet(p, v.open, `${name.replace(/[<&]/g, "")}<br>${day(open, { weekday: "long", day: "numeric", month: "long" })}`);
}
function nextBake(v, p) {
  const open = nextDoors(v.open, p.first), days = (memo.get("days") ?? "").split(",").filter(Boolean);
  for (let i = 0; i < 7 && days.length && !days.includes(DAYS[(open.getDay() + 6) % 7]); i++) open.setDate(open.getDate() + 1);
  return open;
}
$("[data-print]").onclick = () => print();
$("[data-calendar]").onclick = () => {                          // a plain .ics: works in every calendar, needs no account
  const v = night.value, p = solve(v), open = nextBake(v, p), two = (n) => String(n).padStart(2, "0");
  const stamp = (min) => { const d = new Date(open.getTime() + min * 60000); return `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}T${two(d.getHours())}${two(d.getMinutes())}00`; };
  const events = jobs(p, v.open).map((j, i) => ["BEGIN:VEVENT", `UID:${stamp(j.from)}-${i}@leaven`, `DTSTAMP:${stamp(0)}`, `DTSTART:${stamp(j.from)}`, "DURATION:PT5M", `SUMMARY:${j.job} ${j.what}`.replace(/,/g, "\\,"), `DESCRIPTION:Person ${j.person}. ${j.note}`.replace(/,/g, "\\,"), "END:VEVENT"].join("\r\n"));
  const file = new Blob([["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Leaven//Night//EN", ...events, "END:VCALENDAR", ""].join("\r\n")], { type: "text/calendar" });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(file), download: "tonight.ics" }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
show(false);
