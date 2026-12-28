// Ties it together: one hour, one sea level, one page.
//
//   tide.js    how high the sea stands at an hour       light.js   what the sun does
//   ground.js  how high the page lies at a spot         print.js   the words as a picture
//   objects.js hut, shells, inn, roof                   water.js   the scene (flat.js without WebGL)
//   tape.js    the control                              booking.js the form

import { level, dry, crossings, turns, lastHigh, nextLow, ROAD, HOUR, DAY } from "./tide.js";
import { light, isLight, partOfDay } from "./light.js";
import { survey, shape, lowest } from "./ground.js";
import { readWords } from "./print.js";
import { things, guest } from "./objects.js";
import { startWater, load } from "./water.js";
import { startFlat } from "./flat.js";
import { makeTape } from "./tape.js";
import { makeBooking, calendar, TRIP } from "./booking.js";
import { ROOMS } from "./rooms.js";
import { clock, day, longDay, midnight, metres, many, span } from "./words.js";

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const page = $("#page"), canvas = () => $("#sea canvas"), html = document.documentElement;
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const ask = new URLSearchParams(location.search);                    // ?hour=2026-12-26T14:20 opens at that hour; ?flat and ?plain force the simpler versions
const base = new URL("../img/", import.meta.url).href;
if (ask.has("keep")) canvas().dataset.keep = "1";

// ---- the hour ------------------------------------------------------------------

const now = ask.has("hour") ? Date.parse(ask.get("hour") + "Z") : Date.now();
const first = crossings(now - 3 * HOUR, now + 3 * DAY).filter((c) => c.to > now), open = first.find((c) => isLight((c.from + c.to) / 2)) || first[0];
let hour = ask.has("hour") ? now : (nextLow(open.dry.from) || { t: now }).t;      // the middle of the next dry road in daylight
let sea = level(hour), rate = 0;                                     // what the water shows, and how fast it moves for the eye
let glide = null, booked = null, late = null, touched = performance.now();
let ground = null, scene = null, box = null, clockTime = 3, last = 0, raf = 0, wantFrame = true, finger = [0, 0, 0, 1], dpr = 1, slow = 0;

const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
/** Take the page to another hour. Under a tide's length the sea goes there; further off it just changes height. */
function go(to, seconds, then) {
  tape.stop(); seconds ??= Math.min(5, 1.1 + Math.abs(to - hour) / HOUR * 0.32);
  if (calm.matches) { glide = null; set(to); then?.(); return; }
  glide = { from: hour, to, sea0: sea, start: performance.now(), ms: seconds * 1000, far: Math.abs(to - hour) > 13.5 * HOUR, then }; wake();
}
function set(t, s = level(t)) { hour = t; sea = s; tape.set(t); settle(); wake(); }
let settling = 0;
function settle() { clearTimeout(settling); buttons(); settling = setTimeout(liveWords, 160); }

// ---- the control -----------------------------------------------------------------

const tape = makeTape($("#tide"), { start: hour, onHour: (t) => { glide = null; touched = performance.now(); set(t); }, onSea: (what, t) => (what === "to" ? go(t) : press()) });

/** Words in view that the sea has covered: the lowest of them, or null. */
function covered() {
  if (!ground) return null; const y = scrollY, end = y + innerHeight - 90; let low = null;
  for (const b of ground.banks) { const seen = Math.min(end, b.y + b.h) - Math.max(y, b.y); if (seen < Math.min(b.h, 160) * 0.4) continue; if (b.low < sea + 0.03 && (low === null || b.low < low)) low = b.low; }
  return low;
}
/** The next time the sea stands well under a height. */
function dryAgain(h) { const x = dry(hour, hour + 40 * DAY, h - 0.03).find((d) => d.to - d.from > 40 * 6e4); if (!x) return null; const low = nextLow(x.from) || { t: x.from }; return { from: x.from, stand: low.t < x.to ? low.t : (x.from + x.to) / 2 }; }
let plan = null;
function buttons() {
  if (glide?.custom) return;                                         // a flood for show: the hour has not changed
  const low = plain ? null : covered();
  if (low !== null) { plan = dryAgain(low); if (plan) { const soon = plan.from - hour < 14 * HOUR; const text = soon ? `Dry at ${clock(plan.from)}` : `Dry on ${day(plan.from)}`; tape.label(text, soon ? text : `Dry ${day(plan.from).slice(4)}`, `These words are under water. Go to ${longDay(plan.from)}, ${clock(plan.from)}, when they are dry.`); } }
  else { const up = turns(hour, hour + 26 * HOUR).find((x) => x.high && x.t - hour > 1.2 * HOUR); plan = { stand: up.t }; tape.label(plain ? "Go to high water" : "Let the sea in", plain ? "High water" : "Sea in", `Go to high water at ${clock(up.t)}`); }
  for (const el of $$("[data-high] [data-ui]")) { const u = ground && (!plain && html.classList.contains("sea")) && el.dataset.low < sea; el.classList.toggle("under", !!u); }
}
const press = () => plan && go(plan.stand);
/** Make sure a block can be read: if it is under water, let the sea out. */
function dryOut(el) { const b = ground?.banks.filter((x) => el.contains(x.el) || x.el.contains(el)).reduce((m, x) => (m && m.low < x.low ? m : x), null); if (b && b.low < sea + 0.03) { const d = dryAgain(b.low); if (d) go(d.stand); } }

