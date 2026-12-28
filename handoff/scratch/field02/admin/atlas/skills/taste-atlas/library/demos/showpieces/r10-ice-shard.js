// Hand-written (handmade.json), not generated. Original code; three.js MIT.
// r10-ice-shard · Ice shard that holds the work: a chipped block of frosted ice turns over big type and a violet glow,
// refracting both; press and hold (or hold Space) and it thaws clear, turns to face you and shows what is frozen inside.
// Rebuilds: daikifujita (idea only: no art, names or assets taken). Seen as: not judged yet (library/INDEX.md).
// How: the page behind (paper, type, glow) is one shader plane inside the scene, so three's transmission pass refracts it;
// the shard is a rounded box cut by random planes (the chips), displaced by noise and given creased normals; frost is a
// roughness + normal map (veins from Voronoi edges) and thawing drives roughness, transmission and dispersion down/up.
// Use: const demo = await mount(el); … demo.destroy();  el needs a size (fills it; made for a hero, fine at 440 × 320).
import { run } from "../../runtime.js";
import { rng, noise3, fbm, canvas, texture, clamp, smooth, damp } from "./_kit.js";

const PHRASE = "Cold light, held still. ";

function shardGeometry(THREE, seed, { N = 48, half = [0.62, 0.86, 0.5], round = 0.075, chips = 12, bite = 1 } = {}) {
  const n3 = noise3(seed), r = rng(seed * 7 + 3), V = THREE.Vector3;
  const planes = [];
  for (let i = 0; i < chips; i++) {
    const n = new V(r() * 2 - 1, (r() * 2 - 1) * 1.1, (r() * 2 - 1) * 0.8).normalize();
    const sup = Math.abs(n.x) * half[0] + Math.abs(n.y) * half[1] + Math.abs(n.z) * half[2];
    planes.push({ n, d: sup * (0.72 + r() * 0.16) });
  }
  const inner = half.map((h) => h - round), q = new V(), c = new V(), dir = new V();
  const shape = (u, v, a, s) => { // cube face point -> displaced shard point
    const edge = smooth(clamp((Math.max(Math.abs(u), Math.abs(v)) - 0.72) / 0.28)); // 0 mid-face, 1 on a cube edge
    const p = [0, 0, 0]; p[a] = s; p[(a + 1) % 3] = u; p[(a + 2) % 3] = v;
    q.set(p[0] * half[0], p[1] * half[1], p[2] * half[2]);
    c.set(clamp(q.x, -inner[0], inner[0]), clamp(q.y, -inner[1], inner[1]), clamp(q.z, -inner[2], inner[2]));
    const d = q.clone().sub(c), l = d.length(); if (l > 1e-6) q.copy(c).addScaledVector(d, round / l);
    q.x *= 1 + 0.14 * q.y; q.z *= 1 - 0.1 * q.y; q.x += 0.08 * q.y * q.y; // a little taper and lean
    dir.copy(q).normalize();
    q.addScaledVector(dir, fbm(n3, q.x * 1.1, q.y * 1.1, q.z * 1.1, 3) * 0.06);
    for (const pl of planes) { const k = q.dot(pl.n) - pl.d; if (k > 0) q.addScaledVector(pl.n, -k); }
    // broken edges: inward bites with a ridged profile, strongest along the block's edges
    const rid = 1 - Math.abs(n3(q.x * 5.5 + 2, q.y * 5.5, q.z * 5.5)), bites = Math.pow(rid, 3) * 0.07 + Math.abs(n3(q.x * 13, q.y * 13 + 5, q.z * 13)) * 0.02;
    q.addScaledVector(dir, -edge * bites * bite);
    const vein = Math.pow(1 - Math.abs(n3(q.x * 1.6 + 9, q.y * 1.6, q.z * 1.6)), 14);
    q.addScaledVector(dir, fbm(n3, q.x * 9 + 3, q.y * 9, q.z * 9, 2) * 0.006 + vein * 0.01);
    return [q.x, q.y, q.z];
  };
  const pos = [], uv = [];
  for (let a = 0; a < 3; a++) for (const s of [1, -1]) {
    const grid = [];
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) grid.push(shape((i / N) * 2 - 1, (j / N) * 2 - 1, a, s));
    const du = half[(a + 1) % 3], dv = half[(a + 2) % 3], m = Math.max(...half);
    const UV = (i, j) => [(i / N) * du / m + a * 0.31 + (s > 0 ? 0 : 0.5), (j / N) * dv / m + a * 0.17];
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = (ii, jj) => jj * (N + 1) + ii;
      let tris = [[[i, j], [i + 1, j], [i + 1, j + 1]], [[i, j], [i + 1, j + 1], [i, j + 1]]];
      if (s < 0) tris = tris.map((t) => [t[0], t[2], t[1]]);
      for (const t of tris) for (const [ii, jj] of t) { pos.push(...grid[k(ii, jj)]); uv.push(...UV(ii, jj)); }
    }
  }
  // creased normals: average only the faces within ~38° of each other, so chips keep a crisp edge and the rest stays smooth
  const P = new Float32Array(pos), T = P.length / 9, fn = new Float32Array(T * 3), fa = new Float32Array(T * 3);
  for (let t = 0; t < T; t++) {
    const o = t * 9, ax = P[o + 3] - P[o], ay = P[o + 4] - P[o + 1], az = P[o + 5] - P[o + 2], bx = P[o + 6] - P[o], by = P[o + 7] - P[o + 1], bz = P[o + 8] - P[o + 2];
    const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz) || 1;
    fa[t * 3] = nx; fa[t * 3 + 1] = ny; fa[t * 3 + 2] = nz; fn[t * 3] = nx / l; fn[t * 3 + 1] = ny / l; fn[t * 3 + 2] = nz / l;
  }
  const key = (i) => `${Math.round(P[i] * 1e4)},${Math.round(P[i + 1] * 1e4)},${Math.round(P[i + 2] * 1e4)}`;
  const at = new Map();
  for (let v = 0; v < T * 3; v++) { const k = key(v * 3); let a = at.get(k); if (!a) at.set(k, (a = [])); a.push(v / 3 | 0); }
  const NRM = new Float32Array(P.length), cosT = Math.cos((38 * Math.PI) / 180);
  for (let v = 0; v < T * 3; v++) {
    const t = v / 3 | 0, list = at.get(key(v * 3)); let x = 0, y = 0, z = 0;
    for (const u of list) if (fn[u * 3] * fn[t * 3] + fn[u * 3 + 1] * fn[t * 3 + 1] + fn[u * 3 + 2] * fn[t * 3 + 2] > cosT) { x += fa[u * 3]; y += fa[u * 3 + 1]; z += fa[u * 3 + 2]; }
    const l = Math.hypot(x, y, z) || 1; NRM[v * 3] = x / l; NRM[v * 3 + 1] = y / l; NRM[v * 3 + 2] = z / l;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(NRM, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeBoundingSphere(); return g;
}

// Frost maps: a height field of Voronoi crack veins + fine noise -> normal map, and a roughness map (G channel).
function frostMaps(THREE, seed, S = 512) {
  const r = rng(seed), n3 = noise3(seed + 11), pts = [];
  for (let i = 0; i < 7; i++) pts.push([r(), r()]);
  const H = new Float32Array(S * S), R = new Uint8ClampedArray(S * S * 4), Nn = new Uint8ClampedArray(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S + fbm(n3, x / S * 3, y / S * 3, 4.2, 3) * 0.09, v = y / S + fbm(n3, x / S * 3, y / S * 3, 8.7, 3) * 0.09; let f1 = 9, f2 = 9; // warped, so veins curve
    for (const [px, py] of pts) for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
      const d = Math.hypot(u - px - ox, v - py - oy); if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
    }
    const vein = (1 - smooth(clamp((f2 - f1) / 0.008))) * (0.45 + 0.55 * smooth(clamp(fbm(n3, u * 5, v * 5, 6.6, 2) * 2 + 0.5))), grain = fbm(n3, u * 26, v * 26, 0.5, 3), cloud = fbm(n3, u * 4 + 7, v * 4, 2.1, 3);
    H[y * S + x] = vein * 0.4 + grain * 0.14 + cloud * 0.5;
    const rough = clamp(0.5 + cloud * 0.55 + vein * 0.35 + grain * 0.15, 0.12, 1);
    const o = (y * S + x) * 4; R[o] = 255; R[o + 1] = rough * 255; R[o + 2] = 255; R[o + 3] = 255;
  }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const h = (xx, yy) => H[((yy + S) % S) * S + ((xx + S) % S)];
    const dx = (h(x + 1, y) - h(x - 1, y)) * 2.2, dy = (h(x, y + 1) - h(x, y - 1)) * 2.2, l = Math.hypot(dx, dy, 1);
    const o = (y * S + x) * 4; Nn[o] = (-dx / l * 0.5 + 0.5) * 255; Nn[o + 1] = (dy / l * 0.5 + 0.5) * 255; Nn[o + 2] = (1 / l * 0.5 + 0.5) * 255; Nn[o + 3] = 255;
  }
  const mk = (data) => { const { c, x } = canvas(S, S); x.putImageData(new ImageData(data, S, S), 0, 0); return texture(THREE, c, { srgb: false, repeat: true, aniso: 8 }); };
  return { normal: mk(Nn), rough: mk(R) };
}

