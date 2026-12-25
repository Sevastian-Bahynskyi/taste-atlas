// page.js: joins the room to the scroll and to the controls. Scroll position is the only source of truth for where the story is;
// the visitor's own settings (colour, daylight, brightness, turning a part) live beside it and never fight it.
import { start } from "../../../kit/js/kit.js";
import { motion, onView } from "../../../kit/js/env.js";
import { toast } from "../../../kit/js/toast.js";
import { PARTS, COLOURS, byId, hours, reach, euro } from "./parts.js";
import { shape, dims, extent, hatch } from "./drawing.js";
import { cart, SHIP, shipping, arrives, render, title } from "./cart.js";
start();
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)], root = document.documentElement;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (x) => ((x = clamp(x)), x * x * (3 - 2 * x)), span = (x, a, b) => smooth((x - a) / (b - a)), lerp = (a, b, t) => a + (b - a) * t;
const stageEl = $("#stage"), beats = { apart: $("#apart"), dusk: $("#dusk"), shadows: $("#shadows") }, overlay = $("#overlay"), tag = $("#tag"), dial = $("#dial");
let colour = root.dataset.colour, sunOff = false, lumens = +dial.value, set = null, wake = () => {};

// ---- shop -------------------------------------------------------------------------------------------------------------
const picked = () => $("input[name=colour]:checked").value;
function choose(id) {
  colour = id; root.dataset.colour = id; const c = COLOURS[id]; $("#colour-name").textContent = $("#colour-name-2").textContent = c.name;
  $('meta[name="theme-color"]').content = c.wall; const u = new URL(location); id === "tomato" ? u.searchParams.delete("colour") : u.searchParams.set("colour", id); history.replaceState(history.state, "", u);
  if (set) { tint.from = { ...tint.now }; tint.to = c; tint.t = motion.reduced ? 1 : 0; wake(); }
}
$(`input[value="${colour}"]`).checked = true; $("#colour-name").textContent = $("#colour-name-2").textContent = COLOURS[colour].name;
$("#buy").addEventListener("change", (e) => e.target.name === "colour" && choose(e.target.value));
const put = (id) => { cart.add(id, colour); toast(`${title({ id, colour: id === "lantern" || byId(id).coloured ? colour : undefined })} is in the basket`, { action: "Open", onAction: () => $("#basket").showModal() }); };
$("#buy").addEventListener("submit", (e) => { e.preventDefault(); put("lantern"); });
$("#buy-last").onclick = () => put("lantern");
$("#open-basket").onclick = () => $("#basket").showModal();
$("#to-colours").onclick = () => { scrollTo({ top: 0, behavior: motion.reduced ? "auto" : "smooth" }); $("input[name=colour]:checked").focus({ preventScroll: true }); };
$("#sun").onclick = (e) => { sunOff = !sunOff; e.currentTarget.setAttribute("aria-pressed", sunOff); $("span", e.currentTarget).textContent = sunOff ? "Let the daylight back in" : "Switch off the daylight"; wake(); };
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-add], [data-true], [data-broke], [data-close], [data-go], .labels a"); if (!b) return;
  if (b.dataset.add) put(b.dataset.add);
  if (b.dataset.true) trueSize(b.dataset.true);
  if ("close" in b.dataset) b.closest("dialog").close();
  const to = b.dataset.go ?? b.dataset.broke ?? (b.matches(".labels a") ? b.closest("li").dataset.part : null);
  if (to && set) { e.preventDefault(); b.closest("dialog")?.close(); goTo(to); if (b.dataset.broke) setTimeout(() => $(".tag .btn")?.focus({ preventScroll: true }), motion.reduced ? 50 : 900); }
});
let to = "DK"; try { to = localStorage.getItem("lomme-to") ?? "DK"; } catch {}
const country = $("#country"); country.value = to;
function deliver() { const s = SHIP[to], [a, b] = arrives(to); $("#arrives").textContent = a === b ? `on ${a}` : `between ${a.replaceAll(" ", "\u00a0")} and ${b.replaceAll(" ", "\u00a0")}`; $("#ship-price").textContent = euro(s.price); $("#ship-note").textContent = `${s.note ? s.note + " " : ""}Spares without glass or a battery go as a letter for €3.`; }
country.onchange = () => { to = country.value; try { localStorage.setItem("lomme-to", to); } catch {} deliver(); basket(); };
function basket() {
  $("#count").textContent = cart.count; const box = $("#basket-body");
  if (!cart.count) { box.innerHTML = "<p>Nothing in it yet. A lantern is €129, spare parts start at €4.</p>"; return; }
  const ship = shipping(to), [a, b] = arrives(to);
  if (!$(".lines", box)) box.innerHTML = `<ul class="lines"></ul><dl class="totals"></dl><p class="demo"></p><a class="btn" data-size="l" href="checkout.html"><span>Check out</span></a>`;
  render($(".lines", box), { onRemove: (l, undo) => { toast(`${title(l)} removed`, { action: "Undo", onAction: undo }); $("[data-close]", $("#basket")).focus(); } });
  $(".totals", box).innerHTML = `<dt>Parts and lanterns</dt><dd>${euro(cart.sum)}</dd><dt>Delivery, ${SHIP[to].name}</dt><dd>${euro(ship)}</dd><dt class="big">Total</dt><dd class="big">${euro(cart.sum + ship)}</dd>`;
  $(".demo", box).textContent = `With you between ${a} and ${b}. This is a demo shop: nothing is charged or sent.`;
}
cart.onChange(basket); deliver();

