// Runs the water on the graphics card. It draws only the screen you see, only
// while there is water on it, and gives its memory back when the page is hidden.

import { QUAD, SLOPES, WAVES, NET_V, NET_F, RINGS, FOAM, COMPOSITE, withSwash } from "./shaders.js";
import { TILE, Printer } from "./print.js";

const loadPicture = (url) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
let pictures;
/** The two baked tiles. Asked for early, kept for a second start. */
export const load = (base) => (pictures ||= Promise.all(["sand.webp", "lace.webp"].map((n) => loadPicture(base + n))));

export async function startWater(canvas, base) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: !!canvas.dataset.keep });
  if (!gl || !(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"))) throw new Error("no float drawing");
  gl.getExtension("OES_texture_float_linear");
  const [sandPic, lacePic] = await load(base);

  const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const program = (vs, fs) => {
    const p = gl.createProgram(); gl.attachShader(p, shader(gl.VERTEX_SHADER, vs)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, withSwash(fs)));
    gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) + gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s)).join("\n"));
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace("[0]", "")] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  };
  const P = { slopes: program(QUAD, SLOPES), waves: program(QUAD, WAVES), net: program(NET_V, NET_F), rings: program(QUAD, RINGS), foam: program(QUAD, FOAM), last: program(QUAD, COMPOSITE) };

  const texture = (w, h, internal, format, type, { data = null, wrap = gl.CLAMP_TO_EDGE, mips = false } = {}) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    if (w) gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, data); else gl.texImage2D(gl.TEXTURE_2D, 0, internal, format, type, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  };
  const target = (tex) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); return f; };
  const half = (w, h, o) => { const t = texture(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, o); return { t, f: target(t), w, h }; };

  const quad = gl.createVertexArray(); gl.bindVertexArray(quad);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const N = 150, net = gl.createVertexArray(); gl.bindVertexArray(net);
  { const a = new Float32Array((N + 1) ** 2 * 2), ix = new Uint16Array(N * N * 6); let k = 0;
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { a[k++] = i / N; a[k++] = j / N; }
    k = 0; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const o = j * (N + 1) + i; ix.set([o, o + 1, o + N + 1, o + 1, o + N + 2, o + N + 1], k); k += 6; }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); }
  gl.bindVertexArray(quad);

  const use = (prog, fb, w, h, set) => {
    gl.useProgram(prog.p); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, w, h);
    let unit = 0; const u = prog.u;
    const tex = (name, t, kind = gl.TEXTURE_2D) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(kind, t); gl.uniform1i(u[name], unit++); };
    set(u, tex);
  };
  const tri = () => gl.drawArrays(gl.TRIANGLES, 0, 3);

  // tiles
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  const pic = texture(0, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, { data: sandPic, wrap: gl.REPEAT });
  const sand = texture(sandPic.width, sandPic.height, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, { wrap: gl.REPEAT });
  { const f = target(sand); use(P.slopes, f, sandPic.width, sandPic.height, (u, t) => t("uPic", pic)); tri(); gl.deleteFramebuffer(f); gl.deleteTexture(pic);
    gl.bindTexture(gl.TEXTURE_2D, sand); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D); }
  const lace = texture(0, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, { data: lacePic, wrap: gl.REPEAT, mips: true });
  const waves = half(256, 256, { wrap: gl.REPEAT }), netTex = half(512, 512, { wrap: gl.REPEAT, mips: true });
  const since = texture(64, 1, gl.R16F, gl.RED, gl.HALF_FLOAT);
  let sprite = texture(1, 1, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, { data: new Uint8Array(4) });

  let ground = null, gTex = null, printer = null, arrays = null, layers = 0, held = [], view = null, rings = [], foam = [], last = 0, origin = 0, poles = [];
  let waveTime = 3;

  const api = {
    lost: false,
    flat: false,
    /** New layout: heights, words and things. */
    lay(g, words, things, tileDpr) {
      if (gTex) gl.deleteTexture(gTex);
      ground = g; const n = g.nx * g.ny, small = new Uint16Array(n * 4); for (let i = 0; i < n * 4; i++) small[i] = toHalf(g.data[i]);
      gTex = texture(g.nx, g.ny, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, { data: small });
      if (printer) printer.free();
      printer = new Printer(g.W, tileDpr); printer.words = words; printer.things = things.filter((t) => t.draw); poles = things.filter((t) => t.pole);
      layers = 0; view = null;
    },
    reprint(words, y0, y1) { printer.words = words; for (let i = 0; i < layers; i++) if (held[i] !== null && (held[i] + 1) * TILE > y0 && held[i] * TILE < y1) held[i] = null; },
    sprite(c) { gl.deleteTexture(sprite); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); sprite = texture(0, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, { data: c, mips: true }); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); },
    size(w, h, dpr) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); canvas.style.width = w + "px"; canvas.style.height = h + "px";
      const need = Math.ceil(h / TILE) + 2;
      if (need !== layers) {
        if (arrays) arrays.forEach((t) => gl.deleteTexture(t));
        layers = need; held = Array(layers).fill(null);
        arrays = [0, 1].map(() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, printer.mask.width, printer.mask.height, layers);
          for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v); return t; });
      }
      const free = (l) => l.forEach((x) => { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); });
      if (!view || view.w !== w || view.h !== h) {
        free(rings); free(foam);
        const rc = 5, fc = 3;
        rings = [0, 1].map(() => half(Math.ceil(w / rc), Math.ceil(h / rc))); foam = [0, 1].map(() => half(Math.ceil(w / fc), Math.ceil(h / fc)));
        for (const x of [...rings, ...foam]) { gl.bindFramebuffer(gl.FRAMEBUFFER, x.f); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
      }
      view = { w, h, dpr };
    },
    /** Paint any strip of the page that the screen needs and we do not hold. One new strip ahead at most. */
    strips(y0, y1) {
      const max = Math.floor((ground.H - 1) / TILE), a = Math.max(0, Math.floor(y0 / TILE)), b = Math.min(max, Math.floor(y1 / TILE)); let drawn = 0;
      const put = (i) => { const l = i % layers; if (held[l] === i) return; printer.strip(i); held[l] = i; drawn++;
        gl.activeTexture(gl.TEXTURE0);
        [printer.mask, printer.paint].forEach((c, k) => { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, k === 1); gl.bindTexture(gl.TEXTURE_2D_ARRAY, arrays[k]); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, l, c.width, c.height, 1, gl.RGBA, gl.UNSIGNED_BYTE, c); });
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); };
      for (let i = a; i <= b; i++) put(i);
      if (!drawn && b < max && b + 1 - a < layers) put(b + 1);
      return drawn;
    },
    /**
     * One frame. s: { y, level, rate (as the visitor sees it), time, dt, light, since(h), touch, car }
     */
    draw(s) {
      if (gl.isContextLost()) { api.lost = true; return; }
      const { w, h } = view, g = ground, y = s.y;
      api.strips(y, y + h);
      gl.disable(gl.BLEND); gl.bindVertexArray(quad);
      const list = new Uint16Array(64); for (let i = 0; i < 64; i++) list[i] = toHalf(s.since((i / 63) * 6.4));
      gl.bindTexture(gl.TEXTURE_2D, since); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 64, 1, gl.RED, gl.HALF_FLOAT, list);

      waveTime = s.time;
      use(P.waves, waves.f, 256, 256, (u) => gl.uniform1f(u.uTime, waveTime)); tri();
      gl.bindVertexArray(net);
      use(P.net, netTex.f, 512, 512, (u, t) => t("uWave", waves.t)); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      [0.0125, 0.0137, 0.0150].forEach((f, i) => { gl.colorMask(i === 0, i === 1, i === 2, true); gl.uniform1f(P.net.u.uFocus, f); gl.drawElements(gl.TRIANGLES, N * N * 6, gl.UNSIGNED_SHORT, 0); });
      gl.colorMask(true, true, true, true); gl.disable(gl.BLEND); gl.bindVertexArray(quad);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, netTex.t); gl.generateMipmap(gl.TEXTURE_2D);

      // rings and foam live on the page, so when the page moves they are shifted along
      const moved = y - origin; origin = y;
      const steps = Math.max(1, Math.min(4, Math.round(s.dt * 90)));
      for (let i = 0; i < steps; i++) {
        const [a, b] = rings;
        use(P.rings, b.f, b.w, b.h, (u, t) => { t("uPrev", a.t); t("uGround", gTex); gl.uniform2f(u.uShift, 0, i ? 0 : moved / h); gl.uniform2f(u.uCell, w / b.w, h / b.h); gl.uniform2f(u.uOrigin, 0, y); gl.uniform2f(u.uGridSize, (g.nx - 1) * g.cell, (g.ny - 1) * g.cell);
          gl.uniform1f(u.uLevel, s.level); gl.uniform1f(u.uTime, s.time); gl.uniform1f(u.uWide, w); gl.uniform4f(u.uTouch, ...(i ? [0, 0, 0, 1] : s.touch)); });
        tri(); rings.reverse();
      }
      { const [a, b] = foam;
        use(P.foam, b.f, b.w, b.h, (u, t) => { t("uPrev", a.t); t("uGround", gTex); t("uRings", rings[0].t); t("uSand", sand); gl.uniform2f(u.uShift, 0, moved / h); gl.uniform2f(u.uOrigin, 0, y); gl.uniform2f(u.uSize, w, h); gl.uniform2f(u.uGridSize, (g.nx - 1) * g.cell, (g.ny - 1) * g.cell);
          gl.uniform1f(u.uLevel, s.level); gl.uniform1f(u.uRate, s.rate); gl.uniform1f(u.uTime, s.time); gl.uniform1f(u.uDt, s.dt); });
        tri(); foam.reverse(); }

      use(P.last, null, canvas.width, canvas.height, (u, t) => {
        t("uGround", gTex); t("uSand", sand); t("uLace", lace); t("uWave", waves.t); t("uNet", netTex.t); t("uRings", rings[0].t); t("uFoam", foam[0].t); t("uSince", since); t("uSprite", sprite);
        t("uMask", arrays[0], gl.TEXTURE_2D_ARRAY); t("uPaint", arrays[1], gl.TEXTURE_2D_ARRAY);
        gl.uniform2f(u.uOrigin, 0, y); gl.uniform2f(u.uSize, w, h); gl.uniform2f(u.uGridSize, (g.nx - 1) * g.cell, (g.ny - 1) * g.cell);
        gl.uniform2f(u.uRipple, g.small ? 640 : 940, g.small ? 60 : 120); gl.uniform1f(u.uBend, g.small ? 26 : 34);
        gl.uniform1f(u.uLevel, s.level); gl.uniform1f(u.uTime, s.time); gl.uniform1f(u.uTile, TILE); gl.uniform1f(u.uLayers, layers); gl.uniform1f(u.uHalf, g.half); gl.uniform1f(u.uRoadEnd, g.roadEnd); gl.uniform1f(u.uGrain, Math.min(1.5, view.dpr)); gl.uniform1f(u.uCalm, 1);
        const L = s.light; gl.uniform3fv(u.uSun, L.sun); gl.uniform3fv(u.uSky, L.sky); gl.uniform3fv(u.uGlass, L.glass); gl.uniform4f(u.uLight, L.x, L.y, L.low, L.night);
        const pl = new Float32Array(56); poles.filter((q) => q.y > y - 260 && q.y < y + h + 260).slice(0, 14).forEach((q, i) => pl.set([q.x, q.y, q.pole, q.r], i * 4)); gl.uniform4fv(u.uPoles, pl);
        gl.uniform1f(u.uTall, printer.things.some((q) => q.tall && !q.pole && q.y1 > y - 120 && q.y0 < y + h + 120) ? 1 : 0);
        gl.uniform1f(u.uCarOn, s.car ? 1 : 0); if (s.car) gl.uniform4f(u.uCar, s.car.x, s.car.y, s.car.a, s.car.s);
      });
      tri();
    },
    stop() { if (printer) printer.free(); gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
  return api;
}

const f32 = new Float32Array(1), i32 = new Int32Array(f32.buffer);
function toHalf(v) {                 // 32 bit number to 16 bit number
  f32[0] = v; const x = i32[0], s = (x >> 16) & 0x8000, e = ((x >> 23) & 0xff) - 112, m = x & 0x7fffff;
  if (e <= 0) return s; if (e >= 31) return s | 0x7bff;
  return s | (e << 10) | (m >> 13);
}
