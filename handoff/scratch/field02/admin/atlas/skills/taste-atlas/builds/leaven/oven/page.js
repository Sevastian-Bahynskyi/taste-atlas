// The page bake.mjs opens: draws one picture in tiles, so a software renderer never holds one long frame.
import { VERT, FRAG } from "./dough.glsl.js";
const cv = document.createElement("canvas"), gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true, antialias: false });
const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
const pr = gl.createProgram(); gl.attachShader(pr, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
const at = (n) => gl.getUniformLocation(pr, n);
gl.getExtension("OES_texture_float_linear"); gl.getExtension("EXT_color_buffer_float");
const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 1, 1, 0, gl.RGBA, gl.FLOAT, new Float32Array([9, 0, 9, 0]));
for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);

/** How far the nearest strand is, for every point of the table. groups: [lines below, lines on top], each { p: points, r: thickness }. */
export function strands(groups, box, n = 384) {
  const data = new Float32Array(n * n * 4).fill(9);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n - 0.5) * box[0], z = ((j + 0.5) / n - 0.5) * box[1];
    groups.forEach((lines, g) => { let best = 9; for (const { p, r = 1 } of lines) for (let k = 1; k < p.length; k++) { const [ax, az] = p[k - 1], bx = p[k][0] - ax, bz = p[k][1] - az, t = Math.min(1, Math.max(0, ((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz || 1e-9))); best = Math.min(best, Math.hypot(x - ax - bx * t, z - az - bz * t) / r + (1 - r) * 0.09); } data[(j * n + i) * 4 + g] = best; });
  }
  gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, n, n, 0, gl.RGBA, gl.FLOAT, data);
}
const BASE = { uShape: 1, uCam: [0.6, 0, 9, 3.4], uAim: [0, 0.3, 0], uCrust: 0, uCut: 0, uOpen: 0, uRings: 0, uShaggy: 0, uAir: 0, uWet: 0, uSlack: 0, uDust: 0, uSeed: 1, uBody: [1.1, 0.8, 1], uBox: [2, 2], uT: 0.2 };
export async function draw(w, h, set, tile = 160) {
  const { cuts = [], ...rest } = set, v = { ...BASE, ...rest }; cv.width = w; cv.height = h;
  for (const [k, x] of Object.entries(v)) { const u = at(k); if (k === "uShape") gl.uniform1i(u, x); else if (typeof x === "number") gl.uniform1f(u, x); else gl[`uniform${x.length}f`](u, ...x); }
  gl.uniform1i(at("uCutN"), cuts.length); if (cuts.length) gl.uniform4fv(at("uCuts"), new Float32Array(cuts.flat()));
  gl.uniform2f(at("uSize"), w, h); gl.enable(gl.SCISSOR_TEST); gl.viewport(0, 0, w, h); gl.uniform2f(at("uTile"), 0, 0);
  for (let y = 0; y < h; y += tile) for (let x = 0; x < w; x += tile) { gl.scissor(x, y, tile, tile); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish(); await new Promise((r) => setTimeout(r)); }
  return cv.toDataURL("image/png");
}
/** Drawn larger than needed and scaled down, once for every width asked for. Returns [width, webp as data URL]. */
export async function picture(w, h, set, widths, { over = 1.4, quality = 0.8 } = {}) {
  await draw(Math.round(w * over), Math.round(h * over), set);
  let from = cv; const out = [];
  for (const width of widths) {
    while (from.width > width * 2) from = shrink(from, from.width / 2, from.height / 2);
    from = shrink(from, width, (width * h) / w); out.push([width, from.toDataURL("image/webp", quality)]);
  }
  return out;
}
function shrink(img, w, h) { const c = Object.assign(document.createElement("canvas"), { width: Math.round(w), height: Math.round(h) }), x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(img, 0, 0, c.width, c.height); return c; }
