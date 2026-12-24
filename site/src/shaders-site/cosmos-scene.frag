// The scene: everything the camera's rays meet, in linear light. rgb = radiance, a = how much of the sky still shows.
// The hole is exact, not marched: a light path in its field obeys u'' = -u + 1.5 u^2 (u = 1/r, by orbital angle), so
// each ray steps in angle and lands exactly on every place it crosses the disk. No stepping can show.
// Hole units: its Schwarzschild radius RS = 1.
uniform vec3 CP; uniform vec3 CF; uniform vec3 CR; uniform vec3 CU; uniform float Z;
uniform vec3 BH; uniform vec3 BHN; uniform float RS; uniform sampler2D RING; uniform sampler2D NX;
uniform sampler2D SHEET; uniform vec4 PK[6]; uniform vec4 PS[6]; uniform vec4 PR[6]; uniform vec4 PC[6]; uniform vec4 PX[6]; uniform vec4 PY[6]; uniform float PA;
uniform sampler2D WORD; uniform vec3 WC; uniform vec3 WX; uniform vec3 WY; uniform float WA;
uniform float GLOW; uniform vec4 Q1; uniform vec4 Q2; uniform vec4 Q3; uniform vec4 Q4; uniform vec4 Q5;
const float PI = 3.1415927, TAU = 6.2831853;
const float RA = 1.5, RB = 12.0;                 // the gas texture's radii (cosmos-ring.frag)
const float RIN = 3.0, ROUT = 11.0;              // the disk: innermost stable orbit, and where it thins out
const float BC = 2.598;                          // impact parameter below which light falls in

vec3 E1, E2;                                     // the disk's own axes
float PXA;                                       // radians per pixel
vec3 HP[3]; vec3 HV[3];                          // where the ray crossed the disk, and which way it was going

// Colour of a black body at t thousand kelvin (linear sRGB, brightest channel 1).
vec3 blackbody(float t) {
  if (t < 6.55) return vec3(1.0, clamp((-0.0182 * t + 0.3039) * t - 0.2661, 0.0, 1.0), clamp(((-0.0077 * t + 0.1108) * t - 0.2695) * t + 0.1736, 0.0, 1.0));
  float q = 6.55 / t;
  return vec3((0.6687 * q - 0.0282) * q + 0.3448, (0.3365 * q + 0.1574) * q + 0.4485, 1.0);
}

vec2 polar(vec3 x) { return vec2(atan(dot(x, E2), dot(x, E1)) / TAU, (length(x) - RA) / (RB - RA)); }

// What the orbit and the hole do to light leaving the disk at radius r, seen along v: below 1 redder, above 1 bluer.
float shiftAt(vec3 x, vec3 v, float r) {
  float beta = clamp(sqrt(0.5 / (r - 1.0)), 0.0, 0.72);
  return sqrt(1.0 - beta * beta) / (1.0 + beta * dot(normalize(cross(BHN, x)), v)) * sqrt(1.0 - 1.0 / r);
}

const float SPIN = 5.5, SINK = 42.0;               // the orbit law, as in debris.js

// Light from a source moving away reddens and dims, towards us it turns blue and bright.
vec3 redden(vec3 c, float g) {
  float a = clamp(1.0 - g, -0.35, 0.8);
  c = a > 0.0 ? vec3(c.r + 0.5 * a * c.g, c.g * (1.0 - 0.7 * a) + 0.25 * a * c.b, c.b * (1.0 - a)) : vec3(c.r * (1.0 + a), c.g * (1.0 + 0.3 * a), c.b - 0.6 * a * c.g);
  return c * pow(clamp(g, 0.2, 1.6), 2.2);
}

