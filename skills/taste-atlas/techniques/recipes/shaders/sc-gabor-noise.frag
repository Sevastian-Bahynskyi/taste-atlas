// sc-gabor-noise.frag · Oriented sine-grain noise with a fingerprint-like flow. Prepend _common.glsl.
// Source: https://github.com/shader-effects-inc/shaders/tree/2ec1d92664475defd215d264ad9a2b66e91e0853/packages/core/src/shaders/GaborNoise (shaders.com, shaders-core 1.7.0)
// Original authors: Shader Effects Inc. and the shaders contributors · Licence: MIT, see ../LICENSES/shaders-com-MIT.txt.
// Changes: ported from the WGSL the repo's own tests snapshot for this component ((a) default two-color generator),
// translated to GLSL ES 3.00 with naga, then tidied: props became constants holding their defaults (colours are linear RGB, as
// the original converts them); the per-node clock is T x speed; uv, size and pointer come from the atlas header;
// identifiers the header owns gained a trailing _; the premultiplied result is composited over a ground and dithered.
// ---- props (shaders.com defaults) ----
precision highp int;
const vec4 u_colorA = vec4(1.0, 1.0, 1.0, 1.0);
const vec4 u_colorB = vec4(0.0, 0.0, 0.0, 1.0);
const float u_scale = 1.5;
const float u_seed = 0.0;
const float u_frequency = 8.0;
const float u_speed = 1.0;
const float u_contrast = 0.0;
const float u_balance = 0.0;
// ---- ported code ----
struct final_Input {
    vec2 uv;
};

#define _vs2fs_location0 vec2(gl_FragCoord.x / R.x, 1.0 - gl_FragCoord.y / R.y) // top-left uv, like the WebGPU original

vec3 awMix(vec3 a, vec3 b, float wA, float wB, float sw) {
    return (((a * wA) + (b * wB)) / vec3(sw));
}

vec4 mixColors(vec4 colorA, vec4 colorB, float t) {
    float weightA = (colorA.w * (1.0 - t));
    float weightB = (colorB.w * t);
    float totalWeight = (weightA + weightB);
    float safeWeight = max(totalWeight, 0.001);
    vec3 _e14 = awMix(colorA.xyz, colorB.xyz, weightA, weightB, safeWeight);
    return vec4(_e14, totalWeight);
}

float noiseToneKColor(float noise01_, float contrast, float balance) {
    float k = clamp(((((noise01_ - 0.5) * (contrast + 1.0)) + 0.5) + balance), 0.0, 1.0);
    return (1.0 - k);
}

float signedToUnit(float v) {
    return ((v * 0.5) + 0.5);
}

uvec2 floatBitsToUint2_(vec2 v_1) {
    return floatBitsToUint(v_1);
}

vec2 hash22_(vec2 p) {
    uvec2 _e5 = floatBitsToUint2_((p * vec2(141421360.0, 2718281700.0)));
    uint h = (_e5.x ^ _e5.y);
    uvec2 prod = (uvec2(h, h) * uvec2(3141592653u, 1618033988u));
    return (vec2(float(prod.x), float(prod.y)) / vec2(4294967300.0));
}

float gaborGrain(vec2 p_1, vec2 i, float freq, float phase, float ox, float oy) {
    vec2 _e8 = hash22_((i + vec2(ox, oy)));
    return sin(((freq * dot(p_1, _e8)) + phase));
}

float gabor12_(vec2 p_2, float freq_1, float phase_1) {
    vec2 i_1 = floor(p_2);
    vec2 f0_ = (p_2 - i_1);
    vec2 f = ((f0_ * f0_) * (vec2(3.0) - (f0_ * 2.0)));
    float _e14 = gaborGrain(p_2, i_1, freq_1, phase_1, 0.0, 0.0);
    float _e17 = gaborGrain(p_2, i_1, freq_1, phase_1, 1.0, 0.0);
    float _e22 = gaborGrain(p_2, i_1, freq_1, phase_1, 0.0, 1.0);
    float _e25 = gaborGrain(p_2, i_1, freq_1, phase_1, 1.0, 1.0);
    return mix(mix(_e14, _e17, f.x), mix(_e22, _e25, f.x), f.y);
}

float aspectOf(vec2 viewport) {
    return (viewport.x / max(viewport.y, 1e-6));
}

vec2 aspectScaledDomain(vec2 uv_1, vec2 viewport_1, float scale, float seed) {
    float _e4 = aspectOf(viewport_1);
    vec2 aspectUV = vec2((uv_1.x * _e4), uv_1.y);
    return ((aspectUV * exp(scale)) + vec2(seed));
}

vec3 linearToSrgb(vec3 color) {
    vec3 a_1 = ((pow(color, vec3(0.41666)) * 1.055) - vec3(0.055));
    vec3 b_1 = (color * 12.92);
    bvec3 factor = lessThanEqual(color, vec3(0.0031308));
    return mix(a_1, b_1, factor);
}

vec3 tone_linear(vec3 color_1) {
    return vec3(color_1.x, color_1.y, color_1.z);
}

void scMain() {
    final_Input in_ = final_Input(_vs2fs_location0);
    vec2 uv = vec2(0.0);
    vec4 composed_0_ = vec4(0.0);
    uv = vec2(in_.uv.x, (1.0 - in_.uv.y));
    vec2 _e17 = uv;
    vec2 _e30 = aspectScaledDomain(_e17, R, u_scale, u_seed);
    float _e39 = gabor12_(_e30, u_frequency, (T * u_speed));
    float _e40 = signedToUnit(_e39);
    float _e49 = noiseToneKColor(_e40, u_contrast, u_balance);
    vec4 _e50 = mixColors(u_colorA, u_colorB, _e49);
    composed_0_ = _e50;
    vec4 _e52 = composed_0_;
    vec3 _e54 = tone_linear(_e52.xyz);
    vec3 _e55 = linearToSrgb(_e54);
    float _e57 = composed_0_.w;
    O = vec4(_e55, _e57);
    return;
}
// ---- adapter (atlas) ----
const vec3 SC_BG = vec3(0.07, 0.07, 0.08); // shows through transparent pixels
void main() {
  scMain();
  O = vec4(O.rgb + SC_BG * (1.0 - O.a), 1.0);
  O.rgb += (h1(gl_FragCoord.xy + fract(T) * 61.0) - 0.5) / 255.0;
}
