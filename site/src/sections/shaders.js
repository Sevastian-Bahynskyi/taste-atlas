// The shaders, as one swatch book. The leaves turn round a hub at the foot of the screen, as a paint fan does; a sideways
// drag, the arrows or passing by riffles them, and the leaf that reaches the top comes out of the book into your hand:
// large, live, tilting to the pointer. Click it to fill the screen. The tabs leave one kind in the book, and "Spread them
// out" lays every leaf flat, side by side.
// Each shader is shown on what suits it (the atlas's recipes/inputs.json): a generator runs raw, a filter sits on
// a kit photo whose tags it suits, a transition loops between the two photos of a kit pair, a type shader burns one
// of the site's own numbers. Drawing: pass 1 renders lenses into cells of one offscreen atlas (a few per frame,
// round-robin, the count backing off when frames run long); pass 2 draws the leaves as bent quads on the page's one
// WebGL2 canvas.
import "./shaders.css";
import { onFrame, lenis, reduced, view, ScrollTrigger } from "../lib/motion.js";
import { SHORT } from "../lib/page.js";
import { copyFrom } from "../lib/copy.js";
import { PALETTES, uniformsOf } from "../lib/grain-palettes.js";
import grainCss from "../styles/grain-gradient.css?raw";
import { recipeNames, warm, upload, layer, target, drawRecipe, variant, glsl } from "../lib/stage.js";
import kit from "../assets/kit/kit.json";

const kitUrl = Object.fromEntries(Object.entries(import.meta.glob("../assets/kit/*.webp", { import: "default", eager: true }))
  .map(([k, v]) => [k.split("/").pop().replace(".webp", ""), v]));

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const ease = (t) => t * t * (3 - 2 * t);
const mod = (a, n) => ((a % n) + n) % n;
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const aura = (colors, shape) => ({ SHAPE: shape, ...Object.fromEntries(colors.map((c, i) => ["C" + i, rgb(c)])) });