// ---- words that follow the hour ----------------------------------------------------

const said = new Map();
function say(el, text) { if (!el || said.get(el) === text) return; said.set(el, text); el.textContent = text; if (scene && !scene.flat && html.classList.contains("sea")) { const r = el.getBoundingClientRect(), y = r.top + scrollY; dirty = [Math.min(dirty?.[0] ?? 1e9, y - 60), Math.max(dirty?.[1] ?? 0, y + r.height + 60)]; } }
let dirty = null;
function liveWords() {
  const d0 = midnight(hour), list = crossings(d0, d0 + DAY), low = turns(hour - 13 * HOUR, hour + 13 * HOUR).filter((x) => !x.high).sort((a, b) => Math.abs(a.t - hour) - Math.abs(b.t - hour)), out = turns(d0, d0 + DAY).filter((x) => !x.high), best = Math.min(...out.map((x) => x.level)), high = Math.max(...turns(d0, d0 + DAY).filter((x) => x.high).map((x) => x.level));
  const hours = list.map((c) => `${clock(c.from)} to ${clock(c.to)}`).join(" and from ");
  say($("#today"), list.length ? `On ${day(hour)} you can cross from ${hours}.` : `On ${day(hour)} the road does not dry. Nobody comes and nobody leaves.`);
  const again = dry(hour - 7 * HOUR, hour + 20 * HOUR).find((x) => x.to > hour);
  say($("#lowline"), again ? `These words lie as high as the lowest stone. On this tide both are dry from ${clock(again.from)} to ${clock(again.to)}.` : "These words lie as high as the lowest stone. The sea reaches both at the same minute.");
  for (const li of $$("#catch li")) { const at = +li.dataset.at; let text;
    if (best < at) text = `On the menu on ${day(hour)}.`; else { const x = turns(hour, hour + 40 * DAY).find((y) => !y.high && y.level < at); text = x ? `Not on ${day(hour)}. Next on ${day(x.t)}.` : `Not on ${day(hour)}.`; } say($(".when", li), text); }
  roomWords(high);
  if (dirty) { scene.reprint(readWords(page), ...dirty); dirty = null; wake(); }
  if (calm.matches && scene && !scene.flat) { for (let i = 0; i < 9; i++) paint(0.05); }      // no loop runs here, so let the foam gather before the picture stands still
}

// ---- the rooms ---------------------------------------------------------------------

let room = ROOMS[0];
$("#plan").innerHTML = ROOMS.map((r) => `<button type="button" data-ui data-room="${r.id}" aria-pressed="${r === room}" style="left:${r.box[0]}%;top:${(r.box[1] / 114) * 100}%;width:${r.box[2]}%;height:${(r.box[3] / 114) * 100}%"><span>${r.name.replace(/^The |Room$/g, (w) => `<i>${w}</i>`)}</span></button>`).join("");
$("#room").innerHTML = `<h3></h3><p class="text"></p><p class="tide"></p><p class="cost"></p><p data-ui><a class="btn quiet" href="#book" data-take>Take this room</a></p>`;
function roomWords(high = Math.max(...turns(midnight(hour), midnight(hour) + DAY).filter((x) => x.high).map((x) => x.level))) {
  const gap = room.door - high;
  say($("#room h3"), room.name); say($("#room .text"), room.text); say($("#room .tide"), `At high water on ${day(hour)} the sea stands ${metres(gap)} below this door.`); say($("#room .cost"), `£${room.price} a night with dinner and breakfast. Sleeps ${room.sleeps}.`);
}
$("#plan").addEventListener("click", (e) => { const b = e.target.closest("[data-room]"); if (!b) return; room = ROOMS.find((r) => r.id === b.dataset.room); $$("[data-room]").forEach((x) => x.setAttribute("aria-pressed", x === b)); roomWords(); liveWords(); });

