// Hand-written (handmade.json), not generated. Original code, no libraries.
// r11-grain-palettes · Premium gradient palettes: the 18 OKLCH palettes of gradients.md running live on the three
// grain-*.frag recipes (lit edge, horizon, ring, silk, smooth blend). Flip with the arrows, ← →, or a swipe; it
// cross-fades between palettes. "Still" swaps to the CSS-only version (grain-gradient.css); "Film" refreshes the grain.
// Rebuilds: grainient-supply (looked at, measured, rebuilt: no files, images or code taken). Seen as: not judged yet.
// How: one WebGL2 canvas; the recipe shaders are fetched from techniques/recipes/shaders and compiled once each;
// a palette change draws the old palette, then the new one over it with a constant-alpha blend.
// Use: const demo = await mount(el); … demo.destroy();  el needs a size (made to fill a hero; fine at 440 × 320).
import { run } from "../../runtime.js";
import { PALETTES, uniformsOf } from "../../../techniques/recipes/js/grain-palettes.js";

const RECIPES = new URL("../../../techniques/recipes/", import.meta.url).href;
const SHAPE_NAME = (p) => (p.shader === "light" ? ["lit edge", "horizon", "ring"][p.u.SHAPE] : p.shader === "silk" ? "silk" : "smooth blend");
const CSS_SHAPE = (p) => (p.shader === "mesh" ? "mesh" : p.shader === "silk" ? "edge" : ["edge", "horizon", "ring"][p.u.SHAPE]);
const KEYS = ["SHAPE", "ANGLE", "RAYS", "DISP", "FOLDS", "SPREAD", "LIFT", "GRAIN", "GFPS", "SPEED"];
const FADE = 0.9; // seconds
const VERT = "#version 300 es\nin vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }";

const pad = (n) => String(n).padStart(2, "0");
const isPale = (p) => p.stops[0][0] > 0.6;
const lch = (s) => `oklch(${s[0]} ${s[1]} ${s[2]})`;