// A small studio to light the ice: a soft top box, two strip lights, a warm and a cool card. Rendered once into PMREM.
function studioEnv(THREE, renderer) {
  const s = new THREE.Scene(), box = new THREE.BoxGeometry(1, 1, 1);
  const room = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: 0x8a8884, side: THREE.BackSide })); room.scale.set(14, 9, 14); room.position.y = 2; s.add(room);
  const light = (hex, k, sx, sy, sz, x, y, z) => { const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k) })); m.scale.set(sx, sy, sz); m.position.set(x, y, z); s.add(m); };
  light(0xffffff, 9, 7, 0.1, 4, 0, 6.4, 0);       // softbox overhead
  light(0xffffff, 14, 0.25, 5, 0.25, -5.5, 2.5, 2); // strip left
  light(0xffffff, 10, 0.25, 5, 0.25, 5.5, 2.2, -1.5); // strip right
  light(0xffe6c9, 4, 4, 3, 0.1, 2.5, 1, 6.8);     // warm card in front-right
  light(0xc9d4ff, 4, 4, 3, 0.1, -3, 0.5, -6.8);   // cool card behind
  const pm = new THREE.PMREMGenerator(renderer), rt = pm.fromScene(s, 0.035);
  pm.dispose(); s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  return rt;
}

