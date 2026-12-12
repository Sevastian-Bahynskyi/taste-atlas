// paper-image-dithering.frag · Image dithering: the image in two tones of random dither. Prepend _common.glsl.
// Source: https://github.com/paper-design/shaders/blob/0b37965274993bdc37217cdb70bbbed6360a3b40/packages/shaders/src/shaders/image-dithering.ts (@paper-design/shaders 0.0.84)
// Original authors: Paper (paper.design) and the Paper Shaders contributors · Licence: Apache-2.0. Powered by Paper Shaders:
// https://shaders.paper.design. LICENSE and NOTICE: ../LICENSES/paper-shaders-LICENSE.txt, ../LICENSES/paper-shaders-NOTICE.txt.
// Changes (Apache-2.0 §4b): uniforms became constants from the preset below; the vertex-shader sizing now runs in this fragment
// (scale, rotation, offset, fit as constants); u_time is T x speed;
// the premultiplied output is composited over PAPER_BG and dithered; identifiers the atlas header owns gained a trailing _.
// Preset: Paper's 'Noise', applied to TX.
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
const float u_originX = 0.5; // sizing
const float u_originY = 0.5; // sizing
const float u_fit = 2.0; // sizing
const float u_scale = 1.0; // sizing
const float u_rotation = 0.0; // sizing
const float u_offsetX = 0.0; // sizing
const float u_offsetY = 0.0; // sizing
const vec4 u_colorFront = vec4(0.635294, 0.6, 0.486275, 1.0);
const vec4 u_colorBack = vec4(0.0, 0.0, 0.0, 1.0);
const vec4 u_colorHighlight = vec4(0.929412, 0.929412, 0.929412, 1.0);
const float u_imageAspectRatio = 1.6; // the demo image (1024 x 640)
const float u_type = 1.0;
const float u_pxSize = 1.0;
const bool u_originalColors = false;
const bool u_inverted = false;
const float u_colorSteps = 1.0;
vec4 sampleImage(vec2 uv) {
  vec4 image = texture(TX, uv);
  image.rgb /= max(image.a, .0001);
  return image;
}



  float hash21(vec2 p) {
    p = fract(p * vec2(0.3183099, 0.3678794)) + 0.1;
    p += dot(p, p + 19.19);
    return fract(p.x * p.y);
  }


#define TWO_PI 6.28318530718
#define PI 3.14159265358979323846


float getUvFrame(vec2 uv, vec2 pad) {
  float aa = 0.0001;

  float left   = smoothstep(-pad.x, -pad.x + aa, uv.x);
  float right  = smoothstep(1.0 + pad.x, 1.0 + pad.x - aa, uv.x);
  float bottom = smoothstep(-pad.y, -pad.y + aa, uv.y);
  float top    = smoothstep(1.0 + pad.y, 1.0 + pad.y - aa, uv.y);

  return left * right * bottom * top;
}

vec2 getImageUV(vec2 uv) {
  vec2 boxOrigin = vec2(.5 - u_originX, u_originY - .5);
  float r = u_rotation * PI / 180.;
  mat2 graphicRotation = mat2(cos(r), sin(r), -sin(r), cos(r));
  vec2 graphicOffset = vec2(-u_offsetX, u_offsetY);

  vec2 imageBoxSize;
  if (u_fit == 1.) { // contain
    imageBoxSize.x = min(R.x / u_imageAspectRatio, R.y) * u_imageAspectRatio;
  } else if (u_fit == 2.) { // cover
    imageBoxSize.x = max(R.x / u_imageAspectRatio, R.y) * u_imageAspectRatio;
  } else {
    imageBoxSize.x = min(10.0, 10.0 / u_imageAspectRatio * u_imageAspectRatio);
  }
  imageBoxSize.y = imageBoxSize.x / u_imageAspectRatio;
  vec2 imageBoxScale = R.xy / imageBoxSize;

  vec2 imageUV = uv;
  imageUV *= imageBoxScale;
  imageUV += boxOrigin * (imageBoxScale - 1.);
  imageUV += graphicOffset;
  imageUV /= u_scale;
  imageUV.x *= u_imageAspectRatio;
  imageUV = graphicRotation * imageUV;
  imageUV.x /= u_imageAspectRatio;

  imageUV += .5;
  imageUV.y = 1. - imageUV.y;

  return imageUV;
}

