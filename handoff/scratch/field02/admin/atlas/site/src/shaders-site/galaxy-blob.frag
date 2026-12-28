// Section 01, the average: a living blob over the grey page, and inside it a galaxy.
// The blob is a smooth union of four balls (a head that springs after the pointer and three drops that trail it),
// stretched along its velocity and wobbled at the edge, so it is never a plain circle. Outside it the tile is
// transparent; the page copies these pixels onto a canvas above the grey page (see average.js).
// Everything is in the exhibit's CSS px with a top-left origin, like the DOM.
uniform vec2 CSSZ;            // exhibit size, CSS px
uniform vec4 B0;              // head: xy centre, z radius
uniform vec4 B1; uniform vec4 B2; uniform vec4 B3; // trailing drops: xy centre, z radius
uniform vec3 STR;             // head stretch: xy unit direction of travel, z amount (0 round)
uniform float WOB;            // edge wobble, CSS px
uniform float OPEN;           // 0 the pointer blob .. 1 all of the exhibit
uniform float FULL;           // 1 when the blob covers everything on screen (skip the shape)
uniform vec2 GC;              // galaxy centre, CSS px
uniform float GS;             // galaxy disc radius, CSS px
uniform vec2 ZC;              // where the camera dives towards
uniform float ZOOM;           // dive, 1 none
uniform vec2 PAR;             // parallax of the star layers, CSS px
// The fall into the universe (a long hold; the same shader on a fixed, viewport-sized tile, see average.js):
uniform vec4 FR;              // the exhibit's box in this tile's CSS px (x0 y0 x1 y1); the sky is cut to it ...
uniform float SPILL;          // ... grown by this much, with liquid rounded corners, as the galaxy spills out of it
uniform float GF;             // the galaxy, nebula and point stars (1 all .. 0 passed through, only the warp left)
uniform vec2 WC;              // the warp's vanishing point, CSS px
uniform vec2 WARP;            // x: warp streak strength 0..1, y: phase (integrated speed)

// ---------- hashing and noise (integer hash: no sin(), no banding at large coordinates)
uvec2 pcg2(uvec2 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * 1664525u; v.y += v.x * 1664525u;
  v ^= v >> 16u;
  v.x += v.y * 1664525u; v.y += v.x * 1664525u;
  v ^= v >> 16u;
  return v;
}
vec2 h22(vec2 c) { return vec2(pcg2(uvec2(ivec2(c) + 40000))) * (1.0 / 4294967296.0); }
float h12(vec2 c) { return float(pcg2(uvec2(ivec2(c) + 40000)).x) * (1.0 / 4294967296.0); }
float vno(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h12(i), h12(i + vec2(1, 0)), f.x), mix(h12(i + vec2(0, 1)), h12(i + vec2(1, 1)), f.x), f.y);
}
const mat2 OCT = mat2(1.6, 1.2, -1.2, 1.6);
float fbm4(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * vno(p); p = OCT * p + 3.1; a *= 0.5; } return v; }
float fbm3(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 3; i++) { v += a * vno(p); p = OCT * p + 3.1; a *= 0.5; } return v * 1.143; }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }

// ---------- the blob
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
float blob(vec2 p) {
  vec2 dh = p - B0.xy;
  float s = 1.0 + STR.z;
  float al = dot(dh, STR.xy), pe = dot(dh, vec2(-STR.y, STR.x));
  // the head: an ellipse along the travel, a little thinner across (liquid keeps its volume)
  float d = (length(vec2(al / s, pe * sqrt(s))) - B0.z) / sqrt(s);
  d = smin(d, length(p - B1.xy) - B1.z, B1.z * 1.1 + 1.0);
  d = smin(d, length(p - B2.xy) - B2.z, B2.z * 1.2 + 1.0);
  d = smin(d, length(p - B3.xy) - B3.z, B3.z * 1.3 + 1.0);
  // the edge breathes on its own: slow noise around the rim plus a travelling three-lobe wave
  float l = max(length(dh), 1e-3);
  vec2 u = dh / l;
  float w = (vno(u * 1.9 + vec2(T * 0.31, -T * 0.23)) - 0.5) * 1.5
          + 0.30 * sin(3.0 * atan(u.y, u.x) + T * 1.05)
          + 0.18 * sin(5.0 * atan(u.y, u.x) - T * 1.6 + 1.3);
  return d - WOB * w;
}

