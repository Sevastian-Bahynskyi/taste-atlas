// Shaders (Builder D): T07 the lenses. Every recipe name, huge, over a full-bleed sticky stage.
// The name nearest the middle of the screen (or the one under the pointer) floods the stage with that
// shader, running live. Two tiles on the shared canvas crossfade, so switching never flashes.
// Only recipes the atlas keeps are listed; every one runs.
import "./shaders.css";
import { gsap, ScrollTrigger, onFrame, lenis, reduced, view } from "../lib/motion.js";
import { tile, recipeNames, warm, upload } from "../lib/stage.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const pad = (n) => String(n).padStart(2, "0");
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const aura = (colors, shape) => ({ SHAPE: shape, ...Object.fromEntries(colors.map((c, i) => ["C" + i, rgb(c)])) });
// Aura palettes from the atlas runner (fx-runner.js AURA_MOODS): calm for the aura, blush under the heat number.
const UNI = {
  aura: aura(["#3B2FB8", "#7B3FD6", "#FF7A6B", "#0B1450", "#16C79A"], 0),
  "heat-number": aura(["#7A2E8E", "#E0569A", "#FFC0D6", "#3A0F45", "#FF9E6E"], 1),
};

export default {
  id: "shaders",
  mount(el, atlas) {
    // One row per recipe, named after the first effect that uses it, grouped by family in atlas order.
    const seen = new Set(), fams = new Map();
    for (const e of atlas.effects) {
      if (!e.shader || seen.has(e.shader) || !recipeNames.includes(e.shader)) continue;
      seen.add(e.shader);
      if (!fams.has(e.family)) fams.set(e.family, []);
      fams.get(e.family).push(e);
    }
    const rows = [...fams.values()].flat();
    const total = recipeNames.length;
    // Text recipes burn one of the site's own numbers.
    const s = atlas.stats;
    const NUM = { "thermal-number": String(s.ways), "heat-number": String(s.styles), glitch: String(s.shaders), "crt-screen": String(s.elements), "vhs-tape": String(s.refs) };

    let i = 0;
    el.innerHTML = `
      <div class="shaders-stage" aria-hidden="true">
        <div class="shaders-tile"></div><div class="shaders-tile"></div>
        <div class="shaders-scrim"></div><div class="shaders-edge"></div>
        <div class="shaders-count"><b class="shaders-count-n">01</b><span>/ ${total}</span></div>
        <div class="shaders-hud">
          <p class="shaders-hud-name"></p>
          <p class="shaders-hud-line"></p>
          <p class="shaders-hud-file"></p>
        </div>
      </div>
      <div class="shaders-body">
        <header class="shaders-head wrapx">
          <h2 class="shaders-title kick">The lenses.</h2>
          <p class="shaders-lede">${total} shader recipes, written for this repo. Hover a name and the whole page runs it.</p>
        </header>
        <div class="shaders-list wrapx">
          ${[...fams].map(([fam, list]) => `
            <section class="shaders-fam" aria-label="${esc(fam)}">
              <h3 class="shaders-fam-h">${esc(fam)}<span>${list.length}</span></h3>
              <ol>${list.map((e) => `<li><button type="button" class="shaders-row" data-i="${i}" data-cursor="Look"
                ><span class="shaders-row-n">${pad(++i)}</span><span class="shaders-row-t">${esc(e.name)}</span></button></li>`).join("")}</ol>
            </section>`).join("")}
        </div>
        <p class="shaders-foot wrapx">Recipes are sketches, not references. Check licences before you copy anything.</p>
      </div>`;

    // The stage rises out of black: while the section enters, a black edge covers the stage's top and lifts as
    // the section reaches the top, so the full-bleed world never starts on a hard line under the elements.
    const edge = el.querySelector(".shaders-edge");
    if (reduced) edge.style.opacity = 0;
    else gsap.fromTo(edge, { opacity: 1 }, { opacity: 0, ease: "none", scrollTrigger: { trigger: el, start: "top 35%", end: "top top", scrub: true } });

    const btns = [...el.querySelectorAll(".shaders-row")];
    const countN = el.querySelector(".shaders-count-n");
    const hudName = el.querySelector(".shaders-hud-name"), hudLine = el.querySelector(".shaders-hud-line"), hudFile = el.querySelector(".shaders-hud-file");
    const [elA, elB] = el.querySelectorAll(".shaders-tile");

    /* ---------- text textures: red = sharp digits, green = a soft halo (the atlas's textMask format) */
    const masks = new Map();
    function mask(text) {
      const key = text + innerWidth + "x" + innerHeight;
      if (masks.has(key)) return masks.get(key);
      const W = 1600, H = Math.round(W * innerHeight / innerWidth);
      const c = document.createElement("canvas"); c.width = W; c.height = H;
      // CPU-backed, so the texture upload is a plain copy rather than a GPU readback.
      const x = c.getContext("2d", { willReadFrequently: true });
      x.fillStyle = "#000"; x.fillRect(0, 0, W, H);
      if ("fontStretch" in x) x.fontStretch = "expanded";
      x.font = `900 100px Anybody`;
      // As tall as it can be while the number stays inside the open right half of the stage.
      const size = Math.round(Math.min(H * 0.62, (W * 0.5) / (x.measureText(text).width / 100)));
      x.font = `900 ${size}px Anybody`;
      x.textAlign = "center"; x.textBaseline = "middle";
      const cx = W * 0.66, cy = H * 0.52;
      x.filter = `blur(${Math.round(size * 0.14)}px)`; x.fillStyle = "rgb(0,255,0)"; x.fillText(text, cx, cy);
      x.globalCompositeOperation = "lighter"; x.filter = "none"; x.fillStyle = "rgb(255,0,0)"; x.fillText(text, cx, cy);
      masks.set(key, c);
      return c;
    }
    // Build and upload every number mask in idle time, and compile the lens recipes in list order, before anyone
    // scrolls here: a first switch then costs a bind, not a blur, an upload and a shader compile.
    const idle = window.requestIdleCallback ?? ((f) => setTimeout(f, 80));
    const prebake = () => { const todo = Object.values(NUM); const step = () => { const t = todo.shift(); if (t == null) return; upload(mask(t)); idle(step, { timeout: 1500 }); }; idle(step, { timeout: 1500 }); };
    document.fonts?.load("900 100px Anybody").then(() => { masks.clear(); if (front && NUM[front.name]) front.setTexture(mask(NUM[front.name])); setTimeout(prebake, 1800); });
    setTimeout(() => warm(rows.map((e) => e.shader)), 2200);

    /* ---------- two tiles on the shared canvas; the incoming one blends over the outgoing one */
    const first = rows[0].shader;
    const A = tile(elA, first, { uniforms: () => UNI[A.name] });
    const B = tile(elB, first, { uniforms: () => UNI[B.name] });
    for (const t of [A, B]) { t.alpha(0); t.pause(true); }
    let front = A, back = B, off = true, fade = { a: 0 }, tw = null;
    const texFor = (t, name) => { if (NUM[name]) t.setTexture(mask(NUM[name])); };
    const fadeIn = (dur) => {
      tw?.kill();
      if (reduced) { fade.a = 1; front.alpha(1); back.pause(true); return; }
      tw = gsap.to(fade, { a: 1, duration: dur, ease: "out", onUpdate: () => front.alpha(fade.a), onComplete: () => back.pause(true) });
    };
    function show(name) {
      if (!off && front.name === name) return;
      if (!off && tw?.isActive() && fade.a < 0.5) {
        // Mid-flip and still mostly the old world: re-aim the incoming tile instead of stacking another fade.
        front.set(name); texFor(front, name); fadeIn(0.42);
        return;
      }
      if (off) { back.pause(true); }
      else { [front, back] = [back, front]; back.alpha(1); back.pause(false); }
      front.set(name); texFor(front, name); front.front();
      fade.a = 0; front.alpha(0); front.pause(false);
      off = false;
      fadeIn(0.42);
    }
    /* ---------- which name is lit */
    let active = -1;
    function activate(n) {
      if (n === active || n < 0) return;
      const dir = n > active ? 1 : -1;
      if (active >= 0) btns[active].classList.remove("is-on");
      active = n;
      btns[n].classList.add("is-on");
      const e = rows[n];
      countN.textContent = pad(n + 1);
      if (!reduced) gsap.fromTo(countN, { yPercent: 28 * dir, opacity: 0.2 }, { yPercent: 0, opacity: 1, duration: 0.28, ease: "out", overwrite: true });
      hudName.textContent = e.name;
      hudLine.innerHTML = `<span>${esc(e.feeling)}</span><span>${esc(e.fits)}</span>`;
      hudFile.textContent = `recipes/shaders/${e.shader}.frag`;
      show(e.shader);
    }

    // Row centres in page space, cached; per frame only scrollY is read.
    let centres = [], on = false, mode = "scroll", lastPX = -1, lastPY = -1;
    function measure() {
      const y = scrollY;
      centres = btns.map((b) => { const r = b.getBoundingClientRect(); return r.top + y + r.height / 2; });
    }
    measure();
    document.fonts?.ready.then(measure);
    ScrollTrigger.addEventListener("refresh", measure);
    const app = document.getElementById("app");
    if (app && typeof ResizeObserver !== "undefined") new ResizeObserver(() => measure()).observe(app);
    addEventListener("resize", () => { masks.clear(); measure(); if (NUM[front.name]) front.setTexture(mask(NUM[front.name])); });
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && active < 0) activate(0); }).observe(el);

    // Pointer: a real move over a name wins until the page scrolls again.
    el.querySelector(".shaders-list").addEventListener("pointermove", (ev) => {
      if (ev.clientX === lastPX && ev.clientY === lastPY) return;
      lastPX = ev.clientX; lastPY = ev.clientY;
      const b = ev.target.closest(".shaders-row");
      if (!b) return;
      mode = "hover";
      activate(+b.dataset.i);
    });
    for (const b of btns) {
      b.addEventListener("focus", () => { mode = "hover"; activate(+b.dataset.i); });
      b.addEventListener("click", () => { mode = "hover"; activate(+b.dataset.i); });
    }

    onFrame(() => {
      if (!on || !centres.length) return;
      if (Math.abs(lenis.velocity || 0) > 0.3) mode = "scroll";
      if (mode !== "scroll") return;
      const mid = view.y + view.h * 0.5;
      let lo = 0, hi = centres.length - 1;
      while (lo < hi) { const m = (lo + hi) >> 1; if (centres[m] < mid) lo = m + 1; else hi = m; }
      const n = lo > 0 && Math.abs(centres[lo - 1] - mid) < Math.abs(centres[lo] - mid) ? lo - 1 : lo;
      activate(n);
    });
  },
};
