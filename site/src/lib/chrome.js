// Site chrome (Builder A): velocity cursor, top pill + push-down index, scroll-velocity type,
// "/" quick search, smooth anchor jumps, and the shared style-font list. Imported by hero.js.
import "../styles/chrome.css";
import { platformSwitch } from "./platform.js";
import { SECTIONS } from "./page.js";
import { page, whole } from "./whole.js";
import { gsap, ScrollTrigger, lenis, onFrame, reduced, view } from "./motion.js";

/* ------------------------------------------------------------------ shared data */

export { SECTIONS } from "./page.js";

// what people type when they mean a section
const WORDS = {
  average: "slop generic AI look blob galaxy", elements: "components barrel", ways: "gallery carousel portfolio", shaders: "materials webgl glsl lens effects gradients grain mesh light transitions",
  styles: "wear it posters look", thinks: "ideas swap test options concept", works: "skills references sources", builds: "examples sites apps doors leaven", universe: "stars galaxy black hole ice shard",
};

const FAMILY_NAMES = {
  "historical-movement": "Historical movements", "digital-era": "Digital era", "material-surface": "Material and surface",
  "tech-ui": "Tech UI", typographic: "Typographic", illustrative: "Illustrative", "graphic-print": "Graphic print",
  editorial: "Editorial", "organic-craft": "Organic and craft", "maximal-experimental": "Maximal and experimental",
};
export const familyName = (f) => FAMILY_NAMES[f] ?? f.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());

