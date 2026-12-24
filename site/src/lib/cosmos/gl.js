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

/** Tileable noise, four kinds in one texture: r clouds, g clouds (finer), b ridges, a grain. Drawn once on the CPU. */
export function noiseTexture(gl, S = 256) {
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const layer = (cells) => { const g = new Float32Array(cells * cells); for (let i = 0; i < g.length; i++) g[i] = rnd(); return (x, y) => {
    const fx = x * cells, fy = y * cells, ix = Math.floor(fx), iy = Math.floor(fy); let u = fx - ix, v = fy - iy;
    u = u * u * u * (u * (u * 6 - 15) + 10); v = v * v * v * (v * (v * 6 - 15) + 10);
    const at = (a, b) => g[((b % cells) + cells) % cells * cells + ((a % cells) + cells) % cells];
    return (at(ix, iy) * (1 - u) + at(ix + 1, iy) * u) * (1 - v) + (at(ix, iy + 1) * (1 - u) + at(ix + 1, iy + 1) * u) * v;
  }; };
  const octaves = (from, n, gain) => { const L = Array.from({ length: n }, (_, i) => layer(Math.min(S, from << i))); return (x, y, ridge) => {
    let s = 0, a = 1, w = 0; for (const f of L) { let v = f(x, y); if (ridge) v = 1 - Math.abs(v * 2 - 1); s += v * a; w += a; a *= gain; } return s / w; }; };
  const A = octaves(5, 5, 0.55), B = octaves(11, 4, 0.6), C = octaves(7, 5, 0.6), D = octaves(64, 2, 0.8);
  const f = [new Float32Array(S * S), new Float32Array(S * S), new Float32Array(S * S), new Float32Array(S * S)];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = y * S + x, u = x / S, v = y / S; f[0][i] = A(u, v); f[1][i] = B(u, v); f[2][i] = C(u, v, true); f[3][i] = D(u, v); }
  // Each kind stretched to use the whole 0..1 range, so thresholds in the shaders mean the same thing everywhere.
  const out = new Uint8Array(S * S * 4);
  f.forEach((ch, k) => { const s = Float32Array.from(ch).sort(), lo = s[(s.length * 0.004) | 0], hi = s[(s.length * 0.996) | 0]; for (let i = 0; i < ch.length; i++) out[i * 4 + k] = Math.max(0, Math.min(255, ((ch[i] - lo) / (hi - lo)) * 255)); });
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, out);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  return { tex };
}
