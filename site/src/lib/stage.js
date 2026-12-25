// One WebGL2 canvas for the whole page; every shader tile is a scissored view of it.
// Tiles register a DOM element and a recipe name; the stage draws only tiles on screen.
// Recipes are the atlas's own .frag files (shared header + body), unchanged except that
// gl_FragCoord is shifted so each tile sees its own origin.
import common from "../shaders/_common.glsl?raw";

const recipes = import.meta.glob("../shaders/*.frag", { query: "?raw", import: "default", eager: true });
export const recipeNames = Object.keys(recipes).map((k) => k.split("/").pop().replace(".frag", "")).sort();
// The site's own shaders (not atlas recipes, so they stay out of recipeNames and survive `npm run data`).
const siteShaders = import.meta.glob("../shaders-site/*.frag", { query: "?raw", import: "default", eager: true });

const VERT = "#version 300 es\nin vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }";
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

let gl, canvas, dpr = 1, started = 0;
const programs = new Map();
const tiles = new Set();
const pointer = { x: -1, y: -1, at: -1e9 };

// Variants: a recipe under another key with its source patched (a section's own tuning; the atlas file is untouched).
const variants = new Map();
/** Register key as recipe base with patch(body) applied to its source. Returns key. */
export function variant(key, base, patch) { variants.set(key, { base, patch }); return key; }

function source(name) {
  const v = variants.get(name);
  const raw = (n) => recipes[`../shaders/${n}.frag`] ?? siteShaders[`../shaders-site/${n}.frag`];
  const body = v ? (raw(v.base) && v.patch(raw(v.base))) : raw(name);
  if (!body) throw new Error(`no recipe ${name}`);
  const head = common.replace("out vec4 O;", "out vec4 O;\nuniform vec2 OFF;\nuniform float GREY;\nuniform float GCON;");
  // heat-number reuses aura.frag's colour function; bring it in without its main().
  const dep = (v?.base ?? name) !== "aura" && /auraColor/.test(body) ? recipes["../shaders/aura.frag"].replace("void main() {", "vec3 auraColor() {").replace("O = vec4(col, 1.0);\n}", "return col;\n}") : "";
  // A shared epilogue greys and contrasts the result when a tile asks for it (GREY 0 = untouched). This does in the
  // shader what a full-screen backdrop-filter used to do over the canvas, so the compositor never has to.
  const own = body.replace(/void\s+main\s*\(\s*\)/, "void ta_main()");
  const tail = "\nvoid main() { ta_main(); if (GREY > 0.0) { float l = dot(O.rgb, vec3(0.2126, 0.7152, 0.0722)); O.rgb = clamp((mix(O.rgb, vec3(l), GREY) - 0.5) * GCON + 0.5, 0.0, 1.0); } }\n";
  return (head + "\n" + dep + "\n" + own + tail).replace(/gl_FragCoord/g, "(gl_FragCoord - vec4(OFF, 0.0, 0.0))");
}