const SHORT = {
  "navigation-web": "Navigation", "tab-bar": "Tab bar", "buttons-controls": "Buttons", "toggles-segmented": "Toggles and pickers",
  "forms-inputs": "Forms", hero: "Hero", "steps-how-it-works": "Steps", "lists-sections": "Lists", "cards-galleries": "Cards and carousels",
  "sheets-modals": "Sheets and modals", footer: "Footer", backgrounds: "Backgrounds", "type-motion": "Type in motion",
  "scroll-and-pointer-effects": "Scroll and pointer", "cursor-pointer": "Cursor", transitions: "Transitions", "numbers-data": "Numbers and data",
  "states-empty-404-loaders": "Empty, 404, loaders", onboarding: "Onboarding", "logos-brand-marks": "Logos in motion",
};
/** A short index name for an atlas element. */
export const shortTitle = (e) => SHORT[e.id] ?? e.title.split(/[,(]| and /)[0].trim();

/** Style families in data order, each with its first style index and count. */
export function families(atlas) {
  const out = new Map();
  atlas.styles.forEach((s, i) => {
    if (!out.has(s.family)) out.set(s.family, { family: s.family, name: familyName(s.family), first: i, count: 0 });
    out.get(s.family).count++;
  });
  return [...out.values()];
}

// Real atlas styles with the free Google font their own page names. `size` evens out optical size.
const FACES = [
  ["Swiss Style", "Inter Tight", "wght@700", 1, 700],
  ["Future Medieval", "UnifrakturCook", "wght@700", 1.05, 700],
  ["Art Deco", "Limelight", "", 0.95],
  ["Memphis", "Bungee", "", 0.86],
  ["Psychedelic", "Shrikhand", "", 0.95],
  ["Y2K", "Michroma", "", 0.78],
  ["Vaporwave", "VT323", "", 1.3],
  ["Pixel Art", "Pixelify Sans", "", 1.02],
  ["Micrographics", "Martian Mono", "", 0.78],
  ["Editorial Serif", "Instrument Serif", "", 1.18],
  ["Dark Luxury", "Bodoni Moda", "", 1.02],
  ["Constructivism", "Rubik Mono One", "", 0.78],
  ["Western / Americana", "Rye", "", 0.92],
  ["Gothic / Occult", "Pirata One", "", 1.1],
  ["Hand-drawn Doodle", "Caveat", "wght@700", 1.25, 700],
  ["Acid Graphics", "Unbounded", "wght@800", 0.82, 800],
  ["70s Retro", "Caprasimo", "", 0.98],
  ["Kawaii", "M PLUS Rounded 1c", "wght@800", 0.98, 800],
  ["Grunge Typography", "Special Elite", "", 0.95],
  ["Japandi / Quiet Minimal", "Shippori Mincho", "", 0.98],
  ["Tropical / Y2K Bubble", "Rubik Bubbles", "", 0.95],
];

/** The style faces that exist in this atlas: { name, label, family, weight, size, index }. */
export function styleFaces(atlas) {
  return FACES.map(([name, family, axis, size, weight = 400]) => {
    const index = atlas.styles.findIndex((s) => s.name === name);
    return index < 0 ? null : { name, label: name.split(" / ")[0], family, axis, size, weight, index };
  }).filter(Boolean);
}

let facesLoaded = false;
/** Lazily load only the glyphs these labels need (Google Fonts `text=` subsetting), one link per family. */
export function loadFaces(faces) {
  if (facesLoaded) return; facesLoaded = true;
  for (const f of faces) {
    const text = encodeURIComponent([...new Set(f.label)].join(""));
    const fam = f.family.replace(/ /g, "+") + (f.axis ? ":" + f.axis : "");
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = `https://fonts.googleapis.com/css2?family=${fam}&text=${text}&display=swap`;
    document.head.append(l);
  }
}

/* ------------------------------------------------------------------ helpers */

const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const typing = (t) => t && t.closest && t.closest("input, textarea, select, [contenteditable=''], [contenteditable='true']");
const expoInOut = (t) => (t === 0 ? 0 : t === 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2);

/** Focus goes where the page went, or the next Tab would take the page back to the link that was pressed. */
function arrive(el) {
  if (!(el instanceof HTMLElement) || el.contains(document.activeElement)) return;
  if (!el.matches("a[href], button, input, [tabindex]")) el.tabIndex = -1;
  el.focus({ preventScroll: true });
}

/** Smooth jump to an element / id / y. */
export function scrollToTarget(target, onDone, offset = 0) {
  const el = typeof target === "string" ? (target === "top" ? 0 : document.getElementById(target)) : target;
  if (el == null) return false;
  page.hurry(); whole.then(() => lenis.scrollTo(el, { offset, duration: reduced ? 0 : 1.5, immediate: reduced, easing: expoInOut, force: true, onComplete: () => { arrive(el || document.getElementById("hero")); onDone?.(); } }));
  return true;
}

/** Jump to #elements / #styles (or a section id) and tell the ribbon which card to focus. */
export function goTo(kind, index, extra) { page.hurry(); whole.then(() => go(kind, index, extra)); }
function go(kind, index, extra = {}) {
  const id = kind === "element" ? "elements" : kind === "style" ? "styles" : kind;
  let sent = false;
  const send = () => {
    if (sent || index == null) return; sent = true;
    window.dispatchEvent(new CustomEvent("atlas:focus", { detail: { kind, index, ...extra } }));
  };
  // the thing asked for, in the middle of the screen, and not the headline above it
  const el = document.getElementById(id), land = index != null && el?.querySelector("[data-land]");
  if (!scrollToTarget(land || id, send, land ? -Math.max(0, (innerHeight - land.offsetHeight) / 2) : 0)) { send(); return; }
  setTimeout(send, 1700);
}

const SCRAMBLE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*+";
/** Letters of the element's text scramble then resolve; used by index rows. */
export function scramble(el, { duration = 0.45 } = {}) {
  if (reduced) return;
  const text = el.dataset.text ?? (el.dataset.text = el.textContent);
  gsap.killTweensOf(el);
  const st = { p: 0 };
  gsap.to(st, {
    p: 1, duration, ease: "none", overwrite: true,
    onUpdate() {
      const n = Math.floor(st.p * text.length);
      let s = text.slice(0, n);
      for (let i = n; i < text.length; i++) s += text[i] === " " ? " " : SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0];
      el.textContent = s;
    },
    onComplete() { el.textContent = text; },
  });
}