// ---- late --------------------------------------------------------------------------

const lateOut = $("#late-out");
$(".lateness").addEventListener("click", (e) => {
  const b = e.target.closest("[data-late]"); if (!b) return; $$("[data-late]").forEach((x) => x.setAttribute("aria-pressed", x === b));
  const c = crossings(midnight(hour) - DAY, midnight(hour) + 3 * DAY).find((x) => x.to > hour - 3 * HOUR) || open, min = +b.dataset.late, t = min ? c.to + min * 6e4 : c.to - 20 * 6e4, d = level(t) - ROAD; late = { min, t, d };
  lateOut.innerHTML = min ? `At ${clock(t)} the water stands ${metres(d)} over the lowest stone. ${d > 0.3 ? "" : "It is still rising. "}<a href="https://www.gov.uk/government/news/driving-complacency-74-of-drivers-would-risk-life-in-flood-water">Just 30 cm of moving water can float a car</a>, says the Environment Agency.` : `At ${clock(t)} the road is dry, and you are over in ten minutes. We close it at ${clock(c.to)}, half an hour before the sea is back.`;
  relay(); go(t); });

/** Where the car (or the walker) is at this hour. */
function traveller() {
  if (!ground) return null; const g = ground, s = g.small ? 0.62 : 1.05; let y, drift = 0;
  const on = (y, up) => { const dx = g.roadX(y + 6) - g.roadX(y - 6), lane = g.half * 0.46 * (up ? 1 : -1); return { x: g.roadX(y) + lane, y, a: up ? Math.atan2(-dx, 12) : Math.atan2(dx, -12), s }; };
  if (booked) {
    const m = TRIP[booked.way] * 6e4, y0 = g.small ? 560 : 430; let k = (hour - booked.overAt) / m;
    if (k >= -0.6 && k <= 1) return on(y0 + (g.roadEnd - y0) * Math.max(0, k)); k = (hour - booked.backAt) / m; if (k >= 0 && k <= 1.2) return on(g.roadEnd + (y0 - g.roadEnd) * Math.min(1, k), true); return null;
  }
  const h = $("#hut").getBoundingClientRect(), hy = h.top + scrollY + h.height * 0.36;
  if (late) { const c = on(hy); drift = Math.max(0, sea - ROAD - 0.3); return { ...c, x: c.x - Math.min(ground.small ? 16 : 90, drift * 70) + Math.sin(clockTime * 0.8) * Math.min(4, drift * 9), y: c.y + Math.min(30, drift * 24), a: c.a + Math.min(1.1, drift * 0.9) + Math.sin(clockTime * 0.6) * Math.min(0.07, drift * 0.2) }; }
  const c = crossings(hour - 6 * HOUR, hour + HOUR).find((x) => hour >= x.from && hour <= x.to); if (!c) return null;
  return on(120 + (g.roadEnd - 120) * ((hour - c.from) / (c.to - c.from)));
}

// ---- booking -------------------------------------------------------------------------

