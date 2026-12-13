// paper-fluted-glass.frag · Fluted glass: the image behind ribbed glass with shadows and highlights. Prepend _common.glsl.
// Source: https://github.com/paper-design/shaders/blob/0b37965274993bdc37217cdb70bbbed6360a3b40/packages/shaders/src/shaders/fluted-glass.ts (@paper-design/shaders 0.0.84)
// Original authors: Paper (paper.design) and the Paper Shaders contributors · Licence: Apache-2.0. Powered by Paper Shaders:
// https://shaders.paper.design. LICENSE and NOTICE: ../LICENSES/paper-shaders-LICENSE.txt, ../LICENSES/paper-shaders-NOTICE.txt.
// Changes (Apache-2.0 §4b): uniforms became constants from the preset below; the vertex-shader sizing now runs in this fragment
// (scale, rotation, offset, fit as constants); u_time is T x speed;
// the premultiplied output is composited over PAPER_BG and dithered; identifiers the atlas header owns gained a trailing _.
// Preset: Paper's default with size 0.88 (about 30 flutes, readable on a card), applied to TX.
// ---- adapter (atlas): Paper's sizing, time and noise ----
const float PAPER_SPEED = 0.0; const float PAPER_FRAME = 0.0; const float PAPER_DPR = 1.0;
const float PAPER_SCALE = 1.0; const float PAPER_ROTATION = 0.0; const vec2 PAPER_OFFSET = vec2(0.0, 0.0);
const vec2 PAPER_ORIGIN = vec2(0.5, 0.5); const float PAPER_FIT = 2.0; // 0 none, 1 contain, 2 cover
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
const vec4 u_colorBack = vec4(0.0, 0.0, 0.0, 0.0);
const vec4 u_colorShadow = vec4(0.0, 0.0, 0.0, 1.0);
const vec4 u_colorHighlight = vec4(1.0, 1.0, 1.0, 1.0);
const float u_imageAspectRatio = 1.6; // the demo image (1024 x 640)
const float u_size = 0.88;
const float u_shadows = 0.25;
const float u_angle = 0.0;
const float u_stretch = 0.0;
const float u_shape = 1.0;
const float u_distortion = 0.5;
const float u_highlights = 0.1;
const float u_distortionShape = 1.0;
const float u_shift = 0.0;
const float u_blur = 0.0;
const float u_edges = 0.25;
const float u_marginLeft = 0.0;
const float u_marginRight = 0.0;
const float u_marginTop = 0.0;
const float u_marginBottom = 0.0;
const float u_grainMixer = 0.0;
const float u_grainOverlay = 0.0;
#define TWO_PI 6.28318530718
#define PI 3.14159265358979323846


vec2 rotate(vec2 uv, float th) {
  return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
}


  float hash21(vec2 p) {
    p = fract(p * vec2(0.3183099, 0.3678794)) + 0.1;
    p += dot(p, p + 19.19);
    return fract(p.x * p.y);
  }


float valueNoise(vec2 st) {
  vec2 i = floor(st);
  vec2 f = fract(st);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  float x1 = mix(a, b, u.x);
  float x2 = mix(c, d, u.x);
  return mix(x1, x2, u.y);
}

float getUvFrame(vec2 uv, float softness) {
  float aax = 2. * fwidth(uv.x);
  float aay = 2. * fwidth(uv.y);
  float left   = smoothstep(0., aax + softness, uv.x);
  float right  = 1. - smoothstep(1. - softness - aax, 1., uv.x);
  float bottom = smoothstep(0., aay + softness, uv.y);
  float top    = 1. - smoothstep(1. - softness - aay, 1., uv.y);
  return left * right * bottom * top;
}

const int MAX_RADIUS = 50;
vec4 getBlur(sampler2D tex, vec2 uv, vec2 texelSize, vec2 dir, float sigma) {
  if (sigma <= .5) return texture(tex, uv);
  int radius = int(min(float(MAX_RADIUS), ceil(3.0 * sigma)));

  float twoSigma2 = 2.0 * sigma * sigma;
  float gaussianNorm = 1.0 / sqrt(TWO_PI * sigma * sigma);

  vec4 sum = texture(tex, uv) * gaussianNorm;
  float weightSum = gaussianNorm;

  for (int i = 1; i <= MAX_RADIUS; i++) {
    if (i > radius) break;

    float x = float(i);
    float w = exp(-(x * x) / twoSigma2) * gaussianNorm;

    vec2 offset = dir * texelSize * x;
    vec4 s1 = texture(tex, uv + offset);
    vec4 s2 = texture(tex, uv - offset);

    sum += (s1 + s2) * w;
    weightSum += 2.0 * w;
  }

  return sum / weightSum;
}

vec2 rotateAspect(vec2 p, float a, float aspect) {
  p.x *= aspect;
  p = rotate(p, a);
  p.x /= aspect;
  return p;
}

float smoothFract(float x) {
  float f = fract(x);
  float w = fwidth(x);

  float edge = abs(f - 0.5) - 0.5;
  float band = smoothstep(-w, w, edge);

  return mix(f, 1.0 - f, band);
}

