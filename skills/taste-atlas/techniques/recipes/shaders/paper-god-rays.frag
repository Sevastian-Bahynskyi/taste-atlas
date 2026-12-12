// paper-god-rays.frag · God rays: warm rays from below with bloom. Prepend _common.glsl.
// Source: https://github.com/paper-design/shaders/blob/0b37965274993bdc37217cdb70bbbed6360a3b40/packages/shaders/src/shaders/god-rays.ts (@paper-design/shaders 0.0.84)
// Original authors: Paper (paper.design) and the Paper Shaders contributors · Licence: Apache-2.0. Powered by Paper Shaders:
// https://shaders.paper.design. LICENSE and NOTICE: ../LICENSES/paper-shaders-LICENSE.txt, ../LICENSES/paper-shaders-NOTICE.txt.
// Changes (Apache-2.0 §4b): uniforms became constants from the preset below; the vertex-shader sizing now runs in this fragment
// (scale, rotation, offset, fit as constants); u_time is T x speed; the noise texture is replaced by a procedural hash, so the grain differs;
// the premultiplied output is composited over PAPER_BG and dithered; identifiers the atlas header owns gained a trailing _.
// Palette: warm gold rays on a tinted near-black instead of Paper's purple/cyan default (atlas taste: no purple-blue glow).
// ---- adapter (atlas): Paper's sizing, time and noise ----
const float PAPER_SPEED = 0.75; const float PAPER_FRAME = 0.0; const float PAPER_DPR = 1.0;
const float PAPER_SCALE = 1.0; const float PAPER_ROTATION = 0.0; const vec2 PAPER_OFFSET = vec2(0.0, -0.55);
const vec2 PAPER_ORIGIN = vec2(0.5, 0.5); const float PAPER_FIT = 1.0; // 0 none, 1 contain, 2 cover
const vec3 PAPER_BG = vec3(0.07, 0.07, 0.08); // what shows through transparent pixels
float paperTime() { return PAPER_FRAME + T * PAPER_SPEED; }
// Stand-in for Paper's 128 px noise PNG: a hashed 128 x 128 grid, bilinear, clamped at the edges like the original texture.
vec4 paperNoiseAt(vec2 c) { c = clamp(c, 0.0, 127.0); return vec4(h1(c), h1(c + 37.1), h1(c + 71.7), h1(c + 113.3)); }
vec4 paperNoise(vec2 uv) { vec2 p = uv * 128.0 - 0.5; vec2 i = floor(p), f = fract(p);
  return mix(mix(paperNoiseAt(i), paperNoiseAt(i + vec2(1, 0)), f.x), mix(paperNoiseAt(i + vec2(0, 1)), paperNoiseAt(i + vec2(1, 1)), f.x), f.y); }
vec4 paperNoiseLod(vec2 uv, float lod) { return paperNoise(uv); }
vec2 v_objectUV, v_objectBoxSize, v_responsiveUV, v_responsiveBoxGivenSize, v_patternUV, v_patternBoxSize, v_imageUV;
vec3 paperBox(float ratio, vec2 given) {
  vec2 box = vec2(0.0); box.x = ratio * min(given.x / ratio, given.y); float nofit = box.x;
  if (PAPER_FIT == 1.0) box.x = ratio * min(R.x / ratio, R.y); else if (PAPER_FIT == 2.0) box.x = ratio * max(R.x / ratio, R.y);
  box.y = box.x / ratio; return vec3(box, nofit);
}
void paperSizing() { // Paper's vertex shader, per pixel, with worldWidth = worldHeight = 0
  vec2 uv = gl_FragCoord.xy / R - 0.5, origin = vec2(0.5 - PAPER_ORIGIN.x, PAPER_ORIGIN.y - 0.5), given = R;
  float r = PAPER_ROTATION * 3.14159265358979 / 180.0; mat2 rot = mat2(cos(r), sin(r), -sin(r), cos(r)); vec2 off = vec2(-PAPER_OFFSET.x, PAPER_OFFSET.y);
  v_objectBoxSize = paperBox(1.0, given).xy; vec2 ows = R / v_objectBoxSize;
  v_objectUV = rot * ((uv * ows + origin * (ows - 1.0) + off) / PAPER_SCALE);
  v_responsiveBoxGivenSize = given; float rr = given.x / given.y; vec2 rbs = R / paperBox(rr, given).xy;
  v_responsiveUV = (uv * rbs + origin * (rbs - 1.0) + off) / PAPER_SCALE; v_responsiveUV.x *= rr; v_responsiveUV = rot * v_responsiveUV; v_responsiveUV.x /= rr;
  vec3 pb = paperBox(given.x / given.y, given); v_patternBoxSize = pb.xy; vec2 pbs = R / v_patternBoxSize;
  v_patternUV = (uv + off / pbs + origin - origin / pbs) * R / PAPER_DPR; if (PAPER_FIT > 0.0) v_patternUV *= pb.z / v_patternBoxSize.x;
  v_patternUV = rot * (v_patternUV / PAPER_SCALE) + origin / pbs - origin; v_patternUV *= 0.01;
  
}
// ---- original, Paper Shaders (uniforms as constants) ----
const vec4 u_colorBack = vec4(0.070588, 0.05098, 0.039216, 1.0);
const vec4 u_colorBloom = vec4(1.0, 0.541176, 0.239216, 1.0);
const vec4 u_colors[5] = vec4[5](vec4(1.0, 0.603922, 0.290196, 0.431373), vec4(1.0, 0.415686, 0.164706, 0.941176), vec4(1.0, 0.956863, 0.878431, 1.0), vec4(1.0, 0.788235, 0.470588, 1.0), vec4(0.0, 0.0, 0.0, 0.0));
const float u_colorsCount = 4.0;
const float u_density = 0.3;
const float u_spotty = 0.3;
const float u_midSize = 0.2;
const float u_midIntensity = 0.4;
const float u_intensity = 0.8;
const float u_bloom = 0.4;
#define TWO_PI 6.28318530718
#define PI 3.14159265358979323846


