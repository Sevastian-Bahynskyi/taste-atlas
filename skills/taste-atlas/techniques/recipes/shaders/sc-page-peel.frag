// sc-page-peel.frag · Curl the content up from a corner like a peeling page. Prepend _common.glsl.
// Source: https://github.com/shader-effects-inc/shaders/tree/2ec1d92664475defd215d264ad9a2b66e91e0853/packages/core/src/shaders/PagePeel (shaders.com, shaders-core 1.7.0)
// Original authors: Shader Effects Inc. and the shaders contributors · Licence: MIT, see ../LICENSES/shaders-com-MIT.txt.
// Changes: ported from the WGSL the repo's own tests snapshot for this component ((a) RTT filter path),
// translated to GLSL ES 3.00 with naga, then tidied: props became constants holding their defaults (colours are linear RGB, as
// the original converts them); the per-node clock is T x speed; uv, size and pointer come from the atlas header; the child layer is TX, read through scChild() (flipped, linearised);
// identifiers the header owns gained a trailing _; the premultiplied result is composited over a ground and dithered.
// ---- props (shaders.com defaults) ----
precision highp int;
const float u_amount = 0.2;
const float u_radius = 0.2;
const float u_shading = 0.55;
const float u_highlight = 0.4;
const float u_highlightSoftness = 0.2;
const float u_shadow = 1.0;
// ---- ported code ----
vec4 scChild(vec2 uv) { vec4 c = texture(TX, vec2(uv.x, 1.0 - uv.y)); return vec4(pow(c.rgb, vec3(2.2)) * c.a, c.a); }

struct PagePeelGeom {
    vec2 curlUV;
    float theta;
    float distPastCrease;
    float distIntoPeel;
    float flatReach;
    float peelReach;
    float foldBlend;
    float showCurl;
};
struct final_Input {
    vec2 uv;
};

#define _vs2fs_location0 vec2(gl_FragCoord.x / R.x, 1.0 - gl_FragCoord.y / R.y) // top-left uv, like the WebGPU original

PagePeelGeom pagePeelGeom(vec2 uv_1, float aspect, float cornerX, float cornerY, float oppX, float oppY, float amount, float radius) {
    vec2 pA = vec2((uv_1.x * aspect), uv_1.y);
    vec2 cornerA = vec2((cornerX * aspect), cornerY);
    vec2 oppA = vec2((oppX * aspect), oppY);
    vec2 axisVec = (oppA - cornerA);
    float L = length(axisVec);
    vec2 axis = (axisVec * (1.0 / L));
    float t = dot((pA - cornerA), axis);
    float cFold = (amount * L);
    float R_ = max((radius * L), 0.0001);
    float thetaMax = (cFold / R_);
    float X = ((t - cFold) / R_);
    float Xc = clamp(X, 0.0, 1.0);
    float theta_2 = asin(Xc);
    float inBand = (step(0.0, X) * step(X, 1.0));
    float paper = step(theta_2, thetaMax);
    float cCurl = (cFold - (R_ * theta_2));
    vec2 sourceA = (pA + (axis * (cCurl - t)));
    vec2 curlUV = vec2((sourceA.x / aspect), sourceA.y);
    float curlInBounds = (((step(0.0, curlUV.x) * step(curlUV.x, 1.0)) * step(0.0, curlUV.y)) * step(curlUV.y, 1.0));
    float liftFrac = (1.0 - cos(clamp(thetaMax, 0.0, 1.5707964)));
    float lipHeight = (R_ * liftFrac);
    float flatReach = max((R_ + (lipHeight * 0.5)), 0.0001);
    float distPastCrease = (t - cFold);
    float peelReach = max((lipHeight * 2.5), 0.0001);
    float distIntoPeel = (cFold - t);
    float foldBlend_1 = smoothstep((cFold - 0.0015), (cFold + 0.0015), t);
    float showCurl_1 = ((inBand * paper) * curlInBounds);
    return PagePeelGeom(curlUV, theta_2, distPastCrease, distIntoPeel, flatReach, peelReach, foldBlend_1, showCurl_1);
}

vec4 unpremultiplyAlpha(vec4 color) {
    float alpha = color.w;
    vec3 straightRGB = ((alpha > 0.001) ? (color.xyz / vec3(alpha)) : vec3(0.0));
    return vec4(straightRGB, alpha);
}

