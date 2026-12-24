// acorn-to-chair · One cloud of grains is an acorn, then an oak, then the chair made from it.
// The three shapes are really built (a lathe with scales, a branching tree with leaves, a chair turned from measured parts) and
// sampled into the same 84 000 points, so nothing dissolves into generic dust: on the way the grains rise as sap, fall as
// shavings, and land. Each grain is a lit speck with a normal, so the forms have a light side and a shade side.
//
//   const a = mount(el, { by: "scroll", track: section });       // 0 acorn · 0.5 oak · 1 chair; it rests at each
//   mount(el, { shapes: [fnA, fnB, fnC] })    // your own: fn(add, rng) calls add(x, y, z, nx, ny, nz, "#colour", size)
//
// There is no simulation state: position = f(p, t, seed) in the vertex shader, so it scrubs both ways and costs one draw call.
// 84 000 points; 34 000 on phones (done for you under 640 px).
import { THREE, createStage, rng, lerp, clamp, span, shots } from "./_stage.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
/** Even points over a mesh-like surface of revolution: profile [[r, y], …]. */
function turned(add, r, profile, color, { n, bump, at = [0, 0, 0], size = 1 }) {
  const seg = []; let area = 0; for (let i = 1; i < profile.length; i++) { const [a, b] = [profile[i - 1], profile[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); area += l * (a[0] + b[0]); seg.push([area, a, b, l]); }
  for (let k = 0; k < n; k++) { const q = r() * area, s = seg.find((x) => x[0] >= q), t = r(), th = r() * 6.2832, [, a, b, l] = s; let R = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t), nr = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l; if (nr < 0 && a[0] + b[0] > 0.1) { nr = -nr; ny = -ny; } let c = color; if (bump) { const m = bump(th, y, R); R += m.d; c = m.c ?? c; } add(at[0] + Math.cos(th) * R, at[1] + y, at[2] + Math.sin(th) * R, Math.cos(th) * nr, ny, Math.sin(th) * nr, c, size); }
}
/** Points on a tapering round bar from a to b. */
function bar(add, r, a, b, r0, r1, n, color, size = 1) { const d = b.clone().sub(a), u = Math.abs(d.y) > 0.9 * d.length() ? V(1, 0, 0) : V(0, 1, 0), s = d.clone().cross(u).normalize(), t = d.clone().cross(s).normalize(); for (let i = 0; i < n; i++) { const k = r(), th = r() * 6.2832, R = lerp(r0, r1, k), m = s.clone().multiplyScalar(Math.cos(th)).addScaledVector(t, Math.sin(th)); add(a.x + d.x * k + m.x * R, a.y + d.y * k + m.y * R, a.z + d.z * k + m.z * R, m.x, m.y, m.z, color(k, th), size); } }

