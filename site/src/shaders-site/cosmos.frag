// The universe behind its section: a galaxy of stars and dust, a masthead standing in it, and a black hole that bends
// all of it. Linear light out: rgb = radiance, a = how much of the far sky still shows (stars are added after, as points).
//
// The hole is exact, not marched. A light path near it obeys u'' = -u + 1.5 u^2, with u = 1/radius and the orbital
// angle as time, so each ray steps in angle and lands exactly on every place where it crosses the disk: nothing can
// band or step, and half a turn costs about 20 tiny steps. Near the hole, lengths are in its Schwarzschild radii.
//
// Camera: CP place, CF CR CU axes, Z = 2 tan(fov / 2). World units elsewhere; RS = Schwarzschild radius in world units.
uniform vec3 CP; uniform vec3 CF; uniform vec3 CR; uniform vec3 CU; uniform float Z;
uniform float HOLE; uniform vec3 BH; uniform vec3 BHN; uniform vec3 E1; uniform float RS; uniform sampler2D RING; uniform float GLOW; uniform float BLUE;
uniform float GAL; uniform float ROT; uniform float LAYERS; uniform sampler2D MAP; uniform sampler2D NX;
uniform float WA; uniform vec3 WC; uniform vec3 WX; uniform vec3 WY; uniform vec4 WL; uniform float TEAR; uniform sampler2D WORD;
uniform float PA; uniform sampler2D SHEET; uniform vec4 PK[6]; uniform vec4 PS[6]; uniform vec4 PR[6]; uniform vec4 PC[6]; uniform vec4 PX[6]; uniform vec4 PY[6];

const float PI = 3.1415927, TAU = 6.2831853;
float PXA;                                       // radians per pixel

// Colour of a black body at t thousand kelvin (linear sRGB, brightest channel 1).
vec3 blackbody(float t) {
  if (t < 6.55) return vec3(1.0, clamp((-0.0182 * t + 0.3039) * t - 0.2661, 0.0, 1.0), clamp(((-0.0077 * t + 0.1108) * t - 0.2695) * t + 0.1736, 0.0, 1.0));
  float q = 6.55 / t;
  return vec3((0.6687 * q - 0.0282) * q + 0.3448, (0.3365 * q + 0.1574) * q + 0.4485, 1.0);
}

// ---------------------------------------------------------------- the galaxy: a thin disk in the plane y = 0

const float EXT = 15.0, THICK = 0.62;            // half width of its map (cosmos-map.frag); half its thickness
float edge(float x) { return tanh(1.2 * x); }    // close to the error function: a Gaussian layer, integrated

vec3 starlight(vec4 m) {                          // thin clouds are deep blue, thick ones go white
  return vec3(1.0, 0.66, 0.36) * m.r * 1.15 + mix(vec3(0.20, 0.42, 1.0), vec3(0.66, 0.80, 1.0), smoothstep(0.1, 1.3, m.g)) * m.g * 0.85 + vec3(1.0, 0.13, 0.27) * m.b * 1.6;
}
vec4 galaxyMap(vec2 q, float lod) {
  float c = cos(ROT), s = sin(ROT); vec4 m = textureLod(MAP, mat2(c, -s, s, c) * q / EXT * 0.5 + 0.5, lod);
  m = m * m / vec4(0.8, 0.45, 0.5, 0.5);
  return vec4(m.r * smoothstep(-0.02, 0.22, m.r), m.g * sqrt(m.g), m.b, m.a);
}

// The bulge: a slightly flattened ball of old stars, integrated along the ray.
vec3 bulge(vec3 ro, vec3 rd, float far) {
  vec3 flat_ = vec3(1.0, 1.55, 1.0), o = ro * flat_, d = rd * flat_; float dd = dot(d, d), tc = -dot(o, d) / dd;
  if (tc < 0.0 || tc > far) return vec3(0.0);
  vec3 c = o + d * tc; float q = dot(c, c);
  return vec3(1.0, 0.80, 0.55) * exp(-q / 0.75) * 1.1 + vec3(1.0, 0.92, 0.78) * exp(-q / 0.040) * 8.0 + vec3(1.0, 0.70, 0.44) * exp(-sqrt(q) * 1.2) * 0.36;
}

