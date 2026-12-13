// Gradients: light, not colour. The atlas's eighteen premium palettes (gradients.md, learned from grainient.supply),
// all at once on a twist band: three lanes on a ribbon that bends round a cylinder and twists with distance, so each
// tile turns and shades as it passes, the way light falls on a surface. 18 tiles are exactly one lap: none repeats.
// Desktop lies the ribbon on its side and it flows sideways; a phone stands it up. Idle drift 0.1 tile a second;
// drag, a sideways wheel or swipe, or ← → turn it with inertia. A vertical wheel always scrolls the page.
// Cost: every palette is rendered once by its real grain shader into a texture array (two frames, 20 s apart, that
// cross-fade on a slow sine, so the band breathes without a shader running); only the palette in focus runs its
// shader live, full size, at 24 fps. The band draws itself on the page stage (stage.js tile({ draw })).
// Sort by one of the five things that vary (shape, ground, hue, light, grain): the tiles re-deal and every tag says
// that facet. Tap a tile: it flies to the front, runs live, and a plate lists its five settings and five stops.
import "./gradients.css";
import "../styles/grain-gradient.css";
import { gsap, reduced } from "../lib/motion.js";
import { tile, warm, recipe, uniform } from "../lib/stage.js";
import { PALETTES, uniformsOf } from "../lib/grain-palettes.js";

const rm = reduced;
const pad = (n) => String(n).padStart(2, "0");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const lch = (s) => `oklch(${s[0]} ${s[1]} ${s[2]})`;
const num = (v) => String(v).replace(/^0\./, ".");
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
const ease = (t) => t * t * (3 - 2 * t);
const wrap = (v, m) => ((v % m) + m) % m;
const TAU = Math.PI * 2, D2R = Math.PI / 180;

const SHADER = { light: "grain-light", silk: "grain-silk", mesh: "grain-mesh" };
const STILL = (p) => (p.shader === "mesh" ? "mesh" : p.shader === "silk" ? "edge" : ["edge", "horizon", "ring"][p.u.SHAPE]);
// every key a palette may set, so a shared program never keeps the last palette's value
const ZERO = { SHAPE: 0, ANGLE: 0, RAYS: 0, DISP: 0, FOLDS: 0, SPREAD: 0, LIFT: 0, GRAIN: 0, GFPS: 0, SPEED: 0 };
// The section's grain, as it always was: .42 on the lit forms and silk, .32 on the smooth blends.
const grainOf = (p) => (p.shader === "mesh" ? 0.32 : 0.42);
const uni = (p) => ({ ...ZERO, ...uniformsOf(p), GRAIN: grainOf(p) });
const isPale = (p) => p.stops[0][0] > 0.6;
// Order: start dark and warm, then walk through the shapes, so neighbours differ in shape, hue or ground.
const ORDER = ["ember", "eclipse", "infrared", "rose", "glacier", "porcelain", "oil-slick", "gilt", "cobalt", "solar-ring", "lagoon", "lime", "peach-milk", "dusk", "ultraviolet", "graphite", "midnight-bloom", "mint-paper"];
const LIST = ORDER.map((id) => PALETTES.find((p) => p.id === id)).filter(Boolean).concat(PALETTES.filter((p) => !ORDER.includes(p.id)));
const N = LIST.length;