/* ------------------------------------------------------------------ chrome singleton */

let chrome = null;

/** Build the chrome once. */
export function initChrome(atlas) {
  if (chrome) return chrome;
  chrome = { menu: { y: 0, open: false } };
  buildNav(atlas);
  initAnchors();
  initCursor();
  initKick();
  initSearch(atlas);
  return chrome;
}

/* ---------- nav pill + push-down index (X03) */

function buildNav(atlas) {
  const nav = h("header", "chrome-nav");
  nav.innerHTML = `
    <div class="chrome-pill">
      <a class="chrome-home" href="#top" aria-label="Taste Atlas, back to top" data-cursor="Top"><span class="chrome-logo" aria-hidden="true">Taste Atlas</span></a>
      <button class="chrome-btn chrome-find" type="button" data-cursor="Search" aria-label="Search the atlas"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.6" cy="8.6" r="5.6"/><path d="m13 13 4.4 4.4"/></svg><span>Search</span><kbd>/</kbd></button>
      <button class="chrome-btn chrome-open" type="button" aria-expanded="false" aria-controls="chrome-menu" data-cursor="Open">
        <span class="chrome-open-label">Index</span><span class="chrome-burger" aria-hidden="true"><i></i><i></i></span>
      </button>
      <button class="chrome-btn chrome-where" type="button" tabindex="-1" aria-hidden="true" data-cursor="Index"><b class="chrome-where-n">01</b><span class="chrome-where-t"></span></button>
      <i class="chrome-prog" aria-hidden="true"></i>
    </div>`;
  const platform = platformSwitch("web");
  chrome.nav = nav;

  const fams = families(atlas);
  const menu = h("div", "chrome-menu");
  menu.id = "chrome-menu";
  menu.setAttribute("aria-label", "Site index");
  menu.inert = true;
  const row = (href, label, meta, data = "") =>
    `<li><a class="chrome-row" href="${href}" ${data} data-cursor="Go"><span class="chrome-row-t">${esc(label)}</span><span class="chrome-row-m">${esc(meta)}</span></a></li>`;
  menu.innerHTML = `
    <div class="chrome-menu-in" data-lenis-prevent>
      <nav class="chrome-col chrome-col-sec" aria-label="Sections">
        <h2 class="label">Page</h2>
        <ol>${SECTIONS.map(([id, label], i) => row("#" + id, label, String(i + 1).padStart(2, "0"))).join("")}${row("./mobile/", "Mobile Atlas", "")}</ol>
      </nav>
      <nav class="chrome-col chrome-col-el" aria-label="Elements">
        <h2 class="label">${atlas.elements.length} elements</h2>
        <ol>${atlas.elements.map((e, i) => row("#elements", shortTitle(e), e.ways.length + " ways", `data-kind="element" data-index="${i}"`)).join("")}</ol>
      </nav>
      <nav class="chrome-col chrome-col-st" aria-label="Style families">
        <h2 class="label">${fams.length} style families</h2>
        <ol>${fams.map((f) => row("#styles", f.name, String(f.count), `data-kind="style" data-index="${f.first}"`)).join("")}</ol>
      </nav>
      <p class="chrome-menu-foot label"><span>Press <kbd>/</kbd> to search ${atlas.stats.ways} ways and ${atlas.stats.styles} styles</span><span>Esc closes</span></p>
    </div>`;
  const shade = h("button", "chrome-shade");
  shade.type = "button"; shade.setAttribute("aria-label", "Close index"); shade.tabIndex = -1;
  // first in the document, so the first Tab is the way around
  const page = document.getElementById("app");
  const skip = h("a", "chrome-skip", "Skip to the page"); skip.href = "#app";
  page.before(skip, nav, menu, platform, shade);

  const openBtn = nav.querySelector(".chrome-open");
  const openLabel = nav.querySelector(".chrome-open-label");
  const inner = menu.querySelector(".chrome-menu-in");
  const rows = [...menu.querySelectorAll(".chrome-row")];
  const height = () => Math.min(680, Math.round(innerHeight * 0.78));
  menu.style.setProperty("--rows", SECTIONS.length + 1);
  let H = height();

  function apply() {
    const y = chrome.menu.y;
    page.style.transform = y > 0.5 ? `translate3d(0,${y.toFixed(2)}px,0)` : "";
    menu.style.clipPath = `inset(0 0 ${Math.max(0, H - y).toFixed(2)}px 0)`;
    menu.style.visibility = y > 0.5 ? "visible" : "hidden";
    inner.style.transform = `translate3d(0,${((y - H) * 0.35).toFixed(2)}px,0)`;
    shade.style.transform = `translate3d(0,${y.toFixed(2)}px,0)`;
  }
  function setOpen(open) {
    if (open === chrome.menu.open) return Promise.resolve();
    chrome.menu.open = open;
    H = height();
    menu.style.height = H + "px";
    openBtn.setAttribute("aria-expanded", String(open));
    openLabel.textContent = open ? "Close" : "Index";
    openBtn.dataset.cursor = open ? "Close" : "Open";
    const tag = document.querySelector(".chrome-cursor.is-label .chrome-cursor-tag span");
    if (tag && openBtn.matches(":hover")) tag.textContent = openBtn.dataset.cursor;
    nav.classList.toggle("is-open", open);
    platform.classList.toggle("is-open", open);
    menu.inert = !open; page.inert = open;
    shade.style.display = open ? "block" : "none";
    if (open) lenis.stop(); else lenis.start();
    return new Promise((res) => {
      gsap.to(chrome.menu, {
        y: open ? H : 0, duration: reduced ? 0 : open ? 0.72 : 0.46, ease: open ? "out" : "inOut", overwrite: true,
        onUpdate: apply, onComplete: () => { apply(); res(); },
      });
      if (open && !reduced) gsap.fromTo(rows, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: "out", stagger: 0.012, delay: 0.12, overwrite: true });
      if (open) setTimeout(() => rows[0]?.focus({ preventScroll: true }), 80);
      else openBtn.focus({ preventScroll: true });
    });
  }
  chrome.setMenu = setOpen;
  openBtn.addEventListener("click", () => setOpen(!chrome.menu.open));
  shade.addEventListener("click", () => setOpen(false));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && chrome.menu.open) setOpen(false); });
  addEventListener("resize", () => { if (chrome.menu.open) { H = height(); menu.style.height = H + "px"; chrome.menu.y = H; apply(); } });
  for (const r of rows) {
    const t = r.querySelector(".chrome-row-t");
    r.addEventListener("pointerenter", () => scramble(t));
    r.addEventListener("focus", () => scramble(t));
    r.addEventListener("click", (e) => {
      if (!r.hash) return;
      e.preventDefault();
      const { kind, index } = r.dataset;
      const href = r.getAttribute("href").slice(1);
      setOpen(false).then(() => (kind ? goTo(kind, +index) : scrollToTarget(href)));
    });
  }
  nav.querySelector(".chrome-find").addEventListener("click", () => chrome.openSearch?.());
  menu.style.visibility = "hidden";
  initWhere(nav, () => setOpen(true));
  initDock(nav, platform);
}