// Light and dust between ro and ro + rd * far. The disk is cut into sheets by height and each sheet weighs its share of
// every layer exactly, so a few sheets are enough. Dust lies in the middle and hides only the stars behind it.
void galaxy(vec3 ro, vec3 rd, float far, inout vec3 col, inout float tr) {
  vec3 ball = bulge(ro, rd, far) * 0.5;
  col += tr * ball;
  float vy = abs(rd.y) < 0.02 ? (rd.y < 0.0 ? -0.02 : 0.02) : rd.y, down = sign(-vy), tp = -ro.y / vy;
  vec2 mid = ro.xz + rd.xz * max(tp, 0.0);
  if ((abs(ro.y) < THICK || tp > 0.0 && tp < far) && dot(mid, mid) < 260.0) {
    float slant = min(1.0 / abs(vy), 7.0), foot = max(tp, 0.2) * PXA * sqrt(slant), lod = log2(max(foot * float(textureSize(MAP, 0).x) / (2.0 * EXT), 1.0));
    vec3 around = starlight(galaxyMap(mid, 6.0));                // the light the dust sits in
    float near = smoothstep(0.022, 0.007, foot), top = clamp(down * ro.y, -THICK, THICK);
    for (float i = 0.0; i < LAYERS; i++) {
      float k = 1.0 - 2.0 * (i + 1.0) / LAYERS, z = i > LAYERS - 1.5 ? -THICK : min(top, sign(k) * k * k * THICK), h = 0.5 * (top + z);
      vec2 q = ro.xz + rd.xz * ((down * h - ro.y) / vy);
      vec4 m = galaxyMap(q, lod);
      if (near > 0.0) {                                          // up close: detail finer than the map
        vec4 n = texture(NX, q * 0.9 + h * 0.7), n2 = texture(NX, q.yx * 2.7 - h); float f = n.r * 0.6 + n2.g * 0.4;
        // The haze resolves: smooth light thins out into clumps, and the stars themselves (points) take over.
        m *= mix(vec4(1.0), vec4(0.62, 0.02 + 1.15 * f * f * f, 0.9, 0.2 + 1.9 * mix(n.b, n2.b, 0.4)), near);
      }
      float hd = 0.08 + 0.05 * m.a, wd = 0.5 * (edge(top / hd) - edge(z / hd)), wy = 0.5 * (edge(top / 0.07) - edge(z / 0.07)), wo = 0.5 * (edge(top / 0.20) - edge(z / 0.20));
      vec3 pass = exp(-m.a * wd * slant * vec3(1.7, 2.4, 3.2)), light = starlight(vec4(m.r, 0.0, 0.0, 0.0)) * wo + starlight(vec4(0.0, m.gb, 0.0)) * wy;
      col += tr * (light * mix(1.0, slant, 0.45) * (0.2 + 0.8 * pass) + around * vec3(0.60, 0.36, 0.22) * (1.0 - pass) * 0.40);
      tr *= dot(pass, vec3(0.3, 0.5, 0.2));
      top = z;
    }
  }
  col += tr * ball;
}

// ---------------------------------------------------------------- the far sky, and the masthead that stands before it

// Distant galaxies, a few pixels across: gold ellipticals, bluer tilted disks.
vec3 faraway(vec3 d, float cells, float keep, float size) {
  vec3 c = floor(d * cells); float h = h1(c.xy + c.z * 19.19);
  if (h < keep) return vec3(0.0);
  vec3 at = normalize(c + 0.3 + 0.4 * vec3(h1(c.yz + 1.1), h1(c.zx + 2.3), h1(c.xy + 4.9)));
  if (dot(d, at) < 0.0) return vec3(0.0);
  vec3 t1 = normalize(cross(at, vec3(0.31, 0.93, 0.17))), t2 = cross(at, t1), o = d - at;
  float an = h1(c.xz + 7.7) * TAU; vec2 q = mat2(cos(an), -sin(an), sin(an), cos(an)) * vec2(dot(o, t1), dot(o, t2)) / size;
  q.y /= 0.22 + 0.78 * h1(c.zy + 6.6);
  float rr = dot(q, q) / pow(0.35 + h1(c.yx + 5.5), 2.0);
  if (rr > 9.0) return vec3(0.0);
  return mix(vec3(1.0, 0.72, 0.46), vec3(0.55, 0.72, 1.0), step(0.55, h1(c.xy - 9.9))) * (exp(-rr * 2.4) * 0.35 + exp(-sqrt(rr) * 2.6) * 0.18) * (0.3 + h * h * 0.9);
}

