// The atlas as a universe: a three-armed spiral galaxy at the origin (one arm per family), a Hubble-style deep
// field behind it, and "the average" at its edge, a Schwarzschild black hole whose photons are ray-marched.
// Camera, galaxy spin and hole placement come from JS (universe.js) so DOM markers line up with the arms.
// World units: galaxy radius about 13. The hole is marched in units of its Schwarzschild radius RS.
uniform vec3 CP; uniform vec3 CF; uniform vec3 CR; uniform vec3 CU; uniform float Z;
uniform vec4 KN[42];
uniform float ROT; uniform vec3 BH; uniform vec3 BHN; uniform float RS; uniform float EX; uniform float ET; uniform float EB;

const float KW = 2.35;          // arm winding (matches universe.js)
const float RB = 12.0;          // marching sphere around the hole, in RS
const float RIN = 2.6, ROUT = 9.0;

float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float f3(vec3 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * n3(p); p = p * 2.07 + 3.1; a *= 0.5; } return v; }

float PA; // radians per pixel

// Star colour from a 0..1 temperature: deep orange through gold and white to blue.
vec3 starCol(float t) {
  vec3 c = mix(vec3(1.0, 0.55, 0.28), vec3(1.0, 0.86, 0.62), smoothstep(0.0, 0.35, t));
  c = mix(c, vec3(1.0, 0.98, 0.95), smoothstep(0.35, 0.65, t));
  return mix(c, vec3(0.62, 0.76, 1.0), smoothstep(0.65, 1.0, t));
}

// One layer of point stars on the sky. S = cells per radian; w = core radius in pixels.
vec3 stars(vec3 d, float S, float thr, float w, float gain) {
  vec3 c = floor(d * S); float h = h3(c);
  if (h < thr) return vec3(0);
  vec3 sd = normalize(c + 0.3 + 0.4 * vec3(h3(c + 1.3), h3(c + 2.7), h3(c + 5.1)));
  float a = length(d - sd) / PA;
  float b = pow(h3(c + 9.1), 6.0) * 3.0 + 0.15;
  return starCol(h3(c + 4.4)) * b * gain * exp(-a * a / (w * w));
}

// Rare bright stars with Hubble's four diffraction spikes, aligned to the frame like a real telescope.
vec3 spikes(vec3 d) {
  float S = 12.0; vec3 c = floor(d * S); float h = h3(c + 0.7);
  if (h < 0.82) return vec3(0);
  vec3 sd = normalize(c + 0.4 + 0.2 * vec3(h3(c + 1.9), h3(c + 3.3), h3(c + 6.2)));
  vec3 o = d - sd; float x = dot(o, CR) / PA, y = dot(o, CU) / PA;
  if (dot(d, sd) < 0.0) return vec3(0);
  float b = 0.6 + 2.4 * pow(h3(c + 2.2), 3.0), L = 6.0 + 18.0 * b;
  float core = exp(-(x * x + y * y) / 2.2) * 2.0 + exp(-sqrt(x * x + y * y) / 3.5) * 0.35;
  float sp = exp(-abs(x) / L) * exp(-y * y / 0.35) + exp(-abs(y) / L) * exp(-x * x / 0.35);
  return starCol(h3(c + 8.8)) * b * (core + sp * 0.55);
}

