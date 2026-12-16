import "../src/styles/fonts.css";
import "../src/styles/base.css";
import "./mobile.css";
import { platformSwitch } from "../src/lib/platform.js";
import { demos, apps, styles } from "../src/data/mobile.json";

const $ = selector => document.querySelector(selector);
const escape = text => String(text).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const repo = "https://github.com/Sevastian-Bahynskyi/taste-atlas/blob/main/skills/taste-atlas/native/";
const first = (a, b) => Number(b.star) - Number(a.star);
const collections = { Demos: demos.sort(first), Apps: apps.sort(first), Styles: styles.sort(first) };
const titles = {
  "states-empty-404-loaders": "States and loaders", "live-activities-widgets": "Live Activities and widgets",
  "ai-chat": "AI and chat", "type-motion": "Type in motion", "toggles-segmented": "Toggles and pickers",
  "tab-bar": "Tab bar", "feedback-toasts": "Feedback and toasts",
};
const title = id => titles[id] || id.replaceAll("-", " and ").replace(/^./, c => c.toUpperCase());
const fit = { strong: "Strong fit", works: "Works", careful: "Use with care", avoid: "Avoid", mobile: "Mobile first" };
const image = demo => "../previews/" + demo.id + ".webp";
const dialog = $("dialog");
const input = $("input");
const select = $("select");
const stars = $("#stars");
const results = $("#results");
const nav = $(".toolbar nav");
$(".mast").append(platformSwitch("mobile"));

const feature = ["grain-coast", "aura-poster", "dust-print", "tidal-glass", "windup", "foil-century", "first-flight", "flower-focus"]
  .map(key => demos.find(d => d.id === "n-" + key)).filter(Boolean);
const deck = $("#deck");
const cards = feature.map(d => {
  const button = document.createElement("button");
  button.innerHTML = '<img width="504" height="1096" alt="" draggable="false" src="' + image(d) + '">';
  deck.append(button);
  return button;
});
let featured = 0;
function turn(step) {
  featured = (featured + step + cards.length) % cards.length;
  cards.forEach((card, i) => {
    const delta = (i - featured + cards.length) % cards.length;
    const pos = delta > cards.length / 2 ? delta - cards.length : delta;
    card.dataset.slot = Math.abs(pos) > 1 ? "away" : String(pos);
    card.inert = Math.abs(pos) > 1;
    card.setAttribute("aria-label", (pos === 0 ? "Play " : "Show ") + feature[i].name);
  });
  $(".caption").textContent = feature[featured].name;
}
turn(0);
$("#prev").onclick = () => turn(-1);
$("#next").onclick = () => turn(1);
$("#play").onclick = () => openDemo(feature[featured], feature);
let origin;
deck.onpointerdown = e => { origin = e.clientX; };
deck.onpointercancel = () => { origin = undefined; };
deck.onpointerup = e => {
  if (Math.abs(origin - e.clientX) > 35) {
    turn(Math.sign(origin - e.clientX));
    origin = null;
  }
};
deck.onclick = e => {
  const card = e.target.closest("button");
  if (!card || (origin === null && e.detail)) return;
  const step = Number(card.dataset.slot);
  if (!step) $("#play").click();
  else turn(step);
};

