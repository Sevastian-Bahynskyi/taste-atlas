// "Wear it": re-skins the whole page in a named style (S02). Kinetic Typography is home.
//
//   wearStyle(name, { from })  -> Promise   from: an Element or { x, y } the change floods out of
//   takeOff({ to })            -> Promise   back to Kinetic Typography; the skin drains into `to` (default: the pill)
//   worn()                     -> the style name being worn, or null
//   preloadSkin(name)          -> fetch the style's fonts ahead of a press
//   skinFonts(name)            -> { display, body, displayWeight, bodyWeight, specs } parsed from skins.json
//   isSkinnable(name)
//
// Applies skins.json tokens to :root, loads the style's Google fonts (only Google Fonts CSS is reachable at
// runtime), lays the style's --motif over the page background, shows a "You are wearing X" pill, persists in
// sessionStorage, and dispatches window CustomEvent("atlas:skin", { detail: { name, worn } }) inside the
// change (before the new page is captured) so sections can re-measure type.
// The change itself is a View Transition: the new skin floods over a snapshot of the old page in the style's
// own way (Bauhaus a circle, Swiss columns, pixel styles in steps, glitch in slices, Brutalism a hard cut).
import SKINS from "../data/skins.json";
import { reduced, ScrollTrigger, gsap, lenis } from "./motion.js";
import "../styles/skin.css";

const HOME = "Kinetic Typography";
const KEY = "atlas-skin";
const root = document.documentElement;
const TOKENS = [...new Set(Object.values(SKINS).flatMap((s) => Object.keys(s.tokens)))];
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

let current = null; // worn style name, or null when home
let busy = false;

export const isSkinnable = (name) => !!SKINS[name];
export const worn = () => current;

/* ---------------------------------------------------------------- fonts */

const firstFamily = (stack) => (stack.match(/^\s*['"]([^'"]+)['"]/) || stack.match(/^\s*([^,]+)/))?.[1].trim();
const specFamily = (spec) => spec.split(":")[0].replace(/\+/g, " ");
const specWeights = (spec) => {
  const m = spec.match(/@(.+)$/);
  if (!m) return [400];
  return m[1].split(";").map((x) => +x.split(",").pop()).filter(Boolean);
};

/** Parse a style's display/body families and weights from skins.json. */
export function skinFonts(name) {
  const s = SKINS[name];
  if (!s) return null;
  const display = firstFamily(s.tokens["--display"]), body = firstFamily(s.tokens["--mono"]);
  const dSpec = s.fonts.find((f) => specFamily(f) === display), bSpec = s.fonts.find((f) => specFamily(f) === body);
  const dW = dSpec ? specWeights(dSpec) : [400], bW = bSpec ? specWeights(bSpec) : [400];
  return {
    display, body, specs: s.fonts,
    displayWeight: Math.max(...dW), bodyWeight: bW.includes(400) ? 400 : Math.min(...bW),
    displaySpec: dSpec ?? null, bodySpec: bSpec ?? null,
  };
}

const fullLoaded = new Map(); // style name -> Promise (full families, used when the page wears it)
export const fullFamilies = new Set(); // families loaded in full; poster subsets must not shadow them

function addLink(href) {
  return new Promise((res) => {
    const l = document.createElement("link");
    l.rel = "stylesheet"; l.href = href; l.dataset.skin = "1";
    l.onload = () => res(true); l.onerror = () => res(false);
    document.head.append(l);
  });
}
const timeout = (ms) => new Promise((r) => setTimeout(r, ms));