// ---------- the galaxy (q: disc plane, 1 = the disc's visible radius)
// Sprites in the disc plane: one point per cell, kept with probability `keep` (the arm strength here), drawn as a
// soft dot. Projected with the disc, so they foreshorten like the rest of it.
float knot(vec2 q, float cell, float keep, float size, float salt) {
  vec2 c = floor(q / cell);
  vec2 h = h22(c + salt);
  if (h.x > keep) return 0.0;
  vec2 g = h22(c + salt + 91.0);
  // centres stay 0.3 cells from the cell's edge and the dot is at most 0.1 cells wide, so no dot is ever cut square
  vec2 d = (q - (c + 0.3 + 0.4 * g) * cell) / cell;
  float m = 0.35 + 0.65 * g.y * g.y;
  float s = size * sqrt(m);
  return exp(-dot(d, d) / (2.0 * s * s)) * m;
}
vec3 galaxy(vec2 q) {
  float r = length(q);
  if (r > 1.9) return vec3(0.0);
  float a = atan(q.y, q.x);
  float lr = log(max(r, 0.003));
  float n1 = fbm3(q * 2.2 + 11.0) - 0.5;
  // two trailing arms on a logarithmic spiral (pitch ~19 degrees), a little irregular
  float ph = a - lr * 2.9 + n1 * 0.8;
  float dph = mod(ph, 3.14159) - 1.5708;                    // angle to the nearest arm's centre line
  float wa = mix(0.40, 0.27, smoothstep(0.15, 1.0, r));
  float arm = exp(-dph * dph / (wa * wa));
  float wide = exp(-dph * dph / (wa * wa * 5.0));            // the arm's diffuse skirt
  float ridge = exp(-dph * dph / 0.012);
  // feathery spurs between the arms, wound looser
  float ph2 = a - lr * 1.9 + n1 * 2.4 + 0.9;
  float d2 = mod(ph2 * 2.0, 3.14159) - 1.5708;
  float spur = exp(-d2 * d2 / 0.05) * smoothstep(0.32, 0.8, r) * (1.0 - arm) * 0.5;
  float env = smoothstep(0.08, 0.28, r) * exp(-r / 0.5);
  // clumps along the arms (in arm coordinates, so they string out like beads)
  float beads = 0.4 * fbm3(vec2(lr * 9.0 + a * 0.25, dph * 3.5) * 2.0 + 5.0) + 0.6 * fbm3(q * 16.0 + n1 * 2.0 - 7.0);
  float clump = smoothstep(0.4, 0.72, beads);
  float A = (arm * (0.25 + 1.5 * clump) + spur * (0.4 + clump)) * env;
  // dust: a thin dark lane on the inner edge of each arm, broken into filaments, plus a mottled veil inside
  float dd = dph - wa * 0.95;
  float lane = exp(-dd * dd / (wa * wa * 0.16)) * smoothstep(0.05, 0.2, r) * exp(-r / 1.0);
  float fil = fbm3(vec2(lr * 14.0, dph * 6.0) + n1 * 2.0);
  float dust = clamp(lane * (0.2 + 1.5 * fil) + 0.25 * smoothstep(0.55, 0.8, fil) * exp(-r / 0.35) * smoothstep(0.04, 0.12, r), 0.0, 0.95);

  vec3 col = mix(vec3(1.0, 0.80, 0.55), vec3(1.0, 0.66, 0.62), smoothstep(0.1, 0.4, r)) * exp(-r / 0.28) * 0.75; // old disc light, warm
  col += vec3(0.42, 0.60, 1.0) * wide * env * 0.5;                            // the arms' diffuse light
  vec3 young = mix(vec3(0.28, 0.56, 1.0), vec3(0.50, 0.44, 1.0), smoothstep(0.5, 1.2, r));
  col += young * A * 1.7;                                                     // young arms
  col += vec3(1.0, 0.28, 0.62) * arm * env * smoothstep(0.55, 0.85, beads) * 0.35; // pink glow where stars are being born
  col += vec3(0.82, 0.92, 1.0) * ridge * env * clump * 1.6;                   // bright ridge
  // star clusters (blue-white) and H II regions (hot pink), riding the arms
  float keep = clamp(arm * env * 3.2 + spur * env * 1.5, 0.0, 1.0);
  col += vec3(0.80, 0.90, 1.0) * knot(q, 0.03, keep * 0.85, 0.075, 3.0) * 3.0;
  col += vec3(1.0, 0.86, 0.66) * knot(q * 1.07 + 0.3, 0.045, keep * 0.35, 0.06, 17.0) * 2.0;
  float pink = knot(q, 0.06, keep * keep, 0.085, 41.0) * smoothstep(0.1, 0.24, r);
  float giant = knot(q + 0.17, 0.16, keep * keep * 0.7, 0.07, 63.0) * smoothstep(0.15, 0.3, r);
  pink += giant * 1.3;
  col += vec3(1.0, 0.20, 0.55) * pink * 3.2;
  col += vec3(1.0, 0.66, 0.84) * pink * pink * 1.8;
  col *= 1.0 - dust * vec3(0.80, 0.88, 0.95);                                 // dust reddens and darkens
  // golden core, compact
  float bulge = exp(-r * r / 0.0022) * 3.0 + exp(-r / 0.04) * 1.0 + exp(-r * r / 0.025) * 0.35;
  col += vec3(1.0, 0.70, 0.34) * bulge;
  col += vec3(0.40, 0.42, 1.0) * exp(-r / 0.7) * 0.05;                        // faint halo
  return col;
}

