// fx-runner.js: mount a full-screen fragment shader on any element. No dependencies, WebGL2.
//
//   import { mountShader, textMask } from "./fx-runner.js";
//   const common = await (await fetch("shaders/_common.glsl")).text();
//   const body = await (await fetch("shaders/caustics.frag")).text();
//   const fx = mountShader(document.querySelector(".hero"), common + body, { pointer: true });
//   // later: fx.dispose();
//
// The element needs a size and `position: relative`; the canvas fills it behind its children.
// It renders only while the element is on screen, stops under prefers-reduced-motion
// (one still frame), caps the pixel ratio, and frees its WebGL context on dispose.
//
// Transitions (shaders/tr-*.frag) take two images and a progress you can scrub:
//   const fx = mountTransition(el, common + body, { from: imgA, to: imgB });   // or demoImages()
//   fx.seek(0.4); fx.play();   // the pointer scrubs it too

const VERT = "#version 300 es\nin vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }";

/**
 * @param {HTMLElement} el
 * @param {string} fragment  `_common.glsl` + a recipe body.
 * @param {{
 *   uniforms?: Record<string, number | number[]> | ((t: number) => Record<string, number | number[]>),
 *   texture?: TexImageSource,   // bound to TX
 *   texture2?: TexImageSource,  // bound to TX2 (the incoming image of a transition)
 *   progress?: (t: number) => number,  // drives K instead of the 2 s ramp
 *   swap?: (t: number) => boolean,     // true: TX and TX2 trade places (lets a transition loop forward)
 *   pointer?: boolean,          // feed M from the pointer; drifts on its own when idle
 *   maxDpr?: number,            // default 1.5
 *   stillAt?: number,           // time shown under reduced motion, default 4
 * }} [opts]
 */
export function mountShader(el, fragment, opts = {}) {
  const canvas = document.createElement("canvas");
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", display: "block", zIndex: "0" });
  canvas.setAttribute("aria-hidden", "true");
  el.prepend(canvas);
  const gl = canvas.getContext("webgl2", { antialias: false, premultipliedAlpha: false });
  if (!gl) { canvas.remove(); return { dispose() {}, ok: false }; }

  const compile = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader error");
    return s;
  };
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const U = (name) => gl.getUniformLocation(program, name);

  [opts.texture, opts.texture2].forEach((img, unit) => {
    if (!img) return;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  });

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const start = performance.now();
  let mouse = [0.6, 0.55], target = [0.6, 0.55], pointerAt = 0, raf = 0, visible = true;
  const onMove = (e) => {
    const b = el.getBoundingClientRect();
    target = [(e.clientX - b.left) / b.width, 1 - (e.clientY - b.top) / b.height];
    pointerAt = performance.now();
  };
  if (opts.pointer) el.addEventListener("pointermove", onMove);

  const frame = (now) => {
    const dpr = Math.min(devicePixelRatio || 1, opts.maxDpr ?? 1.5);
    const w = Math.round(el.clientWidth * dpr), h = Math.round(el.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    const t = still ? (opts.stillAt ?? 4) : Math.max(0, (now - start) / 1000);
    if (opts.pointer && now - pointerAt > 2500) target = [0.5 + 0.28 * Math.cos(t * 0.5), 0.5 + 0.22 * Math.sin(t * 0.65)];
    mouse = mouse.map((m, i) => m + (target[i] - m) * 0.12);
    gl.uniform2f(U("R"), w, h);
    gl.uniform1f(U("T"), t);
    gl.uniform2f(U("M"), mouse[0], mouse[1]);
    gl.uniform1f(U("K"), opts.progress ? opts.progress(t) : still ? 1 : Math.min(1, t / 2));
    const sw = opts.swap?.(t) ? 1 : 0;
    gl.uniform1i(U("TX"), sw); gl.uniform1i(U("TX2"), 1 - sw);
    const extra = typeof opts.uniforms === "function" ? opts.uniforms(t) : opts.uniforms ?? {};
    for (const [k, v] of Object.entries(extra)) {
      if (!Array.isArray(v)) gl.uniform1f(U(k), v);
      else if (v.length === 2) gl.uniform2f(U(k), v[0], v[1]);
      else gl.uniform3f(U(k), v[0], v[1], v[2]);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    raf = 0;
    if (!still && visible) raf = requestAnimationFrame(frame);
  };

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    cancelAnimationFrame(raf); raf = 0;
    if (visible) raf = requestAnimationFrame(frame);
  });
  io.observe(el);
  raf = requestAnimationFrame(frame);

  return {
    ok: true,
    /** Draw one more frame now (for a scrub under reduced motion). */
    redraw() { if (!raf) raf = requestAnimationFrame(frame); },
    dispose() {
      io.disconnect(); cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    },
  };
}