const booking = makeBooking({ now, onHour: (t) => go(t, 1.6), onDone: arrive });
document.addEventListener("click", (e) => { if (e.target.closest("[data-take]")) booking.setRoom(room.id); });
$("#form").addEventListener("change", (e) => { if (e.target.name === "room") { room = ROOMS.find((r) => r.id === e.target.value); $$("[data-room]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.room === room.id)); liveWords(); } });
const nameEl = $("#your-name");
function writeName(b) {
  const parts = b.name.split(/\s+/), text = b.name.length > 11 ? parts[0].slice(0, 14) : b.name; nameEl.textContent = text;
  const h = nameEl.parentElement; h.style.fontSize = ""; const w = nameEl.getBoundingClientRect().width || nameEl.offsetWidth, room = page.clientWidth * (innerWidth < 760 ? 0.85 : 0.84) - h.getBoundingClientRect().left; if (w > room) h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) * room) / w + "px";   // a long name is written smaller, clear of the road
  $("#your-over").textContent = `${longDay(b.overAt)}: leave the mainland at ${clock(b.overAt)}, ${b.way === "car" ? "by car" : "on foot"}, ${partOfDay(b.overAt)}. The road closes behind you at ${clock(b.over.to)}.`;
  $("#your-back").textContent = `${longDay(b.backAt)}: leave the island at ${clock(b.backAt)}. In between lie ${many(b.nights, "night")} in ${b.room.name.replace("The", "the")} for £${b.total}, and the sea shuts the road ${many(b.shut, "time")}.`;
}
/** The sea comes over the whole page, takes the old name out of the sand, and leaves yours. */
function arrive(b) {
  const swap = () => { booked = b; late = null; $("#opening").hidden = true; $("#yours").hidden = false; writeName(b); scene?.sprite(guest(b.way)); scrollTo(0, 0); relay(); };
  const settleDown = () => { $("#yours h2").focus({ preventScroll: true }); };
  if (!scene || calm.matches || scene.flat) { swap(); set(b.overAt); settleDown(); return; }
  tape.stop(); const from = sea; glide = { start: performance.now(), ms: 2300, custom: (k) => { sea = from + (9.5 - from) * ease(k); }, then() {
    swap(); hour = b.overAt; tape.set(hour); const end = level(hour);
    glide = { start: performance.now() + 250, ms: 5200, custom: (k) => { const e = 1 - Math.pow(1 - k, 2.2); sea = 5.6 + (end - 5.6) * e; }, then() { set(b.overAt); settleDown(); } }; sea = 5.6; wake(); } }; wake();
}
$("#play").addEventListener("click", () => { const high = turns(booked.over.to, booked.over.to + 8 * HOUR).find((x) => x.high); go(high.t, 11); });
$("#ics").addEventListener("click", () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([calendar(booked)], { type: "text/calendar" })); a.download = "low-water-crossings.ics"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); });
$("#again").addEventListener("click", () => { booked = null; $("#opening").hidden = false; $("#yours").hidden = true; scene?.sprite(guest("car")); relay(); jump($("#book")); });

// ---- contents, jumps, plain mode ----------------------------------------------------------

const PLACES = [["#roof", "The telephone, on the roof", 11], ["#late", "The hut, if you are late", 7], ["#book", "Choose a crossing", 6.2], ["#rooms", "Five rooms", 5.8], ["#cross", "The way over", 3.4], ["#table", "What the kitchen finds", 2.9], ["#top", "The name of the inn", 2.2]];
const dialog = $("#heights");
$("[data-open=heights]").addEventListener("click", () => {
  $("ol", dialog).innerHTML = PLACES.map(([href, name, h]) => `<li><a href="${href}"><b>${name}</b><span>${h.toFixed(1)} m</span><i>${h > 5.6 ? "always dry" : h > sea ? "dry now" : `under ${metres(sea - h)} of water`}</i></a></li>`).join("");
  dialog.showModal(); });
dialog.addEventListener("click", (e) => { if (e.target === dialog || e.target.closest("[data-close]")) dialog.close(); });
function jump(el) { const y = el.getBoundingClientRect().top + scrollY; scrollTo({ top: el.id === "top" ? 0 : y + parseFloat(getComputedStyle(el).paddingTop) * 0.6, behavior: "instant" }); if (!el.hasAttribute("tabindex")) el.tabIndex = -1; el.focus({ preventScroll: true }); requestAnimationFrame(() => dryOut(el.id === "top" ? $("#opening") : el)); }
document.addEventListener("click", (e) => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const el = $(a.getAttribute("href")); if (!el) return; e.preventDefault(); if (dialog.open) dialog.close(); history.replaceState(null, "", a.getAttribute("href")); jump(el); });
document.addEventListener("focusin", (e) => { if (e.target.matches?.(".say a, .say button, #room a, .number a")) dryOut(e.target); });

const plainButton = $("#plain"), store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const forced = matchMedia("(forced-colors: active)").matches;            // the reader has chosen the colours: words only, no picture
let plain = ask.has("plain") || store.get("low-water-plain") === "1" || forced;
plainButton.addEventListener("click", () => { plain = !plain; store.set("low-water-plain", plain ? "1" : "0"); stopScene(); mode(); startScene(); });
function mode() { html.classList.toggle("plain", plain); plainButton.setAttribute("aria-pressed", plain); plainButton.textContent = plain ? "Bring the sea back" : "No water"; }

