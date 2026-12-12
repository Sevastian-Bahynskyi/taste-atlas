// grain-mesh.frag · a smooth-blend mesh: four soft colour fields over a ground, mixed in OKLab (no grey middles),
// slowly drifting, leaning toward the pointer. Original code; studied from grainient.supply's Smooth Blend set
// (11 Dec 2026). Prepend _common.glsl. Pick analogous stops (< 90° apart) or the middles go dull.
// Palette C0 = ground, C1..C4 = the fields, in OKLCH. Grain + dither as in grain-light.frag.
// ---- premium gradient kit (same block in every grain-*.frag) -------------------------------------
// C0..C4: the palette as OKLCH (L 0..1, C 0..0.37, h degrees): ground, deep, body, glow, core.
// GRAIN 0..1 (unset = 0.4; 0.7 = a heavy 'noisy' look; -1 = off) · GFPS grain refresh per second (0 = still grain) · SPEED (unset = 1).
uniform float GRAIN; uniform float GFPS; uniform float SPEED;
vec3 P[5];
void palette() {
  vec3 c[5] = vec3[5](C0, C1, C2, C3, C4);
  if (C4.x == 0.0) c = vec3[5](vec3(0.14, 0.02, 40.0), vec3(0.33, 0.1, 32.0), vec3(0.6, 0.2, 38.0), vec3(0.8, 0.15, 62.0), vec3(0.97, 0.04, 95.0));
  for (int i = 0; i < 5; i++) P[i] = vec3(c[i].x, c[i].y * cos(radians(c[i].z)), c[i].y * sin(radians(c[i].z)));
}
// The light ramp: e 0..1 through the five stops, Catmull-Rom in OKLab (exact stops, no Mach bands, no grey middles).
vec3 lramp(float e) {
  e = clamp(e, 0.0, 1.0) * 4.0; int i = int(min(floor(e), 3.0)); float f = e - float(i);
  vec3 a = P[max(i - 1, 0)], b = P[i], c = P[i + 1], d = P[min(i + 2, 4)];
  return 0.5 * (2.0 * b + (c - a) * f + (2.0 * a - 5.0 * b + 4.0 * c - d) * f * f + (3.0 * b - a - 3.0 * c + d) * f * f * f);
}
vec3 labToLin(vec3 c) {
  vec3 l = vec3(c.x + 0.3963377774 * c.y + 0.2158037573 * c.z, c.x - 0.1055613458 * c.y - 0.0638541728 * c.z, c.x - 0.0894841775 * c.y - 1.2914855480 * c.z);
  l = l * l * l;
  return vec3(4.0767416621 * l.x - 3.3077115913 * l.y + 0.2309699292 * l.z, -1.2684380046 * l.x + 2.6097574011 * l.y - 0.3413193965 * l.z, -0.0041960863 * l.x - 0.7034186147 * l.y + 1.7076147010 * l.z);
}
bool outside(vec3 c) { return any(lessThan(c, vec3(-0.0005))) || any(greaterThan(c, vec3(1.0005))); }
// OKLab -> linear sRGB; out-of-gamut colours lose chroma at the same lightness instead of clipping a channel.
vec3 toLin(vec3 lab) {
  lab.x = clamp(lab.x, 0.0, 1.0); vec3 c = labToLin(lab);
  if (outside(c)) { float lo = 0.0, hi = 1.0;
    for (int i = 0; i < 7; i++) { float m = 0.5 * (lo + hi); if (outside(labToLin(vec3(lab.x, lab.yz * m)))) hi = m; else lo = m; }
    c = labToLin(vec3(lab.x, lab.yz * lo)); }
  return clamp(c, 0.0, 1.0);
}
vec3 encode(vec3 c) { return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
float pcg(uvec3 v) { v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return float(v.x ^ (v.y >> 7u)) * (1.0 / 4294967296.0); }
// Film grain: luminance only, near-gaussian (3 uniforms), slightly clumped (a 2 px octave), weakest in the blacks
// and the white core, strongest in the midtones (measured: darks ~1/5 of mids). Then a TPDF dither of one 8-bit step.
vec4 finish(vec3 lin, float L, vec2 fc) {
  float g = GRAIN == 0.0 ? 0.4 : max(GRAIN, 0.0);
  uint fr = uint(GFPS > 0.0 ? floor(T * GFPS) : 0.0);
  uvec2 px = uvec2(fc), px2 = px / 2u;
  float n1 = pcg(uvec3(px, fr)) + pcg(uvec3(px, fr + 101u)) + pcg(uvec3(px, fr + 211u)) - 1.5;
  float n2 = pcg(uvec3(px2, fr + 307u)) + pcg(uvec3(px2, fr + 401u)) + pcg(uvec3(px2, fr + 503u)) - 1.5;
  float n = (0.7 * n1 + 0.75 * n2) * 1.95;                        // std ~1, lag-1 correlation ~0.3 (clumped)
  float tone = smoothstep(0.02, 0.5, L) * (1.0 - 0.6 * smoothstep(0.8, 1.0, L));
  vec3 s = encode(lin) + n * g * 0.085 * (0.1 + 0.9 * tone);
  s += (pcg(uvec3(px, fr + 601u)) + pcg(uvec3(px, fr + 701u)) - 1.0) / 255.0;
  return vec4(s, 1.0);
}
// ---------------------------------------------------------------------------------------------------
// A smooth-blend mesh: four soft colour forms laid over the ground (C0) in order, each a flat-topped gaussian,
// composited in OKLab so the overlaps stay clean. One corner stays ground: room for type.
// SPREAD scales the forms (unset = 1); LIFT 0..1 lightens where forms overlap.
uniform float SPREAD; uniform float LIFT;
void main() {
  palette();
  vec2 fc = gl_FragCoord.xy, uv = fc / R;
  float asp = R.x / R.y;
  vec2 p = (uv - 0.5) * vec2(asp, 1.0);
  float t = T * (SPEED == 0.0 ? 1.0 : SPEED) * 0.05;
  vec2 q = p + 0.55 * (vec2(fb(p * 0.6 + vec2(t, 2.0)), fb(p * 0.6 + vec2(5.0, -t))) - 0.5);
  vec2 m = (M - 0.5) * vec2(asp, 1.0);
  float sp = SPREAD == 0.0 ? 1.0 : SPREAD;
  // forms enter from the edges and leave the top-left quiet; each is a long ellipse turned by ROT
  vec2 A[4] = vec2[4](vec2(1.0, 0.5), vec2(0.1, -0.62), vec2(1.05, -0.35), vec2(0.55, -0.05));
  vec2 S[4] = vec2[4](vec2(0.95, 0.4), vec2(1.0, 0.34), vec2(0.5, 0.75), vec2(0.62, 0.2));
  float ROT[4] = float[4](-0.5, 0.35, 0.2, -0.75);
  vec3 lab = P[0]; float over = 0.0;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    vec2 c = A[i] * vec2(asp * 0.5, 1.0) + 0.12 * vec2(sin(t * (1.2 + 0.2 * fi) + fi * 1.7), cos(t * (1.0 + 0.15 * fi) + fi * 2.3)) + m * (0.03 + 0.02 * fi);
    vec2 d = q - c; d = mat2(cos(ROT[i]), sin(ROT[i]), -sin(ROT[i]), cos(ROT[i])) * d / (S[i] * sp);
    float r2 = dot(d, d);
    float a = exp(-r2 * r2 * 1.4 - r2 * 0.35);                       // flat top, firm shoulder, soft tail
    lab = mix(lab, P[i + 1], a * 0.92); over += a;
  }
  // one fold: an S-curve with a defined edge on one side, the soft-blend signature (C2 lit by C3's lightness)
  float fy = q.y + 0.1 - 0.28 * sin(q.x * 1.8 + 0.8 + t * 1.5) - 0.1 * q.x;
  float fold = smoothstep(-0.02, 0.05, fy) * exp(-max(fy, 0.0) / 0.2);
  lab = mix(lab, mix(P[2], P[3], 0.35), fold * 0.85);
  lab.x += LIFT * 0.05 * smoothstep(0.8, 2.0, over);
  O = finish(toLin(lab), lab.x, fc);
}
