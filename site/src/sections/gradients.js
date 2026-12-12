// Gradients: light, not colour. The atlas's eighteen premium palettes (gradients.md, learned from grainient.supply)
// running live on its three grain shaders (lit edge / horizon / ring, silk, smooth blend) through the page stage.
// Flip with the swatches, the arrows, ← → on the stage, or a sideways swipe; the next palette cross-fades in while its
// light comes up. The light leans toward the pointer (at most 7 % of the frame) and drifts 2–3 % a second.
// The tiles are slow (fps): a gradient barely moves, so while nothing scrolls or leans the stage redraws at 20 fps.
import "./gradients.css";
import "../styles/grain-gradient.css";
import { gsap, reduced } from "../lib/motion.js";
import { tile, warm } from "../lib/stage.js";
import { PALETTES, uniformsOf } from "../lib/grain-palettes.js";

const pad = (n) => String(n).padStart(2, "0");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const N = PALETTES.length;
const SHADER = { light: "grain-light", silk: "grain-silk", mesh: "grain-mesh" };
const SHAPE = (p) => (p.shader === "light" ? ["Lit edge", "Horizon", "Ring"][p.u.SHAPE] : p.shader === "silk" ? "Silk folds" : "Smooth blend");
const STILL = (p) => (p.shader === "mesh" ? "mesh" : p.shader === "silk" ? "edge" : ["edge", "horizon", "ring"][p.u.SHAPE]);
// every key a palette may set, so a tile that switches palettes never keeps the last one's value
const ZERO = { SHAPE: 0, ANGLE: 0, RAYS: 0, DISP: 0, FOLDS: 0, SPREAD: 0, LIFT: 0, GRAIN: 0, GFPS: 0, SPEED: 0 };
const lch = (s) => `oklch(${s[0]} ${s[1]} ${s[2]})`;
const isPale = (p) => p.stops[0][0] > 0.6;
const num = (v) => String(v).replace(/^0\./, ".");
// Order: start dark and warm, then walk through the shapes, so neighbours differ in shape, hue or ground.
const ORDER = ["ember", "eclipse", "infrared", "rose", "glacier", "porcelain", "oil-slick", "gilt", "cobalt", "solar-ring", "lagoon", "lime", "peach-milk", "dusk", "ultraviolet", "graphite", "midnight-bloom", "mint-paper"];
const LIST = ORDER.map((id) => PALETTES.find((p) => p.id === id)).filter(Boolean).concat(PALETTES.filter((p) => !ORDER.includes(p.id)));

