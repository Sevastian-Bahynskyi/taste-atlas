// Behaviour of the specimen page only. The kit's own parts are started by js/kit.js.
import { motion, onView } from "../js/env.js";
import { toast } from "../js/toast.js";
import { busy } from "../js/button.js";
import { roll } from "../js/number.js";
import { swap } from "../js/transitions.js";
import form from "../js/form.js";

const $ = (s, scope = document) => scope.querySelector(s), $$ = (s, scope = document) => [...scope.querySelectorAll(s)];
const later = (ms) => new Promise((done) => setTimeout(done, ms));

// SKINS: swap one stylesheet
const skins = $("#skins"), link = $("#skin");
async function skin(name) {
  if (document.documentElement.dataset.skin === name) return;
  const next = Object.assign(document.createElement("link"), { rel: "stylesheet", href: `skins/${name}.css`, media: "not all" });
  await new Promise((done) => { next.onload = next.onerror = done; $("#skin").after(next); });
  const place = $$("main > section").find((s) => s.getBoundingClientRect().bottom > 120), offset = place?.getBoundingClientRect().top;
  await swap(() => {
    $("#skin").remove(); next.id = "skin"; next.media = "all";
    document.documentElement.dataset.skin = name;
    if (place && scrollY > 80) scrollBy({ top: place.getBoundingClientRect().top - offset, behavior: "instant" });   // stay where you were
  });
  const url = new URL(location.href); name === "plain" ? url.searchParams.delete("skin") : url.searchParams.set("skin", name);
  history.replaceState(null, "", url);
  mark(); measure();
}
const mark = () => $$("button", skins).forEach((b) => b.setAttribute("aria-pressed", b.dataset.skin === (document.documentElement.dataset.skin ?? "plain")));
skins.addEventListener("click", (e) => e.target.dataset.skin && skin(e.target.dataset.skin));
document.documentElement.dataset.skin ??= "plain";
mark();

// an endless CSS animation keeps costing main-thread time after it has left the screen, so it stops there
onView($(".hero-art"), (seen) => { $(".hero-ferry").style.animationPlayState = seen ? "" : "paused"; });

// THE CROSSING: progress → clock and log
const stops = $$("#log li"), minutes = stops.map((li) => { const [h, m] = $("time", li).textContent.split(":"); return h * 60 + +m; });
const share = [0.0, 0.172, 0.409, 0.596, 0.727, 1.0];          // where each stop lies along the drawn route
$("#crossing").addEventListener("progress", ({ detail: p }) => {
  let i = share.findLastIndex((s) => p >= s - 0.045);
  const at = Math.max(0, share.findLastIndex((s) => p >= s)), next = Math.min(at + 1, 5);
  const t = at === next ? minutes[5] : minutes[at] + (minutes[next] - minutes[at]) * ((p - share[at]) / (share[next] - share[at]));
  $("#clock").textContent = `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
  stops.forEach((li, n) => (n === i ? li.setAttribute("aria-current", "step") : li.removeAttribute("aria-current")));
});
stops[0].setAttribute("aria-current", "step");

// ISLANDS: the picture grows into the dialog
const dialog = $("#isle");
let opened;
$("#islands").addEventListener("click", (e) => {
  const card = e.target.closest("[data-isle]");
  if (!card) return;
  e.preventDefault();
  opened = card;
  const name = $("h3", card).textContent;
  $("#isle-art").setAttribute("href", `art.svg#${card.dataset.isle}`);
  $("#isle-name").textContent = name;
  $("#isle-text").textContent = $("p", card).textContent;
  $("#isle-book span").textContent = `Book to ${name}`;
  $("#isle-book").onclick = () => { if ([...$("#to").options].some((o) => o.value === name)) { $("#to").value = name; ticket(); } };
  swap(() => dialog.showModal(), { from: $(".frame", card), to: () => $(".frame", dialog) });
});
dialog.addEventListener("close", () => opened?.focus({ preventScroll: true }));