vec3 sky(vec3 d) {
  // Thin veils of gas, never a wash: cold teal, a little rose, near black elsewhere.
  float n = texture(NX, d.xz * 0.16 + d.y * 0.11 + 0.2).r, m = texture(NX, d.yx * 0.23 + d.z * 0.17).g, f = texture(NX, d.zy * 0.61 + d.x * 0.4).b;
  vec3 veil = mix(vec3(0.0010, 0.0040, 0.0065), vec3(0.0060, 0.0022, 0.0040), smoothstep(0.2, 0.8, m)) * smoothstep(0.40, 1.0, n) * (0.2 + 1.1 * f);
  return veil + faraway(d, 6.0, 0.72, 0.0075) * 0.8 + faraway(d.zxy, 17.0, 0.66, 0.0030);
}

// The masthead: a flat word in space. far = distance along the ray (or -1), ink = how much of a letter is there.
// WL.xyz = the lamp that lights it, WL.w = how quickly that light falls off. TEAR: how far the hole's bend has taken hold
// of it (0 the letters are whole, as if light ran straight from ro0 along rd0; 1 the truth).
float word(vec3 ro, vec3 rd, vec3 ro0, vec3 rd0, out float far, out vec3 face) {
  far = -1.0; face = vec3(0.0);
  if (WA <= 0.0) return 0.0;
  vec3 n = cross(WX, WY); float s = dot(WC - ro, n) / dot(rd, n);
  if (s <= 0.0) return 0.0;
  vec3 q = ro + rd * s - WC;
  if (TEAR < 1.0) { float s0 = dot(WC - ro0, n) / dot(rd0, n); q = mix(ro0 + rd0 * s0 - WC, q, TEAR); }
  vec2 uv = vec2(dot(q, WX) / dot(WX, WX), dot(q, WY) / dot(WY, WY)) * 0.5 + 0.5;
  far = s;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.0;
  vec3 l = WC + q - WL.xyz;
  face = vec3(0.95, 0.93, 0.87) * (0.09 + 2.9 / (1.0 + dot(l, l) * WL.w)) + vec3(1.0, 0.62, 0.30) * 0.6 / (1.0 + dot(l, l) * WL.w * 4.0);
  return textureLod(WORD, vec2(uv.x, 1.0 - uv.y), 0.0).a * WA;
}

// ---------------------------------------------------------------- the disk of gas, and what has fallen into it

const float RA = 1.5, RB = 12.0;                 // radii covered by the gas texture (cosmos-ring.frag)
const float RIN = 3.0, ROUT = 11.0;              // the innermost stable orbit, and where the disk thins out
const float SPIN = 5.5, SINK = 42.0;             // the orbit law, as in debris.js
vec3 E2;                                         // a quarter turn on from E1, where the disk's angle is 0
vec3 HP[2]; vec3 HV[2];                          // where the ray crossed the disk (first, second time), and which way it was going

vec2 polar(vec3 x) { return vec2(atan(dot(x, E2), dot(x, E1)) / TAU, (length(x) - RA) / (RB - RA)); }
vec2 polarStep(vec3 x, vec3 dx) {                // how polar() changes for a small move dx
  float r = max(length(x), 1e-3); vec3 er = x / r;
  return clamp(vec2(dot(dx, cross(BHN, er)) / (r * TAU), dot(dx, er) / (RB - RA)), -0.1, 0.1);
}

// What the orbit and the hole do to light leaving radius r along v: below 1 redder and dimmer, above 1 bluer. BLUE is
// what falling to the camera adds: 1 from afar, more as the camera itself nears the hole.
float shiftAt(vec3 x, vec3 v, float r) {
  float beta = clamp(sqrt(0.5 / (r - 1.0)), 0.0, 0.72);
  return sqrt(1.0 - beta * beta) / (1.0 + beta * dot(normalize(cross(BHN, x)), v)) * sqrt(1.0 - 1.0 / r) * BLUE;
}
vec3 redden(vec3 c, float g) {
  float a = clamp(1.0 - g, -0.35, 0.8);
  c = a > 0.0 ? vec3(c.r + 0.5 * a * c.g, c.g * (1.0 - 0.7 * a) + 0.25 * a * c.b, c.b * (1.0 - a)) : vec3(c.r * (1.0 + a), c.g * (1.0 + 0.3 * a), c.b - 0.6 * a * c.g);
  return c * pow(clamp(g, 0.2, 1.6), 2.2);
}