export default {
  id: "gradients",
  mount(el) {
    el.innerHTML = `
      <div class="gr-stage" tabindex="0" role="region" aria-roledescription="gradient viewer" aria-label="Gradient palettes. Use the arrow keys to flip." data-cursor="Lean">
        <div class="gr-tile" aria-hidden="true"></div><div class="gr-tile" aria-hidden="true"></div>
        <div class="gr-still gg" aria-hidden="true"></div>
        <div class="gr-ui">
          <header class="gr-head">
            <p class="label gr-k">Gradients · learned from grainient.supply</p>
            <h2 class="gr-h kick"><span class="gr-h-l"><span class="gr-h-in">Light,</span></span><span class="gr-h-l"><span class="gr-h-in">not colour.</span></span></h2>
            <p class="gr-say">A premium gradient is light falling on a dark ground. Most of the frame stays dark, colour peaks halfway up the ramp, the brightest point turns near-white, and a film grain keeps it from banding. It drifts 2&ndash;3&nbsp;% a second, no faster.</p>
          </header>
          <div class="gr-foot">
            <div class="gr-now" aria-live="polite">
              <p class="gr-count"><b>01</b>/${N}</p>
              <p class="gr-name"><span class="gr-name-in"></span></p>
              <p class="gr-shape label"></p>
            </div>
            <ol class="gr-stops" aria-label="Stops, ground to core, in OKLCH"></ol>
            <div class="gr-pick" role="tablist" aria-label="Palettes">${LIST.map((p, i) => `<button type="button" class="gr-sw" role="tab" data-i="${i}" aria-selected="false" tabindex="-1" aria-label="${esc(p.name)}" data-cursor="${esc(p.name)}">${p.stops.map((s) => `<i style="background:${lch(s)}"></i>`).join("")}</button>`).join("")}</div>
            <div class="gr-nav">
              <button type="button" class="gr-arrow" data-d="-1" aria-label="Previous palette" data-cursor="Prev">←</button>
              <button type="button" class="gr-arrow" data-d="1" aria-label="Next palette" data-cursor="Next">→</button>
            </div>
          </div>
        </div>
      </div>`;

    const stageEl = el.querySelector(".gr-stage"), still = el.querySelector(".gr-still");
    const [elA, elB] = el.querySelectorAll(".gr-tile");
    const countB = el.querySelector(".gr-count b"), nameIn = el.querySelector(".gr-name-in"), shapeEl = el.querySelector(".gr-shape");
    const stopsEl = el.querySelector(".gr-stops"), sws = [...el.querySelectorAll(".gr-sw")];

    // two slow tiles; the incoming one blends over the outgoing one
    const U = new Map();
    const make = (host) => { const t = tile(host, SHADER[LIST[0].shader], { fps: 20, uniforms: () => U.get(t) }); return t; };
    const A = make(elA), B = make(elB);
    const noGl = elA.classList.contains("no-gl");
    U.set(A, {}); U.set(B, {});
    for (const t of [A, B]) { t.alpha(0); t.pause(true); }
    let front = A, back = B, fade = { a: 0 }, tw = null, cur = -1, on = false;

    const uni = (p) => ({ ...ZERO, ...uniformsOf(p), GRAIN: p.shader === "mesh" ? 0.32 : 0.42 });
    function aim(t, p) { U.set(t, uni(p)); t.set(SHADER[p.shader]); }
    function readout(i, dir) {
      const p = LIST[i];
      countB.textContent = pad(i + 1);
      nameIn.textContent = p.name; shapeEl.textContent = SHAPE(p);
      const names = isPale(p) ? ["Ground", "Field", "Field", "Field", "Field"] : ["Ground", "Deep", "Body", "Glow", "Core"];
      stopsEl.innerHTML = p.stops.map((s, k) => `<li><i style="background:${lch(s)}"></i><span class="gr-stop-k">${names[k]}</span><span class="gr-stop-v">L ${num(s[0])} C ${num(s[1])} h ${s[2]}</span></li>`).join("");
      sws.forEach((b, k) => { const sel = k === i; b.classList.toggle("is-on", sel); b.setAttribute("aria-selected", sel); b.tabIndex = sel ? 0 : -1; });
      el.classList.toggle("is-pale", isPale(p));
      if (noGl) { still.className = `gr-still gg gg--${STILL(p)}`; p.stops.forEach((s, k) => still.style.setProperty(`--g${k}`, lch(s))); }
      if (!reduced && dir) gsap.fromTo(nameIn, { yPercent: 80 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.55, ease: "out", overwrite: true });
    }
    function show(i) {
      i = (i + N) % N;
      if (i === cur) return;
      const dir = cur < 0 ? 0 : (i > cur ? 1 : -1);
      cur = i;
      readout(i, dir);
      if (noGl) return;
      const p = LIST[i];
      if (!on) { aim(front, p); if (visible) start(); return; }
      if (tw?.isActive() && fade.a < 0.5) { aim(front, p); fadeIn(0.6); return; } // still mostly the old light: re-aim
      [front, back] = [back, front];
      back.alpha(1); back.pause(false);
      aim(front, p); front.front();
      fade.a = 0; front.alpha(0); front.pause(false);
      fadeIn(0.9);
    }
    function fadeIn(dur) {
      tw?.kill();
      if (reduced) { fade.a = 1; front.alpha(1); back.pause(true); return; }
      tw = gsap.to(fade, { a: 1, duration: dur, ease: "power1.inOut", onUpdate: () => front.alpha(fade.a), onComplete: () => back.pause(true) });
    }
    function start() { on = true; front.front(); front.pause(false); fade.a = 0; front.alpha(0); fadeIn(reduced ? 0 : 1.2); }

    // run only while the section is on screen
    let visible = false;
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (noGl) return;
      if (visible && !on && cur >= 0) start();
      else if (!visible && on) { tw?.kill(); on = false; for (const t of [A, B]) { t.pause(true); t.alpha(0); } front = A; back = B; aim(front, LIST[cur]); }
    }, { rootMargin: "10% 0px" }).observe(stageEl);
    setTimeout(() => warm(Object.values(SHADER)), 2600);

    show(0);
    if (noGl) stageEl.classList.add("no-gl");

    // input
    sws.forEach((b) => b.addEventListener("click", () => show(+b.dataset.i)));
    el.querySelectorAll(".gr-arrow").forEach((b) => b.addEventListener("click", () => show(cur + +b.dataset.d)));
    const keys = (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault(); show(cur + d);
      if (e.currentTarget.classList.contains("gr-pick")) sws[cur].focus({ preventScroll: true });
    };
    el.querySelector(".gr-pick").addEventListener("keydown", keys);
    stageEl.addEventListener("keydown", (e) => { if (e.target === stageEl) keys(e); });
    // a sideways swipe flips (touch keeps vertical page scroll: touch-action pan-y)
    let sx = null;
    stageEl.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" && !e.target.closest("button")) sx = { x: e.clientX, y: e.clientY }; });
    stageEl.addEventListener("pointerup", (e) => {
      if (!sx) return;
      const dx = e.clientX - sx.x, dy = e.clientY - sx.y; sx = null;
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) show(cur + (dx < 0 ? 1 : -1));
    });
    stageEl.addEventListener("pointercancel", () => { sx = null; });

    if (!reduced) gsap.from(el.querySelectorAll(".gr-h-in"), { yPercent: 105, duration: 1.1, ease: "out", stagger: 0.09, scrollTrigger: { trigger: stageEl, start: "top 70%", once: true } });
  },
};
