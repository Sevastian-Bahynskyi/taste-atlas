// sc-studio-background.frag · Multi-light studio background with ambient motion.. Prepend _common.glsl.
// Source: https://github.com/shader-effects-inc/shaders/tree/2ec1d92664475defd215d264ad9a2b66e91e0853/packages/core/src/shaders/StudioBackground (shaders.com, shaders-core 1.7.0)
// Original authors: Shader Effects Inc. and the shaders contributors · Licence: MIT, see ../LICENSES/shaders-com-MIT.txt.
// Changes: ported from the WGSL the repo's own tests snapshot for this component ((a) animated multi-light generator),
// translated to GLSL ES 3.00 with naga, then tidied: props became constants holding their defaults (colours are linear RGB, as
// the original converts them); the per-node clock is T x speed; uv, size and pointer come from the atlas header;
// identifiers the header owns gained a trailing _; the premultiplied result is composited over a ground and dithered.
// Not ported: the original orbits its four ambient lights on the CPU each frame (ambPosA/B); here they rest at their start, so
// the backdrop is still. Animate u_ambPosA/B from T to bring the drift back.
// ---- props (shaders.com defaults) ----
precision highp int;
const vec2 u_center = vec2(0.5, 0.2);
const float u_wallCurvature = 10.0;
const float u_brightness = 20.0;
const float u_lightTarget = 100.0;
const float u_keySoftness = 50.0;
const float u_keyIntensity = 40.0;
const float u_fillAngle = 70.0;
const float u_fillSoftness = 70.0;
const float u_fillIntensity = 10.0;
const float u_backSoftness = 80.0;
const vec4 u_color = vec4(0.690536, 0.707656, 0.826758, 1.0);
const vec4 u_keyColor = vec4(0.684994, 0.772156, 0.816697, 1.0);
const vec4 u_fillColor = vec4(0.684994, 0.772156, 0.816697, 1.0);
const vec4 u_backColor = vec4(0.591925, 0.655693, 0.792277, 1.0);
const float u_backIntensity = 20.0;
const vec4 u_ambPosA = vec4(0.0, 0.0, 0.0, 0.0);
const vec4 u_ambSizeSq = vec4(0.01, 0.01, 0.01, 0.01);
const vec4 u_ambPosB = vec4(0.0, 0.0, 0.0, 0.0);
const float u_ambientIntensity = 50.0;
const float u_vignette = 0.0;
// ---- ported code ----
struct final_Input {
    vec2 uv;
};

#define _vs2fs_location0 vec2(gl_FragCoord.x / R.x, 1.0 - gl_FragCoord.y / R.y) // top-left uv, like the WebGPU original

float glowSpot(float du, float dv, float sharpness) {
    return exp((((du * du) + (dv * dv)) * -(sharpness)));
}

float glowAt(vec2 uv_1, float aspect, float lx, float ly, float sizeSq) {
    float dx = ((uv_1.x - lx) * aspect);
    float dy = (uv_1.y - ly);
    float dd2_ = ((dx * dx) + (dy * dy));
    return exp(((-0.5 * dd2_) / sizeSq));
}

float geom_aspectOf(vec2 viewport) {
    return (viewport.x / max(viewport.y, 1e-6));
}

float vignetteMask(vec2 uv_2, vec2 viewport_1, float strength) {
    float _e3 = geom_aspectOf(viewport_1);
    float vigX = ((uv_2.x - 0.5) * _e3);
    float vigY = (uv_2.y - 0.5);
    float vigD2_ = ((vigX * vigX) + (vigY * vigY));
    return clamp((1.0 - (vigD2_ * strength)), 0.0, 1.0);
}

vec3 linearToSrgb(vec3 color) {
    vec3 a = ((pow(color, vec3(0.41666)) * 1.055) - vec3(0.055));
    vec3 b = (color * 12.92);
    bvec3 factor = lessThanEqual(color, vec3(0.0031308));
    return mix(a, b, factor);
}

vec3 tone_linear(vec3 color_1) {
    return vec3(color_1.x, color_1.y, color_1.z);
}