// The deep field: small distant galaxies, ellipticals in gold, spirals in blue with a warm core.
vec3 deepField(vec3 d, float S, float thr, float size) {
  vec3 c = floor(d * S); float h = h3(c + 3.7);
  if (h < thr) return vec3(0);
  vec3 sd = normalize(c + 0.3 + 0.4 * vec3(h3(c + 1.1), h3(c + 2.3), h3(c + 4.9)));
  if (dot(d, sd) < 0.0) return vec3(0);
  vec3 t1 = normalize(cross(sd, vec3(0.31, 0.93, 0.17))), t2 = cross(sd, t1);
  vec3 o = d - sd; vec2 q = vec2(dot(o, t1), dot(o, t2)) / PA;
  float an = h3(c + 7.7) * 6.283; q = mat2(cos(an), -sin(an), sin(an), cos(an)) * q;
  float sz = size * (0.4 + h3(c + 5.5)), flat_ = 0.25 + 0.75 * h3(c + 6.6);
  q.y /= flat_;
  float r = length(q) / sz;
  if (r > 4.0) return vec3(0);
  float kind = h3(c + 9.9);
  if (kind < 0.45) return vec3(1.0, 0.78, 0.5) * exp(-r * r * 1.6) * 0.9;            // elliptical
  float th = atan(q.y, q.x);
  float arms = 0.5 + 0.5 * cos(2.0 * th - 3.0 * log(r + 0.2));
  vec3 disk = mix(vec3(0.45, 0.62, 1.0), vec3(1.0, 0.45, 0.75), step(0.8, kind)) * arms * exp(-r * 1.2) * 0.9;
  return disk + vec3(1.0, 0.85, 0.6) * exp(-r * r * 6.0) * 1.2;
}

vec3 sky(vec3 d) {
  // Coloured gas in the Hubble palette: teal oxygen, magenta-red hydrogen, amber dust. Deep, never a wash.
  float n = f3(d * 2.2);
  float m = n3(d * 1.3 + 7.0);
  vec3 gas = mix(vec3(0.04, 0.36, 0.48), vec3(0.62, 0.08, 0.36), smoothstep(0.3, 0.7, m));
  gas = mix(gas, vec3(0.62, 0.3, 0.06), smoothstep(0.62, 0.85, n3(d * 0.9 + 2.0)));
  float wisp = smoothstep(0.45, 0.95, n) * (0.55 + 0.9 * smoothstep(0.5, 0.8, f3(d * 6.0 + 3.0)));
  vec3 col = gas * wisp * 0.34;
  col += stars(d, 260.0, 0.55, 0.7, 0.35);
  col += stars(d, 110.0, 0.8, 0.9, 0.8);
  col += spikes(d);
  col += deepField(d, 9.0, 0.5, 5.0);
  col += deepField(d, 22.0, 0.72, 2.2) * 0.8;
  return col;
}

// ------------------------------------------------------------------ the galaxy (disk in the y = 0 plane)

