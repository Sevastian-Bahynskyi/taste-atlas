// grain-light.frag · one light form on a near-black (or pale) ground: a lit edge, a horizon or a ring, the way premium
// grainy gradients (grainient.supply, studied 11 Dec 2026) are built. Original code. Prepend _common.glsl.
// Palette C0..C4 in OKLCH, mapped by a light ramp: chroma peaks mid-ramp, the core goes near-white (guide:
// gradients.md). Film grain + TPDF dither: no banding at 8 bit.
//   mountShader(el, common + body, { pointer: true, uniforms: { SHAPE: 0, C0: [0.14, 0.02, 40], …, GRAIN: 0.4 } })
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
// SHAPE: 0 = a lit edge across the frame (hero light), 1 = horizon (a planet limb from below), 2 = ring (eclipse).
// ANGLE (degrees) turns the lit edge; RAYS 0..1 adds streaks; DISP 0..1 splits the colours at the brightest edge.
uniform float ANGLE; uniform float RAYS; uniform float DISP;
float sh;
vec2 warp(vec2 p, float t) {  // slow, large: forms stay soft
  return vec2(fb(p * 1.1 + vec2(t, -0.6 * t)), fb(p * 1.1 + vec2(3.7 - 0.8 * t, 1.9 + 0.5 * t))) - 0.5;
}
float energy(vec2 q, vec2 o, float t, float k) {   // k scales the form slightly: the dispersion samples
  if (sh < 0.5) {   // lit edge: crisp on the dark side, a long tail into colour on the lit side
    float a = radians(ANGLE == 0.0 ? -24.0 : ANGLE);
    vec2 r = mat2(cos(a), sin(a), -sin(a), cos(a)) * (q - o);
    float d = (r.y + 0.16 - 0.22 * r.x * r.x) * k;                  // a gentle bow, like light on a curved surface
    float streak = vn(vec2(r.x * 1.2 - r.y * 2.0, r.y * 4.5 + t * 0.6));          // broad feathers, not hairs
    d += (streak - 0.5) * 0.12 * (0.3 + RAYS);
    float lit = d < 0.0 ? exp(-d * d / 0.008) : 0.75 * exp(-d / 0.2) + 0.25 * exp(-d / 0.7);  // firm above, long tail below
    float along = smoothstep(-1.1, 0.5, r.x) * (1.0 - 0.35 * smoothstep(0.2, 1.0, r.x));
    return lit * along;
  }
  if (sh < 1.5) {   // horizon: a body below, its rim lit from behind, halo spilling up
    vec2 c = o + vec2(0.0, -1.62); float rad = 1.2 * k;
    float d = length(q - c) - rad;
    float ang = atan(q.x - c.x, q.y - c.y);
    float rim = d > 0.0 ? exp(-d / 0.24) * 0.85 + exp(-d * d / 0.006) * 0.2 : exp(-d * d / 0.012);
    float body = d < 0.0 ? 0.12 * exp(d / 0.3) : 0.0;
    vec2 sv = q - (c + vec2(0.0, rad - 0.08));                       // beams fan out from the top of the arc
    float rays = 1.0 + RAYS * 1.8 * (vn(vec2(atan(sv.x, sv.y) * 7.0, t * 0.5)) - 0.45) * smoothstep(0.0, 0.1, d);
    return (rim * rays + body) * exp(-ang * ang / 0.7);
  }
  vec2 c = o; float rad = 0.25 * k;   // ring
  float d = length(q - c) - rad;
  float ang = atan(q.y - c.y, q.x - c.x);
  float lop = 0.65 + 0.35 * cos(ang - 2.2 - 0.3 * t);              // light comes round from one side
  float core = exp(-d * d / 0.006);
  float halo = d > 0.0 ? exp(-d / 0.13) : exp(d / 0.07);
  float rays = 1.0 + RAYS * (vn(vec2(ang * 5.0, t * 0.4)) - 0.5) * 1.4 * smoothstep(0.0, 0.12, d);
  return (core * 0.72 + halo * 0.45 * rays) * lop;
}
void main() {
  palette(); sh = SHAPE;
  vec2 fc = gl_FragCoord.xy, uv = fc / R;
  vec2 p = (uv - 0.5) * vec2(R.x / R.y, 1.0);
  float t = T * (SPEED == 0.0 ? 1.0 : SPEED) * 0.045;
  vec2 o = (M - 0.5) * vec2(R.x / R.y, 1.0) * 0.07;                 // the light leans toward the pointer, a little
  vec2 q = p + (sh > 0.5 && sh < 1.5 ? 0.05 : 0.13) * warp(p, t);   // a horizon stays a calm arc
  float ds = DISP * (sh > 1.5 ? 0.06 : 0.02);
  float er = energy(q, o, t, 1.0 + ds), eg = energy(q, o, t, 1.0), eb = energy(q, o, t, 1.0 - ds);
  float intro = mix(0.55, 1.0, K);
  vec3 lab = lramp(eg * intro);
  vec3 lin = toLin(lab);
  if (DISP > 0.0) lin = vec3(toLin(lramp(er * intro)).r, lin.g, toLin(lramp(eb * intro)).b);
  lin *= 1.0 - 0.28 * smoothstep(0.35, 0.95, length(uv - 0.5) * 1.3);  // a soft lens falloff in the corners
  O = finish(lin, lab.x, fc);
}
