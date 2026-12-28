// Taste Atlas library runtime: mounts one demo into any element. No build step; ES module.
//
//   import { mount } from "./demos/scroll-3d/r4-tilted-drum.js";
//   const demo = await mount(document.querySelector("#stage"));   // the element needs a size (the demos were made at ~360 × 320)
//   demo.destroy();                                                // stops loops, removes listeners, frees WebGL
//
// Each demo module exports `tile` (the original object: id, name, feel, kind, libs, mount(host, api)) and
// `mount(el, opts)`. This file is the `api` every tile was written against (the lab's tile API, unchanged),
// plus loading of fonts, GSAP 3.13.0 and three.js 0.170.0 from jsDelivr at exact versions.
// opts: { pictures: ["a.jpg", …] the page's own pictures (addresses, images or canvases) in place of the painted ones,
//         track: a tall section whose sticky child is el: the page's scroll drives a "scroll inside" piece from start to end,
//         zoom: how much larger than its 440 × 320 tile a DOM piece is drawn (default: as large as el allows; 1 = as made),
//         reduced: bool (default: prefers-reduced-motion), fonts: false to skip the Google Fonts link }

const GSAP = "https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/";
const LIB = {
  gsap: GSAP + "gsap.min.js", ScrollTrigger: GSAP + "ScrollTrigger.min.js", SplitText: GSAP + "SplitText.min.js",
  Flip: GSAP + "Flip.min.js", MorphSVGPlugin: GSAP + "MorphSVGPlugin.min.js", Draggable: GSAP + "Draggable.min.js",
  InertiaPlugin: GSAP + "InertiaPlugin.min.js", Observer: GSAP + "Observer.min.js", CustomEase: GSAP + "CustomEase.min.js",
  DrawSVGPlugin: GSAP + "DrawSVGPlugin.min.js", ScrambleTextPlugin: GSAP + "ScrambleTextPlugin.min.js",
};
const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js";
const FONTS = "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;800&family=Geist+Mono:wght@400;600&family=Fraunces:opsz,wght,SOFT,WONK@9..144,100..900,0..100,0..1&family=Roboto+Flex:opsz,wdth,wght@8..144,25..151,100..1000&family=Instrument+Serif:ital@0;1&family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,200..800&display=swap";

const BASE_CSS = `
.lib-stage { position: relative; overflow: hidden; isolation: isolate; background: #000; }
.lib-stage > .host { position: absolute; inset: 0; overflow: hidden; }
.lib-stage .scroller { position: absolute; inset: 0; container-type: size; overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain; scrollbar-width: thin; -webkit-overflow-scrolling: touch; }
`;

const once = new Map();
const memo = (key, fn) => { if (!once.has(key)) once.set(key, fn()); return once.get(key); };

function loadScript(src) {
  return memo("s:" + src, () => new Promise((res, rej) => {
    const s = document.createElement("script"); s.src = src; s.crossOrigin = "anonymous";
    s.onload = res; s.onerror = () => rej(new Error("failed to load " + src));
    document.head.append(s);
  }));
}
export function loadCss(href) {
  return memo("c:" + href, () => new Promise((res) => {
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = href;
    l.onload = res; l.onerror = () => { console.warn("[library] css failed", href); res(); };
    document.head.append(l);
  }));
}
function baseCss() {
  return memo("base", () => { const s = document.createElement("style"); s.textContent = BASE_CSS; document.head.prepend(s); });
}
export function fontsReady() {
  return memo("fonts", () => new Promise((done) => {
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = FONTS;
    l.onload = () => document.fonts.ready.then(done); l.onerror = done; setTimeout(done, 2500); document.head.append(l);
  }));
}
export async function loadLibs(names) {
  const want = new Set(names || []);
  if ([...want].some((n) => n !== "three")) want.add("gsap");
  if (want.has("gsap") && !window.gsap) await loadScript(LIB.gsap);
  const plugins = [...want].filter((n) => n !== "gsap" && n !== "three");
  await Promise.all(plugins.map((n) => (window[n] ? null : loadScript(LIB[n]))));
  if (window.gsap && plugins.length) window.gsap.registerPlugin(...plugins.map((n) => window[n]).filter(Boolean));
  if (want.has("three") && !window.THREE) window.THREE = await memo("three", () => import(THREE_URL));
}