// ---- the scene -----------------------------------------------------------------------------

function layout() {
  const root = page; ground = shape(survey(root)); for (const b of ground.banks) b.low = b.el.id === "plan" ? 9 : lowest(ground, b.el, root);
  for (const el of $$("[data-high] [data-ui]")) el.dataset.low = lowest(ground, el, root).toFixed(2);
}
function measure() { const small = innerWidth < 760, pad = small ? 60 : 40, h = Math.min(page.offsetHeight, (small ? Math.max(innerHeight, screen.height * 0.9 || 0) : innerHeight) + pad * 2); box = { w: page.clientWidth, h: Math.ceil(h), pad }; }
function relay() {
  if (!scene) return; measure(); layout();
  scene.lay(ground, scene.flat ? [] : readWords(page), things(page, ground), dpr); scene.size(box.w, box.h, dpr); buttons(); wake();
}
/** Remembers that the scene was open, in case the browser has to close the page for its memory. */
function flag(v) { try { if (v) sessionStorage.setItem("low-water-open", v); return sessionStorage.getItem("low-water-open"); } catch { return null; } }
let starting = null;
async function startScene() {
  if (forced) { html.classList.remove("js"); return; }
  if (scene || starting) return starting;
  return (starting = (async () => {
    await Promise.race([document.fonts.load('800 20px "National Park"', "Low").then(() => document.fonts.ready), new Promise((r) => setTimeout(r, 2500))]);
    liveWords(); layout(); buttons();
    const small = innerWidth < 760; dpr = +ask.get("dpr") || Math.min(devicePixelRatio || 1, small ? 2 : 1.5);
    const killed = flag() === "1" && !ask.has("hour");       // the browser closed us last time: use the light version
    try { if (plain || ask.has("flat") || killed) throw new Error("flat"); const c = canvas(); scene = await startWater(c, base); flag("1"); c.addEventListener("webglcontextlost", (e) => { e.preventDefault(); if (scene && !scene.flat) { stopScene(); if (!document.hidden) startScene(); } }); }
    catch (e) { if (e.message !== "flat") console.info("Low Water: drawing without WebGL.", e.message); fresh(); scene = startFlat(canvas(), plain); }
    measure(); layout(); relay(); scene.sprite(guest(booked?.way || "car")); html.classList.add(scene.flat ? "flat" : "sea"); html.classList.remove("js"); starting = null; liveWords(); buttons(); wake();
  })());
}
function fresh() { const c = canvas(), n = document.createElement("canvas"); if (c.dataset.keep) n.dataset.keep = "1"; c.replaceWith(n); }
function stopScene() { cancelAnimationFrame(raf); raf = 0; scene?.stop(); scene = null; fresh(); html.classList.remove("sea", "flat", "js"); if (ground) for (const b of ground.banks) b.el.style.opacity = ""; buttons(); }

/** Hours since the sea stood over a height, for wet sand and pools. */
function since(t, s) { const top = lastHigh(t); return (h) => { if (h > top.level && h > s) return 40; if (s > h) return 0; let a = top.t, b = t; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (level(m) > h) a = m; else b = m; } return (t - a) / HOUR; }; }