vec2 rotate(vec2 uv, float th) {
  return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
}


  float randomR(vec2 p) {
    vec2 uv = floor(p) / 100. + .5;
    return paperNoise( fract(uv)).r;
  }

float valueNoise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  float a = randomR(i);
  float b = randomR(i + vec2(1.0, 0.0));
  float c = randomR(i + vec2(0.0, 1.0));
  float d = randomR(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  float x1 = mix(a, b, u.x);
  float x2 = mix(c, d, u.x);
  return mix(x1, x2, u.y);
}


  float hash11(float p) {
    p = fract(p * 0.3183099) + 0.1;
    p *= p + 19.19;
    return fract(p * p);
  }


float raysShape(vec2 uv, float r, float freq, float intensity) {
  float a = atan(uv.y, uv.x);
  vec2 left = vec2(a * freq, r);
  vec2 right = vec2(fract(a / TWO_PI) * TWO_PI * freq, r);
  float n_left = pow(valueNoise(left), intensity);
  float n_right = pow(valueNoise(right), intensity);
  float shape = mix(n_right, n_left, smoothstep(-.15, .15, uv.x));
  return shape;
}

void paperMain() {
  vec2 shape_uv = v_objectUV;

  float t = .2 * paperTime();

  float radius = length(shape_uv);
  float spots = 6.5 * abs(u_spotty);

  float intensity = u_intensity <= 1. ? 4. - 3. * u_intensity : 1. / u_intensity;

  float midSize = 10. * abs(u_midSize);
  float ms_lo = 0.02 * midSize;
  float ms_hi = max(midSize, 1e-6);
  float middleShape = pow(u_midIntensity, 0.3) * (1. - smoothstep(ms_lo, ms_hi, 3.0 * radius));
  middleShape = pow(middleShape, 5.0);

  vec3 accumColor = vec3(0.0);
  float accumAlpha = 0.0;

  for (int i = 0; i < 5; i++) {
    if (i >= int(u_colorsCount)) break;

    vec2 rotatedUV = rotate(shape_uv, float(i) + 1.0);

    float r1 = radius * (1.0 + 0.4 * float(i)) - 3.0 * t;
    float r2 = 0.5 * radius * (1.0 + spots) - 2.0 * t;
    float density = 6. * u_density + step(.5, u_density) * pow(4.5 * (u_density - .5), 4.);
    float f = mix(1.0, 3.0 + 0.5 * float(i), hash11(float(i) * 15.)) * density;

    float ray = raysShape(rotatedUV, r1, 5.0 * f, intensity);
    ray *= raysShape(rotatedUV, r2, 4.0 * f, intensity);
    ray += (1. + 4. * ray) * middleShape;
    ray = clamp(ray, 0.0, 1.0);

    float srcAlpha = u_colors[i].a * ray;
    vec3 srcColor = u_colors[i].rgb * srcAlpha;

    vec3 alphaBlendColor = accumColor + (1.0 - accumAlpha) * srcColor;
    float alphaBlendAlpha = accumAlpha + (1.0 - accumAlpha) * srcAlpha;

    vec3 addBlendColor = accumColor + srcColor;
    float addBlendAlpha = accumAlpha + srcAlpha;

    accumColor = mix(alphaBlendColor, addBlendColor, u_bloom);
    accumAlpha = mix(alphaBlendAlpha, addBlendAlpha, u_bloom);
  }

  float overlayAlpha = u_colorBloom.a;
  vec3 overlayColor = u_colorBloom.rgb * overlayAlpha;

  vec3 colorWithOverlay = accumColor + accumAlpha * overlayColor;
  accumColor = mix(accumColor, colorWithOverlay, u_bloom);

  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;

  vec3 color = accumColor + (1. - accumAlpha) * bgColor;
  float opacity = accumAlpha + (1. - accumAlpha) * u_colorBack.a;
  color = clamp(color, 0., 1.);
  opacity = clamp(opacity, 0., 1.);

  
  color += 1. / 256. * (fract(sin(dot(.014 * gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453123) - .5);


  O = vec4(color, opacity);
}
// ---- adapter (atlas) ----
void main() {
  paperSizing(); paperMain();
  O = vec4(O.rgb + PAPER_BG * (1.0 - O.a), 1.0);
  O.rgb += (h1(gl_FragCoord.xy + fract(T) * 61.0) - 0.5) / 255.0;
}
