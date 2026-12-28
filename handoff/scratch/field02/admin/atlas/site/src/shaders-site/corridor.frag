// The corridor of the finished builds: two walls, doors on alternate sides, a polished floor. Each pixel follows one ray
// (and once more off the floor). A lamp and the lit page stand behind every door, so what the leaves let through is the light.
// Metres. x across, y up, z along. "Local" to a door: x = distance from its wall, y = up, z = to the right as you face it.
#define DOORS 5
uniform vec4 DOOR[DOORS]; // wall (-1 or 1), z, angle of the leaves, 0
uniform vec4 TINT[DOORS]; // its light (linear), and which picture is behind it: 1 = PA, 2 = PB, 0 = none loaded
uniform vec4 DIM;         // half the corridor's width, door height, door width, how far behind the wall the page stands
uniform vec4 PAGE;        // page width, page height, number of doors, steps of haze
uniform vec4 EYE;         // where you stand, lens
uniform vec4 LOOK;        // the way you look (x, z), lens shift, 0
uniform vec4 CROP;        // the part of PA and of PB that is shown (width, height)
uniform sampler2D PA; uniform sampler2D PB; uniform sampler2D NUM;
const float LD = 2.4, LY = 2.05, SIZE = .42, CEIL = 4.3, JAMB = .2;

vec3 loc(vec3 p, vec4 d) { return vec3(DIM.x - p.x * d.x, p.y, (p.z - d.y) * d.x); }
vec3 locd(vec3 v, vec4 d) { return vec3(-v.x * d.x, v.y, v.z * d.x); }
float cr(vec2 a, vec2 b) { return a.x * b.y - a.y * b.x; }
float cdf(float x) { return smoothstep(-1., 1., x); }
/** A gap from -g to g seen through a lamp of soft edge s: how much of it is lit at x. */
float gap(float x, float g, float s) { return max(0., cdf((x + g) / s) - cdf((x - g) / s)); }

/** How much of door d's lamp reaches the local point q: through the opening, and past the leaves. */
float beam(vec3 q, float a) {
  if (q.x < 0.) return 0.;
  float hw = DIM.z * .5, k = LD / (LD + q.x), s = .01 + SIZE * (1. - k);
  float v = gap(q.z * k, hw, s) * (1. - cdf((LY + (q.y - LY) * k - DIM.y) / s));
  float tip = hw * sin(a), t = min(q.x, tip), kt = (LD + t) / (LD + q.x), st = .01 + SIZE * (1. - kt);
  return v * gap(q.z * kt, hw - hw * cos(a) * t / max(tip, 1e-4) + .006, st);
}
/** All the light on a point with normal n. */
vec3 light(vec3 P, vec3 n, int skip) {
  vec3 sum = vec3(.0035, .0036, .0042);
  float hw = DIM.z * .5, area = DIM.y * DIM.z;
  for (int i = 0; i < DOORS; i++) {
    if (float(i) >= PAGE.z || i == skip) continue;
    vec4 d = DOOR[i]; vec3 q = loc(P, d), m = locd(n, d);
    if (abs(q.z) > 17.) continue;
    float a = d.z, open = 1. - cos(min(a, 1.5708)), e = 0.;
    vec3 L = vec3(-LD, LY, 0.) - q; float r2 = dot(L, L);
    if (a > .001) e += beam(q, a) * max(dot(m, L), 0.) / sqrt(r2) * 3.4 / (1. + .07 * r2);
    vec3 c = vec3(0., DIM.y * .5, 0.) - q; float c2 = dot(c, c) + 1e-3, c1 = sqrt(c2);
    e += open * .5 * (q.x / c1) * max(dot(m, c) / c1, 0.) * area / (3.14 * c2 + area);
    if (m.y > .5) e += (1. - open) * 1.2 * exp(-q.x * 2.2) * gap(q.z, hw, .05 + q.x * .6);      // under the shut door
    if (m.x > .5 && q.x < .05) e += (.012 + .07 * open) * exp(-1.5 * length(vec2(max(abs(q.z) - hw, 0.), max(q.y - DIM.y, 0.)))) + (1. - open) * .05 * exp(-q.y * 3.) * gap(q.z, hw, .5);
    sum += TINT[i].rgb * e;
  }
  return sum;
}
#define NUMS min(1.75, DIM.z * .86)
/** A leaf of door i: s from its hinge, k which one (-1 left, 1 right). */
vec3 leaf(int i, float k, float s, float y, vec3 P, vec3 n, bool inner) {
  vec4 d = DOOR[i]; float hw = DIM.z * .5, open = 1. - cos(min(d.z, 1.5708)), e = hw - s; vec3 c = TINT[i].rgb;
  float rim = min(min(s, e), min(y, DIM.y - y)), panel = smoothstep(.1, .104, rim) * (1. - smoothstep(.112, .116, rim));
  float bar = (1. - smoothstep(.013, .017, abs(e - .17))) * step(.86, y) * step(y, 1.72);
  vec3 col;
  if (inner) { // the side the light falls on
    vec3 q = loc(P, d); float r = length(vec3(-LD, LY, 0.) - q);
    col = c * (.07 + .72 * exp(-2.1 * s / hw)) * open * (.55 + .45 * smoothstep(0., 1.6, y) * smoothstep(3.4, 1.6, y)) * (3.2 / r) * (1. - .45 * panel) + bar * c * .22;
  } else {
    vec3 L = light(P, n, i) + c * (.028 * exp(-y * 1.5) + .012) * (1. - .6 * open);
    vec2 uv = vec2((k * (hw - s)) / NUMS + .5, (y - .62) / NUMS);
    float num = uv.x > 0. && uv.x < 1. && uv.y > 0. && uv.y < 1. ? texture(NUM, vec2((uv.x + float(i)) / float(DOORS), 1. - uv.y)).r : 0.;
    col = L * mix(.3, 1.5, num) * (1. - .5 * panel) + num * c * (.028 + .05 * exp(-y * .9)) + bar * (vec3(.10, .095, .085) + c * .06);
  }
  col += c * (1. - smoothstep(.0, .02, e)) * mix(.9, .55, open);                                       // the edge that catches it
  return col;
}
vec3 page(int i, vec2 uv, float blur) { // linear
  vec2 k = TINT[i].w > 1.5 ? CROP.zw : CROP.xy, at = vec2(.5 + (uv.x - .5) * k.x, uv.y * k.y); // cover, from the top
  vec3 c = TINT[i].w > 1.5 ? textureLod(PB, at, blur).rgb : TINT[i].w > .5 ? textureLod(PA, at, blur).rgb : vec3(.72);
  return TINT[i].w > .5 ? pow(c, vec3(2.2)) : TINT[i].rgb * mix(.5, .95, 1. - uv.y);
}

