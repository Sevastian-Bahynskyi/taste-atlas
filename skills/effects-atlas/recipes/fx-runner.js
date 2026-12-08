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

const VERT = "#version 300 es\nin vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }";

/**
 * @param {HTMLElement} el
 * @param {string} fragment  `_common.glsl` + a recipe body.
 * @param {{
 *   uniforms?: Record<string, number | number[]> | ((t: number) => Record<string, number | number[]>),
 *   texture?: TexImageSource,   // bound to TX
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

  if (opts.texture) {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, opts.texture);
  }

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
    gl.uniform1f(U("K"), still ? 1 : Math.min(1, t / 2));
    const extra = typeof opts.uniforms === "function" ? opts.uniforms(t) : opts.uniforms ?? {};
    for (const [k, v] of Object.entries(extra)) {
      if (!Array.isArray(v)) gl.uniform1f(U(k), v);
      else if (v.length === 2) gl.uniform2f(U(k), v[0], v[1]);
      else gl.uniform3f(U(k), v[0], v[1], v[2]);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!still && visible) raf = requestAnimationFrame(frame);
  };

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    cancelAnimationFrame(raf);
    if (visible) raf = requestAnimationFrame(frame);
  });
  io.observe(el);
  raf = requestAnimationFrame(frame);

  return {
    ok: true,
    dispose() {
      io.disconnect(); cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    },
  };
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