/* ---------- the pill takes the name, the switch steps aside, and sections know how much room is left */

function initDock(nav, platform) {
  const home = nav.querySelector(".chrome-home"), logo = nav.querySelector(".chrome-logo"), pill = nav.querySelector(".chrome-pill");
  const root = document.documentElement;
  let docked = null;
  const place = () => {
    // The hero says the name in letters a third of a screen high; once those have gone the pill says it. One timed move
    // past a line, not a scrub: wherever you stop, the name is either there or not.
    const now = view.y > view.h * 0.55;
    if (now === docked) return;
    docked = now;
    nav.classList.toggle("is-docked", now);
    home.tabIndex = now ? 0 : -1;
    // Web or Mobile is a choice for the door and for the index; past the hero that corner belongs to the page
    platform.classList.toggle("is-away", now);
  };
  const measure = () => { home.style.setProperty("--w", Math.ceil(logo.offsetWidth) + "px"); place(); };
  onFrame(place);
  document.fonts?.ready.then(measure);
  addEventListener("resize", measure);
  addEventListener("atlas:skin", () => setTimeout(measure, 0));
  measure();

  // --chrome-left / --chrome-right: from the screen's edge to the end of what is fixed in that corner
  const room = () => {
    root.style.setProperty("--chrome-left", Math.round(pill.getBoundingClientRect().right) + "px");
    const right = [platform, document.querySelector(".skin-pill:not([hidden])")].map((x) => (x && !x.matches(".is-away") && getComputedStyle(x).display !== "none" ? innerWidth - x.getBoundingClientRect().left : 0));
    root.style.setProperty("--chrome-right", Math.round(Math.max(0, ...right)) + "px");
  };
  new ResizeObserver(room).observe(pill);
  new MutationObserver(room).observe(platform, { attributes: true, attributeFilter: ["class"] });
  addEventListener("atlas:skin", () => setTimeout(room, 60));
  addEventListener("resize", room);
  room();
}

