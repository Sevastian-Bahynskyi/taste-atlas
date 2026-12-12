// sc-scratches.frag · Fine hairline scratches, like a worn film or scratched surface. Prepend _common.glsl.
// Source: https://github.com/shader-effects-inc/shaders/tree/2ec1d92664475defd215d264ad9a2b66e91e0853/packages/core/src/shaders/Scratches (shaders.com, shaders-core 1.7.0)
// Original authors: Shader Effects Inc. and the shaders contributors · Licence: MIT, see ../LICENSES/shaders-com-MIT.txt.
// Changes: ported from the WGSL the repo's own tests snapshot for this component ((a) A/B two-color generator),
// translated to GLSL ES 3.00 with naga, then tidied: props became constants holding their defaults (colours are linear RGB, as
// the original converts them); the per-node clock is T x speed; uv, size and pointer come from the atlas header;
// identifiers the header owns gained a trailing _; the premultiplied result is composited over a ground and dithered.
// ---- props (shaders.com defaults) ----
precision highp int;
const vec4 u_colorA = vec4(1.0, 1.0, 1.0, 1.0);
const vec4 u_colorB = vec4(0.0, 0.0, 0.0, 1.0);
const float u_scale = 2.0;
const float u_seed = 0.0;
const float u_speed = 1.0;
const float u_thickness = 1.0;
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

uvec2 floatBitsToUint2_(vec2 v) {
    return floatBitsToUint(v);
}

float hash12_(vec2 p) {
    uvec2 _e5 = floatBitsToUint2_((p * vec2(141421360.0, 2718281700.0)));
    return (float(((_e5.x ^ _e5.y) * 3141592653u)) / 4294967300.0);
}

float scratchOne(vec2 uv_1, float f, float time, float thickness) {
    vec2 u2_ = vec2(0.0);
    float x = 0.0;
    vec2 seed0_ = floor(uv_1);
    vec2 lo = (uv_1 - seed0_);
    float sx = floor((sin((seed0_.x * 51024.0)) * 3104.0));
    float sy = floor((sin((seed0_.y * 1324.0)) * 554.0));
    float ss = (sx + sy);
    u2_ = ((lo * 2.0) - vec2(1.0));
    vec2 _e27 = u2_;
    float _e31 = u2_.y;
    float _e34 = u2_.x;
    u2_ = ((_e27 * cos(ss)) + (vec2(-(_e31), _e34) * sin(ss)));
    vec2 _e39 = u2_;
    u2_ = (_e39 + vec2(sin((sx - sy))));
    vec2 _e44 = u2_;
    u2_ = ((_e44 * 0.5) + vec2(0.5));
    float _e51 = u2_.y;
    float _e57 = u2_.y;
    float sVal = ((sin((sx + (_e51 * 3.1415927))) + sin((sy + (_e57 * 3.1415927)))) * 0.2);
    float _e66 = u2_.x;
    x = abs(((_e66 - 0.5) + sVal));
    float _e73 = x;
    x = (0.5 - (_e73 * (f / thickness)));
    float _e78 = x;
    float _e79 = fwidth(_e78);
    float _e84 = x;
    x = (smoothstep(-2.0, ((_e79 * 1.5) + 16.0), _e84) * 12.0);
    float _e88 = hash12_(seed0_);
    float pulse = ((sin((time + (_e88 * 6.2831855))) * 0.5) + 0.5);
    float _e97 = x;
    float _e99 = u2_.y;
    return ((_e97 * _e99) * pulse);
}

float scratches12_(vec2 uv_2, float time_1, float thickness_1) {
    float scratches = 0.0;
    vec2 p_1 = vec2(0.0);
    int i = 0;
    p_1 = vec2(uv_2.x, uv_2.y);
    vec2 _e10 = fwidth(uv_2);
    float f_1 = (1.0 / length(_e10));
    bool loop_init = true;
    while(true) {
        if (!loop_init) {
            int _e41 = i;
            i = (_e41 + 1);
        }
        loop_init = false;
        int _e15 = i;
        if ((_e15 < 8)) {
        } else {
            break;
        }
        {
            float _e18 = scratches;
            vec2 _e19 = p_1;
            float _e20 = scratchOne(_e19, f_1, time_1, thickness_1);
            scratches = max(_e18, _e20);
            float _e23 = p_1.x;
            float _e25 = p_1.y;
            float _e30 = p_1.x;
            float _e34 = p_1.y;
            p_1 = (vec2((_e23 + (_e25 * 0.7)), ((_e30 * -0.7) + _e34)) - vec2(12.31));
        }
    }
    float _e43 = scratches;
    return _e43;
}

vec2 rawAspectScaledDomain(vec2 uv_3, vec2 viewport, float scale, float seed) {
    float aspect = (viewport.x / viewport.y);
    vec2 aspectUV = vec2((uv_3.x * aspect), uv_3.y);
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
    vec2 _e30 = rawAspectScaledDomain(_e17, R, u_scale, u_seed);
    float _e39 = scratches12_(_e30, (T * u_speed), u_thickness);
    float _e42 = noiseToneKColor(_e39, 0.0, 0.0);
    vec4 _e43 = mixColors(u_colorA, u_colorB, _e42);
    composed_0_ = _e43;
    vec4 _e45 = composed_0_;
    vec3 _e47 = tone_linear(_e45.xyz);
    vec3 _e48 = linearToSrgb(_e47);
    float _e50 = composed_0_.w;
    O = vec4(_e48, _e50);
    return;
}
// ---- adapter (atlas) ----
const vec3 SC_BG = vec3(0.07, 0.07, 0.08); // shows through transparent pixels
void main() {
  scMain();
  O = vec4(O.rgb + SC_BG * (1.0 - O.a), 1.0);
  O.rgb += (h1(gl_FragCoord.xy + fract(T) * 61.0) - 0.5) / 255.0;
}
