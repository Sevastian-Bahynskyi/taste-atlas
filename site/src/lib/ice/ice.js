// The Round 10 shard. It arrives as the average page: flat grey filling the frame, because the camera is right up against
// one face of the ice with that page frozen into it. Cracks run out from where you hold, the camera breaks away, and the
// shard hangs before the wordmark. Held again it thaws, and the sites the skill built are inside.
import * as THREE from "three";
import { onFrame, reduced } from "../motion.js";
import { rng, noise3, fbm, clamp, smooth, damp, canvas } from "./kit-show.js";
import entries from "../../data/builds.json";

function shardGeometry(seed, { N = 38, half = [0.62, 0.86, 0.5], round = 0.075, chips = 12, bite = 1 } = {}) {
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
function frostMaps(seed, S = 256) {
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
    const o = (y * S + x) * 4; R[o] = (1 - clamp((f2 - f1) / 0.034)) * 255; // distance to the crack, so the shader can draw it sharp at any size
     R[o + 1] = rough * 255; R[o + 2] = 255; R[o + 3] = 255;
  }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const h = (xx, yy) => H[((yy + S) % S) * S + ((xx + S) % S)];
    const dx = (h(x + 1, y) - h(x - 1, y)) * 2.2, dy = (h(x, y + 1) - h(x, y - 1)) * 2.2, l = Math.hypot(dx, dy, 1);
    const o = (y * S + x) * 4; Nn[o] = (-dx / l * 0.5 + 0.5) * 255; Nn[o + 1] = (dy / l * 0.5 + 0.5) * 255; Nn[o + 2] = (1 / l * 0.5 + 0.5) * 255; Nn[o + 3] = 255;
  }
  const mk = (data) => { const { c, x } = canvas(S, S); x.putImageData(new ImageData(data, S, S), 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
  return { normal: mk(Nn), rough: mk(R) };
}

// A small studio to light the ice: a soft top box, two strip lights, a warm and a cool card. Rendered once into PMREM.
function studioEnv(renderer) {
  const s = new THREE.Scene(), box = new THREE.BoxGeometry(1, 1, 1);
  const room = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: 0x373c50, side: THREE.BackSide })); room.scale.set(14, 9, 14); room.position.y = 2; s.add(room);
  const light = (hex, k, sx, sy, sz, x, y, z) => { const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k) })); m.scale.set(sx, sy, sz); m.position.set(x, y, z); s.add(m); };
  light(0xffffff, 9, 7, 0.1, 4, 0, 6.4, 0);       // softbox overhead
  light(0xffffff, 14, 0.25, 5, 0.25, -5.5, 2.5, 2); // strip left
  light(0xffffff, 10, 0.25, 5, 0.25, 5.5, 2.2, -1.5); // strip right
  light(0xffd7b1, 3, 4, 3, 0.1, 2.5, 1, 6.8);     // warm card in front-right
  light(0x85cbff, 6, 4, 3, 0.1, -3, 0.5, -6.8);   // cool card behind
  const pm = new THREE.PMREMGenerator(renderer), rt = pm.fromScene(s, 0.035);
  pm.dispose(); s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  return rt;
}