export const tile = {
  id: "r11-grain-palettes", name: "Premium gradient palettes",
  feel: "Eighteen gradients built the way grainient.supply's are: light on a tinted dark or pale ground, a light ramp in OKLCH, soft forms with one firm edge, film grain. Flip through them; each one breathes slowly and leans toward the pointer.",
  tier: "A", kind: "drag", gl: true, libs: [],
  tech: "WebGL2 · grain-light / grain-silk / grain-mesh.frag · OKLab Catmull-Rom ramp, gamut-mapped · domain warp · luminance film grain + TPDF dither · CSS still: grain-gradient.css",
  source: { label: "grainient.supply (looked at and measured, then rebuilt)", url: "https://grainient.supply/" },
  licence: "original code",
  async mount(host, api) {
    const reduced = api.reduced;
    const [common, ...bodies] = await Promise.all(["_common.glsl", "grain-light.frag", "grain-silk.frag", "grain-mesh.frag"]
      .map((f) => fetch(RECIPES + "shaders/" + f).then((r) => { if (!r.ok) throw new Error(f + " " + r.status); return r.text(); })));
    const SRC = { light: bodies[0], silk: bodies[1], mesh: bodies[2] };

    // ---- DOM: canvas, CSS still, type in the negative space, controls ----
    host.tabIndex = 0;
    host.innerHTML = `
      <div class="still gg" aria-hidden="true"></div>
      <div class="top"><span class="kick">Premium gradients</span><span class="count"><b>01</b> / ${PALETTES.length}</span></div>
      <div class="name"><h2></h2><p></p></div>
      <div class="foot">
        <ol class="stops" aria-label="OKLCH stops"></ol>
        <div class="ctl">
          <div class="seg" role="group" aria-label="Render"><button data-mode="live" aria-pressed="true">Live</button><button data-mode="still" aria-pressed="false">Still CSS</button></div>
          <div class="seg" role="group" aria-label="Grain"><button data-grain="0" aria-pressed="true">Still grain</button><button data-grain="18" aria-pressed="false">Film</button></div>
          <div class="arrows"><button class="prev" aria-label="Previous palette"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button class="next" aria-label="Next palette"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>
        </div>
      </div>`;
    const $ = (s) => host.querySelector(s);
    const o = api.gl({ dpr: 2, attrs: { alpha: false } }), gl = o.gl, canvas = o.canvas;
    host.prepend(canvas);
    if (!(typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext)) throw new Error("WebGL2 unavailable");

    // ---- programs, compiled once each ----
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const progs = {};
    const program = (name) => {
      if (progs[name]) return progs[name];
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(name + ": " + gl.getShaderInfoLog(s)); return s; };
      const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, common + SRC[name])); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const U = {}; const u = (k) => (k in U ? U[k] : (U[k] = gl.getUniformLocation(p, k)));
      return (progs[name] = { p, u, at: gl.getAttribLocation(p, "p") });
    };
    api.onDispose(() => { for (const k in progs) gl.deleteProgram(progs[k].p); gl.deleteBuffer(buf); });
    for (const n of ["light", "silk", "mesh"]) program(n);

    let grainFps = 0;
    const draw = (pal, t, m, alpha) => {
      const P = program(pal.shader); gl.useProgram(P.p);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(P.at); gl.vertexAttribPointer(P.at, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(P.u("R"), canvas.width, canvas.height); gl.uniform1f(P.u("T"), t); gl.uniform2f(P.u("M"), m[0], m[1]);
      gl.uniform1f(P.u("K"), reduced ? 1 : Math.min(1, t / 2));
      const U = uniformsOf(pal, { GRAIN: 0.4, GFPS: grainFps });
      for (const k of KEYS) gl.uniform1f(P.u(k), U[k] ?? 0);
      for (let i = 0; i < 5; i++) gl.uniform3fv(P.u("C" + i), U["C" + i]);
      if (alpha < 1) { gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, alpha); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); } else gl.disable(gl.BLEND);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    // ---- state ----
    let cur = 0, prev = -1, fadeAt = -1, now = 0, mode = "live", touched = false, lastFlip = 0;
    const still = $(".still");
    const label = () => {
      const p = PALETTES[cur];
      host.classList.toggle("pale", isPale(p));
      host.classList.toggle("low", p.shader === "silk");
      $(".count b").textContent = pad(cur + 1);
      const h = $(".name h2"); h.textContent = p.name; h.classList.remove("in"); void h.offsetWidth; h.classList.add("in");
      $(".name p").textContent = `${SHAPE_NAME(p)} · grain-${p.shader}.frag`;
      $(".stops").innerHTML = p.stops.map((s, i) => `<li><i style="background:${lch(s)}"></i><span>${p.shader === "mesh" ? (i ? "field " + i : "ground") : ["ground", "deep", "body", "glow", "core"][i]}<br>${s[0]} ${s[1]} ${s[2]}</span></li>`).join("");
      still.className = "still gg gg--" + CSS_SHAPE(p);
      p.stops.forEach((s, i) => still.style.setProperty("--g" + i, lch(s)));
    };
    const go = (d, user = true) => {
      if (user) touched = true;
      prev = cur; cur = (cur + d + PALETTES.length) % PALETTES.length; fadeAt = reduced ? -1 : now; lastFlip = now;
      if (reduced) prev = -1;
      label();
    };
    const setMode = (m) => {
      mode = m; host.classList.toggle("css", m === "still");
      host.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === m)));
    };
    api.on($(".prev"), "click", () => go(-1)); api.on($(".next"), "click", () => go(1));
    host.querySelectorAll("[data-mode]").forEach((b) => api.on(b, "click", () => { touched = true; setMode(b.dataset.mode); }));
    host.querySelectorAll("[data-grain]").forEach((b) => api.on(b, "click", () => {
      touched = true; grainFps = +b.dataset.grain;
      host.querySelectorAll("[data-grain]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    }));
    api.on(host, "keydown", (e) => { if (e.key === "ArrowRight") { e.preventDefault(); go(1); } else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); } });
    let sx = null, sy = 0;
    api.on(host, "pointerdown", (e) => { if (!e.target.closest("button")) { sx = e.clientX; sy = e.clientY; } });
    api.on(host, "pointerup", (e) => { if (sx == null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) go(dx < 0 ? 1 : -1); });
    api.on(host, "pointercancel", () => { sx = null; });
    label();

    // ---- loop: slow drift, pointer lean (eased), cross-fade; tours itself until someone flips ----
    let mx = 0.6, my = 0.55;
    api.loop((t, dt) => {
      now = t;
      if (!touched && !reduced && t - lastFlip > 7) go(1, false);
      const p = api.ptr(t), k = 1 - Math.exp(-(dt || 0.016) * 3);
      mx += (p.nx - mx) * k; my += (1 - p.ny - my) * k;
      if (mode === "still") return;
      const tt = reduced ? 6 : t, m = [mx, my];
      const a = fadeAt < 0 ? 1 : Math.min(1, (t - fadeAt) / FADE), e = a * a * (3 - 2 * a);
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (e < 1 && prev >= 0) { draw(PALETTES[prev], tt, m, 1); draw(PALETTES[cur], tt, m, e); }
      else { draw(PALETTES[cur], tt, m, 1); prev = -1; }
    });
  },
};

export const mount = (el, opts = {}) => run(tile, el, { ...opts, css: [new URL("../../../techniques/recipes/css/grain-gradient.css", import.meta.url).href, new URL("./r11-grain-palettes.css", import.meta.url).href] });