// Shaders compile off the main thread where the driver allows it (KHR_parallel_shader_compile): a program is only
// used once the GPU says it is linked, so a first draw never stalls the page. Idle time warms the rest ahead.
let parallel = null;
// On a phone one shader starts at a time, 80 ms apart: forty at once is a spike iOS answers by closing the page.
// Until its turn comes a shader is simply not ready, which every caller already handles.
const gently = matchMedia("(pointer: coarse)").matches, WAIT = { wait: true };
let compiledAt = -1e9;
function program(name) {
  if (programs.has(name)) return programs.get(name);
  if (gently) { if (performance.now() - compiledAt < 80) return WAIT; compiledAt = performance.now(); }
  const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const p = gl.createProgram();
  const vs = compile(gl.VERTEX_SHADER, VERT), fs = compile(gl.FRAGMENT_SHADER, source(name));
  gl.attachShader(p, vs); gl.attachShader(p, fs);
  gl.bindAttribLocation(p, 0, "p");
  gl.linkProgram(p);
  const entry = { p, u: null, vs, fs, name };
  programs.set(name, entry);
  return entry;
}
/** True once the program can draw; reads uniforms on the first ready call. Throws on a compile error. */
function ready(entry) {
  if (entry.wait) return false;
  if (entry.u) return true;
  if (parallel && !gl.getProgramParameter(entry.p, parallel.COMPLETION_STATUS_KHR)) return false;
  if (!gl.getProgramParameter(entry.p, gl.LINK_STATUS)) {
    const log = gl.getShaderInfoLog(entry.fs) || gl.getProgramInfoLog(entry.p);
    throw new Error(`${entry.name}: ${log}`);
  }
  const u = {};
  for (const k of ["R", "T", "M", "K", "TX", "TX2", "C0", "C1", "C2", "C3", "C4", "SHAPE", "OFF", "GREY", "GCON"]) u[k] = gl.getUniformLocation(entry.p, k);
  entry.u = u;
  gl.deleteShader(entry.vs); gl.deleteShader(entry.fs); // linked: the driver can let the sources go
  return true;
}
/** Compile the given recipes ahead, one per idle slice, so they are linked before anyone scrolls to them. */
export function warm(names) {
  // A phone compiles a shader when it first shows it. Making all ninety ahead cost Safari over 100 MB, and iOS closed the page.
  if (matchMedia("(pointer: coarse)").matches) return;
  if (!init()) return;
  const queue = names.filter((n) => !programs.has(n));
  const idle = window.requestIdleCallback ?? ((f) => setTimeout(() => f({ timeRemaining: () => 8 }), 60));
  const step = (d) => {
    while (queue.length && d.timeRemaining() > 4) { try { program(queue.shift()); } catch (err) { console.warn(err.message); } if (!parallel) break; }
    if (queue.length) idle(step, { timeout: 2000 });
  };
  idle(step, { timeout: 2000 });
}

function init() {
  if (gl !== undefined) return !!gl;
  canvas = document.createElement("canvas");
  canvas.className = "stage";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  gl = canvas.getContext("webgl2", { antialias: false, premultipliedAlpha: false, alpha: true, powerPreference: "high-performance" }) || null;
  if (!gl) return false;
  parallel = gl.getExtension("KHR_parallel_shader_compile");
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.SCISSOR_TEST);
  resize();
  addEventListener("resize", resize);
  addEventListener("pointermove", (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.at = performance.now(); }, { passive: true });
  started = performance.now();
  return true;
}

// The canvas spans the viewport, so cap its pixels: the recipes are soft and grainy, and a 2x Retina canvas
// at 1920 wide would shade 8 M pixels a frame for no visible gain. About 2.2 M pixels, never above 1.25x.
const BUDGET = 2.2e6;
function resize() {
  dpr = Math.max(1, Math.min(devicePixelRatio || 1, 1.25, Math.sqrt(BUDGET / Math.max(1, innerWidth * innerHeight))));
  canvas.width = Math.round(innerWidth * dpr);
  canvas.height = Math.round(innerHeight * dpr);
}

const io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver((es) => {
  for (const e of es) { const t = e.target.__tile; if (t) t.visible = e.isIntersecting; }
}, { rootMargin: "100px" }) : null;

/** When the tile on el last drew real pixels (its program linked), in ticker ms; 0 if never. */
export function drewAt(el) { return el?.__tile?.drewAt ?? 0; }

/** The canvas's pixel ratio (capped; see resize). Textures drawn at this scale sample 1:1. */
export function pixelRatio() { init(); return dpr; }