// ---- the five things that vary, read off the palettes -------------------------------------------------------------
function hueSpan(p) {
  const hs = p.stops.filter((s) => s[1] >= 0.05).map((s) => s[2]).sort((a, b) => a - b);
  if (!hs.length) return 0;
  let gap = 0;
  for (let i = 0; i < hs.length; i++) gap = Math.max(gap, i ? hs[i] - hs[i - 1] : 360 - hs[hs.length - 1] + hs[0]);
  return 360 - gap;
}
const shapeOf = (p) => (p.shader === "light" ? ["Lit edge", "Horizon", "Ring"][p.u.SHAPE] : p.shader === "silk" ? "Silk folds" : "Smooth blend");
const groundOf = (p) => { const g = p.stops[0]; return g[0] > 0.9 ? "Pale paper" : g[1] < 0.012 ? "Dark, neutral" : g[2] >= 180 && g[2] < 330 ? "Dark, cool" : "Dark, warm"; };
const hueOf = (p) => { const s = hueSpan(p); return s <= 20 ? "One hue" : s <= 100 ? "Analogous" : "Cool shadow, warm light"; };
// Where the light comes from: the brightness-weighted centre of each baked frame, binned (measured once, 12 Dec).
const R_ = "From the right", B_ = "From below", UR = "From the upper right", UL = "From the upper left", DF = "Diffuse";
const LIGHT = { ember: R_, cobalt: R_, ultraviolet: R_, rose: B_, gilt: B_, glacier: R_, lime: B_, dusk: R_, eclipse: UL, "solar-ring": UL, infrared: UR, "oil-slick": UR, lagoon: UR, graphite: UR, porcelain: DF, "peach-milk": DF, "mint-paper": DF, "midnight-bloom": DF };
const FACETS = [
  { id: "shape", name: "Shape", groups: ["Lit edge", "Horizon", "Ring", "Silk folds", "Smooth blend"], short: ["Lit edge", "Horizon", "Ring", "Silk", "Blend"], of: shapeOf,
    say: { "Lit edge": "One crisp edge, a long tail of colour", "Horizon": "A planet's limb rising from below", "Ring": "An eclipse: light round a dark disc", "Silk folds": "Long motion-blurred folds of light", "Smooth blend": "Soft fields, no single source" } },
  { id: "ground", name: "Ground", groups: ["Dark, warm", "Dark, cool", "Dark, neutral", "Pale paper"], tag: ["Dark warm", "Dark cool", "Dark neutral", "Pale paper"], short: ["Warm", "Cool", "Neutral", "Pale"], of: groundOf,
    say: { "Dark, warm": "Near-black tinted toward red or amber", "Dark, cool": "Near-black tinted toward blue or violet", "Dark, neutral": "Near-black with no tint at all", "Pale paper": "L .97: here the light is the colour" } },
  { id: "hue", name: "Hue", groups: ["One hue", "Analogous", "Cool shadow, warm light"], tag: ["One hue", "Analogous", "Two hues"], of: hueOf,
    say: { "One hue": "Within 20 degrees all the way up the ramp", "Analogous": "Steps 20 to 100 degrees on the way up", "Cool shadow, warm light": "Two hues, split by lightness" } },
  { id: "light", name: "Light", groups: [B_, R_, UR, UL, DF], tag: ["From below", "From right", "Upper right", "Upper left", "Diffuse"], short: ["Below", "Right", "Up right", "Up left", "Diffuse"], of: (p) => LIGHT[p.id] ?? DF,
    say: { [B_]: "A horizon: the light climbs the frame", [R_]: "A lit edge, the bright side on the right", [UR]: "Silk folds, the light high and right", [UL]: "A ring, brightest round its upper-left rim", [DF]: "Soft fields, no single source" } },
  { id: "grain", name: "Grain", groups: ["Film .42", "Film .32"], tag: ["Grain .42", "Grain .32"], of: (p) => (grainOf(p) > 0.4 ? "Film .42" : "Film .32"),
    say: { "Film .42": "Luminance only, strongest in the midtones: the ramp never bands", "Film .32": "A lighter film on the smooth blends" } },
];
const tagOf = (F, v, small) => { const k = F.groups.indexOf(v); return small && F.short ? F.short[k] : F.tag ? F.tag[k] : v; };
LIST.forEach((p) => { p.f = FACETS.map((F) => F.of(p)); });
const ROWS = ["Shape", "Ground", "Hue", "Light", "Grain"];
function detail(p, k) {
  if (k === 1) return `${p.f[1]} · L ${num(p.stops[0][0])}`;
  if (k === 2) { const s = Math.round(hueSpan(p)); return `${p.f[2]} · ${s <= 3 ? Math.round(p.stops[2][2]) + "°" : s + "° span"}`; }
  if (k === 4) return `Film grain · ${grainOf(p).toFixed(2)}`;
  return p.f[k];
}

// ---- tiny maths: quaternions, 4x4, projection --------------------------------------------------------------------
const qI = () => [0, 0, 0, 1];
const qAx = (ax, a) => { const s = Math.sin(a / 2), c = Math.cos(a / 2); return ax === "x" ? [s, 0, 0, c] : ax === "y" ? [0, s, 0, c] : [0, 0, s, c]; };
const qMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const qRot = (q, v) => { const [x, y, z, w] = q, [vx, vy, vz] = v; const tx = 2 * (y * vz - z * vy), ty = 2 * (z * vx - x * vz), tz = 2 * (x * vy - y * vx); return [vx + w * tx + y * tz - z * ty, vy + w * ty + z * tx - x * tz, vz + w * tz + x * ty - y * tx]; };
function qSlerp(a, b, t) {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1;
  if (d < 0) { d = -d; s = -1; }
  let k0, k1;
  if (d > 0.9995) { k0 = 1 - t; k1 = t * s; } else { const th = Math.acos(d), sn = Math.sin(th); k0 = Math.sin((1 - t) * th) / sn; k1 = (Math.sin(t * th) / sn) * s; }
  const r = [a[0] * k0 + b[0] * k1, a[1] * k0 + b[1] * k1, a[2] * k0 + b[2] * k1, a[3] * k0 + b[3] * k1], l = Math.hypot(...r) || 1;
  return r.map((v) => v / l);
}
function modelMat(p, q, out) {
  const [x, y, z, w] = q;
  out.set([1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 0, 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 0, 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y), 0, p[0], p[1], p[2], 1]);
  return out;
}
const mul4 = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
const poseNew = () => ({ p: [0, 0, 0], q: qI(), s: 1, bend: 0, axis: 0, o: 1, b: 1 });
const mixPose = (a, b, t, o) => {
  o.p = [lerp(a.p[0], b.p[0], t), lerp(a.p[1], b.p[1], t), lerp(a.p[2], b.p[2], t)]; o.q = qSlerp(a.q, b.q, t); o.s = lerp(a.s, b.s, t);
  o.bend = lerp(a.bend, b.bend, t); o.axis = t < 0.5 ? a.axis : b.axis; o.o = lerp(a.o, b.o, t); o.b = lerp(a.b, b.b, t); return o;
};

