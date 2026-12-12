// grain-silk.frag · folded ribbons of light (domain-warped twice), crisp on the lit side, long soft decay, with a
// spectral split on the bright edges. Original code; studied from grainient.supply's animated and Shadeshifter sets
// (11 Dec 2026). Prepend _common.glsl. Palette C0..C4 in OKLCH as a light ramp, grain + dither as in grain-light.frag.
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
// Silk: two or three long folds of light, crisp where they catch the light and decaying softly behind, bent by one
// big slow warp, with a spectral split on the bright edges (DISP 0..1). FOLDS scales their number (unset = 1).
uniform float DISP; uniform float FOLDS; uniform float ANGLE;
float silk(vec2 q, float t, float s) {
  float f = (q.y * 1.15 + 0.22 * sin(q.x * 1.7 + t * 2.0) + 0.12 * sin(q.x * 3.1 - t * 1.3)) * 0.95 * (FOLDS == 0.0 ? 1.0 : FOLDS);
  float w = fract(f + s);
  return smoothstep(0.0, 0.32, w) * (exp(-w * 2.2) - 0.1108) / 0.8892;  // a quick rise, a long decay to zero: no seam
}
void main() {
  palette();
  vec2 fc = gl_FragCoord.xy, uv = fc / R;
  vec2 p = (uv - 0.5) * vec2(R.x / R.y, 1.0);
  float a = radians(ANGLE == 0.0 ? 28.0 : ANGLE);
  p = mat2(cos(a), sin(a), -sin(a), cos(a)) * p * vec2(0.7, 1.25);          // long forms
  float t = T * (SPEED == 0.0 ? 1.0 : SPEED) * 0.04;
  vec2 w = vec2(fb(p * 0.55 + vec2(t, 0.0)), fb(p * 0.55 + vec2(4.0, -t))) - 0.5;
  vec2 q = p + 0.85 * w + (M - 0.5) * 0.1;
  float light = smoothstep(-0.7, 1.0, dot(uv - 0.5, vec2(0.7, 0.7)) * 2.0 + 0.2);  // one lit side, one quiet side
  light *= light * 1.3;
  float ds = DISP * 0.035, k = mix(0.6, 1.0, K);
  float streak = 0.75 + 0.5 * vn(vec2(q.x * 0.7, q.y * 5.0 + q.x * 0.5));     // motion-blur streaks along the folds
  light *= streak;
  #define SILK(o) ((silk(q, t, o) + 0.35 * silk(q * vec2(1.0, 1.9) + vec2(0.0, 0.37), t * 1.3, o)) * light * 1.2 * k)
  float eg = SILK(0.0);
  vec3 lab = lramp(eg);
  vec3 lin = toLin(lab);
  if (DISP > 0.0) lin = vec3(toLin(lramp(SILK(ds))).r, lin.g, toLin(lramp(SILK(-ds))).b);
  O = finish(lin, lab.x, fc);
}