function acorn(add, r) {
  const nut = []; for (let i = 0; i <= 26; i++) { const u = i / 26, y = lerp(-1.42, 0.35, u); nut.push([0.86 * Math.pow(Math.sin(Math.min(1, u * 1.18 + 0.02) * Math.PI * 0.5), 0.62) * (1 - 0.05 * u), y]); } nut[0][0] = 0; nut.unshift([0, -1.62], [0.035, -1.58], [0.05, -1.46]);
  turned(add, r, nut, "#c98d43", { n: 38000, size: 1.35, bump: (th, y) => { const g = Math.sin(th * 34 + Math.sin(y * 3) * 0.6); return { d: g * 0.004, c: g > 0.72 ? "#8f5a22" : y < -1.3 ? "#6d421b" : y > 0.05 ? "#e0ad62" : g < -0.6 ? "#d79c50" : "#c98d43" }; } });
  const cup = []; for (let i = 0; i <= 20; i++) { const a = (i / 20) * Math.PI * 0.5; cup.push([1.02 * Math.cos(a * 0.98), 0.18 + 0.78 * Math.sin(a)]); }
  turned(add, r, cup, "#6b5230", { n: 40000, size: 1.3, bump: (th, y, R) => { const row = (y - 0.18) / 0.078, k = Math.floor(row), n = Math.max(6, Math.round(R * 34)), u = ((th / 6.2832) * n + (k % 2) * 0.5) % 1, v = row - k, tip = Math.max(0, 1 - Math.abs(u - 0.5) * 2 - v * 0.55); return { d: 0.075 * tip, c: tip > 0.55 ? "#b49260" : tip > 0.25 ? "#86683d" : "#3d2c18" }; } });
  for (let i = 0; i < 12; i++) { const a = i / 12, b = (i + 1) / 12, q = (u) => V(0.05 * Math.sin(u * 4) + 0.34 * u * u, 0.94 + 0.62 * u, 0); bar(add, r, q(a), q(b), 0.085 - 0.02 * a + (i === 11 ? 0.03 : 0), 0.085 - 0.02 * b + (i > 9 ? 0.03 : 0), 420, () => (r() > 0.5 ? "#7d6440" : "#57432a")); }
  for (let i = 0; i < 2000; i++) { const th = r() * 6.2832, q = Math.sqrt(r()); add(Math.cos(th) * q * 0.99, 0.17, Math.sin(th) * q * 0.99, 0, -1, 0, "#4a371f"); }
}
function oak(add, r) {
  const tips = [], grow = (a, dir, len, rad, depth) => {
    const steps = 3; let p = a.clone(), d = dir.clone(); for (let i = 0; i < steps; i++) { const n = p.clone().addScaledVector(d, len / steps), r0 = rad * (1 - 0.2 * (i / steps)), r1 = rad * (1 - 0.2 * ((i + 1) / steps)); bar(add, r, p, n, r0, r1, Math.round((len / steps) * rad * 21000 * (depth ? 0.6 : 1) + 5), (k, th) => (Math.sin(th * 7 + n.y * 9) > 0.2 ? "#7d6549" : "#4c3a25"), 1.45); p = n; d.add(V((r() - 0.5) * 0.42, (r() - 0.35) * 0.2, (r() - 0.5) * 0.42)).normalize(); }
    if (depth >= 4 || rad < 0.012) return tips.push(p); if (depth >= 3) tips.push(p.clone());
    const n = depth === 0 ? 6 : depth === 1 ? 3 : 3, off = r() * 6.28; for (let i = 0; i < n; i++) { const th = off + (i / n) * 6.2832 + (r() - 0.5) * 0.7, sp = depth === 0 ? 0.85 + r() * 0.5 : 0.6 + r() * 0.45, s = V(Math.cos(th), 0, Math.sin(th)); grow(p, d.clone().multiplyScalar(Math.cos(sp)).addScaledVector(s, Math.sin(sp)).add(V(0, 0.1, 0)).normalize(), len * (0.7 + r() * 0.16), rad * 0.6, depth + 1); }
  };
  for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.28 + r(); bar(add, r, V(Math.cos(a) * 0.42, -1.62, Math.sin(a) * 0.42), V(Math.cos(a) * 0.08, -1.32, Math.sin(a) * 0.08), 0.02, 0.1, 420, () => "#5a452d", 1.4); }
  grow(V(0, -1.62, 0), V(0.05, 1, 0), 0.86, 0.17, 0);
  const G = ["#4f7a35", "#6d9440", "#3b6230", "#8fae4c", "#2c4d2a"], each = 230; for (const t of tips) { const R = 0.2 + r() * 0.12; for (let i = 0; i < each; i++) { const n = V(r() - 0.5, r() - 0.42, r() - 0.5).normalize(), q = R * Math.cbrt(0.25 + 0.75 * r()); const out = t.clone().addScaledVector(n, q), away = V(out.x, out.y - 0.35, out.z).normalize(); n.lerp(away, 0.6).normalize(); add(out.x, out.y * 1.0, out.z, n.x, n.y, n.z, G[Math.min(4, Math.floor(r() * 3.4 + (n.y < 0 ? 1.6 : 0)))], 1.22); } }
}
function chair(add, r) { // a spindle-back chair: dished seat, four splayed turned legs, stretchers, nine spindles, a steamed bow
  const wood = (k, th) => { const g = Math.sin(th * 3 + k * 24); return g > 0.55 ? "#b67f45" : g < -0.5 ? "#8d5c2c" : "#a26d38"; }, S = -0.28, seat = (a, q) => { const w = 0.86 * (1 - 0.08 * Math.sin(a)), d = 0.78; return [Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.75 * w * q, Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.75 * d * q]; };
  for (let i = 0; i < 15000; i++) { const a = r() * 6.2832, q = Math.sqrt(r()), [x, z] = seat(a, q), dish = 0.075 * Math.max(0, 1 - ((x / 0.62) ** 2 + ((z - 0.1) / 0.55) ** 2)), up = r() > 0.32, g = Math.sin(x * 34 + Math.sin(z * 3 + x * 2) * 1.6); add(x, up ? S - dish : S - 0.13, z, up ? -x * 0.25 : 0, up ? 1 : -1, up ? -z * 0.2 : 0, g > 0.5 ? "#bd8648" : g < -0.6 ? "#94602f" : "#a9733c"); }
  for (let i = 0; i < 6000; i++) { const a = r() * 6.2832, k = r(), [x, z] = seat(a, 1 - 0.09 * k), l = Math.hypot(x, z); add(x, S - 0.13 * k, z, x / l, -0.35 * k, z / l, wood(a, 0)); }
  const leg = (x, z, X, Z) => { const top = V(x, S - 0.1, z), foot = V(X, -1.62, Z), P = [[0, 0.055], [0.12, 0.075], [0.3, 0.082], [0.42, 0.06], [0.45, 0.085], [0.48, 0.06], [0.72, 0.058], [1, 0.036]]; for (let i = 1; i < P.length; i++) bar(add, r, top.clone().lerp(foot, P[i - 1][0]), top.clone().lerp(foot, P[i][0]), P[i - 1][1], P[i][1], Math.round((P[i][0] - P[i - 1][0]) * 2600), wood); return (u) => top.clone().lerp(foot, u); };
  const L = [leg(-0.55, 0.5, -0.8, 0.82), leg(0.55, 0.5, 0.8, 0.82), leg(-0.46, -0.5, -0.68, -0.88), leg(0.46, -0.5, 0.68, -0.88)], bulge = (a, b, n) => { const m = a.clone().lerp(b, 0.5); bar(add, r, a, m, 0.03, 0.052, n, wood); bar(add, r, m, b, 0.052, 0.03, n, wood); }; bulge(L[0](0.62), L[2](0.62), 700); bulge(L[1](0.62), L[3](0.62), 700); bulge(L[0](0.62).lerp(L[2](0.62), 0.5), L[1](0.62).lerp(L[3](0.62), 0.5), 800);
  const bow = (u) => { const a = u * Math.PI, x = -Math.cos(a) * 0.76, h = Math.sin(a) ** 0.62; return V(x * (1 - 0.06 * (1 - h)), S + 1.62 * h, -0.56 - 0.42 * h + 0.12 * Math.cos(a) ** 2); }; for (let i = 0; i < 40; i++) bar(add, r, bow(i / 40), bow((i + 1) / 40), 0.043, 0.043, 190, wood);
  for (let i = 0; i < 9; i++) { const k = (i - 4) / 4, u = 0.5 + k * 0.33, t = bow(u), b = V(k * 0.5, S, -0.6 + 0.07 * k * k), m = b.clone().lerp(t, 0.42); bar(add, r, b, m, 0.018, 0.031, 420, wood); bar(add, r, m, t, 0.031, 0.015, 560, wood); }
}