/* ---------- where you are: the pill names the section on screen and draws the page's progress along its foot */

function initWhere(nav, openIndex) {
  const where = nav.querySelector(".chrome-where"), n = where.querySelector(".chrome-where-n"), t = where.querySelector(".chrome-where-t");
  const prog = nav.querySelector(".chrome-prog");
  where.addEventListener("click", openIndex);
  let tops = [], foot = Infinity, max = 1, cur = -2, lastY = -1;
  const measure = () => {
    tops = SECTIONS.map(([id]) => { const el = document.getElementById(id); return el ? el.getBoundingClientRect().top + scrollY : Infinity; });
    const f = document.getElementById("footer"); foot = f ? f.getBoundingClientRect().top + scrollY : Infinity; // no name down there: it belongs to no section
    max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    lastY = -1;
  };
  addEventListener("load", measure);
  addEventListener("resize", measure);
  ScrollTrigger.addEventListener("refresh", measure);
  setTimeout(measure, 0);
  onFrame(() => {
    const y = view.y;
    if (y === lastY || !tops.length) return;
    lastY = y;
    prog.style.transform = `scaleX(${Math.min(1, y / max).toFixed(4)})`;
    const probe = y + view.h * 0.45;
    let i = -1;
    for (let k = 0; k < tops.length; k++) if (tops[k] <= probe) i = k;
    if (foot <= probe) i = -1;
    if (i === cur) return;
    cur = i;
    nav.classList.toggle("has-where", i >= 0);
    if (i < 0) return;
    n.textContent = String(i + 1).padStart(2, "0");
    t.textContent = SECTIONS[i][1];
    t.dataset.text = SECTIONS[i][1];
    nav.style.setProperty("--name", 38 + n.offsetWidth + t.scrollWidth + "px"); // the pill ends where the name ends
    scramble(t, { duration: 0.35 });
  });
}

/* ---------- anchors: every in-page link glides with Lenis */

function initAnchors() {
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
    const a = e.target.closest?.('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href").slice(1);
    if (!id) return;
    if (id === "top" || document.getElementById(id)) {
      e.preventDefault();
      if (chrome.menu.open) chrome.setMenu(false).then(() => scrollToTarget(id)); else scrollToTarget(id);
    }
  });
}

/* ---------- C01 velocity cursor */

const HOT = "[data-cursor], a[href], button:not([disabled]), [role='button'], label[for], summary, input, select, textarea";

