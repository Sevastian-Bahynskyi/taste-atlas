// Draws the cards of the skill's gallery recipe forms.js on the page's shared canvas: one picture sheet, one draw call. Between two forms every
// card flies its own way from the place it had to the place it gets. One card can be taken in the hand.
import { tile, upload, release } from "./stage.js";
import { CARDS, PICS, PIVOT, W, place } from "../../../skills/taste-atlas/techniques/recipes/galleries/forms.js";

const COLS = 6, ROWS = 4, FL = 14, SEG = 10, FOV = 0.6; // FOV: the angle you see from top to bottom, in radians
const T = Math.tan(FOV / 2), TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const near = (a, b) => b + Math.round((a - b) / TAU) * TAU; // the turn that is the shortest way round

const VS = `#version 300 es
layout(location=0) in vec2 aAt; layout(location=1) in vec3 aPos; layout(location=2) in vec3 aRot; layout(location=3) in vec4 aCard; layout(location=4) in vec4 aLook;
uniform vec4 uView; uniform vec4 uRoom; // view: distance, wide, tan, up; room: tilt, yaw, pivot z
out vec2 vAt; out vec4 vLook; out float vSize; out float vDeep; out float vFace;
vec3 rx(vec3 p, float a) { float s = sin(a), c = cos(a); return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z); }
vec3 ry(vec3 p, float a) { float s = sin(a), c = cos(a); return vec3(c * p.x + s * p.z, p.y, c * p.z - s * p.x); }
vec3 rz(vec3 p, float a) { float s = sin(a), c = cos(a); return vec3(c * p.x - s * p.y, s * p.x + c * p.y, p.z); }
vec3 stand(vec3 p) { return ry(rx(rz(p, aRot.z), aRot.y), aRot.x); }
void main() {
  vec2 q = aAt * vec2(aCard.x, aCard.y); vec3 p = vec3(q, 0.0); vec3 n = vec3(0.0, 0.0, 1.0);
  if (abs(aCard.z) > 1e-3) { float a = q.x * aCard.z; p.x = sin(a) / aCard.z; p.z -= (1.0 - cos(a)) / aCard.z; n.x = sin(a); }
  if (abs(aCard.w) > 1e-3) { float a = q.y * aCard.w; p.y = sin(a) / aCard.w; p.z -= (1.0 - cos(a)) / aCard.w; n.y = sin(a); }
  float free = 1.0 - aLook.z; // the card in the hand leaves the room
  p = stand(p) + aPos; n = stand(normalize(n));
  vec3 piv = vec3(0.0, 0.0, uRoom.z);
  p = rx(ry(p - piv, uRoom.y * free), uRoom.x * free) + piv; n = rx(ry(n, uRoom.y * free), uRoom.x * free);
  p.y += uView.w * free; p.z -= uView.x;
  vFace = dot(n, normalize(-p)); vDeep = -p.z - uView.x; vAt = aAt; vLook = aLook; vSize = aCard.y;
  gl_Position = vec4(p.x / uView.y / uView.z, p.y / uView.z, -p.z * 0.5, -p.z);
}`;
const FS = `#version 300 es
precision highp float;
uniform sampler2D uSheet; uniform sampler2D uOne; uniform vec3 uGround; uniform float uFog; uniform float uSharp;
in vec2 vAt; in vec4 vLook; in float vSize; in float vDeep; in float vFace; out vec4 o; // look: picture, alpha, in the hand, dim
void main() {
  vec2 h = vec2(${W / 2}, 0.5), q = abs(vAt * vec2(${W}, 1.0)) - h + 0.035;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.035, aa = max(fwidth(d), 1e-4);
  float a = clamp(0.5 - d / aa, 0.0, 1.0) * vLook.y; if (a < 0.004) discard;
  vec2 uv = vec2(vFace < 0.0 ? 0.5 - vAt.x : vAt.x + 0.5, 0.5 - vAt.y); // from behind you see it the right way round
  float i = floor(vLook.x + 0.5); vec2 cell = vec2(mod(i, ${COLS}.0), floor(i / ${COLS}.0));
  vec2 st = (cell + clamp(uv, 0.012, 0.988)) / vec2(${COLS}.0, ${ROWS}.0);
  vec3 c = textureGrad(uSheet, st, dFdx(uv) / vec2(${COLS}.0, ${ROWS}.0) * 0.8, dFdy(uv) / vec2(${COLS}.0, ${ROWS}.0) * 0.8).rgb;
  if (abs(vLook.x - i) > 0.1 && uSharp > 0.0) c = mix(c, texture(uOne, uv).rgb, uSharp);
  float f = abs(vFace); c *= vFace < 0.0 ? 0.34 + 0.3 * f : mix(0.72, 1.0, smoothstep(0.0, 0.75, f));
  c = mix(uGround, c, exp(-max(0.0, vDeep) * uFog * (1.0 - vLook.z)) * (1.0 - vLook.w));
  o = vec4(c * a, a);
}`;

