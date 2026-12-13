// paper-water.frag · Water: the image under a moving water surface with caustics and highlights. Prepend _common.glsl.
// Source: https://github.com/paper-design/shaders/blob/0b37965274993bdc37217cdb70bbbed6360a3b40/packages/shaders/src/shaders/water.ts (@paper-design/shaders 0.0.84)
// Original authors: Paper (paper.design) and the Paper Shaders contributors · Licence: Apache-2.0. Powered by Paper Shaders:
// https://shaders.paper.design. LICENSE and NOTICE: ../LICENSES/paper-shaders-LICENSE.txt, ../LICENSES/paper-shaders-NOTICE.txt.
// Changes (Apache-2.0 §4b): uniforms became constants from the preset below; the vertex-shader sizing now runs in this fragment
// (scale, rotation, offset, fit as constants); u_time is T x speed;
// the premultiplied output is composited over PAPER_BG and dithered; identifiers the atlas header owns gained a trailing _.
// Preset: Paper's default, applied to TX.
// ---- adapter (atlas): Paper's sizing, time and noise ----
const float PAPER_SPEED = 1.0; const float PAPER_FRAME = 0.0; const float PAPER_DPR = 1.0;
const float PAPER_SCALE = 0.8; const float PAPER_ROTATION = 0.0; const vec2 PAPER_OFFSET = vec2(0.0, 0.0);
const vec2 PAPER_ORIGIN = vec2(0.5, 0.5); const float PAPER_FIT = 1.0; // 0 none, 1 contain, 2 cover
const vec3 PAPER_BG = vec3(0.07, 0.07, 0.08); // what shows through transparent pixels
float paperTime() { return PAPER_FRAME + T * PAPER_SPEED; }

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
  float iar = 1.6; vec2 ib; if (PAPER_FIT == 1.0) ib.x = min(R.x / iar, R.y) * iar; else if (PAPER_FIT == 2.0) ib.x = max(R.x / iar, R.y) * iar; else ib.x = 10.0;
  ib.y = ib.x / iar; vec2 ibs = R / ib; v_imageUV = (uv * ibs + origin * (ibs - 1.0) + off) / PAPER_SCALE; v_imageUV.x *= iar; v_imageUV = rot * v_imageUV; v_imageUV.x /= iar;
  v_imageUV += 0.5; v_imageUV.y = 1.0 - v_imageUV.y;
}
// ---- original, Paper Shaders (uniforms as constants) ----
const vec4 u_colorBack = vec4(0.564706, 0.564706, 0.564706, 1.0);
const vec4 u_colorHighlight = vec4(1.0, 1.0, 1.0, 1.0);
const float u_imageAspectRatio = 1.6; // the demo image (1024 x 640)
const float u_size = 1.0;
const float u_highlights = 0.07;
const float u_layering = 0.5;
const float u_edges = 0.8;
const float u_caustic = 0.1;
const float u_waves = 0.3;
#define TWO_PI 6.28318530718
#define PI 3.14159265358979323846


vec2 rotate(vec2 uv, float th) {
  return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
}


vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
    -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1;
  i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0))
    + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy),
      dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}


float getUvFrame(vec2 uv) {
  float aax = 2. * fwidth(uv.x);
  float aay = 2. * fwidth(uv.y);

  float left   = smoothstep(0., aax, uv.x);
  float right = 1.0 - smoothstep(1. - aax, 1., uv.x);
  float bottom = smoothstep(0., aay, uv.y);
  float top = 1.0 - smoothstep(1. - aay, 1., uv.y);

  return left * right * bottom * top;
}

mat2 rotate2D(float r) {
  return mat2(cos(r), sin(r), -sin(r), cos(r));
}

float getCausticNoise(vec2 uv, float t, float scale) {
  vec2 n = vec2(.1);
  vec2 N = vec2(.1);
  mat2 m = rotate2D(.5);
  for (int j = 0; j < 6; j++) {
    uv *= m;
    n *= m;
    vec2 q = uv * scale + float(j) + n + (.5 + .5 * float(j)) * (mod(float(j), 2.) - 1.) * t;
    n += sin(q);
    N += cos(q) / scale;
    scale *= 1.1;
  }
  return (N.x + N.y + 1.);
}

void paperMain() {
  vec2 imageUV = v_imageUV;
  vec2 patternUV = v_imageUV - .5;
  patternUV = (patternUV * vec2(u_imageAspectRatio, 1.));
  patternUV /= (.01 + .09 * u_size);

  float t = paperTime();

  float wavesNoise = snoise((.3 + .1 * sin(t)) * .1 * patternUV + vec2(0., .4 * t));

  float causticNoise = getCausticNoise(patternUV + u_waves * vec2(1., -1.) * wavesNoise, 2. * t, 1.5);

  if (u_layering > 0.) {
    causticNoise += u_layering * getCausticNoise(patternUV + 2. * u_waves * vec2(1., -1.) * wavesNoise, 1.5 * t, 2.);
  }
  causticNoise = causticNoise * causticNoise;

  float edgesDistortion = smoothstep(0., .1, imageUV.x);
  edgesDistortion *= smoothstep(0., .1, imageUV.y);
  edgesDistortion *= (smoothstep(1., 1.1, imageUV.x) + (1.0 - smoothstep(.8, .95, imageUV.x)));
  edgesDistortion *= (1.0 - smoothstep(.9, 1., imageUV.y));
  edgesDistortion = mix(edgesDistortion, 1., u_edges);

  float causticNoiseDistortion = .02 * causticNoise * edgesDistortion;

  float wavesDistortion = .1 * u_waves * wavesNoise;

  imageUV += vec2(wavesDistortion, -wavesDistortion);
  imageUV += (u_caustic * causticNoiseDistortion);

  float frame = getUvFrame(imageUV);

  vec4 image = texture(TX, imageUV);
  vec4 backColor = u_colorBack;
  backColor.rgb *= backColor.a;

  vec3 color = backColor.rgb * (1. - image.a * frame) + image.rgb * frame;
  float opacity = backColor.a + image.a * frame;

  float hightlight = .025 * u_highlights * causticNoise;
  hightlight *= u_colorHighlight.a;
  color = mix(color, u_colorHighlight.rgb, .05 * u_highlights * causticNoise * u_colorHighlight.a);
  opacity += hightlight;

  color += hightlight * (.5 + .5 * wavesNoise);
  opacity += hightlight * (.5 + .5 * wavesNoise);

  opacity = clamp(opacity, 0., 1.);

  O = vec4(color, opacity);
}
// ---- adapter (atlas) ----
void main() {
  paperSizing(); paperMain();
  O = vec4(O.rgb + PAPER_BG * (1.0 - O.a), 1.0);
  O.rgb += (h1(gl_FragCoord.xy + fract(T) * 61.0) - 0.5) / 255.0;
}