/**
 * Play a transition recipe (shaders/tr-*.frag): from -> to, hold, then on to the next image, always forward.
 * The pointer's x scrubs the progress while it is over the element; seek(p) pins it, play() lets it run again.
 * Under reduced motion it shows the midpoint and still follows a scrub.
 * @param {HTMLElement} el
 * @param {string} fragment  `_common.glsl` + a tr-*.frag body.
 * @param {{ from: TexImageSource, to: TexImageSource, duration?: number, hold?: number, maxDpr?: number }} opts
 */
export function mountTransition(el, fragment, { from, to, duration = 1.6, hold = 1.1, ...rest }) {
  let pinned = null, scrub = null;
  const ease = (x) => x * x * (3 - 2 * x), span = duration + hold;
  const auto = (t) => ease(Math.min(1, Math.max(0, (t % span) - hold) / duration));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fx = mountShader(el, fragment, {
    ...rest, texture: from, texture2: to,
    progress: (t) => scrub ?? pinned ?? (reduced ? 0.5 : auto(t)),
    swap: (t) => scrub === null && pinned === null && !reduced && Math.floor(t / span) % 2 === 1,
  });
  const onMove = (e) => { const b = el.getBoundingClientRect(); scrub = Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)); fx.redraw?.(); };
  const onLeave = () => { scrub = null; fx.redraw?.(); };
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerleave", onLeave);
  return {
    ok: fx.ok,
    seek(p) { pinned = p; fx.redraw?.(); },
    play() { pinned = null; fx.redraw?.(); },
    dispose() { el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", onLeave); fx.dispose(); },
  };
}

/**
 * Two painted demo images for transitions (1024 x 640): a dusk scene and a pale paper card, both with edges,
 * type and a soft light so warps, folds and dissolves read. Replace with real images in a product.
 */