/** Called once per frame by the page ticker, after smooth scroll has moved the page. */
let drewLast = true, shown = true;
export function render(now = performance.now()) {
  if (!gl) return;
  // Nothing to draw and the canvas is already clear: skip the full-viewport clear (most of the page).
  // Slow tiles (opts.fps) redraw only when due: if every tile on screen is slow, none is due, none moved (scroll),
  // none changed and the pointer is not leaning on one, the whole frame is skipped and the canvas keeps its pixels.
  let any = false, need = false;
  for (const l of layers) if (l.on) { any = true; need = true; }
  for (const t of tiles) {
    const on = !!(t.visible && !t.paused && t.alpha !== 0);
    if (on !== !!t.wasOn) { t.wasOn = on; need = true; }
    if (!on) continue;
    any = true;
    if (need || !t.fps || t.dirty) { need = true; continue; }
    const r = t.el.getBoundingClientRect(), d = t.drawnRect;
    if (!d || r.top !== d.top || r.left !== d.left || r.width !== d.width || r.height !== d.height) { need = true; continue; }
    if (now - t.drawnAt >= 1000 / t.fps || now - (t.start ?? started) < 2200) { need = true; continue; }
    if (pointer.at > t.drawnAt - 900 && pointer.x >= r.left && pointer.x <= r.right && pointer.y >= r.top && pointer.y <= r.bottom) need = true;
  }
  if (!any && !drewLast) return;
  if (any && !need) return;
  drewLast = any;
  // An empty canvas still costs a full-viewport layer to composite; hide it while nothing draws.
  if (any !== shown) { shown = any; canvas.style.visibility = any ? "" : "hidden"; }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.scissor(0, 0, canvas.width, canvas.height);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  const H = canvas.height;
  for (const t of tiles) {
    if (!t.visible || t.paused || t.alpha === 0) { t.after?.(null); continue; }
    const r = t.el.getBoundingClientRect();
    t.drawnRect = r; t.drawnAt = now; t.dirty = false;
    if (r.bottom < 0 || r.top > innerHeight || r.width < 2 || r.height < 2) { t.after?.(null); continue; }
    const clip = t.clip ? t.clip.getBoundingClientRect() : null;
    let x = r.left * dpr, y = H - r.bottom * dpr, w = r.width * dpr, h = r.height * dpr;
    let sx = x, sy = y, sw = w, sh = h;
    // Narrow the scissor to another element's box, and/or to a box the tile computes ({ left, top, right, bottom } in
    // CSS px, viewport), e.g. the part of the tile a shape covers this frame. Null means the whole tile.
    const narrow = (b) => {
      const cx = b.left * dpr, cy = H - b.bottom * dpr, x2 = Math.min(sx + sw, b.right * dpr), y2 = Math.min(sy + sh, H - b.top * dpr);
      sx = Math.max(sx, cx); sy = Math.max(sy, cy); sw = x2 - sx; sh = y2 - sy;
    };
    if (clip) narrow(clip);
    const box = t.box ? t.box(r) : null;
    if (box) narrow(box);
    if (sw <= 0 || sh <= 0) { t.after?.(null); continue; }
    if (t.draw) { drawOwn(t, now, x, y, w, h, sx, sy, sw, sh); continue; }
    let prog;
    try { prog = program(t.name); if (!ready(prog)) { t.after?.(null); continue; } } catch (err) { console.warn(err.message); tiles.delete(t); continue; }
    gl.useProgram(prog.p);
    // Whole device pixels, so a tile that copies its own pixels out (after) knows exactly which ones it drew.
    const ix = Math.max(0, Math.floor(sx)), iy = Math.max(0, Math.floor(sy));
    const iw = Math.min(canvas.width, Math.ceil(sx + sw)) - ix, ih = Math.min(H, Math.ceil(sy + sh)) - iy;
    if (iw <= 0 || ih <= 0) { t.after?.(null); continue; }
    // Optional render scale: a heavy tile draws into a smaller offscreen target that is stretched onto the canvas.
    const scaled = t.scale > 0 && t.scale < 1 ? offscreen(t, Math.max(1, Math.round(w * t.scale)), Math.max(1, Math.round(h * t.scale))) : null;
    if (scaled) { gl.bindFramebuffer(gl.FRAMEBUFFER, scaled.fbo); gl.viewport(0, 0, scaled.w, scaled.h); gl.disable(gl.SCISSOR_TEST); }
    else { gl.viewport(x, y, w, h); gl.scissor(ix, iy, iw, ih); }
    const time = still ? 4 : (now - (t.start ?? started)) / 1000 * (t.speed ?? 1);
    const u = prog.u;
    gl.uniform2f(u.R, scaled ? scaled.w : w, scaled ? scaled.h : h);
    gl.uniform2f(u.OFF, scaled ? 0 : x, scaled ? 0 : y);
    gl.uniform1f(u.T, time);
    gl.uniform1f(u.K, Math.min(1, time / 2));
    gl.uniform1f(u.GREY, t.grey ?? 0);
    gl.uniform1f(u.GCON, t.contrast ?? 1);
    let mx = (pointer.x - r.left) / r.width, my = 1 - (pointer.y - r.top) / r.height;
    // a slow tile eases back to the middle when the pointer leaves (an idle path would keep it redrawing)
    if (pointer.x < 0 || mx < -0.2 || mx > 1.2 || my < -0.2 || my > 1.2) { if (t.fps) { mx = 0.5; my = 0.5; } else { mx = 0.5 + 0.3 * Math.sin(time * 0.4); my = 0.5 + 0.25 * Math.cos(time * 0.33); } }
    t.m = t.m ? [t.m[0] + (mx - t.m[0]) * 0.12, t.m[1] + (my - t.m[1]) * 0.12] : [mx, my];
    gl.uniform2f(u.M, t.m[0], t.m[1]);
    const extra = typeof t.uniforms === "function" ? t.uniforms(time) : t.uniforms;
    if (extra) for (const k in extra) {
      const v = extra[k], loc = k in u ? u[k] : (u[k] = gl.getUniformLocation(prog.p, k)); // once per program
      if (loc == null) continue;
      if (typeof v === "number") gl.uniform1f(loc, v);
      else if (v.length === 2) gl.uniform2fv(loc, v);
      else if (v.length === 3) gl.uniform3fv(loc, v);
      else if (v.length === 4) gl.uniform4fv(loc, v);
      else if (v.length % 4 === 0) gl.uniform4fv(loc, v); // a vec4 array uniform
    }
    if (t.textures) Object.entries(t.textures()).forEach(([k, tex], i) => { // more pictures, by uniform name
      gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(k in u ? u[k] : (u[k] = gl.getUniformLocation(prog.p, k)), 1 + i);
    });
    if (t.texture) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.texture); gl.uniform1i(u.TX, 0); }
    // Optional crossfade: a tile with alpha < 1 blends over whatever was drawn before it this frame.
    const fade = t.alpha != null && t.alpha < 1;
    if (fade) { gl.enable(gl.BLEND); gl.blendColor(0, 0, 0, t.alpha); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    t.drewAt = now;
    if (fade) gl.disable(gl.BLEND);
    if (scaled) {
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(ix, iy, iw, ih);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, null);
      gl.blitFramebuffer(0, 0, scaled.w, scaled.h, x, y, x + w, y + h, gl.COLOR_BUFFER_BIT, gl.LINEAR);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    // The pixels just drawn, as a GL-space rect (bottom-left origin, device px), while the buffer is still current.
    t.after?.({ canvas, x: ix, y: iy, w: iw, h: ih, dpr });
  }
  for (const l of layers) {
    if (!l.on) continue;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.scissor(0, 0, canvas.width, canvas.height);
    try { l.draw(gl, { canvas, dpr, now }); } catch (err) { console.warn(err.message); l.on = false; }
    // Hand the state back the way the tiles expect it.
    gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.BLEND); gl.enable(gl.SCISSOR_TEST); gl.activeTexture(gl.TEXTURE0);
  }
}