void galaxy(vec3 q, vec3 rd, inout vec3 col, inout float tr, float tdist) {
  float r = length(q.xz);
  if (r > 15.0) return;
  float c = cos(ROT), s = sin(ROT);
  vec2 p = mat2(c, -s, s, c) * q.xz;              // the galaxy's own frame: world turned back by ROT (it spins rigidly)
  float th = atan(p.y, p.x);
  float ph = th + KW * log(r + 0.3);
  float crest = 0.5 + 0.5 * cos(3.0 * ph);
  float arm = crest * crest * crest;
  float n1 = fb(p * 1.3), n2 = fb(p * 4.5 + 3.0);
  float disk = exp(-r / 4.6) * smoothstep(15.0, 8.5, r);
  float incl = clamp(1.0 / max(abs(rd.y), 0.06), 1.0, 4.0);
  // Dust lanes ride the inner edge of each arm and eat the light behind them; their rims glow warm.
  float lw = 0.5 + 0.5 * cos(3.0 * ph - 0.75);
  float lane = pow(lw, 8.0) * smoothstep(0.8, 2.6, r) * smoothstep(13.5, 6.0, r) * smoothstep(0.3, 0.6, n1);
  float dust = 1.0 - pow(1.0 - clamp(lane * 0.85, 0.0, 0.95), incl * 0.6);
  vec3 rim = vec3(1.0, 0.55, 0.25) * pow(lw, 3.0) * (1.0 - lane) * smoothstep(1.0, 3.0, r) * 0.3;
  // Star-forming knots: one per family cluster (and per element), placed by universe.js where its stars sit.
  float kn = 0.0; vec3 kc = vec3(0.0);
  // Knots sit on the arm crests; between arms there is nothing to find, so skip the loop there.
  if (crest > 0.06) for (int i = 0; i < 42; i++) {
    vec4 k = KN[i];
    vec2 dd = p - k.xy; float qq = dot(dd, dd) / (k.z * k.z);
    if (qq < 7.0) {
      float w = exp(-qq);
      float kind = floor(k.w * 0.1);
      kn += w * (0.6 + 0.4 * fract(k.w * 0.1) * 10.0 * 0.1);
      kc += w * (kind < 0.5 ? vec3(0.95, 0.92, 1.0) : kind < 1.5 ? vec3(1.0, 0.8, 0.5) : vec3(0.35, 0.85, 1.0));
    }
  }
  float soft = pow(crest, 1.4);
  vec3 young = mix(vec3(0.2, 0.48, 1.0), vec3(0.12, 0.85, 0.88), smoothstep(0.3, 0.62, n2)) * (arm * (0.45 + 1.2 * n1) + soft * 0.25);
  // H-alpha: magenta clouds in the arms, strongest around the knots.
  // Knots are ragged: noise eats their edges so none of them reads as a round bead.
  float kr = kn * smoothstep(0.35, 0.8, n2 + 0.25 * n1);
  float ha = arm * pow(n2, 4.0) * 7.0 * smoothstep(12.5, 5.0, r) + smoothstep(0.05, 0.7, kr) * 1.4;
  vec3 hii = vec3(1.0, 0.1, 0.42) * ha;
  vec3 old = vec3(1.0, 0.74, 0.42) * (0.35 + 0.3 * n1) * exp(-r / 2.3) * 1.7;
  vec3 e = (young + hii) * disk * 1.5 + old + rim * disk * 2.0 + kc * 0.7 * smoothstep(0.4, 0.85, n2 + 0.2 * n1);
  // Resolved stars: they show once the camera is near enough that a cell spans a few pixels.
  float cell = 0.06, foot = tdist * PA / max(abs(rd.y), 0.04);
  vec2 g = floor(p / cell), f = p / cell - g - 0.5;
  float hs = h1(g);
  if (hs > 0.55) {
    vec2 o = f - (vec2(h1(g + 1.7), h1(g + 3.1)) - 0.5) * 0.6;
    float rr = length(o) * cell / max(foot, 1e-4);
    e += starCol(h1(g + 5.3)) * exp(-rr * rr * 1.2) * (0.4 + 1.6 * arm + 2.0 * kn) * disk * 2.0 * smoothstep(cell * 0.8, cell * 0.2, foot) * smoothstep(0.3, 0.65, abs(rd.y));
  }
  e *= incl * 0.55;
  col += tr * (1.0 - dust) * e;
  tr *= 1.0 - dust * 0.9;
}

// Smaller galaxies at varied distances: spirals drawn in their own tilted planes, ellipticals as soft 3D glows.
const vec4 SC[6] = vec4[6](vec4(-38.0, -20.0, -34.0, 5.5), vec4(34.0, -16.0, -38.0, 3.2), vec4(52.0, 9.0, -30.0, 4.5),
                           vec4(-22.0, 14.0, -58.0, 7.0), vec4(30.0, 18.0, 40.0, 3.0), vec4(-52.0, -6.0, 22.0, 4.0));