const BG_VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const BG_FRAG = `
uniform sampler2D uType; uniform float uTypeAspect, uTime, uHold, uAspect, uScroll, uBlobR, uBand, uBandY; uniform vec2 uBlob, uRes, uShard;
varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
vec3 toLin(vec3 c){ return pow(c, vec3(2.2)); }
void main(){
  vec2 uv = vUv, p = vec2((uv.x - .5) * uAspect, uv.y - .5);
  vec3 paper = vec3(.918, .910, .886) * (1. - .07 * dot(p, p));
  // hairline columns
  float dpx = abs(fract(uv.x * 6.) - .5); dpx = (.5 - dpx) / 6. * uRes.x;
  paper *= 1. - .045 * (1. - smoothstep(.4, 1.4, dpx));
  // light that came through the ice, on the paper below it
  vec2 lq = p - (uShard + vec2(.03, -.36));
  float glow = exp(-(lq.x * lq.x) / .018 - (lq.y * lq.y) / .05);
  vec3 spec = .5 + .5 * cos(6.2831 * (lq.x * 2.4 + vec3(0., .33, .67)));
  paper += glow * (.07 + .04 * uHold) * mix(vec3(1., .96, .9), spec, .35);
  // the type band
  float v = (uv.y - (uBandY - uBand * .5)) / uBand;
  float ink = texture2D(uType, vec2(p.x / uBand / uTypeAspect + uScroll, clamp(v, .002, .998))).a * step(0., v) * step(v, 1.);
  vec3 col = mix(paper, vec3(.075, .072, .07), ink);
  // the violet glow
  vec2 q = p - uBlob; float r = length(q), a = atan(q.y, q.x);
  float wob = (vnoise(vec2(a * 2.2 + 4., uTime * .35)) - .5) * .09 + (vnoise(vec2(a * 7., uTime * .6)) - .5) * .03;
  float R = uBlobR * (1. + wob), inside = smoothstep(R + .0025, R - .0025, r);
  vec3 vio = mix(vec3(.43, .35, .84), vec3(.27, .2, .66), smoothstep(-R, R, q.y));
  vio = mix(vio, vec3(.7, .64, .95), .5 * smoothstep(.2 * R, -R, q.y) * smoothstep(R, .0, abs(q.x)));
  vio = mix(vio, vio * 1.25 + vec3(.06, .05, .1), ink * .8);
  float edge = max(r - R, 0.), rim = exp(-edge * 34.) * (1. - inside);
  float dither = step(.55, hash(floor(uv * uRes / 2.))) * exp(-edge * 90.) * (1. - inside);
  col = mix(col, vio, inside);
  col = mix(col, vec3(1.), clamp(rim * .55 + dither * .5, 0., 1.) * (1. - .85 * ink));
  col += (hash(uv * uRes + fract(uTime * 7.)) - .5) * .014;
  gl_FragColor = vec4(toLin(clamp(col, 0., 1.)), 1.);
  #include <colorspace_fragment>
}`;

