import "../src/styles/fonts.css";
import "../src/styles/base.css";
import "../src/styles/chrome.css";
import "../src/lib/install.css";
import "./mobile.css";
import { platformSwitch } from "../src/lib/platform.js";
import { INSTALL, copyFrom } from "../src/lib/copy.js";
import { four } from "./four.js";
import { journey } from "./journey.js";
import { strip } from "./strip.js";
import { flows, demos, total } from "../src/data/mobile.json";

const $ = (selector) => document.querySelector(selector);
const escape = (text) => String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const skill = "https://github.com/Sevastian-Bahynskyi/taste-atlas/blob/main/skills/taste-atlas/";
const titles = {
  "states-empty-404-loaders": "States and loaders", "live-activities-widgets": "Live Activities and widgets",
  "ai-chat": "AI and chat", "type-motion": "Type in motion", "toggles-segmented": "Toggles and pickers",
  "tab-bar": "Tab bar", "feedback-toasts": "Feedback and toasts",
};
const title = (id) => titles[id] || id.replaceAll("-", " and ").replace(/^./, (c) => c.toUpperCase());
const poster = (item, at) => (item.screens ? `../flows/${item.id}-${at || item.screens[0].id}.webp` : `../previews/${item.id}.webp`);
const large = (item, at) => poster(item, at).replace(/flows|previews/, "covers"); // the same still, sharp at the size of a whole phone
const picture = (src) => `<img loading="lazy" decoding="async" width="504" height="1096" alt="" src="${src}">`;
const press = `<i class="play" aria-hidden="true"><svg viewBox="0 0 12 14"><path fill="currentColor" d="M1 1L11 7 1 13Z"/></svg></i>`;

// ---- the way around: the pill, and the switch in the other corner, which steps aside after the first screen.
const platform = platformSwitch("mobile");
$(".chrome-nav").after(platform);
const nav = $(".chrome-nav");
new IntersectionObserver(([e]) => { platform.classList.toggle("is-away", e.intersectionRatio < .35); nav.classList.toggle("is-top", e.intersectionRatio >= .35); }, { threshold: .35 }).observe($("#start"));
new IntersectionObserver(([e]) => nav.classList.toggle("is-finished", e.intersectionRatio >= .15), { threshold: .15 }).observe($("#finish"));

// ---- first and last screen: the four apps, START and FINISH.
const last = (flow) => flow.screens.at(-1).id, first = (flow) => flow.screens[0].id;
const column = (flow, word, at) => {
  const shots = flow.screens.map((s) => ({ id: s.id, src: poster(flow, s.id), label: `${flow.name}. Use it from ${s.name}` }));
  return `<button class="col" data-flow="${flow.id}" data-open="${flow.id}" data-at="${at}" data-shots="${escape(JSON.stringify(shots))}" aria-label="${escape(shots.find((s) => s.id === at).label)}">
  <span class="col-word" aria-hidden="true"><span>${word}</span></span><span class="col-phone"><img alt="" src="${poster(flow, at)}"></span><span class="col-name">${escape(flow.name)}</span></button>`;
};
$("#start .four-row").innerHTML = flows.map((f) => column(f, "Start", first(f))).join("");
$("#finish .four-row").innerHTML = flows.map((f) => column(f, "Finish", last(f))).join("");
four($("#start"), { opens: true }); four($("#finish"));

// ---- the flows: every screen in order, and what goes wrong right after the screen it belongs to.
const node = (flow, { id, name, after }, i) => `<li class="node${after ? " is-wrong" : ""}" data-id="${id}" ${after ? `data-after="${after}"` : ""}>
  <button data-open="${flow.id}" data-at="${id}" aria-label="${escape(`${flow.name}: ${name}. Use it from here`)}">${picture(poster(flow, id))}${press}</button>
  <p aria-hidden="true">${after ? "" : `<b>${i + 1}</b>`}${escape(name)}</p></li>`;