const vec3 SN[6] = vec3[6](vec3(0.3, 1.0, 0.5), vec3(0.0, 1.0, 0.0), vec3(1.0, 0.35, 0.2), vec3(0.2, 0.5, 1.0), vec3(0.0, 1.0, 0.0), vec3(0.8, 1.0, -0.3));
const vec3 SK[6] = vec3[6](vec3(0.0, 0.2, 1.0), vec3(1.0, 0.0, 0.9), vec3(0.0, 0.8, 0.8), vec3(0.0, 0.5, 0.6), vec3(1.0, 0.0, 0.7), vec3(0.0, 1.0, 0.8));
void satellites(vec3 ro, vec3 rd, float L, inout vec3 col, float tr) {
  for (int i = 0; i < 6; i++) {
    vec3 c = SC[i].xyz; float R = SC[i].w;
    vec3 oc = c - ro; float tc = dot(oc, rd);
    if (tc < 0.0 || tc > L) continue;
    float d2 = dot(oc, oc) - tc * tc;
    if (d2 > R * R * 2.0) continue;
    vec3 k = SK[i];
    if (k.x > 0.5) { col += tr * vec3(1.0, 0.76, 0.48) * (exp(-d2 / (R * R * 0.05)) * 1.4 + exp(-d2 / (R * R * 0.3)) * 0.35) * k.z; continue; }
    vec3 n = normalize(SN[i]); float dn = dot(rd, n);
    if (abs(dn) < 0.02) continue;
    vec3 qv = ro + rd * (dot(oc, n) / dn) - c;
    vec3 a1 = normalize(cross(n, vec3(0.0, 0.0, 1.0) + n.yzx * 0.1)), a2 = cross(n, a1);
    vec2 uv = vec2(dot(qv, a1), dot(qv, a2)) / R;
    float r = length(uv);
    if (r > 1.4) continue;
    float th = atan(uv.y, uv.x) + ROT * 2.5;
    float n2 = fb(uv * 6.0 + float(i) * 7.0);
    float arms = pow(0.5 + 0.5 * cos(2.0 * th + 5.5 * log(r + 0.08)), 2.0) * (0.5 + n2);
    float disk = exp(-r * 3.2);
    vec3 ac = mix(vec3(0.3, 0.6, 1.0), vec3(1.0, 0.3, 0.6), k.y);
    vec3 e = ac * arms * disk * 1.4 + vec3(1.0, 0.85, 0.6) * (exp(-r * r * 60.0) * 2.5 + exp(-r * r * 9.0) * 0.4);
    col += tr * e * k.z * clamp(0.5 / abs(dn), 0.5, 2.5);
  }
}

// The bulge as a soft 3D glow, added where the ray passes closest to the centre.
void bulge(vec3 ro, vec3 rd, float t0, float t1, inout vec3 col, float tr) {
  float tc = -dot(ro, rd);
  if (tc < t0 || tc > t1) return;
  float d2 = dot(ro + rd * tc, ro + rd * tc);
  col += tr * (vec3(1.0, 0.8, 0.55) * exp(-d2 / 1.1) * 1.1 + vec3(1.0, 0.95, 0.85) * exp(-d2 / 0.07) * 2.2
              + vec3(1.0, 0.72, 0.5) * exp(-d2 / 6.0) * 0.22);
}

// A straight run of the ray from ro for length L: bulge and galaxy plane in depth order.
void segment(vec3 ro, vec3 rd, float L, float tOff, inout vec3 col, inout float tr) {
  float tg = abs(rd.y) > 1e-5 ? -ro.y / rd.y : -1.0;
  float tc = -dot(ro, rd);
  bool hasG = tg > 0.0 && tg < L;
  if (hasG && tg < tc) { galaxy(ro + rd * tg, rd, col, tr, tOff + tg); bulge(ro, rd, 0.0, L, col, tr); }
  else { bulge(ro, rd, 0.0, L, col, tr); if (hasG) galaxy(ro + rd * tg, rd, col, tr, tOff + tg); }
  satellites(ro, rd, L, col, tr);
}

// ------------------------------------------------------------------ the hole

vec3 bend(vec3 d, vec3 toward, float a) {           // turn d toward a direction by angle a
  vec3 n = toward - d * dot(toward, d);
  float l = length(n); if (l < 1e-6) return d;
  return normalize(d * cos(a) + n / l * sin(a));
}

// Blackbody-ish ramp for the disk: ember red, orange, gold, white, then blue-white when beamed hard.
vec3 diskCol(float t) {
  vec3 c = mix(vec3(0.55, 0.08, 0.02), vec3(1.0, 0.42, 0.08), smoothstep(0.1, 0.45, t));
  c = mix(c, vec3(1.0, 0.8, 0.45), smoothstep(0.45, 0.8, t));
  c = mix(c, vec3(1.0, 0.97, 0.92), smoothstep(0.8, 1.15, t));
  return mix(c, vec3(0.7, 0.82, 1.0), smoothstep(1.15, 1.7, t));
}