float marginMask(float t, float marginStart, float marginEnd, float edgeFrom, float edgeTo, float shift) {
  float fromStart = smoothstep(marginStart + edgeFrom, marginStart + edgeTo, t + shift);
  float fromEnd = smoothstep(marginEnd + edgeFrom, marginEnd + edgeTo, 1. - t + shift);
  return marginStart + marginEnd > 1. ? fromStart + fromEnd - fromStart * fromEnd : fromStart * fromEnd;
}

void paperMain() {

  float patternRotation = -u_angle * PI / 180.;
  float patternSize = u_size <= 1. ? mix(200., 5., u_size) : 5. / u_size;
  float aaSize = min(u_size, 1.);

  vec2 uv = v_imageUV;

  vec2 uvMask = gl_FragCoord.xy / R.xy;
  float sw = .005;
  float mask =
  marginMask(uvMask.x, u_marginLeft, u_marginRight, 0., sw, sw) *
  marginMask(uvMask.y, u_marginBottom, u_marginTop, 0., sw, sw);
  float maskOuter =
  marginMask(uvMask.x, u_marginLeft, u_marginRight, -sw, 0., sw) *
  marginMask(uvMask.y, u_marginBottom, u_marginTop, -sw, 0., sw);
  float maskStroke = maskOuter - mask;
  float maskInner =
  marginMask(uvMask.x, u_marginLeft, u_marginRight, -2. * sw, 0., 0.) *
  marginMask(uvMask.y, u_marginBottom, u_marginTop, -2. * sw, 0., 0.);
  float maskStrokeInner = maskInner - mask;

  uv -= .5;
  uv *= patternSize;
  uv = rotateAspect(uv, patternRotation, u_imageAspectRatio);

  float curve = 0.;
  float patternY = uv.y / u_imageAspectRatio;
  if (u_shape > 4.5) {
    // pattern
    curve = .5 + .5 * sin(.5 * PI * uv.x) * cos(.5 * PI * patternY);
  } else if (u_shape > 3.5) {
    // zigzag
    curve = 10. * abs(fract(.1 * patternY) - .5);
  } else if (u_shape > 2.5) {
    // wave
    curve = 4. * sin(.23 * patternY);
  } else if (u_shape > 1.5) {
    // lines irregular
    curve = .5 + .5 * sin(.5 * uv.x) * sin(1.7 * uv.x);
  } else {
    // lines
  }

  vec2 UvToFract = uv + curve;
  vec2 fractOrigUV = fract(uv);
  vec2 floorOrigUV = floor(uv);

  float x = smoothFract(UvToFract.x);
  float xNonSmooth = fract(UvToFract.x) + .0001;

  float highlightsWidth = 2. * max(.001, fwidth(UvToFract.x));
  highlightsWidth += 2. * maskStrokeInner;
  float highlights = smoothstep(0., highlightsWidth, xNonSmooth);
  highlights *= smoothstep(1., 1. - highlightsWidth, xNonSmooth);
  highlights = 1. - highlights;
  highlights *= u_highlights;
  highlights = clamp(highlights, 0., 1.);
  highlights *= mask;

  float shadows = pow(x, 1.3);
  float distortion = 0.;
  float fadeX = 1.;
  float frameFade = 0.;

  float aa = fwidth(xNonSmooth);
  aa = max(aa, fwidth(uv.x));
  aa = max(aa, fwidth(UvToFract.x));
  aa = max(aa, .0001);

  if (u_distortionShape == 1.) {
    distortion = -pow(1.5 * x, 3.);
    distortion += (.5 - u_shift);

    frameFade = pow(1.5 * x, 3.);
    aa = max(.2, aa);
    aa += mix(.2, 0., aaSize);
    fadeX = smoothstep(0., aa, xNonSmooth) * smoothstep(1., 1. - aa, xNonSmooth);
    distortion = mix(.5, distortion, fadeX);
  } else if (u_distortionShape == 2.) {
    distortion = 2. * pow(x, 2.);
    distortion -= (.5 + u_shift);

    frameFade = pow(abs(x - .5), 4.);
    aa = max(.2, aa);
    aa += mix(.2, 0., aaSize);
    fadeX = smoothstep(0., aa, xNonSmooth) * smoothstep(1., 1. - aa, xNonSmooth);
    distortion = mix(.5, distortion, fadeX);
    frameFade = mix(1., frameFade, .5 * fadeX);
  } else if (u_distortionShape == 3.) {
    distortion = pow(2. * (xNonSmooth - .5), 6.);
    distortion -= .25;
    distortion -= u_shift;

    frameFade = 1. - 2. * pow(abs(x - .4), 2.);
    aa = .15;
    aa += mix(.1, 0., aaSize);
    fadeX = smoothstep(0., aa, xNonSmooth) * smoothstep(1., 1. - aa, xNonSmooth);
    frameFade = mix(1., frameFade, fadeX);

  } else if (u_distortionShape == 4.) {
    x = xNonSmooth;
    distortion = sin((x + .25) * TWO_PI);
    shadows = .5 + .5 * asin(distortion) / (.5 * PI);
    distortion *= .5;
    distortion -= u_shift;
    frameFade = .5 + .5 * sin(x * TWO_PI);
  } else if (u_distortionShape == 5.) {
    distortion -= pow(abs(x), .2) * x;
    distortion += .33;
    distortion -= 3. * u_shift;
    distortion *= .33;

    frameFade = .3 * (smoothstep(.0, 1., x));
    shadows = pow(x, 2.5);

    aa = max(.1, aa);
    aa += mix(.1, 0., aaSize);
    fadeX = smoothstep(0., aa, xNonSmooth) * smoothstep(1., 1. - aa, xNonSmooth);
    distortion *= fadeX;
  }

  vec2 dudx = dFdx(v_imageUV);
  vec2 dudy = dFdy(v_imageUV);
  vec2 grainUV = v_imageUV - .5;
  grainUV *= (.8 / vec2(length(dudx), length(dudy)));
  grainUV += .5;
  if (u_grainMixer > 0.) {
    float grain_ = valueNoise(grainUV);
    grain_ = smoothstep(.4, .7, grain_);
    grain_ *= u_grainMixer;
    distortion = mix(distortion, 0., grain_);
  }

  shadows = min(shadows, 1.);
  shadows += maskStrokeInner;
  shadows *= mask;
  shadows = min(shadows, 1.);
  shadows *= pow(u_shadows, 2.);
  shadows = clamp(shadows, 0., 1.);

  distortion *= 3. * u_distortion;
  frameFade *= u_distortion;

  fractOrigUV.x += distortion;
  floorOrigUV = rotateAspect(floorOrigUV, -patternRotation, u_imageAspectRatio);
  fractOrigUV = rotateAspect(fractOrigUV, -patternRotation, u_imageAspectRatio);

  uv = (floorOrigUV + fractOrigUV) / patternSize;
  uv += pow(maskStroke, 4.);

  uv += vec2(.5);

  uv = mix(v_imageUV, uv, smoothstep(0., .7, mask));
  float blur = mix(0., 50., u_blur);
  blur = mix(0., blur, smoothstep(.5, 1., mask));

  float edgeDistortion = mix(.0, .04, u_edges);
  edgeDistortion += .06 * frameFade * u_edges;
  edgeDistortion *= mask;
  float frame = getUvFrame(uv, edgeDistortion);

  float stretch = 1. - smoothstep(0., .5, xNonSmooth) * smoothstep(1., 1. - .5, xNonSmooth);
  stretch = pow(stretch, 2.);
  stretch *= mask;
  stretch *= getUvFrame(uv, .1 + .05 * mask * frameFade);
  uv.y = mix(uv.y, .5, u_stretch * stretch);

  vec4 image = getBlur(TX, uv, 1. / R / PAPER_DPR, vec2(0., 1.), blur);
  vec4 backColor = u_colorBack;
  backColor.rgb *= backColor.a;
  vec4 highlightColor = u_colorHighlight;
  highlightColor.rgb *= highlightColor.a;
  vec4 shadowColor = u_colorShadow;

  vec3 color = highlightColor.rgb * highlights;
  float opacity = highlightColor.a * highlights;

  shadows = mix(shadows * shadowColor.a, 0., highlights);
  color = mix(color, shadowColor.rgb * shadowColor.a, .5 * shadows);
  color += .5 * pow(shadows, .5) * shadowColor.rgb;
  opacity += shadows;
  color = clamp(color, vec3(0.), vec3(1.));
  opacity = clamp(opacity, 0., 1.);

  color += image.rgb * (1. - opacity) * frame;
  opacity += image.a * (1. - opacity) * frame;

  color += backColor.rgb * (1. - opacity);
  opacity += backColor.a * (1. - opacity);

  if (u_grainOverlay > 0.) {
    float grainOverlay = valueNoise(rotate(grainUV, 1.) + vec2(3.));
    grainOverlay = mix(grainOverlay, valueNoise(rotate(grainUV, 2.) + vec2(-1.)), .5);
    grainOverlay = pow(grainOverlay, 1.3);

    float grainOverlayV = grainOverlay * 2. - 1.;
    vec3 grainOverlayColor = vec3(step(0., grainOverlayV));
    float grainOverlayStrength = (u_grainOverlay <= 1. ? u_grainOverlay : sqrt(u_grainOverlay)) * abs(grainOverlayV);
    grainOverlayStrength = pow(grainOverlayStrength, .8);
    grainOverlayStrength *= mask;
    color = mix(color, grainOverlayColor, min(1., .35 * grainOverlayStrength));

    opacity += .5 * grainOverlayStrength;
  }
  opacity = clamp(opacity, 0., 1.);

  O = vec4(color, opacity);
}
// ---- adapter (atlas) ----
void main() {
  paperSizing(); paperMain();
  O = vec4(O.rgb + PAPER_BG * (1.0 - O.a), 1.0);
  O.rgb += (h1(gl_FragCoord.xy + fract(T) * 61.0) - 0.5) / 255.0;
}