/** Follow a ray to the first thing it meets. kind: 0 floor, 1 anything else, 2 the page itself. */
vec3 meet(vec3 ro, vec3 rd, float blur, out float tm, out int kind, out vec3 P) {
  float hw = DIM.z * .5, tf = rd.y < 0. ? -ro.y / rd.y : 1e4, tc = rd.y > 0. ? (CEIL - ro.y) / rd.y : 1e4, tw = abs(rd.x) > 1e-5 ? (sign(rd.x) * DIM.x - ro.x) / rd.x : 1e4;
  tm = min(tf, min(tc, tw)); kind = 1;
  int li = -1; float lk = 0., ls = 0.; vec2 ln = vec2(0.); bool inner = false;
  for (int i = 0; i < DOORS; i++) {
    if (float(i) >= PAGE.z) break;
    vec4 d = DOOR[i]; if (d.z < .001) continue;
    vec3 o = loc(ro, d), r = locd(rd, d); float sa = sin(d.z), ca = cos(d.z);
    for (float k = -1.; k < 2.; k += 2.) {
      vec2 dir = vec2(sa, -k * ca), h = vec2(0., k * hw) - o.xz; float den = cr(r.xz, dir); if (abs(den) < 1e-5) continue;
      float t = cr(h, dir) / den, s = cr(h, r.xz) / den, y = o.y + r.y * t;
      if (t > .02 && t < tm && s > 0. && s < hw && y < DIM.y && y > .012) { tm = t; li = i; lk = k; ls = s; vec2 out2 = vec2(ca, k * sa); inner = dot(out2, r.xz) > 0.; ln = inner ? -out2 : out2; }
    }
  }
  P = ro + rd * tm;
  if (li >= 0) return leaf(li, lk, ls, P.y, P, locd(vec3(ln.x, 0., ln.y), DOOR[li]), inner);
  if (tm == tf) { kind = 0; float far = smoothstep(9., 2., tm); return light(P, vec3(0., 1., 0.), -1) * (.17 + .05 * far * (h1(floor(P.xz * 150.)) - .5) + .05 * fb(P.xz * 2.1)); }
  if (tm == tc) return light(P, vec3(0., -1., 0.), -1) * .12;
  // a wall: plaster in large panels, unless a door is there
  float side = sign(rd.x); vec3 n = vec3(-side, 0., 0.);
  for (int i = 0; i < DOORS; i++) {
    if (float(i) >= PAGE.z) break;
    vec4 d = DOOR[i]; if (d.x != side) continue;
    vec3 q = loc(P, d); q.x = 0.; float out1 = max(abs(q.z) - hw, q.y - DIM.y); if (out1 > .1) continue;
    vec3 c = TINT[i].rgb; float open = 1. - cos(min(d.z, 1.5708));
    if (out1 > 0.) return light(P, n, -1) * .16 + c * (1. - smoothstep(.004, .016, out1)) * (.12 + .7 * open);       // the frame
    if (d.z < .001) return q.y < .02 ? c * 1.4 : leaf(i, sign(q.z), hw - abs(q.z), q.y, P, n, false);
    vec3 r = locd(rd, d); float in1 = -1. / min(r.x, -1e-4); vec3 j = q + r * in1 * JAMB;
    if (abs(j.z) > hw || j.y > DIM.y) return c * .5 * open;                                                           // the thickness of the wall
    vec3 b = q + r * in1 * DIM.w; bool low = b.y < 0.; vec2 uv = vec2(b.z / PAGE.x + .5, 1. - abs(b.y) / PAGE.y);
    tm += in1 * DIM.w;
    if (abs(uv.x - .5) > .5 || uv.y < 0.) return c * .18;
    if (low) return page(i, uv, 2.) * .3 + c * .05;
    kind = 2; return page(i, uv, blur);
  }
  float z = P.z / 1.55, joint = min(abs(fract(z) - .5) * 1.55, abs(P.y - 3.16)), wear = fb(vec2(P.z * side, P.y) * vec2(1.3, .8) + 7.) ;
  float al = (.17 + .3 * wear) * (.93 + .14 * vn(vec2(P.z, P.y) * 34.)) * mix(1., .45, 1. - smoothstep(.004, .01, .775 - abs(joint - .775)));
  return light(P, n, -1) * al * (P.y < .11 ? .4 : 1.);
}