// ---- GL: the bent card and the bake ----------------------------------------------------------------------------------
const TW = 320, TH = 356, LAYERS = N * 2, FRAME_DT = 20, SEG = 24, FOV = 30 * D2R;
const baseT = (i) => 24 + i * 1.7;
const CVS = `#version 300 es
uniform mat4 uVP, uM; uniform vec2 uSize; uniform float uBend, uAxis, uS;
out vec2 vUv;
void main() {
  float a = float(gl_VertexID >> 1) / ${SEG}.0, b = float(gl_VertexID & 1);
  vec2 uv = uAxis < 0.5 ? vec2(a, b) : vec2(b, a); vec2 p = (uv - 0.5) * uSize; vec3 q = vec3(p, 0.0); float K = uBend;
  if (abs(K) > 1e-5) { if (uAxis < 0.5) { float t = p.x * K; q = vec3(sin(t) / K, p.y, (cos(t) - 1.0) / K); } else { float t = p.y * K; q = vec3(p.x, sin(t) / K, (cos(t) - 1.0) / K); } }
  gl_Position = uVP * (uM * vec4(q * uS, 1.0)); vUv = uv;
}`;
const CFS = `#version 300 es
precision highp float; precision highp sampler2DArray;
uniform sampler2DArray uTex; uniform sampler2D uLive; uniform float uLA, uLB, uMix, uLiveMix, uO, uB, uRad, uFadeOn; uniform vec2 uAsp, uFade; uniform vec3 uBg; uniform vec4 uEdge;
in vec2 vUv; out vec4 O;
void main() {
  vec3 c = mix(texture(uTex, vec3(vUv, uLA)).rgb, texture(uTex, vec3(vUv, uLB)).rgb, uMix);
  if (uLiveMix > 0.0) c = mix(c, texture(uLive, vUv).rgb, uLiveMix);
  vec2 q = (vUv - 0.5) * uAsp, hb = 0.5 * uAsp - uRad; vec2 d = abs(q) - hb; float sd = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - uRad;
  float aa = max(fwidth(sd), 1e-4), al = 1.0 - smoothstep(-aa, aa, sd);
  float rim = smoothstep(-aa * 3.0, -aa, sd) * (1.0 - smoothstep(-aa, aa * 0.5, sd));   // a hairline, so a dark card keeps its edge
  c = c * uB + vec3(0.09) * rim * uB;
  // the band's own edges are soft: a tile leaving the box dissolves into the ground instead of being cut
  vec2 e = min(gl_FragCoord.xy - uEdge.xy, uEdge.xy + uEdge.zw - gl_FragCoord.xy);
  float ef = smoothstep(0.0, uFade.x, e.x) * smoothstep(0.0, uFade.y, e.y);
  float a = al * uO * mix(1.0, ef, uFadeOn);
  O = vec4(mix(uBg, c, a), 1.0);   // over the page ground, opaque: the stage composites unpremultiplied
}`;