// Interface pieces lying in the disk at radius r, angle ph (0..1 turn). Each was caught whole; every bit of it then kept
// the orbit it was caught on, inner ones faster. So ask where the gas seen here was at that moment, and look there.
vec4 caught(float r, float ph, vec2 gx, vec2 gy, float gas) {
  vec4 sum = vec4(0.0);
  for (int i = 0; i < 6; i++) {
    float age = PK[i].y;
    if (age < 0.0 || PK[i].w <= 0.0) continue;
    float rs = pow(r * r * r + SINK * age, 1.0 / 3.0), hw = PS[i].x, hh = PS[i].y, r0 = PK[i].z;
    if (abs(rs - r0) > hh + 0.6) continue;
    // It holds together at first (hold 0) and is then torn along its orbit (hold 1).
    float A = SPIN * 2.0 / SINK, rm = pow(max(r0 * r0 * r0 - SINK * age, 1.0), 1.0 / 3.0), hold = smoothstep(0.0, 11.0, age);
    float wound = mix(A * (pow(r0, 1.5) - pow(rm, 1.5)), A * (pow(rs, 1.5) - pow(r, 1.5)), hold);
    float d = mod(ph * TAU - wound - PK[i].x + PI, TAU) - PI;
    vec2 q = vec2(rs * sin(d) / hw, (rs * cos(d) - r0) / hh) * 0.5 + 0.5;
    if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) continue;
    // The same move, for the size of a pixel on the sheet.
    float k = r * r / (rs * rs), shear = -hold * A * 1.5 * (sqrt(rs) * k - sqrt(r)), dr = RB - RA;
    vec2 jx = vec2((gx.x * TAU + shear * gx.y * dr) * rs / hw, k * gx.y * dr / hh) * 0.5, jy = vec2((gy.x * TAU + shear * gy.y * dr) * rs / hw, k * gy.y * dr / hh) * 0.5;
    vec4 c = textureGrad(SHEET, PR[i].xy + PR[i].zw * vec2(q.x, 1.0 - q.y), PR[i].zw * vec2(jx.x, -jx.y), PR[i].zw * vec2(jy.x, -jy.y));
    // Then it comes apart: thin gas first, so it breaks into the disk's own strands, and it is gone by the inner edge.
    float gone = smoothstep(6.0, 17.0, age) + smoothstep(5.2, 3.2, r);
    sum += c * smoothstep(gone - 0.10, gone + 0.12, gas + 0.14) * PK[i].w * (1.0 - sum.a);
  }
  return sum;
}

// The disk where the ray crossed it. gx, gy: how its texture coordinates change per pixel.
void disk(vec3 x, vec3 v, vec2 gx, vec2 gy, inout vec3 col, inout float tr) {
  float r = length(x);
  if (r < 1.62 || r > ROUT + 0.9) return;
  float up = dot(v, BHN);
  // Relief: the gas is not flat. Walk back along the ray to the height its density gives it.
  float h = textureGrad(RING, polar(x), gx, gy).r;
  vec3 y = x - v * clamp((h - 0.5) * 0.05 * r / max(abs(up), 0.12), -0.9, 0.9);
  vec2 p = polar(y); r = length(y);
  vec2 g = textureGrad(RING, p, gx, gy).rg;
  float lee = textureGrad(RING, p + vec2(0.0, 0.016), gx, gy).r - textureGrad(RING, p - vec2(0.0, 0.016), gx, gy).r;
  // Density is log-normal, as turbulent gas is: mostly thin, a few bright strands. A little gas plunges in past the edge.
  float rim = smoothstep(ROUT, 4.6, r + 4.0 * (0.5 - g.x)), inner = smoothstep(RIN - 0.25, RIN + 0.45, r);
  float dens = (inner * rim + (1.0 - inner) * smoothstep(1.62, 3.2, r) * 0.045) * exp(mix(2.0, 7.0, inner) * (g.x - 0.5)) + g.y * inner * rim * 0.8;
  // Heat falls off with radius; the orbit's speed and the hole's pull shift what reaches us.
  float shift = shiftAt(y, v, r), heat = 5.4 * pow(RIN / r, 0.85) * (0.90 + 0.25 * (g.x - 0.4) + 0.25 * g.y) * mix(1.0, shift, 0.95);
  float lit = clamp(1.0 - lee * 2.4, 0.25, 2.2);          // slopes that face the bright inner edge catch its light
  float slant = sqrt(clamp(1.0 / max(abs(up), 0.09), 1.0, 7.0)), power = pow(heat / 5.0, 3.0) * 1.6;
  vec3 e = blackbody(heat) * power * dens * lit;
  if (PA > 0.0) {
    // Pieces lie on the gas. Near the inner edge they glow like it and are lost in it.
    vec4 c = caught(r, p.x, gx, gy, g.x) * PA;
    if (c.a > 0.0) {
      vec3 own = pow(c.rgb / c.a, vec3(2.2));
      own = mix(redden(own, shift), blackbody(heat) * power * (0.35 + 1.9 * dot(own, vec3(0.3, 0.5, 0.2))), smoothstep(7.8, 4.2, r));
      col += tr * c.a * (own + e * 0.35) * GLOW;
      tr *= 1.0 - c.a * 0.94;
    }
  }
  col += tr * e * mix(1.0, slant, 0.5) * GLOW;
  tr *= exp(-dens * 1.2 * slant);
}