function initCursor() {
  if (!matchMedia("(pointer: fine)").matches) return;
  const c = h("div", "chrome-cursor", `<div class="chrome-cursor-ring"></div><div class="chrome-cursor-tag"><span></span></div>`);
  c.setAttribute("aria-hidden", "true");
  document.body.append(c);
  const ring = c.firstElementChild, tag = c.lastElementChild, tagText = tag.firstElementChild;
  let tx = -100, ty = -100, x = -100, y = -100, vx = 0, vy = 0, st = 0, ang = 0, shown = false, hotEl = null, idle = 0;

  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
    tx = e.clientX; ty = e.clientY;
    if (!shown) { shown = true; x = tx; y = ty; c.classList.add("is-on"); }
    idle = 0;
  }, { passive: true });
  document.addEventListener("pointerleave", () => { shown = false; c.classList.remove("is-on"); });
  addEventListener("blur", () => { shown = false; c.classList.remove("is-on"); });
  const show = () => {
    const label = hotEl?.dataset.cursor ?? "";
    c.classList.toggle("is-hot", !!hotEl);
    c.classList.toggle("is-label", !!label);
    if (label) tagText.textContent = label;
  };
  // a hot element may change its label while the pointer rests on it (the barrel: Drag, Spin, Open, an edge arrow)
  const relabel = new MutationObserver(show);
  document.addEventListener("pointerover", (e) => {
    const t = e.target.closest?.(HOT) ?? null;
    if (t === hotEl) return;
    hotEl = t;
    relabel.disconnect();
    if (t) relabel.observe(t, { attributes: true, attributeFilter: ["data-cursor"] });
    show();
  });
  addEventListener("pointerdown", () => c.classList.add("is-down"));
  addEventListener("pointerup", () => c.classList.remove("is-down"));

  onFrame((now, dt) => {
    if (!shown) return;
    if (idle > 2 && Math.abs(st) < 0.002) return;
    const k = 1 - Math.exp(-Math.max(dt, 1) / 38);
    const nx = x + (tx - x) * k, ny = y + (ty - y) * k;
    const f = 16 / Math.max(dt, 1);
    vx = (nx - x) * f; vy = (ny - y) * f;
    x = nx; y = ny;
    const sp = Math.hypot(vx, vy);
    const want = reduced || hotEl ? 0 : Math.min(sp / 45, 0.85);
    st += (want - st) * (want > st ? 0.35 : 0.18);
    if (sp > 0.4) ang = Math.atan2(vy, vx);
    c.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    ring.style.setProperty("--r", ang.toFixed(3) + "rad");
    ring.style.setProperty("--sx", (1 + st).toFixed(3));
    ring.style.setProperty("--sy", (1 - st * 0.42).toFixed(3));
    if (Math.abs(tx - x) < 0.1 && Math.abs(ty - y) < 0.1) idle++;
  });
}

/* ---------- T04 site-wide: .kick headings widen with scroll speed, then settle */

function initKick() {
  if (reduced) return;
  const items = new Map();
  const BUDGET = 150; // glyphs whose axes may change at once
  const io = new IntersectionObserver((es) => { for (const e of es) { const it = items.get(e.target); if (it) it.visible = e.isIntersecting; } });
  const scan = () => {
    for (const el of document.querySelectorAll(".kick")) {
      if (items.has(el) || el.closest("[data-kick='own'], .chrome-search, .chrome-menu")) continue;
      items.set(el, { visible: false, base: null, single: null, on: false });
      io.observe(el);
    }
  };
  let t;
  const later = () => { clearTimeout(t); t = setTimeout(scan, 250); };
  setTimeout(scan, 0);
  addEventListener("load", scan);
  document.fonts?.ready.then(() => { for (const it of items.values()) it.single = null; scan(); });
  const app = document.getElementById("app");
  if (app) new MutationObserver(later).observe(app, { childList: true, subtree: true });

  function prep(el, it) {
    const cs = getComputedStyle(el);
    const fvs = cs.fontVariationSettings;
    const wd = /"wdth"\s+(-?[\d.]+)/.exec(fvs), wg = /"wght"\s+(-?[\d.]+)/.exec(fvs);
    it.base = { wdth: wd ? +wd[1] : 100, wght: wg ? +wg[1] : +cs.fontWeight || 800 };
    const fs = parseFloat(cs.fontSize) || 16;
    const lh = parseFloat(cs.lineHeight) || fs;
    it.single = el.getBoundingClientRect().height < lh * 1.5 + 2 && el.textContent.length <= 60;
    it.chars = el.textContent.replace(/\s/g, "").length;
  }

  let kv = 0, lastKv = 0;
  onFrame(() => {
    const v = Math.abs(lenis.velocity || 0);
    const want = Math.min(1, Math.max(0, (v - 2) / 38));
    kv += (want - kv) * (want > kv ? 0.22 : 0.07);
    if (kv < 0.003) kv = 0;
    if (Math.abs(kv - lastKv) < 0.008 && !(kv === 0 && lastKv !== 0)) return;
    lastKv = kv;
    let budget = BUDGET;
    for (const [el, it] of items) {
      const live = kv > 0 && it.visible && el.isConnected;
      if (live && it.single === null) prep(el, it);
      if (live && it.single && budget - it.chars >= 0) {
        budget -= it.chars;
        if (!it.on) { it.on = true; el.style.whiteSpace = "nowrap"; }
        el.style.fontVariationSettings = `"wdth" ${Math.min(150, it.base.wdth + 32 * kv).toFixed(1)}, "wght" ${it.base.wght}`;
      } else if (it.on) {
        it.on = false; el.style.fontVariationSettings = ""; el.style.whiteSpace = "";
      }
    }
  });
}