void scMain() {
    final_Input in_ = final_Input(_vs2fs_location0);
    vec2 uv = vec2(0.0);
    vec4 composed_25_ = vec4(0.0);
    uv = vec2(in_.uv.x, (1.0 - in_.uv.y));
    float coveCenterY_3_ = (1.0 - u_center.y);
    float _e17 = uv.y;
    float coveWallY_2_ = clamp((_e17 / max(coveCenterY_3_, 1e-6)), 0.0, 1.0);
    float sbCurvature_6_ = (u_wallCurvature * 0.01);
    float coveTransition_5_ = mix(0.015, 0.15, sbCurvature_6_);
    float _e36 = uv.y;
    float coveIsFloor_4_ = smoothstep((coveCenterY_3_ - coveTransition_5_), (coveCenterY_3_ + coveTransition_5_), _e36);
    float sbBrightness_7_ = (u_brightness * 0.02);
    float _e48 = uv.y;
    float _e64 = uv.y;
    float _e72 = uv.y;
    float sbBase_1_ = ((mix(mix(0.2, 0.4, coveWallY_2_), mix(0.38, 0.18, clamp(((_e48 - coveCenterY_3_) / max((1.0 - coveCenterY_3_), 1e-6)), 0.0, 1.0)), coveIsFloor_4_) * sbBrightness_7_) + (((exp(((-0.5 * ((_e64 - coveCenterY_3_) / (coveTransition_5_ + 0.001))) * ((_e72 - coveCenterY_3_) / (coveTransition_5_ + 0.001)))) * sbCurvature_6_) * sbBrightness_7_) * 0.1));
    vec3 sbLight0_0_ = vec3(sbBase_1_, sbBase_1_, sbBase_1_);
    float coveCenterX_9_ = u_center.x;
    float coveWallY2_10_ = (coveWallY_2_ * coveWallY_2_);
    float aspect_11_ = (R.x / max(R.y, 1e-6));
    float coveCone_12_ = mix(0.05, 0.45, coveWallY2_10_);
    float coveWallFall_13_ = (((1.0 - coveWallY_2_) * 1.2) * ((1.0 - coveWallY_2_) * 1.2));
    float coveNotFloor_14_ = (1.0 - coveIsFloor_4_);
    float sbTarget_16_ = (u_lightTarget * 0.01);
    float sbWallBias_15_ = (((1.0 - sbTarget_16_) * 1.4) + 0.3);
    float _e131 = uv.y;
    float _e141 = uv.y;
    float coveFloorFall_17_ = (((_e131 - (coveCenterY_3_ + ((1.0 - coveCenterY_3_) * 0.3))) * 4.0) * ((_e141 - (coveCenterY_3_ + ((1.0 - coveCenterY_3_) * 0.3))) * 4.0));
    float sbFloorBias_18_ = ((sbTarget_16_ * 1.4) + 0.3);
    float _e156 = uv.x;
    float _e162 = uv.x;
    float _e184 = uv.x;
    float _e192 = uv.x;
    float sbKey_8_ = (((exp((-((((((_e156 - mix(coveCenterX_9_, coveCenterX_9_, coveWallY2_10_)) * aspect_11_) / coveCone_12_) * (((_e162 - mix(coveCenterX_9_, coveCenterX_9_, coveWallY2_10_)) * aspect_11_) / coveCone_12_)) + coveWallFall_13_)) * mix(5.0, 0.8, (u_keySoftness * 0.01)))) * coveNotFloor_14_) * sbWallBias_15_) + ((exp((-((((((_e184 - mix(coveCenterX_9_, coveCenterX_9_, 0.25)) * aspect_11_) * 1.4) * (((_e192 - mix(coveCenterX_9_, coveCenterX_9_, 0.25)) * aspect_11_) * 1.4)) + coveFloorFall_17_)) * (mix(5.0, 0.8, (u_keySoftness * 0.01)) * 1.5))) * coveIsFloor_4_) * sbFloorBias_18_));
    float sbKeyInt_19_ = (u_keyIntensity * 0.015);
    float _e225 = uv.x;
    float _e238 = uv.x;
    float _e267 = uv.x;
    float _e282 = uv.x;
    float sbFillL_20_ = (((exp((-((((((_e225 - mix((coveCenterX_9_ - (u_fillAngle * 0.005)), coveCenterX_9_, coveWallY2_10_)) * aspect_11_) / coveCone_12_) * (((_e238 - mix((coveCenterX_9_ - (u_fillAngle * 0.005)), coveCenterX_9_, coveWallY2_10_)) * aspect_11_) / coveCone_12_)) + coveWallFall_13_)) * mix(5.0, 0.8, (u_fillSoftness * 0.01)))) * coveNotFloor_14_) * sbWallBias_15_) + ((exp((-((((((_e267 - mix(coveCenterX_9_, (coveCenterX_9_ - (u_fillAngle * 0.005)), 0.25)) * aspect_11_) * 1.4) * (((_e282 - mix(coveCenterX_9_, (coveCenterX_9_ - (u_fillAngle * 0.005)), 0.25)) * aspect_11_) * 1.4)) + coveFloorFall_17_)) * (mix(5.0, 0.8, (u_fillSoftness * 0.01)) * 1.5))) * coveIsFloor_4_) * sbFloorBias_18_));
    float sbFillInt_21_ = (u_fillIntensity * 0.015);
    float _e322 = uv.x;
    float _e335 = uv.x;
    float _e364 = uv.x;
    float _e379 = uv.x;
    float sbFillR_22_ = (((exp((-((((((_e322 - mix((coveCenterX_9_ + (u_fillAngle * 0.005)), coveCenterX_9_, coveWallY2_10_)) * aspect_11_) / coveCone_12_) * (((_e335 - mix((coveCenterX_9_ + (u_fillAngle * 0.005)), coveCenterX_9_, coveWallY2_10_)) * aspect_11_) / coveCone_12_)) + coveWallFall_13_)) * mix(5.0, 0.8, (u_fillSoftness * 0.01)))) * coveNotFloor_14_) * sbWallBias_15_) + ((exp((-((((((_e364 - mix(coveCenterX_9_, (coveCenterX_9_ + (u_fillAngle * 0.005)), 0.25)) * aspect_11_) * 1.4) * (((_e379 - mix(coveCenterX_9_, (coveCenterX_9_ + (u_fillAngle * 0.005)), 0.25)) * aspect_11_) * 1.4)) + coveFloorFall_17_)) * (mix(5.0, 0.8, (u_fillSoftness * 0.01)) * 1.5))) * coveIsFloor_4_) * sbFloorBias_18_));
    float _e413 = uv.x;
    float coveX_23_ = ((_e413 - coveCenterX_9_) * aspect_11_);
    float sbBackDecay_24_ = mix(5.0, 0.8, (u_backSoftness * 0.01));
    float _e456 = uv.y;
    float _e463 = glowSpot((coveX_23_ * 0.5), ((_e456 - mix(1.0, coveCenterY_3_, 0.15)) * 4.0), sbBackDecay_24_);
    float _e468 = uv.y;
    float _e474 = glowSpot((coveX_23_ * 0.6), ((coveCenterY_3_ - _e468) * 3.0), (sbBackDecay_24_ * 0.8));
    float _e490 = uv.y;
    float _e497 = glowSpot((coveX_23_ * 0.7), (((_e490 - coveCenterY_3_) + 0.02) * 10.0), 2.5);
    vec2 _e504 = uv;
    float _e524 = glowAt(_e504, aspect_11_, (coveCenterX_9_ + u_ambPosA.x), ((coveCenterY_3_ - 0.2) + u_ambPosA.y), u_ambSizeSq.x);
    vec2 _e525 = uv;
    float _e545 = glowAt(_e525, aspect_11_, (coveCenterX_9_ + u_ambPosA.z), ((coveCenterY_3_ - 0.2) + u_ambPosA.w), u_ambSizeSq.y);
    vec2 _e547 = uv;
    float _e567 = glowAt(_e547, aspect_11_, (coveCenterX_9_ + u_ambPosB.x), ((coveCenterY_3_ - 0.2) + u_ambPosB.y), u_ambSizeSq.z);
    vec2 _e569 = uv;
    float _e589 = glowAt(_e569, aspect_11_, (coveCenterX_9_ + u_ambPosB.z), ((coveCenterY_3_ - 0.2) + u_ambPosB.w), u_ambSizeSq.w);
    vec2 _e608 = uv;
    float _e619 = vignetteMask(_e608, R, (u_vignette * 0.025));
    composed_25_ = vec4(clamp(((u_color.xyz * clamp((((((sbLight0_0_ + (u_keyColor.xyz * (sbKey_8_ * sbKeyInt_19_))) + (u_fillColor.xyz * ((sbFillL_20_ * sbFillInt_21_) + (sbFillR_22_ * sbFillInt_21_)))) + (u_backColor.xyz * (((_e463 * coveIsFloor_4_) + ((_e474 * coveNotFloor_14_) * coveWallY2_10_)) * (u_backIntensity * 0.015)))) + vec3(((_e497 * (sbKeyInt_19_ * 0.12)) * coveNotFloor_14_))) + vec3(((((_e524 + _e545) + _e567) + _e589) * ((u_ambientIntensity * 0.012) * 0.25)))), vec3(0.0), vec3(3.0))) * _e619), vec3(0.0), vec3(1.0)), 1.0);
    vec4 _e629 = composed_25_;
    vec3 _e631 = tone_linear(_e629.xyz);
    vec3 _e632 = linearToSrgb(_e631);
    float _e634 = composed_25_.w;
    O = vec4(_e632, _e634);
    return;
}
// ---- adapter (atlas) ----
const vec3 SC_BG = vec3(0.07, 0.07, 0.08); // shows through transparent pixels
void main() {
  scMain();
  O = vec4(O.rgb + SC_BG * (1.0 - O.a), 1.0);
  O.rgb += (h1(gl_FragCoord.xy + fract(T) * 61.0) - 0.5) / 255.0;
}
