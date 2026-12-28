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
const LAMPS = `uniform sampler2D lamps, rock; uniform float patches[24]; uniform float bounce, noteT, noteK, handK; uniform vec3 noteAt, handA, handB;`;
/** What arrives at a point from the whole wall: 6 x 4 patches, each a soft square lamp. */
const ROOM = `const vec3 GLOW = vec3(1., .82, .69);
vec3 hand(vec3 p, vec3 n, float wrap){ if (handK <= 0.) return vec3(0.); vec3 ab = handB - handA, q = handA + ab * clamp(dot(p - handA, ab) / dot(ab, ab), 0., 1.), d = q - p; float r2 = dot(d, d); return vec3(1., .74, .50) * handK * max(0., (dot(n, d / sqrt(r2 + 1e-4)) + wrap) / (1. + wrap)) / (r2 + .5); } // lamps in people's hands, or set down along the stage: one short line of light
vec3 room(vec3 p, vec3 n, float wrap){ float e = 0.; for (int i = 0; i < 24; i++) { vec3 q = vec3((mod(float(i), 6.) + .5) * ${num(W / 6)} - ${num(W / 2)}, (floor(float(i) / 6.) + .5) * 3.5, .3), d = q - p; float r2 = dot(d, d) + 1.2; vec3 l = d / sqrt(r2); e += patches[i] * max(0., (dot(n, l) + wrap) / (1. + wrap)) * max(0., -l.z) / r2; } return GLOW * e * 9. + hand(p, n, wrap) + bounce * vec3(1., .79, .66) * exp(-p.z / 30.); }`;
/** The note. Mirrored copies of the source stand in for reflections; noteT is metres travelled, so nothing here knows about seconds. */
const NOTE = `vec3 note(vec3 p){ if (noteK <= 0.) return vec3(0.); vec3 c = vec3(0.);
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) for (int k = 0; k < 5; k++) { float fi = float(i), fk = float(k), odd = mod(abs(fi), 2.), z = k == 0 ? noteAt.z : k == 1 ? -noteAt.z : k == 2 ? 124. - noteAt.z : k == 3 ? 124. + noteAt.z : -124. + noteAt.z;
    vec3 s = vec3(fi * ${num(W)} + (odd > .5 ? -noteAt.x : noteAt.x), j == 0 ? noteAt.y : j < 0 ? -noteAt.y : ${num(2 * H)} - noteAt.y, z); float d = distance(p, s), x = noteT - d; if (x < -1.) continue;
    float order = abs(fi) + abs(float(j)) + (k == 0 ? 0. : k < 3 ? 1. : 2.), a = pow(.8, order) / (1. + d * .022); float w = .06 + d * .005, front = exp(-x * x / w), tail = exp(-max(0., x) / 3.6) * smoothstep(-.2, .3, x);
    c += a * (front * vec3(2.3, 2.05, 1.75) + tail * vec3(.58, .42, .31)); }
  c += vec3(.24, .195, .155) * (1. - exp(-noteT / 55.)) * (.75 + .25 * sin(p.z * .35 - noteT * .12)); // after a second the sound is everywhere at once
  return c * noteK; }`;