vec4 diskAt(vec3 x, vec3 v, vec3 e1, vec3 e2) {
  float r = length(x);
  if (r < RIN || r > ROUT) return vec4(0);
  float phi = atan(dot(x, e2), dot(x, e1));
  // Differential rotation, inner rings faster; two phases crossfade so the streaks never shear into noise.
  float w = 2.2 * pow(r, -1.5);
  float P = 14.0, t0 = mod(T, P), t1 = mod(T + P * 0.5, P);
  float k = abs(t0 / P - 0.5) * 2.0;
  float a0 = phi + w * t0, a1 = phi + w * t1 + 1.7;
  float s0 = f3(vec3(cos(a0) * 2.2, sin(a0) * 2.2, r * 2.6));
  float s1 = f3(vec3(cos(a1) * 2.2, sin(a1) * 2.2, r * 2.6 + 5.0));
  float tex = mix(s0, s1, k);
  tex = 0.35 + 1.3 * smoothstep(0.25, 0.8, tex);
  float edge = smoothstep(RIN, RIN + 0.5, r) * smoothstep(ROUT, ROUT - 3.5, r);
  float temp = pow(RIN / r, 0.75);
  // Doppler beaming and gravitational redshift.
  vec3 vdir = normalize(cross(BHN, x));
  float beta = clamp(sqrt(0.5 / (r - 1.0)), 0.0, 0.62);
  float cosT = dot(vdir, -normalize(v));
  float D = sqrt(1.0 - beta * beta) / (1.0 - beta * cosT);
  float g = D * sqrt(1.0 - 1.0 / r);
  float I = pow(g, 3.5) * temp * temp * tex * edge * 3.4;
  vec3 c = diskCol(temp * g * 1.32) * I;
  return vec4(c, clamp(edge * (0.55 + 0.4 * tex) * temp * 1.3, 0.0, 0.95));
}

// March a ray through the hole's sphere. Returns false if the hole swallowed it.
// Weak-field bend still owed between distance s along the line (|x| = R) and infinity, for the 1/r^4 pseudo-force
// the march integrates: (1/b)(1 - 1.5c + 0.5c^3), c = s/R. At the sphere's rim this meets the full 2/b fly-by.
float owed(float b, float c) { return (1.0 - 1.5 * c + 0.5 * c * c * c) * (1.0 + 1.4726 / b) / b; }