$("#flows").innerHTML = flows.map((flow) => `
  <article class="trip" data-flow="${flow.id}" aria-labelledby="${flow.id}">
    <div class="trip-pin">
      <div class="trip-land" aria-hidden="true"></div>
      <div class="trip-map">
        <svg aria-hidden="true"></svg>
        <div class="trip-head"><div><p class="trip-job">${escape(flow.job)}</p><h2 id="${flow.id}">${escape(flow.name)}</h2></div><p class="trip-feel">${escape(flow.feel)}.</p></div>
        <ul class="trip-list">${flow.screens.map((s, i) => node(flow, s, i) + flow.states.filter((w) => w.after === s.id).map((w) => node(flow, w)).join("")).join("")}</ul>
      </div>
      <div class="trip-foot"><p aria-hidden="true">${escape(flow.name)}</p><button class="btn go" data-open="${flow.id}">Use it<span class="sr">: ${escape(flow.name)}</span></button><button type="button" class="btn" data-ask="${flow.id}">Copy prompt</button><a class="btn" href="${skill}native/${flow.file}" target="_blank" rel="noopener">Code ↗</a></div>
    </div>
  </article>`).join("");
const trips = [...document.querySelectorAll(".trip")].map((el, i) => journey(el, flows[i]));
for (const row of document.querySelectorAll(".trip-list")) strip(row);
new ResizeObserver(() => trips.forEach((t) => t.measure())).observe($("#page"));

// ---- what you take with you: the skill in one line, or a sentence that builds a flow like this one.
$(".take code").textContent = INSTALL;
const ask = (flow) => `Build an app flow like "${flow.name}" (${flow.job.toLowerCase()}) for my product, with its own subject, look and type. Use the taste-atlas skill and read native/${flow.file} first.`;
addEventListener("click", (e) => {
  const button = e.target.closest?.("[data-install], [data-ask]");
  if (button) copyFrom(button, button.dataset.ask ? ask(find(button.dataset.ask)) : INSTALL);
});

// ---- single screens: the picks in a row, or all of them with a search.
const picks = demos.filter((d) => d.star), all = [...picks, ...demos.filter((d) => !d.star)];
const tools = $(".tools"), input = $(".tools input"), select = $(".tools select"), more = $("#more"), shelf = $("#shelf");
let shown = picks;
select.append(new Option("Every part", ""), ...[...new Set(demos.map((d) => d.element))].sort().map((k) => new Option(title(k), k)));
/** As many columns as fit, and one or two fewer when that would leave a lonely last row. */
function columns() {
  const fits = Math.max(3, Math.floor(shelf.clientWidth / 210)), n = shown.length;
  const best = [fits, fits - 1, fits - 2].filter((c) => c > 2).sort((a, b) => ((n % b || b) / b) - ((n % a || a) / a))[0];
  shelf.style.setProperty("--cols", innerWidth < 700 ? 3 : n < 6 ? fits : best ?? 3);
}
function render() {
  const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
  const open = !tools.hidden;
  shown = !open ? picks : all.filter((d) => (!select.value || d.element === select.value) && words.every((w) => `${d.name} ${title(d.element)} ${d.feel}`.toLowerCase().includes(w)));
  shelf.classList.toggle("all", open);
  shelf.innerHTML = shown.map((d) => `<li><button class="shot" data-open="${d.id}">${picture(poster(d))}${press}<span>${escape(d.name)}</span></button></li>`).join("")
    || `<li class="none">Nothing by that name. <button class="btn" type="button" id="clear">Show all ${all.length}</button></li>`;
  more.textContent = open ? "Only the picks" : `All ${all.length} screens`;
  more.setAttribute("aria-expanded", open);
  $("#screens .head p").textContent = open ? "Search by name or choose a part of the interface." : "Try one interaction at a time.";
  shelf.scrollLeft = 0; columns(); arrows();
}
const arrows = strip(shelf, [...document.querySelectorAll(".arrows button")]);
const search = () => { render(); $("#count").textContent = `${shown.length} of ${all.length} screens`; };
input.oninput = select.onchange = search;
tools.onsubmit = (e) => { e.preventDefault(); input.blur(); };
more.onclick = () => { tools.hidden = !tools.hidden; input.value = select.value = ""; search(); };
addEventListener("resize", columns);
render();
$("#rest").innerHTML = `The skill also keeps notes on <a href="${skill}mobile/apps.md" target="_blank" rel="noopener">${total.apps} real apps</a>: what each one does well, and how to build it.`;

