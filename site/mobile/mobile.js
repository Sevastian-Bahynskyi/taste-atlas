import "../src/styles/fonts.css";
import "../src/styles/base.css";
import "./mobile.css";
import { platformSwitch } from "../src/lib/platform.js";
import { INSTALL, copyFrom } from "../src/lib/copy.js";
import { flows, demos, apps, total } from "../src/data/mobile.json";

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
const picture = (src) => `<img loading="lazy" decoding="async" width="504" height="1096" alt="" src="${src}">`;
$(".mast").append(platformSwitch("mobile"));

// ---- the flows: every screen in order, then what happens when it goes wrong.
const shot = (flow, { id, name }) => `<li><button data-open="${flow.id}" data-at="${id}" aria-label="${escape(`${flow.name}: ${name}. Play from here`)}">${picture(poster(flow, id))}<span>${escape(name)}</span></button></li>`;
$("#flows").innerHTML = flows.map((flow) => `
  <article class="flow" aria-labelledby="${flow.id}">
    <div class="head wrapx">
      <p class="label">${flow.isNew ? "<b>New</b> " : ""}${escape(flow.job)}</p>
      <h2 id="${flow.id}">${escape(flow.name)}</h2>
      <p>${escape(flow.feel)}.</p>
      <div class="act"><button class="btn go" data-open="${flow.id}"><svg aria-hidden="true" viewBox="0 0 12 14" width="12" height="14"><path fill="currentColor" d="M1 1L11 7 1 13Z"/></svg>Play it<span class="sr">: ${escape(flow.name)}</span></button><a href="${skill}native/${flow.file}" target="_blank" rel="noopener">Code ↗</a><button type="button" class="btn ask" data-ask="${flow.id}">Copy the ask</button></div>
    </div>
    <div class="strip" role="group" aria-label="Screens of ${escape(flow.name)}">
      <ol>${flow.screens.map((s) => shot(flow, s)).join("")}</ol>
      <div class="states"><p>When it doesn’t go to plan</p><ul>${flow.states.map((s) => shot(flow, s)).join("")}</ul></div>
    </div>
  </article>`).join("");

// ---- what you take with you: the skill in one line, or a sentence that builds a flow like this one.
$(".take code").textContent = INSTALL;
const ask = (flow) => `Build an app flow like "${flow.name}" (${flow.job.toLowerCase()}) for my product, with its own subject, look and type. Use the taste-atlas skill and read native/${flow.file} first.`;
addEventListener("click", (e) => {
  const button = e.target.closest?.("[data-install], [data-ask]");
  if (button) copyFrom(button, button.dataset.ask ? ask(find(button.dataset.ask)) : INSTALL);
});

// ---- single screens: the picks, or all of them with a search.
const picks = demos.filter((d) => d.star), all = [...picks, ...demos.filter((d) => !d.star)];
const tools = $(".tools"), input = $(".tools input"), select = $(".tools select"), more = $("#more"), shelf = $("#shelf");
let shown = picks;
select.append(new Option("Every part", ""), ...[...new Set(demos.map((d) => d.element))].sort().map((k) => new Option(title(k), k)));
function render() {
  const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
  const open = !tools.hidden;
  shown = !open ? picks : all.filter((d) => (!select.value || d.element === select.value) && words.every((w) => `${d.name} ${title(d.element)} ${d.feel}`.toLowerCase().includes(w)));
  shelf.classList.toggle("all", open);
  shelf.innerHTML = shown.map((d) => `<li><button data-open="${d.id}">${picture(poster(d))}<span>${escape(d.name)}</span></button></li>`).join("")
    || `<li class="none">Nothing by that name. <button class="btn" type="button" id="clear">Show all ${all.length}</button></li>`;
  more.textContent = open ? "Only the picks" : `All ${all.length} screens`;
  more.setAttribute("aria-expanded", open);
  $("#screens .head p").textContent = open ? "Everything worth keeping, the picks first." : "One interaction each, done properly. These are the picks.";
}
const search = () => { render(); $("#count").textContent = `${shown.length} screens`; };
input.oninput = select.onchange = search;
tools.onsubmit = (e) => { e.preventDefault(); input.blur(); };
more.onclick = () => {
  tools.hidden = !tools.hidden; input.value = select.value = "";
  search();
  $("#screens").scrollIntoView();
};
render();