// Pieces still on their way: flat sheets in space, met by the ray with its first-order bend (they fly where it is weak).
void flying(vec3 x0, vec3 rd, inout vec3 col, inout float tr) {
  float tca = -dot(x0, rd); vec3 perp = x0 + rd * tca; float b2 = max(dot(perp, perp), 1e-3), r0 = sqrt(tca * tca + b2);
  perp /= b2;                                     // points away from the hole, length 1 / b
  for (int i = 0; i < 6; i++) {
    if (PC[i].w <= 0.0) continue;
    vec3 X = PX[i].xyz, Y = PY[i].xyz, n = cross(X, Y), off = vec3(0.0); float dn = dot(rd, n), s = 0.0;
    if (abs(dn) < 1e-4) continue;
    for (int k = 0; k < 3; k++) { s = dot(PC[i].xyz - x0 - off, n) / dn; float past = s - tca; off = -perp * (sqrt(past * past + b2) - r0 + s * tca / r0); }
    if (s < 0.3 || b2 < 30.0 && s > tca - 3.0) continue;       // deep in the field this bend no longer holds
    vec3 q = x0 + rd * s + off - PC[i].xyz; vec2 uv = vec2(dot(q, X) / dot(X, X), dot(q, Y) / dot(Y, Y)) * 0.5 + 0.5;
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) continue;
    vec2 st = PR[i].zw * float(textureSize(SHEET, 0).x) * s * PXA * 0.5 / vec2(length(X), length(Y));   // texels per pixel
    vec4 c = textureLod(SHEET, PR[i].xy + PR[i].zw * vec2(uv.x, 1.0 - uv.y), max(log2(max(st.x, st.y)) + 0.4 * log2(clamp(length(n) / abs(dn), 1.0, 5.0)), 0.0)) * PC[i].w * PA * smoothstep(0.03, 0.10, abs(dn) / length(n));   // edge on, a sheet has nothing to show
    if (c.a <= 0.0) continue;
    vec3 at = PC[i].xyz + q; float lamp = abs(dot(normalize(n), normalize(at))) * 26.0 / dot(at, at);       // the disk's light on its face
    col += tr * pow(c.rgb / c.a, vec3(2.2)) * c.a * (vec3(0.5) + vec3(1.0, 0.66, 0.34) * lamp) * GLOW;
    tr *= 1.0 - c.a;
  }
}

// ---------------------------------------------------------------- the hole