function seaInView() { if (!ground) return false; const g = ground, a = Math.max(0, Math.floor(scrollY / g.cell)), b = Math.min(g.ny - 1, Math.ceil((scrollY + innerHeight) / g.cell)); for (let j = a; j <= b; j += 3) for (let i = 0; i < g.nx; i += 4) if (g.data[(j * g.nx + i) * 4] < sea + 0.05) return true; return false; }
function wake() { wantFrame = true; if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
let skip = false;
function paint(dt) {
  clockTime += dt; const y = Math.max(0, Math.min(page.offsetHeight - box.h, scrollY - box.pad)); canvas().style.transform = `translate3d(0,${y}px,0)`;
  scene.draw({ y, level: sea, rate: Math.max(-1.6, Math.min(1.6, rate)), time: clockTime, dt, light: light(hour), since: since(hour, sea), touch: finger, car: traveller() }); finger = [0, 0, 0, 1];
  if (scene.flat) fade();
}
function frame(n) {
  raf = 0; const dt = Math.min(0.05, Math.max(0.001, (n - last) / 1000)), before = sea;
  if (glide) { const g = glide, k = Math.min(1, Math.max(0, (n - g.start) / g.ms));
    if (g.custom) { g.custom(k); buttons(); } else { const e = ease(k); hour = g.from + (g.to - g.from) * e; sea = g.far ? g.sea0 + (level(g.to) - g.sea0) * e : level(hour); if (g.far && k < 1) tape.set(hour); else { tape.set(hour); } buttons(); }
    if (k >= 1) { if (glide === g) glide = null; if (!g.custom) settle(); g.then?.(); } }
  const moving = !!glide || Math.abs(before - sea) > 1e-5; if (moving) touched = n;
  if (scene) {
    const wet = !scene.flat && !calm.matches && seaInView();
    // nobody is touching anything: half the pictures are enough
    skip = wet && !moving && n - touched > 5000 && n - lastScroll > 1200 ? !skip : false;
    if (!skip && (wantFrame || wet || moving)) {
      last = n; rate += ((sea - before) / dt - rate) * 0.35; if (Math.abs(rate) < 1e-4) rate = 0;
      const t0 = performance.now(); paint(dt); wantFrame = false;
      // too slow for this machine: fewer dots, same picture
      if (!ask.has("dpr") && !scene.flat && wet) { slow = slow * 0.95 + (Math.max(dt * 1000, performance.now() - t0) > 27 ? 1 : 0) * 0.05; if (slow > 0.72 && dpr > 0.8) { slow = 0; dpr = Math.max(0.75, dpr * 0.78); scene.size(box.w, box.h, dpr); } }
    }
    if ((wet || moving) && !document.hidden && !raf) raf = requestAnimationFrame(frame);
  } else { last = n; if (glide) raf = requestAnimationFrame(frame); }
}
function fade() { for (const b of ground.banks) b.el.style.opacity = plain ? "" : Math.max(0.04, Math.min(1, 1.05 - (sea - b.low) * 1.7)).toFixed(2); }

// ---- the visitor --------------------------------------------------------------------------------

let lastScroll = 0, px = 0, py = 0, tick = 0;
addEventListener("scroll", () => { lastScroll = performance.now(); wake(); clearTimeout(tick); tick = setTimeout(buttons, 120); }, { passive: true });
page.addEventListener("pointermove", (e) => { const d = Math.hypot(e.clientX - px, e.clientY - py); px = e.clientX; py = e.clientY; if (d > 2 && d < 200) { finger = [e.clientX, e.clientY + scrollY, Math.min(0.05, d * 0.0022), ground?.small ? 9 : 13]; touched = performance.now(); } }, { passive: true });
page.addEventListener("pointerdown", (e) => { finger = [e.clientX, e.clientY + scrollY, 0.22, ground?.small ? 12 : 18]; touched = performance.now(); }, { passive: true });
let width = innerWidth, resizing = 0;
new ResizeObserver(() => { clearTimeout(resizing); resizing = setTimeout(() => { if (page.clientWidth === width && ground && page.offsetHeight === ground.H && !(innerWidth >= 760 && box && Math.abs(innerHeight + box.pad * 2 - box.h) > 2)) return; width = page.clientWidth; relay(); }, 180); }).observe(page);
addEventListener("resize", () => { clearTimeout(resizing); resizing = setTimeout(() => { if (innerWidth < 760 && page.clientWidth === width) return; width = page.clientWidth; relay(); }, 180); });
let away = 0;
document.addEventListener("visibilitychange", () => { clearTimeout(away); if (document.hidden) { flag("0"); cancelAnimationFrame(raf); raf = 0; away = setTimeout(() => scene && !scene.flat && stopScene(), 20000); } else if (!scene) startScene(); else wake(); });
addEventListener("pagehide", () => flag("0"));
addEventListener("pageshow", (e) => { if (e.persisted) { if (!scene) startScene(); else wake(); } });
calm.addEventListener("change", wake);

// ---- opening: the sea is in when you come, and goes out for you -----------------------------------

mode();
if (!plain && !forced) load(base).catch(() => {});
const target = hour, place = location.hash.length > 1 && $(location.hash);
const show = !calm.matches && !ask.has("hour") && !place && scrollY < 40 && !plain;
if (show) { hour = lastHigh(target).t; sea = Math.max(level(hour), 4.7); tape.set(hour); }
await startScene();
if (show) go(target, 6.2); else set(hour);
if (place) jump(place);

window.lowWater = { go, set, arrive, get ready() { return !glide; } };
