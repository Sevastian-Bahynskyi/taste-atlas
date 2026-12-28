// page.js: the shop. Colour, basket, delivery, finder, true size, brightness in numbers. Everything here works without the 3D room;
// story.js opens the room afterwards and only listens to `user`, the few things a visitor sets by hand.
import { start } from "../../../kit/js/kit.js";
import { motion, store } from "../../../kit/js/env.js";
import { toast } from "../../../kit/js/toast.js";
import { PARTS, COLOURS, byId, hours, reach, euro } from "./parts.js";
import { shape, dims, extent, hatch } from "./drawing.js";
import { cart, SHIP, shipping, when, calendar, render, title } from "./cart.js";
start();
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)], root = document.documentElement;
const user = { sunOff: false, lumens: 120 }, days = { onChange: null };
let colour = root.dataset.colour, room = null, part = 0;

// ---- the lantern and its colour ----
const wearing = () => { const c = COLOURS[colour]; $("#colour-name").textContent = c.name; for (const n of [2, 3]) $(`#colour-name-${n}`).textContent = c.name.toLowerCase(); $('meta[name="theme-color"]').content = c.wall; };
function choose(id) {
  colour = id; root.dataset.colour = id; wearing(); basket(); room?.recolour(COLOURS[id]);
  const u = new URL(location); id === "tomato" ? u.searchParams.delete("colour") : u.searchParams.set("colour", id); history.replaceState(history.state, "", u);
}
$(`input[value="${colour}"]`).checked = true; wearing();
$("#buy").addEventListener("change", (e) => e.target.name === "colour" && choose(e.target.value));
let hush = null; const say = (text, action) => { hush?.(); $(".toasts")?.replaceChildren(); hush = toast(text, action); };
const put = (id) => { cart.add(id, colour); say(`${title({ id, colour: id === "lantern" || byId(id).coloured ? colour : undefined })} is in the basket`, { action: "Open", onAction: () => $("#basket").showModal() }); };
$("#buy").addEventListener("submit", (e) => { e.preventDefault(); put("lantern"); });
$("#buy-last").onclick = $("#quick").onclick = () => put("lantern");
$("#open-basket").onclick = () => $("#basket").showModal();
$("#open-finder").onclick = () => $("#finder").showModal();
$("#to-colours").onclick = () => { scrollTo({ top: 0, behavior: "instant" }); $("input[name=colour]:checked").focus({ preventScroll: true }); };
$("#sun").onclick = (e) => { user.sunOff = !user.sunOff; e.currentTarget.setAttribute("aria-pressed", user.sunOff); $("span", e.currentTarget).textContent = user.sunOff ? "Let the daylight back in" : "Switch off the daylight"; if (!room) root.toggleAttribute("data-night", user.sunOff); room?.wake(); };

// ---- basket and delivery ----
let to = store.get("lomme-to") ?? "DK"; if (!SHIP[to]) to = "DK"; const country = $("#country"); country.value = to;
function deliver() {
  const s = SHIP[to]; $("#arrives").textContent = when(to); $("#ship-price").textContent = euro(s.price); $("#ship-note").textContent = `${s.note ? s.note + " " : ""}Spares without glass or a battery go as a letter for €3.`;
  const words = { sent: "Sent", here: "With you", shut: "Closed", open: "" }; $("#weeks").hidden = false;
  $("#days").innerHTML = calendar(to).map((d) => `<li data-kind="${d.kind}"><b aria-hidden="true">${d.n}${d.month ? ` <i>${d.month}</i>` : ""}</b><span class="sr-only">${d.name}${d.kind === "open" ? "" : ":"}</span>${words[d.kind] && d.kind !== "shut" ? `<small>${words[d.kind]}</small>` : d.kind === "shut" ? '<span class="sr-only">closed</span>' : ""}</li>`).join(""); days.onChange?.();
}
country.onchange = () => { to = country.value; store.set("lomme-to", to); deliver(); basket(); };
function basket() {
  $("#count").textContent = cart.count; const box = $("#basket-body");
  if (!cart.count) { box.innerHTML = "<p>Nothing in it yet. A lantern is €129, spare parts start at €4.</p>"; return; }
  const ship = shipping(to); if (!$(".lines", box)) box.innerHTML = `<ul class="lines"></ul><dl class="totals"></dl><p class="demo"></p><a class="btn" data-size="l" href="checkout.html"><span>Check out</span></a>`;
  render($(".lines", box), { onRemove: (l, undo) => { say(`${title(l)} removed`, { action: "Undo", onAction: undo }); $("[data-close]", $("#basket")).focus(); } });
  $(".totals", box).innerHTML = `<dt>Parts and lanterns</dt><dd>${euro(cart.sum)}</dd><dt>Delivery, ${SHIP[to].name}</dt><dd>${euro(ship)}</dd><dt class="big">Total</dt><dd class="big">${euro(cart.sum + ship)}</dd>`;
  $(".demo", box).textContent = `With you ${when(to)}. This is a demo shop: nothing is charged or sent.`;
}
cart.onChange(basket); deliver();