const BG_VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const BG_FRAG = `
uniform sampler2D uText; uniform float uTime, uThaw, uAspect, uEnter, uUp; uniform vec2 uRes;
varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
// the universe's star colours: bone (elements), gold (styles), cyan (effects)
vec3 starCol(float t){ return t < .55 ? vec3(.97, .945, .894) : t < .8 ? vec3(1., .772, .431) : vec3(.435, .839, 1.); }
float stars(vec2 px, float cell, float keep, float sharp){
  vec2 g = px / cell, id = floor(g), f = fract(g) - .5; float h = hash(id);
  if (h < keep) return 0.;
  vec2 o = (vec2(hash(id + 3.1), hash(id + 7.7)) - .5) * .7; float d = length(f - o) * cell;
  float s = (h - keep) / (1. - keep);
  return exp(-d * d / (sharp * (.35 + 1.4 * s))) * (.25 + .75 * s * s) * (.55 + .45 * sin(uTime * (.7 + 2.4 * hash(id + 1.3)) + h * 40.));
}
void main(){
  vec2 px = vUv * uRes, p = vec2((vUv.x - .5) * uAspect, vUv.y - .5 - uUp);
  vec3 col = vec3(.043, .043, .047);
  // a faint galaxy lane behind the shard
  float lane = dot(p, normalize(vec2(.42, 1.))) + .08 * sin(p.x * 3.1 + 1.3);
  float dust = exp(-lane * lane * 9.) * (.55 + .45 * vnoise(p * 7. + 3.)) * (.7 + .3 * vnoise(p * 23.));
  col += vec3(.05, .046, .052) * dust;
  // stars at two scales, a few in each family colour
  vec2 sp = (px - uRes * .5) * (1. + uEnter * .16) + vec2(uTime * .9, uTime * .32);
  vec2 g1 = floor(sp / 16.), g2 = floor(sp / 47.);
  col += starCol(hash(g1 + 9.2)) * stars(sp, 16., .65, .9) * (.55 + .6 * dust);
  col += starCol(hash(g2 + 4.4)) * stars(sp + 7., 47., .75, 1.6) * 1.1;
  float halo = exp(-dot(p,p) * 9.);
  col += vec3(.12,.22,.35) * halo * (.7 + .45 * dust + uThaw * .45);
  if (uAspect < .9) {
    vec2 beam = p - vec2(.035, .02);
    float d = dot(beam, normalize(vec2(.6, 1.)));
    col += vec3(.48,.68,.86) * exp(-d * d * 310. - dot(beam,beam) * 72.) * (1. - uThaw);
  }
  col += vec3(.18,.1,.065) * exp(-12. * dot(p + vec2(.23,.18), p + vec2(.23,.18)));
  vec2 title = (vUv - .5 - vec2(0., uUp)) / vec2(.945, min(.28, uAspect * .18)) + .5;
  if (uAspect < .9) {
    float y = vUv.y - .5 - uUp, row = sign(y);
    float h = min(.13, uAspect * .29);
    float gap = min(.19, uAspect * .42);
    title.x = (vUv.x - .5) / .94 + .5;
    title.y = .5 + row * .5 * clamp((abs(y) - gap) / h, .001, .999);
  }
  float ink = texture2D(uText, clamp(title, 0., 1.)).a;
  col = mix(col, vec3(.965,.948,.91), ink * (.98 - .52 * uThaw) * smoothstep(.30,.60,uEnter));
  col += (hash(px) - .5) * .028;
  gl_FragColor = vec4(pow(max(col, vec3(0.)), vec3(2.2)), 1.);
  #include <colorspace_fragment>
}`;

// TASTE and ATLAS stand apart, and the ice hangs in the room between them: beside each other on a wide screen, one above the
// other on a tall one. Nothing of the name is ever behind the ice.
const WORD = 0.335;                       // a word's share of the width on a wide screen
function wordmark(portrait) {
  const { c, x } = canvas(2048, portrait ? 2048 : 512);
  x.font = portrait ? '870 320px "Anybody", sans-serif' : 'condensed 870 320px "Anybody", sans-serif';
  x.fillStyle = "#fff";
  const h = portrait ? 1024 : 512, w = portrait ? c.width : c.width * WORD;
  [["TASTE", 0, h], ["ATLAS", portrait ? 0 : c.width - w, portrait ? 2 * h : h]].forEach(([text, left, foot]) => {
    const m = x.measureText(text);
    x.save();
    x.translate(left + 16, foot - 12);
    x.scale((w - 32) / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight), (h - 24) / m.actualBoundingBoxAscent);
    x.fillText(text, m.actualBoundingBoxLeft, 0);
    x.restore();
  });
  return new THREE.CanvasTexture(c);
}