/* ---------- layers: a section that draws its own geometry on the shared canvas (the lenses ribbon) */
const layers = new Set();
/**
 * Draw on the shared canvas every frame after the tiles, while handle.on is true: draw(gl, { canvas, dpr, now }).
 * The callback may use offscreen targets (target()) and drawRecipe(); it must leave its own VAO/program choices to
 * itself (the stage resets the shared state afterwards). Returns { on, dispose() }.
 */
export function layer(draw) {
  if (!init()) return { on: false, dispose() {}, gl: null };
  const l = { draw, on: false, gl, dispose() { layers.delete(l); } };
  layers.add(l);
  return l;
}
/** An offscreen RGBA8 render target w x h (reused and resized when t is given). { fbo, tex, w, h } */
export function target(w, h, t = null) {
  if (!init()) return null;
  if (!t) {
    t = { fbo: gl.createFramebuffer(), tex: gl.createTexture(), w: 0, h: 0 };
    gl.bindTexture(gl.TEXTURE_2D, t.tex);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  }
  if (t.w !== w || t.h !== h) {
    gl.bindTexture(gl.TEXTURE_2D, t.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
    gl.clearColor(0.06, 0.06, 0.065, 1); gl.disable(gl.SCISSOR_TEST); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    t.w = w; t.h = h;
  }
  return t;
}
/**
 * Render a recipe into a rect of an offscreen target (device px, bottom-left origin). False until its program links.
 * o: { time, k, m: [x, y], tex, tex2, uniforms }
 */
export function drawRecipe(name, tgt, x, y, w, h, o = {}) {
  if (!init()) return false;
  let prog;
  try { prog = program(name); if (!ready(prog)) return false; } catch (err) { console.warn(err.message); return false; }
  gl.bindFramebuffer(gl.FRAMEBUFFER, tgt.fbo);
  gl.bindVertexArray(null);
  gl.disable(gl.BLEND); gl.enable(gl.SCISSOR_TEST);
  gl.viewport(x, y, w, h); gl.scissor(x, y, w, h);
  gl.useProgram(prog.p);
  const u = prog.u, time = o.time ?? 0;
  gl.uniform2f(u.R, w, h); gl.uniform2f(u.OFF, x, y);
  gl.uniform1f(u.T, time); gl.uniform1f(u.K, o.k ?? Math.min(1, time / 2));
  gl.uniform2f(u.M, o.m ? o.m[0] : 0.5, o.m ? o.m[1] : 0.5);
  gl.uniform1f(u.GREY, 0); gl.uniform1f(u.GCON, 1);
  const extra = o.uniforms;
  if (extra) for (const k in extra) {
    const v = extra[k], loc = k in u ? u[k] : (u[k] = gl.getUniformLocation(prog.p, k));
    if (loc == null) continue;
    if (typeof v === "number") gl.uniform1f(loc, v);
    else if (v.length === 2) gl.uniform2fv(loc, v);
    else if (v.length === 3) gl.uniform3fv(loc, v);
    else if (v.length === 4) gl.uniform4fv(loc, v);
  }
  if (o.tex2) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, o.tex2); gl.uniform1i(u.TX2, 1); }
  gl.activeTexture(gl.TEXTURE0);
  if (o.tex) { gl.bindTexture(gl.TEXTURE_2D, o.tex); gl.uniform1i(u.TX, 0); }
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return true;
}