// ---- the nine parts: one tag at a time, moved by the scroll, the rail, the arrow keys or a link from anywhere on the page ----
const order = PARTS.map((p) => p.id), shadows = $("#shadows");
function onPart(i, quiet) {
  part = i; const p = PARTS[i]; $$(".tag").forEach((t, j) => t.toggleAttribute("data-now", j === i)); $$("#rail a").forEach((a, j) => (j === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  $("#prev").disabled = !i; $("#next").disabled = i === 8; if (!quiet) $("#says").textContent = `${p.name}, €${p.price}`;
}
onPart(0, true);
const pinned = () => !root.classList.contains("flat"), centreOf = (i) => shadows.getBoundingClientRect().top + scrollY + ((i + 0.5) / 9) * (shadows.offsetHeight - innerHeight);
function goTo(id, focus) {
  const i = order.indexOf(id), y = centreOf(i), near = Math.abs(scrollY - y) < innerHeight * 1.5; if (!pinned()) { $(`#part-${id}`).scrollIntoView(); } else scrollTo({ top: y, behavior: motion.reduced || !near ? "instant" : "smooth" });
  if (focus) setTimeout(() => $(`#part-${id} .btn`).focus({ preventScroll: true }), motion.reduced || !near ? 120 : 900);
}
$("#prev").onclick = () => goTo(order[Math.max(0, part - 1)]); $("#next").onclick = () => goTo(order[Math.min(8, part + 1)]);
shadows.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); goTo(order[Math.min(8, Math.max(0, part + d))]); } });
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-add], [data-true], [data-broke], [data-close], a[href^='#part-']"); if (!b) return;
  if (b.dataset.add) put(b.dataset.add); else if (b.dataset.true) trueSize(b.dataset.true); else if ("close" in b.dataset) b.closest("dialog").close();
  else { e.preventDefault(); b.closest("dialog")?.close(); goTo(b.dataset.broke ?? b.hash.slice(6), !b.closest("#rail")); }
});
const land = () => { const id = location.hash.match(/^#part-(\w+)/)?.[1]; if (order.includes(id)) goTo(id, true); }; addEventListener("hashchange", land);
// Tab moves the story too: a control that gets the focus brings its own scene into place first
$(".beats").addEventListener("focusin", (e) => {
  const s = e.target.closest(".beats > section"); if (!pinned() || !s || !e.target.matches(":focus-visible")) return; const top = s.getBoundingClientRect().top + scrollY, room = s.offsetHeight - innerHeight, at = scrollY - top;
  const rest = { apart: 0.55, dusk: 0.35, last: 0.8 }[s.id] ?? 0; if (s.id === "shadows") { if (at < 0 || at > room) goTo(order[part]); return; }
  if (s.classList.contains("hero")) { if (scrollY > 4) scrollTo({ top: 0, behavior: "instant" }); } else if (rest) { if (at < rest * room * 0.7 || at > room + 2) scrollTo({ top: top + rest * room, behavior: "instant" }); }
  else { // a scene taller than the screen: stay inside its own stretch of the scroll, at the first spot that shows the control
    const h = $(".hold", s) ?? s, over = Math.max(0, h.offsetHeight - innerHeight), low = e.target.getBoundingClientRect().bottom - h.getBoundingClientRect().top + 20 - innerHeight, up = low + innerHeight - e.target.offsetHeight - 110;
    const go = () => { const at = scrollY - top; scrollTo({ top: top + Math.min(over, Math.max(0, low, Math.min(at, up))), behavior: "instant" }); }; go(); requestAnimationFrame(go);
  }
});

// ---- true size: millimetres on this screen, set once with a bank card ----
let mm = +store.get("lomme-mm") || (matchMedia("(pointer: coarse)").matches && innerWidth < 760 ? innerWidth / 65 : 96 / 25.4), trueId = "globe";
function trueSize(id = trueId) {
  trueId = id; const p = byId(id), dialog = $("#true"), [w, up, down] = extent(id).map((v) => v * mm), room = Math.min(innerWidth, 736), W = w * 2 + 120, H = up + down + 100;
  const turn = w * 2 + 16 > room && up + down + 90 <= room, half = w * 2 + 16 > room && !turn, name = p.name.toLowerCase();
  const inner = `<defs>${hatch("ht", 7)}</defs>${shape(id, mm, { hatch: "ht" })}${dims(id, mm)}`, says = `role="img" aria-label="${p.name} at true size, ${p.dims.map((d) => d[2]).join(" by ")} millimetres"`;
  const box = turn ? [-H / 2 + (down - up) / 2, -W / 2, H, W] : half ? [-w - 14, -up - 48, room - 4, H] : [-W / 2, -up - 48, W, H];
  $("#h-true").textContent = `${p.name}, true size`; $("#card").style.setProperty("--mm", `${mm}px`); $("#card-size").value = mm;
  $("#true-stage").innerHTML = `<svg class="drawn" viewBox="${box.join(" ")}" width="${box[2]}" height="${box[3]}" ${says}>${turn ? `<g transform="rotate(90)">${inner}</g>` : inner}</svg>`;
  $("#true-says").textContent = half ? `The ${name} is wider than this screen, so you see its left side and a little more. Put the middle of yours on the dash-dot line and compare the edge.` : turn ? `Turned on its side so that all of it fits. Hold your old ${name} against the screen. If the outline fits, this is the one.` : `Hold your old ${name} against the screen. If the outline fits, this is the one.`;
  if (!dialog.open) { dialog.showModal(); $("#card-box").open = false; }
}
$("#card-size").oninput = (e) => { mm = +e.target.value; store.set("lomme-mm", mm); trueSize(); };

// ---- the light in numbers, and the ring you turn ----
const dial = $("#dial");
function tellLight() {
  const lm = user.lumens, h = hours(lm), t = (lm - 5) / 235, at = 22 / 500 + t * (1 - 44 / 500); $("#lm").textContent = lm; $("#hrs").textContent = h < 20 ? h.toFixed(1) : Math.round(h); $("#map").textContent = reach(lm, 20).toFixed(1); $("#path").textContent = reach(lm, 1).toFixed(1);
  $("#wheel").style.setProperty("--t", t); $("#dusk").style.setProperty("--lm", lm); dial.setAttribute("aria-valuetext", `${lm} lumens`);
  const turnTo = Math.asin(Math.max(-0.98, Math.min(0.98, at * 2 - 1))), n = 64; let teeth = ""; // ribs round a cylinder, seen from the front, rolling with the notch
  for (let i = 0; i < n; i++) { const a = turnTo + ((i + 0.5) / n) * Math.PI * 2, c = Math.cos(a); if (c < 0.06) continue; const x = 500 + 500 * Math.sin(a), w = 500 * (Math.PI / n) * c; teeth += `<path d="M${x.toFixed(1)} 8V92" stroke="#000" stroke-opacity=".5" stroke-width="${w.toFixed(1)}"/><path d="M${(x + w * 0.75).toFixed(1)} 8V92" stroke="#fff" stroke-opacity=".5" stroke-width="${(w * 0.35).toFixed(1)}"/>`; }
  $("#knurl").innerHTML = teeth;
}
dial.oninput = () => { user.lumens = +dial.value; tellLight(); room?.wake(); }; tellLight();

// ---- the room. It arrives after the first paint; until then, and without WebGL, printed pictures of it stand in. ----
let opening = false;
async function open() {
  if (room || opening) return; opening = true;
  try { await document.fonts.load("900 80px Gabarito", "Lomme"); const { openRoom } = await import("./story.js"); room = openRoom($("#stage"), user, { colour, colours: COLOURS, onPart, days }); } catch (e) { console.warn("The room did not open, the pictures stay.", e); }
  opening = false; if (!room) root.classList.add("flat"); if (location.hash.startsWith("#part-")) land(); window.lomme = { room, user, goTo };
}
const gl = (() => { try { const g = document.createElement("canvas").getContext("webgl2"); g?.getExtension("WEBGL_lose_context")?.loseContext(); return !!g; } catch { return false; } })();
// browser text set much larger: the pinned scenes would overflow, so those readers get the printed rooms, which grow with the words
const large = parseFloat(getComputedStyle(root).fontSize) > (innerWidth < 760 ? 20 : 23);
root.classList.toggle("large", large); if (!gl || large) { root.classList.add("flat"); if (location.hash.startsWith("#part-")) land(); } else requestAnimationFrame(() => setTimeout(open, 60));
// a tab left alone gives its graphics memory back, and builds the room again when you return
let nap = 0; document.addEventListener("visibilitychange", () => { clearTimeout(nap); if (document.hidden) nap = setTimeout(() => { room?.close(); room = null; }, 30000); else if (gl && !root.classList.contains("flat")) open(); });
