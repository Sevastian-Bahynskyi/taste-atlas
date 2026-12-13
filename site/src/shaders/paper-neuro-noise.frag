// paper-neuro-noise.frag · Neuro noise: fine white threads like nerves, on black, the 'Ghost' preset inverted to dark. Prepend _common.glsl.
// Source: https://github.com/paper-design/shaders/blob/0b37965274993bdc37217cdb70bbbed6360a3b40/packages/shaders/src/shaders/neuro-noise.ts (@paper-design/shaders 0.0.84)
// Original authors: Paper (paper.design) and the Paper Shaders contributors · Licence: Apache-2.0. Powered by Paper Shaders:
// https://shaders.paper.design. LICENSE and NOTICE: ../LICENSES/paper-shaders-LICENSE.txt, ../LICENSES/paper-shaders-NOTICE.txt.
// Changes (Apache-2.0 §4b): uniforms became constants from the preset below; the vertex-shader sizing now runs in this fragment
// (scale, rotation, offset, fit as constants); u_time is T x speed;
// the premultiplied output is composited over PAPER_BG and dithered; identifiers the atlas header owns gained a trailing _.
// Palette: warm mid tone on a tinted near-black instead of Paper's blue.
// ---- adapter (atlas): Paper's sizing, time and noise ----
const float PAPER_SPEED = 1.0; const float PAPER_FRAME = 0.0; const float PAPER_DPR = 1.0;
const float PAPER_SCALE = 1.0; const float PAPER_ROTATION = 0.0; const vec2 PAPER_OFFSET = vec2(0.0, 0.0);
const vec2 PAPER_ORIGIN = vec2(0.5, 0.5); const float PAPER_FIT = 0.0; // 0 none, 1 contain, 2 cover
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
  
}
// ---- original, Paper Shaders (uniforms as constants) ----
const vec4 u_colorFront = vec4(1.0, 1.0, 1.0, 1.0);
const vec4 u_colorMid = vec4(0.788235, 0.541176, 0.352941, 1.0);
const vec4 u_colorBack = vec4(0.062745, 0.047059, 0.039216, 1.0);
const float u_brightness = 0.05;
const float u_contrast = 0.3;
vec2 rotate(vec2 uv, float th) {
  return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
}


float neuroShape(vec2 uv, float t) {
  vec2 sine_acc = vec2(0.);
  vec2 res = vec2(0.);
  float scale = 8.;

  for (int j = 0; j < 15; j++) {
    uv = rotate(uv, 1.);
    sine_acc = rotate(sine_acc, 1.);
    vec2 layer = uv * scale + float(j) + sine_acc - t;
    sine_acc += sin(layer);
    res += (.5 + .5 * cos(layer)) / scale;
    scale *= (1.2);
  }
  return res.x + res.y;
}

void paperMain() {
  vec2 shape_uv = v_patternUV;
  shape_uv *= .13;

  float t = .5 * paperTime();

  float noise = neuroShape(shape_uv, t);

  noise = (1. + u_brightness) * noise * noise;
  noise = pow(noise, .7 + 6. * u_contrast);
  noise = min(1.4, noise);

  float blend = smoothstep(0.7, 1.4, noise);

  vec4 frontC = u_colorFront;
  frontC.rgb *= frontC.a;
  vec4 midC = u_colorMid;
  midC.rgb *= midC.a;
  vec4 blendFront = mix(midC, frontC, blend);

  float safeNoise = max(noise, 0.0);
  vec3 color = blendFront.rgb * safeNoise;
  float opacity = clamp(blendFront.a * safeNoise, 0., 1.);

  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
  color = color + bgColor * (1. - opacity);
  opacity = opacity + u_colorBack.a * (1. - opacity);

  
  color += 1. / 256. * (fract(sin(dot(.014 * gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453123) - .5);


  O = vec4(color, opacity);
}
// ---- adapter (atlas) ----
void main() {
  paperSizing(); paperMain();
  O = vec4(O.rgb + PAPER_BG * (1.0 - O.a), 1.0);
  O.rgb += (h1(gl_FragCoord.xy + fract(T) * 61.0) - 0.5) / 255.0;
}