// rows light up their place in the cut drawing
const sheet = $("#parts"), mark = (id) => { id ? (sheet.dataset.at = id) : delete sheet.dataset.at; $$("g[data-part]", sheet).forEach((g) => g.toggleAttribute("data-on", g.dataset.part === id)); };
$$(".row").forEach((r) => { r.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && mark(r.dataset.part)); r.addEventListener("focusin", () => mark(r.dataset.part)); r.addEventListener("click", () => mark(r.dataset.part)); });
sheet.addEventListener("pointerleave", () => mark(null));

// ---- true size: millimetres on this screen, set once with a bank card ------------------------------------------------
let mm = 96 / 25.4; try { mm = +localStorage.getItem("lomme-mm") || (matchMedia("(pointer: coarse)").matches && innerWidth < 760 ? innerWidth / 65 : mm); } catch {}
let trueId = "globe";
function trueSize(id = trueId) {
  trueId = id; const p = byId(id), [w, up, down] = extent(id).map((v) => v * mm), W = w * 2 + 120, H = up + down + 100, wide = w * 2 > Math.min(innerWidth - 8, 720);
  $("#h-true").textContent = `${p.name}, true size`; $("#card").style.setProperty("--mm", `${mm}px`); $("#card-size").value = mm;
  $("#true-stage").innerHTML = `<svg class="drawn" viewBox="${-W / 2} ${-up - 48} ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${p.name} at true size, ${p.dims.map((d) => d[2]).join(" by ")} millimetres"><defs>${hatch("ht", 7)}</defs>${shape(id, mm, { hatch: "ht" })}${dims(id, mm)}</svg>`;
  $("#true-says").textContent = wide ? "Wider than your screen, so both ends are cut off. Lay your part on the middle line and compare the shape and the height." : "Hold your old part against the screen. If the outline fits, this is the one.";
  if (!$("#true").open) { $("#true").showModal(); if (id) $("#card-box").open = false; }
}
$("#card-size").oninput = (e) => { mm = +e.target.value; try { localStorage.setItem("lomme-mm", mm); } catch {} trueSize(); };
$("#open-finder").onclick = () => $("#finder").showModal();

// ---- the light in numbers -------------------------------------------------------------------------------------------
function tellLight() { const h = hours(lumens); $("#lm").textContent = lumens; $("#hrs").textContent = h < 20 ? h.toFixed(1) : Math.round(h); $("#map").textContent = reach(lumens, 20).toFixed(1); $("#path").textContent = reach(lumens, 1).toFixed(1); dial.style.setProperty("--t", lumens); }
dial.oninput = () => { lumens = +dial.value; tellLight(); wake(); }; tellLight();

