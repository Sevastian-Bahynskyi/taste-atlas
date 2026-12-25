// The hall: 62 x 17 x 14 metres of salt, 480 chairs, 480 lamps behind 480 blocks. Everything in it is lit by the lamps you see.
//
//   const h = mount(el, { capture? });
//   h.go(3.4)            state 0…6, eased: 0 full house · 1 over the heads · 2 one block · 3 shutter · 4 the note · 5 play · 6 empty
//   h.strike(lamp, T)    the lamp flares and fades over T seconds, and its light runs down the hall like the sound does
//   h.crowd(n)  h.lamps(set, yours)  h.pick(x, y) → lamp  h.frame(s)  h.destroy()
//
// How the light works: the wall holds a 24 x 20 texture of lamp levels. A block's own glow is marched through the rock behind its face;
// floor, roof, walls, chairs and people sum that same texture as 24 soft area lights. So one number per lamp lights the whole room.
// How the note works: sound in a box bounces like light between mirrors, so every reflection is a straight line from a mirrored source.
// 45 of them are summed per pixel; the bright front is where the sound is now.
import { THREE, createStage, roundedBox, lens, smooth, clamp, lerp, rng } from "../../../techniques/recipes/scenes/_stage.js";
import { NOISE, ROCK, THROUGH, GREY } from "./salt.glsl.js";
import { place, lampAt, SEATS, COLS, ROWS } from "./season.js";

const W = 17, H = 14, L = 62, BW = W / COLS, BH = H / ROWS, KERF = 0.05, FRONT = 15, PITCH = 0.98, SOUND = 343;
const seatX = (col) => (col - 11.5) * 0.56 + Math.sign(col - 11.5) * 0.75, seatZ = (row) => FRONT + row * PITCH;

const num = (x) => x.toFixed(4); // a JS number as a GLSL float
const LAMPS = `uniform sampler2D lamps, rock; uniform float patches[24]; uniform float bounce, noteT, noteK; uniform vec3 noteAt;`;
/** What arrives at a point from the whole wall: 6 x 4 patches, each a soft square lamp. */
const ROOM = `const vec3 GLOW = vec3(1., .82, .69);
vec3 room(vec3 p, vec3 n, float wrap){ float e = 0.; for (int i = 0; i < 24; i++) { vec3 q = vec3((mod(float(i), 6.) + .5) * ${num(W / 6)} - ${num(W / 2)}, (floor(float(i) / 6.) + .5) * 3.5, .3), d = q - p; float r2 = dot(d, d) + 1.2; vec3 l = d / sqrt(r2); e += patches[i] * max(0., (dot(n, l) + wrap) / (1. + wrap)) * max(0., -l.z) / r2; } return GLOW * e * 9. + bounce * vec3(1., .79, .66) * exp(-p.z / 30.); }`;
/** The note. Mirrored copies of the source stand in for reflections; noteT is metres travelled, so nothing here knows about seconds. */
const NOTE = `vec3 note(vec3 p){ if (noteK <= 0.) return vec3(0.); vec3 c = vec3(0.);
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) for (int k = 0; k < 5; k++) { float fi = float(i), fk = float(k), odd = mod(abs(fi), 2.), z = k == 0 ? noteAt.z : k == 1 ? -noteAt.z : k == 2 ? 124. - noteAt.z : k == 3 ? 124. + noteAt.z : -124. + noteAt.z;
    vec3 s = vec3(fi * ${num(W)} + (odd > .5 ? -noteAt.x : noteAt.x), j == 0 ? noteAt.y : j < 0 ? -noteAt.y : ${num(2 * H)} - noteAt.y, z); float d = distance(p, s), x = noteT - d; if (x < -1.) continue;
    float order = abs(fi) + abs(float(j)) + (k == 0 ? 0. : k < 3 ? 1. : 2.), a = pow(.8, order) / (1. + d * .022); float w = .06 + d * .005, front = exp(-x * x / w), tail = exp(-max(0., x) / 3.6) * smoothstep(-.2, .3, x);
    c += a * (front * vec3(2.3, 2.05, 1.75) + tail * vec3(.58, .42, .31)); }
  c += vec3(.24, .195, .155) * (1. - exp(-noteT / 55.)) * (.75 + .25 * sin(p.z * .35 - noteT * .12)); // after a second the sound is everywhere at once
  return c * noteK; }`;
