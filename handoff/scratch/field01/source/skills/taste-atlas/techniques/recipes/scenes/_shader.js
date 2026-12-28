// _shader.js: a full-screen fragment shader driven by drive(): what plaster-relief and lido stand on. WebGL2, no libraries.
// (../fx-runner.js plays a looping effect; this one is for scenes with a story: seek, scroll, poster frame, redraw at rest.)
import { drive } from "../drive.js";
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
export const rgb = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2); // to linear light

/** shaderStage(el, opts, { frag, label, picture?(w, h) → canvas for sampler H, set(u, w, h) once per size, render(u, p, t, dt) }) */
export function shaderStage(el, opts, it) {
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  const canvas = document.createElement("canvas"); canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block"; canvas.setAttribute("role", "img"); canvas.setAttribute("aria-label", it.label); el.append(canvas);
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, preserveDrawingBuffer: !!opts.capture }), idle = () => {};
  if (!gl) { canvas.remove(); el.dataset.scene = "poster"; return { ok: false, seek: idle, play: idle, pause: idle, frame: idle, redraw: idle, destroy: idle }; }
  const part = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }, prog = gl.createProgram();
  gl.attachShader(prog, part(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){ gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }")); gl.attachShader(prog, part(gl.FRAGMENT_SHADER, "#version 300 es\nprecision highp float;\n" + it.frag)); gl.linkProgram(prog); gl.useProgram(prog);
  const at = {}, u = (name, v) => { const l = (at[name] ??= gl.getUniformLocation(prog, name)); Array.isArray(v) ? gl[`uniform${v.length > 4 ? 4 : v.length}fv`](l, v) : gl.uniform1f(l, v); };
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const fit = () => {
    const k = Math.min(devicePixelRatio || 1, opts.maxDpr ?? 1.5), w = Math.max(2, Math.round(el.clientWidth * k)), h = Math.max(2, Math.round(el.clientHeight * k)); canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); u("R", [w, h]);
    if (it.picture) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, it.picture(w, h)); gl.generateMipmap(gl.TEXTURE_2D); } it.set?.(u, w, h);
  };
  fit(); let gone = false; const d = drive(el, { by: "none", ...opts, render(p, t, dt) { it.render(u, p, t, dt); gl.drawArrays(gl.TRIANGLES, 0, 3); } }), refit = () => { if (!gone) { fit(); d.redraw(); } }, ro = new ResizeObserver(refit); ro.observe(el);
  if (it.font) document.fonts?.load(it.font).then(refit).catch(idle); // type in a texture has to wait for its font, then be drawn again
  return { ok: true, ...d, get progress() { return d.progress; }, canvas, destroy() { gone = true; d.destroy(); ro.disconnect(); it.dispose?.(); gl.getExtension("WEBGL_lose_context")?.loseContext(); canvas.remove(); } };
}