const VERT = `attribute vec3 b0, b1, b2, n0, n1, n2, c0, c1, c2; attribute vec4 seed; attribute vec3 size; uniform float P, T, px; varying vec3 col; varying float a;
vec3 swirl(vec3 p){ return vec3(sin(p.y*2.1+p.z*1.3), sin(p.z*1.9+p.x*1.7), sin(p.x*2.3+p.y*1.1)) + .5*vec3(sin(p.z*4.3+p.y*2.), sin(p.x*4.1+p.z*2.2), sin(p.y*3.7+p.x*2.6)); }
void main(){
  float leg = P < .5 ? 0. : 1., q = fract(min(P * 2., 1.9999)); if (P >= .9999) q = 1.;
  vec3 A = leg < .5 ? b0 : b1, B = leg < .5 ? b1 : b2, NA = leg < .5 ? n0 : n1, NB = leg < .5 ? n1 : n2, CA = leg < .5 ? c0 : c1, CB = leg < .5 ? c1 : c2; float SA = leg < .5 ? size.x : size.y, SB = leg < .5 ? size.y : size.z;
  // growing: grains leave from the bottom up. Making: they leave from the top down, fall as shavings, and rebuild from the feet.
  float order = leg < .5 ? (A.y + 1.7) / 3.4 * .5 + seed.x * .5 : (1.9 - A.y) / 3.6 * .45 + seed.x * .3 + (B.y + 1.7) / 3.2 * .25, k = smoothstep(0., 1., clamp((q - .12 - order * .42) / .34, 0., 1.)), air = 4. * k * (1. - k);
  vec3 p = mix(A, B, k); p += swirl(p * .8 + seed.yzw * 1.2 + T * .12) * air * (leg < .5 ? .24 : .3); p.y += air * (leg < .5 ? .25 : -.1); float th = air * (seed.y - .3) * (leg < .5 ? 1.7 : -1.3); p.xz = mat2(cos(th), -sin(th), sin(th), cos(th)) * p.xz * (1. + air * .22 * seed.z);
  vec3 N = normalize(mix(NA, NB, k) + 1e-4); float leaf = leg < .5 ? k : 1. - k; p += leaf * step(1.2, leg < .5 ? SB : SA) * .012 * vec3(sin(T * 1.3 + p.x * 4.), sin(T * 1.7 + p.z * 5.), cos(T * 1.1 + p.y * 4.));
  vec4 mv = modelViewMatrix * vec4(p, 1.); vec3 n = normalize(mat3(modelMatrix) * N), wp = (modelMatrix * vec4(p, 1.)).xyz, L = normalize(vec3(-.62, .72, .5));
  float d = max(0., dot(n, L)), rim = pow(max(0., 1. - abs(normalize(normalMatrix * N).z)), 3.), under = .5 + .5 * n.y, floorAo = smoothstep(-1.75, -.9, wp.y) * .35 + .65;
  vec3 c = mix(CA, CB, k); col = c * (vec3(1., .93, .82) * d * 1.9 + vec3(.46, .45, .48) * (.3 + .5 * under) * floorAo) + rim * vec3(1., .82, .6) * .16 * max(0., n.x + .4) + c * air * .35;
  float back = normalize(normalMatrix * N).z; a = mix(1., .9, air); gl_Position = projectionMatrix * mv; gl_PointSize = px * mix(SA, SB, k) * (1. + air * .25) * (.72 + .56 * seed.w) * (back < -.25 && air < .2 ? .9 : 1.) / -mv.z;
}`;
const FRAG = "varying vec3 col; varying float a; void main(){ vec2 q = gl_PointCoord - .5; float r = dot(q, q); if (r > .25) discard; gl_FragColor = vec4(col * (1.12 - r * 1.5), a); }";