// The page frozen on the front face: painted as if projected from where the camera first stood, so at the start it is
// exactly the flat page, and it stays on the ice when the camera leaves. Cracks open outwards from the hold point.
const FROZEN = `
  vec2 nd = vStart.xy / ((uStand - vStart.z) * uTan);
  float rim = max(abs(nd.x), abs(nd.y));
  float onFace = smoothstep(.0, .25, vStartN.z) * mix(1., smoothstep(1.02, .74, rim), min(uAway * 5., 1.));
  float line = texture2D(roughnessMap, vRoughnessMapUv).r, crack = .8 * smoothstep(.82, .94, line) + .20 * smoothstep(.3, .9, line);
  float away = length((nd - uHit) * vec2(uTan.x / uTan.y, 1.)), open = uCrack > 0. ? smoothstep(uCrack * 2.7, uCrack * 2.7 - .5, away) : 0.;
  vec3 page = texture2D(uPage, clamp((nd + normal.xy * .06 * open) * .5 + .5, .002, .998)).rgb;
  float keep = onFace * mix(mix(1., .66, open), .30 * (.55 + .45 * smoothstep(.2, .9, normal.z)), uAway) * (1. - uThaw);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, page, uFlat > .5 ? max(keep, 1. - open - uAway) : keep);
  gl_FragColor.rgb += vec3(.62,.84,1.) * crack * open * onFace * (1. - uAway) * .75;
`;

// Inside the ice: the sites this skill built, nine pictures on one sheet.
async function gallery() {
  const { c, x } = canvas(1536, 1920), pics = await Promise.all(entries.slice(0, 9).map(async (b) => { const img = new Image(); img.src = `./doors/${b.slug}.webp`; try { await img.decode(); return img; } catch { return null; } }));
  const good = pics.filter(Boolean);
  if (good.length) for (let i = 0; i < 9; i++) x.drawImage(good[i % good.length], 0, 0, 640, 800, (i % 3) * 512, Math.floor(i / 3) * 640, 512, 640);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapT = THREE.RepeatWrapping;
  return map;
}

// Cast through the uneven face onto three strips inside the block. Keeping this in the
// physical material clips the pictures to the chips and leaves the studio reflections intact.
const INTERIOR = `
  vec2 posInIce = (vWorldPosition.xy - uCentre) / uSize;
  vec2 film = posInIce - normal.xy * (.18 - .15 * uThaw);
  film = mat2(.989, .148, -.148, .989) * film;
  float col = floor(film.x / .69 + 1.5);
  vec2 cell = vec2(film.x / .69 + 1.5, film.y / .8625 + .5);
  cell.y += col == 1. ? -uFilm : .55 * uFilm + col * .32 - .36;
  vec2 edge = abs(fract(cell) - .5);
  float mask = 1. - smoothstep(.478, .49, max(edge.x, edge.y));
  vec3 art = texture2D(uGallery, vec2(clamp(cell.x / 3., .001, .999), (cell.y + 1.) / 3.), 5. * (1. - uThaw)).rgb;
  float front = smoothstep(.12, .85, normal.z);
  float glint = pow(1. - abs(normal.z), 2.) + .42 * pow(max(0., dot(normal, normalize(vec3(-.6,.4,.7)))), 6.);
  totalDiffuse += vec3(.32,.65,1.) * (glint + .06 * material.roughness) * (1. - uThaw);
  float reveal = mix(.14, .91, uThaw) * front;
  totalDiffuse = mix(totalDiffuse, art * mask * 1.2, reveal);
  float vein = smoothstep(.72, .90, texture2D(roughnessMap, vRoughnessMapUv).r);
  float sweep = 1. - smoothstep(.0, .35, abs(posInIce.y + .26 * posInIce.x - (uThaw * 2.6 - 1.3)));
  totalDiffuse += vec3(.44,.8,1.) * (sweep * (.08 + vein * 3.) + .065 * vein);
`;

