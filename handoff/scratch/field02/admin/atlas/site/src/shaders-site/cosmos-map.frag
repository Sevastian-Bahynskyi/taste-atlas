// The galaxy, painted once from above (its own frame, EXT units each way) and then flown through by cosmos.frag.
// r = old warm starlight, g = young blue star clouds, b = glowing hydrogen, a = dust. Stored as square roots.
// Arms follow the same curve as the stars in world.js: angle = 120 deg * arm - KW ln(radius + 0.3).
uniform sampler2D NX; uniform vec4 KN[42];
const float TAU = 6.2831853, KW = 2.35, EXT = 15.0, ACROSS = 2.554;   // ACROSS = sqrt(1 + KW^2)

// The noise sheet read with rounded texel steps, so slow noise shows no facets.
vec4 nx(vec2 p) { p = p * 256.0 + 0.5; vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return textureLod(NX, (i + f - 0.5) / 256.0, 0.0); }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float bell(float x) { return exp(-x * x); }

// Distance to the nearest arm crest (outside positive).
float across(vec2 p, float bendy) { float r = length(p), a = 3.0 * (atan(p.y, p.x) + KW * log(r + 0.3) + bendy); return atan(sin(a), cos(a)) / 3.0 * r / ACROSS; }

void main() {
  vec2 p = (gl_FragCoord.xy / R * 2.0 - 1.0) * EXT;
  float r = length(p), th = atan(p.y, p.x), lr = log(r + 0.3);
  if (r > EXT) { O = vec4(0.0); return; }
  // Slow bends, so no arm is a ruled line, and a curl that dust and clouds share.
  vec4 w = nx(p * 0.021 + 0.13), w2 = nx(rot(0.7) * p * 0.063 + 0.41);
  float bendy = (0.30 * (w.r - 0.5) + 0.18 * (w2.g - 0.5)) * smoothstep(0.6, 4.0, r);
  vec2 cu = (nx(p * 0.055 + 0.2).rg - 0.5) * 1.0 + (nx(rot(1.1) * p * 0.17).gr - 0.5) * 0.36 + (nx(rot(2.1) * p * 0.55).gr - 0.5) * 0.10;
  vec2 pc = p + cu;
  float D = across(p + cu * 0.35, bendy);
  // Spiral axes: ph runs across the arms, ps along them, at right angles and to the same scale. A and B count whole
  // tiles of noise per turn, so noise read with whole multiples of them has no seam.
  float rc = length(p + cu * 0.5), tc = atan(p.y + cu.y * 0.5, p.x + cu.x * 0.5), lc_ = log(rc + 0.3);
  float A = (KW * tc - lc_) / (TAU * KW), B = (tc + KW * lc_) / TAU;
  float clump = nx(pc * 0.042).r, mott = nx(rot(0.4) * pc * 0.12).g, fine = nx(rot(2.0) * pc * 0.31).r, grit = nx(rot(1.7) * p * 0.9).g;

  float fade = smoothstep(13.6, 7.5, r), core = smoothstep(0.7, 2.4, r), width = 0.40 + 0.058 * r;
  float along = nx(vec2(A, B)).r, along2 = nx(vec2(A * 3.0 + 0.3, B)).g;

  // Old stars: a smooth warm disk that swells a little in the arms.
  float old = (exp(-r / 1.9) * 1.35 + exp(-r / 4.6) * 0.055) * smoothstep(14.0, 5.0, r);
  old *= 0.80 + 0.45 * bell(D / (width * 1.5)) * core + 0.35 * (mott - 0.5);

  // Young stars: clouds strung along the outer side of each arm, breaking up outwards, with spurs trailing off.
  float body = bell((D - 0.12) / (width * (0.60 + 0.65 * along)));
  float spur = smoothstep(0.50, 0.95, nx(vec2(A * 4.0 + B * 3.0, B * 2.0 + 0.2)).b) * bell((D - 1.0) / (width * 1.9));
  float cloud = exp(5.4 * (0.46 * clump + 0.30 * mott + 0.24 * fine - 0.53));
  float young = (body * (0.22 + 0.95 * cloud) + spur * 0.55 * cloud) * core * fade * (0.45 + 0.95 * along2) * exp(-r / 12.0);
  young += 0.07 * exp(4.0 * (mott - 0.55)) * bell(D / (width * 2.6)) * core * fade;

  // Dust: strands in a band on the inner side of each arm, feathers reaching out across it, a web over the inner disk.
  float lc = -(0.16 + 0.052 * r) + 0.30 * (nx(vec2(A * 2.0, B + 0.4)).r - 0.5), lw = 0.16 + 0.020 * r, dl = (D - lc) / lw;
  float strand = pow(nx(vec2(A * 3.0 + 0.1, B * 3.0)).b, 2.2) * 0.9 + pow(nx(vec2(A * 7.0, B * 9.0 + 0.3)).b, 3.0) * 0.7;
  float lane = bell(dl * (dl > 0.0 ? 0.62 : 1.0)) * (0.25 + 1.25 * strand);
  float feather = pow(nx(vec2(A * 9.0 + B * 6.0, B * 5.0 - 0.1)).b, 3.4) * smoothstep(-0.3, 0.2, D - lc) * bell((D - lc) / (width * 1.9));
  float feather2 = pow(nx(vec2(A * 17.0 + B * 13.0 + 0.4, B * 8.0)).b, 4.0) * smoothstep(-0.3, 0.2, D - lc) * bell((D - lc) / (width * 1.4));
  float web = pow(nx(vec2(A * 5.0, B * 7.0 + 0.6)).b, 4.5) * 0.7 + pow(nx(vec2(A * 11.0 + 0.2, B * 16.0)).b, 5.0) * 0.6;
  web *= smoothstep(0.35, 1.6, r) * smoothstep(10.5, 2.0, r);
  float dust = (lane * 1.25 + feather * 1.15 + feather2 * 0.8 + web * 0.75) * (0.45 + 0.75 * fine + 0.45 * grit) * smoothstep(0.35, 1.3, r) * smoothstep(12.6, 6.0, r);

  // Glowing hydrogen: ragged knots on the crest, spread like real ones: many small, few big.
  float hii = 0.0; const float CELL = 0.52; vec2 g0 = floor(p / CELL);
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = g0 + vec2(float(i), float(j)); float h = h1(g + 3.1), k = h1(g + 8.7);
    if (h < 0.45) continue;
    vec2 c = (g + 0.5 + (vec2(h1(g + 1.3), h1(g + 5.9)) - 0.5) * 0.8) * CELL;
    float cr = length(c), wd = 0.40 + 0.058 * cr, on = bell((across(c, bendy) - 0.02) / (wd * 0.42));
    float size = 0.028 + 0.120 * pow(k, 4.0), d = length(p + cu * 0.10 - c) / size;
    hii += on * (0.45 + 1.7 * pow(k, 3.0)) * (exp(-d * d) + 0.10 * exp(-d * 0.8)) * smoothstep(12.8, 6.0, cr);
  }
  hii *= core * (0.35 + 1.2 * fine);

  // One nursery per family of the atlas: a cluster and its glow, where that family's stars sit.
  float nest = 0.0;
  for (int i = 0; i < 42; i++) { vec4 k = KN[i]; vec2 dd = p + cu * 0.45 - k.xy; float e = dot(dd, dd) / (k.z * k.z); if (e < 9.0) nest += exp(-e * 0.9) * (0.5 + 0.05 * mod(k.w, 10.0)); }
  young += nest * 0.45 * (0.25 + 1.0 * cloud) * fade;
  hii += nest * 0.20 * smoothstep(0.42, 0.85, mott * 0.6 + fine * 0.4) * fade;

  O = sqrt(clamp(vec4(old, young, hii, dust) * vec4(0.8, 0.45, 0.5, 0.5), 0.0, 1.0));
}