export function mount(el, opts = {}) {
  const ground = opts.ground ?? "#ffd97a", total = opts.count ?? (el.clientWidth < 640 ? 34000 : 84000);
  return createStage(el, { label: "Grains form an acorn, an oak and a chair", still: 0.5, film: { bloom: 0.02, halation: 0.02, grain: 0.03, vignette: 0.22, exposure: 1.55, contrast: 0.2, saturation: 1.12, cut: 2 }, ...opts }, ({ scene, camera }) => {
    const shapes = (opts.shapes ?? [acorn, oak, chair]).map((fn, i) => { const r = rng(7 + i), P = [], col = new THREE.Color(), memo = {}; fn((x, y, z, nx, ny, nz, c, s = 1) => { const q = (memo[c] ??= col.set(c).toArray()); P.push([x, y, z, nx, ny, nz, q[0], q[1], q[2], s]); }, r); for (let j = P.length - 1; j > 0; j--) { const k = Math.floor(r() * (j + 1)); [P[j], P[k]] = [P[k], P[j]]; } return P; }); // shuffled, so any count is an even sample
    const g = new THREE.BufferGeometry(), r = rng(99), arr = (n) => new Float32Array(total * n), size = arr(3), seed = arr(4); for (let i = 0; i < total * 4; i++) seed[i] = r();
    shapes.forEach((S, k) => { const b = arr(3), n = arr(3), c = arr(3); for (let i = 0; i < total; i++) { const q = S[i % S.length]; for (let j = 0; j < 3; j++) { b[i * 3 + j] = q[j]; n[i * 3 + j] = q[3 + j]; c[i * 3 + j] = q[6 + j]; } size[i * 3 + k] = q[9] * (S.length < total ? 0.9 : 1); } for (const [name, v] of [["b", b], ["n", n], ["c", c]]) g.setAttribute(name + k, new THREE.BufferAttribute(v, 3)); });
    g.setAttribute("position", g.attributes.b0); g.setAttribute("size", new THREE.BufferAttribute(size, 3)); g.setAttribute("seed", new THREE.BufferAttribute(seed, 4));
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: false, uniforms: { P: { value: 0 }, T: { value: 0 }, px: { value: 1 } } }), cloud = new THREE.Points(g, mat); cloud.frustumCulled = false; const turn = new THREE.Group(); turn.add(cloud); scene.add(turn);
    const bg = new THREE.Color(ground); scene.background = bg;
    // the shadow on the ground is part of the drawing: a soft disc whose size follows each shape's footprint
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(6, 6).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { R: { value: 1 }, k: { value: 0.4 } }, vertexShader: "varying vec2 v; void main(){ v = (uv - .5) * 6.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }", fragmentShader: "varying vec2 v; uniform float R, k; void main(){ vec2 q = (v - vec2(.28, .1) * R) / vec2(1.25, 1.) / R; gl_FragColor = vec4(.09, .1, .08, k * (exp(-dot(q, q) * 2.2))); }" })); pool.position.y = -1.64; scene.add(pool);
    const view = shots([{ at: 0, eye: [0, 0.35, 8.4], look: [0, -0.2, 0], mm: 62 }, { at: 0.5, eye: [0, 0.1, 10.2], look: [0, 0.02, 0], mm: 68 }, { at: 1, eye: [0, 1.5, 8.6], look: [0, -0.22, 0], mm: 56 }], 0.32);
    return {
      resize(w, h) { mat.uniforms.px.value = 0.046 * h * Math.min(devicePixelRatio || 1, opts.maxDpr ?? (w < 640 ? 1.5 : 1.75)) * (total < 40000 ? 1.45 : 1) * (camera.aspect < 1 ? 0.85 : 1); },
      render(p, t) {
        // it rests at each shape: the first and last tenth of every leg hold still
        const q = clamp(p); mat.uniforms.P.value = q; mat.uniforms.T.value = t; view(q, camera); turn.rotation.y = lerp(0.5, 0, span(q, 0, 0.3)) + lerp(0, 0.62, span(q, 0.55, 1)) + t * 0; turn.rotation.z = lerp(-0.42, 0, span(q, 0.02, 0.3)); turn.position.y = lerp(0.12, 0, span(q, 0.02, 0.3));
        pool.material.uniforms.R.value = lerp(lerp(0.62, 1.2, span(q, 0.15, 0.45)), 1.0, span(q, 0.6, 0.95)); pool.material.uniforms.k.value = 0.5 - 0.18 * (span(q, 0.1, 0.25) - span(q, 0.3, 0.45) + span(q, 0.6, 0.75) - span(q, 0.8, 0.95));
      },
    };
  });
}