// Interface pieces lying in the disk at radius r, angle ph (0..1 turn). Each was caught whole; every bit of it then kept
// the orbit it was caught on, inner ones faster. So ask where the gas seen here was at that moment, and look there.
vec4 caught(float r, float ph, vec2 gx, vec2 gy, float tear) {
  vec4 sum = vec4(0.0);
  for (int i = 0; i < 6; i++) {
    float age = PK[i].y;
    if (age < 0.0 || PK[i].w <= 0.0) continue;
    float rs = pow(r * r * r + SINK * age, 1.0 / 3.0), hw = PS[i].x, hh = PS[i].y, r0 = PK[i].z;
    if (abs(rs - r0) > hh + 0.6) continue;
    // The piece holds together at first (hold 0) and is then torn along its orbit (hold 1).
    float A = SPIN * 2.0 / SINK, wound = A * (pow(rs, 1.5) - pow(r, 1.5)), rm = pow(max(r0 * r0 * r0 - SINK * age, 1.0), 1.0 / 3.0);
    float whole = A * (pow(r0, 1.5) - pow(rm, 1.5)), hold = smoothstep(0.0, 11.0, age);
    wound = mix(whole, wound, hold);
    float d = mod(ph * TAU - wound - PK[i].x + PI, TAU) - PI;
    vec2 q = vec2(rs * sin(d) / hw, (rs * cos(d) - r0) / hh) * 0.5 + 0.5;
    if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) continue;
    // The same move, for the size of a pixel on the sheet.
    float k = r * r / (rs * rs), shear = -hold * A * 1.5 * (sqrt(rs) * k - sqrt(r)), dr = RB - RA;
    vec2 jx = vec2((gx.x * TAU + shear * gx.y * dr) * rs / hw, k * gx.y * dr / hh) * 0.5, jy = vec2((gy.x * TAU + shear * gy.y * dr) * rs / hw, k * gy.y * dr / hh) * 0.5;
    vec4 c = textureGrad(SHEET, PR[i].xy + PR[i].zw * vec2(q.x, 1.0 - q.y), PR[i].zw * vec2(jx.x, -jx.y), PR[i].zw * vec2(jy.x, -jy.y));
    float gone = smoothstep(7.0, 18.0, age);
    c *= smoothstep(gone * 0.95 - 0.12, gone * 0.95 + 0.10, tear + 0.12) * PK[i].w;
    sum += c * (1.0 - sum.a);
  }
  return sum;
}

// The disk where the ray crossed it. gx, gy: how its texture coordinates change per pixel.
void disk(vec3 x, vec3 v, vec2 gx, vec2 gy, inout vec3 col, inout float tr) {
  float r = length(x);
  if (r < 1.62 || r > ROUT + 0.9) return;
  float vn_ = dot(v, BHN);
  // Relief: the gas is not flat. Walk back along the ray to the height its density gives it.
  vec2 p = polar(x);
  float h = textureGrad(RING, p, gx, gy).r;
  vec3 y = x - v * clamp((h - 0.5) * Q3.y * r / max(abs(vn_), 0.12), -0.9, 0.9);
  p = polar(y); r = length(y);
  vec2 g = textureGrad(RING, p, gx, gy).rg;
  float lee = textureGrad(RING, p + vec2(0.0, 0.016), gx, gy).r - textureGrad(RING, p - vec2(0.0, 0.016), gx, gy).r;
  // Density is log-normal, as turbulent gas is: mostly thin, a few bright strands.
  float rim = smoothstep(ROUT, 4.6, r + 4.0 * (0.5 - g.x));
  float inner = smoothstep(RIN - 0.25, RIN + 0.45, r);
  float plunge = (1.0 - inner) * smoothstep(1.62, 2.8, r) * 0.05;
  float dens = (inner * rim + plunge) * exp(Q1.z * (g.x - Q1.y)) + g.y * inner * rim * Q1.w;
  // Heat falls off with radius; the orbit's speed and the hole's pull shift what reaches us.
  float q = RIN / r;
  float shift = mix(1.0, shiftAt(y, v, r), Q2.z);
  float to = Q2.x * pow(q, Q2.y) * (0.90 + 0.25 * (g.x - 0.4) + 0.25 * g.y) * shift;
  float lit = clamp(1.0 - lee * Q3.z, 0.25, 2.2);          // slopes that face the bright inner edge catch its light
  float slant = clamp(1.0 / max(abs(vn_), 0.09), 1.0, 7.0);
  vec3 e = blackbody(to) * pow(to / 5.0, Q2.w) * dens * lit * Q1.x;
  if (PA > 0.0) {
    // Pieces lie on the gas. Near the inner edge they glow like it and are lost in it.
    vec4 c = caught(r, p.x, gx, gy, g.x) * PA;
    if (c.a > 0.0) {
      vec3 own = pow(c.rgb / c.a, vec3(2.2)); float heat = smoothstep(7.4, 3.6, r), y_ = dot(own, vec3(0.3, 0.5, 0.2));
      vec3 cc = mix(redden(own, shift) * Q5.x, blackbody(to) * pow(to / 5.0, Q2.w) * (0.35 + 1.9 * y_) * Q1.x, heat);
      col += tr * c.a * cc * GLOW;
      col += tr * c.a * e * 0.35 * GLOW;
      tr *= 1.0 - c.a * 0.94;
    }
  }
  col += tr * e * mix(1.0, sqrt(slant), 0.5) * GLOW;
  tr *= exp(-dens * Q3.x * sqrt(slant));
}