const VERT = `varying vec3 P, N; void main(){ vec4 w = modelMatrix * vec4(position, 1.); P = w.xyz; N = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;

const BLOCK_V = `attribute vec4 inst; varying vec3 P, N, C; varying float thick, id; void main(){ vec3 q = position; P = q + vec3(inst.xy, inst.z - .6); N = normal; C = vec3(inst.xy, inst.z); thick = inst.w; id = float(gl_InstanceID); gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.); }`;
const BLOCK_F = `varying vec3 P, N, C; varying float thick, id; uniform sampler2D digits; uniform float macro; uniform vec2 digitsAt; ${LAMPS} ${NOISE} ${THROUGH} ${GREY} ${ROOM} ${NOTE}
float lampAt(vec2 p){ return texture2D(lamps, vec2(p.x / ${num(W)} + .5, p.y / ${num(H)})).r; }
vec4 stone(vec2 p){ return texture2D(rock, vec2(p.x / ${num(W)} + .5, p.y / ${num(H)})); }
void main(){
  vec3 V = normalize(P - cameraPosition), n = normalize(N); vec2 e = vec2(.011, 0.);
  vec4 r0 = stone(P.xy); float up = stone(P.xy + e.yx).a - r0.a, side = stone(P.xy + e.xy).a - r0.a; float face = smoothstep(.9, .99, n.z);
  n = normalize(n - face * vec3(side, up, 0.) * mix(1.5, .3, macro));
  vec3 T = refract(V, n, 1. / 1.544); float own = texture2D(lamps, (floor(vec2(C.x / ${num(W)} + .5, C.y / ${num(H)}) * vec2(${num(COLS)}, ${num(ROWS)})) + .5) / vec2(${num(COLS)}, ${num(ROWS)})).r;
  vec2 jig = (hash2(vec2(floor(id + .5), 3.)) - .5) * .24; vec3 lamp = vec3(C.xy + jig, C.z - thick);
  // march in: at every step ask how far the lamp is, and what the rock there does with its light
  vec3 c = vec3(0.); float through0 = 1.;
  for (int i = 0; i < 6; i++) { float s = .015 + float(i) * .05 + .02 * hash(gl_FragCoord.xy + float(i)); vec3 q = P + T * s; vec4 k = stone(q.xy + (1. - face) * (q.z - C.z) * vec2(.7, .6)); float d = distance(q, lamp), glow = own * exp(-d * 3.1) / (d * d + .03) * 1.15;
    float bright = .16 + 1.45 * k.b, seen = exp(-s * 5.5);
    vec3 near = through(d + s, k.g) * glow;
    vec2 b = vec2(${num(BW)}, 0.) * .85; float around = (lampAt(q.xy + b) + lampAt(q.xy - b) + lampAt(q.xy + b.yx) + lampAt(q.xy - b.yx)) * .25; // light that wandered over from next door
    vec3 far = through(1.15, k.g) * around * .55;
    c += (near + far) * bright * grey(k.r) * seen; }
  c *= .30;
  if (macro > .01) { // close up the cleavage appears: panes at three depths that slide against each other as you move
    vec3 g = vec3(0.); float violet = 0.; for (int i = 0; i < 3; i++) { float fi = float(i), s = .010 + fi * .075; vec3 q = P + T * s; vec2 u = (q.xy + (1. - face) * (q.z - C.z) * vec2(.8, .7)) * (2.7 - fi * .55) + fi * 7.3 + id * .37; float a = (hash(vec2(floor(id + .5), fi)) - .5) * .22; u = mat2(cos(a), -sin(a), sin(a), cos(a)) * u; vec4 k = cubes(u), k2 = cubes(u * 3.1 + 4.);
      float lean = k.y * 6.283, pane = .30 + 1.25 * k.y * k.y + .42 * dot(k.zw, vec2(cos(lean), sin(lean))) + .20 * (k2.y - .5); float line = smoothstep(.012, .003, k.x), lip = line * step(.0, dot(k.zw, vec2(.6, -.8))); // a pane's upper edge catches the light, its lower edge loses it
      g += vec3(1., .985, .96) * (max(.12, pane) * (1. - .35 * (line - lip)) + 2.2 * lip * k.y + .5 * smoothstep(.02, 0., k2.x) * step(.82, k2.y)) * (i == 0 ? .52 : i == 1 ? .34 : .22); if (i == 1) violet = smoothstep(.70, .80, noise(P.xy * vec2(1.7, 2.1) + 2.3)) * step(.45, k.y); }
    c *= mix(vec3(1.), g * .92 * mix(vec3(1.), vec3(.55, .60, 1.1), violet * .75), macro); // where potassium lay close by, the crystal turned violet-blue
    vec2 du = (P.xy - digitsAt) / vec2(${num(BW * 3)}, ${num(BH * 3)}) + .5; if (face > .5 && du.x > 0. && du.x < 1. && du.y > 0. && du.y < 1.) { float d0 = texture2D(digits, du).r, d1 = texture2D(digits, du + vec2(.0014, -.002)).r; c = c * (1. + .8 * d0 * macro) + macro * vec3(.55, .47, .38) * own * .5 * d0; c *= 1. - .55 * macro * max(0., d1 - d0); } }
  if (abs(id - 332.) < .5) c *= vec3(.34, .42, 1.55); // number 333 is blue salt, all the way through
  c *= mix(vec3(1.), vec3(.40, .62, 1.75), texture2D(lamps, (floor(vec2(C.x / ${num(W)} + .5, C.y / ${num(H)}) * vec2(${num(COLS)}, ${num(ROWS)})) + .5) / vec2(${num(COLS)}, ${num(ROWS)})).g); // yours
  // edges are thin salt: light leaves there first
  vec2 q2 = abs(P.xy - C.xy) - vec2(${num((BW - KERF) / 2)}, ${num((BH - KERF) / 2)}); float edge = smoothstep(-.05, 0., max(q2.x, q2.y));
  c *= 1. + .55 * edge * face; c *= mix(.62, 1., face);
  vec3 albedo = mix(vec3(.68, .65, .62), vec3(.70, .52, .44), r0.g) * (1. - .6 * r0.r) * (.7 + .5 * r0.b);
  c += albedo * (bounce * vec3(1., .8, .68) * .5 + note(P) * .62 * (.75 + .5 * dot(n, normalize(noteAt - P))) + .0035);
  gl_FragColor = vec4(c, 1.); }`;

/** Side walls and roof: cut by machine, in overlapping shallow scoops. */
const CUT_F = `varying vec3 P, N; ${LAMPS} ${NOISE} ${GREY} ${ROOM} ${NOTE}
float scoop(vec2 u){ u.x += .5 * mod(floor(u.y / .9), 2.) * 1.35; vec2 c = vec2(1.35, .9), id = floor(u / c), f = (u / c - id - .5); f += (hash2(id) - .5) * .16; return dot(f * vec2(1., 1.25), f * vec2(1., 1.25)) * 1.05 + .10 * hash(id); }
float ht(vec2 u){ return scoop(u) * .32 + .20 * fbm(u * 1.1) + .05 * noise(u * 9.); }
void main(){ vec3 n = normalize(N); bool roof = abs(n.y) > .5, back = abs(n.z) > .5; vec2 u = roof ? P.xz : back ? P.xy : P.zy; vec3 tu = roof || back ? vec3(1., 0., 0.) : vec3(0., 0., 1.), tv = roof ? vec3(0., 0., 1.) : vec3(0., 1., 0.);
  float far = smoothstep(6., 45., distance(P, cameraPosition)), e = .02 + .05 * far, h0 = ht(u); vec3 m = normalize(n - (tu * (ht(u + vec2(e, 0.)) - h0) + tv * (ht(u + vec2(0., e)) - h0)) / e * mix(.55, .4, far));
  vec4 k = texture2D(rock, vec2(u.x / 34. + .13, roof ? u.y / 60. : P.y / 14.)); vec3 albedo = mix(vec3(.72, .69, .66), vec3(.72, .54, .45), k.g) * grey(k.r * .55) * (.62 + .6 * k.b);
  vec3 c = albedo * (room(P, m, .18) * .9 + .0022); float grit = step(.993, hash(floor(u * 60.))) * (1. - far); c *= 1. + .9 * grit;
  vec3 w = note(P); c += albedo * w * (.55 + .75 * max(0., dot(m, normalize(noteAt - P + vec3(0., 0., .01))))) ;
  gl_FragColor = vec4(c, 1.); }`;

/** The floor: polished salt. It mirrors the wall, softer the further the light has to come. */
const FLOOR_F = `varying vec3 P, N; uniform sampler2D soft; ${LAMPS} ${NOISE} ${ROOM} ${NOTE} ${THROUGH}
void main(){ vec3 V = normalize(P - cameraPosition), n = normalize(vec3((fbm(P.xz * 1.3) - .5) * .02, 1., (fbm(P.xz * 1.3 + 5.) - .5) * .05)); vec3 r = reflect(V, n); vec3 c = vec3(.24, .225, .215) * (.75 + .5 * fbm(P.xz * 3.)) * (room(P, vec3(0., 1., 0.), 0.) + note(P) * .8 + .002);
  float f = .04 + .96 * pow(1. - max(0., dot(-V, n)), 5.); if (r.z < 0.) { float t = -P.z / r.z; vec2 q = P.xy + r.xy * t; float s = 0.; for (int i = -3; i <= 3; i++) { vec2 u = vec2(q.x / ${num(W)} + .5, (q.y + float(i) * (.1 + t * .014)) / ${num(H)}); if (u.y < 1. && u.x > 0. && u.x < 1.) s += texture2D(soft, vec2(u.x, abs(u.y))).r * smoothstep(.035, .06, u.y); } float worn = .55 + .9 * fbm(P.xz * vec2(2.2, .7)); c += vec3(1., .80, .66) * s / 7. * f * worn * exp(-t * .02) * .7; }
  gl_FragColor = vec4(c, 1.); }`;

/** Chairs, coats, heads, piano. Mostly silhouettes: the light is in front of them, so only their edges answer. */
const DARK_V = `attribute vec3 tint; attribute vec4 seat; varying vec3 P, N, K, E; ${LAMPS} ${ROOM} void main(){ vec4 q = vec4(position, 1.); float s = sin(seat.w), c = cos(seat.w); q.xz = mat2(c, -s, s, c) * q.xz; N = normal; N.xz = mat2(c, -s, s, c) * N.xz; P = q.xyz + seat.xyz; K = tint; vec3 a = P; a.z += .02; E = room(a, normalize(N + vec3(0., .2, -.5)), .4) * smoothstep(.45, 1.3, P.y - seat.y); gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.); }`;
const DARK_F = `varying vec3 P, N, K, E; ${LAMPS} ${NOTE} void main(){ vec3 n = normalize(N), V = normalize(cameraPosition - P); float rim = pow(1. - max(0., dot(n, V)), 2.2), top = .5 + .5 * n.y; vec3 c = K * E * (.9 + 2. * rim) + E * rim * (.3 + .7 * top) * 1.5; vec3 w = note(P); c += (K * .5 + .04) * w * (.25 + rim * 1.4); gl_FragColor = vec4(c + K * .0016, 1.); }`;

// ---- shapes ----------------------------------------------------------------------------------------------------------
function merge(parts) { // [geometry, colour] → one buffer with a colour per vertex
  const P = [], N = [], K = [], c = new THREE.Color(); for (const [g0, col] of parts) { const g = g0.index ? g0.toNonIndexed() : g0; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); c.set(col); for (let i = 0; i < g.attributes.position.count; i++) K.push(c.r, c.g, c.b); }
  return { P, N, K };
}
const at = (g, x, y, z) => g.translate(x, y, z), ball = (r, sx, sy, sz, w = 12, h = 9) => new THREE.SphereGeometry(r, w, h).scale(sx, sy, sz);
function chair() { const k = "#3a2620", b = (w, h, d, x, y, z) => [at(new THREE.BoxGeometry(w, h, d), x, y, z), k]; return merge([b(0.44, 0.035, 0.42, 0, 0.45, 0), b(0.42, 0.3, 0.03, 0, 0.72, 0.21), b(0.03, 0.88, 0.03, -0.2, 0.44, 0.2), b(0.03, 0.88, 0.03, 0.2, 0.44, 0.2), b(0.03, 0.45, 0.03, -0.2, 0.22, -0.18), b(0.03, 0.45, 0.03, 0.2, 0.22, -0.18)]); }
const COATS = ["#4a3a3c", "#5b4a44", "#33343c", "#6b5a50", "#3c2c30", "#77625a", "#2c2f36", "#584048"], HAIR = ["#2c1f1a", "#4d3c30", "#171313", "#7b6f66", "#3f281c", "#4a3a2f", "#221b18", "#5a4636"];
/** Somebody in a coat, seen from behind. Four heads of hair, two scarves, one hat: enough that a crowd is not a pattern. */
function person(v) {
  const coat = "#ffffff", skin = "#9c7566", hair = "#808080", g = [];
  const torso = new THREE.LatheGeometry([[0.19, 0.42], [0.225, 0.55], [0.215, 0.8], [0.225, 1.0], [0.2, 1.09], [0.13, 1.155], [0.065, 1.19], [0.06, 1.24]].map(([r, y]) => new THREE.Vector2(r, y)), 14).scale(1.12, 1, 0.68); torso.computeVertexNormals(); g.push([torso, coat]);
  for (const s of [-1, 1]) g.push([at(ball(0.075, 1, 2.3, 1.05, 8, 7).rotateZ(s * 0.14), s * 0.262, 0.93, -0.02), coat]);
  const y = 1.33; g.push([at(ball(0.092, 0.94, 1.2, 1.08), 0, y, -0.012), skin]);
  if (v === 0) g.push([at(ball(0.102, 0.98, 1.14, 1.08), 0, y + 0.018, 0.008), hair]);                                                                                             // short
  if (v === 1) g.push([at(ball(0.107, 1.0, 1.14, 1.06), 0, y + 0.018, 0.012), hair], [at(ball(0.095, 1.08, 1.45, 0.62), 0, y - 0.1, 0.055), hair]);                                  // to the shoulders
  if (v === 2) g.push([at(ball(0.103, 1.0, 1.12, 1.06), 0, y + 0.016, 0.008), hair], [at(ball(0.045, 1.1, 1, 1), 0, y + 0.085, 0.085), hair], [at(ball(0.1, 1.25, 0.55, 1.05), 0, 1.195, 0), coat]); // bun and scarf
  if (v === 3) g.push([at(ball(0.112, 1.0, 0.95, 1.08), 0, y + 0.045, 0.002), coat], [at(new THREE.CylinderGeometry(0.112, 0.116, 0.05, 14), 0, y + 0.028, 0), coat], [at(ball(0.1, 1.35, 0.6, 1.1), 0, 1.19, 0), coat]); // wool hat
  return merge(g);
}
function piano() {
  const s = new THREE.Shape(); s.moveTo(-1.37, -0.76); s.lineTo(-1.37, 0.76); s.lineTo(-0.35, 0.76); s.bezierCurveTo(0.35, 0.74, 0.25, 0.1, 0.75, -0.02); s.bezierCurveTo(1.25, -0.1, 1.42, -0.3, 1.36, -0.6); s.bezierCurveTo(1.3, -0.76, 1.1, -0.76, 0.9, -0.76); s.lineTo(-1.37, -0.76); // seen from above: keys at the left, the long side at the back
  const slab = (h) => new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 14 }).rotateX(-Math.PI / 2).scale(1, 1, -1), k = "#1b1516", fix = (g) => { const p = g.toNonIndexed ? g : g, a = p.attributes.position, i = p.index; if (!i) for (let j = 0; j < a.count; j += 3) for (const q of [p.attributes.position, p.attributes.normal]) { const t = [q.getX(j + 1), q.getY(j + 1), q.getZ(j + 1)]; q.setXYZ(j + 1, q.getX(j + 2), q.getY(j + 2), q.getZ(j + 2)); q.setXYZ(j + 2, ...t); } p.computeVertexNormals(); return p; };
  const body = at(fix(slab(0.33)), 0, 0.68, 0), lid = fix(slab(0.03)); lid.translate(0, 0, 0.76); lid.rotateX(-0.62); lid.translate(0, 1.04, -0.76); // the lid opens towards the listeners
  const leg = (x, z) => [at(new THREE.CylinderGeometry(0.05, 0.035, 0.68, 8), x, 0.34, z), k], g = [[body, k], [lid, k], leg(-1.1, 0.5), leg(-1.1, -0.55), leg(1.0, -0.5), [at(new THREE.CylinderGeometry(0.012, 0.012, 0.75, 6).rotateX(0.3), 0.1, 1.32, 0.35), k], [at(new THREE.BoxGeometry(0.3, 0.05, 1.3), -1.44, 0.74, 0), k], [at(new THREE.BoxGeometry(0.36, 0.08, 0.7), -2.0, 0.46, 0), k], [at(new THREE.BoxGeometry(0.05, 0.44, 0.05), -2.0, 0.22, 0.3), k], [at(new THREE.BoxGeometry(0.05, 0.44, 0.05), -2.0, 0.22, -0.3), k]];
  const r = merge(g), m = person(0), q = new THREE.Vector3(); for (let i = 0; i < m.P.length; i += 3) { q.set(m.P[i], m.P[i + 1] + 0.02, m.P[i + 2]).applyAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2); q.x -= 1.98 - (q.y - 0.5) * 0.1; r.P.push(q.x, q.y, q.z); q.set(m.N[i], m.N[i + 1], m.N[i + 2]).applyAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2); r.N.push(q.x, q.y, q.z); r.K.push(0.03, 0.022, 0.024); }
  const limbs = merge([[at(new THREE.BoxGeometry(0.46, 0.13, 0.3), -1.76, 0.56, 0), k], [at(new THREE.BoxGeometry(0.11, 0.5, 0.28), -1.56, 0.27, 0), k], [at(new THREE.BoxGeometry(0.5, 0.075, 0.42).rotateZ(-0.35), -1.7, 0.9, 0), k]]); for (const q of ["P", "N", "K"]) r[q].push(...limbs[q]);
  return r;
}

// ---- where the camera stands. Lens in mm; `up` leaves room for words by sliding the picture, not by tilting the camera -------------
const SHOTS = [
  { eye: [0, 3.1, 41.5], look: [0, 5.4, 0], mm: 34, up: 0.13, side: 0 },            // 0 full house
  { eye: [0, 5.0, 26], look: [0, 6.2, 0], mm: 33, up: 0.19, side: 0.13 },            // 1 over the heads
  { eye: [-0.35, 4.5, 2.05], look: [-0.35, 4.56, 0], mm: 44, up: 0, side: -0.2 },   // 2 one block
  { eye: [-0.35, 4.5, 2.05], look: [-0.35, 4.56, 0], mm: 44, up: 0, side: -0.2 },   // 3 shutter
  { eye: [0, 4.4, 55], look: [0, 6.0, 0], mm: 24, up: 0, side: 0 },                 // 4 the note
  { eye: [0, 4.0, 45], look: [0, 6.6, 0], mm: 38, up: 0.25, side: 0 },              // 5 play
  { eye: [0, 3.0, 43], look: [0, 5.2, 0], mm: 38, up: 0.25, side: 0 },              // 6 empty
];
const TALL = [{ mm: 41, up: 0.2 }, { mm: 38, up: 0.25, side: 0 }, { mm: 40, up: 0.16, side: 0 }, { mm: 40, up: 0.16, side: 0 }, { mm: 33, up: 0.13 }, { mm: 44, up: 0.24 }, { mm: 42, up: 0.27 }]; // portrait: its own lens and its own room for words

export const STAFF = 214; // the block we look at closely

export function mount(el, opts = {}) {
  const film = { exposure: 1.0, bloom: 0.16, halation: 0.1, cut: 0.85, grain: 0.028, vignette: 0.3, contrast: 0.1, saturation: 0.96, shadows: [0.004, 0.003, 0.005], lights: [0, 0, 0] };
  let state = 0, want = 0, crowd = SEATS, raf = 0, last = 0, yours = new Set(), alone = false, api = {};
  const level = new Float32Array(SEATS), aim = new Float32Array(SEATS).fill(1), flare = [], order = [...Array(SEATS).keys()], r0 = rng(5); order.sort(() => r0() - 0.5);
  const stage = createStage(el, { film, still: 0, background: "#050304", maxDpr: opts.maxDpr, capture: opts.capture, reduced: true, label: "A long hall cut in salt. At its end a wall of 480 blocks glows, one lamp behind each." }, ({ scene, renderer, camera, film: f }) => {
    // the rock, painted once on the graphics card
    const rock = new THREE.WebGLRenderTarget(2048, 1684, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.MirroredRepeatWrapping, wrapT: THREE.MirroredRepeatWrapping, anisotropy: 4 });
    { const s = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: ROCK, uniforms: { size: { value: new THREE.Vector2(W, H) }, at: { value: new THREE.Vector2(0, 0) } } })); s.add(q); renderer.setRenderTarget(rock); renderer.render(s, new THREE.Camera()); renderer.setRenderTarget(null); q.geometry.dispose(); q.material.dispose(); }
    const data = new Uint8Array(COLS * ROWS * 4), lamps = new THREE.DataTexture(data, COLS, ROWS); lamps.minFilter = lamps.magFilter = THREE.LinearFilter; const softData = new Uint8Array(COLS * ROWS * 4), soft = new THREE.DataTexture(softData, COLS, ROWS); soft.minFilter = soft.magFilter = THREE.LinearFilter;
    const U = { lamps: { value: lamps }, rock: { value: rock.texture }, patches: { value: new Float32Array(24) }, bounce: { value: 0 }, noteT: { value: 0 }, noteK: { value: 0 }, noteAt: { value: new THREE.Vector3(0, 1.5, 7) }, soft: { value: soft }, macro: { value: 0 }, digits: { value: null }, digitsAt: { value: new THREE.Vector2() } };
    const mat = (vertexShader, fragmentShader, o = {}) => new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: U, ...o });

    // the wall
    const g = new THREE.InstancedBufferGeometry(), box = roundedBox(BW - KERF, BH - KERF, 1.2, 0.022, 2); g.index = box.index; g.attributes.position = box.attributes.position; g.attributes.normal = box.attributes.normal; g.instanceCount = SEATS;
    const inst = new Float32Array(SEATS * 4), r = rng(11), depth = []; for (let i = 0; i < SEATS; i++) { const { col, row } = place(i + 1), u = (col - 11.5) / 11.5, v = (row - 8.5) / 11.5, away = u * u * 0.8 + v * v * 0.75, z = 0.14 + 0.5 * Math.round((away * 0.7 + r() * 0.5) * 5) / 5; depth[i] = z; inst.set([(col - 11.5) * BW, (row + 0.5) * BH, z, 0.24 + 0.2 * away + r() * 0.24], i * 4); }
    g.setAttribute("inst", new THREE.InstancedBufferAttribute(inst, 4)); const wall = new THREE.Mesh(g, mat(BLOCK_V, BLOCK_F)); wall.frustumCulled = false; scene.add(wall);
    const kerf = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat(VERT, `varying vec3 P, N; ${LAMPS} void main(){ vec2 u = vec2(P.x / ${num(W)} + .5, P.y / ${num(H)}); float l = texture2D(lamps, u).r; gl_FragColor = vec4(vec3(.5, .30, .19) * l * .5, 1.); }`)); kerf.position.set(0, H / 2, -0.05); scene.add(kerf);
    // the numbers cut into the blocks around lamp 214
    { const c = document.createElement("canvas"); c.width = c.height = 1536; const x = c.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, 1536, 1536); const p = place(STAFF), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; U.digits.value = t; U.digitsAt.value.set((p.col - 11.5) * BW, (p.row + 0.5) * BH);
      const draw = () => { x.fillRect(0, 0, 1536, 1536); x.save(); x.fillStyle = "#fff"; x.font = '92px "Alike Angular", Georgia, serif'; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) x.fillText(String(lampAt(p.col + i, p.row + j)), (i + 1) * 512 + 62, (1 - j) * 512 + 440); x.restore(); x.fillStyle = "#000"; t.needsUpdate = true; }; draw(); document.fonts?.load('92px "Alike Angular"').then(() => { draw(); api.wake?.(); }).catch(() => {}); }

    // the room
    const cut = mat(VERT, CUT_F), plane = (w, h, x, y, z, rx, ry, m) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(x, y, z); q.rotation.set(rx, ry, 0); scene.add(q); return q; };
    plane(L, H, -W / 2, H / 2, L / 2, 0, Math.PI / 2, cut); plane(L, H, W / 2, H / 2, L / 2, 0, -Math.PI / 2, cut); plane(W, L, 0, H, L / 2, Math.PI / 2, 0, cut); plane(W, H, 0, H / 2, L, 0, Math.PI, cut); plane(W, L, 0, 0, L / 2, -Math.PI / 2, 0, mat(VERT, FLOOR_F));

    // chairs and people
    const many = (m, seats, tints) => { const q = new THREE.InstancedBufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(m.P, 3)); q.setAttribute("normal", new THREE.Float32BufferAttribute(m.N, 3)); q.setAttribute("tint", new THREE.Float32BufferAttribute(m.K, 3)); const a = new THREE.InstancedBufferAttribute(new Float32Array(seats.flat()), 4); q.setAttribute("seat", a); let v = DARK_V, o = {}; if (tints) { q.setAttribute("cloth", new THREE.InstancedBufferAttribute(new Float32Array(tints.flat()), 3)); q.setAttribute("hair", new THREE.InstancedBufferAttribute(new Float32Array(tints.hair.flat()), 3)); v = "attribute vec3 cloth, hair; " + DARK_V.replace("K = tint;", "K = tint.r > .99 ? cloth : abs(tint.r - tint.b) < .001 ? hair : tint;"); } q.instanceCount = seats.length; const x = new THREE.Mesh(q, mat(v, DARK_F, o)); x.frustumCulled = false; scene.add(x); return { mesh: x, a }; };
    const col3 = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, rr = rng(21), seats = [], groups = [0, 1, 2, 3].map(() => ({ seats: [], tints: Object.assign([], { hair: [] }), who: [] }));
    for (let i = 0; i < SEATS; i++) { const { col, row } = place(i + 1), x = seatX(col), z = seatZ(row); seats.push([x, 0, z, (rr() - 0.5) * 0.08]); const q = groups[[0, 0, 0, 1, 1, 2, 3, 0, 1, 2][Math.floor(rr() * 10)]]; q.seats.push([x + (rr() - 0.5) * 0.06, (rr() - 0.5) * 0.11, z - 0.02 + (rr() - 0.5) * 0.05, (rr() - 0.5) * 0.5]); q.tints.push(col3(COATS[Math.floor(rr() * COATS.length)])); q.tints.hair.push(col3(HAIR[Math.floor(rr() * HAIR.length)])); q.who.push(i); }
    many(chair(), seats); const people = groups.map((q, v) => ({ ...many(person(v), q.seats, q.tints), who: q.who, home: q.seats.map((s) => s[1]) }));
    const stageG = merge([[at(new THREE.BoxGeometry(11, 0.55, 6.6), 0, 0.275, 7.2), "#4a3530"]]); many(stageG, [[0, 0, 0, 0]]); many(piano(), [[0.35, 0.55, 7.2, 0]]);

    let shown = -1;
    const seat = (n) => { if (n === shown) return; shown = n; const here = new Set(order.slice(0, n)); for (const q of people) { q.who.forEach((i, k) => q.a.setY(k, here.has(i) ? q.home[k] : -9)); q.a.needsUpdate = true; } };
    api = {
      camera, U, f,
      sharp(k) { const w = el.clientWidth, h = el.clientHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, opts.maxDpr ?? (w < 640 ? 1.5 : 1.75)) * k); renderer.setSize(w, h, false); f.size(renderer.domElement.width, renderer.domElement.height); },
      light(yours) { // lamp levels → texture, patches, bounce
        const P = U.patches.value; P.fill(0); let sum = 0; for (let i = 0; i < SEATS; i++) { const { col, row } = place(i + 1), v = level[i], k = (row * COLS + col) * 4; data[k] = Math.min(255, v * 170); data[k + 1] = yours.has(i + 1) ? 255 : 0; data[k + 3] = 255; const d = inst[i * 4 + 3], out = v * Math.exp(-(d - 0.24) * 2.4); P[Math.floor(col / 4) + 6 * Math.floor(row / 5)] += out / 20; sum += out; }
        for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { let s = 0, w = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = x + i, b = y + j; if (a < 0 || b < 0 || a >= COLS || b >= ROWS) continue; s += data[(b * COLS + a) * 4]; w++; } softData[(y * COLS + x) * 4] = s / w; softData[(y * COLS + x) * 4 + 3] = 255; }
        U.bounce.value = (sum / SEATS) * 0.21 + Math.min(0.03, sum * 0.03); lamps.needsUpdate = soft.needsUpdate = true;
      }, seat,
    };
    return {
      render() {
        const tall = camera.aspect < 1, i = clamp(Math.floor(state), 0, SHOTS.length - 2), k = smooth(state - i); let a = { ...SHOTS[i], ...(tall && TALL[i]) }, b = { ...SHOTS[i + 1], ...(tall && TALL[i + 1]) };
        if (i === 3) a = b; // in the dark nobody sees the cut
        if (i === 1) { const q = 1 - (1 - k) ** 1.6; a = { ...a, eye: a.eye.map((v, j) => (j === 2 ? Math.exp(lerp(Math.log(v), Math.log(b.eye[2]), q)) : lerp(v, b.eye[j], k))), look: a.look.map((v, j) => lerp(v, b.look[j], k)) }; b = { ...b, eye: a.eye, look: a.look }; }
        const mix3 = (p, q) => p.map((v, j) => lerp(v, q[j], k)); camera.position.set(...mix3(a.eye, b.eye)); camera.lookAt(...mix3(a.look, b.look)); const mm = lerp(a.mm, b.mm, k); camera.fov = tall ? lens(mm, 0.72) : lens(mm, Math.min(camera.aspect, 1.9)); camera.near = 0.08; camera.far = 90;
        const w = el.clientWidth, h = el.clientHeight; camera.setViewOffset(w, h, -lerp(a.side, b.side, k) * w, lerp(a.up, b.up, k) * h, w, h);
        U.macro.value = smooth(clamp(1 - Math.abs(state - 2.4) / 0.95) * 1.7); f.look.vignette.value = lerp(0.3, 0.2, U.macro.value); f.look.bloom.value = lerp(0.16, 0.07, U.macro.value);
        api.light(yours);
      },
      dispose() { rock.dispose(); lamps.dispose(); soft.dispose(); U.digits.value.dispose(); },
    };
  });
  if (!stage.ok) return { ok: false };

  // ---- the clock: runs only while something is changing ----
  let pace = 0.016, quality = 1, late = 0, shut = 1, noteS = null, noteAmp = 0, noteTime = 1;
  const tick = (now) => {
    raf = 0; const gap = Math.max(0, (now - last) / 1000), dt = Math.min(0.3, gap); last = now; let busy = false; // a slow machine takes bigger steps, not longer
    pace = lerp(pace, Math.min(gap, 0.3), 0.25); if (pace > 0.03 && quality > 0.45 && ++late > 5) { quality *= 0.8; late = 0; api.sharp(quality); } // and fewer pixels
    state += (want - state) * (1 - Math.exp(-7 * dt)); if (Math.abs(want - state) < 0.0006) state = want; else busy = true;
    busy = settle(dt) || busy; stage.redraw(); if (busy && !document.hidden) wake(); else if (quality < 1 && !opts.capture) rest = setTimeout(() => { api.sharp(1); stage.redraw(); }, 260); // standing still there is time for all of them
  };
  let rest = 0; const wake = () => { if (rest) { clearTimeout(rest); rest = 0; api.sharp(quality); } if (!raf) { if (performance.now() - last > 120) last = performance.now(); raf = requestAnimationFrame(tick); } };
  /** Move every lamp towards where it should be. True while anything still moves. dt = Infinity jumps. */
  function settle(dt) {
    const s = state; let busy = false;
    shut = s < 2.55 ? 1 : s < 3 ? 1 - smooth((s - 2.55) / 0.42) : 0; // the shutter
    const playing = s > 4.8 && s <= 5.6, going = s > 5.6; if (going) { shut = 1; flare.length = 0; noteS = null; }
    for (let i = 0; i < SEATS; i++) { const a = going ? aim[i] * (alone ? 1.5 : 1) : aim[i] * Math.max(shut, playing ? 0.15 : 0), k = a > level[i] ? 5 : 3.2, d = a - level[i]; if (Math.abs(d) > 0.004) { level[i] += dt === Infinity ? d : d * (1 - Math.exp(-k * dt)); busy = true; } else level[i] = a; }
    for (let j = flare.length - 1; j >= 0; j--) { const q = flare[j]; q.t += dt === Infinity ? 0 : dt; const v = clamp(1 - q.t / q.T); if (v <= 0) { flare.splice(j, 1); continue; } const { col, row } = place(q.lamp), b = 1.45 * v * v * Math.min(1, 0.35 + q.t * 9); for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) { const c = col + x, r = row + y; if (c < 0 || r < 0 || c >= COLS || r >= ROWS) continue; const i = lampAt(c, r) - 1; level[i] = Math.max(level[i], b * Math.exp(-(x * x + y * y) * (0.55 + 0.9 * v))); } busy = true; }
    const U = api.U;
    if (s > 3.02 && s < 4.97 && !noteS) { const q = clamp((s - 3.12) / 1.5); U.noteAt.value.set(0.4, 1.6, 7.2); U.noteT.value = 62 * 1.02 * (q < 0.62 ? q / 0.62 : 1 + (q - 0.62) * 2.7); U.noteK.value = 1.15 * smooth((s - 3.08) / 0.1) * (1 - 0.55 * smooth((q - 0.5) / 0.5)) * (1 - smooth((s - 4.66) / 0.3)); }
    else if (noteS) { noteS.t += dt === Infinity ? 0 : dt; const v = clamp(1 - noteS.t / noteS.T); U.noteT.value = noteS.t * 90; U.noteK.value = noteAmp * v * v; if (v <= 0) noteS = null; busy = true; } // the picture runs at a quarter of the speed of sound, or nobody would see it
    else U.noteK.value = 0;
    api.seat(going ? 0 : crowd); return busy;
  }
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  settle(Infinity); stage.redraw(); const vis = () => !document.hidden && wake(); document.addEventListener("visibilitychange", vis); api.wake = wake;
  return {
    ok: true, canvas: stage.canvas, get state() { return state; },
    go(s) { want = clamp(s, 0, 6); calm ? this.frame(want) : wake(); },
    /** Covered by paper: be at `s` without drawing anything. */
    park(s) { if (state === s && !raf) return; cancelAnimationFrame(raf); raf = 0; flare.length = 0; noteS = null; state = want = s; settle(Infinity); },
    /** Draw exactly this state and stay there: posters and tests. */
    frame(s, note) { state = want = s; if (note) { noteS = null; } settle(Infinity); stage.redraw(); },
    crowd(n) { crowd = n; wake(); },
    /** Which lamps hang behind the wall (a Set or "all"), and which of them are the visitor's own: those shine blue. */
    lamps(set, own) { alone = set !== "all" && set.size < 8; yours = new Set(own); for (let i = 0; i < SEATS; i++) aim[i] = set === "all" || set.has(i + 1) ? 1 : 0; wake(); },
    strike(lamp, T) { const { col, row } = place(lamp); if (flare.length > 7) flare.shift(); flare.push({ lamp, T, t: 0 }); api.U.noteAt.value.set((col - 11.5) * BW, (row + 0.5) * BH, 0.6); noteS = { t: 0, T }; noteAmp = 0.5; wake(); },
    pick(x, y) { const b = el.getBoundingClientRect(), v = new THREE.Vector3(((x - b.left) / b.width) * 2 - 1, 1 - ((y - b.top) / b.height) * 2, 0.5).unproject(api.camera), o = api.camera.position, d = v.sub(o); if (d.z >= 0) return null; const t = (0.4 - o.z) / d.z, X = o.x + d.x * t, Y = o.y + d.y * t; if (Math.abs(X) > W / 2 || Y < 0 || Y > H) return null; return lampAt(Math.min(23, Math.floor(X / BW + 12)), Math.min(19, Math.floor(Y / BH))); },
    destroy() { cancelAnimationFrame(raf); clearTimeout(rest); document.removeEventListener("visibilitychange", vis); stage.destroy(); },
  };
}