// ---------- procedural photos (stand-ins for real imagery) ----------
function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => ((s = (s ^ (s << 13)) >>> 0, s = (s ^ (s >>> 17)) >>> 0, s = (s ^ (s << 5)) >>> 0) / 4294967296); }
const PAL = [
  ["#1d2b4a", "#e9a86b", "#f6d9a8", "#24324f", "#121a2e"], ["#0f3b3a", "#9ad1c4", "#f1efe4", "#163f3c", "#0a2422"],
  ["#3a1d2b", "#e27b6b", "#f4c7a1", "#4a2332", "#22101a"], ["#20242c", "#c9cdd6", "#f2f2f0", "#2c313b", "#14171c"],
  ["#2b2416", "#d9b26a", "#f3e6c4", "#3b301b", "#18130b"], ["#132235", "#6fa3d8", "#e3eef8", "#1a2d45", "#0b1522"],
];
const loadPicture = (p) => typeof p !== "string" ? p : new Promise((res, rej) => {
  const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => res(i); i.onerror = () => rej(new Error("[library] picture not found: " + p)); i.src = p;
});
// One of the page's own pictures, filling w × h like object-fit: cover.
function cover(img, w, h) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, k = Math.max(w / iw, h / ih);
  c.getContext("2d").drawImage(img, (w - iw * k) / 2, (h - ih * k) / 2, iw * k, ih * k);
  return c;
}
export function photo(seed = 1, w = 640, h = 480, kind = "landscape") {
  const r = rng(seed + 7), p = PAL[seed % PAL.length];
  const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d");
  const sky = x.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, p[0]); sky.addColorStop(0.62, p[1]); sky.addColorStop(1, p[2]);
  x.fillStyle = sky; x.fillRect(0, 0, w, h);
  if (kind === "landscape") {
    const sx = w * (0.25 + r() * 0.5), sy = h * (0.35 + r() * 0.2), sr = h * (0.07 + r() * 0.05);
    const g = x.createRadialGradient(sx, sy, 0, sx, sy, sr * 5); g.addColorStop(0, "#fff8e8"); g.addColorStop(0.18, p[2] + "cc"); g.addColorStop(1, "#0000");
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let L = 0; L < 4; L++) {
      const base = h * (0.55 + L * 0.12), amp = h * (0.16 - L * 0.025), f1 = 1 + r() * 3, f2 = 4 + r() * 6, ph = r() * 9;
      x.beginPath(); x.moveTo(0, h);
      for (let i = 0; i <= w; i += 4) { const t = i / w; x.lineTo(i, base - amp * (0.6 * Math.sin(t * f1 * 3.1 + ph) + 0.3 * Math.sin(t * f2 * 3.1 + ph * 2) + 0.1 * Math.sin(t * 40 + L))); }
      x.lineTo(w, h); x.closePath();
      x.fillStyle = `color-mix(in oklab, ${p[3]} ${40 + L * 20}%, ${p[1]})`; x.fill();
    }
  } else if (kind === "architecture") {
    for (let i = 0; i < 14; i++) {
      const bw = w * (0.08 + r() * 0.18), bx = r() * w - bw / 2, bh = h * (0.3 + r() * 0.6);
      x.fillStyle = `color-mix(in oklab, ${p[3]} ${50 + r() * 50}%, ${p[0]})`; x.fillRect(bx, h - bh, bw, bh);
      x.fillStyle = p[2] + "55";
      for (let wy = h - bh + 8; wy < h - 6; wy += 12) for (let wx = bx + 5; wx < bx + bw - 6; wx += 9) if (r() > 0.55) x.fillRect(wx, wy, 4, 6);
    }
  } else { // "objects": a still life of shaded spheres on a table
    x.fillStyle = p[4]; x.fillRect(0, h * 0.68, w, h);
    for (let i = 0; i < 4; i++) {
      const cx = w * (0.2 + i * 0.2 + (r() - 0.5) * 0.08), cr = h * (0.08 + r() * 0.1), cy = h * 0.68 - cr * 0.9;
      const g = x.createRadialGradient(cx - cr * 0.35, cy - cr * 0.4, cr * 0.1, cx, cy, cr);
      g.addColorStop(0, p[2]); g.addColorStop(0.5, p[1]); g.addColorStop(1, p[3]);
      x.fillStyle = "#0006"; x.beginPath(); x.ellipse(cx + cr * 0.3, h * 0.68 + 4, cr, cr * 0.18, 0, 0, 7); x.fill();
      x.fillStyle = g; x.beginPath(); x.arc(cx, cy, cr, 0, 7); x.fill();
    }
  }
  const v = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75); v.addColorStop(0, "#0000"); v.addColorStop(1, "#0007");
  x.fillStyle = v; x.fillRect(0, 0, w, h);
  const id = x.getImageData(0, 0, w, h), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 14; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  x.putImageData(id, 0, 0);
  return c;
}