vec4 pagePeelCompose(vec4 curlSample, vec4 flatSample, float curlBright, float spec, float flatShade, float peelAlpha, float foldBlend, float showCurl) {
    vec3 litRgb = ((curlSample.xyz * curlBright) + vec3((spec * curlSample.w)));
    vec4 curlColor = vec4(litRgb, curlSample.w);
    vec4 flatColor = vec4((flatSample.xyz * flatShade), flatSample.w);
    vec4 peeledColor = vec4(0.0, 0.0, 0.0, peelAlpha);
    vec4 base = mix(peeledColor, flatColor, vec4(foldBlend));
    return ((showCurl > 0.5) ? curlColor : base);
}

float curlShade(float theta, float shading) {
    float facing = cos(theta);
    return (1.0 - (shading * facing));
}

float curlSheen(float theta_1, float intensity, float softness) {
    float thetaN = (theta_1 / 1.5707964);
    float specSigma = mix(0.05, 0.4, softness);
    float specDelta = ((thetaN - 0.65) / specSigma);
    return (exp(((specDelta * specDelta) * -0.5)) * intensity);
}

float shadowFalloff(float dist, float reach, float exponent) {
    return (pow((1.0 - smoothstep(0.0, reach, dist)), exponent) * step(0.0, dist));
}

float liftShadowStrength(float amount_1) {
    return (smoothstep(0.0, 0.04, amount_1) * pow((1.0 - amount_1), 0.7));
}

float overhangShade(float dist_1, float reach_1, float amount_2, float shadow) {
    float _e5 = shadowFalloff(dist_1, reach_1, 2.0);
    float _e6 = liftShadowStrength(amount_2);
    float fall = (_e5 * _e6);
    return (1.0 - ((shadow * fall) * 0.5));
}

float revealShadow(float dist_2, float reach_2, float amount_3, float shadow_1) {
    float _e5 = shadowFalloff(dist_2, reach_2, 1.5);
    float _e6 = liftShadowStrength(amount_3);
    float fall_1 = ((_e5 * _e6) * shadow_1);
    return (fall_1 * 0.6);
}

vec3 linearToSrgb(vec3 color_1) {
    vec3 a = ((pow(color_1, vec3(0.41666)) * 1.055) - vec3(0.055));
    vec3 b = (color_1 * 12.92);
    bvec3 factor = lessThanEqual(color_1, vec3(0.0031308));
    return mix(a, b, factor);
}

vec3 tone_linear(vec3 color_2) {
    return vec3(color_2.x, color_2.y, color_2.z);
}

void scMain() {
    final_Input in_ = final_Input(_vs2fs_location0);
    vec2 uv = vec2(0.0);
    vec4 composed_1_ = vec4(0.0);
    uv = vec2(in_.uv.x, (1.0 - in_.uv.y));
    vec2 _e9 = uv;
    PagePeelGeom _e26 = pagePeelGeom(_e9, (R.x / R.y), 1.0, 1.0, 0.0, 0.0, u_amount, u_radius);
    vec4 _e30 = scChild( vec2(_e26.curlUV));
    vec2 _e33 = uv;
    vec4 _e34 = scChild( vec2(_e33));
    float _e40 = curlShade(_e26.theta, u_shading);
    float _e50 = curlSheen(_e26.theta, u_highlight, u_highlightSoftness);
    float _e61 = overhangShade(_e26.distPastCrease, _e26.flatReach, u_amount, u_shadow);
    float _e72 = revealShadow(_e26.distIntoPeel, _e26.peelReach, u_amount, u_shadow);
    vec4 _e75 = pagePeelCompose(_e30, _e34, _e40, _e50, _e61, _e72, _e26.foldBlend, _e26.showCurl);
    vec4 _e76 = unpremultiplyAlpha(_e75);
    composed_1_ = _e76;
    vec4 _e78 = composed_1_;
    vec3 _e80 = tone_linear(_e78.xyz);
    vec3 _e81 = linearToSrgb(_e80);
    float _e83 = composed_1_.w;
    O = vec4(_e81, _e83);
    return;
}
// ---- adapter (atlas) ----
const vec3 SC_BG = vec3(0.07, 0.07, 0.08); // shows through transparent pixels
void main() {
  scMain();
  O = vec4(O.rgb + SC_BG * (1.0 - O.a), 1.0);
  O.rgb += (h1(gl_FragCoord.xy + fract(T) * 61.0) - 0.5) / 255.0;
}