// ---- the player. One live demo at a time, in an iframe that exists only while it is open.
const dialog = $("dialog"), screen = $(".screen"), safe = $("#safe");
const wide = matchMedia("(min-width: 900px) and (min-height: 520px)");
const find = (id) => flows.find((f) => f.id === id) || demos.find((d) => d.id === id);
let list = [], item, at, depth = 0, pushed = false, opener, stop = () => {};

function url(id, screenId) {
  const u = new URL(location.href);
  for (const [k, v] of [["demo", id], ["at", screenId]]) v ? u.searchParams.set(k, v) : u.searchParams.delete(k);
  return u;
}
/** Opens a demo, or swaps the one that is open. Opening adds one step to the history, so Back closes it; swapping adds none. */
function open(next, screenId, from) {
  if (from) list = from;
  const fresh = !dialog.open;
  if (fresh) { opener = document.activeElement; history.pushState({ demo: next.id }, "", url(next.id, screenId)); pushed = true; history.scrollRestoration = "manual"; } // the page is put where the app was, not where the browser remembers
  else history.replaceState({ demo: next.id }, "", url(next.id, screenId));
  play(next, screenId);
}
function play(next, screenId) {
  item = next; at = screenId; depth = 0;
  document.title = `${item.name} · Mobile Atlas`;
  $("#kind").textContent = item.job || title(item.element);
  $("#name").textContent = $("#now").textContent = item.name;
  $("#feel").textContent = item.feel.replace(/\.?$/, ".");
  $("#source").href = skill + "native/" + item.file;
  $("#back").disabled = $("#forward").disabled = list.length < 2;
  const jump = (s) => `<button data-jump="${s.id}" ${s.id === (at || item.screens[0].id) ? 'aria-current="true"' : ""}>${escape(s.name)}</button>`;
  $("#jump").innerHTML = item.screens ? `<h3 class="label">Start from</h3><div>${item.screens.map(jump).join("")}</div><h3 class="label">Or when</h3><div>${item.states.map(jump).join("")}</div>` : "";
  const fresh = !dialog.open;
  if (fresh) { dialog.showModal(); fit(); }
  load();
  if (fresh) grow(card()).then(() => { if (dialog.open && !leaving && !shutting) document.documentElement.classList.add("playing"); });
}

/** The screen that belongs to what is playing: the one that was pressed, unless Next was used. */
const card = () => {
  if (opener?.dataset?.open === item.id && opener.isConnected) return opener;
  if (item.screens) return $(`#flows [data-open="${item.id}"][data-at="${at || first(item)}"]`);
  return $(`#shelf [data-open="${item.id}"]`);
};
const calm = matchMedia("(prefers-reduced-motion: reduce)");
/** The pressed screen grows into the phone, and on the way out the phone goes back into its place on the page. */
function grow(from, out) {
  const img = from?.querySelector(".col-phone, img"), a = img?.getBoundingClientRect(), phone = $(".phone"), b = screen.getBoundingClientRect(), p = phone.getBoundingClientRect();
  const t = { duration: calm.matches ? 0 : out ? 300 : 460, easing: out ? "cubic-bezier(.5, 0, .3, 1)" : "cubic-bezier(.2, .8, .2, 1)", direction: out ? "reverse" : "normal", fill: "both" };
  const rest = [...dialog.querySelectorAll(".shade, .notes, .bar")].map((n) => n.animate([{ opacity: 0 }, { opacity: 1 }], t));
  const near = a && a.width && a.bottom > 0 && a.top < innerHeight && a.right > 0 && a.left < innerWidth, s = near ? a.width / b.width : 0.92;
  const move = near ? `translate(${a.left - p.left - (b.left - p.left) * s}px, ${a.top - p.top - (b.top - p.top) * s}px) scale(${s})` : `translateY(${innerHeight * 0.06}px) scale(${s})`;
  const corner = wide.matches ? ["none", "none"] : ["inset(0 round 13% / 6%)", "inset(0 round 0% / 0%)"]; // on a phone the app has square corners, its picture has not
  const main = phone.animate([{ transform: move, transformOrigin: "0 0", opacity: near ? 1 : 0, clipPath: corner[0] }, { transform: "none", transformOrigin: "0 0", opacity: 1, clipPath: corner[1] }], t);
  if (near) from.style.visibility = "hidden"; // it is the same phone, so it cannot be in two places
  const clear = () => { for (const x of [main, ...rest]) x.cancel(); if (from) from.style.visibility = ""; };
  return main.finished.then(() => { if (!out) clear(); return clear; });
}