/** Load a style's fonts in full (all weights in its spec). Resolves when ready or after a timeout. */
export function preloadSkin(name) {
  if (!SKINS[name] || name === HOME) return Promise.resolve();
  if (fullLoaded.has(name)) return fullLoaded.get(name);
  const f = skinFonts(name);
  const p = (async () => {
    if (!f.specs.length) return;
    f.specs.forEach((s) => fullFamilies.add(specFamily(s)));
    const ok = await Promise.race([addLink(`https://fonts.googleapis.com/css2?${f.specs.map((s) => "family=" + s).join("&")}&display=swap`), timeout(2500)]);
    if (!ok || !document.fonts) return;
    const loads = [];
    if (f.displaySpec) loads.push(document.fonts.load(`${f.displayWeight} 1em "${f.display}"`));
    if (f.bodySpec) for (const w of new Set([f.bodyWeight, 500, 700])) loads.push(document.fonts.load(`${w} 1em "${f.body}"`));
    await Promise.race([Promise.allSettled(loads), timeout(2500)]);
  })();
  fullLoaded.set(name, p);
  return p;
}

/* ---------------------------------------------------------------- tokens */

const hex = (c) => { const m = String(c).trim().match(/^#([0-9a-f]{3,8})$/i); if (!m) return null; let h = m[1]; if (h.length <= 4) h = [...h].map((x) => x + x).join(""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); };
const lum = (rgb) => { const f = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]); };

function apply(name) {
  const home = !name || name === HOME;
  const s = SKINS[home ? HOME : name];
  for (const k of TOKENS) root.style.removeProperty(k);
  for (const c of [...root.classList]) if (c.startsWith("skin-is-")) root.classList.remove(c);
  if (home) {
    root.classList.remove("skin-on", "skin-light", "skin-logo-base");
    delete root.dataset.skin;
    root.style.removeProperty("color-scheme");
  } else {
    for (const [k, v] of Object.entries(s.tokens)) root.style.setProperty(k, v);
    const bg = hex(s.tokens["--k"]);
    const light = bg ? lum(bg) > 0.4 : false;
    root.classList.add("skin-on", "skin-is-" + slug(name));
    root.classList.toggle("skin-logo-base", s.logo === "base");
    root.classList.toggle("skin-light", light);
    root.style.setProperty("color-scheme", light ? "light" : "dark");
    root.dataset.skin = name;
  }
  current = home ? null : name;
  try { home ? sessionStorage.removeItem(KEY) : sessionStorage.setItem(KEY, name); } catch {}
  pill.update();
  // let sections re-measure their type in the new face before the new page is captured
  window.dispatchEvent(new CustomEvent("atlas:skin", { detail: { name: home ? HOME : name, worn: !home } }));
  try { document.fonts?.dispatchEvent(new Event("loadingdone")); } catch {}
  fitGuard();
}

/** After the change settles: let debounced resize handlers and ScrollTrigger catch up, then guard overflow. */
function settle() {
  window.dispatchEvent(new Event("resize"));
  setTimeout(() => { fitGuard(); ScrollTrigger.refresh(); }, 220);
}

/* Display lines sized for Anybody at wdth 60-100 can overflow in a wide face (Michroma, Rubik Mono).
   Shrink only what overflows, and give it back when the skin comes off. */
const FIT_SEL = "#app h1, #app h2, #app [class*='-h-line'], #app .kick"; // *= so the right-hand '-h-line--r' lines count too
function fitGuard() {
  for (const el of document.querySelectorAll("[data-skin-fit]")) { el.style.fontSize = el.dataset.skinFit; delete el.dataset.skinFit; }
  fitLogo();
  if (!current) return;
  const hits = [];
  for (const el of document.querySelectorAll(FIT_SEL)) {
    if (el.closest(".styles-card")) continue;
    const cw = el.clientWidth, sw = el.scrollWidth;
    if (cw > 40 && sw > cw * 1.015) hits.push([el, cw / sw, parseFloat(getComputedStyle(el).fontSize)]);
  }
  for (const [el, r, fs] of hits) { el.dataset.skinFit = el.style.fontSize || ""; el.style.fontSize = (fs * r * 0.97).toFixed(1) + "px"; }
}

/* A skin with "logo": "base" docks the wordmark in Anybody (skin.css draws it). The pill opens a slot as wide as the
   wordmark in the skin's display face; pick the Anybody width axis that fills that slot. W/fs is fixed per face, so
   this is measured once per change, not per resize. */