const VERT = `varying vec3 P, N; void main(){ vec4 w = modelMatrix * vec4(position, 1.); P = w.xyz; N = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;

const BLOCK_V = `attribute vec4 inst; attribute vec4 cell; varying vec3 P, N, C; varying vec2 half2, key; varying float thick, id; void main(){ vec3 q = position; q.xy *= cell.xy / vec2(${num(BW - KERF)}, ${num(BH - KERF)}); half2 = cell.xy * .5; key = (cell.zw + .5) / vec2(${num(COLS)}, ${num(ROWS)}); P = q + vec3(inst.xy, inst.z - .6); N = normal; C = vec3(inst.xy, inst.z); thick = inst.w; id = float(gl_InstanceID); gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.); }`;
const BLOCK_F = `varying vec3 P, N, C; varying vec2 half2, key; varying float thick, id; uniform sampler2D digits; uniform float macro; uniform vec2 digitsAt; ${LAMPS} ${NOISE} ${THROUGH} ${GREY} ${ROOM} ${NOTE}
float lampAt(vec2 p){ return texture2D(lamps, vec2(p.x / ${num(W)} + .5, p.y / ${num(H)})).r; }
vec4 stone(vec2 p){ return texture2D(rock, vec2(p.x / ${num(W)} + .5, p.y / ${num(H)})); }
void main(){
  vec3 V = normalize(P - cameraPosition), n = normalize(N); vec2 e = vec2(.011, 0.);
  vec4 r0 = stone(P.xy); float up = stone(P.xy + e.yx).a - r0.a, side = stone(P.xy + e.xy).a - r0.a; float face = smoothstep(.9, .99, n.z);
  n = normalize(n - face * vec3(side, up, 0.) * mix(1.5, .5, macro));
  vec3 T = refract(V, n, 1. / 1.544); vec2 mark = texture2D(lamps, key).rg; float own = mark.r, luck = hash(vec2(id, 9.));
  vec2 jig = (hash2(vec2(floor(id + .5), 3.)) - .5) * .30; vec3 lamp = vec3(C.xy + jig, C.z - thick);
  // march in: at every step ask how far the lamp is, and what the rock there does with its light
  vec3 c = vec3(0.);
  for (int i = 0; i < 6; i++) { float s = .015 + float(i) * .05 + .02 * hash(gl_FragCoord.xy + float(i)); vec3 q = P + T * s; vec4 k = stone(q.xy + (1. - face) * (q.z - C.z) * vec2(.7, .6)); float d = distance(q, lamp), glow = own * exp(-d * 3.6) / (d * d + .026) * 1.3;
    float bright = .12 + 1.6 * k.b, seen = exp(-s * 5.5);
    vec3 near = through(d + s + .14 * luck, clamp(k.g * .8 + .3 * (luck - .5), 0., 1.)) * glow;
    vec2 b = vec2(${num(BW)}, 0.) * .85; float around = (lampAt(q.xy + b) + lampAt(q.xy - b) + lampAt(q.xy + b.yx) + lampAt(q.xy - b.yx)) * .25; // light that wandered over from next door
    vec3 far = through(1.15, k.g) * around * .55;
    c += (near + far) * bright * grey(k.r * 1.25) * seen; }
  c *= .30;
  if (macro > .01) { // Close up you see the crystals. Each one is turned its own way, so each shows the lamp behind it from a slightly different place: that is what makes salt sparkle and not glass.
    vec3 g = vec3(0.); float px = length(fwidth(P.xy)); const mat2 lean = mat2(.94, .34, -.34, .94);
    for (int i = 0; i < 3; i++) { float fi = float(i), s = .006 + fi * fi * .045 + fi * .03, size = i == 0 ? 15. : i == 1 ? 8. : 5.; vec3 q = P + T * s; vec2 u = q.xy + (1. - face) * (q.z - C.z) * vec2(.8, .7); vec4 k = stone(u); vec2 warp = vec2(noise(u * 9. + 3.), noise(u * 9. + 41.)) - .5; vec4 x = grains(lean * (u + warp * .075 + (noise(u.yx * 34.) - .5) * .012) * size + fi * 7.3 + id * .37);
      vec2 tilt = (hash2(vec2(x.y * 91., fi)) - .5) * (.34 - .07 * fi); float d = distance(q.xy + tilt, lamp.xy), deep = max(.05, q.z - lamp.z), away = sqrt(d * d + deep * deep), core = own * (exp(-d * d / .042) * 3.4 + exp(-away * 2.6) / (away * away + .06) * 1.0);
      float clear = mix(.5, 1.2, x.y * x.y) * (.55 + .8 * k.b) * (.72 + .56 * noise(u * 26. + x.y * 40.)) * (1. + .9 * dot(x.zw, vec2(.8, -.6))), seam = smoothstep(.02 + px * size, .0, x.x), cut = fract(dot(x.zw, vec2(3.1, .7)) * (1.5 + 3. * fract(x.y * 13.)) + x.y), w = px * size * 4., step1 = smoothstep(0., .04 + w, cut) * smoothstep(1., .96 - w, cut); // the thin parallel steps where a crystal has split
      clear *= mix(1., .86 + .14 * step1, step(.45, fract(x.y * 29.))) * (1. - .22 * seam); clear += .5 * smoothstep(.9, 1., noise(u * 95. + fi * 9.)) * (1. - w); // tiny pockets of the old sea
      g += through(.22 + away + s, k.g * .75) * core * clear * grey(k.r * (2.1 - .5 * fi)) * (i == 0 ? .46 : i == 1 ? .36 : .30); }
    vec3 rim = through(.9, r0.g) * own * .05; c = mix(c, g * 1.02 + rim, macro);
    vec2 du = (P.xy - digitsAt) / vec2(${num(BW * 3.4)}, ${num(BH * 3.4)}) + .5; if (face > .5 && du.x > 0. && du.x < 1. && du.y > 0. && du.y < 1.) { float d0 = texture2D(digits, du).r, d1 = texture2D(digits, du + vec2(.0014, -.002)).r; c = c * (1. - .72 * d0 * macro); c += macro * vec3(.95, .74, .52) * (own + .05) * .55 * max(0., d1 - d0); } } // the number is cut in: dark inside, one lit edge
  if (abs(id - 332.) < .5) c *= mix(vec3(.80, .82, 1.16), vec3(.34, .42, 1.55), macro); // number 333 is blue salt; from the seats you would only just notice
  c *= mix(vec3(1.), vec3(.34, .60, 1.9), mark.g); // yours
  // the saw left no straight edge: corners are chipped, and where the salt is thin the light leaves first
  vec2 q2 = abs(P.xy - C.xy) - half2; float edge = smoothstep(-.045, 0., max(q2.x, q2.y) + .035 * (noise(P.xy * 11.) - .5));
  c *= 1. + .28 * edge * face; c *= mix(.42 + .3 * luck, 1., face);
  vec3 albedo = mix(vec3(.68, .65, .62), vec3(.70, .52, .44), r0.g) * (1. - .6 * r0.r) * (.7 + .5 * r0.b);
  c += albedo * (bounce * vec3(1., .8, .68) * .5 + hand(P, n, .1) + note(P) * .62 * (.75 + .5 * dot(n, normalize(noteAt - P))) + .0035);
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
const FLOOR_F = `varying vec3 P, N; uniform sampler2D soft; uniform float mirror; ${LAMPS} ${NOISE} ${ROOM} ${NOTE} ${THROUGH}
void main(){ if (N.y < .5) { vec4 k = texture2D(rock, vec2(P.x / 9. + .2, P.y / 3. + .1)); vec3 a = mix(vec3(.72, .67, .62), vec3(.72, .52, .42), k.g) * (.45 + .9 * k.b) * (1. - .55 * k.r); gl_FragColor = vec4(a * (room(P, N, .1) + note(P) * .7 + .002) * smoothstep(-.02, .10, P.y), 1.); return; } // the front of the stage: a slab of the same salt
  vec3 V = normalize(P - cameraPosition), n = normalize(vec3((fbm(P.xz * 1.3) - .5) * .02, 1., (fbm(P.xz * 1.3 + 5.) - .5) * .05)); vec3 r = reflect(V, n); vec3 c = (P.y > .3 ? vec3(.46, .40, .355) : vec3(.24, .225, .215)) * (.75 + .5 * fbm(P.xz * 3.)) * (room(P, vec3(0., 1., 0.), 0.) + note(P) * .8 + .002);
  float f = .04 + .96 * pow(1. - max(0., dot(-V, n)), 5.); if (r.z < 0.) { float t = -P.z / r.z; vec2 q = P.xy + r.xy * t; float s = 0.; for (int i = -3; i <= 3; i++) { vec2 u = vec2(q.x / ${num(W)} + .5, (q.y + float(i) * (.1 + t * .014)) / ${num(H)}); if (u.y < 1. && u.x > 0. && u.x < 1.) s += texture2D(soft, vec2(u.x, abs(u.y))).r * smoothstep(.035, .06, u.y) * smoothstep(0., .16, u.x) * smoothstep(1., .84, u.x); } float worn = .55 + .9 * fbm(P.xz * vec2(2.2, .7)); c += vec3(1., .80, .66) * s / 7. * f * worn * exp(-t * .02) * .7 * mirror; }
  gl_FragColor = vec4(c, 1.); }`;

/** Chairs, coats, heads, piano. Mostly silhouettes: the light is in front of them, so only their edges answer. */
const DARK_V = `attribute vec3 tint, body; attribute vec4 seat; varying vec3 P, N, K, E; ${LAMPS} ${ROOM} void main(){ vec4 q = vec4(position, 1.); q.xyz *= vec3(body.x, body.y, body.x); q.x += body.z * max(0., q.y - .45) + body.z * 2.2 * max(0., q.y - 1.2); float s = sin(seat.w), c = cos(seat.w); q.xz = mat2(c, -s, s, c) * q.xz; N = normal; N.xz = mat2(c, -s, s, c) * N.xz; P = q.xyz + seat.xyz; K = tint; vec3 a = P; a.z += .02; vec3 m = normalize(N); E = room(a, normalize(m + vec3(0., .2, -.5)), .4) * smoothstep(.45, 1.3, P.y - seat.y) + hand(a, m, .12) * .3; gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.); }`;
const DARK_F = `varying vec3 P, N, K, E; ${LAMPS} ${NOTE} void main(){ vec3 n = normalize(N), V = normalize(cameraPosition - P); float rim = pow(1. - max(0., dot(n, V)), 2.4), top = smoothstep(-.3, 1., n.y); vec3 c = K * E * (1.3 + 2.4 * rim) + (.25 + K) * E * rim * (.16 + 1.6 * top) * 2.; vec3 w = note(P); c += (K * .5 + .04) * w * (.25 + rim * 2.6); gl_FragColor = vec4(c + K * .0016, 1.); }`;

/** A flame you can see: a small hot core and a little air lit around it. */
const FLAME_V = `attribute vec4 spot; varying vec2 u; void main(){ u = position.xy; vec4 q = viewMatrix * vec4(spot.xyz, 1.); q.xy += position.xy * spot.w; gl_Position = projectionMatrix * q; }`;
const FLAME_F = `varying vec2 u; uniform float handK, flame; void main(){ float r = length(u) * 2.; float a = exp(-r * r * 90.) * 26. + exp(-r * r * 9.) * .34 + exp(-r * 3.4) * .10; a *= smoothstep(1., .6, r); gl_FragColor = vec4(vec3(1., .66, .36) * a * flame * step(.001, handK), 1.); }`;

/** The shaft: 312 metres of rock going past one lamp-lit window. depth is how far down the middle of the picture is. */
const SHAFT_F = `varying vec3 P, N; uniform sampler2D marks; uniform float depth; ${LAMPS} ${NOISE} ${ROOM}
float ht(vec2 u){ float n = noise(u * vec2(1.7, 2.3) + 4.); return .30 * n * n + .30 * fbm(u * vec2(.7, .9)) + .035 * noise(u * vec2(5., 11.)) + .008 * noise(u * 29.); } // hollows, and the grain
void main(){ vec2 u = vec2(P.x, depth - P.y + 1.4); float d = u.y + .35 * sin(P.x * .5) + .3 * fbm(vec2(P.x * .6, u.y * .4)), px = fwidth(u.y) + .0005, e = .012;
  float h0 = ht(u); vec3 m = normalize(vec3(-(ht(u + vec2(e, 0.)) - h0) / e * .85, (ht(u + vec2(0., e)) - h0) / e * .85, 1.));
  float bed = noise(vec2(P.x * .10, d * .7)), fine = noise(vec2(P.x * .25, d * 8.)), line = smoothstep(.56, .74, noise(vec2(P.x * .12 + 9., d * 3.1))) * (.6 + .4 * noise(vec2(P.x * 2., d * 6.)));
  vec3 clay = mix(vec3(.36, .17, .08), vec3(.58, .30, .15), bed) * (.8 + .4 * fine), marl = mix(vec3(.27, .27, .28), vec3(.56, .47, .37), bed) * (.75 + .5 * fine), salt = mix(vec3(.93, .89, .86), vec3(.86, .60, .46), smoothstep(.6, .9, bed)) * (.86 + .28 * fine);
  float toMarl = smoothstep(18., 23., d), toSalt = smoothstep(132., 150., d + 9. * (bed - .5)); vec3 a = mix(mix(clay, marl, toMarl), salt, toSalt); a *= 1. - .72 * line * mix(.55, 1., toSalt);
  vec3 l = hand(P + vec3(0., 0., h0 * .1), m, .06); vec3 c = a * l * mix(1.35, 1.7, toSalt);
  if (toSalt > .01) { vec4 x = grains(u * 62.); vec3 V = normalize(cameraPosition - P), g = normalize(vec3((hash2(vec2(x.y * 71., 2.)) - .5) * 1.5, 1.2)), toLamp = normalize((handA + handB) * .5 - P); float spark = pow(max(0., dot(g, normalize(V + toLamp))), 220.) * smoothstep(.0, .2, x.x); c += vec3(1., .86, .7) * spark * length(l) * 11. * toSalt * step(.35, x.y); c += salt * l * .35 * toSalt * (.4 + x.y); } // every crystal is a small mirror; as the lamps go past, one after another answers
  float k = floor(u.y / 50. + .5), near = u.y - k * 50.; if (k > .5 && k < 6.5) { vec2 q = vec2((P.x - .1) / 1.5, near / .62 + .5); if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) { float t = texture2D(marks, vec2(q.x, 1. - (k - 1. + q.y) / 6.)).r * (.55 + .6 * noise(u * 22.)); c = mix(c, vec3(.92, .86, .74) * hand(P, vec3(0., 0., 1.), .1), t * .85); } } // painted on the rock every fifty metres
  gl_FragColor = vec4(c, 1.); }`;
/** The mesh door in front of it. */
const MESH_F = `varying vec3 P, N; ${LAMPS} ${ROOM} void main(){ vec2 u = vec2(P.x + P.y, P.x - P.y) * 6.5; vec2 w = fwidth(u), g = abs(fract(u) - .5); float a = max(smoothstep(.022 + w.x, .022, .5 - g.x), smoothstep(.022 + w.y, .022, .5 - g.y)); gl_FragColor = vec4(vec3(.20, .16, .13) * hand(P, vec3(0., .4, .9), .5), a * .8); }`;

// ---- shapes ----------------------------------------------------------------------------------------------------------
function merge(parts) { // [geometry, colour] → one buffer with a colour per vertex
  const P = [], N = [], K = [], c = new THREE.Color(); for (const [g0, col] of parts) { const g = g0.index ? g0.toNonIndexed() : g0; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); c.set(col); for (let i = 0; i < g.attributes.position.count; i++) K.push(c.r, c.g, c.b); }
  return { P, N, K };
}
const at = (g, x, y, z) => g.translate(x, y, z), ball = (r, sx, sy, sz, w = 12, h = 9) => new THREE.SphereGeometry(r, w, h).scale(sx, sy, sz);
function chair() { const k = "#3a2620", b = (w, h, d, x, y, z) => [at(new THREE.BoxGeometry(w, h, d), x, y, z), k]; return merge([b(0.44, 0.035, 0.42, 0, 0.45, 0), b(0.42, 0.3, 0.03, 0, 0.72, 0.21), b(0.03, 0.88, 0.03, -0.2, 0.44, 0.2), b(0.03, 0.88, 0.03, 0.2, 0.44, 0.2), b(0.03, 0.45, 0.03, -0.2, 0.22, -0.18), b(0.03, 0.45, 0.03, 0.2, 0.22, -0.18)]); }
const COATS = ["#4a3a3c", "#5b4a44", "#33343c", "#6b5a50", "#3c2c30", "#77625a", "#2c2f36", "#584048"], HAIR = ["#2c1f1a", "#4d3c30", "#171313", "#7b6f66", "#3f281c", "#4a3a2f", "#221b18", "#5a4636"];
/** Somebody in a coat, seen from behind. Four heads of hair, two scarves, one hat: enough that a crowd is not a pattern. */
function person(v, stands) {
  const coat = "#ffffff", skin = "#9c7566", hair = "#808080", g = [], up = stands ? 0.42 : 0;
  const torso = new THREE.LatheGeometry([[0.19, 0.42], [0.225, 0.55], [0.205, 0.78], [0.222, 0.98], [0.205, 1.07], [0.13, 1.135], [0.072, 1.17], [0.06, 1.24]].map(([r, y]) => new THREE.Vector2(r, y + up)), 16).scale(1.08, 1, 0.66); torso.computeVertexNormals(); g.push([torso, coat]);
  for (const s of [-1, 1]) g.push([at(ball(0.082, 1.15, 0.9, 1, 9, 7), s * 0.2, 1.045 + up, 0), coat], [at(ball(0.07, 1, 2.5, 1.05, 8, 7).rotateZ(s * 0.12), s * 0.268, 0.9 + up, stands ? -0.05 : -0.02), coat]);
  if (stands) { const legs = new THREE.LatheGeometry([[0.215, 0.24], [0.225, 0.45], [0.215, 0.7], [0.2, 0.95]].map(([r, y]) => new THREE.Vector2(r, y)), 14).scale(1, 1, 0.75); legs.computeVertexNormals(); g.push([legs, coat]); for (const q of [-1, 1]) g.push([at(new THREE.CylinderGeometry(0.07, 0.06, 0.34, 8), q * 0.085, 0.17, 0), "#2a201c"], [at(new THREE.BoxGeometry(0.1, 0.07, 0.24), q * 0.09, 0.035, -0.05), "#1a1412"]); }
  const y = 1.33 + up; g.push([at(ball(0.09, 0.9, 1.22, 1.06), 0, y, -0.012), skin], [at(new THREE.CylinderGeometry(0.05, 0.06, 0.12, 10), 0, y - 0.13, 0), skin]);
  if (v === 0) g.push([at(ball(0.1, 0.96, 1.12, 1.08), 0, y + 0.02, 0.01), hair], [at(ball(0.026, 0.6, 1.2, 0.9, 6, 5), 0.087, y - 0.01, 0), skin], [at(ball(0.026, 0.6, 1.2, 0.9, 6, 5), -0.087, y - 0.01, 0), skin]);        // short, ears showing
  if (v === 1) g.push([at(ball(0.104, 1.0, 1.14, 1.06), 0, y + 0.018, 0.012), hair], [at(ball(0.098, 1.14, 1.55, 0.62), 0, y - 0.11, 0.05), hair]);                                  // to the shoulders
  if (v === 2) g.push([at(ball(0.1, 0.98, 1.1, 1.06), 0, y + 0.016, 0.008), hair], [at(ball(0.047, 1.15, 0.95, 1), 0.01, y + 0.1, 0.07), hair], [at(ball(0.1, 1.3, 0.55, 1.1), 0, 1.185 + up, 0), coat]); // bun and scarf
  if (v === 3) g.push([at(ball(0.109, 1.0, 1.0, 1.08), 0, y + 0.045, 0.002), coat], [at(new THREE.CylinderGeometry(0.11, 0.113, 0.05, 14), 0, y + 0.028, 0), coat], [at(ball(0.03, 1, 1, 1, 6, 5), 0, y + 0.165, 0), coat], [at(ball(0.1, 1.35, 0.6, 1.1), 0, 1.18 + up, 0), coat]); // wool hat
  if (v === 4) g.push([at(new THREE.CylinderGeometry(0.095, 0.1, 0.085, 16), 0, y + 0.085, 0), coat], [at(new THREE.CylinderGeometry(0.17, 0.165, 0.012, 18), 0, y + 0.045, 0), coat], [at(ball(0.097, 0.95, 0.9, 1.05), 0, y, 0.012), hair]);  // a brim
  if (v === 5) g.push([at(ball(0.108, 1.06, 1.12, 1.1), 0, y + 0.02, 0.012), hair], [at(ball(0.034, 1, 4.2, 0.8, 8, 7), 0.02, y - 0.2, 0.115), hair]); // a plait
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
  { near: 2.1, mm: 40, up: 0, side: -0.17 },                                        // 2 one block: where it hangs decides where we stand
  { near: 2.1, mm: 40, up: 0, side: -0.17 },                                        // 3 shutter
  { eye: [0, 4.4, 55], look: [0, 6.0, 0], mm: 24, up: 0, side: 0 },                 // 4 the note
  { eye: [0, 4.0, 45], look: [0, 6.6, 0], mm: 38, up: 0.25, side: 0 },              // 5 play
  { eye: [0, 3.0, 43], look: [0, 5.2, 0], mm: 38, up: 0.25, side: 0 },              // 6 empty
];
const TALL = [{ mm: 41, up: 0.2 }, { mm: 38, up: 0.25, side: 0 }, { mm: 40, up: 0.16, side: 0 }, { mm: 40, up: 0.16, side: 0 }, { mm: 33, up: 0.13 }, { mm: 44, up: 0.24 }, { mm: 42, up: 0.27 }]; // portrait: its own lens and its own room for words

