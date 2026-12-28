// Small WebGL2 helpers for the universe's passes. Programs come from the page's shared stage (compiled off the main
// thread, linked before use), targets are half-float where the GPU can draw to them.
import { recipe, uniform } from "../stage.js";

/** What the GPU can render to in linear light: half float, or 8 bit as a last resort. */
export function formats(gl) {
  const hf = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");
  gl.getExtension("OES_texture_float_linear");
  return hf ? { internal: gl.RGBA16F, format: gl.RGBA, type: gl.HALF_FLOAT, hdr: true } : { internal: gl.RGBA8, format: gl.RGBA, type: gl.UNSIGNED_BYTE, hdr: false };
}

/** A render target, made or resized. { fbo, tex, w, h } */
export function target(gl, fmt, w, h, t = null, { wrapX = gl.CLAMP_TO_EDGE, wrapY = gl.CLAMP_TO_EDGE, min = gl.LINEAR } = {}) {
  if (!t) {
    t = { fbo: gl.createFramebuffer(), tex: gl.createTexture(), w: 0, h: 0 };
    gl.bindTexture(gl.TEXTURE_2D, t.tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrapX);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrapY);
  }
  if (t.w !== w || t.h !== h) {
    gl.bindTexture(gl.TEXTURE_2D, t.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, fmt.internal, w, h, 0, fmt.format, fmt.type, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
    t.w = w; t.h = h;
  }
  return t;
}
export function freeTarget(gl, t) { if (t) { gl.deleteFramebuffer(t.fbo); gl.deleteTexture(t.tex); } }

/** Set uniforms by the shape of their value: number, 2/3/4 floats, or a longer run of vec4s. Textures: { tex }. */
export function setUniforms(gl, entry, values, firstUnit = 0) {
  let unit = firstUnit;
  for (const k in values) {
    const loc = uniform(entry, k), v = values[k];
    if (loc == null || v == null) continue;
    if (typeof v === "number") gl.uniform1f(loc, v);
    else if (v.tex) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(v.target ?? gl.TEXTURE_2D, v.tex); gl.uniform1i(loc, unit++); }
    else if (v.length === 2) gl.uniform2fv(loc, v);
    else if (v.length === 3) gl.uniform3fv(loc, v);
    else gl.uniform4fv(loc, v);
  }
}

/** Run a full-screen recipe into a target (or a rect of the page canvas). False until its program has linked. */
export function pass(gl, name, to, values) {
  const e = recipe(name);
  if (!e) return false;
  gl.bindVertexArray(null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, to.fbo ?? null);
  gl.viewport(to.x ?? 0, to.y ?? 0, to.w, to.h);
  if (to.scissor) { gl.enable(gl.SCISSOR_TEST); gl.scissor(...to.scissor); } else gl.disable(gl.SCISSOR_TEST);
  gl.useProgram(e.p);
  setUniforms(gl, e, { R: [to.w, to.h], OFF: [to.x ?? 0, to.y ?? 0], GREY: 0, GCON: 1, ...values });
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  return true;
}

/** Tileable noise, four kinds: r clouds, g finer clouds, b ridges, a grain. { size, data } on the CPU, once per page. */
let sheet = null;
export function noise(S = 256) {
  if (sheet) return sheet;
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const layer = (cells) => {
    const g = new Float32Array(cells * cells); for (let i = 0; i < g.length; i++) g[i] = rnd();
    const wrap = (i) => ((i % cells) + cells) % cells, fade = (u) => u * u * u * (u * (u * 6 - 15) + 10);
    return (x, y) => {
      const fx = x * cells, fy = y * cells, ix = Math.floor(fx), iy = Math.floor(fy), u = fade(fx - ix), v = fade(fy - iy), at = (a, b) => g[wrap(iy + b) * cells + wrap(ix + a)];
      return (at(0, 0) * (1 - u) + at(1, 0) * u) * (1 - v) + (at(0, 1) * (1 - u) + at(1, 1) * u) * v;
    };
  };
  const octaves = (from, n, gain, ridged) => {
    const L = Array.from({ length: n }, (_, i) => layer(Math.min(S, from << i)));
    return (x, y) => { let s = 0, a = 1; for (const f of L) { const v = f(x, y); s += a * (ridged ? 1 - Math.abs(v * 2 - 1) : v); a *= gain; } return s; };
  };
  const kinds = [octaves(5, 5, 0.55), octaves(11, 4, 0.6), octaves(7, 5, 0.6, true), octaves(64, 2, 0.8)], data = new Uint8Array(S * S * 4);
  kinds.forEach((f, k) => {
    const ch = new Float32Array(S * S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) ch[y * S + x] = f(x / S, y / S);
    // Stretched to use the whole 0..1 range, so a threshold in a shader means the same thing for every kind.
    const sorted = Float32Array.from(ch).sort(), lo = sorted[(ch.length * 0.004) | 0], hi = sorted[(ch.length * 0.996) | 0];
    for (let i = 0; i < ch.length; i++) data[i * 4 + k] = Math.max(0, Math.min(255, ((ch[i] - lo) / (hi - lo)) * 255));
  });
  return (sheet = { size: S, data });
}
/** The noise read on the CPU the way cosmos-map.frag reads it (nx there): channel k at (x, y) in tiles. */
export function noiseAt(x, y, k) {
  const { size: S, data } = noise(), fx = x * S, fy = y * S, ix = Math.floor(fx), iy = Math.floor(fy), e = (f) => f * f * (3 - 2 * f), u = e(fx - ix), v = e(fy - iy), w = (i) => ((i % S) + S) % S;
  const at = (a, b) => data[(w(iy + b) * S + w(ix + a)) * 4 + k] / 255;
  return (at(0, 0) * (1 - u) + at(1, 0) * u) * (1 - v) + (at(0, 1) * (1 - u) + at(1, 1) * u) * v;
}

/** A texture from pixels ({ size | width, height, data }) or a canvas, with mipmaps. premultiply: for art with soft edges. */
export function texture(gl, src, { wrap = gl.CLAMP_TO_EDGE, mips = true, premultiply = false } = {}) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply);
  if (src.data) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, src.size ?? src.width, src.size ?? src.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, src.data);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  if (mips) gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
  return { tex };
}

/** A program with its own vertex shader. ready() is true once it has linked (compiled off the main thread if possible). */
export function program(gl, vert, frag, attribs) {
  const p = gl.createProgram(), parallel = gl.getExtension("KHR_parallel_shader_compile");
  for (const [type, src] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
  attribs.forEach((n, i) => gl.bindAttribLocation(p, i, n));
  gl.linkProgram(p);
  let ok = false;
  return { p, u: {}, ready() {
    if (ok) return true;
    if (parallel?.COMPLETION_STATUS_KHR && !gl.getProgramParameter(p, parallel.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("cosmos: " + gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s)).join(" ") + gl.getProgramInfoLog(p));
    return (ok = true);
  } };
}