/* A tile that draws itself (opts.draw) instead of running one recipe over its box: the gradient band bakes palettes
   into textures and draws posed quads. It gets the context with the viewport on its box and the scissor on the visible
   part, and must leave framebuffer null; the stage puts back everything else it relies on afterwards. */
function drawOwn(t, now, x, y, w, h, sx, sy, sw, sh) {
  const ix = Math.max(0, Math.floor(sx)), iy = Math.max(0, Math.floor(sy));
  const iw = Math.min(canvas.width, Math.ceil(sx + sw)) - ix, ih = Math.min(canvas.height, Math.ceil(sy + sh)) - iy;
  if (iw <= 0 || ih <= 0) return;
  gl.viewport(x, y, w, h); gl.scissor(ix, iy, iw, ih);
  try { if (t.draw(gl, { now, x, y, w, h, dpr, scissor: [ix, iy, iw, ih] }) !== false) t.drewAt = now; } catch (err) { console.warn(err.message); tiles.delete(t); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0);
  gl.disable(gl.BLEND); gl.enable(gl.SCISSOR_TEST);
}

/** A recipe's program for a self-drawing tile, once linked (null until then): { p, u }, u caching uniform locations. */
export function recipe(name) {
  if (!init()) return null;
  const e = program(name);
  try { return ready(e) ? e : null; } catch (err) { console.warn(err.message); return null; }
}
/** The GLSL of a recipe, ready to compile: what "Copy GLSL" copies. */
export const glsl = (name) => source(name);
/** Look up (once per program) and cache a uniform location on a recipe entry. */
export function uniform(entry, k) { return k in entry.u ? entry.u[k] : (entry.u[k] = gl.getUniformLocation(entry.p, k)); }