function fitLogo() {
  root.style.removeProperty("--logo-wdth");
  if (!current || SKINS[current].logo !== "base") return;
  const mark = document.querySelector(".hero-mark");
  const fs = mark && parseFloat(mark.style.getPropertyValue("--fs")), W = mark && parseFloat(mark.style.width);
  if (!fs || !W) return;
  const m = document.createElement("span");
  m.style.cssText = "position:absolute;left:-9999px;top:0;visibility:hidden;white-space:pre;font:400 100px/1 Anybody;font-kerning:none;letter-spacing:0";
  m.textContent = "TASTE ATLAS";
  document.body.append(m);
  // inline !important: the skin neutralises font-variation-settings on body * with !important
  const at = (w) => { m.style.setProperty("font-variation-settings", `"wdth" ${w}, "wght" 800`, "important"); return m.getBoundingClientRect().width; };
  const target = (W / fs) * 100;
  let lo = 50, hi = 150, wlo = at(lo), whi = at(hi), w = 60;
  for (let i = 0; i < 3 && whi > wlo; i++) { // secant steps inside the bracket; the axis is near linear
    w = Math.max(lo, Math.min(hi, lo + ((target - wlo) / (whi - wlo)) * (hi - lo)));
    const ww = at(w);
    if (Math.abs(ww - target) < 1) break;
    if (ww < target) { lo = w; wlo = ww; } else { hi = w; whi = ww; }
  }
  m.remove();
  root.style.setProperty("--logo-wdth", w.toFixed(1));
}

/** A skin changes line lengths above the fold; keep the thing under the reader's eye where it was. */
function anchorOf(el) {
  const a = el instanceof Element && el.isConnected ? el : document.elementFromPoint(innerWidth / 2, innerHeight / 2);
  if (!a) return () => {};
  const top = a.getBoundingClientRect().top;
  return () => {
    const d = a.getBoundingClientRect().top - top;
    if (Math.abs(d) < 2) return;
    const y = Math.max(0, scrollY + d);
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y);
  };
}

/* ---------------------------------------------------------------- the flood */

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const clamp01 = (t) => Math.max(0, Math.min(1, t));
const SHAPE_OF = {
  "Swiss Style": "columns", "Grid-heavy Swiss Revival": "columns", "Neo-grotesk Minimal": "columns", "Bento Grid": "columns", "Newspaper / Broadsheet": "columns", "Editorial Serif": "columns", "Industrial Minimal": "columns", "Blueprint / Technical": "columns",
  "Pixel Art": "pixel", "Dither / 1-bit": "pixel", "ASCII / Terminal": "pixel", "Lo-fi Web 1.0": "pixel", "Micrographics": "pixel",
  "Glitch Art": "slices", "Cyberpunk": "slices", "Tech-noir": "slices", "Acid Graphics": "slices", "Photocopy / Xerox": "slices", "Anti-design": "slices",
  "Vaporwave": "rise", "Retro-futurism": "rise", "70s Retro": "rise", "Western / Americana": "rise", "Japandi / Quiet Minimal": "rise",
  "Art Deco": "diamond", "Future Medieval": "diamond", "Gothic / Occult": "diamond", "Dark Luxury": "diamond", "Constructivism": "diamond",
  "Brutalism": "cut",
};
const shapeFor = (name) => SHAPE_OF[name] ?? "circle";