// BOOKING: the ticket follows the form
const booking = $("#booking"), euro = (n) => `€${n.toFixed(2)}`;
let shown;
function ticket() {
  const data = Object.fromEntries(new FormData(booking)), adults = +data.adults || 0, kids = +data.kids || 0, extra = +data.with || 0;
  const total = euro(adults * 14.5 + kids * 4 + extra);
  $("#t-from").textContent = data.from; $("#t-to").textContent = data.to;
  $("#t-day").textContent = data.day ? new Date(`${data.day}T12:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long" }) : "Not chosen";
  $("#t-who").textContent = `${adults} adult${adults === 1 ? "" : "s"}${kids ? `, ${kids} under 16` : ""}`;
  $("#t-with").textContent = { 0: "On foot", 3: "Bicycle", 38: "Car" }[extra];
  $("#pay").textContent = total;
  if (shown !== total) { shown = total; roll($("#total"), total); }
}
form(booking, { send: async () => { await later(1300); if ($("#fail").checked) { $("#fail").checked = false; throw new Error("The connection dropped before we got your booking. Nothing was charged and nothing you typed is lost. Try again."); } } });
booking.addEventListener("input", ticket);
booking.addEventListener("sent", () => toast("Booked. The ticket is on its way to your inbox."));
ticket();

// PARTS
document.addEventListener("click", (e) => { const say = e.target.closest("[data-say]")?.dataset.say; if (say) toast(say); });
$("[data-print-page]").addEventListener("click", () => print());
$("#checkin").addEventListener("click", (e) => busy(e.currentTarget, later(1400), { done: "Checked in" }));
$("#cancel").addEventListener("held", () => toast("Booking cancelled", { action: "Undo", onAction: () => toast("Booking kept") }));
$("#undo").addEventListener("click", () => toast("Crossing to Sandvey removed", { action: "Undo", onAction: () => toast("It is back") }));
$("#luggage").addEventListener("input", (e) => { $("#kilos").textContent = e.target.value; });
const show = (state) => {
  $$("#state-pick button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.state === state));
  $$("#state > *").forEach((el) => { el.hidden = !el.dataset.show.split(" ").includes(state); });
  const list = $(".trips");
  list.classList.toggle("skeleton", state === "loading"); list.classList.toggle("arrive", state === "ready");
  list.setAttribute("aria-busy", state === "loading");
};
$("#state-pick").addEventListener("click", (e) => e.target.dataset.state && show(e.target.dataset.state));
$("#retry").addEventListener("click", async () => { show("loading"); await later(1500); show("ready"); });

// WHAT A SKIN CHANGES: read back from the page, never typed in by hand
const paint = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
const rgb = (css) => { paint.clearRect(0, 0, 1, 1); paint.fillStyle = css; paint.fillRect(0, 0, 1, 1); return paint.getImageData(0, 0, 1, 1).data; };
const light = (css) => { const [r, g, b] = [...rgb(css)].map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a, b) => { const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x); return ((hi + 0.05) / (lo + 0.05)).toFixed(1); };
function measure() {
  $$("#steps li").forEach((li) => { li.dataset.px = `${Math.round(parseFloat(getComputedStyle(li).fontSize))} px`; });
  $$("#roles li").forEach((li) => {
    const role = li.dataset.role, ground = ["bg", "raised", "sunken"].includes(role);
    li.style.setProperty("--fill", `var(--color-${role})`);
    li.style.setProperty("--on", ground ? "var(--color-text)" : role === "accent" ? "var(--color-on-accent)" : "var(--color-bg)");
    const style = getComputedStyle(li);
    li.dataset.ratio = `${ratio(style.backgroundColor, style.color)}:1`;
  });
}
for (const button of $$("#curves button")) {
  const curve = getComputedStyle(document.documentElement).getPropertyValue(button.dataset.curve).trim();
  const run = Object.assign(document.createElement("span"), { className: "run" }), boat = document.createElement("i");
  boat.innerHTML = '<svg viewBox="0 0 610 210"><use href="art.svg#ferry"/></svg>';
  run.append(boat);
  button.append(run);
  // the plot samples a paused animation that runs on this very curve
  const probe = boat.animate({ opacity: [0, 1] }, { duration: 1000, easing: curve, fill: "both" });
  probe.pause();
  let d = "";
  for (let t = 0; t <= 40; t++) { probe.currentTime = t * 25; const p = probe.effect.getComputedTiming().progress; d += `${t ? "L" : "M"}${t * 1.5} ${(38 - p * 30).toFixed(1)}`; }
  probe.cancel();
  button.insertAdjacentHTML("beforeend", `<svg class="plot" viewBox="0 0 60 40" aria-hidden="true"><path d="${d}"/></svg>`);
  let there = false;
  button.addEventListener("click", () => {
    const far = run.clientWidth - boat.offsetWidth;
    there = !there;
    boat.animate({ translate: there ? ["0 0", `${far}px 0`] : [`${far}px 0`, "0 0"] }, { duration: motion.reduced ? 0 : 900, easing: curve, fill: "forwards" });
  });
}
measure();
document.fonts.ready.then(measure);
addEventListener("resize", measure);
new MutationObserver(measure).observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });

// GRID and TUNER
const overlay = $(".grid-overlay"), gridButton = $("#grid-toggle");
gridButton.addEventListener("click", () => { overlay.hidden = !overlay.hidden; gridButton.setAttribute("aria-pressed", !overlay.hidden); });
addEventListener("keydown", (e) => { if (/^[1-4]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey && !e.target.closest("input, textarea, select")) skin(["plain", "signal", "regatta", "nocturne"][e.key - 1]); });
const knobs = [["--paper", "color"], ["--ink", "color"], ["--accent", "color"], ["--display-weight", 300, 900, 50], ["--radius", 0, 32, 1, "px"], ["--line", 0.5, 4, 0.5, "px"], ["--density", 0.75, 1.35, 0.05], ["--scale", 1.12, 1.6, 0.02], ["--lift", 0, 2, 0.1], ["--tempo", 0.5, 2, 0.1]];
const root = document.documentElement, set = new Map();
const hex = (css) => `#${[...rgb(css)].slice(0, 3).map((v) => v.toString(16).padStart(2, "0")).join("")}`;
const print_ = () => { $("#tune-css").textContent = set.size ? `:root {\n${[...set].map(([k, v]) => `  ${k}: ${v};`).join("\n")}\n}` : "Move something."; };
function build() {
  const style = getComputedStyle(root), box = document.createElement("i");
  document.body.append(box);
  $("#knobs").replaceChildren(...knobs.map(([name, min, max, step, unit = ""]) => {
    const label = Object.assign(document.createElement("label"), { textContent: name.slice(2) }), out = document.createElement("output");
    const input = Object.assign(document.createElement("input"), min === "color" ? { type: "color" } : { type: "range", className: "range", min, max, step });
    if (min === "color") { box.style.color = `var(${name})`; input.value = hex(getComputedStyle(box).color); } else { input.value = parseFloat(style.getPropertyValue(name)); out.textContent = input.value; }
    input.addEventListener("input", () => { root.style.setProperty(name, input.value + unit); set.set(name, input.value + unit); out.textContent = min === "color" ? "" : input.value; print_(); });
    label.append(input, out);
    return label;
  }));
  box.remove();
  print_();
}
$("#tune").addEventListener("beforetoggle", (e) => e.newState === "open" && build());
$("#tune-reset").addEventListener("click", () => { for (const [name] of knobs) root.style.removeProperty(name); set.clear(); build(); });