const int bayer2x2[4] = int[4](0, 2, 3, 1);
const int bayer4x4[16] = int[16](
0, 8, 2, 10,
12, 4, 14, 6,
3, 11, 1, 9,
15, 7, 13, 5
);

const int bayer8x8[64] = int[64](
0, 32, 8, 40, 2, 34, 10, 42,
48, 16, 56, 24, 50, 18, 58, 26,
12, 44, 4, 36, 14, 46, 6, 38,
60, 28, 52, 20, 62, 30, 54, 22,
3, 35, 11, 43, 1, 33, 9, 41,
51, 19, 59, 27, 49, 17, 57, 25,
15, 47, 7, 39, 13, 45, 5, 37,
63, 31, 55, 23, 61, 29, 53, 21
);

float getBayerValue(vec2 uv, int size) {
  ivec2 pos = ivec2(fract(uv / float(size)) * float(size));
  int index = pos.y * size + pos.x;

  if (size == 2) {
    return float(bayer2x2[index]) / 4.0;
  } else if (size == 4) {
    return float(bayer4x4[index]) / 16.0;
  } else if (size == 8) {
    return float(bayer8x8[index]) / 64.0;
  }
  return 0.0;
}


void paperMain() {

  float pxSize = u_pxSize * PAPER_DPR;
  vec2 pxSizeUV = gl_FragCoord.xy - .5 * R;
  pxSizeUV /= pxSize;
  vec2 canvasPixelizedUV = (floor(pxSizeUV) + .5) * pxSize;
  vec2 normalizedUV = canvasPixelizedUV / R;

  vec2 imageUV = getImageUV(normalizedUV);
  vec2 ditheringNoiseUV = canvasPixelizedUV;
  vec4 image = sampleImage(imageUV);
  float frame = getUvFrame(imageUV, pxSize / R);

  int type = int(floor(u_type));
  float dithering = 0.0;

  float lum = dot(vec3(.2126, .7152, .0722), image.rgb);
  lum = u_inverted ? (1. - lum) : lum;

  switch (type) {
    case 1: {
      dithering = step(hash21(ditheringNoiseUV), lum);
    } break;
    case 2:
    dithering = getBayerValue(pxSizeUV, 2);
    break;
    case 3:
    dithering = getBayerValue(pxSizeUV, 4);
    break;
    default :
    dithering = getBayerValue(pxSizeUV, 8);
    break;
  }

  float colorSteps = max(floor(u_colorSteps), 1.);
  vec3 color = vec3(0.0);
  float opacity = 1.;

  dithering -= .5;
  float brightness = clamp(lum + dithering / colorSteps, 0.0, 1.0);
  brightness = mix(0.0, brightness, frame);
  brightness = mix(0.0, brightness, image.a);
  float quantLum = floor(brightness * colorSteps + 0.5) / colorSteps;
  quantLum = mix(0.0, quantLum, frame);

  if (u_originalColors == true) {
    vec3 normColor = image.rgb / max(lum, 0.001);
    color = normColor * quantLum;

    float quantAlpha = floor(image.a * colorSteps + 0.5) / colorSteps;
    opacity = mix(quantLum, 1., quantAlpha);
  } else {
    vec3 fgColor = u_colorFront.rgb * u_colorFront.a;
    float fgOpacity = u_colorFront.a;
    vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
    float bgOpacity = u_colorBack.a;
    vec3 hlColor = u_colorHighlight.rgb * u_colorHighlight.a;
    float hlOpacity = u_colorHighlight.a;

    fgColor = mix(fgColor, hlColor, step(1.02 - .02 * u_colorSteps, brightness));
    fgOpacity = mix(fgOpacity, hlOpacity, step(1.02 - .02 * u_colorSteps, brightness));

    color = fgColor * quantLum;
    opacity = fgOpacity * quantLum;
    color += bgColor * (1.0 - opacity);
    opacity += bgOpacity * (1.0 - opacity);
  }

  O = vec4(color, opacity);
}
// ---- adapter (atlas) ----
void main() {
  paperSizing(); paperMain();
  O = vec4(O.rgb + PAPER_BG * (1.0 - O.a), 1.0);
  O.rgb += (h1(gl_FragCoord.xy + fract(T) * 61.0) - 0.5) / 255.0;
}