export const tile = {
  id: "r10-ice-shard", name: "Ice shard that holds the work", feel: "A chipped block of frosted ice turns slowly over big type and a violet glow, refracting both; press and hold and it thaws clear, turns to face you and shows what is frozen inside.",
  tier: "A", kind: "hold", gl: true, libs: ["three"], tech: "three.js · procedural chipped mesh · MeshPhysicalMaterial transmission, IOR 1.31, dispersion, iridescence · PMREM studio env",
  source: { label: "Daiki Fujita portfolio (idea only)", url: "https://daikifujita.com/" },
  licence: "original code; three.js MIT",
  async mount(host, api) {
    const reduced = api.reduced;
    await document.fonts.load('800 200px "Geist"').catch(() => {});
    const k = api.three({ dpr: 2, fov: 30 });
    const { THREE, renderer, scene, camera } = k;
    renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
    camera.position.set(0, 0, 6.2);
    const env = studioEnv(THREE, renderer); scene.environment = env.texture; api.onDispose(() => env.dispose());

    // --- the page behind: one plane in the scene, so the ice refracts it ---
    const { c: tc, x: tx } = canvas(8, 8); const setFont = () => { tx.font = '800 300px "Geist", sans-serif'; tx.letterSpacing = "-14px"; };
    setFont(); const tw = Math.ceil(tx.measureText(PHRASE).width); tc.width = tw; tc.height = 340;
    setFont(); tx.fillStyle = "#fff"; tx.textBaseline = "alphabetic";
    tx.fillText(PHRASE, 0, 268); tx.fillText(PHRASE, tw, 268);
    const typeTex = texture(THREE, tc, { srgb: false, repeat: true, aniso: 8 }); typeTex.wrapT = THREE.ClampToEdgeWrapping;
    const bgU = { uType: { value: typeTex }, uTypeAspect: { value: tw / 340 }, uTime: { value: 0 }, uHold: { value: 0 }, uAspect: { value: 1 }, uScroll: { value: 0 },
      uBlobR: { value: 0.14 }, uBand: { value: 0.3 }, uBandY: { value: 0.56 }, uBlob: { value: new THREE.Vector2() }, uRes: { value: new THREE.Vector2(1, 1) }, uShard: { value: new THREE.Vector2() } };
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: bgU, vertexShader: BG_VERT, fragmentShader: BG_FRAG, toneMapped: false, depthWrite: false }));
    bg.renderOrder = -1; bg.position.z = -2.2; scene.add(bg);
    api.onDispose(() => typeTex.dispose());

    // --- the shard ---
    const maps = frostMaps(THREE, 7);
    const ice = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, metalness: 0, roughness: 1, roughnessMap: maps.rough, normalMap: maps.normal, normalScale: new THREE.Vector2(1, 1),
      transmission: 0.9, thickness: 1.5, ior: 1.31, attenuationColor: new THREE.Color(0xdfeeff), attenuationDistance: 2.6,
      dispersion: 3, iridescence: 0.55, iridescenceIOR: 1.32, iridescenceThicknessRange: [160, 640],
      clearcoat: 0.7, clearcoatRoughness: 0.12, specularIntensity: 1, envMapIntensity: 1.15,
    });
    const shard = new THREE.Mesh(shardGeometry(THREE, 5), ice);
    const rig = new THREE.Group(), spin = new THREE.Group(); rig.add(spin); spin.add(shard); scene.add(rig);
    // frozen inside: a bevelled four-point spark, opaque, so the transmission pass sees it through the ice
    const st = new THREE.Shape(), R1 = 0.33, R0 = 0.08;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 2, b = a + Math.PI / 4, na = a + Math.PI / 2;
      const P = (ang, rr) => [Math.cos(ang) * rr, Math.sin(ang) * rr];
      if (i === 0) st.moveTo(...P(a, R1));
      st.quadraticCurveTo(...P(b, R0), ...P(na, R1));
    }
    const sparkG = new THREE.ExtrudeGeometry(st, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.035, bevelSegments: 4, curveSegments: 24 }); sparkG.center();
    const spark = new THREE.Mesh(sparkG, new THREE.MeshStandardMaterial({ color: 0xf3efff, roughness: 0.28, metalness: 0.1, emissive: 0x6a52d8, emissiveIntensity: 0.0, envMapIntensity: 1.3 }));
    spark.position.set(0.02, 0.06, 0.08); spark.rotation.z = 0.2; shard.add(spark);
    // a ring of small type around it
    const RING = "GLASS STUDY Nº 4 — HOLD TO THAW — MMXXVI — ";
    const { c: rc, x: rx } = canvas(8, 64); rx.font = '600 34px "Geist Mono", monospace';
    const rw = Math.ceil(rx.measureText(RING).width); rc.width = rw * 2;
    rx.font = '600 34px "Geist Mono", monospace'; rx.fillStyle = "#fff"; rx.textBaseline = "middle"; rx.fillText(RING, 0, 34); rx.fillText(RING, rw, 34);
    const ringTex = texture(THREE, rc, { srgb: false, repeat: true });
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.32, 0.07, 160, 1, true), new THREE.MeshBasicMaterial({ color: 0x151412, alphaMap: ringTex, transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
    ringTex.repeat.set(2, 1); ring.rotation.set(1.28, 0, -0.42); rig.add(ring);
    // a small chip of the same ice in orbit
    const chipG = new THREE.OctahedronGeometry(1, 0); chipG.scale(0.7, 1.15, 0.6);
    const chip = new THREE.Mesh(chipG, new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, transmission: 1, thickness: 1.2, ior: 1.31, dispersion: 8,
      iridescence: 1, iridescenceIOR: 1.4, iridescenceThicknessRange: [250, 700], clearcoat: 1, envMapIntensity: 1.6, flatShading: true }));
    chip.scale.setScalar(0.12); scene.add(chip);
    // flecks of frost drifting round it: tiny twinkling points (additive, no depth write)
    const NF = 70, fr = rng(99), fp = new Float32Array(NF * 3), fs = new Float32Array(NF);
    for (let i = 0; i < NF; i++) { const a = fr() * Math.PI * 2, y = (fr() - 0.5) * 2.4, rr = 1.05 + fr() * 1.1; fp.set([Math.cos(a) * rr, y, Math.sin(a) * rr * 0.6], i * 3); fs[i] = fr(); }
    const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.BufferAttribute(fp, 3)); fg.setAttribute("aSeed", new THREE.BufferAttribute(fs, 1));
    const flecks = new THREE.Points(fg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: { value: 0 }, uPx: { value: renderer.getPixelRatio() }, uHold: { value: 0 } },
      vertexShader: `attribute float aSeed; uniform float uTime, uPx, uHold; varying float vA; varying float vS;
        void main(){ vec3 p = position; float t = uTime * (.15 + aSeed * .2) + aSeed * 40.; p.y += sin(t) * .12; p.xz *= 1. + uHold * .35;
          vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
          vA = pow(.5 + .5 * sin(uTime * (1.2 + aSeed * 2.5) + aSeed * 30.), 6.) * (.35 + .65 * aSeed); vS = aSeed;
          gl_PointSize = (2. + aSeed * 5.) * uPx * (6. / -mv.z); }`,
      fragmentShader: `varying float vA; varying float vS; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float d = length(q);
          float star = max(0., 1. - d) + .6 * max(0., 1. - abs(q.x) * 9.) * max(0., 1. - abs(q.y)) + .6 * max(0., 1. - abs(q.y) * 9.) * max(0., 1. - abs(q.x));
          vec3 tint = mix(vec3(1.), .6 + .4 * cos(6.28 * (vS + vec3(0., .33, .67))), .35);
          gl_FragColor = vec4(tint * star * vA, 1.); }` }));
    rig.add(flecks);

    // --- DOM: frame, cursor ring with progress, caption ---
    host.insertAdjacentHTML("beforeend", `
      <div class="ui"><span>Glass study Nº 4</span><span class="mid"><i>Work</i><i>Index</i></span><span>Contact</span></div>
      <div class="foot"><span class="where">Objects in cold light — Bergen</span>
        <span class="seg"><b class="on">Frost</b><b>Thaw</b></span><span class="hint">Hold anywhere</span></div>
      <div class="cap"><em>Frozen inside · Nº 04</em><strong>North Spark</strong><small>Identity, 2026</small></div>
      <div class="cur" aria-hidden="true"><svg viewBox="0 0 64 64"><circle class="tr" cx="32" cy="32" r="27"/><circle class="pg" cx="32" cy="32" r="27"/></svg><i></i><span>Hold<br>to thaw</span></div>`);
    host.tabIndex = 0; host.setAttribute("role", "img"); host.setAttribute("aria-label", "A frosted ice shard over the words Cold light, held still. Press and hold to thaw it.");
    const cur = host.querySelector(".cur"), pg = host.querySelector(".pg"), cap = host.querySelector(".cap"), segs = host.querySelectorAll(".seg b");
    const LEN = 2 * Math.PI * 27; pg.style.strokeDasharray = LEN;

    let holding = false, prog = 0, open = false, cx = 0, cy = 0, w = 1, h = 1;
    const press = (on) => { holding = on; host.classList.toggle("holding", on); };
    api.on(host, "pointerdown", (e) => { if (e.button === 0) { press(true); try { host.setPointerCapture(e.pointerId); } catch (_) {} } });
    api.on(host, "pointerup", () => press(false)); api.on(host, "pointercancel", () => press(false)); api.on(window, "blur", () => press(false));
    api.on(host, "keydown", (e) => { if (e.code === "Space" || e.code === "Enter") { e.preventDefault(); press(true); } });
    api.on(host, "keyup", (e) => { if (e.code === "Space" || e.code === "Enter") press(false); });
    api.on(host, "contextmenu", (e) => e.preventDefault());

    const resize = () => {
      w = host.clientWidth; h = host.clientHeight; const aspect = w / Math.max(1, h);
      const vh = 2 * Math.tan((camera.fov * Math.PI) / 360) * (camera.position.z - bg.position.z);
      bg.scale.set(vh * aspect, vh, 1); bgU.uAspect.value = aspect; bgU.uRes.value.set(w, h);
      rig.scale.setScalar(Math.min(1, aspect * 0.78) * (h < 420 ? 0.92 : 1));
      bgU.uBand.value = aspect < 0.8 ? 0.17 : 0.3;
      host.classList.toggle("small", w < 640);
    };
    resize(); const ro = new ResizeObserver(resize); ro.observe(host); api.onDispose(() => ro.disconnect());

    const qIdle = new THREE.Quaternion(), qFace = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.1, -0.22, 0.06)), qTilt = new THREE.Quaternion();
    const e1 = new THREE.Euler(), wp = new THREE.Vector3(); let tilt = { x: 0, y: 0 }, idleT = reduced ? 1.4 : 0, scroll = 0;
    api.loop((t, dt) => {
      const ease = reduced ? 30 : 1;
      prog = clamp(prog + (holding ? dt / 1.5 : -dt / 0.95) * (reduced ? 3 : 1));
      if (prog >= 1 && !open) { open = true; host.classList.add("open"); segs[0].classList.remove("on"); segs[1].classList.add("on"); }
      if (prog < 0.6 && open) { open = false; host.classList.remove("open"); segs[1].classList.remove("on"); segs[0].classList.add("on"); }
      const c = smooth(prog);
      if (!reduced) idleT += dt * (1 - 0.85 * c);
      // idle tumble, pointer tilt, then turn to face the viewer as it thaws
      e1.set(0.35 * Math.sin(idleT * 0.23) + idleT * 0.05, idleT * 0.19, 0.28 * Math.sin(idleT * 0.17 + 1)); qIdle.setFromEuler(e1);
      const pt = api.pointer, tx0 = pt.active ? (pt.ny - 0.5) * 0.55 : 0, ty0 = pt.active ? (pt.nx - 0.5) * 0.8 : 0;
      tilt.x = damp(tilt.x, tx0, 3, dt); tilt.y = damp(tilt.y, ty0, 3, dt);
      qTilt.setFromEuler(e1.set(tilt.x, tilt.y, 0));
      spin.quaternion.copy(qIdle).slerp(qFace, smooth(c)); spin.quaternion.premultiply(qTilt);
      rig.position.y = 0.05 + 0.16 * c + (reduced ? 0 : Math.sin(t * 0.6) * 0.035);
      // frost -> clear
      ice.roughness = 1 - 0.95 * c; ice.normalScale.setScalar(1 - 0.72 * c); ice.transmission = 0.88 + 0.12 * c;
      ice.thickness = 1.5 - 0.5 * c; ice.dispersion = 3 + 3 * c; ice.iridescence = 0.55 + 0.3 * c;
      spark.material.emissiveIntensity = 0.35 * c;
      ring.rotation.y += reduced ? 0 : dt * 0.12; ring.material.opacity = 0.85 - 0.6 * c;
      flecks.material.uniforms.uTime.value = reduced ? 3 : t; flecks.material.uniforms.uHold.value = c;
      const intro = reduced ? 1 : clamp(t / 1.6), io = 1 - Math.pow(1 - intro, 3);   // the shard arrives: grows in and settles
      spin.scale.setScalar(0.82 + 0.18 * io); spin.position.y = (1 - io) * -0.25;
      const ca = reduced ? 1.2 : t * 0.45; chip.position.set(Math.cos(ca) * 1.75, 0.95 + Math.sin(ca * 1.3) * 0.12, Math.sin(ca) * 0.9); chip.rotation.set(t * 0.7, t * 0.5, 0);
      // background: marquee, glow follows the shard on screen and floods out on thaw
      scroll += reduced ? 0 : dt * (0.035 - 0.025 * c); bgU.uScroll.value = scroll; bgU.uTime.value = reduced ? 0 : t; bgU.uHold.value = c;
      shard.getWorldPosition(wp); wp.project(camera);
      const sx = wp.x * 0.5 * bgU.uAspect.value, sy = wp.y * 0.5;
      bgU.uShard.value.set(sx, sy);
      bgU.uBlob.value.set(sx - 0.17 + 0.17 * c, sy + 0.08 - 0.08 * c);
      bgU.uBlobR.value = 0.11 + 0.035 * Math.sin(t * 0.8) * (reduced ? 0 : 1) + c * c * Math.max(1.1, bgU.uAspect.value * 0.75);
      // cursor ring
      const tgx = pt.active ? pt.x : w * 0.5 - Math.min(w, h) * 0.3, tgy = pt.active ? pt.y : h * 0.36;
      cx = damp(cx || tgx, tgx, 14 * ease, dt); cy = damp(cy || tgy, tgy, 14 * ease, dt);
      cur.style.transform = `translate3d(${cx}px, ${cy}px, 0) scale(${1 + 0.25 * c})`;
      pg.style.strokeDashoffset = (1 - prog) * LEN;
      host.classList.toggle("deep", c > 0.3);
      renderer.render(scene, camera);
    });
    return () => { maps.normal.dispose(); maps.rough.dispose(); ringTex.dispose(); };
  },
};

export const mount = (el, opts = {}) => run(tile, el, { ...opts, css: [new URL("./r10-ice-shard.css", import.meta.url).href] });