let collection, matches;
function demoCard(d) {
  return '<button class="demo" data-demo="' + d.id + '"><span class="poster"><img loading="lazy" decoding="async" width="504" height="1096" alt="" src="' + image(d) +
    '"><span aria-hidden="true">Play ↗</span></span><span class="label">' + (d.star ? '★ ' : '') + title(d.element) + '</span><strong>' + escape(d.name) + '</strong></button>';
}
function link(label, url) {
  return '<a href="' + escape(url) + '" target="_blank" rel="noopener noreferrer">' + escape(label) + ' ↗</a>';
}
function entry(d) {
  const app = collection === "Apps";
  const group = app ? title(d.elements[0]) : fit[d.fit || "mobile"];
  const description = app ? d.description : d.marks.join(". ") + ".";
  const links = app ? link("Open app", d.url) : d.examples.map(e => link(/^Source/.test(e.title) ? new URL(e.url).hostname.replace(/^www\./, "") : e.title, e.url)).join("");
  return '<details><summary><span class="label">' + (d.star ? '★ ' : '') + group + '</span><strong>' + escape(d.name) +
    '</strong></summary><div><p>' + escape(description) + '</p><p><b>React Native</b> ' +
    (d.layer ? '(' + escape(d.layer.replaceAll("-", " ")) + ') ' : '') + escape(d.build) + '</p><div class="links">' + links + '</div></div></details>';
}
function render() {
  const words = input.value.toLowerCase().trim().split(/\s+/);
  const picks = stars.getAttribute("aria-pressed") === "true";
  matches = collections[collection].filter(d => {
    if (picks && !d.star) return false;
    if (select.value && !(d.elements || [d.element || d.fit || "mobile"]).includes(select.value)) return false;
    const text = [d.name, d.id, d.element, d.feel, d.description, d.build, d.marks, d.elements, d.layer].join(" ").replaceAll("-", " ").toLowerCase();
    return words.every(w => text.includes(w.replaceAll("-", " ")));
  });
  $("#total").textContent = matches.length + " / " + collections[collection].length;
  results.classList.toggle("grid", collection === "Demos");
  results.innerHTML = matches.length ? matches.map(collection === "Demos" ? demoCard : entry).join("") :
    '<div class="empty">No matches. <button class="btn">Clear filters</button></div>';
}
function browse(name) {
  collection = name;
  input.value = "";
  input.placeholder = "Search " + name.toLowerCase();
  stars.setAttribute("aria-pressed", "false");
  for (const button of nav.children) button.setAttribute("aria-pressed", String(button.dataset.name === name));
  const style = name === "Styles";
  const options = style ? Object.keys(fit) : [...new Set(collections[name].flatMap(d => d.elements || [d.element]))].sort();
  select.replaceChildren(new Option(style ? "All fits" : "All elements", ""), ...options.map(k => new Option(style ? fit[k] : title(k), k)));
  render();
}
for (const [name, list] of Object.entries(collections)) {
  const button = document.createElement("button");
  button.dataset.name = name;
  button.innerHTML = name + " <sup>" + list.length + "</sup>";
  button.onclick = () => browse(name);
  nav.append(button);
}
select.onchange = input.oninput = render;
stars.onclick = () => {
  stars.setAttribute("aria-pressed", String(stars.getAttribute("aria-pressed") !== "true"));
  render();
};
results.onclick = e => {
  if (e.target.closest(".empty button")) return browse(collection);
  const button = e.target.closest(".demo");
  if (button) openDemo(matches.find(d => d.id === button.dataset.demo), matches);
};
browse("Demos");

let playlist, current;
function openDemo(demo, list) {
  playlist = list;
  current = list.indexOf(demo);
  $("#element").textContent = title(demo.element);
  $("#name").textContent = demo.name;
  $("#feel").textContent = demo.feel;
  $("#source").href = repo + demo.file;
  $("#back").disabled = $("#forward").disabled = list.length < 2;
  const screen = $(".screen");
  const frame = document.createElement("iframe");
  frame.title = demo.name;
  frame.src = "../native/?demo=" + encodeURIComponent(demo.id);
  const cover = document.createElement("img");
  cover.alt = "";
  cover.src = image(demo);
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  status.textContent = "Loading demo…";
  const timer = setTimeout(() => { status.textContent = "Demo unavailable. Try Restart."; }, 20000);
  frame.onload = () => {
    const doc = frame.contentDocument;
    const check = () => {
      // Entrance animations can hide all mounted text until the next frame.
      if (!doc?.getElementById("root")?.textContent?.trim()) return;
      clearTimeout(timer);
      cover.remove();
      status.remove();
      observer.disconnect();
    };
    const observer = new MutationObserver(check);
    if (doc) {
      doc.addEventListener("keydown", shortcuts);
      observer.observe(doc.body, { childList: true, characterData: true, subtree: true });
      check();
    }
  };
  screen.replaceChildren(frame, cover, status);
  if (!dialog.open) dialog.showModal();
}
function move(step) {
  openDemo(playlist[(current + step + playlist.length) % playlist.length], playlist);
}
function shortcuts(e) {
  if (dialog.open && e.key === "Escape") dialog.close();
  if (e.target.closest("input,textarea,select,[contenteditable]") || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.target.ownerDocument !== document) return;
  if (e.key === "/" && !dialog.open) { e.preventDefault(); input.focus(); }
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    const step = e.key === "ArrowRight" ? 1 : -1;
    if (dialog.open) move(step);
    else if (deck.getBoundingClientRect().bottom > 0) turn(step);
  }
}
document.addEventListener("keydown", shortcuts);
$("#back").onclick = () => move(-1);
$("#forward").onclick = () => move(1);
$("#reset").onclick = () => move(0);
$("#close").onclick = () => dialog.close();
dialog.onclose = () => $(".screen").replaceChildren();
dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