/**
 * createShow(el, { sheet, reduced }): sheet is the loaded picture sheet (6 x 4 pieces).
 * to(way, ground) flies to another gallery; drive(ds, dp) turns it; pick(x, y) says which card is there (css px in el);
 * hold(k, image) takes a card in the hand, hold(-1) puts it back.
 */
export function createShow(el, { sheet, reduced = false }) {
  const cards = Array.from({ length: CARDS }, (_, k) => ({ k, was: {}, now: {}, hold: 0, hover: 0, wait: ((k * 37) % CARDS) / CARDS, depth: 0 }));
  const data = new Float32Array(CARDS * FL), order = [...cards];
  const cam = { d: 5, tilt: 0, yaw: 0, up: 0, piv: 0, fog: 0, ground: [0, 0, 0] };
  let gl = null, prog, vao, buf, u, tex, one = null, sharp = 0;
  let way = null, from = null, fly = 1, held = -1, hover = -1, drawn = false, wide = 1.6, H = 800;
  const at = { s: 0, p: 0, ps: 0, pp: 0 }; // where the gallery is turned to, and where the last one was left

  const seen = (w) => (wide >= 1 ? w.view[0] : Math.max(w.view[0], w.view[1] / wide)) / (2 * T);
  const room = (w, g) => ({ d: seen(w), tilt: w.tilt, yaw: w.yaw * (wide < 1 ? 0.7 : 1), up: w.up * (wide < 1 ? 0.35 : 1), piv: PIVOT[w.form], fog: w.fog, ground: g });

  function start(g) {
    gl = g; const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error("show: " + gl.getShaderInfoLog(s)); return s; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    u = Object.fromEntries(["uView", "uRoom", "uGround", "uFog", "uSheet", "uOne", "uSharp"].map((n) => [n, gl.getUniformLocation(prog, n)]));
    vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const strip = []; for (let y = 0; y < SEG; y++) { for (let x = 0; x <= SEG; x++) strip.push(x / SEG - 0.5, y / SEG - 0.5, x / SEG - 0.5, (y + 1) / SEG - 0.5); strip.push(0.5, (y + 1) / SEG - 0.5, -0.5, (y + 1) / SEG - 0.5); }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(strip), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    [[1, 3, 0], [2, 3, 3], [3, 4, 6], [4, 4, 10]].forEach(([loc, n, off]) => { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, FL * 4, off * 4); gl.vertexAttribDivisor(loc, 1); });
    gl.bindVertexArray(null);
    tex = upload(sheet, { mipmap: true }); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 4);
    const an = gl.getExtension("EXT_texture_filter_anisotropic"); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    start.verts = strip.length / 2;
  }

  /** Everything that moves by itself, once a frame. dt in seconds. */
  function step(dt) {
    fly = reduced ? 1 : Math.min(1, fly + dt / 1.7);
    const k = 1 - Math.exp(-dt * (reduced ? 99 : 7));
    for (const c of cards) { c.hold += ((c.k === held ? 1 : 0) - c.hold) * k; if (c.hold < 0.001) c.hold = 0; c.hover += ((c.k === hover && held < 0 ? 1 : 0) - c.hover) * (1 - Math.exp(-dt * 12)); }
    sharp += ((held >= 0 && one ? 1 : 0) - sharp) * k;
  }

  function pose() {
    const a = from && fly < 1 ? room(from, from.rgb) : null, b = room(way, way.rgb), e = ease(fly);
    for (const n of ["d", "tilt", "yaw", "up", "piv", "fog"]) cam[n] = a ? lerp(a[n], b[n], e) : b[n];
    if (way.turn) cam.tilt += at.p * (a ? e : 1);
    if (a && from.turn) cam.tilt += at.pp * (1 - e);
    cam.ground = b.ground.map((v, i) => (a ? lerp(a.ground[i], v, clamp(fly * 4)) : v));
    const any = cards.reduce((m, c) => Math.max(m, c.hold), 0), high = Math.min(0.74, (0.8 * wide) / W); // how much of the screen's height the held card takes
    for (const c of cards) {
      const n = c.now; place(way.form, c.k, at.s, way.turn ? 0 : at.p, wide, n);
      if (a) {
        const w = c.was, t = ease(clamp(fly * 1.45 - c.wait * 0.45)); place(from.form, c.k, at.ps, from.turn ? 0 : at.pp, wide, w);
        const arc = Math.sin(t * Math.PI);
        for (const m of ["ry", "rx", "rz"]) n[m] = lerp(near(w[m], n[m]), n[m], t);
        for (const m of ["x", "y", "z", "cx", "cy", "size", "a"]) n[m] = lerp(w[m], n[m], t);
        n.x += arc * Math.cos(c.k * 2.4) * 0.7; n.y += arc * Math.sin(c.k * 2.4) * 0.5; n.rz += arc * (c.k % 2 ? 0.5 : -0.5);
      }
      if (c.hover > 0.002) { n.z += c.hover * 0.16 * Math.cos(n.ry); n.x += c.hover * 0.16 * Math.sin(n.ry); }
      const h = c.hold;
      if (h > 0) {
        const z = cam.d * 0.42, size = high * 2 * T * (cam.d - z), t = ease(h); // in front of everything
        n.ry = lerp(near(n.ry, 0), 0, t); n.rx = lerp(near(n.rx, 0), 0, t); n.rz = lerp(n.rz, 0, t); n.x = lerp(n.x, 0, t); n.y = lerp(n.y, 0.035 * size, t); n.z = lerp(n.z, z, t);
        n.cx *= 1 - t; n.cy *= 1 - t; n.size = lerp(n.size, size, t); n.a = lerp(n.a, 1, t);
      }
      c.dim = any * (1 - h) * 0.78;
      // how far away it is, for drawing the near ones last
      const f = 1 - h, y1 = n.y, z1 = -Math.sin(cam.yaw * f) * n.x + Math.cos(cam.yaw * f) * (n.z - cam.piv);
      c.depth = cam.d - (Math.sin(cam.tilt * f) * y1 + Math.cos(cam.tilt * f) * z1 + cam.piv) - h * 4;
      // a card about to touch your nose is gone before it does
      n.a *= h > 0.5 ? 1 : clamp((c.depth - 0.35) / 0.9);
    }
    order.sort((x, y) => y.depth - x.depth);
  }

  function draw(g, o) {
    if (!way) return false;
    if (!gl) start(g);
    if (!drawn) { drawn = true; el.classList.add("is-drawn"); }
    wide = o.w / o.h; H = o.h / o.dpr; pose();
    let n = 0;
    for (const c of order) {
      const q = c.now; if (q.a < 0.01) continue;
      data.set([q.x, q.y, q.z, q.ry, q.rx, q.rz, W * q.size, q.size, q.cx, q.cy, (c.k % PICS) + (c.k === held ? 0.25 : 0), q.a, c.hold, c.dim], n++ * FL);
    }
    gl.clearColor(...cam.ground, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(prog); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * FL);
    gl.uniform4f(u.uView, cam.d, wide, T, cam.up); gl.uniform4f(u.uRoom, cam.tilt, cam.yaw, cam.piv, 0); gl.uniform3fv(u.uGround, cam.ground); gl.uniform1f(u.uFog, cam.fog); gl.uniform1f(u.uSharp, one ? sharp : 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, one ? upload(one) : tex); gl.uniform1i(u.uOne, 1);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(u.uSheet, 0);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, start.verts, n);
  }
  const view = tile(el, "show", { draw });

  /** Where a corner of a card is on the screen, in css px from the element's top left. */
  function onScreen(c, qx, qy) {
    const n = c.now, f = 1 - c.hold; let x = qx * W * n.size, y = qy * n.size, z = 0, s, k, t;
    const X = (a) => { s = Math.sin(a); k = Math.cos(a); t = k * y - s * z; z = s * y + k * z; y = t; }, Y = (a) => { s = Math.sin(a); k = Math.cos(a); t = k * x + s * z; z = k * z - s * x; x = t; };
    s = Math.sin(n.rz); k = Math.cos(n.rz); t = k * x - s * y; y = s * x + k * y; x = t; X(n.rx); Y(n.ry);
    x += n.x; y += n.y; z += n.z - cam.piv; Y(cam.yaw * f); X(cam.tilt * f); z += cam.piv - cam.d; y += cam.up * f;
    return z > -0.05 ? null : [(x / -z / T / wide + 1) * 0.5 * H * wide, (1 - y / -z / T) * 0.5 * H];
  }
  function pick(px, py) {
    for (let i = order.length - 1; i >= 0; i--) {
      const c = order[i]; if (c.now.a < 0.4) continue;
      const q = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([x, y]) => onScreen(c, x, y)); if (q.includes(null)) continue;
      let side = 0; // inside when the point is on the same side of all four edges
      for (let j = 0; j < 4; j++) { const a = q[j], b = q[(j + 1) % 4]; side += Math.sign((b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0])); }
      if (Math.abs(side) === 4) return c.k;
    }
    return -1;
  }

  return {
    at, step, pick,
    to(next, now = false) { if (next === way) return; from = way; at.ps = at.s; at.pp = at.p; at.p = 0; way = next; if (now) cam.ground = next.rgb; fly = now || !from ? 1 : 0; if (now) from = null; },
    get flying() { return fly < 1; }, get held() { return held; }, get ground() { return cam.ground; },
    hover(k) { hover = k; },
    hold(k, img = null) { held = k; if (img || k < 0) { if (one && one !== img && k >= 0) release(one); if (img) { one = img; sharp = 0; } } },
    /** The card in the middle of the screen. */
    front() { const mid = pick((H * wide) / 2, H * 0.52); return mid >= 0 ? mid : order.findLast((c) => c.now.a > 0.6)?.k ?? 0; },
    /** One card further, in css px of a drag. */
    px: () => (way.drag * H) / (2 * T * seen(way)),
    label: (k) => onScreen(cards[k], 0, -0.5),
    dispose() { view.dispose(); if (one) release(one); },
  };
}