/* ---------- "/" quick search across every way and style */

function initSearch(atlas) {
  const fams = Object.fromEntries(families(atlas).map((f) => [f.family, f.name]));
  const index = [];
  atlas.elements.forEach((e, ei) => {
    index.push({ kind: "element", index: ei, name: shortTitle(e), sub: `${e.ways.length} ways`, desc: e.title, star: false, rank: 1 });
    e.ways.forEach((w, wi) => index.push({ kind: "element", index: ei, way: wi, name: w.name, sub: shortTitle(e), desc: w.desc ?? "", star: !!w.star, rank: 0 }));
  });
  atlas.styles.forEach((s, si) => index.push({ kind: "style", index: si, name: s.name, sub: fams[s.family], desc: s.words ?? "", star: false, rank: 0.5 }));
  const st = atlas.stats;
  for (const [id, name, desc] of [["top", "What is in it", `${st.steps} steps from brief to site, web kit, page types, Expo app parts, builds`], ["install", "Install", "skill Claude Code Codex command setup"], ...SECTIONS.map(([id, name]) => [id, name, WORDS[id] ?? ""])]) {
    index.push({ kind: "page", index: null, id, name, sub: "On this page", desc, star: false, rank: 0.8 });
  }
  for (const it of index) it.hay = (it.name + " " + it.sub + " " + (it.desc || "")).toLowerCase();

  const box = h("div", "chrome-search");
  box.hidden = true;
  box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Search the atlas");
  box.innerHTML = `
    <div class="chrome-search-panel">
      <label class="chrome-search-field"><span class="sr">Search ways and styles</span>
        <input type="text" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="chrome-results" aria-autocomplete="list"
          placeholder="${matchMedia("(max-width: 700px)").matches ? "Search" : `Search ${atlas.stats.ways} ways and ${atlas.stats.styles} styles`}">
        <kbd>esc</kbd><button type="button" class="chrome-search-x">Close</button></label>
      <ul class="chrome-results" id="chrome-results" role="listbox"></ul>
      <p class="chrome-search-foot label"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>enter</kbd> jump</span><span>${index.length} entries</span></p>
    </div>`;
  document.body.append(box);
  const input = box.querySelector("input"), list = box.querySelector("ul");
  let results = [], active = 0, prevFocus = null;

  const SUGGEST = () => {
    const seen = new Set(), ways = index.filter((i) => i.star && !seen.has(i.index) && seen.add(i.index)).slice(0, 4); // one way each from four elements
    const sts = index.filter((i) => i.kind === "style" && ["Swiss Style", "Future Medieval", "Kinetic Typography", "Dither / 1-bit"].includes(i.name));
    return [...ways, ...sts];
  };
  function find(q) {
    q = q.trim().toLowerCase();
    if (!q) return SUGGEST();
    const toks = q.split(/\s+/);
    const out = [];
    for (const it of index) {
      if (!toks.every((t) => it.hay.includes(t))) continue;
      const n = it.name.toLowerCase();
      let s = it.rank + (it.star ? 0.6 : 0);
      if (n.startsWith(q)) s += 6; else if (n.includes(" " + toks[0]) || n.startsWith(toks[0])) s += 4; else if (n.includes(toks[0])) s += 2.5;
      if (it.sub.toLowerCase().includes(toks[0])) s += 1;
      out.push([s, it]);
    }
    return out.sort((a, b) => b[0] - a[0]).slice(0, 8).map((x) => x[1]);
  }
  const mark = (name, q) => {
    const t = q.trim().split(/\s+/)[0];
    if (!t) return esc(name);
    const i = name.toLowerCase().indexOf(t.toLowerCase());
    return i < 0 ? esc(name) : esc(name.slice(0, i)) + "<mark>" + esc(name.slice(i, i + t.length)) + "</mark>" + esc(name.slice(i + t.length));
  };
  function render() {
    results = find(input.value);
    active = Math.min(active, Math.max(0, results.length - 1));
    list.innerHTML = results.length ? results.map((r, i) => `
      <li role="option" id="chrome-r${i}" class="chrome-result${i === active ? " is-active" : ""}" aria-selected="${i === active}" data-i="${i}">
        <span class="chrome-result-k">${r.kind === "page" ? "Section" : r.kind === "style" ? "Style" : r.way != null ? "Way" : "Element"}</span>
        <span class="chrome-result-n">${mark(r.name, input.value)}${r.star ? '<span class="chrome-star" title="Starred">★</span>' : ""}</span>
        <span class="chrome-result-s">${esc(r.sub)}</span>
      </li>`).join("") : `<li class="chrome-empty">Nothing named that. Try a feeling: “quiet”, “glass”, “drag”.</li>`;
    input.setAttribute("aria-activedescendant", results.length ? "chrome-r" + active : "");
  }
  function open() {
    if (!box.hidden) return;
    if (chrome.menu.open) chrome.setMenu(false);
    prevFocus = document.activeElement;
    box.hidden = false; lenis.stop();
    input.value = ""; active = 0; render();
    input.focus({ preventScroll: true });
  }
  function close() {
    if (box.hidden) return;
    box.hidden = true; lenis.start();
    prevFocus?.focus?.({ preventScroll: true });
  }
  function pick(r) { if (!r) return; close(); if (r.kind === "page") { scrollToTarget(r.id); return; } goTo(r.kind, r.index, r.way != null ? { way: r.way } : {}); }
  chrome.openSearch = open;
  box.querySelector(".chrome-search-x").addEventListener("click", (e) => { e.preventDefault(); close(); });

  input.addEventListener("input", () => { active = 0; render(); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); active = (active + 1) % Math.max(1, results.length); render(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); active = (active - 1 + results.length) % Math.max(1, results.length); render(); }
    else if (e.key === "Enter") { e.preventDefault(); pick(results[active]); }
    else if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "Tab") e.preventDefault();
  });
  list.addEventListener("pointermove", (e) => {
    const li = e.target.closest("[data-i]"); if (!li || +li.dataset.i === active) return;
    active = +li.dataset.i;
    for (const n of list.children) { const on = +n.dataset.i === active; n.classList.toggle("is-active", on); n.setAttribute("aria-selected", String(on)); }
  });
  list.addEventListener("click", (e) => { const li = e.target.closest("[data-i]"); if (li) pick(results[+li.dataset.i]); });
  box.addEventListener("pointerdown", (e) => { if (e.target === box) close(); });
  addEventListener("keydown", (e) => {
    if (typing(e.target)) return;
    if ((e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) || (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey))) { e.preventDefault(); open(); }
  });
}