/** The wall is laid like a wall: 20 courses of different height, and no joint runs straight from floor to roof. Still 24 blocks to a course, one per lamp. */
const WALL = (() => { const r = rng(77), hs = Array.from({ length: ROWS }, () => 1 + (r() - 0.5) * 0.42), k = H / hs.reduce((a, b) => a + b), out = []; let y = 0;
  for (let row = 0; row < ROWS; row++) { const h = hs[row] * k, x = Array.from({ length: COLS + 1 }, (_, c) => (c - COLS / 2) * BW + (c && c < COLS ? (r() - 0.5) * BW * 0.42 : 0)); for (let col = 0; col < COLS; col++) out[lampAt(col, row)] = { lamp: lampAt(col, row), col, row, x: (x[col] + x[col + 1]) / 2, y: y + h / 2, w: x[col + 1] - x[col], h }; y += h; } return out; })();
/** The two places that are not the hall: the shaft on the way down, and the empty chamber in 1994. */
const ELSEWHERE = {
  shaft: { eye: [0.25, 1.5, 3.7], look: [0.25, 1.12, 0], mm: 30, up: 0, side: 0.17, tall: { mm: 34, up: 0.02, side: 0 } },
  mine: { eye: [2.4, 5.6, 47], look: [0, 4.6, 0], mm: 31, up: 0.02, side: 0, tall: { mm: 40, up: 0.1, side: 0 } },
};
export const STAFF = 214; // the block we look at closely