function frames(shape, x, y) {
  const W = innerWidth, H = innerHeight;
  const R = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 8;
  const K = 28;
  const at = (fn) => Array.from({ length: K + 1 }, (_, i) => ({ clipPath: fn(i / K) }));
  switch (shape) {
    case "pixel": return { kf: [{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${R}px at ${x}px ${y}px)` }], easing: "steps(9, jump-end)", duration: 720 };
    case "columns": { // twelve columns drop in, left to right from the button's side
      const n = 12, cw = W / n, from = x / W;
      return { kf: at((t) => {
        const pts = [];
        for (let i = 0; i < n; i++) {
          const d = Math.abs((i + 0.5) / n - from);
          const h = ease(clamp01(t * 1.55 - d * 0.55)) * (H + 2);
          const x0 = (i * cw).toFixed(1), x1 = ((i + 1) * cw + 0.6).toFixed(1);
          pts.push(`${x0}px 0px`, `${x0}px ${h.toFixed(1)}px`, `${x1}px ${h.toFixed(1)}px`, `${x1}px 0px`);
        }
        return `polygon(${pts.join(",")})`;
      }), easing: "linear", duration: 860 };
    }
    case "slices": { // horizontal bands tear in at random offsets
      const n = 16, bh = H / n, seed = [...Array(n)].map((_, i) => ((Math.sin(i * 91.7) * 43758.55) % 1 + 1) % 1);
      return { kf: at((t) => {
        const pts = [];
        for (let i = 0; i < n; i++) {
          const w = ease(clamp01(t * 1.7 - seed[i] * 0.7)) * (W + 2);
          const fromRight = i % 2 === 1, y0 = (i * bh).toFixed(1), y1 = ((i + 1) * bh + 0.6).toFixed(1);
          const a = fromRight ? W - w : 0, b = fromRight ? W : w;
          pts.push(`0px ${y0}px`, `${a.toFixed(1)}px ${y0}px`, `${a.toFixed(1)}px ${y1}px`, `${b.toFixed(1)}px ${y1}px`, `${b.toFixed(1)}px ${y0}px`, `0px ${y0}px`);
        }
        return `polygon(${pts.join(",")})`;
      }), easing: "steps(14, jump-end)", duration: 640 };
    }
    case "rise": return { kf: at((t) => { // a horizon rises from the bottom with a slow swell
      const e = ease(t), top = H * (1 - e) - 1, amp = 60 * Math.sin(Math.PI * e), pts = [`0px ${H}px`];
      for (let i = 0; i <= 12; i++) { const px = (W * i) / 12; pts.push(`${px.toFixed(1)}px ${(top + amp * Math.sin(i / 12 * Math.PI)).toFixed(1)}px`); }
      pts.push(`${W}px ${H}px`);
      return `polygon(${pts.join(",")})`;
    }), easing: "linear", duration: 900 };
    case "diamond": { const r = (Math.max(x, W - x) + Math.max(y, H - y)) + 8;
      return { kf: [0, 1].map((t) => ({ clipPath: `polygon(${x}px ${y - r * t}px, ${x + r * t}px ${y}px, ${x}px ${y + r * t}px, ${x - r * t}px ${y}px)` })), easing: "cubic-bezier(.77,0,.175,1)", duration: 860 }; }
    default: return { kf: [{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${R}px at ${x}px ${y}px)` }], easing: "cubic-bezier(.77,0,.175,1)", duration: 820 };
  }
}