export default {
  id: "gradients",
  mount(el) {
    el.innerHTML = `
      <div class="gr-stage">
        <header class="gr-head">
          <div class="gr-title">
            <p class="label gr-k">Gradients · learned from grainient.supply</p>
            <h2 class="gr-h kick"><span class="gr-h-l"><span class="gr-h-in">Light,</span></span><span class="gr-h-l"><span class="gr-h-in">not colour.</span></span></h2>
          </div>
          <div class="gr-say">
            <p>A premium gradient is light falling on a dark ground. Most of the frame stays dark, colour peaks halfway up the ramp, the brightest point turns near-white, and a film grain keeps it from banding. It drifts 2&ndash;3&nbsp;% a second, no faster.</p>
            <p>Five things vary from one to the next: the shape of the light, the ground, the hue, where the light comes from, and the grain. Sort the band by one, or open a tile.</p>
          </div>
        </header>
        <div class="gr-room">
          <div class="gr-band" tabindex="0" role="region" aria-roledescription="gradient band" aria-label="All ${N} gradient palettes on a turning band. Left and right arrows turn it; tab to a tile and press Enter to open it." data-cursor="Drag">
            <div class="gr-tags"></div>
            <div class="gr-grid" hidden></div>
            <aside class="gr-panel" hidden aria-live="polite" data-lenis-prevent></aside>
          </div>
          <div class="gr-bar">
            <span class="label gr-lab" id="gr-lab">Sort by</span>
            <div class="gr-facets" role="group" aria-labelledby="gr-lab">${FACETS.map((F, i) => `<button type="button" class="gr-chip" data-f="${i}" aria-pressed="${i === 0}" data-cursor="Sort">${F.name}</button>`).join("")}</div>
            <p class="gr-hint"></p>
          </div>
        </div>
      </div>`;

    const band = el.querySelector(".gr-band"), tagsEl = el.querySelector(".gr-tags"), panel = el.querySelector(".gr-panel");
    const chipsEl = el.querySelector(".gr-facets"), hint = el.querySelector(".gr-hint"), grid = el.querySelector(".gr-grid");

    // ---- state ----
    const ctx = { W: 1, H: 1, phone: false, horiz: true, cw: 100, ch: 111, gx: 1, gy: 1, root: qI(), hero: { x: 0, y: 0, h: 400 } };
    const ptr = { x: -1, y: -1, nx: 0.5, ny: 0.5, sx: 0.5, sy: 0.5, down: false, lx: 0, ly: 0, type: "mouse" };
    const band$ = { u: 0.5, vel: 0, hold: 0, still: 1, dragging: false };
    let facet = 0, focusIdx = -1, hoverIdx = -1, tNow = 0, lastInteract = -1e9, dirtyUntil = 0, last = 0;
    let arr = null, prevArr = null, shuf = 1, shufT0 = 0, layoutDirty = true, bg = [0.043, 0.043, 0.047];
    const cards = LIST.map((p, i) => ({ i, p, pose: poseNew(), fa: 0, hv: 0, mx: 0, phase: (i * 0.37) % 1, per: 26 + (i % 5) * 4, scr: null, o: 0, cz: 0 }));
    const order = cards.slice();

    // ---- DOM: a tag per tile, the sort chips, the focus plate ----
    for (const c of cards) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "gr-tag" + (isPale(c.p) ? " is-pale" : ""); b.dataset.cursor = c.p.name; b.tabIndex = -1;
      b.innerHTML = "<span></span>";
      // Enter / Space open it and hand focus to the plate; a pointer tap is picked on the band (see the band's click)
      b.addEventListener("click", (e) => { if (e.detail === 0) { focusOn(c.i); panel.querySelector(".gr-pclose")?.focus({ preventScroll: true }); } });
      tagsEl.appendChild(b); c.tag = b; c.tagText = b.firstChild; c.tagOn = -1;
    }
    const chips = [...chipsEl.children];
    chipsEl.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) setFacet(+b.dataset.f); });

    const sortedFor = (fi) => cards.slice().sort((a, b) => FACETS[fi].groups.indexOf(a.p.f[fi]) - FACETS[fi].groups.indexOf(b.p.f[fi]) || a.i - b.i);
    function arrange(fi) { const slot = new Array(N); const o = sortedFor(fi); o.forEach((c, s) => (slot[c.i] = s)); return { fi, order: o.map((c) => c.i), slot }; }
    function refreshTags() {
      const F = FACETS[facet];
      for (const c of cards) { const v = c.p.f[facet]; c.tagText.textContent = tagOf(F, v, ctx.phone); c.tag.setAttribute("aria-label", `${c.p.name}, ${v}. Open`); }
      for (const c of cards) c.tw = c.tag.offsetWidth; // one layout for all eighteen
      grid.querySelectorAll(".gr-gt").forEach((t, i) => (t.textContent = tagOf(F, LIST[i].f[facet], ctx.phone)));
    }
    function setFacet(fi) {
      if (fi === facet && arr) return;
      prevArr = arr; facet = fi; arr = arrange(fi); shuf = prevArr && !rm ? 0 : 1; shufT0 = tNow; dirtyUntil = tNow + 2; lastInteract = tNow;
      chips.forEach((b, i) => b.setAttribute("aria-pressed", String(i === fi)));
      refreshTags();
      if (focusIdx >= 0) fillPanel();
      kick();
    }
    function fillPanel() {
      const c = cards[focusIdx], p = c.p, names = isPale(p) ? ["Ground", "Field", "Field", "Field", "Field"] : ["Ground", "Deep", "Body", "Glow", "Core"];
      panel.innerHTML = `
        <p class="gr-pk"><b>${pad(arr.order.indexOf(focusIdx) + 1)}</b> / ${N}</p>
        <h3 class="gr-pn">${esc(p.name)}</h3>
        <dl class="gr-pdl">${ROWS.map((n, k) => `<div class="${k === facet ? "is-on" : ""}"><dt>${n}</dt><dd>${esc(detail(p, k))}<small>${esc(FACETS[k].say[p.f[k]] || "")}</small></dd></div>`).join("")}</dl>
        <ol class="gr-pstops" aria-label="Five stops, ground to core, in OKLCH">${p.stops.map((s, k) => `<li><i style="background:${lch(s)}"></i><span>${names[k]}</span><code>${num(s[0])} ${num(s[1])} ${Math.round(s[2])}</code></li>`).join("")}</ol>
        <div class="gr-pnav">
          <button type="button" class="gr-pbtn" data-d="-1" aria-label="Previous palette" data-cursor="Prev">←</button>
          <button type="button" class="gr-pbtn" data-d="1" aria-label="Next palette" data-cursor="Next">→</button>
          <button type="button" class="gr-pbtn gr-pclose" data-x aria-label="Close" data-cursor="Close">Close</button>
        </div>`;
    }
    panel.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.x !== undefined) { focusOn(-1); band.focus({ preventScroll: true }); } else step(+b.dataset.d); });
    function step(d) { const o = arr.order, k = o.indexOf(focusIdx); focusOn(o[wrap(k + d, N)], true); }
    function focusOn(i, keep = false) {
      if (i === focusIdx && !keep) i = -1; // a second tap closes
      focusIdx = i; dirtyUntil = tNow + 1.2; lastInteract = tNow;
      el.classList.toggle("is-focused", i >= 0); panel.hidden = i < 0;
      if (i >= 0) { fillPanel(); live.idx = i; live.last = -1; live.base = baseT(i) + cards[i].mx * FRAME_DT; }
      kick();
    }

    // ---- input ----
    function turnBy(d) { band$.u += d; band$.hold = 1.6; lastInteract = tNow; kick(); }
    const local = (e) => { const r = band.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    function polyHas(q, x, y) { let s = 0; for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], cr = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); if (cr !== 0) { if (s && Math.sign(cr) !== s) return false; s = Math.sign(cr); } } return true; }
    function pick(x, y) { let best = -1, bz = 1e9; for (const c of cards) { if (!c.scr || c.o < 0.25) continue; if (polyHas(c.scr.quad, x, y) && c.scr.z < bz) { bz = c.scr.z; best = c.i; } } return best; }
    let dragged = 0;
    band.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".gr-panel") || e.button > 0) return;
      ptr.down = true; ptr.type = e.pointerType; dragged = 0; ptr.lx = e.clientX; ptr.ly = e.clientY; lastInteract = tNow;
      if (e.pointerType === "mouse") { band.setPointerCapture(e.pointerId); band$.dragging = true; }
    });
    band.addEventListener("pointermove", (e) => {
      const [x, y] = local(e); ptr.x = x; ptr.y = y; ptr.nx = x / ctx.W; ptr.ny = y / ctx.H; lastInteract = tNow;
      if (ptr.down) {
        const dx = e.clientX - ptr.lx, dy = e.clientY - ptr.ly; ptr.lx = e.clientX; ptr.ly = e.clientY; dragged += Math.abs(dx) + Math.abs(dy);
        // touch keeps vertical page scroll (touch-action: pan-y): only a sideways swipe turns, on either orientation
        const touch = ptr.type !== "mouse";
        if (touch && !band$.dragging && dragged > 8) band$.dragging = Math.abs(dx) > Math.abs(dy);
        if (dragged > 6 && focusIdx < 0 && band$.dragging) {
          const d = ctx.horiz || touch ? dx / ctx.gx : -dy / ctx.gy;
          band$.u += d; band$.vel = d * 30 + band$.vel * 0.5; band$.hold = 1.6;
        }
      } else if (e.pointerType === "mouse") {
        const h = pick(x, y); if (h !== hoverIdx) { hoverIdx = h; band.dataset.cursor = h >= 0 ? (h === focusIdx ? "Close" : cards[h].p.name) : focusIdx >= 0 ? "Close" : "Drag"; }
      }
      kick();
    });
    const up = () => {
      if (!ptr.down) return;
      ptr.down = false; band$.dragging = false; band$.hold = 1.6; lastInteract = tNow;
      if (rm) band$.vel = 0;
      kick();
    };
    // A tap opens what is under it on click, not pointerup: the plate then appears after the tap, so a phone's
    // synthetic click can never land on a plate button that was not there when the finger went down.
    band.addEventListener("click", (e) => {
      if (e.detail === 0 || dragged > 6 || e.target.closest(".gr-panel")) return;
      const [x, y] = local(e), i = pick(x, y);
      if (i >= 0) focusOn(i); else if (focusIdx >= 0) focusOn(-1);
    });
    band.addEventListener("pointerup", up);
    band.addEventListener("pointercancel", up);
    band.addEventListener("pointerleave", () => { if (!ptr.down) { hoverIdx = -1; ptr.nx = 0.5; ptr.ny = 0.5; kick(); } });
    // Only a sideways wheel (a trackpad swipe, or shift + wheel) turns the band; an up-down wheel stays the page's.
    band.addEventListener("wheel", (e) => {
      if (focusIdx >= 0 || e.target.closest(".gr-panel")) return;
      const side = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (!side) return;
      e.preventDefault(); e.stopPropagation();
      const g = ctx.horiz ? ctx.gx : ctx.gy;
      turnBy(-side / g / 3);
    }, { passive: false });
    band.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && focusIdx >= 0) { focusOn(-1); band.focus({ preventScroll: true }); return; }
      if (/^[1-5]$/.test(e.key)) { setFacet(+e.key - 1); return; }
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      if (focusIdx >= 0) step(d); else if (rm) turnBy(-d); else { band$.vel += -d * 1.2; band$.hold = 1.6; lastInteract = tNow; kick(); }
    });

    // ---- layout ----
    function layout() {
      const W = Math.max(1, band.clientWidth), H = Math.max(1, band.clientHeight);
      Object.assign(ctx, { W, H, phone: W < 640, horiz: W / H > 1.15 });
      const LANES = 3, GAP = 1.06, rw = W - 32, rh = H - 12;
      const ch = ctx.horiz ? Math.min((rh * 0.98) / (LANES * GAP), rw / (6 * GAP * 0.9)) : Math.min(rw / (LANES * GAP * 0.9), rh / (5.2 * GAP));
      ctx.ch = ch; ctx.cw = ch * 0.9; ctx.gx = ctx.cw * GAP; ctx.gy = ctx.ch * GAP;
      ctx.fx = ctx.horiz ? 64 : 12; ctx.fy = ctx.horiz ? 18 : 40; // soft edges, CSS px
      ctx.root = ctx.horiz ? qMul(qAx("z", -4 * D2R), qAx("x", 5 * D2R)) : qMul(qAx("z", -9 * D2R), qAx("x", 6 * D2R));
      if (ctx.phone || !ctx.horiz) {
        // the plate is a bottom sheet: the tile stands above it
        const h = Math.min(H * 0.4, (W - 48) / 0.9);
        ctx.hero = { x: 0, y: H / 2 - h / 2 - 6, h };
        panel.style.maxHeight = `${Math.round(H - h - 24)}px`;
      } else {
        const side = Math.min(400, W * 0.32), gut = clamp(innerWidth * 0.032, 20, 56); // the plate's width and the page gutter (CSS)
        const h = Math.min(H * 0.94, (W - side - gut * 3) / 0.9);
        ctx.hero = { x: -W / 2 + gut + (W - side - gut * 2) / 2, y: 0, h };
        panel.style.maxHeight = "";
      }
      el.classList.toggle("is-standing", !ctx.horiz);
      if (arr) refreshTags();
      hint.textContent = ctx.phone ? "Swipe sideways to turn it · tap a tile" : ctx.horiz ? "Drag or swipe sideways to turn the band · tap a tile to open it" : "Drag to turn the band · tap a tile to open it";
      // camera: the z = 0 plane maps 1:1 to CSS px of the band
      const dist = (H / 2) / Math.tan(FOV / 2), f = 1 / Math.tan(FOV / 2), n = dist * 0.1, fa = dist * 6, a = W / H;
      const P = new Float32Array([f / a, 0, 0, 0, 0, f, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, (2 * fa * n) / (n - fa), 0]);
      const V = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -dist, 1]);
      VP.set(mul4(P, V));
      arr = arrange(facet); prevArr = null; shuf = 1; layoutDirty = false;
      readBg();
    }
    const VP = new Float32Array(16);
    function project(v) {
      const x = VP[0] * v[0] + VP[4] * v[1] + VP[8] * v[2] + VP[12], y = VP[1] * v[0] + VP[5] * v[1] + VP[9] * v[2] + VP[13], w = VP[3] * v[0] + VP[7] * v[1] + VP[11] * v[2] + VP[15];
      return [(x / w * 0.5 + 0.5) * ctx.W, (1 - (y / w * 0.5 + 0.5)) * ctx.H, w];
    }
    function readBg() {
      const m = getComputedStyle(document.documentElement).getPropertyValue("--k").trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
      if (!m) return;
      let h = m[1]; if (h.length === 3) h = [...h].map((x) => x + x).join("");
      bg = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
    }
    new ResizeObserver(() => { layoutDirty = true; kick(); }).observe(band);
    addEventListener("atlas:skin", () => { readBg(); kick(); });

    // ---- the twist band (three lanes, one lap of six) ----
    const LANES = 3, ROWS6 = 6, BEND = 0.36, TWIST = 0.72, FREQ = 0.5;
    function pose(i, a, o) {
      const s = a.slot[i], lane = s % LANES, col = Math.floor(s / LANES);
      const v = wrap(col + band$.u + ROWS6 / 2, ROWS6) - ROWS6 / 2, th = TWIST * Math.sin(v * FREQ + 0.4);
      let p, q, K, g;
      if (ctx.horiz) {
        K = BEND / ctx.gy; const yl = (1 - lane) * ctx.gy; g = yl * K;
        const yb = Math.sin(g) / K, z = (Math.cos(g) - 1) / K, c = Math.cos(th), sn = Math.sin(th);
        p = [v * ctx.gx, yb * c - z * sn, yb * sn + z * c]; q = qAx("x", th - g); o.axis = 1;
      } else {
        K = BEND / ctx.gx; const xl = (lane - 1) * ctx.gx; g = xl * K;
        const x = Math.sin(g) / K, z = (Math.cos(g) - 1) / K, c = Math.cos(th), sn = Math.sin(th);
        p = [x * c + z * sn, v * ctx.gy, -x * sn + z * c]; q = qAx("y", g + th); o.axis = 0;
      }
      o.p = qRot(ctx.root, p); o.q = qMul(ctx.root, q); o.s = 1; o.bend = K;
      o.o = clamp((ROWS6 / 2 - Math.abs(v)) * 2.2); o.b = 0.78 + 0.22 * Math.cos(g + th);
      return o;
    }
    const heroPose = () => { const o = poseNew(); o.p = [ctx.hero.x, ctx.hero.y, 60]; o.s = ctx.hero.h / ctx.ch; return o; };

    function update(dt) {
      band$.still = damp(band$.still, focusIdx >= 0 ? 0 : 1, 4, dt);
      band$.hold = Math.max(0, band$.hold - dt);
      if (band$.dragging) band$.vel = damp(band$.vel, 0, 8, dt); // a held drag loses its speed, a flick keeps it
      else {
        band$.u += band$.vel * dt; band$.vel = damp(band$.vel, 0, 2.2, dt);
        if (band$.hold <= 0 && !rm) band$.u += 0.1 * band$.still * dt;
      }
      ptr.sx = damp(ptr.sx, ptr.nx, 6, dt); ptr.sy = damp(ptr.sy, ptr.ny, 6, dt);
      if (shuf < 1) shuf = clamp((tNow - shufT0) / 1.5);
      const hp = heroPose(), act = rm ? 60 : 7;
      let dim = 0; for (const c of cards) dim = Math.max(dim, c.fa);
      const A = poseNew(), B = poseNew();
      for (const c of cards) {
        const target = c.i === focusIdx ? 1 : 0;
        c.fa = damp(c.fa, target, act, dt); if (Math.abs(c.fa - target) < 0.001) c.fa = target;
        c.hv = damp(c.hv, c.i === hoverIdx && focusIdx < 0 ? 1 : 0, 12, dt);
        c.mx = rm ? 0 : 0.5 - 0.5 * Math.cos(TAU * (tNow / c.per + c.phase));
        const e = ease(clamp(shuf * 1.6 - 0.6 * (arr.slot[c.i] / N))), P = c.pose;
        pose(c.i, arr, A);
        if (shuf < 1 && prevArr) { pose(c.i, prevArr, B); mixPose(B, A, e, P); } else Object.assign(P, A);
        const fe = ease(c.fa); if (fe > 0) mixPose(P, hp, fe, P);
        if (c.i !== focusIdx) { P.o *= 1 - 0.8 * ease(dim) * (1 - c.fa); P.b *= 1 - 0.55 * ease(dim) * (1 - c.fa); }
        P.b *= 1 + 0.14 * c.hv; P.s *= 1 + 0.035 * c.hv;
      }
    }
    const animating = () => !rm || ptr.down || shuf < 1 || tNow < dirtyUntil || cards.some((c) => Math.abs(c.fa - (c.i === focusIdx ? 1 : 0)) > 0.002 || c.hv > 0.002 && c.i !== hoverIdx);

    // ---- GL resources (made on the first draw) ----
    let R = null, baked = 0, bakeDone = false;
    const live = { tex: null, fbo: null, w: 0, h: 0, idx: -1, last: -1, base: 0, t0: 0 };
    function setup(gl) {
      const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
      const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, CVS)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, CFS)); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("gradient band: " + gl.getProgramInfoLog(p));
      const u = Object.fromEntries(["uVP", "uM", "uSize", "uBend", "uAxis", "uS", "uTex", "uLive", "uLA", "uLB", "uMix", "uLiveMix", "uO", "uB", "uRad", "uAsp", "uBg", "uEdge", "uFade", "uFadeOn"].map((n) => [n, gl.getUniformLocation(p, n)]));
      gl.useProgram(p); gl.uniform1i(u.uTex, 1); gl.uniform1i(u.uLive, 2);
      const atlas = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, atlas);
      gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(Math.max(TW, TH))) + 1, gl.RGBA8, TW, TH, LAYERS);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v);
      live.tex = gl.createTexture(); live.fbo = gl.createFramebuffer();
      R = { p, u, atlas, fbo: gl.createFramebuffer(), vao: gl.createVertexArray(), mat: new Float32Array(16) };
    }
    // one palette through its real grain shader into the bound framebuffer
    function shade(gl, prog, p, T, w, h, mx, my) {
      gl.useProgram(prog.p);
      gl.uniform2f(uniform(prog, "R"), w, h); gl.uniform2f(uniform(prog, "OFF"), 0, 0); gl.uniform1f(uniform(prog, "T"), T); gl.uniform2f(uniform(prog, "M"), mx, my);
      gl.uniform1f(uniform(prog, "K"), 1); gl.uniform1f(uniform(prog, "GREY"), 0); gl.uniform1f(uniform(prog, "GCON"), 1);
      const all = uni(p);
      for (const k in all) { const loc = uniform(prog, k), v = all[k]; if (loc == null) continue; if (typeof v === "number") gl.uniform1f(loc, v); else gl.uniform3fv(loc, v); }
      gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function bakeNext(gl, count) {
      gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, R.fbo); gl.viewport(0, 0, TW, TH);
      for (let n = 0; n < count && baked < LAYERS; n++) {
        const i = baked >> 1, f = baked & 1, p = LIST[i], prog = recipe(SHADER[p.shader]);
        if (!prog) break; // still compiling: try again next frame
        gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, R.atlas, 0, baked);
        shade(gl, prog, p, baseT(i) + f * FRAME_DT, TW, TH, 0.5, 0.5);
        baked++;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      if (baked >= LAYERS && !bakeDone) {
        bakeDone = true; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D_ARRAY, R.atlas); gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      }
    }
    function liveSize(gl, w, h) {
      if (live.w === w && live.h === h) return;
      live.w = w; live.h = h; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, live.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.bindFramebuffer(gl.FRAMEBUFFER, live.fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, live.tex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      live.last = -1;
    }
    function renderLive(gl, dpr) {
      const c = cards[focusIdx], p = c.p, prog = recipe(SHADER[p.shader]);
      if (!prog) return;
      const lh = Math.round(Math.min(ctx.hero.h * dpr, 1100)); liveSize(gl, Math.round(lh * 0.9), lh);
      if (live.last >= 0 && (rm || tNow - live.last < 1 / 24)) return;
      if (live.last < 0) live.t0 = tNow;
      live.last = tNow;
      // the light leans toward the pointer over the open tile (the shader caps the lean), and rests in the middle
      const hx = ctx.W / 2 + ctx.hero.x, hy = ctx.H / 2 - ctx.hero.y, hw = ctx.hero.h * 0.9, hh = ctx.hero.h;
      let mx = (ptr.sx * ctx.W - (hx - hw / 2)) / hw, my = 1 - (ptr.sy * ctx.H - (hy - hh / 2)) / hh;
      if (mx < -0.2 || mx > 1.2 || my < -0.2 || my > 1.2) { mx = 0.5; my = 0.5; }
      gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, live.fbo); gl.viewport(0, 0, live.w, live.h);
      shade(gl, prog, p, live.base + (rm ? 0 : tNow - live.t0), live.w, live.h, mx, my);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    function draw(gl, info) {
      if (!R) setup(gl);
      if (layoutDirty) layout();
      const dt = last ? Math.min((info.now - last) / 1000, 0.05) : 1 / 60; last = info.now; tNow += dt;
      if (!bakeDone) bakeNext(gl, 6);
      update(dt);
      if (focusIdx >= 0 && bakeDone) renderLive(gl, info.dpr); else if (focusIdx < 0) live.last = -1;
      // back to the band's box on the page canvas
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(info.x, info.y, info.w, info.h);
      gl.enable(gl.SCISSOR_TEST); gl.scissor(...info.scissor);
      gl.clearColor(bg[0], bg[1], bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(R.p); gl.bindVertexArray(R.vao);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D_ARRAY, R.atlas);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, live.tex);
      const u = R.u;
      gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform3f(u.uBg, bg[0], bg[1], bg[2]);
      gl.uniform4f(u.uEdge, info.x, info.y, info.w, info.h); gl.uniform2f(u.uFade, ctx.fx * info.dpr, ctx.fy * info.dpr);
      gl.uniform2f(u.uSize, ctx.cw, ctx.ch); gl.uniform1f(u.uRad, 0.045); gl.uniform2f(u.uAsp, ctx.cw / ctx.ch, 1);
      for (const c of cards) { const p = c.pose.p; c.cz = (VP[2] * p[0] + VP[6] * p[1] + VP[10] * p[2] + VP[14]) / (VP[3] * p[0] + VP[7] * p[1] + VP[11] * p[2] + VP[15]) - c.fa * 0.5; }
      order.sort((a, b) => b.cz - a.cz);
      for (const c of order) {
        const P = c.pose;
        if (baked <= c.i * 2 + 1) { c.o = 0; c.scr = null; continue; }
        c.o = P.o;
        if (P.o <= 0.01) { c.scr = null; continue; }
        gl.uniformMatrix4fv(u.uM, false, modelMat(P.p, P.q, R.mat));
        gl.uniform1f(u.uBend, P.bend); gl.uniform1f(u.uAxis, P.axis); gl.uniform1f(u.uS, P.s);
        gl.uniform1f(u.uLA, c.i * 2); gl.uniform1f(u.uLB, c.i * 2 + 1); gl.uniform1f(u.uMix, c.mx);
        gl.uniform1f(u.uLiveMix, c.i === focusIdx && live.last >= 0 ? ease(clamp(c.fa * 1.2 - 0.1)) : 0);
        gl.uniform1f(u.uO, clamp(P.o)); gl.uniform1f(u.uB, P.b); gl.uniform1f(u.uFadeOn, 1 - c.fa);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, (SEG + 1) * 2);
        track(c);
      }
      tags();
      if (animating() || !bakeDone) kick();
    }

    // screen-space corners (bend included), for hit tests and the tags
    function corner(c, u, v) {
      const P = c.pose; let x = u * ctx.cw, y = v * ctx.ch, z = 0; const K = P.bend;
      if (Math.abs(K) > 1e-5) { if (P.axis < 0.5) { const t = x * K; x = Math.sin(t) / K; z = (Math.cos(t) - 1) / K; } else { const t = y * K; y = Math.sin(t) / K; z = (Math.cos(t) - 1) / K; } }
      const r = qRot(P.q, [x * P.s, y * P.s, z * P.s]); return project([r[0] + P.p[0], r[1] + P.p[1], r[2] + P.p[2]]);
    }
    function track(c) {
      const q = [corner(c, -0.5, -0.5), corner(c, 0.5, -0.5), corner(c, 0.5, 0.5), corner(c, -0.5, 0.5)];
      c.scr = { quad: q, z: q[0][2] + q[2][2], face: qRot(c.pose.q, [0, 0, 1])[2], w: Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) };
    }
    function tags() {
      for (const c of cards) {
        const s = c.scr, t = c.tag;
        const vis = !s || !bakeDone ? 0 : clamp((s.face - 0.5) * 3) * clamp((c.o - 0.35) * 2) * (focusIdx >= 0 ? (c.i === focusIdx ? 0 : 0.4 * (1 - c.fa)) : 1) * (s.w > 64 ? 1 : 0);
        let v = vis;
        if (s && v > 0) {
          // never a clipped tag: hide it when its words do not fit the tile, or it would cross the band's edge
          const x0 = Math.min(s.quad[0][0], s.quad[3][0]) + 8;
          const y0 = Math.max(s.quad[0][1], s.quad[1][1]);
          v *= clamp((s.w - 12 - c.tw) / 16) * clamp((x0 - ctx.fx * 0.5) / 30) * clamp((ctx.W - ctx.fx * 0.5 - x0 - c.tw) / 30) * clamp((ctx.H - ctx.fy * 0.5 - y0) / 20) * clamp((y0 - ctx.fy - 24) / 20);
          if (v < 0.02) v = 0;
        }
        const on = v > 0.5 ? 1 : 0;
        const op = v.toFixed(2); if (op !== c.op) { if (op === "0.00" || c.op === "0.00" || c.op === undefined) t.style.visibility = op === "0.00" ? "hidden" : "visible"; c.op = op; t.style.opacity = op; }
        if (on !== c.tagOn) { c.tagOn = on; t.style.pointerEvents = on ? "auto" : "none"; t.tabIndex = on && focusIdx < 0 ? 0 : -1; }
        if (!s || v === 0) continue;
        const x = Math.min(s.quad[0][0], s.quad[3][0]), y = Math.max(s.quad[0][1], s.quad[1][1]);
        t.style.transform = `translate3d(${(x + 8).toFixed(1)}px, ${(y - (ctx.phone ? 24 : 30)).toFixed(1)}px, 0)`;
      }
    }

    // ---- start ----
    const T = tile(band, "grain-light", { draw, fps: 2 });
    const kick = () => T.touch();
    const noGl = band.classList.contains("no-gl");
    arr = arrange(0);
    layout();
    refreshTags();
    if (noGl) {
      // no WebGL2: the same eighteen as still CSS gradients in a grid, still open-able
      el.classList.add("is-still");
      tagsEl.hidden = true; grid.hidden = false;
      grid.innerHTML = LIST.map((p, i) => `<button type="button" class="gr-gtile gg gg--${STILL(p)}" data-i="${i}" style="${p.stops.map((s, k) => `--g${k}: ${lch(s)}`).join("; ")}" aria-label="${esc(p.name)}"><span class="gr-gt"></span></button>`).join("");
      grid.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) focusOn(+b.dataset.i); });
      refreshTags();
    } else {
      setTimeout(() => warm(Object.values(SHADER)), 1200);
    }
    if (!reduced) gsap.from(el.querySelectorAll(".gr-h-in"), { yPercent: 105, duration: 1.1, ease: "out", stagger: 0.09, scrollTrigger: { trigger: el, start: "top 70%", once: true } });
  },
};