/* ---------- per-lens tuning (where a recipe's defaults look weak at tile or look size) */
// Paper Shaders filters size their picture as a fixed 1.6:1 demo image; IAR makes it the real picture's aspect, so a
// photo fills the frame exactly (cover and contain alike) instead of being cropped to a strip or letterboxed.
const fitPaper = (src) => "uniform float IAR;\n" + src.replace("float iar = 1.6;", "float iar = IAR;").replace(/const float u_imageAspectRatio = 1\.6;/, "#define u_imageAspectRatio IAR");
const setConst = (pairs) => (src) => pairs.reduce((s, [re, to]) => s.replace(re, to), src);
const TUNE = {
  aura: { uniforms: aura(["#3B2FB8", "#7B3FD6", "#FF7A6B", "#0B1450", "#16C79A"], 0) },
  "heat-number": { uniforms: aura(["#7A2E8E", "#E0569A", "#FFC0D6", "#3A0F45", "#FF9E6E"], 1) },
  "paper-fluted-glass": { patch: fitPaper },
  "paper-halftone-cmyk": { patch: fitPaper },
  "paper-halftone-dots": { patch: fitPaper },
  "paper-lens-distortion": { patch: fitPaper },
  "paper-paper-texture": { patch: fitPaper },
  // the water surface itself bends the frame edge; at the preset's 0.8 a grey border showed round the photo
  "paper-water": { patch: (src) => fitPaper(src).replace("const float PAPER_SCALE = 0.8;", "const float PAPER_SCALE = 1.06;") },
  // the wave pulls the frame edge in; sample a touch inside it so the edge pixels never smear into streaks
  "sc-wave-distortion": { patch: (src) => src.replace("vec4 c = texture(TX, vec2(uv.x, 1.0 - uv.y));", "vec4 c = texture(TX, 0.5 + (vec2(uv.x, 1.0 - uv.y) - 0.5) * 0.78);").replace("const float u_strength = 0.3;", "const float u_strength = 0.2;") },
  // the threads were nearly black at tile size; a little more glow so they read in the ribbon
  "paper-neuro-noise": { patch: (src) => src.replace("const float u_brightness = 0.05;", "const float u_brightness = 0.16;") },
  // a heat camera reads cold as dark: the number glows white-hot out of black instead of sitting dark on white
  "thermal-number": { patch: (src) => src.replace("O = vec4(ramp(v * rev), 1.0);", "O = vec4(ramp(1.0 - v * rev), 1.0);") },
  // the ink only crossed its threshold in a few specks; let it spread over about half the paper
  "ink-in-water": { patch: (src) => src.replace("smoothstep(0.48, 0.78, v)", "smoothstep(0.4, 0.66, v)") },
  // its two flat demo gradients read as nothing; it burns from one photo of a kit pair to the other instead
  "burning-dissolve": { pair: true, patch: (src) => src.replace(/vec3 imgA\(vec2 uv\) \{[^\n]*\n/, "vec3 imgA(vec2 uv) { return tx(uv); }\n").replace(/vec3 imgB\(vec2 uv\) \{[^\n]*\n/, "vec3 imgB(vec2 uv) { return tx2(uv); }\n") },
};

const PHRASE = { portrait: "a portrait", product: "a product shot", architecture: "a building", night: "a night street", landscape: "a landscape", flowers: "flowers", water: "water" };
const PAIRNAME = { portrait: "two portraits", product: "two product shots", architecture: "two buildings", landscape: "two landscapes" };
const CHIP = { portrait: "Portrait", product: "Product", architecture: "Building", night: "Night", landscape: "Landscape", flowers: "Flowers", water: "Water" };
const BROAD = new Set(["photo", "poster", "type", "number", "shape", "photo pair"]);

// In the skill, but not in the book: too faint to judge at this size, or a second take on a neighbour.
const LEFT_OUT = new Set(["two-lights", "torch", "light-leak", "dust-motes", "watercolor", "ripple", "bokeh", "caustics", "halftone", "fluted-glass", "chromatic-edge",
  "sc-studio-background", "sc-satin", "sc-wave-distortion", "paper-liquid-metal", "paper-gem-smoke", "paper-neuro-noise", "paper-smoke-ring", "paper-mesh-gradient", "paper-static-radial-gradient",
  "paper-static-mesh-gradient", "paper-warp-nectar", "paper-halftone-dots", "tr-bokeh-dissolve", "tr-split-diopter", "tr-lens-push", "tr-flow-dissolve"]);
const TITLE = { "paper-fluted-glass": "Fluted glass", "heat-number": "Heat in a number", "paper-water": "Under water" };
const SUITS = { "paper-water": ["portrait", "product"] }; // on a photo of water nobody can see what it does
// Touch devices get these: every one is a program, a cell and often a photo in memory.
const PICKS = new Set(["aura", "paper-liquid-metal-backdrop", "iridescent-film", "sc-marble", "topographic", "paper-god-rays",
  "paper-fluted-glass", "paper-halftone-cmyk", "crt-screen", "tr-ink-bleed", "tr-viscous-fingers", "tr-paper-tear", "tr-paint-dissolve", "thermal-number", "ember", "oil-slick", "eclipse", "peach-milk"]);

/* The skill's grain gradients: one of three shaders with five colours each. */
const GRAIN = { light: "grain-light", silk: "grain-silk", mesh: "grain-mesh" };
const FORM = (p) => (p.shader === "light" ? ["edge", "horizon", "ring"][p.u.SHAPE] : p.shader === "silk" ? "edge" : "mesh");
const FORM_LINE = { edge: "One crisp edge of light, then a long tail of colour.", horizon: "A planet's rim, lit from behind and rising from below.", ring: "An eclipse: light round a dark disc.", mesh: "Four soft fields with one firm fold.", silk: "Long folds of light, crisp where they catch it." };
const STOPS = ["Ground", "Deep", "Body", "Glow", "Core"];
const NOUGHT = { SHAPE: 0, ANGLE: 0, RAYS: 0, DISP: 0, FOLDS: 0, SPREAD: 0, LIFT: 0, GFPS: 0, SPEED: 0 }; // a shared program must not keep the last palette's value
const lch = (s) => `oklch(${s.map((v) => +v.toFixed(3)).join(" ")})`;
const px1 = document.createElement("canvas"); px1.width = px1.height = 1;
function hexOf(s) { const x = px1.getContext("2d", { willReadFrequently: true }); x.fillStyle = lch(s); x.fillRect(0, 0, 1, 1); return "#" + [...x.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v.toString(16).padStart(2, "0")).join(""); }
function lchOf(hex) { // sRGB -> OKLCH
  const [R, G, B] = rgb(hex).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  const l = Math.cbrt(0.4122 * R + 0.5363 * G + 0.0515 * B), m = Math.cbrt(0.2119 * R + 0.6807 * G + 0.1074 * B), s = Math.cbrt(0.0883 * R + 0.2817 * G + 0.63 * B);
  const a = 1.978 * l - 2.4286 * m + 0.4506 * s, b = 0.0259 * l + 0.7828 * m - 0.8087 * s;
  return [0.2105 * l + 0.7936 * m - 0.0041 * s, Math.hypot(a, b), (Math.atan2(b, a) * 180 / Math.PI + 360) % 360];
}

export default {
  id: "shaders",
  mount(el, atlas) {
    /* ---------- the lenses: every recipe with a kept catalog row, then the grain gradients */
    const first = new Map();
    for (const e of atlas.effects) if (e.shader && !e.rejected && !first.has(e.shader)) first.set(e.shader, e);
    const inputs = atlas.inputs ?? {};
    const photos = kit.photos.map((p) => ({ ...p, tag: p.tags[0] }));
    const byId = Object.fromEntries(photos.map((p) => [p.id, p]));
    const pairs = kit.pairs.map(([a, b]) => ({ a: byId[a], b: byId[b], tag: byId[a].tag }));
    const s = atlas.stats;
    const names = [...first.keys()].filter((n) => recipeNames.includes(n) && inputs[n] && !/^grain-/.test(n) && !LEFT_OUT.has(n) && (!SHORT || PICKS.has(n)));
    const palettes = PALETTES.filter((p) => !SHORT || PICKS.has(p.id));
    const N = names.length + palettes.length;
    const NUMS = [[String(s.shaders), "shaders"], [String(s.styles), "styles"], [String(s.ways), "ways"], [String(s.refs), "references"], [String(s.elements), "elements"]];

    const raw = names.map((name) => {
      const e = first.get(name), inp = inputs[name], tune = TUNE[name] ?? {};
      const key = tune.patch ? variant("lens:" + name, name, tune.patch) : name;
      const L = { name, key, kind: inp.kind, title: TITLE[name] ?? e.name, line: e.what.replace(/\s*Tap to replay\.?/, "").trim(), tune, seed: (names.indexOf(name) * 1.713) % 9 };
      if (L.kind === "filter") {
        const tags = (SUITS[name] ?? inp.suits).filter((t) => !BROAD.has(t));
        // the first-named suit leads (spherize: products before portraits)
        const rank = (p) => Math.min(...p.tags.map((t) => (tags.includes(t) ? tags.indexOf(t) : 99)));
        const own = photos.filter((p) => rank(p) < 99).sort((a, b) => rank(a) - rank(b));
        const rest = inp.suits.some((t) => t === "photo" || t === "poster") ? photos.filter((p) => !own.includes(p)) : [];
        L.choices = [...own, ...rest].slice(0, 6).map((p) => ({ id: p.id, photo: p }));
        L.own = own.length;
      } else if (L.kind === "transition" || tune.pair) L.choices = pairs.map((p, i) => ({ id: "pair" + i, pair: p }));
      else if (L.kind === "type") L.choices = NUMS.map(([n, what]) => ({ id: "n" + n, num: n, what }));
      else L.choices = [];
      return L;
    });
    for (const p of palettes) raw.push({ name: GRAIN[p.shader], key: GRAIN[p.shader], kind: "gradient", title: p.name, line: FORM_LINE[p.shader === "silk" ? "silk" : FORM(p)], pal: p,
      stops: p.stops.map((x) => [...x]), tune: {}, choices: [], seed: raw.length * 1.713 % 9 });
    // Kinds interleaved, so neighbours differ: each kind spread evenly along the ribbon in catalog order.
    const kinds = ["generator", "gradient", "filter", "transition", "type"];
    const lenses = kinds.flatMap((k, ki) => { const list = raw.filter((l) => l.kind === k); return list.map((l, i) => [(i + 0.5 + ki * 0.13) / list.length, l]); })
      .sort((a, b) => a[0] - b[0]).map(([, l], i) => Object.assign(l, { i }));
    if (lenses[0].kind !== "generator") { const g = lenses.findIndex((l) => l.kind === "generator"); [lenses[0], lenses[g]] = [lenses[g], lenses[0]]; lenses.forEach((l, i) => (l.i = i)); }
    const TABS = [["all", "All"], ["raw", "On their own"], ["gradient", "Gradients"], ["on", "On a picture"], ["transition", "Between two"]];
    const inTab = (id, l) => id === "all" || (id === "raw" ? l.kind === "generator" : id === "on" ? l.kind === "filter" || l.kind === "type" : l.kind === id);
    const typeDefault = { "thermal-number": 0, "heat-number": 1 };

    /* ---------- DOM */
    el.innerHTML = `
      <div class="lenses-stage">
        <div class="lenses-hit" data-cursor="" tabindex="0" role="group" aria-roledescription="swatch book" aria-label="${N} shaders. Left and right arrows turn the book, Enter opens the one in front."></div>
        <header class="lenses-head">
          <div><h2 class="lenses-title">Shaders <span>to hold.</span></h2>
            <p class="lenses-lede">The skill has ${s.shaders}. ${N === names.length + 18 ? `Here are ${names.length} of them and 18 grain gradients` : `Here are ${N} to try`}, each on something it suits.</p></div>
          <div class="lenses-tabs" role="group" aria-label="Kind">${TABS.map(([id, label], i) => `<button type="button" data-t="${id}" aria-pressed="${!i}">${label} <small>${lenses.filter((l) => inTab(id, l)).length}</small></button>`).join("")}
            <button type="button" class="lenses-spread" aria-pressed="false">Spread them out</button></div>
        </header>
        <div class="lenses-hub"><div class="lenses-focus" aria-hidden="true"><p class="lenses-f-n"></p><p class="lenses-f-name"></p><p class="lenses-f-line"></p></div>
          <p class="hint"><span><b>Drag</b> to turn</span><span class="hint-fine"><b>Click</b> to fill the screen</span><span class="hint-touch"><b>Tap</b> to fill the screen</span></p></div>
        <div class="lenses-look" aria-hidden="true" role="dialog" aria-modal="true" aria-label="Shader, full screen">
          <button class="x lenses-x" type="button">Close</button>
          <div class="lenses-l-foot"><div class="lenses-l-meta"><p class="lenses-l-on"></p><h3 class="lenses-l-name"></h3><p class="lenses-l-line"></p></div>
          <div class="lenses-l-bar">
            <div class="lenses-chips" role="group" aria-label="What it runs on"></div>
            <div class="lenses-acts"><button class="btn go lenses-ask" type="button">Copy prompt</button><button class="btn lenses-code" type="button"></button></div>
            <div class="lenses-nav"><button class="lenses-prev" type="button" aria-label="Previous shader">&larr;</button><button class="lenses-next" type="button" aria-label="Next shader">&rarr;</button></div>
          </div></div>
        </div>
        <p class="sr" aria-live="polite"></p>
      </div>
      <p class="lenses-credit wrapx">From this repository, Paper Shaders (Apache-2.0), shaders.com (MIT) and gl-transitions (MIT). The gradients were learned from grainient.supply.</p>
      <ol class="lenses-list" hidden></ol>`;
    const $ = (q) => el.querySelector(q);
    const stageEl = $(".lenses-stage"), hit = $(".lenses-hit"), live = $("[aria-live]");
    const dom = { fName: $(".lenses-f-name"), fLine: $(".lenses-f-line"), fN: $(".lenses-f-n"), look: $(".lenses-look"), lName: $(".lenses-l-name"), lLine: $(".lenses-l-line"), lOn: $(".lenses-l-on"), chips: $(".lenses-chips"), code: $(".lenses-code") };

    /* ---------- pictures: kit photos (decoded once), photos cut to another aspect, number masks */
    const imgs = {};
    for (const p of photos) { const im = new Image(); im.decoding = "async"; im.src = kitUrl[p.id]; imgs[p.id] = im; }
    const loaded = (id) => { const im = imgs[id]; return im.complete && im.naturalWidth > 0; };
    const crops = new Map();
    function photoAt(id, a) { // the photo itself at 4:5, else a centre crop to aspect a (cached)
      const im = imgs[id];
      if (Math.abs(a - im.naturalWidth / im.naturalHeight) < 0.01) return im;
      const k = id + ":" + a.toFixed(3);
      if (crops.has(k)) return crops.get(k);
      const iw = im.naturalWidth, ih = im.naturalHeight;
      const sw = Math.min(iw, ih * a), sh = sw / a;
      const c = document.createElement("canvas"); c.width = Math.round(sw); c.height = Math.round(sh);
      c.getContext("2d").drawImage(im, (iw - sw) / 2, (ih - sh) * 0.45, sw, sh, 0, 0, c.width, c.height);
      crops.set(k, c);
      return c;
    }
    const masks = new Map();
    function mask(text, w, h) { // red = sharp digits, green = a soft halo (what thermal-number and heat-number read)
      const k = text + ":" + w + "x" + h;
      if (masks.has(k)) return masks.get(k);
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const x = c.getContext("2d");
      x.fillStyle = "#000"; x.fillRect(0, 0, w, h);
      if ("fontStretch" in x) x.fontStretch = "semi-expanded";
      x.font = "900 100px Anybody"; x.textAlign = "center"; x.textBaseline = "alphabetic";
      const m = x.measureText(text);
      const px = Math.round(Math.min(h * 0.4 / ((m.actualBoundingBoxAscent || 72) / 100), w * 0.66 / (m.width / 100)));
      x.font = `900 ${px}px Anybody`;
      const asc = x.measureText(text).actualBoundingBoxAscent || px * 0.72, y = h * 0.46 + asc / 2;
      x.save(); x.shadowColor = "#00ff00"; x.shadowBlur = px * 0.14; x.shadowOffsetX = w * 3; x.fillStyle = "#00ff00";
      x.fillText(text, w / 2 - w * 3, y); x.restore();
      x.globalCompositeOperation = "lighter"; x.fillStyle = "#ff0000"; x.fillText(text, w / 2, y); x.globalCompositeOperation = "source-over";
      masks.set(k, c);
      return c;
    }
    document.fonts?.load("900 100px Anybody").then(() => { masks.clear(); for (const t of tiles) if (t.l.kind === "type") t.has = false; L.dirty = true; hiDirty = true; });

    // What a lens draws with, for a choice, at aspect a (w x h for masks): { tex, tex2, k? } or null while loading.
    function inputsFor(l, ch, a, w, h) {
      if (!ch) return {};
      if (ch.photo) return loaded(ch.photo.id) ? { tex: upload(photoAt(ch.photo.id, a), { mipmap: true }) } : null;
      if (ch.pair) return loaded(ch.pair.a.id) && loaded(ch.pair.b.id) ? { tex: upload(photoAt(ch.pair.a.id, a), { mipmap: true }), tex2: upload(photoAt(ch.pair.b.id, a), { mipmap: true }) } : null;
      if (ch.num) return { tex: upload(mask(ch.num, w, h)) };
      return {};
    }
    const onWhat = (l, ch) => l.kind === "generator" && !ch ? "raw" : l.pal ? "a grain gradient, five colours" : ch?.photo ? "on " + (PHRASE[ch.photo.tag] ?? "your picture") : ch?.pair ? "between " + PAIRNAME[ch.pair.tag] : ch?.num ? `on the number ${ch.num}, ${ch.what}` : "raw";

    /* ---------- the book: one ring of leaves; pictures dealt so neighbours never repeat */
    let tiles = [];
    function layout() {
      const use = {};
      tiles = lenses.map((l) => ({ l, ch: null, has: false, last: -1, f: 0, hov: 0, vis: false, hit: new Float32Array(8), ri: l.i, gi: 0, th: 0, th0: 0, p: 1, sx: 0, sy: 0, rec: null, asp: 0.8, side: 0, uk: 1 }));
      const near = (t) => tiles.filter((o) => { const d = Math.abs(o.l.i - t.l.i); return o !== t && o.ch && Math.min(d, N - d) <= 4; });
      const ids = (ch) => ch.photo ? [ch.photo.id] : ch.pair ? [ch.pair.a.id, ch.pair.b.id] : ch.num ? [ch.num] : [];
      for (const t of tiles) {
        const l = t.l;
        if (!l.choices.length) continue;
        if (l.kind === "type") { t.ch = l.choices[typeDefault[l.name] ?? 0]; continue; }
        const taken = new Set(near(t).flatMap((o) => ids(o.ch)));
        const pool = l.kind === "filter" ? l.choices.slice(0, Math.max(1, l.own)) : l.choices;
        const score = (ch) => (ids(ch).some((id) => taken.has(id)) ? 100 : 0) + ids(ch).reduce((n, id) => n + (use[id] ?? 0), 0);
        let best = pool[0];
        for (const ch of pool) if (score(ch) < score(best)) best = ch;
        if (score(best) >= 100 && l.kind === "filter") for (const ch of l.choices) if (score(ch) < score(best)) best = ch;
        t.ch = best;
        for (const id of ids(best)) use[id] = (use[id] ?? 0) + 1;
      }
    }

    /* ---------- engine state */
    const G = { cx: 0, W: 1, H: 1, left: 0, top: 0, phone: innerWidth < 640, s: 0, v: 0, D: 4, hover: null, rx: 0, ry: 0, fy: 1 / Math.tan((35 * Math.PI) / 360), focus: null, top0: 0, base: 0, turn: 0, grid: 0, wantGrid: false, mix: 1, at: 0, on: false, liveN: 6, dtAcc: 0, dtN: 0 };
    const P = { x: -1, y: -1, inside: false, touch: false, down: null };
    const L = { open: false, t: 0, i: 0, ch: null, from: [0, 0, 1, 1], dirty: true, mx: null, my: null, y0: 0, at: 0, fix: null };
    let hiDirty = true;
    // GL state (created on the first frame the section draws)
    let atlas_ = null, acols = 8, CW = 256, CH = 320, hi = null, flood = null, cprog = null, cu = null, cvao = null, cbuf = null;
    layout();

    /* the leaves of the chosen kind, in book order; in the grid they lie by kind */
    let ring = [], cells = [];
    function setRing(id) {
      const next = tiles.filter((t) => inTab(id, t.l)), keep = next.indexOf(G.focus);
      tiles.forEach((t) => { t.th0 = t.th; t.inRing = next.includes(t); }); next.forEach((t, i) => (t.ri = i));
      ring = next; cells = next.slice().sort((a, b) => kinds.indexOf(a.l.kind) - kinds.indexOf(b.l.kind)); cells.forEach((t, i) => (t.gi = i));
      G.base = Math.max(0, keep) - Math.round(G.turn); G.s = G.base + Math.round(G.turn); G.mix = reduced ? 1 : 0;
    }
    function measure() { G.top0 = stageEl.getBoundingClientRect().top + scrollY; G.phone = innerWidth < 640; }
    setRing("all");
    measure();
    ScrollTrigger.addEventListener("refresh", measure);
    addEventListener("resize", () => { measure(); L.dirty = true; hiDirty = true; });
    document.fonts?.ready.then(measure);

    /* ---------- focus label */
    function showFocus(t) {
      if (!t) return;
      dom.fName.textContent = t.l.title; dom.fLine.textContent = t.l.line; dom.fN.textContent = `${String(t.ri + 1).padStart(2, "0")} / ${ring.length}`;
      if (document.activeElement === hit) live.textContent = `${t.l.title}. ${t.l.line}`;
    }
    function setFocus(t) {
      if (t === G.focus) return;
      const old = G.focus; G.focus = t; G.at = performance.now(); hiDirty = true; showFocus(t);
      if (old && hi && hi.tile === old && old.has && atlas_) handBack(old);
    }

    /* ---------- look */
    function floodRect() { return G.phone ? [0, 0, G.W, G.H] : [20, 20, G.W - 40, G.H - 40]; }
    function fillLook() {
      const t = tiles[L.i], l = t.l;
      dom.lName.textContent = l.title; dom.lLine.textContent = l.line; dom.lOn.textContent = onWhat(l, L.ch);
      dom.chips.innerHTML = "";
      dom.chips.hidden = !l.choices.length && !l.pal; dom.code.textContent = l.pal ? "Copy CSS" : "Copy GLSL"; delete dom.code.dataset.label;
      l.stops?.forEach((stop, k) => { // five colours you can change; the shader and the CSS follow
        const w = document.createElement("label"); w.className = "lenses-well"; w.innerHTML = `<input type="color" value="${hexOf(stop)}"><span>${l.pal.shader === "mesh" && k ? "Field " + k : STOPS[k]}</span>`;
        w.firstChild.addEventListener("input", (e) => { l.stops[k] = lchOf(e.target.value); L.dirty = true; t.last = -1; }); dom.chips.append(w);
      });
      const seen = {};
      for (const ch of l.choices) {
        const b = document.createElement("button"); b.type = "button"; b.className = "lenses-chip";
        b.setAttribute("aria-pressed", String(ch === L.ch));
        let label;
        if (ch.photo) { seen[ch.photo.tag] = (seen[ch.photo.tag] ?? 0) + 1; label = !CHIP[ch.photo.tag] ? "Yours" : CHIP[ch.photo.tag] + (l.choices.filter((c) => c.photo?.tag === ch.photo.tag).length > 1 ? " " + seen[ch.photo.tag] : ""); }
        else if (ch.pair) label = CHIP[ch.pair.tag] + "s";
        else label = ch.num + " " + ch.what;
        const thumb = ch.photo ? imgs[ch.photo.id].src : ch.pair ? kitUrl[ch.pair.a.id] : null;
        b.innerHTML = (thumb ? `<img src="${thumb}" alt="" width="22" height="22">` : "") + `<span>${esc(label)}</span>`;
        b.addEventListener("click", (e) => { e.stopPropagation(); L.ch = ch; L.dirty = true; L.burn = performance.now(); fillLook(); });
        dom.chips.append(b);
      }
      if (l.kind !== "filter") return;
      const own = document.createElement("label"); own.className = "lenses-chip lenses-own"; own.innerHTML = `<input type="file" accept="image/*" class="sr"><span>+ Your picture</span>`;
      own.firstChild.addEventListener("change", async (e) => { // it stays in this page: nothing is sent anywhere
        const file = e.target.files[0]; if (!file) return;
        const im = new Image(); im.src = URL.createObjectURL(file); try { await im.decode(); } catch { own.lastChild.textContent = "Not a picture"; return; }
        const c = document.createElement("canvas"), k = Math.min(1, 1400 / Math.max(im.naturalWidth, im.naturalHeight)); c.width = im.naturalWidth * k; c.height = im.naturalHeight * k; c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(im.src); im.src = c.toDataURL("image/jpeg", 0.9); await im.decode();
        const id = "own" + performance.now(); imgs[id] = im; const ch = { id, photo: { id, tags: [] } };
        for (const x of lenses) if (x.kind === "filter") x.choices = [ch, ...x.choices.filter((o) => !o.id.startsWith("own"))];
        if (L.open && L.i === l.i) { L.ch = ch; L.dirty = true; fillLook(); }
      });
      dom.chips.append(own);
    }
    const askOf = (l) => `Use the taste-atlas skill. Use its shader "${l.title}" (techniques/recipes/shaders/${l.name}.frag)${l.stops ? ` with the colours ${l.stops.map(lch).join(", ")}` : ""}. It looks like this: ${l.line}`;
    const codeOf = (l) => l.pal ? `/* ${l.title}, from Taste Atlas. <section class="gg gg--${FORM(l.pal)} mine">…</section> */\n.mine { ${l.stops.map((x, i) => `--g${i}: ${lch(x)};`).join(" ")} }\n\n${grainCss.slice(grainCss.indexOf("*/") + 2).trim()}\n` : glsl(l.key);
    $(".lenses-ask").addEventListener("click", (e) => { e.stopPropagation(); copyFrom(e.currentTarget, askOf(tiles[L.i].l)); });
    dom.code.addEventListener("click", (e) => { e.stopPropagation(); copyFrom(e.currentTarget, codeOf(tiles[L.i].l)); });
    function openLook(i) {
      const t = tiles[i];
      L.open = true; L.i = i; L.ch = t.ch; L.dirty = true; L.at = L.burn = performance.now(); L.mx = L.my = null;
      const h = t.hit, xs = [h[0], h[2], h[4], h[6]], ys = [h[1], h[3], h[5], h[7]];
      L.from = t.vis ? [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)] : [G.W * 0.4, G.H * 0.4, G.W * 0.2, G.H * 0.2];
      L.y0 = G.top0; if (Math.abs(L.y0 - view.y) > 1) lenis.scrollTo(L.y0, { duration: reduced ? 0 : 0.4, immediate: reduced });
      fillLook();
      el.classList.add("is-looking"); dom.look.setAttribute("aria-hidden", "false");
      if (reduced) L.t = 1;
      dom.look.querySelector(".lenses-x").focus({ preventScroll: true });
    }
    function closeLook() {
      if (!L.open) return;
      L.open = false; L.fix = null;
      el.classList.remove("is-looking"); dom.look.setAttribute("aria-hidden", "true");
      tiles[L.i].last = -1;
      if (reduced) L.t = 0;
      turnTo(tiles[L.i].ri); hit.focus({ preventScroll: true });
    }
    const stepLook = (d) => { if (!L.open) return; L.i = ring[mod(tiles[L.i].ri + d, ring.length)].l.i; L.ch = tiles[L.i].ch; L.dirty = true; L.burn = performance.now(); fillLook(); };
    $(".lenses-x").addEventListener("click", (e) => { e.stopPropagation(); closeLook(); });
    $(".lenses-prev").addEventListener("click", (e) => { e.stopPropagation(); stepLook(-1); });
    $(".lenses-next").addEventListener("click", (e) => { e.stopPropagation(); stepLook(1); });
    dom.look.addEventListener("click", (e) => {
      if (e.target !== dom.look || performance.now() - L.at < 450) return;
      const r = stageEl.getBoundingClientRect(), [fx, fy, fw, fh] = floodRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (x < fx || y < fy || x > fx + fw || y > fy + fh) closeLook();
    });
    dom.look.addEventListener("pointermove", (e) => { const r = stageEl.getBoundingClientRect(); L.mx = e.clientX - r.left; L.my = e.clientY - r.top; });
    addEventListener("keydown", (e) => {
      if (!L.open) return;
      if (e.key === "Escape") return closeLook();
      if (e.key === "Tab") { // the look is a dialog: Tab goes round inside it
        const f = [...dom.look.querySelectorAll("button, input")].filter((x) => x.offsetParent), i = f.indexOf(document.activeElement);
        if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
      }
      if (e.target.matches?.("input")) return;
      if (e.key === "ArrowRight") stepLook(1); else if (e.key === "ArrowLeft") stepLook(-1);
    });

    /* ---------- turning: base is the leaf the hand asked for, and passing by the section riffles a few more */
    function turnTo(i) { const n = ring.length, now = G.base + Math.round(G.turn); G.base += mod(i - now + n / 2, n) - n / 2; }
    const front = () => mod(Math.round(G.base + Math.round(G.turn)), ring.length);
    hit.addEventListener("keydown", (e) => {
      const col = G.wantGrid ? G.cols : 1, list = G.wantGrid ? cells : ring, at = list.indexOf(G.focus);
      const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: col, ArrowUp: -col }[e.key];
      if (d) { e.preventDefault(); turnTo(list[mod(at + d, list.length)].ri); } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLook(G.focus.l.i); } else if (e.key === "Escape" && G.wantGrid) spread(false);
    });
    const tabs = [...el.querySelectorAll(".lenses-tabs [data-t]")], spreadB = $(".lenses-spread");
    tabs.forEach((b) => b.addEventListener("click", () => { tabs.forEach((x) => x.setAttribute("aria-pressed", String(x === b))); setRing(b.dataset.t); if (!ring.includes(G.focus)) setFocus(ring[0]); else showFocus(G.focus); }));
    function spread(on) { G.wantGrid = on; el.classList.toggle("is-spread", on); spreadB.setAttribute("aria-pressed", String(on)); spreadB.textContent = on ? "Back to the book" : "Spread them out"; }
    spreadB.addEventListener("click", () => spread(!G.wantGrid));

    /* ---------- pointer: a sideways drag turns the book, a click on a leaf turns to it, a click on the one in your hand
       fills the screen; vertical drags stay the page's */
    const rel = (e) => { const r = stageEl.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const PER = () => (G.phone ? 26 : 44); // px of hand for one leaf
    hit.addEventListener("pointermove", (e) => {
      [P.x, P.y] = rel(e); P.touch = e.pointerType !== "mouse"; P.inside = !P.touch;
      if (!P.down || L.open) return;
      const dx = P.x - P.down.x;
      if (!P.drag && Math.abs(dx) > 7 && !G.wantGrid) { P.drag = true; hit.setPointerCapture(e.pointerId); hit.classList.add("is-held"); }
      if (P.drag) G.base = P.down.base - dx / PER();
    });
    hit.addEventListener("pointerleave", () => { P.inside = false; G.hover = null; });
    hit.addEventListener("pointerdown", (e) => { const [x, y] = rel(e); P.down = { x, y, t: performance.now(), base: G.base }; P.drag = false; P.touch = e.pointerType !== "mouse"; });
    hit.addEventListener("pointerup", (e) => {
      const d = P.down, dragged = P.drag; P.down = null; P.drag = false; hit.classList.remove("is-held");
      if (!d || L.open) return;
      const [x, y] = rel(e);
      if (dragged) { // let go: carry on for a few leaves, then sit square on one
        const v = (x - d.x) / Math.max(60, performance.now() - d.t) * 180;
        G.base = Math.round(G.base - v / PER()); return;
      }
      if (performance.now() - d.t > 600) return;
      const t = hitTest(x, y);
      if (t) t === G.focus || G.wantGrid ? openLook(t.l.i) : turnTo(t.ri);
    });
    hit.addEventListener("pointercancel", () => { if (P.drag) G.base = Math.round(G.base); P.down = null; P.drag = false; hit.classList.remove("is-held"); });
    let wheelT = 0;
    hit.addEventListener("wheel", (e) => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || G.wantGrid) return; e.preventDefault(); G.base += e.deltaX / 60; clearTimeout(wheelT); wheelT = setTimeout(() => { G.base = Math.round(G.base); }, 140); }, { passive: false });

    /* ---------- placement (CPU, every frame the section is on screen) */
    const SEG = 6, VPT = SEG * SEG * 6, FL = 10;
    const verts = new Float32Array(FL * (VPT * (N + 1) + 6));
    const pv = new Float32Array((SEG + 1) * (SEG + 1) * 4), P3 = [0, 0, 0];
    let recs = [], nv = 0;
    function addTile(t, fn, bright, alpha) {
      const n = SEG + 1, W = G.W, H = G.H, fx = G.fy / (W / H);
      let minW = 1e9, cL = 0, cR = 0, cB = 0, cT = 0, zc = 0;
      for (let gy = 0; gy < n; gy++) for (let gx = 0; gx < n; gx++) {
        fn(gx / SEG, gy / SEG, P3);
        const k = (gy * n + gx) * 4, w = -P3[2];
        pv[k] = P3[0] * fx + G.cx * w; pv[k + 1] = P3[1] * G.fy; pv[k + 2] = w - 0.1; pv[k + 3] = w;
        if (w < minW) minW = w; zc += w;
        const nx = pv[k] / w, ny = pv[k + 1] / w; if (nx > -1.1) cL++; if (nx < 1.1) cR++; if (ny > -1.1) cB++; if (ny < 1.1) cT++;
      }
      t.vis = false;
      if (minW < 0.06 || !cL || !cR || !cB || !cT) return;
      t.vis = true;
      let o = nv * FL;
      const push = (gx, gy) => { const k = (gy * n + gx) * 4, u = gx / SEG, v = gy / SEG; verts[o++] = pv[k]; verts[o++] = pv[k + 1]; verts[o++] = pv[k + 2]; verts[o++] = pv[k + 3]; verts[o++] = u; verts[o++] = v; verts[o++] = 0; verts[o++] = 0; verts[o++] = bright; verts[o++] = alpha; };
      for (let gy = 0; gy < SEG; gy++) for (let gx = 0; gx < SEG; gx++) { push(gx, gy); push(gx + 1, gy); push(gx + 1, gy + 1); push(gx, gy); push(gx + 1, gy + 1); push(gx, gy + 1); }
      const rec = { t, first: nv, count: VPT, depth: zc / (n * n) }; nv += VPT; recs.push(rec); t.rec = rec;
      let sx = 0, sy = 0;
      [[0, 0], [SEG, 0], [SEG, SEG], [0, SEG]].forEach(([gx, gy], c) => { const k = (gy * n + gx) * 4, px = (pv[k] / pv[k + 3] * 0.5 + 0.5) * W, py = (0.5 - pv[k + 1] / pv[k + 3] * 0.5) * H; t.hit[c * 2] = px; t.hit[c * 2 + 1] = py; sx += px; sy += py; });
      t.sx = sx / 4; t.sy = sy / 4;
    }
    function hitTest(px, py) {
      const rs = recs.slice().sort((a, b) => a.depth - b.depth);
      for (const r of rs) { const h = r.t.hit; let pos = 0, neg = 0; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, c = (h[j * 2] - h[i * 2]) * (py - h[i * 2 + 1]) - (h[j * 2 + 1] - h[i * 2 + 1]) * (px - h[i * 2]); if (c > 0) pos++; else if (c < 0) neg++; } if (!pos || !neg) return r.t; }
      return null;
    }
    // Everything is measured in stage heights, y up from the middle. The pivot sits just under the bottom edge.
    const BOOK = { hub: 0.27, tip: 0.8, w: 0.17, card: 0.56, cardY: 0.065, pivot: -0.53 }, BOOK_PHONE = { hub: 0.2, tip: 0.6, w: 0.13, card: 0.43, cardY: 0.03, pivot: -0.51 };
    const angle = (d) => Math.sign(d) * (clamp(3 / ring.length, 0.078, 0.16) * Math.abs(d) + 0.15 * (1 - Math.exp(-Math.abs(d) * 1.1))); // the leaves open a gap beside the one in your hand
    /** The wall: as many columns as make the swatches largest, in the room between the title and the caption. */
    function wall() {
      const tall = G.W < G.H * 0.9, pad = Math.max(16, G.W * 0.032), x0 = pad, x1 = G.W - pad - (tall ? 0 : 190), y0 = tall ? 176 : 92, y1 = G.H - (tall ? 130 : G.H < 560 ? 60 : 118), n = ring.length;
      let best = { w: 0 };
      for (let c = 1; c <= n; c++) { const w = Math.min((x1 - x0) / c, (y1 - y0) / Math.ceil(n / c) * 0.8); if (w > best.w) best = { w, c }; }
      const { w, c } = best, h = w / 0.8, X = x0 + w / 2, Y = y0 + ((y1 - y0) - Math.ceil(n / c) * h) / 2 + h / 2;
      G.cols = c;
      return (i) => ({ x: (X + (i % c) * w - G.W / 2) / G.H, y: (G.H / 2 - Y - Math.floor(i / c) * h) / G.H, w: (w - 8) / G.H, h: (h - 8) / G.H });
    }
    function place(dt) {
      recs = []; nv = 0;
      const B = G.W < G.H * 0.9 ? BOOK_PHONE : BOOK, s = G.s, k = reduced ? 1 : 1 - Math.exp(-dt * 11), lag = reduced ? 0 : clamp(G.v * 0.006, -0.22, 0.22);
      G.grid = reduced ? +G.wantGrid : clamp(G.grid + (G.wantGrid ? dt : -dt) / 0.7, 0, 1); G.mix = Math.min(1, G.mix + dt / 0.6);
      const grid = G.grid > 0 ? wall() : null, turn = ease(G.mix);
      const cardH = Math.min(B.card, (G.W / G.H) * 0.98), cardW = cardH * 0.8;
      for (const t of tiles) {
        t.vis = false; t.rec = null;
        t.p += ((t.inRing ? 1 : 0) - t.p) * k; if (!t.inRing && t.p < 0.02) { t.p = 0; continue; }
        const n = ring.length, d = mod(t.ri - s + n / 2, n) - n / 2, th = Math.abs(angle(d) - t.th0) < 1.6 ? lerp(t.th0, angle(d), turn) : angle(d);
        t.th = th; const cell = grid?.(t.gi), g = grid ? ease(clamp(G.grid * 1.5 - (t.gi % (G.cols || 1)) / (G.cols || 1) * 0.5, 0, 1)) : 0;
        t.f += ((t === G.focus && !G.wantGrid && (!L.open || L.i === t.l.i) ? 1 : 0) - t.f) * k;
        t.hov += ((t === G.hover && t !== G.focus ? 1 : 0) - t.hov) * k;
        if (t.f < 0.002) t.f = 0;
        if (Math.abs(th) > 1.75 && !g) continue;
        const f = ease(t.f), r0 = B.hub * 0.86, len = B.tip - r0 + 0.035 * t.hov, slat = clamp(d * 0.5, -1, 1) * 0.42, z0 = -Math.abs(d) * 0.012;
        const sx = Math.sin(G.rx), cxr = Math.cos(G.rx), sy = Math.sin(G.ry), cyr = Math.cos(G.ry);
        const fn = (u, v, o) => {
          // in the book: a tapered leaf along its ray; its tip lags behind the turn, its plane leans on the next one
          const a = th - lag * v * v, r = r0 + len * v, w = (u - 0.5) * B.w * (0.5 + 0.5 * v), sn = Math.sin(a), cs = Math.cos(a), wc = w * Math.cos(slat);
          let x = sn * r + cs * wc, y = B.pivot + cs * r - sn * wc, z = z0 + w * Math.sin(slat);
          if (f > 0) { // in the hand: flat, square to you, turning with the pointer, with a little flex left in the sheet
            const X = (u - 0.5) * cardW, Y = (v - 0.5) * cardH, Z = 0.05 * Math.sin(Math.PI * u) * G.ry + 0.02 * Math.sin(Math.PI * v) * lag * 6;
            const x1 = X * cyr + Z * sy, z1 = -X * sy + Z * cyr, y1 = Y * cxr - z1 * sx, z2 = Y * sx + z1 * cxr;
            x = lerp(x, x1, f); y = lerp(y, B.cardY + y1, f); z = lerp(z, 0.12 + z2, f) + 0.16 * Math.sin(Math.PI * f) * (t === G.focus ? 1 : 0.2);
          }
          if (g > 0) { const big = 1 + 0.1 * t.hov; x = lerp(x, cell.x + (u - 0.5) * cell.w * big, g); y = lerp(y, cell.y + (v - 0.5) * cell.h * big, g); z = lerp(z, 0.02 * t.hov, g) + 0.12 * Math.sin(Math.PI * g); }
          if (t.p < 1) y -= (1 - t.p) * 0.9; // a leaf of another kind drops out of the book
          o[0] = x; o[1] = y; o[2] = z - G.D;
        };
        const wAsp = (B.w * 0.75) / len; // a leaf shows the middle strip of its picture, uncropped in height
        const flat = Math.max(f, g); t.asp = lerp(wAsp, 0.8, flat); t.uk = lerp(wAsp / 0.8, 1, flat); t.side = -clamp(d, -1, 1) * (1 - flat);
        const bright = lerp(lerp(1, 0.34, sstep(0.3, 1.7, Math.abs(th))), 1, g) * lerp(0.9 + 0.25 * t.hov, 1, f) * (1 - 0.82 * ease(L.t));
        addTile(t, fn, bright, Math.max(g, sstep(1.74, 1.5, Math.abs(th))));
      }
    }

    /* ---------- per frame: how far the book is turned, which leaf is out */
    let lastY = view.y, idleOn = false;
    new IntersectionObserver(([e]) => { G.on = e.isIntersecting; if (lay) lay.on = G.on; if (G.on && !idleOn) { idleOn = true; warm(lenses.map((l) => l.key)); } if (!G.on && L.open) closeLook(); }).observe(stageEl);
    onFrame((_, dtMs) => {
      if (!G.on) return;
      const now = performance.now();
      const dt = Math.min(0.05, dtMs / 1000);
      // live budget: back off when frames run long, creep back when there is room
      G.dtAcc += dtMs; G.dtN++;
      if (G.dtN >= 30) { const ms = G.dtAcc / G.dtN; G.dtAcc = 0; G.dtN = 0; if (!reduced) { if (ms > 19.5) G.liveN = Math.max(1, G.liveN - 2); else if (ms < 17.2) G.liveN = Math.min(10, G.liveN + 1); } }
      const r = stageEl.getBoundingClientRect();
      G.left = r.left; G.top = r.top;
      if (r.width !== G.W || r.height !== G.H) { G.W = Math.max(1, r.width); G.H = Math.max(1, r.height); L.dirty = true; }
      G.cx = 0; G.D = G.fy / 2; // one unit is the height of the stage
      G.turn = clamp((view.y - G.top0) / G.H, -1, 1) * 5;
      const goal = G.base + Math.round(G.turn), turned = reduced ? goal : G.s + (goal - G.s) * (1 - Math.exp(-dt * (P.drag ? 30 : 8)));
      G.v = lerp(G.v, dt > 0 ? (turned - G.s) / dt : 0, 0.25); if (Math.abs(G.v) < 0.01) G.v = 0;
      G.s = turned;
      const px = P.inside || P.down ? clamp(P.x / G.W * 2 - 1, -1, 1) : 0, py = P.inside || P.down ? clamp(P.y / G.H * 2 - 1, -1, 1) : 0, kt = reduced ? 1 : 1 - Math.exp(-dt * 7);
      G.ry += ((reduced ? 0 : px * 0.42 - clamp(G.v * 0.02, -0.5, 0.5)) - G.ry) * kt; G.rx += ((reduced ? 0 : py * 0.26) - G.rx) * kt;
      if (L.open) L.t = reduced ? 1 : Math.min(1, L.t + dt / 0.38); else L.t = reduced ? 0 : Math.max(0, L.t - dt / 0.26);
      // Scrolling the page away from an open look closes it, so the page is never held.
      if (L.open && now - L.at > 800 && Math.abs(view.y - L.y0) > 80) closeLook();
      if (L.open && now - L.at <= 800) L.y0 = view.y;
      place(dt);
      if (!L.open) {
        const over = P.inside && !P.drag && Math.abs(view.y - lastY) < 0.5 ? hitTest(P.x, P.y) : null;
        G.hover = over; hit.dataset.cursor = P.drag ? "" : over ? (over === G.focus || G.wantGrid ? "Look" : "Turn") : "";
        const fo = G.wantGrid && over ? over : ring[G.wantGrid ? front() : mod(Math.round(G.s), ring.length)];
        if (G.wantGrid && over) turnTo(over.ri);
        if (fo !== G.focus) setFocus(fo);
      }
      lastY = view.y;
    });

    /* ---------- GL: atlas cells, the focus texture, the look flood, and the composite onto the page canvas */
    const lay = layer(draw);
    const glc = lay.gl;
    if (!glc) { // no WebGL2: the book cannot be drawn, so it is read instead
      el.classList.add("is-text"); $(".lenses-list").hidden = false;
      $(".lenses-lede").textContent = "This browser has no WebGL2, so here they are by name, each with what it does.";
      $(".lenses-list").innerHTML = lenses.map((l) => `<li><p><b>${esc(l.title)}</b> ${esc(l.line)}</p></li>`).join("");
      G.on = false; return;
    }
    const t0 = performance.now();
    const clock = (now, l) => (now - t0) / 1000 * (l.tune.speed ?? 1) + l.seed;
    const STILL = 3.2;
    function kOf(time) { // transition progress: ease there, hold, ease back, hold
      const P_ = 5, ph = mod(time, P_) / P_;
      if (ph < 0.08) return 0; if (ph < 0.5) return ease((ph - 0.08) / 0.42); if (ph < 0.58) return 1; return 1 - ease((ph - 0.58) / 0.42);
    }
    function lens(l, ch, tgt, x, y, w, h, time, m, kFix, kType = 1) {
      const inp = inputsFor(l, ch, w / h, w, h);
      if (!inp) return false;
      const uniforms = l.pal ? { ...NOUGHT, ...uniformsOf(l.pal), ...Object.fromEntries(l.stops.map((x, i) => ["C" + i, x])), GRAIN: l.pal.shader === "mesh" ? 0.32 : 0.42 } : { ...(l.tune.uniforms ?? {}), IAR: w / h };
      const k = kFix != null && l.kind === "transition" ? kFix : l.kind === "transition" ? (reduced ? 0.5 : tgt === atlas_ ? 0.5 + 0.26 * Math.sin(time * 1.1) : kOf(time)) : l.kind === "type" ? kType : undefined;
      return drawRecipe(l.key, tgt, x, y, w, h, { time, k: k ?? Math.min(1, time / 2), m, tex: inp.tex, tex2: inp.tex2, uniforms });
    }
    function ensure() {
      if (atlas_) return true;
      const max = glc.getParameter(glc.MAX_TEXTURE_SIZE);
      CW = G.phone ? 192 : 256; CH = Math.round(CW * 1.25);
      const AW = Math.min(4096, max, N * CW); acols = Math.floor(AW / CW);
      atlas_ = target(AW, Math.ceil(N / acols) * CH);
      for (const t of tiles) { t.cx = (t.l.i % acols) * CW; t.cy = Math.floor(t.l.i / acols) * CH; t.has = false; }
      hi = target(CW * 3, CH * 3, hi); hi.tile = null;
      if (!cprog) {
        const gl = glc;
        const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
        cprog = gl.createProgram();
        gl.attachShader(cprog, sh(gl.VERTEX_SHADER, COMPOSITE_VS)); gl.attachShader(cprog, sh(gl.FRAGMENT_SHADER, COMPOSITE_FS));
        gl.bindAttribLocation(cprog, 0, "aPos"); gl.bindAttribLocation(cprog, 1, "aUV"); gl.bindAttribLocation(cprog, 2, "aAtl"); gl.bindAttribLocation(cprog, 3, "aTint");
        gl.linkProgram(cprog);
        cu = { tex: gl.getUniformLocation(cprog, "uTex"), asp: gl.getUniformLocation(cprog, "uAsp"), rad: gl.getUniformLocation(cprog, "uRad"), side: gl.getUniformLocation(cprog, "uSide"), tilt: gl.getUniformLocation(cprog, "uTilt") };
        cvao = gl.createVertexArray(); gl.bindVertexArray(cvao);
        cbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, cbuf); gl.bufferData(gl.ARRAY_BUFFER, verts.byteLength, gl.DYNAMIC_DRAW);
        [[0, 4, 0], [1, 2, 16], [2, 2, 24], [3, 2, 32]].forEach(([loc, n, o]) => { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, FL * 4, o); });
        gl.bindVertexArray(null);
      }
      return true;
    }
    const handOn = (t) => { const h = t.hit; return [clamp((P.x - h[0]) / Math.max(1, h[2] - h[0]), 0, 1), clamp((h[1] - P.y) / Math.max(1, h[1] - h[7]), 0, 1)]; }; // where the pointer is on the sheet
    function handBack(t) { // the live focus frame goes back into the tile's cell, so the tile never jumps to an old frame
      const gl = glc;
      gl.disable(gl.SCISSOR_TEST);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, hi.fbo); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, atlas_.fbo);
      gl.blitFramebuffer(0, 0, hi.w, hi.h, t.cx, t.cy, t.cx + CW, t.cy + CH, gl.COLOR_BUFFER_BIT, gl.LINEAR);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.enable(gl.SCISSOR_TEST);
      hi.tile = null;
    }
    function draw(gl, { canvas, dpr }) {
      const now = performance.now();
      if (!ensure()) return;
      if (!cprog || !gl.getProgramParameter(cprog, gl.LINK_STATUS)) return;
      // pass 1: first frames (nearest the middle first), a few stale tiles round-robin, the focus every frame
      const vis = tiles.filter((t) => t.vis), f = G.focus;
      let first = 0;
      const need = vis.filter((t) => !t.has).sort((a, b) => Math.hypot(a.sx - G.W / 2, a.sy - G.H / 2) - Math.hypot(b.sx - G.W / 2, b.sy - G.H / 2));
      for (const t of need) {
        if (first >= (reduced ? 12 : 6)) break;
        if (lens(t.l, t.ch, atlas_, t.cx, t.cy, CW, CH, reduced ? STILL + t.l.seed : clock(now, t.l), [0.5, 0.5])) { t.has = true; t.last = now; first++; }
      }
      if (!reduced && !L.open) {
        const cand = vis.filter((t) => t.has && t !== f).sort((a, b) => a.last - b.last);
        for (let k = 0, n = Math.min(G.liveN, cand.length); k < n; k++) {
          const t = cand[k], tm = clock(now, t.l);
          if (lens(t.l, t.ch, atlas_, t.cx, t.cy, CW, CH, tm, [0.5 + 0.2 * Math.sin(tm * 0.4), 0.5 + 0.2 * Math.cos(tm * 0.3)])) t.last = now;
        }
      }
      let useHi = false;
      if (f && f.vis && !L.open) {
        if (!reduced || hiDirty || hi.tile !== f) {
          const tm = reduced ? STILL + f.l.seed : f.l.kind === "transition" ? (now - G.at) / 1000 + 1.1 : clock(now, f.l); // a transition comes into the hand half way through
          if (lens(f.l, f.ch, hi, 0, 0, hi.w, hi.h, tm, G.hover === f ? handOn(f) : [0.5 + 0.25 * Math.sin(tm * 0.5), 0.5 + 0.25 * Math.cos(tm * 0.4)])) { hiDirty = false; hi.tile = f; f.has = true; f.last = now; }
        }
        useHi = hi.tile === f;
      }
      // the look flood
      const fr = floodRect();
      if (L.t > 0.001) {
        const k = Math.min(dpr, 1.25, 1400 / Math.max(1, fr[2]));
        const fw = Math.max(1, Math.round(fr[2] * k)), fh = Math.max(1, Math.round(fr[3] * k));
        if (!flood || flood.w !== fw || flood.h !== fh) { flood = target(fw, fh, flood); L.dirty = true; }
        if (L.dirty || !reduced) {
          const l = tiles[L.i].l;
          const tm = L.fix ? L.fix.time : reduced ? STILL + l.seed : clock(now, l);
          const m = L.mx != null ? [clamp((L.mx - fr[0]) / fr[2], 0, 1), clamp(1 - (L.my - fr[1]) / fr[3], 0, 1)] : [0.5 + 0.2 * Math.sin(tm * 0.4), 0.5 + 0.2 * Math.cos(tm * 0.3)];
          // a type lens burns its number in each time it is opened (or its number changes)
          if (lens(l, L.ch, flood, 0, 0, fw, fh, tm, m, L.fix?.k, L.fix || reduced ? 1 : Math.min(1, 0.1 + (now - L.burn) / 2400))) L.dirty = false;
        }
      }
      // pass 2: composite into the stage's box on the page canvas
      const H = canvas.height;
      const vx = Math.round(G.left * dpr), vy = Math.round(H - (G.top + G.H) * dpr), vw = Math.round(G.W * dpr), vh = Math.round(G.H * dpr);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(vx, vy, vw, vh);
      const sy0 = Math.max(0, vy), sy1 = Math.min(H, vy + vh);
      if (sy1 <= sy0) return;
      gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.max(0, vx), sy0, Math.min(canvas.width, vx + vw) - Math.max(0, vx), sy1 - sy0);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(cprog); gl.bindVertexArray(cvao); gl.bindBuffer(gl.ARRAY_BUFFER, cbuf);
      // atlas UVs: each tile samples its cell, or the focus texture when that holds its live frame
      const AW = atlas_.w, AH = atlas_.h;
      for (const r of recs) {
        const t = r.t, own = useHi && t === f;
        for (let q = 0; q < r.count; q++) {
          const o = (r.first + q) * FL, u = 0.5 + (verts[o + 4] - 0.5) * t.uk, v = verts[o + 5];
          if (own) { verts[o + 6] = (0.5 + u * (hi.w - 1)) / hi.w; verts[o + 7] = (0.5 + v * (hi.h - 1)) / hi.h; }
          else { verts[o + 6] = (t.cx + 0.5 + u * (CW - 1)) / AW; verts[o + 7] = (t.cy + 0.5 + v * (CH - 1)) / AH; }
          if (!t.has && !own) verts[o + 8] *= 0.35;
        }
        r.hi = own;
      }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, verts, 0, nv * FL);
      gl.activeTexture(gl.TEXTURE0); gl.uniform1i(cu.tex, 0);
      let cur = null;
      for (const r of recs.slice().sort((a, b) => b.depth - a.depth)) {
        const tex = r.hi ? hi.tex : atlas_.tex;
        if (tex !== cur) { gl.bindTexture(gl.TEXTURE_2D, tex); cur = tex; }
        gl.uniform1f(cu.asp, r.t.asp); gl.uniform1f(cu.rad, lerp(0.022, 0.05, r.t.f)); gl.uniform1f(cu.side, r.t.side); gl.uniform3f(cu.tilt, G.ry, G.rx, r.t.f);
        gl.drawArrays(gl.TRIANGLES, r.first, r.count);
      }
      if (L.t > 0.001 && flood) {
        const e = ease(L.t), fm = L.from;
        const x = lerp(fm[0], fr[0], e), y = lerp(fm[1], fr[1], e), w = lerp(fm[2], fr[2], e), h = lerp(fm[3], fr[3], e);
        const x0 = x / G.W * 2 - 1, x1 = (x + w) / G.W * 2 - 1, y0 = 1 - y / G.H * 2, y1 = 1 - (y + h) / G.H * 2;
        const base = VPT * (N + 1), fq = verts.subarray(base * FL, (base + 6) * FL); let o = 0;
        for (const [px, py, u, v] of [[x0, y1, 0, 0], [x1, y1, 1, 0], [x1, y0, 1, 1], [x0, y1, 0, 0], [x1, y0, 1, 1], [x0, y0, 0, 1]]) { fq[o++] = px; fq[o++] = py; fq[o++] = 0; fq[o++] = 1; fq[o++] = u; fq[o++] = v; fq[o++] = u; fq[o++] = v; fq[o++] = 1; fq[o++] = Math.min(1, L.t * 3); }
        gl.bufferSubData(gl.ARRAY_BUFFER, base * FL * 4, fq);
        gl.uniform1f(cu.side, 0); gl.uniform3f(cu.tilt, 0, 0, 0); gl.uniform1f(cu.asp, w / Math.max(1, h)); gl.uniform1f(cu.rad, lerp(0.06, G.phone ? 0 : 16 / Math.max(h, 1), e));
        gl.bindTexture(gl.TEXTURE_2D, flood.tex); gl.drawArrays(gl.TRIANGLES, base, 6);
      }
    }

    // Review hooks (contact sheets): every lens drawn once into a sheet at tile size, and a fixed frame in the look.
    el.__lenses = {
      list: () => tiles.map((t) => ({ i: t.l.i, name: t.l.name, kind: t.l.kind, title: t.l.title, on: onWhat(t.l, t.ch), pics: t.ch?.photo ? [t.ch.photo.id] : t.ch?.pair ? [t.ch.pair.a.id, t.ch.pair.b.id] : [] })),
      open(i, time, k) { openLook(i); if (time != null) L.fix = { time, k }; L.dirty = true; },
      close: closeLook,
      async sheet({ time = 3.2, k = 0.5, w = 256, h = 320, per = 9 } = {}) {
        const rows = Math.ceil(N / per), sheet = target(per * w, rows * h);
        const done = new Set();
        for (let tries = 0; tries < 600 && done.size < N; tries++) {
          for (const t of tiles) if (!done.has(t) && lens(t.l, t.ch, sheet, (t.l.i % per) * w, (rows - 1 - Math.floor(t.l.i / per)) * h, w, h, time + t.l.seed, [0.5, 0.5], k)) done.add(t);
          await new Promise((r) => requestAnimationFrame(r));
        }
        const gl = glc, px = new Uint8Array(sheet.w * sheet.h * 4);
        gl.bindFramebuffer(gl.FRAMEBUFFER, sheet.fbo); gl.readPixels(0, 0, sheet.w, sheet.h, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        const c = document.createElement("canvas"); c.width = sheet.w; c.height = sheet.h;
        const id = new ImageData(sheet.w, sheet.h);
        for (let y = 0; y < sheet.h; y++) id.data.set(px.subarray((sheet.h - 1 - y) * sheet.w * 4, (sheet.h - y) * sheet.w * 4), y * sheet.w * 4);
        c.getContext("2d").putImageData(id, 0, 0);
        return { url: c.toDataURL("image/png"), missing: tiles.filter((t) => !done.has(t)).map((t) => t.l.name) };
      },
    };
  },
};

