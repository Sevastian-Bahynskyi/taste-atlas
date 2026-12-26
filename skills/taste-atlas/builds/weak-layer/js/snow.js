// Draws the snow with plain WebGL 2: sky, snow that stays, pieces that move, powder. Knows nothing about the page.
import { LAYERS, TILES, DEPTH, SLAB, HOAR } from "./winter.js";
import { snowVert, snowFrag, emptyFrag, skyVert, skyFrag, puffVert, puffFrag, cloudFrag, layFrag } from "./shaders.js";

const TOP = SLAB + HOAR, SUN = (v => { const l = Math.hypot(...v); return v.map(q => q / l); })([.46, .36, -.80]);
const here = p => new URL(p, import.meta.url).href;

export async function picture(src) { const i = new Image(); i.src = here(src); await i.decode(); return i; }

export class Snow {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = this.gl = canvas.getContext("webgl2", { alpha: false, antialias: true, powerPreference: "default", failIfMajorPerformanceCaveat: false });
    if (!gl) throw new Error("no WebGL 2");
    this.sky = this.program(skyVert, skyFrag); this.snow = this.program(snowVert, snowFrag);
    this.cast = this.program(snowVert, emptyFrag); this.puff = this.program(puffVert, puffFrag); this.cloud = this.program(skyVert, cloudFrag); this.lay = this.program(skyVert, layFrag);
    this.empty = gl.createVertexArray();
    this.shadowMap(); this.light();
    this.tops = new Float32Array(LAYERS.map(l => l.top));
    this.puffVao = gl.createVertexArray(); this.puffBuf = gl.createBuffer();
    gl.bindVertexArray(this.puffVao); gl.bindBuffer(gl.ARRAY_BUFFER, this.puffBuf);
    for (const k of [0, 1]) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 32, k * 16); gl.vertexAttribDivisor(k, 1); }
    gl.bindVertexArray(null);
  }
  program(v, f) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace("[0]", "")] = gl.getUniformLocation(p, a); }
    return { p, u };
  }
  async load() {
    const gl = this.gl, px = 1024;
    const [hoar, puff, ...tiles] = await Promise.all(["hoar", "puff", ...TILES].map(n => picture(`../img/${n}.webp`)));
    const c = document.createElement("canvas"); c.width = c.height = px; const x = c.getContext("2d", { willReadFrequently: true });
    this.grain = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.grain);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 11, gl.R8, px, px, tiles.length); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    tiles.forEach((t, i) => { x.drawImage(t, 0, 0, px, px); const d = x.getImageData(0, 0, px, px).data, r = new Uint8Array(px * px); for (let k = 0; k < r.length; k++) r[k] = d[k * 4]; gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, px, px, 1, gl.RED, gl.UNSIGNED_BYTE, r); });
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY); const any = gl.getExtension("EXT_texture_filter_anisotropic"); if (any) gl.texParameterf(gl.TEXTURE_2D_ARRAY, any.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    this.hoar = this.flat(hoar, gl.REPEAT); this.puffs = this.flat(puff, gl.CLAMP_TO_EDGE);
    c.width = c.height = 1;
  }
  flat(img, wrapS) {
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrapS); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
  }
  mesh(m) {
    const gl = this.gl, vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, m.data, gl.STATIC_DRAW);
    [[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, o); }); gl.bindVertexArray(null);
    const count = m.count; m.v = null; return { vao, count };
  }
  // the places of all moving pieces, three texels each
  bodies(n) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, 3, n); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); return { tex: t, n, data: new Float32Array(n * 12) }; }
  move(b) { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, b.tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 3, b.n, gl.RGBA, gl.FLOAT, b.data); }
  // the name, as a mask: red is the letters, green the same letters gone soft, for the shade inside the cut
  title(draw, w, h) {
    const gl = this.gl, c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d", { willReadFrequently: true }); x.fillStyle = "#000"; x.fillRect(0, 0, w, h); x.fillStyle = "#fff"; draw(x, w, h);
    const d = x.getImageData(0, 0, w, h), a = new Float32Array(w * h), b = new Float32Array(w * h); for (let i = 0; i < a.length; i++) a[i] = d.data[i * 4]; const r = Math.max(2, Math.round(h / 60));
    for (let pass = 0; pass < 2; pass++) { for (let j = 0; j < h; j++) { let s = 0; for (let i = -r; i < w; i++) { s += (a[j * w + Math.min(w - 1, i + r)]) - (i - r - 1 >= 0 ? a[j * w + i - r - 1] : 0); if (i >= 0) b[j * w + i] = s / (2 * r + 1); } } for (let i = 0; i < w; i++) { let s = 0; for (let j = -r; j < h; j++) { s += b[Math.min(h - 1, j + r) * w + i] - (j - r - 1 >= 0 ? b[(j - r - 1) * w + i] : 0); if (j >= 0) a[j * w + i] = s / (2 * r + 1); } } }
    for (let i = 0; i < a.length; i++) d.data[i * 4 + 1] = a[i]; x.putImageData(d, 0, 0); if (this.name) gl.deleteTexture(this.name); this.name = this.flat(c, gl.CLAMP_TO_EDGE);
  }
  shadowMap() {
    const gl = this.gl, t = this.shade = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT16, 1024, 1024);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    this.fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  // a straight look along the sunlight, over the part of the snow that is ever in view
  light(c = [150, 25, -90], S = [260, 150, 330], f = SUN) {
    this.sun = f; const r = [f[2], 0, -f[0]].map(v => v / Math.hypot(f[0], f[2])), u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]], dot = a => a[0] * c[0] + a[1] * c[1] + a[2] * c[2];
    this.L = new Float32Array([r[0] / S[0], u[0] / S[1], -f[0] / S[2], 0, r[1] / S[0], u[1] / S[1], -f[1] / S[2], 0, r[2] / S[0], u[2] / S[1], -f[2] / S[2], 0, -dot(r) / S[0], -dot(u) / S[1], dot(f) / S[2], 1]);
  }
  size(w, h, dpr) { const c = this.canvas, W = Math.round(w * dpr), H = Math.round(h * dpr); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } this.dpr = dpr; }

  // view: scale (css px per cm), turn (radians), at [cm] stands on to [css px], eye [cm], away (cm to the cut), sun [css px]
  // s: { clip: only these css rows, stretch, gap, shear: see the shaders,
  //      meshes, bodies, crack:[x, reach, drop], tops, title:{x,w,h,on}, dim, eye, puffs:Float32Array, shadow, level:from which css px the page's own snow starts }
  draw(view, s) {
    const gl = this.gl, k = this.dpr, W = this.canvas.width, H = this.canvas.height; if (gl.isContextLost()) return;
    const cam = p => { gl.uniform2f(p.uV, ...view.eye); gl.uniform2f(p.uA, ...view.at); gl.uniform2f(p.uS, view.to[0] * k, view.to[1] * k); gl.uniform2f(p.uScreen, W, H); gl.uniform2f(p.uRot, Math.cos(view.turn), Math.sin(view.turn)); gl.uniform1f(p.uD, view.away); gl.uniform1f(p.uScale, view.scale * k); gl.uniform1f(p.uNear, s.near ?? 1.5); };
    const tex = (i, t, kind = gl.TEXTURE_2D) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(kind, t); };
    tex(0, this.grain, gl.TEXTURE_2D_ARRAY); tex(1, this.hoar); tex(2, this.name); tex(3, s.bodies?.tex ?? null); tex(4, null); tex(5, this.puffs);
    const crack = s.crack ?? [0, -99, 0];
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND);
    if (s.shadow) {
      const p = this.cast; gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.viewport(0, 0, 1024, 1024); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(p.p); gl.uniform1i(p.u.uBody, 3); gl.uniformMatrix4fv(p.u.uLight, false, this.L); gl.uniform3f(p.u.uCrack, ...crack); gl.uniform1i(p.u.uDepthOnly, 1); gl.uniform1f(p.u.uShear, s.shear ?? 0); gl.uniform1f(p.u.uLumps, s.lumps ?? 1e6);
      for (const m of s.meshes) if (!m.skin) { gl.bindVertexArray(m.vao); gl.drawArrays(gl.TRIANGLES, 0, m.count); } gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    gl.viewport(0, 0, W, H); if (s.clip) { gl.enable(gl.SCISSOR_TEST); gl.scissor(0, H - Math.round(s.clip[1] * k), W, Math.max(0, Math.round(s.clip[1] * k) - Math.round(s.clip[0] * k))); }
    gl.clear(gl.DEPTH_BUFFER_BIT);
    if (!s.inside) { const p = this.sky; gl.useProgram(p.p); gl.uniform2f(p.u.uSun, view.sun[0] * k, view.sun[1] * k); gl.uniform2f(p.u.uRes, W, H); gl.uniform1f(p.u.uDim, s.dim ?? 0); gl.depthFunc(gl.LEQUAL); gl.bindVertexArray(this.empty); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    tex(4, this.shade);
    const { p, u } = this.snow; gl.useProgram(p); cam(u); gl.uniform1f(u.uLumps, s.lumps ?? 1e6);
    gl.uniform1i(u.uGrain, 0); gl.uniform1i(u.uHoar, 1); gl.uniform1i(u.uTitle, 2); gl.uniform1i(u.uBody, 3); gl.uniform1i(u.uShadow, 4); gl.uniform1i(u.uDepthOnly, 0);
    gl.uniformMatrix4fv(u.uLight, false, this.L); gl.uniform1fv(u.uTop, s.tops ?? this.tops); gl.uniform1f(u.uPx, view.scale * k); gl.uniform2f(u.uSun, view.sun[0] * k, view.sun[1] * k); gl.uniform2f(u.uRes, W, H);
    gl.uniform1f(u.uDim, s.dim ?? 0); gl.uniform1f(u.uEye, s.eye ?? 0); gl.uniform1f(u.uTopY, TOP); gl.uniform1f(u.uCut, s.cut ?? -2); gl.uniform1f(u.uHasShadow, s.shadow ? 1 : 0); gl.uniform3f(u.uSunDir, ...this.sun); gl.uniform1f(u.uStretch, s.stretch ?? 1); gl.uniform1f(u.uGap, s.gap ?? 0); gl.uniform1f(u.uShear, s.shear ?? 0); gl.uniform3f(u.uHaze, ...(s.haze ?? [.93, .945, .95])); gl.uniform3f(u.uCrack, ...crack);
    const t = s.title; gl.uniform1f(u.uTitleOn, t?.on ?? 0); if (t) gl.uniform3f(u.uTitleBox, t.x, t.w, t.h);
    const near = t?.edges ? Math.min(1, Math.max(0, (view.scale - 13) / 14)) : 0; gl.uniform1f(u.uNearCut, near); gl.uniform3f(u.uLamp, ...(s.lamp ? [s.lamp[0] * k, s.lamp[1] * k, 130 * k] : [0, 0, 0]));
    if (near) { gl.uniform4fv(u.uCutEdge, t.edges); gl.uniform1i(u.uCuts, t.edges.length / 4); gl.uniform1f(u.uCutEnd, t.end); gl.uniform3f(u.uLook, ...s.look, 34); }
    for (const m of s.meshes) { gl.uniform1f(u.uSkin, m.skin ? 26 : 0); gl.bindVertexArray(m.vao); gl.drawArrays(gl.TRIANGLES, 0, s.inside && m.face ? m.face : m.count); }
    if (s.puffs?.length) {
      const p = this.puff; gl.useProgram(p.p); cam(p.u); gl.uniform1i(p.u.uPuff, 5); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      gl.bindVertexArray(this.puffVao); gl.bindBuffer(gl.ARRAY_BUFFER, this.puffBuf); gl.bufferData(gl.ARRAY_BUFFER, s.puffs, gl.DYNAMIC_DRAW); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, s.puffs.length / 8); gl.depthMask(true);
    }
    gl.bindVertexArray(null); gl.disable(gl.SCISSOR_TEST);
  }
  // cover: 0 none, 1.3 all. front: how high a point of the screen (in screen heights, y up) is above the ground of the cloud
  billow(cover, time, front, sun) {
    const gl = this.gl; if (gl.isContextLost() || cover <= 0) return;
    // it is soft and costs much for each dot, so it is drawn at half size first and laid over the picture after
    const w = Math.ceil(this.canvas.width / 2), h = Math.ceil(this.canvas.height / 2), k = this.dpr / 2, { p, u } = this.cloud; gl.activeTexture(gl.TEXTURE7);
    if (this.half?.w !== w || this.half?.h !== h) {
      if (this.half) { gl.deleteTexture(this.half.t); gl.deleteFramebuffer(this.half.f); }
      const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); this.half = { w, h, t, f };
    }
    gl.bindVertexArray(this.empty); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, this.half.f); gl.viewport(0, 0, w, h); gl.useProgram(p);
    gl.uniform2f(u.uRes, w, h); gl.uniform2f(u.uSun, sun[0] * k, h - sun[1] * k); gl.uniform1f(u.uCover, cover); gl.uniform1f(u.uTime, time); gl.uniform3f(u.uFront, ...front); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.canvas.width, this.canvas.height); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(this.lay.p); gl.bindTexture(gl.TEXTURE_2D, this.half.t); gl.uniform1i(this.lay.u.uPic, 7);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0);
  }
  free() { this.gl.getExtension("WEBGL_lose_context")?.loseContext(); this.canvas.width = this.canvas.height = 1; }
}