export function mount(el, opts = {}) {
  const focus = WALL[opts.focus ?? STAFF];
  const film = { exposure: 1.0, bloom: 0.16, halation: 0.1, cut: 0.85, grain: 0.028, vignette: 0.3, contrast: 0.1, saturation: 0.96, shadows: [0.004, 0.003, 0.005], lights: [0, 0, 0] };
  let state = 0, want = 0, crowd = SEATS, raf = 0, last = 0, yours = new Set(), alone = false, api = {}, where = "hall", far = 0, wantFar = 0, dim = 1, pull = 0, shut = 1;
  const level = new Float32Array(SEATS), aim = new Float32Array(SEATS).fill(1), flare = [], order = [...Array(SEATS).keys()], r0 = rng(5); order.sort(() => r0() - 0.5);
  const stage = createStage(el, { film, still: 0, background: "#050304", maxDpr: opts.maxDpr, capture: opts.capture, reduced: true, label: "A long hall cut in salt. At its end a wall of 480 blocks glows, one lamp behind each." }, ({ scene, renderer, camera, film: f }) => {
    // the rock, painted once on the graphics card
    const rock = new THREE.WebGLRenderTarget(2048, 1684, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.MirroredRepeatWrapping, wrapT: THREE.MirroredRepeatWrapping, anisotropy: 4 });
    { const s = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: ROCK, uniforms: { size: { value: new THREE.Vector2(W, H) }, at: { value: new THREE.Vector2(0, 0) } } })); s.add(q); renderer.setRenderTarget(rock); renderer.render(s, new THREE.Camera()); renderer.setRenderTarget(null); q.geometry.dispose(); q.material.dispose(); }
    const data = new Uint8Array(COLS * ROWS * 4), lamps = new THREE.DataTexture(data, COLS, ROWS); lamps.minFilter = lamps.magFilter = THREE.LinearFilter; const softData = new Uint8Array(COLS * ROWS * 4), soft = new THREE.DataTexture(softData, COLS, ROWS); soft.minFilter = soft.magFilter = THREE.LinearFilter;
    const U = { lamps: { value: lamps }, rock: { value: rock.texture }, patches: { value: new Float32Array(24) }, bounce: { value: 0 }, noteT: { value: 0 }, noteK: { value: 0 }, noteAt: { value: new THREE.Vector3(0, 1.5, 7) }, soft: { value: soft }, macro: { value: 0 }, digits: { value: null }, digitsAt: { value: new THREE.Vector2(focus.x, focus.y) }, handK: { value: 0 }, handA: { value: new THREE.Vector3(-4.6, 0.66, 10.66) }, handB: { value: new THREE.Vector3(4.6, 0.66, 10.66) }, flame: { value: 1 }, depth: { value: 0 }, mirror: { value: 1 }, marks: { value: null } };
    const hallOnly = new THREE.Group(), room = new THREE.Group(), shaft = new THREE.Group(), mine = new THREE.Group(); scene.add(hallOnly, room, shaft, mine);
    const mat = (vertexShader, fragmentShader, o = {}) => new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: U, ...o });

    // the wall
    const g = new THREE.InstancedBufferGeometry(), box = roundedBox(BW - KERF, BH - KERF, 1.2, 0.022, 2); g.index = box.index; g.attributes.position = box.attributes.position; g.attributes.normal = box.attributes.normal; g.instanceCount = SEATS;
    const inst = new Float32Array(SEATS * 4), cell = new Float32Array(SEATS * 4), r = rng(11); for (let i = 0; i < SEATS; i++) { const b = WALL[i + 1], u = (b.col - 11.5) / 11.5, v = (b.row - 8.5) / 11.5, away = u * u * 0.8 + v * v * 0.75, z = 0.10 + 0.5 * (away * 0.55 + r() * 0.6); inst.set([b.x, b.y, z, i + 1 === focus.lamp ? 0.3 : 0.24 + 0.17 * away + r() ** 1.5 * 0.24], i * 4); cell.set([b.w - KERF * (0.6 + r() * 0.9), b.h - KERF * (0.6 + r() * 0.9), b.col, b.row], i * 4); }
    g.setAttribute("inst", new THREE.InstancedBufferAttribute(inst, 4)); g.setAttribute("cell", new THREE.InstancedBufferAttribute(cell, 4)); const wall = new THREE.Mesh(g, mat(BLOCK_V, BLOCK_F)); wall.frustumCulled = false; hallOnly.add(wall);
    const kerf = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat(VERT, `varying vec3 P, N; ${LAMPS} void main(){ vec2 u = vec2(P.x / ${num(W)} + .5, P.y / ${num(H)}); float l = texture2D(lamps, u).r; gl_FragColor = vec4(vec3(.5, .30, .19) * l * .5, 1.); }`)); kerf.position.set(0, H / 2, -0.05); hallOnly.add(kerf);
    // the numbers cut into the blocks around the one we look at
    const board = (w, h, draw) => { const c = Object.assign(document.createElement("canvas"), { width: w, height: h }), x = c.getContext("2d"), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; const again = () => { x.fillStyle = "#000"; x.fillRect(0, 0, w, h); x.fillStyle = "#fff"; draw(x); t.needsUpdate = true; }; again(); document.fonts?.load('92px "Alike Angular"').then(() => { again(); api.wake?.(); }).catch(() => {}); return t; };
    U.digits.value = board(1536, 1536, (x) => { x.font = '84px "Alike Angular", Georgia, serif'; const kx = 1536 / (BW * 3.4), ky = 1536 / (BH * 3.4); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c = focus.col + i, r = focus.row + j; if (c < 0 || r < 0 || c >= COLS || r >= ROWS) continue; const n = lampAt(c, r), b = WALL[n]; x.fillText(String(n), 768 + (b.x - b.w / 2 - focus.x) * kx + 52, 768 - (b.y - b.h / 2 - focus.y) * ky - 58); } });
    U.marks.value = board(512, 1152, (x) => { x.font = '150px "Alike Angular", Georgia, serif'; for (let k = 0; k < 6; k++) x.fillText(`${(k + 1) * 50} m`, 14, k * 192 + 146); });

    // the room
    const cut = mat(VERT, CUT_F), plane = (into, w, h, x, y, z, rx, ry, m) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(x, y, z); q.rotation.set(rx, ry, 0); into.add(q); return q; }, floor = mat(VERT, FLOOR_F);
    plane(room, L, H, -W / 2, H / 2, L / 2, 0, Math.PI / 2, cut); plane(room, L, H, W / 2, H / 2, L / 2, 0, -Math.PI / 2, cut); plane(room, W, L, 0, H, L / 2, Math.PI / 2, 0, cut); plane(room, W, H, 0, H / 2, L, 0, Math.PI, cut); plane(room, W, L, 0, 0, L / 2, -Math.PI / 2, 0, floor);
    plane(mine, W, H, 0, H / 2, 0.1, 0, 0, cut); // before there was a wall of lamps, the chamber simply ended

    // chairs and people
    const many = (into, m, seats, tints, bodies) => { const q = new THREE.InstancedBufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(m.P, 3)); q.setAttribute("normal", new THREE.Float32BufferAttribute(m.N, 3)); q.setAttribute("tint", new THREE.Float32BufferAttribute(m.K, 3)); const a = new THREE.InstancedBufferAttribute(new Float32Array(seats.flat()), 4); q.setAttribute("seat", a); q.setAttribute("body", new THREE.InstancedBufferAttribute(new Float32Array((bodies ?? seats.map(() => [1, 1, 0])).flat()), 3)); let v = DARK_V; if (tints) { q.setAttribute("cloth", new THREE.InstancedBufferAttribute(new Float32Array(tints.flat()), 3)); q.setAttribute("hair", new THREE.InstancedBufferAttribute(new Float32Array(tints.hair.flat()), 3)); v = "attribute vec3 cloth, hair; " + DARK_V.replace("K = tint;", "K = tint.r > .99 ? cloth : abs(tint.r - tint.b) < .001 ? hair : tint;"); } q.instanceCount = seats.length; const x = new THREE.Mesh(q, mat(v, DARK_F)); x.frustumCulled = false; into.add(x); return { mesh: x, a }; };
    const col3 = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, rr = rng(21), one = (list) => list[Math.floor(rr() * list.length)], LOOKS = [0, 0, 0, 1, 1, 2, 3, 5, 0, 1, 2, 0, 1, 3, 5, 0, 1, 4];
    /** A crowd: where everyone is, then who they are. No two alike in height, width, lean and coat. */
    const crowdOf = (into, spots, stands) => { const groups = [0, 1, 2, 3, 4, 5].map(() => ({ seats: [], tints: Object.assign([], { hair: [] }), bodies: [], who: [] })); spots.forEach((p, i) => { const q = groups[one(LOOKS)]; q.seats.push(p); q.tints.push(col3(one(COATS))); q.tints.hair.push(col3(one(HAIR))); q.bodies.push([0.92 + rr() * 0.2, 0.93 + rr() * 0.13, (rr() - 0.5) * 0.12]); q.who.push(i); }); return groups.flatMap((q, v) => (q.seats.length ? [{ ...many(into, person(v, stands), q.seats, q.tints, q.bodies), who: q.who, home: q.seats.map((s) => s[1]) }] : [])); };
    const flames = (into, spots) => { const q = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1); q.index = b.index; q.attributes.position = b.attributes.position; q.setAttribute("spot", new THREE.InstancedBufferAttribute(new Float32Array(spots.flat()), 4)); q.instanceCount = spots.length; const x = new THREE.Mesh(q, mat(FLAME_V, FLAME_F, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); x.frustumCulled = false; into.add(x); };
    const seats = [], heads = []; for (let i = 0; i < SEATS; i++) { const { col, row } = place(i + 1), x = seatX(col), z = seatZ(row); seats.push([x, 0, z, (rr() - 0.5) * 0.08]); heads.push([x + (rr() - 0.5) * 0.08, 0, z - 0.02 + (rr() - 0.5) * 0.06, (rr() - 0.5) * 0.7]); }
    many(hallOnly, chair(), seats); const people = crowdOf(hallOnly, heads);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(11, 0.55, 6.6), floor); slab.position.set(0, 0.275, 7.2); hallOnly.add(slab); many(hallOnly, piano(), [[0.35, 0.55, 7.2, 0]]);
    flames(hallOnly, Array.from({ length: 9 }, (_, i) => [-4.6 + i * 1.15, 0.66, 10.66, 0.75])); // the players' own lamps, set down along the edge of the stage
    crowdOf(hallOnly, [[-6.7, 0, 3.4, 2.6]], true); // the attendant, for size: the wall behind is eight times as high

    // the way down: rock, guide rails, a mesh door, and the backs of the people in front of you
    plane(shaft, 16, 11, 0, 1.4, 0, 0, 0, mat(VERT, SHAFT_F)); const beams = new THREE.Group(); shaft.add(beams);
    const steel = "#6b5a4c", bar = (w, h, d, x, y, z) => [at(new THREE.BoxGeometry(w, h, d), x, y, z), steel];
    const rail = many(shaft, merge([bar(0.12, 11, 0.14, -1.75, 1.4, 0.42), bar(0.12, 11, 0.14, 2.35, 1.4, 0.42)]), [[0, 0, 0, 0]]), bunton = many(shaft, merge([bar(9, 0.17, 0.13, 0.3, 0, 0.3), bar(0.26, 0.42, 0.05, -1.75, 0, 0.51), bar(0.26, 0.42, 0.05, 2.35, 0, 0.51)]), [0, 1, 2, 3].map((k) => [0, k * 3 - 4, 0, 0]));
    many(shaft, merge([bar(0.07, 3, 0.07, -0.72, 1.3, 1.62), bar(0.07, 3, 0.07, 1.36, 1.3, 1.62), bar(6, 0.08, 0.07, 0.3, 2.42, 1.62), bar(6, 0.1, 0.07, 0.3, 0.98, 1.62), bar(6, 0.1, 0.09, 0.3, 0.05, 1.62)]), [[0, 0, 0, 0]]); plane(shaft, 7, 3.2, 0.3, 1.35, 1.6, 0, 0, mat(VERT, MESH_F, { transparent: true, depthWrite: false }));
    const lampAtRail = (() => { const turn = (pts, col) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 28); g.computeVertexNormals(); return [g, col]; }, brass = "#c08a45", iron = "#4a4038", g = [turn([[0.001, 0], [0.062, 0], [0.066, 0.008], [0.066, 0.075], [0.06, 0.084], [0.05, 0.09], [0.048, 0.1]], brass), turn([[0.05, 0.2], [0.06, 0.205], [0.06, 0.222], [0.044, 0.25], [0.04, 0.285], [0.018, 0.305], [0.001, 0.308]], iron), turn([[0.068, 0.036], [0.071, 0.04], [0.068, 0.045]], brass)];
      for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + 0.3; g.push([at(new THREE.CylinderGeometry(0.0035, 0.0035, 0.12, 6), Math.cos(a) * 0.055, 0.15, Math.sin(a) * 0.055), iron]); }
      g.push([at(new THREE.TorusGeometry(0.03, 0.004, 6, 18), 0, 0.336, 0), iron], [at(new THREE.TorusGeometry(0.024, 0.005, 6, 14, Math.PI * 1.4).rotateZ(-0.4), 0, 0.386, 0), iron]); return merge(g); })();
    const hang = [[-0.28, 0.56, 1.86, 0.1], [0.42, 0.54, 1.88, 0.9], [1.02, 0.565, 1.85, 0.4], [1.72, 0.55, 1.87, 1.7], [-1.05, 0.55, 1.86, 2.2]]; many(shaft, lampAtRail, hang, null, hang.map(() => [1.25, 1.25, 0])); flames(shaft, hang.map(([x, y, z]) => [x, y + 0.185, z, 0.62])); // hung on the rail: a hand is busy holding on

    // the last shift, 1994: forty people, each with a lamp, and nobody else for three hundred metres
    { const ring = Array.from({ length: 40 }, (_, i) => { const a = -0.2 + ((i + rr() * 0.6) / 40) * (Math.PI + 0.4), d = 2.1 + (i % 3) * 0.8 + rr() * 0.3; return [Math.cos(a) * d * 1.25, 0, 14 - Math.sin(a) * d, Math.PI - (a - Math.PI / 2) + (rr() - 0.5) * 0.4]; }); crowdOf(mine, ring, true); flames(mine, ring.map(([x, , z, r]) => [x - Math.sin(r) * 0.28 + 0.2 * Math.cos(r), 0.92 + rr() * 0.1, z - Math.cos(r) * 0.28, 0.62])); }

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
    /** Down the shaft (far = metres below ground) or into the empty chamber (far = metres the last note has travelled). */
    function elsewhere(q, t) {
      const tall = camera.aspect < 1, down = where === "shaft", o = { ...q, ...(tall && q.tall) }, w = el.clientWidth, h = el.clientHeight, shake = down ? pull * 0.006 : 0;
      camera.position.set(o.eye[0] + Math.sin(far * 5.1) * shake, o.eye[1] + Math.sin(far * 7.7) * shake, o.eye[2]); camera.lookAt(...o.look); camera.fov = tall ? lens(o.mm, 0.72) : lens(o.mm, Math.min(camera.aspect, 1.9)); camera.near = 0.08; camera.far = 90; camera.setViewOffset(w, h, -o.side * w, o.up * h, w, h);
      U.mirror.value = 0; U.bounce.value = 0; U.patches.value.fill(0); U.macro.value = 0; f.look.vignette.value = 0.42; f.look.bloom.value = 0.2; U.flame.value = 1;
      if (down) { U.noteK.value = 0; U.depth.value = far; U.handK.value = 2.1; U.handA.value.set(-0.9, 0.78, 1.55); U.handB.value.set(1.6, 0.78, 1.55); for (let k = 0; k < 4; k++) bunton.a.setY(k, k * 3 - 4 + (far % 3)); bunton.a.needsUpdate = true; }
      else { U.handK.value = 40; U.handA.value.set(-1.8, 1.5, 13); U.handB.value.set(1.8, 1.5, 13); U.noteAt.value.set(0, 1.6, 13); U.noteT.value = far; U.noteK.value = 0.3 * smooth(far / 3) * (1 - smooth((far - 95) / 40)); }
    }
    return {
      render(p, t) {
        hallOnly.visible = where === "hall"; room.visible = where !== "shaft"; shaft.visible = where === "shaft"; mine.visible = where === "mine"; f.look.exposure.value = dim;
        if (where !== "hall") return elsewhere(ELSEWHERE[where], t);
        const tall = camera.aspect < 1, i = clamp(Math.floor(state), 0, SHOTS.length - 2), k = smooth(state - i); const shot = (n) => { const q = { ...SHOTS[n], ...(tall && TALL[n]) }; return q.near ? { ...q, eye: [focus.x + BW * 0.28, focus.y + 0.02, q.near], look: [focus.x + BW * 0.28, focus.y + 0.05, 0] } : q; }; let a = shot(i), b = shot(i + 1);
        if (i === 3) a = b; // in the dark nobody sees the cut
        if (i === 1) { const q = 1 - (1 - k) ** 1.6; a = { ...a, eye: a.eye.map((v, j) => (j === 2 ? Math.exp(lerp(Math.log(v), Math.log(b.eye[2]), q)) : lerp(v, b.eye[j], k))), look: a.look.map((v, j) => lerp(v, b.look[j], k)) }; b = { ...b, eye: a.eye, look: a.look }; }
        const mix3 = (p, q) => p.map((v, j) => lerp(v, q[j], k)); camera.position.set(...mix3(a.eye, b.eye)); camera.lookAt(...mix3(a.look, b.look)); const mm = lerp(a.mm, b.mm, k); camera.fov = tall ? lens(mm, 0.72) : lens(mm, Math.min(camera.aspect, 1.9)); camera.near = 0.08; camera.far = 90;
        const w = el.clientWidth, h = el.clientHeight; camera.setViewOffset(w, h, -lerp(a.side, b.side, k) * w, lerp(a.up, b.up, k) * h, w, h);
        U.macro.value = smooth(clamp(1 - Math.abs(state - 2.4) / 0.95) * 1.7); f.look.vignette.value = lerp(0.3, 0.2, U.macro.value); f.look.bloom.value = lerp(0.16, 0.07, U.macro.value);
        U.mirror.value = 1; api.light(yours); const on = state > 5.6 ? 1 - smooth((state - 5.6) / 0.3) : Math.max(shut, 0.55 * smooth((state - 4.5) / 0.3)); U.handK.value = 1.5 * on; U.flame.value = on; U.handA.value.set(-4.6, 0.72, 10.72); U.handB.value.set(4.6, 0.72, 10.72);
      },
      dispose() { rock.dispose(); lamps.dispose(); soft.dispose(); U.digits.value.dispose(); U.marks.value.dispose(); },
    };
  });
  if (!stage.ok) return { ok: false };

  // ---- the clock: runs only while something is changing ----
  let pace = 0.016, quality = 1, late = 0, noteS = null, noteAmp = 0, noteTime = 1;
  const tick = (now) => {
    raf = 0; const gap = Math.max(0, (now - last) / 1000), dt = Math.min(0.3, gap); last = now; let busy = false; // a slow machine takes bigger steps, not longer
    pace = lerp(pace, Math.min(gap, 0.3), 0.25); if (pace > 0.03 && quality > 0.45 && ++late > 5) { quality *= 0.8; late = 0; api.sharp(quality); } // and fewer pixels
    state += (want - state) * (1 - Math.exp(-7 * dt)); if (Math.abs(want - state) < 0.0006) state = want; else busy = true;
    if (where === "hall") busy = settle(dt) || busy;
    else { const step = (wantFar - far) * (1 - Math.exp(-6 * dt)); far += step; pull = lerp(pull, Math.min(1, Math.abs(step) / (dt * 3 + 1e-4)), 0.2); busy = Math.abs(wantFar - far) > 0.004; if (!busy) far = wantFar; }
    stage.redraw(); if (busy && !document.hidden) wake(); else if (quality < 1 && !opts.capture) rest = setTimeout(() => { api.sharp(1); stage.redraw(); }, 260); // standing still there is time for all of them
  };
  let rest = 0; const wake = () => { if (rest) { clearTimeout(rest); rest = 0; api.sharp(quality); } if (!raf) { if (performance.now() - last > 120) last = performance.now(); raf = requestAnimationFrame(tick); } };
  const playing = (s) => s > 4.6 && s <= 5.6; let hover = 0;
  /** Move every lamp towards where it should be. True while anything still moves. dt = Infinity jumps. */
  function settle(dt) {
    const s = state; let busy = false;
    const near = playing(s) ? hover : 0; shut = s < 2.55 ? 1 : s < 3 ? 1 - smooth((s - 2.55) / 0.42) : 0; // the shutter
    const going = s > 5.6; if (going) { shut = 1; flare.length = 0; noteS = null; }
    for (let i = 0; i < SEATS; i++) { const a = i + 1 === near ? 1.1 : going ? aim[i] * (alone ? 1.5 : 1) : aim[i] * Math.max(shut, playing(s) ? 0.42 : 0), k = a > level[i] ? 5 : 3.2, d = a - level[i]; if (Math.abs(d) > 0.004) { level[i] += dt === Infinity ? d : d * (1 - Math.exp(-k * dt)); busy = true; } else level[i] = a; }
    for (let j = flare.length - 1; j >= 0; j--) { const q = flare[j]; q.t += dt === Infinity ? 0 : dt; const v = clamp(1 - q.t / q.T); if (v <= 0) { flare.splice(j, 1); continue; } const o = WALL[q.lamp], b = 1.5 * v * v * Math.min(1, 0.35 + q.t * 9), ring = q.t * 6.5, loud = 1.15 * Math.exp(-q.t * 0.95); // the block itself keeps the length of the note; a ring of light runs out from it across the wall
      for (let i = 0; i < SEATS; i++) { const w = WALL[i + 1], far = Math.hypot(w.x - o.x, w.y - o.y); level[i] = Math.max(level[i], b * Math.exp(-far * far * (1.1 + 1.6 * v)), loud * Math.exp(-((far - ring) ** 2) * 1.7)); } busy = true; }
    const U = api.U;
    if (s > 3.2 && s < 4.97 && !noteS) { const q = clamp((s - 3.3) / 1.6); U.noteAt.value.set(0.4, 1.6, 7.2); U.noteT.value = 62 * 1.02 * q * 3.6; U.noteK.value = 1.15 * smooth((s - 3.26) / 0.1) * (1 - 0.42 * smooth(q)) * (1 - smooth((s - 4.74) / 0.22)); } // it runs the length of the hall almost four times before you have finished the sentence
    else if (noteS) { noteS.t += dt === Infinity ? 0 : dt; const v = clamp(1 - noteS.t / noteS.T); U.noteT.value = noteS.t * 90; U.noteK.value = noteAmp * v * v; if (v <= 0) noteS = null; busy = true; } // the picture runs at a quarter of the speed of sound, or nobody would see it
    else U.noteK.value = 0;
    api.seat(going ? 0 : crowd); return busy;
  }
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  settle(Infinity); stage.redraw(); const vis = () => !document.hidden && wake(); document.addEventListener("visibilitychange", vis); api.wake = wake;
  return {
    ok: true, canvas: stage.canvas, get state() { return state; },
    go(s) { if (where !== "hall") { where = "hall"; dim = 1; state = want = clamp(s, 0, 6); settle(Infinity); } want = clamp(s, 0, 6); calm ? this.frame(want) : wake(); },
    /** Somewhere else for a while: "shaft" at so many metres down, "mine" after so many metres of song. light 0…1 fades it. */
    visit(place, metres, light = 1) { if (where === place && wantFar === metres && dim === light) return; if (where !== place || calm) far = metres; where = place; wantFar = metres; dim = light; wake(); },
    /** Covered by paper: be at `s` without drawing anything. */
    park(s) { if (where === "hall" && state === s && !raf) return; where = "hall"; dim = 1; cancelAnimationFrame(raf); raf = 0; flare.length = 0; noteS = null; state = want = s; settle(Infinity); },
    /** Draw exactly this state and stay there: posters and tests. */
    frame(s) { where = "hall"; dim = 1; state = want = s; settle(Infinity); stage.redraw(); },
    crowd(n) { crowd = n; wake(); },
    /** Which lamps hang behind the wall (a Set or "all"), and which of them are the visitor's own: those shine blue. */
    lamps(set, own) { alone = set !== "all" && set.size < 8; yours = new Set(own); for (let i = 0; i < SEATS; i++) aim[i] = set === "all" || set.has(i + 1) ? 1 : 0; wake(); },
    strike(lamp, T) { const { col, row } = place(lamp); if (flare.length > 7) flare.shift(); flare.push({ lamp, T, t: 0 }); api.U.noteAt.value.set(WALL[lamp].x, WALL[lamp].y, 0.6); noteS = { t: 0, T }; noteAmp = 0.75; wake(); },
    /** The block under the pointer lights a little, so you see it can be struck. */
    over(lamp) { if (hover === (lamp ?? 0)) return; hover = lamp ?? 0; wake(); },
    pick(x, y) { const b = el.getBoundingClientRect(), v = new THREE.Vector3(((x - b.left) / b.width) * 2 - 1, 1 - ((y - b.top) / b.height) * 2, 0.5).unproject(api.camera), o = api.camera.position, d = v.sub(o); if (d.z >= 0) return null; const t = (0.4 - o.z) / d.z, X = o.x + d.x * t, Y = o.y + d.y * t; if (Math.abs(X) > W / 2 || Y < 0 || Y > H) return null; const n = WALL.findIndex((b) => b && Math.abs(X - b.x) <= b.w / 2 && Math.abs(Y - b.y) <= b.h / 2); return n > 0 ? n : null; },
    destroy() { cancelAnimationFrame(raf); clearTimeout(rest); document.removeEventListener("visibilitychange", vis); stage.destroy(); },
  };
}