vec3 sky(vec3 d) {
  vec3 c = floor(d * 190.0); float hh = h1(c.xy + c.z * 17.0);
  vec3 sd = normalize(c + 0.5); float a = length(d - sd) / PXA;
  return hh > 0.93 ? vec3(0.9, 0.95, 1.0) * pow(h1(c.yz + c.x), 8.0) * 3.0 * exp(-a * a) : vec3(0.0);
}

// Follow one ray from x0 (hole units). Fills HP/HV with its crossings of the disk plane. True if it gets away, with
// its final direction in rd; b is its impact parameter.
bool bend(vec3 x0, inout vec3 rd, out float b) {
  float rc = length(x0); vec3 n = x0 / rc;
  float cd = dot(rd, n); vec3 t = rd - n * cd; float sd = max(length(t), 1e-5); t /= sd;
  float k = sqrt(1.0 - 1.0 / rc); b = rc * sd / k;
  if (b > 13.0 && rc > 13.0) {                   // far out: the weak-field series, scaled by how much bending lies ahead
    float q = 1.0 / b, al = (((10.6 * q + 5.33) * q + 2.945) * q + 2.0) * q * 0.5 * (1.0 - cd) * smoothstep(70.0, 30.0, b);
    rd = normalize(rd * cos(al) - normalize(n - rd * cd) * sin(al));
    return true;
  }
  float u = 1.0 / rc, w = -u * k * cd / sd;      // w = du/dphi
  float ph = atan(-dot(n, BHN), dot(t, BHN)); if (ph <= 0.0) ph += PI;   // the first angle where it meets the disk
  float phi = 0.0;
  for (int i = 0; i < 4; i++) {
    float span = ph - phi, N = ceil(span * 6.0), h = span / N, ch = cos(h), sh = sin(h);
    for (float j = 0.0; j < N; j++) {
      w += 0.75 * u * u * h;
      float u1 = u * ch + w * sh, w1 = w * ch - u * sh;
      if (u1 <= 0.0) { phi += atan(u, -w); rd = cos(phi) * n + sin(phi) * t; return true; }
      if (u1 >= 1.0 || (u1 > 0.667 && w1 > 0.0)) return false;
      u = u1; w = w1 + 0.75 * u1 * u1 * h; phi += h;
    }
    phi = ph; ph += PI;
    if (i < 3) {
      vec3 er = cos(phi) * n + sin(phi) * t, et = cos(phi) * t - sin(phi) * n;
      HP[i] = er / u; HV[i] = normalize(-w * er + u * sqrt(max(1.0 - u, 0.0)) * et);
    }
  }
  return false;
}

// Pieces still on their way: flat sheets in space, met by the ray with its first-order bend (they fly where it is weak).
void flying(vec3 x0, vec3 rd, inout vec3 col, inout float tr) {
  float tca = -dot(x0, rd); vec3 perp = x0 + rd * tca; float b2 = dot(perp, perp), r0 = sqrt(tca * tca + b2);
  perp /= b2;                                     // points away from the hole, length 1/b
  for (int i = 0; i < 6; i++) {
    if (PC[i].w <= 0.0) continue;
    vec3 X = PX[i].xyz, Y = PY[i].xyz, nn = cross(X, Y); float dn = dot(rd, nn);
    if (abs(dn) < 1e-4) continue;
    float s = dot(PC[i].xyz - x0, nn) / dn; vec3 off = vec3(0.0);
    for (int k = 0; k < 2; k++) {
      float sg = s - tca;
      off = -perp * (sqrt(sg * sg + b2) - r0 + s * tca / r0);
      s = dot(PC[i].xyz - x0 - off, nn) / dn;
    }
    if (s < 0.5) continue;
    vec3 q = x0 + rd * s + off - PC[i].xyz;
    vec2 uv = vec2(dot(q, X) / dot(X, X), dot(q, Y) / dot(Y, Y)) * 0.5 + 0.5;
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) continue;
    // Texels per pixel, from distance and slant.
    float foot = s * PXA; vec2 st = PR[i].zw * float(textureSize(SHEET, 0).x) * foot * 0.5 / vec2(length(X), length(Y));
    float slant = clamp(length(nn) / max(abs(dn), 1e-4), 1.0, 5.0), lod = log2(max(max(st.x, st.y), 1e-3)) + 0.4 * log2(slant);
    vec4 c = textureLod(SHEET, PR[i].xy + PR[i].zw * vec2(uv.x, 1.0 - uv.y), max(lod, 0.0));
    c *= PC[i].w * PA;
    if (c.a <= 0.0) continue;
    vec3 own = pow(c.rgb / c.a, vec3(2.2)), to_ = normalize(-(PC[i].xyz + q));
    float lamp = abs(dot(normalize(nn), to_)) * 26.0 / dot(PC[i].xyz, PC[i].xyz);   // the disk's light on its face
    col += tr * c.a * own * (vec3(Q5.y) + vec3(1.0, 0.66, 0.34) * lamp * Q5.z) * GLOW;
    tr *= 1.0 - c.a;
  }
}