/** The clock and battery over the live app, dark on a light screen and light on a dark one: the still of that screen tells which. */
const HOUR = { "f-dawn-list": "5:12", "f-night-berth": "21:40" }; // when these two happen, as on their stills (native-lab/scripts/posters.mjs)
const clock = $(".clock"), pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
function ink(id) {
  clock.firstChild.data = HOUR[item.id] ?? "9:41";
  const img = new Image(); img.src = poster(item, id);
  img.decode().then(() => { const k = img.naturalWidth / 402; pen.drawImage(img, 30 * k, 4 * k, 100 * k, 12 * k, 0, 0, 1, 1); const [r, g, b] = pen.getImageData(0, 0, 1, 1).data; clock.style.color = 0.3 * r + 0.59 * g + 0.11 * b < 130 ? "#fff" : "#000"; }).catch(() => {});
}

/** The chips follow the app: they say which screen is in front now. */
function now(id) {
  const buttons = [...document.querySelectorAll("#jump button")];
  if (!buttons.some((b) => b.dataset.jump === id)) return;
  ink(id);
  for (const b of buttons) b.setAttribute("aria-current", String(b.dataset.jump === id));
}

function load() {
  stop();
  const frame = document.createElement("iframe"), cover = document.createElement("div"), status = document.createElement("p");
  // On a phone the frame is the whole screen above the bar, so it only needs the space the phone's own top takes.
  const inset = getComputedStyle(safe), top = wide.matches ? 59 : parseInt(inset.paddingTop) || 0;
  const query = new URLSearchParams({ demo: item.id, ...(at && { at }), top, bottom: wide.matches ? 34 : 0 });
  frame.title = item.name;
  cover.className = "cover";
  cover.style.setProperty("--up", wide.matches ? "0px" : `calc(100vw * ${(top - 59) / 402})`); // the still has a status bar of its own; a real phone does not need a second one
  cover.style.backgroundImage = `url(${poster(item, at)})`; // already here from the shelf, until the sharp one is
  cover.innerHTML = `<img alt="" src="${large(item, at)}">`;
  status.setAttribute("role", "status");
  status.textContent = "Loading";
  cover.append(status);
  let empty, firstScreen = true;
  ink(at);
  const slow = setTimeout(() => { status.textContent = "Still loading. The first one takes the longest."; }, 7000);
  const late = setTimeout(() => fail(), 40000);
  const settle = () => { clearTimeout(slow); clearTimeout(late); clearTimeout(empty); };
  const ready = () => { settle(); cover.classList.add("gone"); setTimeout(() => cover.remove(), 250); };
  const fail = () => {
    settle();
    frame.remove();
    cover.classList.add("failed");
    status.innerHTML = `<b>${navigator.onLine ? "This one didn’t load." : "You are offline."}</b> <button class="btn go" data-retry>Try again</button> <a href="${$("#source").href}" target="_blank" rel="noopener">Read the code ↗</a>`;
  };
  const hear = (e) => {
    if (e.source !== frame.contentWindow || e.origin !== location.origin) return;
    if (e.data?.type === "lab:ready") ready();
    if (e.data?.type === "lab:failed") fail();
    if (e.data?.type === "lab:depth") depth = e.data.depth;
    if (e.data?.type === "lab:screen") {
      // The lab reports the parent screen for a state such as a declined card.
      now(firstScreen && at ? at : e.data.screen);
      firstScreen = false;
    }
  };
  frame.onload = () => {
    let doc = null;
    try { doc = frame.contentDocument; } catch { /* the browser's own error page */ }
    if (!doc?.getElementById("root")) return fail(); // no lab at that address
    empty = setTimeout(() => { if (!doc.getElementById("root").childElementCount) fail(); }, 8000);
    doc.addEventListener("keydown", (e) => { if (e.key === "Escape" && !depth) close(); });
  };
  stop = () => { settle(); removeEventListener("message", hear); };
  addEventListener("message", hear);
  frame.src = "../native/?" + query;
  screen.replaceChildren(frame, clock, cover);
}

