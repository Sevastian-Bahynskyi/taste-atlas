// The elements barrel: a strip of cards wrapped on a cylinder seen from inside its front.
// While it rests, the front face flattens (FLAT) so the card in the middle is 1:1 with the DOM card laid over it;
// the sides bow away, shrink and darken. Speed splits the colour channels and smears the strip a little, like the
// atlas's barrel marquee.
uniform float POS;      // strip position under the centre, in CSS px (card k is centred at k * PITCH)
uniform float VEL;      // strip speed, CSS px per second
uniform float PITCH;    // card width + gap, CSS px
uniform vec2 CARD;      // card size, CSS px
uniform float NC;       // number of cards
uniform float COLS;     // cards per texture row
uniform vec2 TEXSZ;     // texture size, px
uniform vec2 TCARD;     // one card in the texture, px
uniform vec2 CSSZ;      // the tile's size in CSS px
uniform float HOV;      // card under the pointer (-1 none)
uniform float CURVE;    // half the arc, radians
uniform float FLAT;     // 0 a full cylinder, 1 the front card's width is flat
uniform vec3 BG;        // the page colour the turned-away faces fade into (a light skin fades to light)

float rbox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }

vec4 cardAt(float xs, float ly, float smear, float front) {
  float rel = xs + PITCH * 0.5;
  float idx = floor(rel / PITCH);
  float lx = rel - idx * PITCH - (PITCH - CARD.x) * 0.5;
  float d = rbox(vec2(lx, ly) - CARD * 0.5, CARD * 0.5, 22.0);
  float inside = 1.0 - smoothstep(-0.6, 0.6, d * smear);
  if (inside <= 0.0) return vec4(0.0);
  float k = mod(idx, NC);
  float col = mod(k, COLS), row = floor(k / COLS);
  vec2 uv = (vec2(col, row) * TCARD + clamp(vec2(lx, ly) / CARD, 0.0, 1.0) * TCARD) / TEXSZ;
  vec3 c = texture(TX, uv).rgb;
  c += (k == HOV ? 0.05 : 0.0) * (1.0 - front);
  return vec4(c, inside);
}

void main() {
  vec2 S = CSSZ;
  vec2 p = gl_FragCoord.xy / R * CSSZ;
  float dx = p.x - S.x * 0.5;
  // flat front (|dx| < F), then the cylinder over what is left of the half width
  float F = FLAT * (CARD.x * 0.5 + 2.0);
  float sc = sin(CURVE);
  float rad = (S.x * 0.5 - F) / sc;
  float a = max(abs(dx) - F, 0.0);
  float th = asin(clamp(a / rad, 0.0, 0.999));
  float cs = cos(th);
  float xs = POS + sign(dx) * (min(abs(dx), F) + th * rad);
  // 1 on the flat front while it rests: no shading, sheen, grain or hover there, so the DOM card lands on it exactly
  float front = FLAT * step(abs(dx), F);
  // cards shrink toward the sides as the cylinder turns away
  float sy = mix(1.0, cs, 0.62);
  float ly = ((S.y - p.y) - S.y * 0.5) / sy + CARD.y * 0.5;
  float v = clamp(abs(VEL) / 2600.0, 0.0, 1.0);
  float split = VEL / 2600.0 * 9.0;
  float smear = 1.0 / (1.0 + v * 2.0);
  vec4 g = cardAt(xs, ly, smear, front);
  vec4 r = cardAt(xs - split, ly, smear, front);
  vec4 b = cardAt(xs + split, ly, smear, front);
  vec3 col = vec3(r.r, g.g, b.b);
  float al = max(g.a, max(r.a, b.a));
  // light falls off as the face turns away; a soft sheen rides the curve
  col = mix(BG, col, mix(0.16, 1.0, pow(cs, 2.2)));
  col += (pow(cs, 24.0) * 0.022 + grain(gl_FragCoord.xy) * 0.022) * (1.0 - front);
  O = vec4(col, al);
}