// March a ray through the hole's sphere. Returns false if the hole swallowed it.
bool hole(inout vec3 ro, inout vec3 rd, inout vec3 col, inout float tr, inout float tAcc, out bool done) {
  done = false;
  vec3 c = BH - ro;
  float tca = dot(c, rd);
  vec3 bperp = c - rd * tca;
  float b = length(bperp) / RS;
  float camR = length(c) / RS;
  if (b > RB && camR > RB || camR > RB && tca < 0.0) {
    // Weak field: one bend at closest approach (2/b plus the second-order 15pi/16 b^-2 term), scaled by how much
    // of the fly-by still lies ahead of the camera, so rays that already passed the hole bend less, not suddenly not.
    float ahead = 0.5 * (1.0 + tca / sqrt(tca * tca + b * b * RS * RS));
    float alpha = (2.0 / b + 2.9452 / (b * b)) * ahead;
    float tb = max(tca, 0.0);
    segment(ro, rd, tb, tAcc, col, tr);
    ro += rd * tb; tAcc += tb;
    rd = bend(rd, bperp, alpha);
    return true;
  }
  vec3 x, v = rd;
  // Near the rim the march and the fly-by formula disagree by a hair; blend so the sky shows no seam.
  vec3 fly = camR > RB ? bend(rd, bperp, 2.0 / b + 2.9452 / (b * b)) : rd;
  float rim = camR > RB ? smoothstep(RB - 4.0, RB, b) : 0.0;
  if (camR > RB) {
    float s0 = sqrt(RB * RB - b * b), tin = tca - s0 * RS;
    segment(ro, rd, tin, tAcc, col, tr);
    ro += rd * tin; tAcc += tin;
    v = bend(rd, bperp, owed(b, s0 / RB));          // the bend the ray picked up on its way in
  }
  x = (ro - BH) / RS;
  vec3 e1 = normalize(cross(BHN, vec3(0.0, 0.0, 1.0))), e2 = cross(BHN, e1);
  vec3 hv = cross(x, v); float h2 = dot(hv, hv);
  float prevS = dot(x, BHN), prevY = ro.y;
  vec3 acc = -1.5 * h2 * x / pow(dot(x, x), 2.5);
  vec3 haze = vec3(0);
  for (int i = 0; i < 120; i++) {
    float r2 = dot(x, x), r = sqrt(r2);
    if (r < 1.0) { tr = 0.0; break; }
    if (r > RB + 0.01 && dot(x, v) > 0.0) break;
    float dt = clamp(0.07 * r * r / (r + 2.0), 0.025, 0.7);
    // Leapfrog (kick, drift, kick): second order, so the bend stays true over the whole sphere.
    v += acc * (0.5 * dt);
    vec3 xn = x + v * dt;
    acc = -1.5 * h2 * xn / pow(dot(xn, xn), 2.5);
    v += acc * (0.5 * dt);
    float sN = dot(xn, BHN);
    // A thin warm haze above and below the disk: the glow that makes it read as hot gas, not a decal.
    float rp = length(xn - BHN * sN);
    float hz = exp(-sN * sN * 6.0) * smoothstep(RIN - 0.4, RIN + 0.8, rp) * smoothstep(ROUT + 1.0, ROUT - 4.0, rp) * pow(RIN / rp, 2.2);
    if (hz > 0.002) {
      float beta = clamp(sqrt(0.5 / (rp - 1.0)), 0.0, 0.62);
      float D = sqrt(1.0 - beta * beta) / (1.0 - beta * dot(normalize(cross(BHN, xn)), -normalize(v)));
      haze += tr * diskCol(pow(RIN / rp, 0.75) * D) * hz * D * D * D * dt;
    }
    if (sN * prevS < 0.0) {
      vec3 xc = mix(x, xn, prevS / (prevS - sN));
      vec4 dc = diskAt(xc, v, e1, e2);
      col += tr * dc.rgb; tr *= 1.0 - dc.a;
      if (tr < 0.01) break;
    }
    float yN = BH.y + xn.y * RS;
    if (yN * prevY < 0.0) { vec3 q = BH + mix(x, xn, prevY / (prevY - yN)) * RS; q.y = 0.0; galaxy(q, normalize(v), col, tr, tAcc + length(q - ro)); }
    prevS = sN; prevY = yN; x = xn;
  }
  col += haze * 0.55;
  if (tr < 0.01) return false;
  v = normalize(v);
  float R = length(x), bx = length(cross(x, v));
  vec3 tow = -x - v * dot(-x, v);
  ro = BH + x * RS; tAcc += 2.0 * RB * RS;
  rd = bend(v, tow, owed(max(bx, 1.0), clamp(dot(x, v) / R, 0.0, 1.0))); // and the bend it still gets on the way out
  rd = normalize(mix(rd, fly, rim));
  return true;
}

void main() {
  vec2 fc = gl_FragCoord.xy;
  vec2 uv = (fc - 0.5 * R) / R.y;
  PA = Z / R.y;
  vec3 ro = CP, rd = normalize(CF + (uv.x * CR + uv.y * CU) * Z);
  vec3 col = vec3(0); float tr = 1.0, tAcc = 0.0;
  bool done;
  bool alive = hole(ro, rd, col, tr, tAcc, done);
  if (alive && tr > 0.01) {
    if (!done) segment(ro, rd, 1e4, tAcc, col, tr);
    col += tr * sky(rd);
  }
  col *= EX;
  // While the section slides in or out, its leading edge dissolves into the page instead of cutting across it.
  col *= mix(1.0, smoothstep(R.y, R.y * 0.5, fc.y), ET) * mix(1.0, smoothstep(0.0, R.y * 0.5, fc.y), EB);
  col = col / (1.0 + col * 0.55);                       // soft shoulder so the core and disk stay white, not clipped
  col = pow(col, vec3(0.92));
  col += vec3(0.043, 0.043, 0.047) * (1.0 - clamp(dot(col, vec3(0.33)) * 4.0, 0.0, 1.0)); // floor = page black
  col += grain(fc) * 0.012;
  O = vec4(col, 1.0);
}
