#version 300 es
// Every star is one point. Placed here, bent by the hole here, and dimmed here by the dust and gas in front of it, so
// the fragment stage only draws a small disc of light.
precision highp float;
in vec4 a;                 // sky star: its direction; other stars: place in the galaxy's own frame. a.w = kind
in vec4 c;                 // brightness, temperature (1000 K), a random number, spikes (0..1)
uniform vec3 CP; uniform vec3 CF; uniform vec3 CR; uniform vec3 CU; uniform float Z; uniform vec2 SIZE; uniform float ROT; uniform float T;
uniform vec3 BH; uniform float RS; uniform float LENS; uniform vec4 LN[32]; uniform float IMAGE;   // LN: seen angle by true angle
uniform sampler2D SCENE; uniform sampler2D MAP; uniform float GAL; uniform float GAIN; uniform float SPIKES;
uniform vec3 QP; uniform vec3 QF; uniform vec3 QR; uniform vec3 QU; uniform float QZ; uniform float STREAK;    // the camera a moment ago
uniform vec4 HERO;                                                   // the star in focus (own frame), and how much
uniform float WA; uniform vec3 WC; uniform vec3 WX; uniform vec3 WY; uniform sampler2D WORD;
out vec4 streak;                                                // how it moved across the frame: direction, half length px
out vec3 light; out vec3 shape;                                 // shape: point size px, core radius px, spikes
const float PI = 3.1415927, EXT = 15.0;

vec3 blackbody(float t) {
  if (t < 6.55) return vec3(1.0, clamp((-0.0182 * t + 0.3039) * t - 0.2661, 0.0, 1.0), clamp(((-0.0077 * t + 0.1108) * t - 0.2695) * t + 0.1736, 0.0, 1.0));
  float q = 6.55 / t; return vec3((0.6687 * q - 0.0282) * q + 0.3448, (0.3365 * q + 0.1574) * q + 0.4485, 1.0);
}
float seen(float th) { float x = clamp(th / PI, 0.0, 1.0) * 127.0, i = min(floor(x), 126.0); int k = int(i); return mix(LN[k >> 2][k & 3], LN[(k + 1) >> 2][(k + 1) & 3], x - i); }

void main() {
  gl_Position = vec4(2.0, 2.0, 0.0, 1.0); gl_PointSize = 1.0; light = vec3(0.0); shape = vec3(1.0); streak = vec4(0.0);
  float kind = a.w, flux = c.x, dist = 1e4; vec3 d = a.xyz, w = vec3(0.0);
  if (kind > 0.5) {
    if (GAL <= 0.0) return;
    float cr = cos(ROT), sr = sin(ROT); w = vec3(a.x * cr - a.z * sr, a.y, a.x * sr + a.z * cr);
    vec3 v = w - (LENS > 0.0 ? BH : CP); dist = length(v); d = v / dist;
    flux *= 1.0 / (dist * dist + 0.4);
    // Dust hides stars below the middle plane; in it, half.
    float dust = textureLod(MAP, a.xz / EXT * 0.5 + 0.5, 1.0).a; dust = dust * dust * 2.0;
    flux *= exp(-dust * smoothstep(0.05, -0.05, a.y * sign(CP.y)) * 1.6 / max(abs(d.y), 0.15));
  }
  if (LENS > 0.0) {
    vec3 n = normalize(CP - BH); float ct = dot(d, n), th = acos(clamp(ct, -1.0, 1.0)); vec3 t = normalize(d - n * ct + 1e-6);
    float s = seen(th), s2 = seen(min(th + 0.02, PI)), s1 = seen(max(th - 0.02, 0.0));
    flux *= clamp(abs((s2 - s1) / 0.04 * sin(s) / max(sin(th), 0.02)), 0.0, 5.0);
    d = cos(s) * n + (IMAGE > 0.5 ? -1.0 : 1.0) * sin(s) * t;
  } else if (IMAGE > 0.5) return;
  float z = dot(d, CF);
  if (z < 0.05) return;
  vec2 p = vec2(dot(d, CR), dot(d, CU)) / (z * Z) * 2.0 * vec2(SIZE.y / SIZE.x, 1.0);
  if (abs(p.x) > 1.08 || abs(p.y) > 1.08) return;
  if (kind < 0.5 || LENS > 0.0) flux *= textureLod(SCENE, p * 0.5 + 0.5, 0.0).a;
  else if (WA > 0.0) {                                          // the masthead hides galaxy stars that lie behind it
    vec3 n = cross(WX, WY); float s = dot(WC - CP, n) / dot(d, n);
    if (s > 0.0 && s < dist) { vec3 q = CP + d * s - WC; vec2 uv = vec2(dot(q, WX) / dot(WX, WX), dot(q, WY) / dot(WY, WY)) * 0.5 + 0.5; if (uv == clamp(uv, 0.0, 1.0)) flux *= 1.0 - WA * textureLod(WORD, vec2(uv.x, 1.0 - uv.y), 0.0).a; }
  }
  bool hero = kind > 1.5 && HERO.w > 0.0 && dot(a.xyz - HERO.xyz, a.xyz - HERO.xyz) < 1e-6;
  if (hero) flux *= 1.0 + 1.6 * HERO.w; else flux *= 1.0 - 0.45 * HERO.w;
  flux *= GAIN * (0.86 + 0.14 * sin(T * (0.8 + 2.0 * c.z) + c.z * 40.0));
  if (flux < 0.004) return;
  // The light of a star is fixed; a sharper screen gets a smaller, brighter core. Bright ones show the lens's halo.
  float k = SIZE.y / 900.0, core = 0.80 * max(k, 0.75);
  float spikes = c.w * (LENS > 0.0 && dist < 9e3 ? 0.0 : 1.0) * SPIKES; if (hero) spikes = max(spikes, 0.75 * HERO.w);
  float size = clamp(5.0 * k + 9.0 * k * pow(flux, 0.36) + 34.0 * k * spikes * sqrt(flux), 4.0, 120.0);
  if (STREAK > 0.0 && LENS < 0.5) {
    vec3 e = kind < 0.5 ? a.xyz : w - QP; float ez = dot(e, QF);
    if (ez > 0.05) {
      vec2 was = vec2(dot(e, QR), dot(e, QU)) / (ez * QZ) * 2.0 * vec2(SIZE.y / SIZE.x, 1.0), run = (p - was) * 0.5 * SIZE * STREAK;
      float l = min(length(run), 70.0 * k);
      if (l > 1.2) { streak = vec4(run / length(run), l * 0.5, 0.0); size = min(size + l, 160.0); flux *= 1.0 / (1.0 + l / (core * 5.0)); }
    }
  }
  gl_Position = vec4(p, 0.0, 1.0); gl_PointSize = size;
  vec3 tint = blackbody(c.y); light = tint / dot(tint, vec3(0.3, 0.55, 0.15)) * flux; shape = vec3(size, core, spikes);
}