/** The offscreen target of a scaled tile, (re)sized to w x h. */
function offscreen(t, w, h) {
  let o = t.off;
  if (!o) {
    o = t.off = { fbo: gl.createFramebuffer(), tex: gl.createTexture(), w: 0, h: 0 };
    gl.bindTexture(gl.TEXTURE_2D, o.tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  }
  if (o.w !== w || o.h !== h) {
    gl.bindTexture(gl.TEXTURE_2D, o.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, o.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.tex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    o.w = w; o.h = h;
  }
  return o;
}

/**
 * Show a recipe inside an element. Returns a handle: { set(name), dispose(), restart() }.
 * opts: { uniforms, speed, clip: Element (scissor to this element's box too), texture: TexImageSource,
 *         grey: 0..1 desaturate in the shader, contrast: multiplier applied after grey,
 *         scale: 0..1 render resolution for heavy full-screen tiles (no alpha crossfade when scaled),
 *         textures(): { UNIFORM: texture from upload() } for recipes that read more than one picture,
 *         box(rect): a viewport box in CSS px to narrow the scissor to this frame (null for all of it),
 *         fps: redraw at most this often while nothing moves (slow tiles: gradients); scroll, pointer and changes still draw,
 *         after(drawn): called right after the tile draws with { canvas, x, y, w, h, dpr } (GL space, device px), or
 *           with null when it drew nothing; lets a tile copy its pixels onto a canvas that sits above the DOM,
 *         draw(gl, { now, x, y, w, h, dpr, scissor }): the tile draws itself instead of running the recipe (see drawOwn),
 *           and returns false when it was not ready to draw;
 *           with fps it redraws only when due or touched, so call touch() from inside draw to keep animating }
 */
export function tile(el, name, opts = {}) {
  if (!init()) { el.classList.add("no-gl"); return { set() {}, dispose() {}, restart() {}, setTexture() {}, pause() {}, alpha() {}, front() {}, scale() {}, touch() {} }; }
  const t = { el, name, visible: !io, start: performance.now(), ...opts };
  el.__tile = t;
  if (opts.texture) setTexture(opts.texture);
  // Each source uploads once and is shared; switching back to a texture costs a bind, not a GPU copy.
  function setTexture(src) { if (src !== t.src) { t.texture = upload(src, { mipmap: !!opts.mipmap }); t.src = src; } }
  tiles.add(t);
  io?.observe(el);
  return {
    set(n) { t.name = n; t.start = performance.now(); t.dirty = true; },
    restart() { t.start = performance.now(); t.dirty = true; },
    pause(v = true) { t.paused = v; t.dirty = true; },
    /** Render scale 0..1 (1 = full canvas resolution); below 1 the tile draws offscreen and is stretched. */
    scale(v) { t.scale = v; t.dirty = true; },
    /** 0..1; below 1 the tile blends over tiles drawn before it (see front()). */
    alpha(v) { t.alpha = v; t.dirty = true; },
    /** Draw this tile after all others (on top). */
    front() { tiles.delete(t); tiles.add(t); t.dirty = true; },
    /** A slow tile's uniforms changed: draw it on the next frame. */
    touch() { t.dirty = true; },
    setTexture(src) { setTexture(src); t.dirty = true; },
    dispose() { tiles.delete(t); io?.unobserve(el); if (t.off) { gl.deleteFramebuffer(t.off.fbo); gl.deleteTexture(t.off.tex); t.off = null; } },
    get name() { return t.name; },
  };
}

const texCache = new WeakMap();
/** Upload a canvas or image as a texture once (cached per source). Call ahead in idle time to keep scrolling smooth. */
export function upload(src, { mipmap = false, premultiply = false } = {}) {
  if (!init()) return null;
  let tex = texCache.get(src);
  if (tex) return tex;
  tex = gl.createTexture();
  tex.mipmap = mipmap; tex.premultiply = premultiply;
  texCache.set(src, tex);
  refresh(src);
  return tex;
}
/** Give an uploaded picture's memory back. */
export function release(src) { const tex = gl && src && texCache.get(src); if (tex) { gl.deleteTexture(tex); texCache.delete(src); } }
/** Re-upload a source already uploaded (its canvas was redrawn, e.g. once a font arrived). */
export function refresh(src) {
  const tex = gl && texCache.get(src);
  if (!tex) return;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, tex.mipmap ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!tex.premultiply);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  if (tex.mipmap) gl.generateMipmap(gl.TEXTURE_2D);
}

/** Draw text (or anything) to a canvas for use as TX. */
export function textCanvas(text, { w = 1024, h = 512, font = "900 300px Anybody", fill = "#fff", bg = "#000" } = {}) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d");
  x.fillStyle = bg; x.fillRect(0, 0, w, h);
  x.fillStyle = fill; x.font = font; x.textAlign = "center"; x.textBaseline = "middle";
  x.fillText(text, w / 2, h / 2);
  return c;
}