// ---- the room -------------------------------------------------------------------------------------------------------
const tint = { t: 1, now: { ...COLOURS[colour] }, from: null, to: null };
let part = -1, turn = 0, turnGoal = 0;
const centreOf = (i) => { const b = beats.shadows; return b.offsetTop + beats.shadows.offsetParent.offsetTop + ((i + 0.5) / 9) * (b.offsetHeight - innerHeight); };
const goTo = (id) => { const i = PARTS.findIndex((p) => p.id === id), far = Math.abs(scrollY - centreOf(i)) > innerHeight * 1.5; scrollTo({ top: centreOf(i), behavior: motion.reduced || far ? "auto" : "smooth" }); };
$("#prev").onclick = () => goTo(PARTS[Math.max(0, part - 1)].id); $("#next").onclick = () => goTo(PARTS[Math.min(8, part + 1)].id);
function showPart(i) {
  if (i === part) return; part = i; const p = PARTS[i]; turnGoal = turn = 0;
  tag.innerHTML = `<h3><span>${p.name}</span><span>€${p.price}</span></h3><p>${p.does}</p><p class="small">${p.made}. Changed in ${p.job.minutes} minute${p.job.minutes > 1 ? "s" : ""}, ${p.job.tool.toLowerCase()}.</p><div class="tag-row"><button class="btn" type="button" data-add="${p.id}"><span>Add to basket</span></button><button type="button" class="linkish" data-true="${p.id}">True size</button></div>`;
  $$("#rail a").forEach((a) => (a.dataset.go === p.id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"))); $("#prev").disabled = !i; $("#next").disabled = i === 8;
}
showPart(0);

function shots() { // written once for a wide screen and once for a tall one
  const W = stageEl.clientWidth, H = stageEl.clientHeight, a = W / H, L = set.LAMP[0], s = set.shot, tall = a < 0.85;
  set.S.aside = tall ? [[96, 40], [190, -90]] : [[104, 24], [-88, -60]];
  if (tall) { set.S.shadowAt = [L + 104, 300]; set.S.step = 1400; set.wordAt(L, 108, 420 * a * 1.48); return { hero: s({ eye: [L, 260, 1650], z: 150, at: [L, 34], w: 430 * a }), apart: s({ eye: [L, 330, 2000], z: 150, at: [L + 62, 128], w: 640 * a }), dusk: s({ eye: [L, 240, 1750], z: 150, at: [L, -14], w: 440 * a }), wall: s({ eye: [L + 110, 250, 1900], z: set.WALL_Z, at: [L + 110, 30], w: Math.max(590, 1240 * a) }) }; }
  set.S.shadowAt = [-14, 322]; set.S.step = 1720; const w = 300 * Math.max(a, 1.25), x = L - 0.17 * w; set.wordAt(x, 14, w * 1.5);
  return { hero: s({ eye: [x, 260, 1650], z: 150, at: [x, 96], w }), apart: s({ eye: [L, 330, 2100], z: 150, at: [L + 34, 212], w: 520 * Math.max(a, 1.25) }), dusk: s({ eye: [L, 235, 1750], z: 150, at: [L + 75 * a, 92], w: 285 * Math.max(a, 1.25) }), wall: s({ eye: [-28, 262, 1900], z: set.WALL_Z, at: [-28, 172], w: Math.max(1150, 780 * a) }) };
}
let cams, now = null, vel = 0, theta = 0, omega = 0, lastRail = 0, lastV = 0, raf = 0, prev = 0, seen = true;
function goal() { // where the scroll says we are: three hand-overs and two held beats
  const vh = innerHeight, y = scrollY, base = beats.apart.offsetParent.offsetTop, inn = (b) => clamp((y - (base + b.offsetTop - vh)) / vh), held = (b) => clamp((y - base - b.offsetTop) / (b.offsetHeight - vh));
  const x = clamp(held(beats.shadows) * 9 - 0.5, 0, 8), i = Math.min(8, Math.floor(x)), f = x - i;
  return { a: inn(beats.apart), ah: held(beats.apart), d: inn(beats.dusk), dh: held(beats.dusk), s: inn(beats.shadows), rail: i + (motion.reduced ? Math.round(f) : smooth((f - 0.28) / 0.44)), sun: sunOff ? 0 : 1, lm: lumens };
}
function frame(t) {
  raf = 0; const dt = Math.min(0.05, Math.max(0.001, (t - prev) / 1000)); prev = t; const g = goal(); let busy = false;
  if (!now || motion.reduced) now = { ...g }; else for (const k in g) { const rate = k === "sun" ? 4.5 : k === "lm" ? 14 : 11, gap = g[k] - now[k]; if (Math.abs(gap) < (k === "lm" ? 0.3 : 0.0006)) now[k] = g[k]; else { now[k] += gap * (1 - Math.exp(-rate * dt)); busy = true; } }
  if (tint.t < 1) { tint.t = Math.min(1, tint.t + dt / 0.55); const k = smooth(tint.t); for (const n of ["a", "b", "wall", "table", "word", "warm"]) tint.now[n] = mix(tint.from[n], tint.to[n], k); set.colour(tint.now); busy ||= tint.t < 1; if (tint.t === 1) wake(); }
  // the thread: a pendulum pushed by the rail it hangs from, 1.1 s a swing, dead after about three
  vel = (now.rail - lastRail) / dt; const push = clamp((vel - lastV) * 0.02, -0.5, 0.5); lastRail = now.rail; lastV = vel;
  if (!motion.reduced && now.s > 0.9) { omega += (-32 * theta - 3.4 * omega) * dt + push; theta = clamp(theta + omega * dt, -0.3, 0.3); if (Math.abs(theta) + Math.abs(omega) * 0.1 > 0.0012) busy = true; else theta = omega = 0; } else theta = omega = 0;
  const tg = turnGoal - turn; if (Math.abs(tg) > 0.002) { turn += tg * (motion.reduced ? 1 : 1 - Math.exp(-9 * dt)); busy = true; } else turn = turnGoal;
  paintFrame(now); if (busy && seen) wake();
}
const mix = (a, b, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return "#" + x.map((v, i) => Math.round(lerp(v, y[i], k)).toString(16).padStart(2, "0")).join(""); };
function paintFrame(n) {
  const S = set.S, k1 = smooth(n.a), k2 = smooth(n.d), k3 = smooth(n.s);
  let cam = set.mixShot(cams.hero, cams.apart, k1); cam = set.mixShot(cam, cams.dusk, k2); cam = set.mixShot(cam, cams.wall, k3); S.shot = cam;
  S.apart = span(n.a, 0.45, 1) * 0.55 + span(n.ah, 0, 0.45) * 0.45; S.apart *= 1 - span(n.d, 0, 0.55);
  S.day = Math.min(n.sun, 1 - span(n.d, 0.45, 1)); S.lumens = n.lm; S.spin = lerp(0.35, 0.35 - 0.7 * span(n.ah, 0, 1), 1 - k2); S.word = 1 - span(n.a, 0.15, 0.6);
  S.bare = span(n.s, 0.1, 0.75); S.railIn = clamp((n.s - 0.55) / 0.45); S.rail = n.rail; S.swing = theta; S.turn = turn;
  set.draw();
  root.toggleAttribute("data-night", S.day < 0.5);
  $(".hero").style.setProperty("--show", 1 - span(n.a, 0.03, 0.24));
  const at = Math.round(n.rail); if (n.s > 0.3) showPart(at);
  // names beside the open lantern, placed from the model
  const labels = $("#labels"), on = span(n.ah, 0.12, 0.42) * (1 - span(n.d, 0, 0.25)); labels.style.setProperty("--show", on); labels.style.setProperty("--vis", on > 0.02 ? "visible" : "hidden");
  if (on > 0.02) { const [L, , Z] = set.LAMP, edge = set.project(L + 52, 0, Z)[0], horizon = set.project(0, 0, set.WALL_Z)[1], phone = innerWidth < 760; let y = -99; for (const li of labels.children) { const id = li.dataset.part, p = byId(id), own = set.project(L, p.centre + (set.APART[id === "seals" ? "upper" : id] ?? 0) * S.apart + (id === "seals" ? 49 : 0), Z)[1]; y = Math.max(own, y + (phone ? 34 : 40)); li.style.setProperty("--x", `${edge + (phone ? 26 : 64)}px`); li.style.setProperty("--y", `${y}px`); li.style.setProperty("--lead", `${phone ? 14 : 48}px`); li.toggleAttribute("data-low", y > horizon); } }
  const du = $(".dusk-copy"), dv = span(n.d, 0.7, 1) * (1 - span(n.s, 0, 0.35)); du.style.setProperty("--show", dv); du.style.setProperty("--vis", dv > 0.02 ? "visible" : "hidden");
  // the drawing, traced over the shadow once the part hangs still
  const still = clamp(1 - Math.abs(n.rail - at) * 14) * clamp(1 - Math.abs(theta) * 45) * clamp(1 - Math.abs(Math.sin(turn)) * 6) * span(n.s, 0.92, 1); overlay.style.setProperty("--show", still);
  if (still > 0.01) { const id = PARTS[at].id, k = set.wallScale() * set.TIMES[id], [x, y] = set.project(S.shadowAt[0], S.shadowAt[1], set.WALL_Z), key = `${id}|${k.toFixed(3)}`; if (overlay.dataset.key !== key) { overlay.dataset.key = key; overlay.innerHTML = `<defs>${hatch("hw", 11)}</defs><g>${shape(id, k, { hatch: "hw" })}${dims(id, k, 22)}</g>`; } overlay.lastElementChild.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`); }
  tag.style.setProperty("--swing", (theta * 0.35).toFixed(4));
}

// drag a hanging part to turn it; its shadow turns with it
let from = null; const hold = $(".hold", beats.shadows);
hold.style.touchAction = "pan-y";
hold.addEventListener("pointerdown", (e) => { if (e.target.closest("button, a, .tag")) return; from = { x: e.clientX, t: turnGoal }; hold.setPointerCapture(e.pointerId); });
hold.addEventListener("pointermove", (e) => { if (from) { turnGoal = from.t + (e.clientX - from.x) * 0.012; wake(); } });
for (const type of ["pointerup", "pointercancel"]) hold.addEventListener(type, () => { if (from) { from = null; turnGoal = Math.round(turnGoal / Math.PI) * Math.PI; wake(); } });
hold.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d && !e.target.closest("input")) { e.preventDefault(); goTo(PARTS[clamp(part + d, 0, 8)].id); } });

// the bar stays readable over every ground
const bar = $(".top"), room = $(".room"), dark = [$(".last")], solid = () => { const y = scrollY + 40, past = y > room.offsetHeight, end = dark[0].offsetTop < y; bar.toggleAttribute("data-solid", past && !end); if (past) root.toggleAttribute("data-night", end); const sec = [...$("main").children].find((s) => s.offsetTop <= y && s.offsetTop + s.offsetHeight > y); const c = COLOURS[colour]; bar.style.setProperty("--ground", sec?.id === "limits" ? "var(--table)" : sec?.id === "delivery" ? "var(--wall)" : "var(--paper)"); bar.style.setProperty("--bar", past && sec?.id === "limits" ? c.onTable : ""); };
addEventListener("scroll", solid, { passive: true }); solid();

// the room arrives after the first paint; until then, and without WebGL, the printed picture stands in for it
async function open() {
  try { await document.fonts.load("900 80px Gabarito", "Lomme"); const { createSet, TIMES } = await import("./set.js"); set = createSet(stageEl, { colour, small: innerWidth < 760, maxDpr: innerWidth < 760 ? 1.5 : 1.75, capture: location.hash === "#capture" }); set.TIMES = TIMES; } catch (e) { console.warn("The room did not open, the picture stays.", e); set = null; }
  if (!set?.ok) { set = null; root.classList.add("flat"); return; }
  cams = shots(); root.classList.add("live");
  wake = () => { if (!raf) { if (performance.now() - prev > 120) prev = performance.now() - 16; raf = requestAnimationFrame(frame); } };
  addEventListener("scroll", () => seen && wake(), { passive: true }); new ResizeObserver(() => { cams = shots(); wake(); }).observe(stageEl); motion.onChange(wake);
  onView(room, (v) => { seen = v; if (v) wake(); });
  if (COLOURS[colour].a !== tint.now.a) choose(colour); wake();
  const id = location.hash.match(/^#shadow-(\w+)/)?.[1]; if (byId(id)) goTo(id);
  window.lomme = { set, frame: (t) => frame(t), jump() { now = null; theta = omega = 0; lastRail = goal().rail; lastV = 0; frame(performance.now()); } };
}
requestAnimationFrame(() => setTimeout(open, 60));
