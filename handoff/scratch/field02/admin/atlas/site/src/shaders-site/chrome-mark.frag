// chrome-mark.frag · The atlas mark (a T and its drop) as poured chrome. The drop goes where the pointer is and melts
// into the T when it comes near. C0: the card's paper, C1: its ink, C2: its accent.
// The shape is a distance field; its depth is a rounded edge; the metal only mirrors a small photo studio.
uniform vec2 DROP; // where the drop is, in units of half the short side
float bx(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float mark(vec2 p) {
  float bar = bx(p - vec2(0.0, 0.5), vec2(0.8, 0.21), 0.21), stem = bx(p - vec2(0.0, -0.1), vec2(0.21, 0.76), 0.21);
  return smin(smin(bar, stem, 0.24), length(p - DROP) - 0.19, 0.36);
}
float depth(vec2 p) {
  float t = clamp(-mark(p) / 0.23, 0.0, 1.0);
  return 0.21 * sqrt(1.0 - (1.0 - t) * (1.0 - t)) + 0.014 * sin(p.x * 5.0 + T * 0.7) * sin(p.y * 4.0 - T * 0.5) * t;
}
// the studio: a bright ceiling, a dark floor, a sharp horizon between them, two tall lamps and one coloured card
vec3 studio(vec3 r) {
  float a = 0.35 * (M.x - 0.5) + 0.12 * sin(T * 0.35); r.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * r.xz;
  r.y += 0.16 * (M.y - 0.5) + 0.05 * sin(r.x * 3.0 + T * 0.4);
  vec3 c = mix(vec3(0.03, 0.035, 0.05), vec3(0.5, 0.53, 0.6), smoothstep(-0.12, -1.0, r.y));
  c = mix(c, mix(vec3(1.0), vec3(0.36, 0.42, 0.54), smoothstep(0.02, 0.8, r.y)), smoothstep(-0.03, 0.03, r.y));
  c = mix(c, vec3(1.25), smoothstep(0.09, 0.05, abs(r.x + 0.42)) * smoothstep(-0.2, 0.0, r.y) * smoothstep(0.95, 0.8, r.y));
  c = mix(c, vec3(1.15), smoothstep(0.05, 0.02, abs(r.x - 0.6)) * smoothstep(-0.5, -0.3, r.y));
  return mix(c, C2 * 1.15, smoothstep(0.075, 0.045, abs(r.y + 0.36)) * smoothstep(0.0, 0.5, r.x));
}
vec3 at(vec2 p, float px) {
  // the paper sweeps up behind the mark, and the mark leaves a soft and a tight shadow on it
  vec3 col = mix(C0 * 0.86, C0 * 1.07, smoothstep(-1.1, 0.7, p.y + 0.25 * p.x));
  col *= 1.0 - 0.34 * smoothstep(0.42, -0.12, mark(p + vec2(-0.07, 0.17))) - 0.3 * smoothstep(0.09, -0.05, mark(p + vec2(-0.015, 0.045)));
  float d = mark(p);
  if (d < px) {
    float e = 0.004, h = depth(p);
    vec3 n = normalize(vec3(h - depth(p + vec2(e, 0)), h - depth(p + vec2(0, e)), e * 0.9));
    vec3 v = normalize(vec3(p * 0.28, 1.0)), r = reflect(-v, n), m = studio(r);
    m *= mix(1.0, 0.72, smoothstep(0.35, 0.0, n.z)); // edges that turn away see less
    m = mix(m, vec3(dot(m, vec3(0.3, 0.6, 0.1))), 0.15);
    col = mix(m, col, smoothstep(-px, px, d));
  }
  return min(col, 1.0);
}
void main() {
  float px = 2.12 / min(R.x, R.y); vec2 p = (gl_FragCoord.xy - 0.5 * R) * px;
  // four looks per pixel: reflections turn so fast at the rim that one would sparkle
  vec3 c = at(p + px * vec2(-0.125, -0.375), px) + at(p + px * vec2(0.375, -0.125), px) + at(p + px * vec2(0.125, 0.375), px) + at(p + px * vec2(-0.375, 0.125), px);
  O = vec4(pow(c / 4.0, vec3(0.96)) + grain(gl_FragCoord.xy) * 0.018, 1.0);
}
