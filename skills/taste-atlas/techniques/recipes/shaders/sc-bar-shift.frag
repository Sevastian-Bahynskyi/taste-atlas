// sc-bar-shift.frag · Slices content into parallel bars, each offset independently for a fractured or glitch-like effect. Prepend _common.glsl.
// Source: https://github.com/shader-effects-inc/shaders/tree/2ec1d92664475defd215d264ad9a2b66e91e0853/packages/core/src/shaders/BarShift (shaders.com, shaders-core 1.7.0)
// Original authors: Shader Effects Inc. and the shaders contributors · Licence: MIT, see ../LICENSES/shaders-com-MIT.txt.
// Changes: ported from the WGSL the repo's own tests snapshot for this component ((b) RTT filter path (fragment)),
// translated to GLSL ES 3.00 with naga, then tidied: props became constants holding their defaults (colours are linear RGB, as
// the original converts them); the per-node clock is T x speed; uv, size and pointer come from the atlas header; the child layer is TX, read through scChild() (flipped, linearised);
// identifiers the header owns gained a trailing _; the premultiplied result is composited over a ground and dithered.
// ---- props (shaders.com defaults) ----
precision highp int;
const float u_count = 6.0;
const float u_angle = 0.0;
const float u_intensity = 0.15;
const float u_seed = 0.0;
const float u_speed = 0.0;
// ---- ported code ----
vec4 scChild(vec2 uv) { vec4 c = texture(TX, vec2(uv.x, 1.0 - uv.y)); return vec4(pow(c.rgb, vec3(2.2)) * c.a, c.a); }

struct final_Input {
    vec2 uv;
};

#define _vs2fs_location0 vec2(gl_FragCoord.x / R.x, 1.0 - gl_FragCoord.y / R.y) // top-left uv, like the WebGPU original

vec4 overComposite(vec4 base, vec3 blended, float overlayAlpha) {
    float baseWeight = (base.w * (1.0 - overlayAlpha));
    float finalAlpha = (overlayAlpha + baseWeight);
    vec3 rgb = ((blended * overlayAlpha) + (base.xyz * baseWeight));
    return vec4(rgb, finalAlpha);
}

vec4 blend_normal(vec4 base_1, vec4 overlay, float opacity) {
    float overlayAlpha_1 = (overlay.w * opacity);
    vec4 _e6 = overComposite(base_1, overlay.xyz, overlayAlpha_1);
    return _e6;
}

vec4 unpremultiplyAlpha(vec4 color) {
    float alpha = color.w;
    vec3 straightRGB = ((alpha > 0.001) ? (color.xyz / vec3(alpha)) : vec3(0.0));
    return vec4(straightRGB, alpha);
}

vec2 edgeMirrorUV(vec2 uv_1) {
    float mirrorX = (abs(uv_1.x) - 2.0 * trunc(abs(uv_1.x) / 2.0));
    float mirrorY = (abs(uv_1.y) - 2.0 * trunc(abs(uv_1.y) / 2.0));
    return vec2(((mirrorX >= 1.0) ? (2.0 - mirrorX) : mirrorX), ((mirrorY >= 1.0) ? (2.0 - mirrorY) : mirrorY));
}

float legacySinHash11_(float x) {
    return ((fract((sin((x * 12.9898)) * 43758.547)) - 0.5) * 2.0);
}

vec2 barSampleUV(vec2 uv_2, float aspect, float angle, float offset) {
    float angleRad = (angle * 0.017453292);
    float cosA = cos(angleRad);
    float sinA = sin(angleRad);
    float au = (uv_2.x * aspect);
    float av = uv_2.y;
    float cu = (au - (aspect * 0.5));
    float cv = (av - 0.5);
    float projectedU = ((cu * cosA) + (cv * sinA));
    float projectedV = (((cu * sinA) * -1.0) + (cv * cosA));
    float distPV = (projectedV + offset);
    float dcu = ((projectedU * cosA) - (distPV * sinA));
    float dcv = ((projectedU * sinA) + (distPV * cosA));
    return vec2(((dcu / aspect) + 0.5), (dcv + 0.5));
}

vec2 barShiftUV(float count, float angle_1, float intensity, float seed, float animTime, vec2 uv_3, float aspect_1) {
    float angleRad_1 = (angle_1 * 0.017453292);
    float cosA_1 = cos(angleRad_1);
    float sinA_1 = sin(angleRad_1);
    float longestAxis = max(aspect_1, 1.0);
    float au_1 = (uv_3.x * aspect_1);
    float av_1 = uv_3.y;
    float cu_1 = (au_1 - (aspect_1 * 0.5));
    float cv_1 = (av_1 - 0.5);
    float projectedU_1 = ((cu_1 * cosA_1) + (cv_1 * sinA_1));
    float barCoord = ((projectedU_1 * count) / longestAxis);
    float barIndex = floor(barCoord);
    float seedOffset = (seed * 0.137);
    float _e30 = legacySinHash11_((barIndex + seedOffset));
    float _e34 = legacySinHash11_(((barIndex + seedOffset) + 42.7));
    float animOffset = ((animTime * _e34) * 0.2);
    float offset_1 = ((_e30 + animOffset) * intensity);
    vec2 _e40 = barSampleUV(uv_3, aspect_1, angle_1, offset_1);
    return _e40;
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
    vec4 composed_0_ = vec4(0.0);
    uv = vec2(in_.uv.x, (1.0 - in_.uv.y));
    vec2 _e36 = uv;
    vec2 _e41 = barShiftUV(u_count, u_angle, u_intensity, u_seed, (T * u_speed), _e36, (R.x / R.y));
    vec2 _e42 = edgeMirrorUV(_e41);
    vec4 _e43 = scChild( vec2(_e42));
    vec4 _e44 = unpremultiplyAlpha(_e43);
    vec4 _e49 = blend_normal(vec4(1.0, 1.0, 1.0, 0.0), _e44, 1.0);
    composed_0_ = _e49;
    vec4 _e51 = composed_0_;
    vec3 _e53 = tone_linear(_e51.xyz);
    vec3 _e54 = linearToSrgb(_e53);
    float _e56 = composed_0_.w;
    O = vec4(_e54, _e56);
    return;
}
// ---- adapter (atlas) ----
const vec3 SC_BG = vec3(0.07, 0.07, 0.08); // shows through transparent pixels
void main() {
  scMain();
  O = vec4(O.rgb + SC_BG * (1.0 - O.a), 1.0);
  O.rgb += (h1(gl_FragCoord.xy + fract(T) * 61.0) - 0.5) / 255.0;
}
