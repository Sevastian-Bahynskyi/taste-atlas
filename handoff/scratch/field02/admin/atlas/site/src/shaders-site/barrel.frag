// The elements barrel: a strip of cards wrapped on a cylinder seen from inside its front.
// While it rests, the front face flattens (FLAT) so the card in the middle is 1:1 with the DOM card laid over it;
// the sides bow away, shrink and dim a little. Speed splits the colour channels slightly, like the atlas's barrel
// marquee. Nothing here depends on time, so a still barrel is a still image (no per-frame grain shimmer).
uniform float POS;      // strip position under the centre, in CSS px (card k is centred at k * PITCH)
uniform float VEL;      // strip speed, CSS px per second
uniform float PITCH;    // card width + gap, CSS px
uniform vec2 CARD;      // card size, CSS px
uniform float NC;       // number of cards
uniform float COLS;     // cards per texture row
uniform vec2 TEXSZ;     // texture size, px
uniform vec2 TCELL;     // one card's cell in the texture (card + padding), px
uniform float TPAD;     // padding around a card inside its cell, px
uniform float TSC;      // texture px per CSS px
uniform vec2 CSSZ;      // the tile's size in CSS px
uniform vec2 CEN;       // the front card's centre in the tile, CSS px from the top-left (whole-pixel aligned with the DOM card)
uniform float HOV;      // card under the pointer (-1 none)
uniform float CURVE;    // half the arc, radians
uniform float FLAT;     // 0 a full cylinder, 1 the front card's width is flat
uniform vec3 BG;        // the page colour the turned-away faces fade into (a light skin fades to light)

float rbox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }

// aa: the width of one screen pixel in card px, so the rounded edge stays one pixel soft however much the
// cylinder squeezes the card (a fixed width aliased on the compressed sides and blurred the front).
vec4 cardAt(float xs, float ly, vec2 aa, float front) {
  float rel = xs + PITCH * 0.5;
  float idx = floor(rel / PITCH);
  float lx = rel - idx * PITCH - (PITCH - CARD.x) * 0.5;
  float d = rbox(vec2(lx, ly) - CARD * 0.5, CARD * 0.5, 22.0);
  float w = max(0.5, 0.75 * length(aa));
  float inside = 1.0 - smoothstep(-w, w, d);
  if (inside <= 0.0) return vec4(0.0);
  float k = mod(idx, NC);
  float col = mod(k, COLS), row = floor(k / COLS);
  vec2 uv = (vec2(col, row) * TCELL + TPAD + clamp(vec2(lx, ly), vec2(-2.0), CARD + 2.0) * TSC) / TEXSZ;
  vec3 c = texture(TX, uv).rgb;
  c += (k == HOV ? 0.04 : 0.0) * (1.0 - front);
  return vec4(c, inside);
}

void main() {
  vec2 S = CSSZ;
  vec2 p = gl_FragCoord.xy / R * CSSZ;
  float dx = p.x - CEN.x;
  // flat front (|dx| < F), then the cylinder over what is left of the half width
  float F = FLAT * (CARD.x * 0.5 + 2.0);
  float sc = sin(CURVE);
  float rad = (S.x * 0.5 - F) / sc;
  float a = max(abs(dx) - F, 0.0);
  float th = asin(clamp(a / rad, 0.0, 0.999));
  float cs = cos(th);
  float xs = POS + sign(dx) * (min(abs(dx), F) + th * rad);
  // 1 on the flat front while it rests: no shading or hover there, so the DOM card lands on it exactly
  float front = FLAT * step(abs(dx), F);
  // cards shrink toward the sides as the cylinder turns away
  float sy = mix(1.0, cs, 0.62);
  float ly = ((S.y - p.y) - CEN.y) / sy + CARD.y * 0.5;
  // card px per screen px, both axes (the strip stretches by 1/cos on the curve)
  vec2 aa = vec2((a > 0.0 ? 1.0 / max(cs, 0.05) : 1.0), 1.0 / sy) * (CSSZ.x / R.x);
  float split = clamp(VEL / 2600.0, -1.0, 1.0) * 5.0;
  vec4 g = cardAt(xs, ly, aa, front);
  vec4 r = cardAt(xs - split, ly, aa, front);
  vec4 b = cardAt(xs + split, ly, aa, front);
  vec3 col = vec3(r.r, g.g, b.b);
  float al = max(g.a, max(r.a, b.a));
  // light falls off as the face turns away, gently: the cards' colour has to read on the sides and in motion
  col = mix(BG, col, mix(0.42, 1.0, pow(cs, 1.6)));
  col += pow(cs, 24.0) * 0.018 * (1.0 - front);
  O = vec4(col, al);
}