// A small companion, edge on, far off in a corner: a sliver of light with a dust lane through it.
vec3 companion(vec2 p, vec2 c, float s) {
  vec2 d = rot(0.55) * (p - c) / s;
  float body = exp(-(d.x * d.x / 0.9 + d.y * d.y / 0.018) * 3.0);
  float core = exp(-dot(d, d) * 40.0);
  float lane = 1.0 - 0.75 * exp(-d.y * d.y / 0.0012) * exp(-d.x * d.x * 2.0);
  return (vec3(0.75, 0.80, 1.0) * body * 0.9 + vec3(1.0, 0.8, 0.5) * core * 1.6) * lane;
}

// One star per cell at most. cell: CSS px; p: CSS px; prob: chance a cell has a star.
vec3 stars(vec2 p, float cell, float prob, float size, float bright, float tw) {
  vec2 c = floor(p / cell);
  vec2 h = h22(c + 17.0);
  if (h.x > prob) return vec3(0.0);
  vec2 g = h22(c + 211.0);
  vec2 sp = (c + 0.15 + 0.7 * g) * cell;
  vec2 d = p - sp;
  float m = pow(1.0 - h.x / prob, 4.0);            // most are faint, a few are bright
  float core = exp(-dot(d, d) / (size * size * (0.5 + 2.0 * m)));
  vec3 tint = mix(vec3(1.0, 0.78, 0.55), vec3(0.72, 0.84, 1.0), smoothstep(0.25, 0.75, g.x));
  float tws = 1.0 + tw * sin(T * (1.3 + 3.0 * g.y) + g.x * 50.0);
  return tint * core * (0.18 + bright * m) * tws;
}

// A few bright foreground stars with the telescope's diffraction spikes (all at one angle, as in a real frame).
vec3 spiked(vec2 p, float cell) {
  vec2 c = floor(p / cell);
  vec2 h = h22(c + 911.0);
  if (h.x > 0.22) return vec3(0.0);
  vec2 g = h22(c + 37.0);
  vec2 d = p - (c + 0.2 + 0.6 * g) * cell;
  d = rot(0.18) * d;
  float m = 0.4 + 0.6 * (1.0 - h.x / 0.22);
  float tw = 0.85 + 0.15 * sin(T * (0.9 + g.y * 1.7) + g.x * 30.0);
  float L = 46.0 * m;
  float sp = exp(-abs(d.y) * 1.3) * exp(-abs(d.x) / L) + exp(-abs(d.x) * 1.3) * exp(-abs(d.y) / L);
  sp += 0.35 * (exp(-abs(d.x + d.y) * 0.9) * exp(-length(d) / (L * 0.35)) + exp(-abs(d.x - d.y) * 0.9) * exp(-length(d) / (L * 0.35)));
  float core = exp(-dot(d, d) / (3.5 * m)) * 2.4 + exp(-length(d) / (5.0 * m)) * 0.5;
  vec3 tint = mix(vec3(1.0, 0.86, 0.7), vec3(0.75, 0.86, 1.0), g.x);
  return tint * (core + sp * 0.75) * m * tw;
}