export function demoImages(W = 1024, H = 640) {
  const mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return [c, c.getContext("2d")]; };
  const [a, x] = mk();
  x.fillStyle = "#16131d"; x.fillRect(0, 0, W, H);
  let g = x.createRadialGradient(W * 0.72, H * 0.78, 0, W * 0.72, H * 0.78, W * 0.75);
  [["#fff3d6", 0], ["#f6a35b", 0.12], ["#c4473c", 0.32], ["#3d1f3a", 0.62], ["rgba(22,19,29,0)", 1]].forEach(([c, o]) => g.addColorStop(o, c));
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = "#fff6e3"; x.beginPath(); x.arc(W * 0.72, H * 0.6, H * 0.09, 0, Math.PI * 2); x.fill();
  [["#2a1830", 0.66, 0.05], ["#1d1224", 0.76, 0.08], ["#120c17", 0.88, 0.04]].forEach(([c, y, amp], i) => {
    x.fillStyle = c; x.beginPath(); x.moveTo(0, H);
    for (let px = 0; px <= W; px += 8) x.lineTo(px, H * (y + amp * Math.sin(px / W * (5 + i * 2) + i * 1.7)));
    x.lineTo(W, H); x.fill();
  });
  x.fillStyle = "#f4ede2"; x.font = "600 76px Georgia, 'Times New Roman', serif"; x.fillText("Evening", 64, 128);
  x.font = "500 26px system-ui, sans-serif"; x.fillStyle = "rgba(244,237,226,0.7)"; x.fillText("18:42 · golden hour", 68, 172);
  const [b, y] = mk();
  y.fillStyle = "#f2ede4"; y.fillRect(0, 0, W, H);
  y.strokeStyle = "rgba(30,40,35,0.09)"; y.lineWidth = 2;
  for (let i = 0; i <= W; i += 64) { y.beginPath(); y.moveTo(i, 0); y.lineTo(i, H); y.stroke(); }
  for (let j = 0; j <= H; j += 64) { y.beginPath(); y.moveTo(0, j); y.lineTo(W, j); y.stroke(); }
  y.fillStyle = "#e8664a"; y.beginPath(); y.arc(W * 0.7, H * 0.42, H * 0.25, 0, Math.PI * 2); y.fill();
  y.fillStyle = "#1f3b33"; y.fillRect(W * 0.08, H * 0.56, W * 0.42, H * 0.3);
  y.fillStyle = "#f2c14e"; y.fillRect(W * 0.08, H * 0.56, W * 0.12, H * 0.3);
  y.fillStyle = "#1c2420"; y.font = "700 92px system-ui, sans-serif"; y.fillText("Morning", 64, 150);
  y.font = "500 26px system-ui, sans-serif"; y.fillStyle = "rgba(28,36,32,0.65)"; y.fillText("07:15 · first light", 68, 196);
  return [a, b];
}

/** Hex colour to the [r, g, b] 0..1 a vec3 uniform wants. */
export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/**
 * A text texture for thermal-number.frag and heat-number.frag:
 * red = sharp letters, green = a soft halo. Wait for the font first.
 */
export async function textMask(text, { font = 'italic 800 300px "Barlow Condensed", sans-serif', blur = 60, sharp = 0, size = [1024, 1024], y = 0.55 } = {}) {
  await document.fonts.load(font).catch(() => {});
  const [W, H] = size, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d");
  x.fillStyle = "#000"; x.fillRect(0, 0, W, H);
  x.font = font; x.textAlign = "center";
  x.filter = `blur(${blur}px)`; x.fillStyle = "rgb(0,255,0)"; x.fillText(text, W / 2, H * y);
  x.globalCompositeOperation = "lighter";
  x.filter = sharp ? `blur(${sharp}px)` : "none"; x.fillStyle = "rgb(255,0,0)"; x.fillText(text, W / 2, H * y);
  return c;
}

/** Aura palettes: base, halo, band, inside, corner; shape 0 = horizon arc, 1 = ring. Pass as uniforms. */
export const AURA_MOODS = {
  calm: { colors: ["#3B2FB8", "#7B3FD6", "#FF7A6B", "#0B1450", "#16C79A"], shape: 0 },
  warning: { colors: ["#2A2BD8", "#D81E86", "#FF3A3A", "#2B157F", "#7428D2"], shape: 1 },
  warm: { colors: ["#C81E6E", "#F2672E", "#FFB23D", "#3E0E5C", "#E0367A"], shape: 1 },
  blush: { colors: ["#7A2E8E", "#E0569A", "#FFC0D6", "#3A0F45", "#FF9E6E"], shape: 1 },
  dusk: { colors: ["#2E2A78", "#6A4FD0", "#FF9CBF", "#141244", "#3FA7D6"], shape: 0 },
  morning: { colors: ["#FF9CBF", "#FFB37A", "#FFF1C9", "#E2A9ED", "#FF7AA8"], shape: 0 },
  titanium: { colors: ["#25272D", "#3E414A", "#A9AEB9", "#141518", "#4A4E58"], shape: 0 },
};
export const auraUniforms = ({ colors, shape }) => ({ SHAPE: shape, ...Object.fromEntries(colors.map((c, i) => ["C" + i, rgb(c)])) });