// ---------- the tile API (as in the lab's TILE-API.md) ----------
function makeApi(tile, host, stage, reduced, onError, { pictures, track, zoom }) {
  const turn = new Map(); // each stand-in asked for gets the next own picture
  const ac = new AbortController(), cleanups = [], loops = [];
  let raf = 0, last = 0;
  const t0 = performance.now();
  const api = {
    signal: ac.signal, reduced, host, id: tile.id,
    on(target, type, fn, opts) { target.addEventListener(type, fn, { ...(opts || {}), signal: ac.signal }); },
    onDispose(fn) { cleanups.push(fn); },
    size() { return { w: host.clientWidth, h: host.clientHeight }; },
    loop(fn) { loops.push(fn); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } return () => { const i = loops.indexOf(fn); if (i >= 0) loops.splice(i, 1); }; },
    pictures, // the page's own, or null
    zoom,
    picture: (i, w, h) => cover(pictures[i % pictures.length], w, h),
    photo: pictures ? (seed = 1, w = 640, h = 480, kind = "landscape") => {
      const key = seed + kind; if (!turn.has(key)) turn.set(key, turn.size);
      return cover(pictures[turn.get(key) % pictures.length], w, h);
    } : photo,
    pointer: { x: 0, y: 0, nx: 0.5, ny: 0.5, active: false, down: false, lastMove: 0 },
    // Idle path for touch and for render checks: where an imaginary pointer would be at time t (seconds).
    auto(t) { const { w, h } = api.size(); const nx = 0.5 + 0.32 * Math.sin(t * 0.7), ny = 0.5 + 0.26 * Math.sin(t * 1.1 + 1); return { x: nx * w, y: ny * h, nx, ny }; },
    // The pointer when someone is using it, else the idle path.
    ptr(t) { return api.pointer.active ? api.pointer : api.auto(t); },
    canvas(opts = {}) {
      const c = document.createElement("canvas"); c.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
      host.append(c);
      const out = { canvas: c, ctx: null, w: 0, h: 0, dpr: 1 };
      const fit = () => { out.dpr = Math.min(devicePixelRatio || 1, opts.dpr || 1.5); out.w = host.clientWidth; out.h = host.clientHeight; c.width = Math.max(1, Math.round(out.w * out.dpr)); c.height = Math.max(1, Math.round(out.h * out.dpr)); if (out.ctx && out.ctx.setTransform) out.ctx.setTransform(out.dpr, 0, 0, out.dpr, 0, 0); opts.onResize?.(out); };
      if (!opts.webgl) out.ctx = c.getContext("2d", opts.ctx);
      fit(); const ro = new ResizeObserver(fit); ro.observe(host); cleanups.push(() => ro.disconnect());
      return out;
    },
    gl(opts = {}) {
      const out = api.canvas({ ...opts, webgl: true });
      const attrs = { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: true, ...(opts.attrs || {}) };
      out.gl = out.canvas.getContext("webgl2", attrs) || out.canvas.getContext("webgl", attrs);
      if (!out.gl) throw new Error("WebGL unavailable");
      cleanups.push(() => out.gl.getExtension("WEBGL_lose_context")?.loseContext());
      return out;
    },
    // Full-tile fragment shader. Uniforms given: u_time, u_res, u_mouse (0..1, y up), plus opts.uniforms and textures.
    shader(frag, opts = {}) {
      const o = api.gl(opts), gl = o.gl, isGL2 = typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext;
      const vs = isGL2 ? "#version 300 es\nin vec2 p;out vec2 v_uv;void main(){v_uv=p*.5+.5;gl_Position=vec4(p,0,1);}" : "attribute vec2 p;varying vec2 v_uv;void main(){v_uv=p*.5+.5;gl_Position=vec4(p,0,1);}";
      let fs = frag.trim();
      if (isGL2 && !fs.startsWith("#version")) fs = "#version 300 es\nprecision highp float;\n#define varying in\n#define texture2D texture\n#define gl_FragColor fragColor\nout vec4 fragColor;\n" + fs.replace(/^precision[^;]*;/m, "");
      else if (!isGL2 && !fs.startsWith("precision")) fs = "precision highp float;\n" + fs;
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      gl.useProgram(prog);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const U = {}; const uni = (n) => (n in U ? U[n] : (U[n] = gl.getUniformLocation(prog, n)));
      const vals = { ...(opts.uniforms || {}) };
      const texUnits = {}; let units = 0;
      const self = {
        gl, canvas: o.canvas, prog, out: o, set(name, v) { vals[name] = v; },
        texture(name, source, o2 = {}) {
          let unit = texUnits[name]?.unit; if (unit === undefined) unit = units++;
          const tex = texUnits[name]?.tex || gl.createTexture(); texUnits[name] = { unit, tex };
          gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
          const wrap = o2.repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          vals[name] = { __tex: unit };
          return self;
        },
        draw(t) {
          gl.viewport(0, 0, o.canvas.width, o.canvas.height); gl.useProgram(prog);
          const p = api.ptr(t);
          const all = { u_time: t, u_res: [o.canvas.width, o.canvas.height], u_mouse: [p.nx, 1 - p.ny], ...vals };
          for (const [n, v] of Object.entries(all)) {
            const l = uni(n); if (l == null) continue;
            if (v && typeof v === "object" && "__tex" in v) gl.uniform1i(l, v.__tex);
            else if (typeof v === "number") gl.uniform1f(l, v);
            else if (v.length === 2) gl.uniform2fv(l, v); else if (v.length === 3) gl.uniform3fv(l, v); else if (v.length === 4) gl.uniform4fv(l, v);
          }
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        },
      };
      if (opts.autoplay !== false) api.loop((t) => self.draw(t));
      return self;
    },
    // three.js renderer sized to the host; disposed and context lost on destroy.
    three(opts = {}) {
      const THREE = window.THREE; if (!THREE) throw new Error("three not loaded: add libs:['three']");
      const o = api.canvas({ ...opts, webgl: true });
      const renderer = new THREE.WebGLRenderer({ canvas: o.canvas, antialias: true, alpha: !!opts.alpha, preserveDrawingBuffer: true, ...(opts.attrs || {}) });
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, opts.dpr || 1.5));
      const camera = opts.camera || new THREE.PerspectiveCamera(opts.fov || 40, 1, 0.1, 200);
      const scene = new THREE.Scene();
      const fit = () => { const { w, h } = api.size(); renderer.setSize(w, h, false); if (camera.isPerspectiveCamera) { camera.aspect = w / Math.max(1, h); camera.updateProjectionMatrix(); } opts.onResize?.(w, h); };
      fit(); const ro = new ResizeObserver(fit); ro.observe(host);
      cleanups.push(() => { ro.disconnect(); scene.traverse((ob) => { ob.geometry?.dispose?.(); const m = ob.material; (Array.isArray(m) ? m : m ? [m] : []).forEach((mm) => { Object.values(mm).forEach((v) => v?.isTexture && v.dispose()); mm.dispose(); }); }); renderer.dispose(); renderer.forceContextLoss(); });
      return { THREE, renderer, scene, camera, canvas: o.canvas };
    },
    // A scroll area inside the host. pages = content height in host heights. progress() is 0..1.
    scrollArea(pages = 3) {
      const scroller = document.createElement("div"); scroller.className = "scroller"; scroller.tabIndex = 0;
      const content = document.createElement("div"); content.style.cssText = `position:relative;height:${pages * 100}%;min-height:${pages * 100}%`;
      scroller.append(content); host.append(scroller);
      stage.dataset.scroll = "1";
      if (track) { // the page scrolls, the inner area only follows
        scroller.style.overflow = "hidden"; scroller.style.overscrollBehavior = "auto"; scroller.tabIndex = -1; content.dataset.track = "";
        const follow = () => { const r = track.getBoundingClientRect(), run = r.height - innerHeight; scroller.scrollTop = Math.min(1, Math.max(0, -r.top / Math.max(1, run))) * (scroller.scrollHeight - scroller.clientHeight); };
        api.on(window, "scroll", follow, { passive: true }); api.on(window, "resize", follow); requestAnimationFrame(follow);
      }
      const progress = () => { const m = scroller.scrollHeight - scroller.clientHeight; return m > 0 ? scroller.scrollTop / m : 0; };
      return { scroller, content, progress };
    },
    // gsap.context scoped to the host and reverted on destroy (kills ScrollTriggers too).
    gsap(fn) { const ctx = window.gsap.context(fn, host); cleanups.push(() => ctx.revert()); return ctx; },
  };
  const tick = (now) => {
    raf = 0; if (ac.signal.aborted) return;
    if (!document.hidden) { const t = (now - t0) / 1000, dt = Math.min(0.05, (now - last) / 1000); last = now; for (const f of [...loops]) { try { f(t, dt); } catch (e) { onError(e); return; } } }
    raf = requestAnimationFrame(tick);
  };
  const setP = (e) => { const r = host.getBoundingClientRect(); const p = api.pointer; p.x = (e.clientX - r.left) / zoom; p.y = (e.clientY - r.top) / zoom; p.nx = p.x / r.width; p.ny = p.y / r.height; p.lastMove = performance.now(); };
  api.on(host, "pointermove", (e) => { setP(e); api.pointer.active = true; }, { passive: true });
  api.on(host, "pointerdown", (e) => { setP(e); api.pointer.active = true; api.pointer.down = true; }, { passive: true });
  api.on(window, "pointerup", () => { api.pointer.down = false; }, { passive: true });
  api.on(host, "pointerleave", () => { api.pointer.active = false; api.pointer.down = false; }, { passive: true });
  return { api, stop() { ac.abort(); cancelAnimationFrame(raf); raf = 0; loops.length = 0; for (const f of cleanups.reverse()) { try { f(); } catch (e) {} } cleanups.length = 0; } };
}