void main() {
  vec2 p = (gl_FragCoord.xy * 2. - R) / R.y; vec3 fw = vec3(LOOK.x, 0., LOOK.y), rt = vec3(-fw.z, 0., fw.x);
  vec3 ro = EYE.xyz, rd = normalize(fw * EYE.w + rt * p.x + vec3(0., p.y - LOOK.z, 0.));
  float t, t2; int kind, k2; vec3 P, Q, col = meet(ro, rd, 0., t, kind, P);
  if (kind == 2) { O = vec4(pow(col, vec3(1. / 2.2)), 1.); return; } // the page keeps its own colours
  if (kind == 0) { // polished: what stands behind it, upside down, a little bent
    vec2 w = (vec2(vn(P.xz * 3.1), vn(P.xz * 3.1 + 40.)) - .5) * .012; vec3 n = normalize(vec3(w.x, 1., w.y)), r = reflect(rd, n);
    float c = max(-rd.y, 0.); col += meet(P + vec3(0., .002, 0.), r, 1.6, t2, k2, Q) * (.13 + .7 * pow(1. - c, 3.)) * exp(-t2 * .06);
  }
  col *= exp(-t * .035);
  float len = min(t, 15.) / PAGE.w, j = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))); // haze: the beam seen from the side
  for (float s = 0.; s < PAGE.w; s++) {
    vec3 q = ro + rd * (s + j) * len; float dust = .55 + .9 * vn(q.xy * 2.6 + vec2(q.z * 2.1 + T * .05, -T * .03));
    for (int i = 0; i < DOORS; i++) if (float(i) < PAGE.z && DOOR[i].z > .02) { vec3 l = loc(q, DOOR[i]); if (abs(l.z) < 6.) col += TINT[i].rgb * beam(l, DOOR[i].z) * dust * len * .009 / (1. + .06 * l.x * l.x); }
  }
  col = pow(1. - exp(-col * 1.7), vec3(1. / 2.2));
  O = vec4(col + (h1(gl_FragCoord.xy + fract(T * 7.) * 60.) - .5) * .014, 1.);
}