// Far galaxies: small tilted smudges, warm, like a deep field behind everything.
vec3 farGalaxies(vec2 p, float cell) {
  vec2 c = floor(p / cell);
  vec2 h = h22(c + 5003.0);
  if (h.x > 0.16) return vec3(0.0);
  vec2 g = h22(c + 77.0);
  vec2 d = rot(g.x * 6.283) * (p - (c + 0.2 + 0.6 * g) * cell);
  float e = 0.3 + 0.6 * h.y;
  float sz = 1.4 + 3.2 * g.y;
  float b = exp(-(d.x * d.x + d.y * d.y / (e * e)) / (sz * sz));
  vec3 tint = mix(vec3(1.0, 0.62, 0.35), vec3(1.0, 0.86, 0.62), h.y);
  return tint * b * 0.42;
}

// The fall: streaks rushing out from the vanishing point, one per spoke at most, in log radius so they speed up
// and lengthen as they near the edge (the way stars pass a camera falling forward).
vec3 warp(vec2 p, float N, float salt, float keep) {
  vec2 d = p - WC;
  float r = length(d) + 1e-3;
  float s = (atan(d.y, d.x) / 6.2832 + 0.5) * N, id = floor(s);
  float h = h12(vec2(id, salt)), g = h12(vec2(id, salt + 13.0));
  if (h > keep) return vec3(0.0);
  float lr = log(r / (0.5 * length(CSSZ)));                       // 0 about the screen's edge
  float head = -3.2 + 3.9 * fract(g + WARP.y * (0.55 + 0.9 * h));
  float len = 0.06 + 0.5 * WARP.x;
  float t = (head - lr) / len;                                     // 0 at the head .. 1 at the tail
  if (t < 0.0 || t > 1.0) return vec3(0.0);
  float px = abs(fract(s) - 0.5) * 6.2832 * r / N;                 // CSS px off the spoke's centre line
  float w = 0.55 + 0.9 * exp(lr);
  float b = exp(-px * px / (w * w)) * (1.0 - t) * smoothstep(0.0, 0.08, t) * smoothstep(-3.0, -1.2, head);
  vec3 tint = mix(vec3(1.0, 0.84, 0.66), vec3(0.72, 0.84, 1.0), g);
  return tint * b * (0.5 + 1.4 * (1.0 - h / keep)) * smoothstep(20.0, 120.0, r);
}

vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }

void main() {
  float k = R.x / CSSZ.x;                                  // device px per CSS px
  vec2 p = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y) / k;

  float d = -1e4, inside = 1.0;
  float aa = 0.8 / k;
  // the exhibit's box, spilling: square at SPILL 0 (the same edge as the exhibit tile's scissor), then rounder and liquid
  vec2 fc0 = 0.5 * (FR.xy + FR.zw), fh = 0.5 * (FR.zw - FR.xy) + SPILL;
  float frr = min(SPILL * 0.8, min(fh.x, fh.y));
  vec2 fq = abs(p - fc0) - fh + frr;
  float fd = length(max(fq, 0.0)) + min(max(fq.x, fq.y), 0.0) - frr - min(SPILL, 36.0) * (vno(p / 80.0 + T * 0.25) - 0.5);
  float frame = 1.0 - smoothstep(-aa, aa, fd);
  if (frame <= 0.0) { O = vec4(0.0); return; }
  vec2 lens = vec2(0.0);
  if (FULL < 0.5) {
    d = blob(p);
    inside = 1.0 - smoothstep(-aa, aa, d);
    if (d > 40.0) { O = vec4(0.0); return; }
    // a liquid lens at the rim: the sky bulges towards the edge
    vec2 u = normalize(p - B0.xy + 1e-3);
    lens = -u * 16.0 * (1.0 - OPEN) * exp(min(d, 0.0) / 22.0) * step(d, 0.0);
  }

  vec2 pz = ZC + (p + lens - ZC) / ZOOM;
  // the disc: tilted 48 degrees, turned, spinning slowly
  vec2 q = rot(-0.42) * ((pz - GC) / GS);
  q.y /= 0.62;
  q = rot(-T * 0.03) * q;
  vec3 col = vec3(0.008, 0.010, 0.024);
  if (GF > 0.002) {
    vec3 sky = vec3(0.0);
    // deep space is never flat: faint clouds of colour, magenta into teal, like a wide field
    vec2 hz = (pz - GC) / 520.0;
    float neb = fbm3(hz + vec2(T * 0.006, 3.0));
    float hue = fbm3(hz * 1.6 + 7.0);
    vec3 nebc = mix(mix(vec3(0.22, 0.02, 0.16), vec3(0.24, 0.08, 0.02), smoothstep(0.5, 0.75, fbm3(hz * 0.8 - 4.0))), vec3(0.0, 0.14, 0.18), smoothstep(0.35, 0.65, hue));
    sky += nebc * smoothstep(0.45, 0.9, neb) * 0.35;
    sky += galaxy(q) * 1.1;
    sky += companion(pz, GC + vec2(-0.95, -0.62) * GS, GS * 0.16) * 0.8;
    // star layers at three depths: the near ones move more with the blob and dive more (points never blow up into
    // discs on the fall: past a small zoom the warp carries the motion instead)
    float zs = min(ZOOM, 2.4);
    vec2 c0 = ZC + (p + lens - ZC) / mix(1.0, zs, 0.5) + PAR * 0.35;
    vec2 c1 = ZC + (p + lens - ZC) / mix(1.0, zs, 1.0) + PAR * 0.7;
    vec2 c2 = ZC + (p + lens - ZC) / mix(1.0, zs, 1.6) + PAR * 1.2;
    sky += farGalaxies(c0, 74.0);
    sky += stars(c0, 7.0, 0.20, 0.55, 0.9, 0.0);
    sky += stars(c1, 15.0, 0.35, 0.75, 1.6, 0.25);
    sky += stars(c1 + 3.7, 31.0, 0.45, 0.9, 2.4, 0.35);
    sky += spiked(c2, 230.0) * 1.2;
    col += sky * GF;
  }
  if (WARP.x > 0.002) col += (warp(p, 150.0, 3.0, 0.5) + 0.7 * warp(p, 320.0, 29.0, 0.35)) * WARP.x;
  col = aces(col * 1.25);
  col = mix(vec3(dot(col, vec3(0.2126, 0.7152, 0.0722))), col, 1.18);  // a touch more colour

  float alpha = inside * frame;
  if (FULL < 0.5) {
    // the rim: a thin bright line with a spectral fringe, and a little colour spilling onto the grey page
    float ang = atan(p.y - B0.y, p.x - B0.x);
    vec3 spec = 0.5 + 0.5 * cos(6.2832 * (ang * 0.159 + vec3(0.0, 0.33, 0.67)) + T * 0.6);
    float rim = exp(-pow((d + 1.6) / 1.1, 2.0));        // just inside the edge
    vec3 rimc = mix(vec3(1.0), spec, 0.55);
    col = mix(col, rimc, clamp(rim * 0.85, 0.0, 1.0));
    col += spec * exp(min(d, 0.0) / 9.0) * 0.12 * (1.0 - OPEN);                     // inner meniscus glow
    // Nothing outside the edge: the page lays the type over these pixels with source-atop, so any alpha out
    // there would carry ghost letters onto the grey page.
  }
  col += (h12(gl_FragCoord.xy + floor(T * 30.0) * 7.0) - 0.5) / 255.0;
  O = vec4(col, alpha);
}