let leaving = false; // Close always leaves; only the browser's own Back walks through a flow
function close() { if (leaving || shutting) return; if (pushed) { leaving = true; history.back(); } else shut(url()); }
let shutting = false;
async function shut(clean) {
  if (clean) history.replaceState(null, "", clean);
  if (!dialog.open || shutting) return;
  shutting = true; stop();
  document.documentElement.classList.remove("playing");
  document.title = "Mobile Atlas · Taste Atlas";
  const to = card(), box = to?.getBoundingClientRect(), away = box && (box.bottom < 0 || box.top > innerHeight || box.right < 0 || box.left > innerWidth);
  if (away) { to.closest(".is-map") ? to.dispatchEvent(new CustomEvent("trip:show", { bubbles: true })) : to.scrollIntoView({ block: "center", behavior: "instant" }); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }
  const still = document.createElement("div"); still.className = "cover"; still.innerHTML = `<img alt="" src="${poster(item, to?.dataset.at)}">`; // the page keeps the still, so the phone goes back as the still
  if (!calm.matches) { screen.append(still); still.animate([{ opacity: 0 }, { opacity: 1 }], 200); }
  const clear = await grow(to, true);
  screen.replaceChildren(); // the demo's memory goes with it
  dialog.close(); clear();
  pushed = shutting = leaving = false;
  setTimeout(() => { history.scrollRestoration = "auto"; }, 100);
  to?.focus({ preventScroll: true });
}
addEventListener("popstate", () => {
  const id = new URLSearchParams(location.search).get("demo");
  if (dialog.open && !id && depth > 0 && !leaving) { // inside a flow Back goes one screen back, like in an app
    screen.querySelector("iframe")?.contentWindow.postMessage({ type: "lab:back" }, location.origin);
    return history.forward(); 
  }
  if (!id) return shut();
  leaving = false;
  if (!dialog.open) fromLink(true);
});
/** ?demo=<id>&at=<screen> opens straight away. Closing then just clears the address, there is nothing to go back to. */
function fromLink(back) {
  const query = new URLSearchParams(location.search), found = find(query.get("demo"));
  if (!found) return query.has("demo") && history.replaceState(null, "", url());
  const screens = found.screens ? [...found.screens, ...found.states] : [];
  if (!found.screens && !shown.includes(found)) {
    tools.hidden = false;
    input.value = select.value = "";
    search();
  }
  list = found.screens ? flows : shown;
  pushed = back === true;
  play(found, screens.some((s) => s.id === query.get("at")) ? query.get("at") : undefined);
}
const step = (by) => !leaving && !shutting && open(list[(list.findIndex((d) => d.id === item.id) + by + list.length) % list.length]);

addEventListener("click", (e) => {
  const button = e.target.closest?.("button");
  if (e.target === dialog && wide.matches) close();
  if (!button) return;
  const { open: id, at: screenId, jump } = button.dataset;
  if (id) open(find(id), screenId, id.startsWith("f-") ? flows : shown);
  if (jump) open(item, jump);
  if ("retry" in button.dataset) load();
  if (button.id === "clear") { input.value = select.value = ""; search(); input.focus(); }
});
$("#close").onclick = close;
$("#reset").onclick = load;
$("#back").onclick = () => step(-1);
$("#forward").onclick = () => step(1);
dialog.oncancel = (e) => { e.preventDefault(); close(); };
addEventListener("keydown", (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || !dialog.open || list.length < 2) return;
  if (e.key === "ArrowRight") step(1);
  if (e.key === "ArrowLeft") step(-1);
});
/** On a computer the demo runs at the size of a phone and is scaled to the window. */
function fit() { dialog.style.setProperty("--s", Math.min(1, (innerHeight - 56) / 898)); }
addEventListener("resize", fit);
fromLink();