// Follow one ray from x0. Fills HP/HV with its crossings of the disk plane. True if it gets away, with its final
// direction in rd; b is its impact parameter.
bool bend(vec3 x0, inout vec3 rd, inout float b) {
  float rc = length(x0); vec3 n = x0 / rc;
  float cd = dot(rd, n); vec3 t = rd - n * cd; float sd = max(length(t), 1e-5); t /= sd;
  float k = sqrt(1.0 - 1.0 / rc); b = rc * sd / k;
  if (b > 13.0 && rc > 13.0) {                   // far out: the weak-field series, scaled by how much bending lies ahead
    float q = 1.0 / b, al = (((10.6 * q + 5.33) * q + 2.945) * q + 2.0) * q * 0.5 * (1.0 - cd) * smoothstep(30.0, 15.0, b);
    rd = normalize(rd * cos(al) - normalize(n - rd * cd) * sin(al));
    return true;
  }
  float u = 1.0 / rc, w = -u * k * cd / sd;      // w = du/dphi
  float ph = atan(-dot(n, BHN), dot(t, BHN)); if (ph <= 0.0) ph += PI;   // the first angle where it meets the disk
  float phi = 0.0;
  for (int i = 0; i < 3; i++) {
    float span = ph - phi, N = ceil(span * 6.0), h = span / N, ch = cos(h), sh = sin(h);
    for (float j = 0.0; j < N; j++) {
      w += 0.75 * u * u * h;                     // half a kick, an exact turn (flat space), half a kick
      float u1 = u * ch + w * sh, w1 = w * ch - u * sh;
      if (u1 <= 0.0) { phi += atan(u, -w); rd = cos(phi) * n + sin(phi) * t; return true; }
      if (u1 >= 1.0 || (u1 > 0.667 && w1 > 0.0)) return false;
      u = u1; w = w1 + 0.75 * u1 * u1 * h; phi += h;
    }
    phi = ph; ph += PI;
    if (i < 2) {
      vec3 er = cos(phi) * n + sin(phi) * t, et = cos(phi) * t - sin(phi) * n;
      HP[i] = er / u; HV[i] = normalize(-w * er + u * sqrt(max(1.0 - u, 0.0)) * et);
    }
  }
  return false;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * R) / R.y;
  PXA = Z / R.y;
  E2 = cross(BHN, E1);
  vec3 rd0 = normalize(CF + (uv.x * CR + uv.y * CU) * Z), rd = rd0, ro = CP, x0 = (CP - BH) / RS, col = vec3(0.0);
  float tr = 1.0, pass = -dot(x0, rd0), rr = dot(x0, x0), b = sqrt(max(rr - pass * pass, 0.0));
  bool field = HOLE > 0.0 && b < 30.0 && (pass > 0.0 || rr < 900.0), away = true;
  for (int i = 0; i < 2; i++) { HP[i] = vec3(0.0); HV[i] = BHN; }

  // What stands before the hole on this line of sight.
  float plane = -CP.y / (abs(rd0.y) < 1e-4 ? 1e-4 : rd0.y);
  bool before = GAL > 0.0 && field && plane > 0.0 && plane < pass * RS;
  if (before) galaxy(CP, rd0, pass * RS, col, tr);

  if (field) away = bend(x0, rd, b);
  vec2 gx[2]; vec2 gy[2];
  for (int i = 0; i < 2; i++) { gx[i] = polarStep(HP[i], dFdx(HP[i])); gy[i] = polarStep(HP[i], dFdy(HP[i])); }
  float px = length(vec2(dFdx(b), dFdy(b)));
  if (field) {
    if (PA > 0.0) flying(x0, rd0, col, tr);
    for (int i = 0; i < 2; i++) if (dot(HP[i], HP[i]) > 0.0 && tr > 0.004) disk(HP[i], HV[i], gx[i], gy[i], col, tr);
    // Light that circled the hole before it left: a ring thinner than a pixel from afar, so it is drawn by its own width.
    float wide = min(max(0.016, 0.75 * px), 2.2 * px * R.y / 900.0), d = (b - 2.61) / wide, app = -dot(normalize(rd0 + x0 * pass / rr), normalize(cross(BHN, x0)));
    col += tr * blackbody(5.4 + 2.2 * app) * exp(-d * d) * min(0.016 / wide, 1.0) * 3.0 * pow(1.0 + 0.55 * app, 2.0) * GLOW;
    if (!away) { O = vec4(col, 0.0); return; }
    // From here on the ray runs straight again, from the point nearest the hole.
    vec3 n = normalize(x0), t = normalize(rd0 - n * dot(rd0, n));
    ro = BH + RS * b * (dot(rd, t) * n - dot(rd, n) * t);
  }

  // The galaxy and the masthead, whichever is nearer first; then the sky.
  float far; vec3 face; float ink = word(ro, rd, CP, rd0, far, face), tp = -ro.y / (abs(rd.y) < 1e-4 ? 1e-4 : rd.y);
  bool wordFirst = ink > 0.0 && (tp < 0.0 || far < tp);
  if (wordFirst) { col += tr * ink * face; tr *= 1.0 - ink; }
  if (GAL > 0.0 && !before && tr > 0.004) galaxy(ro, rd, 1e4, col, tr);
  if (!wordFirst) { col += tr * ink * face; tr *= 1.0 - ink; }
  col += tr * sky(rd);
  O = vec4(col, tr);
}
