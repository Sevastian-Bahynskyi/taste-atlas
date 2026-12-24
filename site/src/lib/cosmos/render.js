// Draws the universe: galaxy map (once), gas of the disk, scene, stars, bloom, print. Knows nothing about scroll or the
// page: draw() gets one state (camera, time, what is lit) and a place on the canvas, and the same state always gives
// the same picture. Runs on the page's shared GL context.
import { formats, target, freeTarget, pass, program, setUniforms, noise, texture } from "./gl.js";
import { knotUniform } from "./world.js";
import { starData, lensTable } from "./stars.js";
import { len, sub } from "./vec.js";
import starVert from "../../shaders-site/cosmos-stars.vert?raw";
import starFrag from "../../shaders-site/cosmos-stars.point?raw";

const LEVELS = 6;

/** world: { stars, knots } from layout(). quality: { map, ring: [w, h], sky, field, layers, sheet }. */
export function createCosmos(gl, world, quality) {
  const fmt = formats(gl), NX = texture(gl, noise(), { wrap: gl.REPEAT }), T = {}, KN = knotUniform(world.knots);
  const dots = program(gl, starVert, starFrag, ["a", "c"]);
  const S = starData({ sky: quality.sky, field: quality.field, knots: world.knots, entries: world.stars });
  const vao = gl.createVertexArray(), vbo = gl.createBuffer();
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, S.data, gl.DYNAMIC_DRAW);
  for (let i = 0; i < 2; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); }
  gl.bindVertexArray(null);

  // The map is painted in strips, a few per frame, so no single frame carries it.
  let strip = 0; const STRIPS = 16;
  function paintMap(all) {
    const M = quality.map; T.map = target(gl, { internal: gl.RGBA8, format: gl.RGBA, type: gl.UNSIGNED_BYTE }, M, M, T.map, { min: gl.LINEAR_MIPMAP_LINEAR });
    do {
      if (!pass(gl, "cosmos-map", { fbo: T.map.fbo, w: M, h: M, scissor: [0, (strip * M) / STRIPS, M, M / STRIPS] }, { NX, KN })) return false;
      strip++;
    } while (all && strip < STRIPS);
    if (strip === STRIPS) { gl.bindTexture(gl.TEXTURE_2D, T.map.tex); gl.generateMipmap(gl.TEXTURE_2D); }
    return strip >= STRIPS;
  }

  let lensAt = -1, lens = null, was = null;
  function stars(s, to, common) {
    if (!dots.ready()) return;
    const rc = len(sub(s.cam.pos, s.bh)) / s.rs, bent = s.hole && rc < 60;
    if (bent && Math.abs(rc - lensAt) > rc * 1e-4) { lens = lensTable(rc); lensAt = rc; }
    gl.bindFramebuffer(gl.FRAMEBUFFER, to.fbo); gl.viewport(0, 0, to.w, to.h); gl.disable(gl.SCISSOR_TEST);
    gl.useProgram(dots.p); gl.bindVertexArray(vao);
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
    // The galaxy's stars bend only once the camera is near the hole and they lie far beyond it.
    const near = bent && rc < 14;
    setUniforms(gl, dots, { ...common, SIZE: [to.w, to.h], GAIN: s.starGain ?? 1, SPIKES: near ? 0 : 1, SCENE: T.cover, MAP: T.map, GAL: s.galaxy ? 1 : 0,
      STREAK: was && s.streak ? s.streak : 0, ...(was ? { QP: was.pos, QF: was.f, QR: was.r, QU: was.u, QZ: was.z } : {}), HERO: s.hero ?? [0, 0, 0, 0] });
    was = s.cam;
    const run = (LENS, IMAGE, from, n) => { if (n > 0) { setUniforms(gl, dots, { LENS, IMAGE, ...(LENS ? { LN: IMAGE ? lens.second : lens.first } : {}) }); gl.drawArrays(gl.POINTS, from, n); } };
    run(bent ? 1 : 0, 0, 0, S.sky);
    if (s.galaxy) run(near ? 1 : 0, 0, S.sky, S.count - S.sky);
    if (bent) run(1, 1, 0, near && s.galaxy ? S.count : S.sky);
    gl.disable(gl.BLEND); gl.bindVertexArray(null);
  }

  return {
    /** Paint the next strip of the galaxy's map (all: every strip now). True once it is finished. */
    prepare: paintMap,
    get ready() { return strip >= STRIPS; },
    /**
     * s: { t, cam: { pos, f, r, u, z }, rot, bh, bhn, rs, hole, galaxy, glow, word: { tex, c, x, y, lamp, fall, a, tear } | null,
     *      pieces: uniforms from debris() | null, sheet, piecesOn, expo, bloom, fade: [top, bottom], grey, flat,
     *      streak: how much of the last frame's movement shows as motion blur, hero: [x, y, z, 0..1] the star in focus }.
     * w, h: size to render at. out: where on the canvas ({ x, y, w, h, scissor }).
     */
    draw(s, w, h, out) {
      gl.disable(gl.BLEND);
      const cam = { CP: s.cam.pos, CF: s.cam.f, CR: s.cam.r, CU: s.cam.u, Z: s.cam.z }, word = s.word?.a > 0 ? s.word : null;
      const letters = { WA: word?.a ?? 0, WC: word?.c ?? [0, 0, 0], WX: word?.x ?? [1, 0, 0], WY: word?.y ?? [0, 1, 0], WORD: word?.tex ?? NX };
      if (s.hole) {
        T.ring = target(gl, fmt, ...quality.ring, T.ring, { wrapX: gl.REPEAT, min: gl.LINEAR_MIPMAP_LINEAR });
        if (!pass(gl, "cosmos-ring", T.ring, { T: s.t, NX })) return false;
        gl.bindTexture(gl.TEXTURE_2D, T.ring.tex); gl.generateMipmap(gl.TEXTURE_2D);
      }
      T.scene = target(gl, fmt, w, h, T.scene);
      const common = { ...cam, ...letters, BH: s.bh, RS: s.rs, ROT: s.rot, T: s.t };
      const pieces = s.hole && s.pieces && s.piecesOn > 0;
      if (!pass(gl, "cosmos", T.scene, {
        ...common, HOLE: s.hole ? 1 : 0, BHN: s.bhn, E1: s.bhe, RING: T.ring ?? NX, GLOW: s.glow ?? 1, BLUE: Math.min(1.5, 1 / Math.sqrt(1 - 1 / Math.max(1.0001, len(sub(s.cam.pos, s.bh)) / s.rs))), GAL: s.galaxy ? 1 : 0, LAYERS: quality.layers, MAP: T.map, NX,
        TEAR: word?.tear ?? 1, WL: word ? [...word.lamp, word.fall] : [0, 0, 0, 1], PA: pieces ? s.piecesOn : 0, SHEET: s.sheet ?? NX, ...(pieces ? s.pieces : {}),
      })) return false;
      // Stars read what covers them from a small copy: a target cannot be read while it is drawn to.
      T.cover = target(gl, fmt, Math.max(1, w >> 1), Math.max(1, h >> 1), T.cover);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.scene.fbo); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.cover.fbo);
      gl.blitFramebuffer(0, 0, w, h, 0, 0, T.cover.w, T.cover.h, gl.COLOR_BUFFER_BIT, gl.LINEAR);
      stars(s, T.scene, common);
      s.after?.(gl, T.scene, common);                      // lines of the constellation draw here, in the same light
      const down = []; let from = T.scene;
      for (let i = 0; i < LEVELS; i++) {
        const t = (T["d" + i] = target(gl, fmt, Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)), T["d" + i]));
        if (!pass(gl, "cosmos-down", t, { S0: from, PX: [1 / from.w, 1 / from.h], FIRST: i ? 0 : 1 })) return false;
        down.push(t); from = t;
      }
      for (let i = LEVELS - 2; i >= 0; i--) {
        const t = (T["u" + i] = target(gl, fmt, down[i].w, down[i].h, T["u" + i]));
        if (!pass(gl, "cosmos-up", t, { S0: from, S1: down[i], PX: [1 / from.w, 1 / from.h], SPREAD: 0.9 })) return false;
        from = t;
      }
      return pass(gl, "cosmos-out", out, { T: s.t, S0: T.scene, S1: from, EXPO: s.expo ?? 1, BLOOM: s.bloom ?? 0.012, SAT: 3, FADE: s.fade ?? [0, 0], AVG: s.avg ?? 0 });
    },
    dispose() {
      for (const k in T) freeTarget(gl, T[k]);
      gl.deleteTexture(NX.tex); gl.deleteBuffer(vbo); gl.deleteVertexArray(vao); gl.deleteProgram(dots.p);
    },
  };
}