const COMPOSITE_VS = `#version 300 es
in vec4 aPos; in vec2 aUV; in vec2 aAtl; in vec2 aTint;
out vec2 vUV; out vec2 vAtl; out vec2 vTint;
void main() { gl_Position = aPos; vUV = aUV; vAtl = aAtl; vTint = aTint; }`;
// A rounded sheet with a faint bone rim, premultiplied out. uSide: the neighbour lies over this edge, so it is in shade there.
// uTilt: the lean of the sheet in the hand (y, x) and how far out it is; a band of light slides across it as it leans.
const COMPOSITE_FS = `#version 300 es
precision highp float;
uniform sampler2D uTex; uniform float uAsp; uniform float uRad; uniform float uSide; uniform vec3 uTilt;
in vec2 vUV; in vec2 vAtl; in vec2 vTint; out vec4 o;
void main() {
  vec2 hs = vec2(uAsp, 1.0) * 0.5;
  vec2 q = abs(vUV - 0.5) * vec2(uAsp, 1.0) - (hs - uRad);
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRad;
  float aa = max(fwidth(d), 1e-5) * 1.1;
  float m = 1.0 - smoothstep(-aa, aa, d);
  vec3 c = texture(uTex, vAtl).rgb * vTint.x;
  float rim = smoothstep(-aa * 3.0, -aa * 0.5, d) * (1.0 - smoothstep(-aa * 0.5, aa, d));
  c = mix(c, vec3(0.96, 0.94, 0.9), rim * 0.22 * vTint.x);
  float lap = uSide > 0.0 ? vUV.x : 1.0 - vUV.x;
  c *= mix(1.0, mix(0.35, 1.0, 1.0 - smoothstep(0.25, 1.0, lap)), abs(uSide));
  float band = (vUV.x + vUV.y * 0.55) - (0.72 + uTilt.x * 2.1 + uTilt.y * 1.2);
  c += uTilt.z * vTint.x * (0.16 * exp(-band * band * 9.0) + 0.1 * exp(-band * band * 160.0));
  float a = m * vTint.y;
  o = vec4(c * a, a);
}`;