// ---- apps: a list to read, not to browse. The rest is in the skill.
$("#apps ul").innerHTML = apps.map((a) => {
  const [name, what = ""] = a.name.split(" · ");
  return `<li><a href="${escape(a.url)}" target="_blank" rel="noopener noreferrer"><b>${escape(name)}</b> <span>${escape(what)}</span></a></li>`;
}).join("");
$("#rest").innerHTML = `The skill keeps notes on <a href="${skill}mobile/apps.md" target="_blank" rel="noopener">${total.apps} apps</a> and <a href="${skill}styles.md" target="_blank" rel="noopener">${total.styles} styles</a>, each with a way to build it.`;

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
  if (fresh) { opener = document.activeElement; history.pushState({ demo: next.id }, "", url(next.id, screenId)); pushed = true; }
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
  if (!dialog.open) { dialog.showModal(); document.documentElement.classList.add("playing"); fit(); }
  load();
}

function load() {
  stop();
  const frame = document.createElement("iframe"), cover = document.createElement("div"), status = document.createElement("p");
  // On a phone the frame is the whole screen above the bar, so it only needs the space the phone's own top takes.
  const inset = getComputedStyle(safe), top = wide.matches ? 59 : parseInt(inset.paddingTop) || 0;
  const query = new URLSearchParams({ demo: item.id, ...(at && { at }), top, bottom: wide.matches ? 34 : 0 });
  frame.title = item.name;
  cover.className = "cover";
  cover.innerHTML = `<img alt="" src="${poster(item, at)}">`;
  status.setAttribute("role", "status");
  status.textContent = "Loading";
  cover.append(status);
  let empty;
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
  screen.replaceChildren(frame, cover);
}

let leaving = false; // Close always leaves; only the browser's own Back walks through a flow
function close() { if (pushed) { leaving = true; history.back(); } else shut(url()); }
function shut(clean) {
  if (clean) history.replaceState(null, "", clean);
  if (!dialog.open) return;
  stop();
  screen.replaceChildren(); // the demo's memory goes with it
  document.documentElement.classList.remove("playing");
  document.title = "Mobile Atlas · Taste Atlas";
  dialog.close();
  pushed = false;
  // Back to the card of what was playing last, which is the one that was pressed unless Next was used.
  const card = opener?.dataset?.open === item.id && opener.isConnected ? opener : document.querySelector(`[data-open="${item.id}"]`);
  card?.focus({ preventScroll: true });
  const box = card?.getBoundingClientRect();
  if (box && (box.bottom < 0 || box.top > innerHeight)) card.scrollIntoView({ block: "center" });
}
addEventListener("popstate", () => {
  const id = new URLSearchParams(location.search).get("demo");
  if (dialog.open && !id && depth > 0 && !leaving) { // inside a flow Back goes one screen back, like in an app
    screen.querySelector("iframe")?.contentWindow.postMessage({ type: "lab:back" }, location.origin);
    return history.forward();
  }
  leaving = false;
  if (!id) return shut();
  if (!dialog.open) fromLink(true);
});
/** ?demo=<id>&at=<screen> opens straight away. Closing then just clears the address, there is nothing to go back to. */
function fromLink(back) {
  const query = new URLSearchParams(location.search), found = find(query.get("demo"));
  if (!found) return query.has("demo") && history.replaceState(null, "", url());
  const screens = found.screens ? [...found.screens, ...found.states] : [];
  list = found.screens ? flows : found.star ? picks : all;
  pushed = back === true;
  play(found, screens.some((s) => s.id === query.get("at")) ? query.get("at") : undefined);
}
const step = (by) => open(list[(list.findIndex((d) => d.id === item.id) + by + list.length) % list.length]);

addEventListener("click", (e) => {
  const button = e.target.closest?.("button");
  if (e.target === dialog && wide.matches) close();
  if (!button) return;
  const { open: id, at: screenId, jump } = button.dataset;
  if (id) open(find(id), screenId, id.startsWith("f-") ? flows : shown);
  if (jump) open(item, jump);
  if ("retry" in button.dataset) load();
  if (button.id === "clear") { input.value = select.value = ""; search(); }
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