// Called by every demo module: run(tile, el, { css: [urls], ...opts }) → Promise<{ destroy(), tile }>
export async function run(tile, el, opts = {}) {
  if (!el) throw new Error(`[library] ${tile.id}: mount(el) needs an element`);
  baseCss();
  const reduced = opts.reduced ?? matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.classList.add("lib-stage", "t-" + tile.id);
  const host = document.createElement("div"); host.className = "host"; el.append(host);
  const pictures = opts.pictures?.length ? await Promise.all(opts.pictures.map(loadPicture)) : null;
  await Promise.all([loadLibs(tile.libs), opts.fonts === false ? null : fontsReady(), ...(opts.css || []).map(loadCss)]);
  // Pieces laid out in pixels for a 440 × 320 tile grow with the space they get. WebGL pieces already fit themselves.
  const zoom = opts.zoom ?? (tile.gl ? 1 : Math.max(1, Math.min(el.clientWidth / 440, el.clientHeight / 320)));
  host.style.zoom = zoom;
  let stopped = false, user = null, ctl = null;
  const destroy = () => {
    if (stopped) return; stopped = true;
    try { typeof user === "function" ? user() : user?.dispose?.(); } catch (e) {}
    ctl?.stop(); host.remove(); el.classList.remove("t-" + tile.id); delete el.dataset.scroll;
  };
  const onError = (e) => { console.error(`[library ${tile.id}]`, e); opts.onError?.(e); destroy(); };
  ctl = makeApi(tile, host, el, reduced, onError, { pictures, track: opts.track, zoom });
  try { user = await tile.mount(host, ctl.api); } catch (e) { onError(e); throw e; }
  return { tile, host, destroy };
}