vec2 grad(vec3 x, vec3 dx) {                     // change of polar() for a small move dx
  float r = max(length(x), 1e-3); vec3 er = x / r;
  return clamp(vec2(dot(dx, cross(BHN, er)) / (r * TAU), dot(dx, er) / (RB - RA)), -0.1, 0.1);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * R) / R.y;
  PXA = Z / R.y;
  E1 = normalize(cross(BHN, vec3(0.0, 0.0, 1.0))); E2 = cross(BHN, E1);
  vec3 rd = normalize(CF + (uv.x * CR + uv.y * CU) * Z), rd0 = rd, x0 = (CP - BH) / RS, col = vec3(0.0);
  float tr = 1.0, b;
  for (int i = 0; i < 3; i++) { HP[i] = vec3(0.0); HV[i] = BHN; }
  bool away = bend(x0, rd, b);
  if (PA > 0.0) flying(x0, rd0, col, tr);
  for (int i = 0; i < 3; i++) {
    vec2 gx = grad(HP[i], dFdx(HP[i])), gy = grad(HP[i], dFdy(HP[i]));
    if (dot(HP[i], HP[i]) > 0.0 && tr > 0.004 && i < 2) disk(HP[i], HV[i], gx, gy, col, tr);
  }
  // Light that circled the hole before it left: a ring thinner than a pixel from afar, so it is drawn by its own width.
  float px = length(vec2(dFdx(b), dFdy(b))), wd = max(0.016, 0.75 * px), d = (b - BC - 0.012) / wd;
  vec3 lat = normalize(rd0 - x0 * dot(rd0, x0) / dot(x0, x0));
  float app = -dot(lat, normalize(cross(BHN, x0)));         // +1 on the side coming towards us
  col += tr * blackbody(5.4 + 2.2 * app) * exp(-d * d) * (0.016 / wd) * Q3.w * pow(1.0 + 0.55 * app, 2.0) * GLOW;
  if (away) {
    vec3 n = normalize(x0), t = normalize(rd0 - n * dot(rd0, n)), sk = sky(rd);
    // The masthead stands behind the hole: meet it with the bent ray (it left along rd, b off the centre).
    vec3 wn = normalize(cross(WX, WY)), p0 = b * (dot(rd, t) * n - dot(rd, n) * t);
    float dn = dot(rd, wn), s = dot(WC - p0, wn) / dn;
    vec3 q = p0 + rd * s - WC;
    vec2 tuv = vec2(dot(q, WX) / dot(WX, WX), dot(q, WY) / dot(WY, WY)) * 0.5 + 0.5;
    float ink = s > 0.0 && WA > 0.0 && tuv.x > 0.0 && tuv.x < 1.0 && tuv.y > 0.0 && tuv.y < 1.0 ? texture(WORD, vec2(tuv.x, 1.0 - tuv.y)).a * WA : 0.0;
    // Lit by the disk: warm and bright near it, falling to a dim bone further out.
    float near_ = 1.0 / (1.0 + dot(q, q) * Q4.x);
    vec3 face = vec3(0.93, 0.89, 0.80) * Q4.y + vec3(1.0, 0.72, 0.42) * near_ * Q4.z;
    sk = mix(sk, face, ink);
    col += tr * sk;
  } else tr = 0.0;
  O = vec4(col, tr);
}
