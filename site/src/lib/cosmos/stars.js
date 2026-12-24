// The stars as points: the far sky, the galaxy's own field stars, and the atlas entries, in one buffer. Also the table
// that tells the vertex shader where the hole's lens puts a star (computed here once per camera distance).
import { crest } from "./world.js";
import { rng, clamp } from "./vec.js";

const gauss = (R) => Math.sqrt(-2 * Math.log(Math.max(1e-6, R()))) * Math.cos(6.2832 * R());
// Few bright, many faint: how star counts really fall off.
const flux = (R, least, slope, most) => Math.min(most, least * Math.pow(1 - R(), -1 / slope));
const STRIDE = 8;

/** Float data for all stars: [x y z kind] [brightness temperature random spikes]. entries: the atlas's stars, last. */
export function starData({ sky = 14000, field = 26000, knots, entries }) {
  const R = rng(29), out = new Float32Array((sky + field + entries.length) * STRIDE); let o = 0;
  const put = (x, y, z, kind, f, temp, spikes = 0) => { out.set([x, y, z, kind, f, temp, R(), spikes], o); o += STRIDE; };
  const warm = () => 3.3 + 1.9 * R(), mid = () => 5.0 + 1.8 * R(), cool = () => 8 + 7 * R() * R();
  for (let i = 0; i < sky; i++) {
    const z = R() * 2 - 1, a = R() * 6.2832, s = Math.sqrt(1 - z * z), f = flux(R, 0.022, 1.12, 9), k = R();
    put(s * Math.cos(a), z, s * Math.sin(a), 0, f, k < 0.42 ? warm() : k < 0.72 ? mid() : cool(), f > 3.2 ? clamp((f - 3.2) / 4) : 0);
  }
  // Young stars are born in groups: most sit in a few hundred clusters strung along the arms, a few in the nurseries of
  // the atlas's own families. Old ones are spread everywhere, thickest in the middle.
  const onArm = () => { let r; do r = -5.2 * Math.log(1 - R() * 0.95); while (r < 1.2 || r > 12.4); const th = crest(Math.floor(R() * 3), r); r += (gauss(R) * 0.55 + 0.20) * (0.40 + 0.058 * r); return [r * Math.cos(th), r * Math.sin(th)]; };
  const groups = Array.from({ length: 420 }, () => [...onArm(), 0.05 + 0.30 * R() ** 2.5]);
  for (let i = 0; i < field; i++) {
    const k = R();
    if (k < 0.74) {
      const g = k < 0.44 ? groups[Math.floor(R() ** 1.6 * groups.length)] : k < 0.54 ? [knots[Math.floor(R() * knots.length)]].map((n) => [n[0], n[1], n[2] * 0.62])[0] : [...onArm(), 0.12];
      put(g[0] + gauss(R) * g[2], gauss(R) * 0.05, g[1] + gauss(R) * g[2], 1, flux(R, 16, 1.05, 1500), R() < 0.80 ? cool() : warm());
    } else { const r = Math.min(13, -2.6 * Math.log(1 - R())), a = R() * 6.2832; put(r * Math.cos(a), gauss(R) * 0.15, r * Math.sin(a), 1, flux(R, 10, 1.4, 360), warm()); }
  }
  const first = o / STRIDE;
  const TEMP = { element: 6.6, style: 3.9, effect: 12.5 };
  for (const s of entries) put(s.x, s.y, s.z, 2, 420 + 700 * s.size * s.size * (s.kind === "element" ? 1.7 : 1), TEMP[s.kind], s.kind === "element" ? 0.25 : 0);
  return { data: out, count: o / STRIDE, sky, first };
}

/* How far round the hole a ray sweeps on its way to infinity, for a camera at rc looking delta away from straight out.
   The same steps as bend() in cosmos-scene.frag. Infinity once it falls in. */
function sweep(rc, delta) {
  const cd = Math.cos(delta), sd = Math.max(1e-6, Math.sin(delta)), k = Math.sqrt(1 - 1 / rc), b = (rc * sd) / k;
  if (b > 13 && rc > 13) { const q = 1 / b, f = clamp((b - 30) / -15), fall = f * f * (3 - 2 * f); return delta + (((10.6 * q + 5.33) * q + 2.945) * q + 2) * q * 0.5 * (1 - cd) * fall; }
  let u = 1 / rc, w = (-u * k * cd) / sd, phi = 0; const H = Math.PI / 20, c = Math.cos(H), s = Math.sin(H);
  for (let i = 0; i < 90; i++) {
    w += 0.75 * u * u * H;
    const u1 = u * c + w * s, w1 = w * c - u * s;
    if (u1 <= 0) return phi + Math.atan2(u, -w);
    if (u1 >= 1 || (u1 > 0.667 && w1 > 0)) return Infinity;
    u = u1; w = w1 + 0.75 * u1 * u1 * H; phi += H;
  }
  return Infinity;
}

/** Seen angle for 128 true angles 0..pi (both measured from straight away from the hole): first and second image. */
export function lensTable(rc) {
  // The edge of the shadow, by halving; then rays packed towards it, where the sky is squeezed.
  let lo = 0, hi = Math.PI; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (sweep(rc, m) < Infinity) lo = m; else hi = m; }
  const N = 420, D = new Float64Array(N), P = new Float64Array(N);
  for (let i = 0; i < N; i++) { D[i] = lo * (1 - (1 - i / (N - 1)) ** 2.4); P[i] = sweep(rc, D[i]); }
  const at = (phi, from) => { let i = from; while (i < N - 1 && P[i] < phi) i++; const j = Math.max(1, i), t = clamp((phi - P[j - 1]) / (P[j] - P[j - 1] || 1)); return [D[j - 1] + (D[j] - D[j - 1]) * t, j - 1]; };
  const first = new Float32Array(128), second = new Float32Array(128); let i = 0;
  for (let k = 0; k < 128; k++) { const [d, j] = at((k * Math.PI) / 127, i); first[k] = d; i = Math.max(0, j - 1); }
  for (let k = 127; k >= 0; k--) { const [d, j] = at(2 * Math.PI - (k * Math.PI) / 127, i); second[k] = d; i = Math.max(0, j - 1); }
  return { first, second };
}