function originOf(from) {
  if (!from) return { x: innerWidth / 2, y: innerHeight / 2 };
  if (from instanceof Element) { const r = from.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  return from;
}

async function transition(update, { shape, origin, out }) {
  const canVT = !reduced && typeof document.startViewTransition === "function" && shape !== "cut";
  if (!canVT) { update(); return; }
  root.classList.add("skin-vt", out ? "skin-vt-out" : "skin-vt-in");
  let vt;
  try { vt = document.startViewTransition(update); } catch { update(); root.classList.remove("skin-vt", "skin-vt-in", "skin-vt-out"); return; }
  try {
    await vt.ready;
    const { kf, easing, duration } = frames(shape, origin.x, origin.y);
    const opts = { duration, easing, fill: "both" };
    if (out) {
      root.animate(kf, { ...opts, direction: "reverse", duration: duration * 0.8, pseudoElement: "::view-transition-old(root)" });
      root.animate([{ filter: "brightness(.55)" }, { filter: "brightness(1)" }], { duration: duration * 0.8, easing: "ease-out", fill: "both", pseudoElement: "::view-transition-new(root)" });
    } else {
      root.animate(kf, { ...opts, pseudoElement: "::view-transition-new(root)" });
      root.animate([{ filter: "brightness(1)" }, { filter: "brightness(.45)" }], { duration, easing: "ease-in", fill: "both", pseudoElement: "::view-transition-old(root)" });
    }
    await vt.finished;
  } catch {} finally { root.classList.remove("skin-vt", "skin-vt-in", "skin-vt-out"); }
}

/* ---------------------------------------------------------------- public */

export async function wearStyle(name, { from } = {}) {
  if (!SKINS[name]) return;
  if (name === HOME) return takeOff({ to: from });
  if (busy || current === name) return;
  busy = true;
  try {
    const origin = originOf(from);
    root.classList.add("skin-loading");
    await preloadSkin(name);
    root.classList.remove("skin-loading");
    const keep = anchorOf(from);
    await transition(() => { apply(name); keep(); toast.show(`Wearing ${name}`, 1100); }, { shape: shapeFor(name), origin });
    settle();
  } finally { busy = false; root.classList.remove("skin-loading"); }
}

export async function takeOff({ to } = {}) {
  if (!current || busy) return;
  busy = true;
  const was = current;
  try {
    const origin = originOf(to ?? pill.button());
    const keep = anchorOf(to instanceof Element && !to.closest(".skin-pill") ? to : null);
    await transition(() => { apply(null); keep(); toast.show(`Back to ${HOME}.`, 2000); }, { shape: shapeFor(was), origin, out: true });
    settle();
  } finally { busy = false; }
}

/* ---------------------------------------------------------------- pill, toast, motif layer */

const motif = document.createElement("div");
motif.className = "skin-motif"; motif.setAttribute("aria-hidden", "true");

const toast = (() => {
  const el = document.createElement("p");
  el.className = "skin-toast"; el.setAttribute("role", "status");
  let t = 0;
  return {
    el,
    show(text, ms) {
      el.textContent = text; el.classList.add("is-on");
      clearTimeout(t); t = setTimeout(() => el.classList.remove("is-on"), ms);
    },
  };
})();

const pill = (() => {
  const el = document.createElement("div");
  el.className = "skin-pill"; el.hidden = true;
  el.innerHTML = `<span class="skin-pill-sw" aria-hidden="true"><i></i><i></i><i></i></span><p class="skin-pill-t">You are wearing <b></b>.</p><button type="button" class="skin-pill-off" data-cursor="Off">Take it off <kbd>Esc</kbd></button>`;
  const name = el.querySelector("b"), off = el.querySelector(".skin-pill-off");
  off.addEventListener("click", () => takeOff({ to: off }));
  let shown = false;
  return {
    el,
    button: () => off,
    update() {
      const on = !!current;
      if (on) name.textContent = current;
      if (on === shown) return;
      shown = on;
      el.hidden = !on;
      if (on && !reduced) gsap.fromTo(el, { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "out", delay: 0.5 });
    },
  };
})();

const typing = (t) => t?.closest?.("input, textarea, select, [contenteditable='true'], [contenteditable='']");
addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !current || typing(e.target)) return;
  if (document.querySelector(".chrome-nav.is-open, .elements-sheet:not([hidden]), [aria-modal='true']:not([hidden])")) return;
  takeOff();
}, { capture: true });

function boot() {
  document.body.prepend(motif);
  document.body.append(pill.el, toast.el);
  let saved = null;
  try { saved = sessionStorage.getItem(KEY); } catch {}
  if (saved && SKINS[saved] && saved !== HOME) {
    apply(saved);
    preloadSkin(saved).then(() => { try { document.fonts?.dispatchEvent(new Event("loadingdone")); } catch {} settle(); });
  }
}
if (document.body) boot(); else addEventListener("DOMContentLoaded", boot, { once: true });

export { HOME, SKINS };