function create(host, map, page) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, .1, 40);
  camera.position.z = 6.2;
  const env = studioEnv(renderer);
  scene.environment = env.texture;
  const maps = frostMaps(7);
  const u = {
    uText: { value: null }, uGallery: { value: map }, uTime: { value: 0 }, uEnter: { value: 1 },
    uThaw: { value: 0 }, uFilm: { value: 0 }, uCentre: { value: new THREE.Vector2() }, uSize: { value: 1 },
    uAspect: { value: 1 }, uRes: { value: new THREE.Vector2() },
    uPage: { value: new THREE.CanvasTexture(page()) }, uFlat: { value: 1 }, uCrack: { value: 0 }, uUp: { value: 0 }, uAway: { value: 0 }, uHit: { value: new THREE.Vector2() }, uStand: { value: 1.5 }, uTan: { value: new THREE.Vector2(1, 1) }, uK: { value: 1 },
  };
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: u, vertexShader: BG_VERT, fragmentShader: BG_FRAG, toneMapped: false, depthWrite: false,
  }));
  bg.position.z = -2.2;
  scene.add(bg);
  const ice = new THREE.MeshPhysicalMaterial({
    roughnessMap: maps.rough, normalMap: maps.normal, transmission: .9, thickness: 1.5, ior: 1.31,
    attenuationColor: new THREE.Color(0xdfeeff), attenuationDistance: 2.6, dispersion: 3,
    iridescence: .55, iridescenceIOR: 1.32, iridescenceThicknessRange: [160, 640],
    clearcoat: .7, clearcoatRoughness: .12, envMapIntensity: 1.15,
  });
  ice.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = "uniform float uK; varying vec3 vStart, vStartN;\n" + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vStart = position * uK; vStartN = normal;");
    shader.fragmentShader = `uniform sampler2D uGallery, uPage; varying vec3 vStart, vStartN;
      uniform float uThaw, uFilm, uSize, uFlat, uCrack, uAway, uStand; uniform vec2 uCentre, uHit, uTan;
      ` + shader.fragmentShader.replace("#include <transmission_fragment>", "#include <transmission_fragment>\n" + INTERIOR).replace("#include <dithering_fragment>", FROZEN + "\n#include <dithering_fragment>");
  };
  const shard = new THREE.Mesh(shardGeometry(5), ice);
  scene.add(shard);
  const chip = new THREE.OctahedronGeometry(1);
  const fragments = Array.from({ length: 5 }, () => {
    const mesh = new THREE.Mesh(chip, new THREE.MeshPhysicalMaterial({
      transmission: 1, thickness: .85, ior: 1.31, dispersion: 7, roughness: .08,
      clearcoat: 1, iridescence: 1, flatShading: true, envMapIntensity: 2.2, emissive: 0x242e42,
    }));
    scene.add(mesh);
    return mesh;
  });
  let portrait, size, stand, dirty = true;
  const TAN = Math.tan(camera.fov * Math.PI / 360), FAR = camera.position.z;
  const resize = () => {
    const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight), a = w / h;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(1700000 / (w * h))));
    renderer.setSize(w, h, false);
    camera.aspect = a;
    camera.updateProjectionMatrix();
    const vh = 2 * Math.tan(camera.fov * Math.PI / 360) * (FAR - bg.position.z);
    bg.scale.set(vh * a, vh, 1);
    u.uAspect.value = a;
    u.uRes.value.set(w, h);
    if (portrait !== (a < .9)) {
      portrait = a < .9;
      u.uText.value?.dispose();
      u.uText.value = wordmark(portrait);
    }
    // The ice fills the room between the words; everything stands a little above the middle, with the command below.
    size = Math.min(1.03, a * (portrait ? 1.6 : 0.62), portrait ? 0.68 : 2);
    // Where the camera first stands: near enough that the front face covers the frame, whatever its shape.
    stand = .5 * size + Math.min(.86 * size / (2 * TAN * a), 1.25 * size / (2 * TAN));
    u.uK.value = size; u.uStand.value = stand; u.uTan.value.set(TAN * a, TAN);
    if (u.uPage.value.image !== page()) u.uPage.value.image = page();
    u.uPage.value.needsUpdate = true;
    dirty = true;
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();
  let time = 0, film = 0, x = 0, y = 0, last, lastA;
  const face = new THREE.Quaternion().setFromEuler(new THREE.Euler(.06, -.1, -.035));
  return {
    draw(dt, approach, thaw, pointer, hit, footer) {
      // As the footer rises, keep the name and the ice centred in the space left above the command.
      const lift = (portrait ? .09 : .075) - footer / 2;
      if (reduced && !dirty && thaw === last && approach === lastA && lift === u.uUp.value) return;
      u.uUp.value = lift;
      last = thaw; lastA = approach; dirty = false;
      if (!reduced) {
        time += dt * (1 - .8 * thaw);
        film += dt * .28 * thaw;
        x = damp(x, pointer.x, 4, dt);
        y = damp(y, pointer.y, 4, dt);
      }
      // First it cracks (uCrack), then it gives way and the camera is thrown back (away).
      const crack = clamp(approach / .52), away = 1 - Math.pow(1 - smooth(clamp((approach - .40) / .60)), 1.6);
      const k = size * (1 + .13 * thaw) * Math.max(.4, 1 - 1.8 * footer);
      camera.position.z = Math.exp(Math.log(stand + .05 * crack) * (1 - away) + Math.log(FAR) * away);
      u.uCrack.value = crack * crack * (3 - 2 * crack); u.uAway.value = smooth(clamp(away * 1.4)); u.uFlat.value = away < .02 ? 1 : 0;
      if (hit) u.uHit.value.set(hit.x, hit.y);
      shard.scale.setScalar(k);
      // It leaves the frame face on, then sways: mostly the side with the frozen page towards you.
      const up = u.uUp.value * 2 * TAN * FAR * away;
      shard.position.y = up + .035 * Math.sin(time * .62) * away;
      shard.rotation.set((.16 * Math.sin(time * .32 + .6) + .10 + y) * away, (.40 + .34 * Math.sin(time * .21) + x) * away, .12 * Math.cos(time * .27) * away);
      shard.quaternion.slerp(face, thaw);
      ice.roughness = .96 - .88 * thaw;
      ice.normalScale.setScalar(1 - .78 * thaw);
      ice.transmission = .9 + .1 * thaw;
      ice.thickness = 1.5 - .5 * thaw;
      ice.dispersion = 3 + 3 * thaw;
      ice.iridescence = .55 + .3 * thaw;
      u.uTime.value = time; u.uThaw.value = thaw; u.uEnter.value = approach;
      u.uFilm.value = film; u.uSize.value = k; u.uCentre.value.set(0, shard.position.y);
      fragments.forEach((f, i) => {
        const a = i * 2.4 + time * (.06 + .013 * i);
        const r = (1.14 + i * .05 + .15 * thaw) * k;
        f.position.set(Math.sin(a + .42) * r, up + Math.cos(a + .42) * r * .88, Math.cos(a) * .46);
        const s = k * [.072, .025, .04, .055, .024][i];
        f.scale.set(s, s * 1.45, s * .75);
        f.rotation.set(a * 3, a * 5, a);
      });
      renderer.render(scene, camera);
    },
    canvas: renderer.domElement,
    dispose() {
      ro.disconnect();
      for (const mesh of [shard, bg, ...fragments]) mesh.material.dispose();
      for (const res of [chip, u.uPage.value, shard.geometry, bg.geometry, env, map, maps.rough, maps.normal, u.uText.value]) res.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}

/**
 * host: the button the ice lives in. page(): the canvas of the average page. push(dtSeconds): called while someone holds
 * before the ice is free, to carry them out; freed(seconds): glide on to the finished picture.
 */
export function mountIce(host, { page, push, freed, webgl = true }) {
  const hint = host.querySelector(".uni-hold");
  const pointer = { x: 0, y: 0 }, hit = { x: 0, y: 0 };
  let gl, near = false, loading = false, dropTimer, holding = false, progress = 0, approach = 0, shown = false, footer = 0;
  const free = () => approach >= .97;
  const says = () => { const t = free() ? (progress < 1 ? "Hold to thaw" : latched ? "Press to freeze" : "Release to freeze") : "Hold or scroll to break out"; if (hint.textContent !== t) hint.textContent = t; };
  const release = () => { holding = false; };
  // A press (keyboard, switch, screen reader) does what a hold does, without holding: out of the ice, then thaw or freeze.
  let latched = false;
  const press = () => { if (!free()) freed(2.6); else latched = !latched; };
  const reset = () => {
    release(); latched = false;
    progress = 0;
    pointer.x = pointer.y = 0;
    host.dataset.cursor = "Hold";
    says();
    host.style.setProperty("--thaw", 0);
  };
  host.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || !e.isPrimary || host.disabled) return;
    host.setPointerCapture(e.pointerId);
    holding = true;
    if (approach < .1) { const r = host.getBoundingClientRect(); hit.x = (e.clientX - r.left) / r.width * 2 - 1; hit.y = 1 - (e.clientY - r.top) / r.height * 2; }
  });
  host.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    pointer.x = (e.clientX / innerWidth - .5) * .65;
    pointer.y = (e.clientY / innerHeight - .5) * .42;
  });
  host.addEventListener("pointerleave", () => { pointer.x = pointer.y = 0; });
  for (const event of ["pointerup", "pointercancel", "lostpointercapture", "blur"]) host.addEventListener(event, release);
  host.addEventListener("contextmenu", (e) => e.preventDefault());
  host.addEventListener("keydown", (e) => { if (e.key !== " " && e.key !== "Enter") return; e.preventDefault(); holding = true; });
  host.addEventListener("keyup", (e) => { if (e.key !== " " && e.key !== "Enter") return; release(); if (progress < 1 || latched) press(); });   // let go early: it was a press, not a hold
  host.addEventListener("click", (e) => { if (e.detail === 0) press(); });
  window.addEventListener("blur", release);
  document.addEventListener("visibilitychange", release);

  const update = () => {
    // The grey page under it is the same picture, so it can simply be there or not.
    if (gl) gl.canvas.style.visibility = approach > 0 ? "visible" : "hidden";
    host.disabled = !shown;
    host.classList.toggle("is-out", approach > .5);
    says();
  };
  if (!webgl) host.classList.add("no-gl");
  async function prepare() {
    if (!webgl || !near || gl || loading) return;
    loading = true;
    try {
      const map = await gallery();
      if (!near) { map.dispose(); return; }
      gl = create(host, map, page);
      gl.draw(0, Math.max(.01, approach), 0, pointer, hit, footer);
      host.prepend(gl.canvas);
      update();
    } catch {
      gl?.dispose();
      gl = null;
      host.classList.add("no-gl");
      update();
    } finally { loading = false; }
  }
  new IntersectionObserver(([entry]) => {
    near = entry.isIntersecting;
    clearTimeout(dropTimer);
    if (near) {
      if ("requestIdleCallback" in window) requestIdleCallback(prepare, { timeout: 400 });
      else setTimeout(prepare, 0);
    } else {
      reset();
      dropTimer = setTimeout(() => { gl?.dispose(); gl = null; update(); }, 1200);
    }
  }, { rootMargin: "400px 0px" }).observe(host);

  let visible = false, pushed = false;
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) reset();
  }).observe(host);
  onFrame((now, ms) => {
    if (!visible || !shown) return;
    const dt = clamp(ms / 1000, 0, .05), prev = progress, out = free();
    if (holding && !out) { push(dt); pushed = true; }
    if (out && pushed) { pushed = false; freed(); }
    if (!holding && !out) pushed = false;
    if (!gl || !approach) return;
    progress = !out ? 0 : reduced ? Number(holding || latched) : clamp(progress + dt * (holding || latched ? 1 / 1.25 : -1 / 2.2));
    if (prev !== progress) {
      host.style.setProperty("--thaw", progress.toFixed(3));
      if (!prev || !progress) host.dataset.cursor = progress ? "" : "Hold";
    }
    says();
    gl.draw(dt, approach, smooth(progress), pointer, hit, footer);
  });
  return {
    /** on: the button is on stage (from the grey page on). value: 0 flat page .. 1 free of the ice. */
    enter(value, on, foot) { footer = foot; if (value !== approach || on !== shown) { approach = value; shown = on; update(); } },
    reset,
  };
}
