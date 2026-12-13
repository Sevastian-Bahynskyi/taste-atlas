// sc-satin.frag · Flowing satin — a draped cloth of soft rippling folds lit like real fabric: a highlight streaked along the weave, a velvet sheen on the fold flanks and creases falling into shadow, swaying gently in a breeze. Prepend _common.glsl.
// Source: https://github.com/shader-effects-inc/shaders/tree/2ec1d92664475defd215d264ad9a2b66e91e0853/packages/core/src/shaders/Satin (shaders.com, shaders-core 1.7.0)
// Original authors: Shader Effects Inc. and the shaders contributors · Licence: MIT, see ../LICENSES/shaders-com-MIT.txt.
// Changes: ported from the WGSL the repo's own tests snapshot for this component ((a) analytic draped-cloth generator),
// translated to GLSL ES 3.00 with naga, then tidied: props became constants holding their defaults (colours are linear RGB, as
// the original converts them); the per-node clock is T x speed; uv, size and pointer come from the atlas header;
// identifiers the header owns gained a trailing _; the premultiplied result is composited over a ground and dithered.
// ---- props (shaders.com defaults) ----
precision highp int;
const float u_foldDepth = 0.5;
const float u_seed = 0.0;
const float u_foldDirection = 90.0;
const float u_speed = 1.0;
const float u_breeze = 0.4;
const float u_pinning = 0.6;
const float u_foldWidth = 0.14;
const float u_fiberAngle = 90.0;
const float u_weave = 0.1;
const float u_lightAngle = 215.0;
const float u_fill = 0.35;
const float u_gloss = 0.1;
const float u_anisotropy = 0.7;
const vec4 u_color = vec4(0.484854, 0.043739, 0.058483, 1.0);
const vec4 u_highlightColor = vec4(0.477598, 0.146781, 0.199395, 1.0);
const float u_bloom = 0.5;
const float u_sheen = 0.5;
// ---- ported code ----
struct TangentFrame {
    vec3 tangent;
    vec3 bitangent;
};
struct WardSpecularInput {
    vec3 normal;
    vec3 tangent;
    vec3 light;
    vec3 view;
    float alphaAlong;
    float alphaAcross;
};
struct final_Input {
    vec2 uv;
};

#define _vs2fs_location0 vec2(gl_FragCoord.x / R.x, 1.0 - gl_FragCoord.y / R.y) // top-left uv, like the WebGPU original

vec3 nudgeNormal(vec3 n, float dx, float dy) {
    return normalize(vec3((n.x + dx), (n.y + dy), n.z));
}

float mxFade(float t) {
    return (((t * t) * t) * ((t * ((t * 6.0) - 15.0)) + 10.0));
}

uint mxRotl32_(uint x, int k) {
    return ((x << uint(k)) | (x >> uint((32 - k))));
}

uint mxBjfinal(uint a0_, uint b0_, uint c0_) {
    uint a = 0u;
    uint b = 0u;
    uint c = 0u;
    a = a0_;
    b = b0_;
    c = c0_;
    uint _e6 = c;
    uint _e7 = b;
    c = (_e6 ^ _e7);
    uint _e9 = c;
    uint _e10 = b;
    uint _e12 = mxRotl32_(_e10, 14);
    c = (_e9 - _e12);
    uint _e14 = a;
    uint _e15 = c;
    a = (_e14 ^ _e15);
    uint _e17 = a;
    uint _e18 = c;
    uint _e20 = mxRotl32_(_e18, 11);
    a = (_e17 - _e20);
    uint _e22 = b;
    uint _e23 = a;
    b = (_e22 ^ _e23);
    uint _e25 = b;
    uint _e26 = a;
    uint _e28 = mxRotl32_(_e26, 25);
    b = (_e25 - _e28);
    uint _e30 = c;
    uint _e31 = b;
    c = (_e30 ^ _e31);
    uint _e33 = c;
    uint _e34 = b;
    uint _e36 = mxRotl32_(_e34, 16);
    c = (_e33 - _e36);
    uint _e38 = a;
    uint _e39 = c;
    a = (_e38 ^ _e39);
    uint _e41 = a;
    uint _e42 = c;
    uint _e44 = mxRotl32_(_e42, 4);
    a = (_e41 - _e44);
    uint _e46 = b;
    uint _e47 = a;
    b = (_e46 ^ _e47);
    uint _e49 = b;
    uint _e50 = a;
    uint _e52 = mxRotl32_(_e50, 14);
    b = (_e49 - _e52);
    uint _e54 = c;
    uint _e55 = b;
    c = (_e54 ^ _e55);
    uint _e57 = c;
    uint _e58 = b;
    uint _e60 = mxRotl32_(_e58, 24);
    c = (_e57 - _e60);
    uint _e62 = c;
    return _e62;
}

uint mxHashInt1_(int x_1, int y) {
    uint a_1 = (3735928580u + uint(x_1));
    uint b_1 = (3735928580u + uint(y));
    uint _e7 = mxBjfinal(a_1, b_1, 3735928580u);
    return _e7;
}

float mxGradientFloat2_(uint hash, float x_2, float y_1) {
    uint h = (hash & 7u);
    float u = ((h < 4u) ? x_2 : y_1);
    float v_1 = (2.0 * ((h < 4u) ? y_1 : x_2));
    float uu = (((h & 1u) != 0u) ? -(u) : u);
    float vv = (((h & 2u) != 0u) ? -(v_1) : v_1);
    return (uu + vv);
}

float mxBilerp(float v0_, float v1_, float v2_, float v3_, float s, float t_1) {
    float s1_ = (1.0 - s);
    return (((1.0 - t_1) * ((v0_ * s1_) + (v1_ * s))) + (t_1 * ((v2_ * s1_) + (v3_ * s))));
}

float mxGradientScale2d(float v) {
    return (0.6616 * v);
}

float mxPerlinNoiseFloat2_(vec2 p) {
    int X = int(floor(p.x));
    int Y = int(floor(p.y));
    float fx = (p.x - float(X));
    float fy = (p.y - float(Y));
    float _e13 = mxFade(fx);
    float _e14 = mxFade(fy);
    uint _e15 = mxHashInt1_(X, Y);
    float _e16 = mxGradientFloat2_(_e15, fx, fy);
    uint _e19 = mxHashInt1_((X + 1), Y);
    float _e22 = mxGradientFloat2_(_e19, (fx - 1.0), fy);
    uint _e25 = mxHashInt1_(X, (Y + 1));
    float _e28 = mxGradientFloat2_(_e25, fx, (fy - 1.0));
    uint _e33 = mxHashInt1_((X + 1), (Y + 1));
    float _e38 = mxGradientFloat2_(_e33, (fx - 1.0), (fy - 1.0));
    float _e39 = mxBilerp(_e16, _e22, _e28, _e38, _e13, _e14);
    float _e40 = mxGradientScale2d(_e39);
    return _e40;
}

float mxNoiseFloat2_(vec2 p_1) {
    float _e1 = mxPerlinNoiseFloat2_(p_1);
    return _e1;
}

vec3 perspectiveViewRay(vec2 uv_1, float aspect, float fov) {
    return normalize(vec3((((uv_1.x - 0.5) * aspect) * fov), ((uv_1.y - 0.5) * fov), 1.0));
}

vec3 tonemapNeutral(vec3 color) {
    vec3 c_1 = vec3(0.0);
    vec3 col = max(color, vec3(0.0));
    float x_3 = min(col.x, min(col.y, col.z));
    float offset = ((x_3 < 0.08) ? (x_3 - ((6.25 * x_3) * x_3)) : 0.04);
    c_1 = (col - vec3(offset));
    float _e20 = c_1.x;
    float _e22 = c_1.y;
    float _e24 = c_1.z;
    float peak = max(_e20, max(_e22, _e24));
    if ((peak < 0.76)) {
        vec3 _e29 = c_1;
        return _e29;
    }
    float newPeak = (1.0 - (0.0576 / ((peak + 0.24) - 0.76)));
    vec3 _e38 = c_1;
    c_1 = (_e38 * (newPeak / peak));
    float g = (1.0 - (1.0 / ((0.15 * (peak - newPeak)) + 1.0)));
    vec3 _e50 = c_1;
    return mix(_e50, vec3(newPeak), g);
}

TangentFrame orthonormalTangentFrame(vec3 normal, vec3 dir) {
    vec3 T3_ = normalize((dir - (normal * dot(normal, dir))));
    vec3 B3_ = vec3(((normal.y * T3_.z) - (normal.z * T3_.y)), ((normal.z * T3_.x) - (normal.x * T3_.z)), ((normal.x * T3_.y) - (normal.y * T3_.x)));
    return TangentFrame(T3_, B3_);
}

float wardAnisotropicSpecular(WardSpecularInput p_2) {
    TangentFrame _e3 = orthonormalTangentFrame(p_2.normal, p_2.tangent);
    vec3 H = normalize((p_2.light - p_2.view));
    float hT = dot(H, _e3.tangent);
    float hB = dot(H, _e3.bitangent);
    float hN = clamp(abs(dot(H, p_2.normal)), 0.0001, 1.0);
    float aT = max(p_2.alphaAlong, 0.0001);
    float aB = max(p_2.alphaAcross, 0.0001);
    float expo = ((((hT / aT) * (hT / aT)) + ((hB / aB) * (hB / aB))) / ((hN + 1.0) * 0.5));
    return exp((expo * -1.0));
}

vec3 linearToSrgb(vec3 color_1) {
    vec3 a_2 = ((pow(color_1, vec3(0.41666)) * 1.055) - vec3(0.055));
    vec3 b_2 = (color_1 * 12.92);
    bvec3 factor = lessThanEqual(color_1, vec3(0.0031308));
    return mix(a_2, b_2, factor);
}

vec3 tone_linear(vec3 color_2) {
    return vec3(color_2.x, color_2.y, color_2.z);
}

void scMain() {
    final_Input in_ = final_Input(_vs2fs_location0);
    vec2 uv = vec2(0.0);
    vec4 composed_264_ = vec4(0.0);
    uv = vec2(in_.uv.x, (1.0 - in_.uv.y));
    float fold0H_5_ = (u_foldDepth * mix(0.35, 1.0, fract((sin(((u_seed + 0.37) * 39.425)) * 43758.547))));
    float aspect_8_ = (R.x / R.y);
    float _e41 = uv.x;
    float _e46 = uv.y;
    vec2 q_7_ = vec2(((_e41 - 0.5) * aspect_8_), (_e46 - 0.5));
    vec2 drapeT_9_ = vec2(cos((u_foldDirection * 0.017453292)), sin((u_foldDirection * 0.017453292)));
    float along_6_ = dot((q_7_ + vec2(0.004, 0.0)), drapeT_9_);
    float alongExtent_10_ = ((abs(drapeT_9_.x) * aspect_8_) + abs(drapeT_9_.y));
    float fold0Ph_11_ = (fract((sin(((u_seed + 0.37) * 94.673)) * 43758.547)) * 6.2831855);
    float satinTime_12_ = (T * u_speed);
    vec2 drapeP_17_ = vec2(-(drapeT_9_.y), drapeT_9_.x);
    float across_16_ = dot((q_7_ + vec2(0.004, 0.0)), drapeP_17_);
    float spread_20_ = (((abs(drapeP_17_.x) * aspect_8_) + abs(drapeP_17_.y)) * 1.1);
    float fold0Off_19_ = ((spread_20_ * -0.42857143) + (((fract((sin(((u_seed + 0.37) * 12.9898)) * 43758.547)) - 0.5) * 0.8) * (spread_20_ / 7.0)));
    float breeze_21_ = u_breeze;
    float hang_23_ = clamp(((along_6_ / alongExtent_10_) + 0.5), 0.0, 1.0);
    float pinning_24_ = u_pinning;
    float free_22_ = mix(1.0, hang_23_, pinning_24_);
    float spine_18_ = ((fold0Off_19_ + (((((sin((((((along_6_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold0Ph_11_ * 1.0))) * 0.045) + (sin((((((along_6_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold0Ph_11_ * 2.0))) * 0.018)) + (sin((((((along_6_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold0Ph_11_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_22_)) + ((sin(((satinTime_12_ * 0.7) + fold0Ph_11_)) * (breeze_21_ * 0.08)) * free_22_));
    float fold0W_25_ = (u_foldWidth * mix(0.6, 1.5, fract((sin(((u_seed + 0.37) * 78.233)) * 43758.547))));
    float open_26_ = mix(1.0, mix(0.7, 1.2, hang_23_), pinning_24_);
    float foldD_15_ = ((across_16_ - spine_18_) / (fold0W_25_ * open_26_));
    float foldD2_14_ = (foldD_15_ * foldD_15_);
    float profile_13_ = exp(-((mix(foldD2_14_, (foldD2_14_ * foldD2_14_), 0.7) * 2.0)));
    float fold1H_27_ = (u_foldDepth * mix(0.35, 1.0, fract((sin(((u_seed + 32.07) * 39.425)) * 43758.547))));
    float fold1Ph_28_ = (fract((sin(((u_seed + 32.07) * 94.673)) * 43758.547)) * 6.2831855);
    float fold1Off_33_ = ((spread_20_ * -0.2857143) + (((fract((sin(((u_seed + 32.07) * 12.9898)) * 43758.547)) - 0.5) * 0.8) * (spread_20_ / 7.0)));
    float spine_32_ = ((fold1Off_33_ + (((((sin((((((along_6_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold1Ph_28_ * 1.0))) * 0.045) + (sin((((((along_6_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold1Ph_28_ * 2.0))) * 0.018)) + (sin((((((along_6_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold1Ph_28_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_22_)) + ((sin(((satinTime_12_ * 0.7) + fold1Ph_28_)) * (breeze_21_ * 0.08)) * free_22_));
    float fold1W_34_ = (u_foldWidth * mix(0.6, 1.5, fract((sin(((u_seed + 32.07) * 78.233)) * 43758.547))));
    float foldD_31_ = ((across_16_ - spine_32_) / (fold1W_34_ * open_26_));
    float foldD2_30_ = (foldD_31_ * foldD_31_);
    float profile_29_ = exp(-((mix(foldD2_30_, (foldD2_30_ * foldD2_30_), 0.7) * 2.0)));
    float fold2H_35_ = (u_foldDepth * mix(0.35, 1.0, fract((sin(((u_seed + 63.77) * 39.425)) * 43758.547))));
    float fold2Ph_36_ = (fract((sin(((u_seed + 63.77) * 94.673)) * 43758.547)) * 6.2831855);
    float fold2Off_41_ = ((spread_20_ * -0.14285715) + (((fract((sin(((u_seed + 63.77) * 12.9898)) * 43758.547)) - 0.5) * 0.8) * (spread_20_ / 7.0)));
    float spine_40_ = ((fold2Off_41_ + (((((sin((((((along_6_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold2Ph_36_ * 1.0))) * 0.045) + (sin((((((along_6_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold2Ph_36_ * 2.0))) * 0.018)) + (sin((((((along_6_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold2Ph_36_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_22_)) + ((sin(((satinTime_12_ * 0.7) + fold2Ph_36_)) * (breeze_21_ * 0.08)) * free_22_));
    float fold2W_42_ = (u_foldWidth * mix(0.6, 1.5, fract((sin(((u_seed + 63.77) * 78.233)) * 43758.547))));
    float foldD_39_ = ((across_16_ - spine_40_) / (fold2W_42_ * open_26_));
    float foldD2_38_ = (foldD_39_ * foldD_39_);
    float profile_37_ = exp(-((mix(foldD2_38_, (foldD2_38_ * foldD2_38_), 0.7) * 2.0)));
    float fold3H_43_ = (u_foldDepth * mix(0.35, 1.0, fract((sin(((u_seed + 95.47) * 39.425)) * 43758.547))));
    float fold3Ph_44_ = (fract((sin(((u_seed + 95.47) * 94.673)) * 43758.547)) * 6.2831855);
    float fold3Off_49_ = ((spread_20_ * 0.0) + (((fract((sin(((u_seed + 95.47) * 12.9898)) * 43758.547)) - 0.5) * 0.8) * (spread_20_ / 7.0)));
    float spine_48_ = ((fold3Off_49_ + (((((sin((((((along_6_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold3Ph_44_ * 1.0))) * 0.045) + (sin((((((along_6_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold3Ph_44_ * 2.0))) * 0.018)) + (sin((((((along_6_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold3Ph_44_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_22_)) + ((sin(((satinTime_12_ * 0.7) + fold3Ph_44_)) * (breeze_21_ * 0.08)) * free_22_));
    float fold3W_50_ = (u_foldWidth * mix(0.6, 1.5, fract((sin(((u_seed + 95.47) * 78.233)) * 43758.547))));
    float foldD_47_ = ((across_16_ - spine_48_) / (fold3W_50_ * open_26_));
    float foldD2_46_ = (foldD_47_ * foldD_47_);
    float profile_45_ = exp(-((mix(foldD2_46_, (foldD2_46_ * foldD2_46_), 0.7) * 2.0)));
    float fold4H_51_ = (u_foldDepth * mix(0.35, 1.0, fract((sin(((u_seed + 127.17) * 39.425)) * 43758.547))));
    float fold4Ph_52_ = (fract((sin(((u_seed + 127.17) * 94.673)) * 43758.547)) * 6.2831855);
    float fold4Off_57_ = ((spread_20_ * 0.14285715) + (((fract((sin(((u_seed + 127.17) * 12.9898)) * 43758.547)) - 0.5) * 0.8) * (spread_20_ / 7.0)));
    float spine_56_ = ((fold4Off_57_ + (((((sin((((((along_6_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold4Ph_52_ * 1.0))) * 0.045) + (sin((((((along_6_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold4Ph_52_ * 2.0))) * 0.018)) + (sin((((((along_6_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold4Ph_52_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_22_)) + ((sin(((satinTime_12_ * 0.7) + fold4Ph_52_)) * (breeze_21_ * 0.08)) * free_22_));
    float fold4W_58_ = (u_foldWidth * mix(0.6, 1.5, fract((sin(((u_seed + 127.17) * 78.233)) * 43758.547))));
    float foldD_55_ = ((across_16_ - spine_56_) / (fold4W_58_ * open_26_));
    float foldD2_54_ = (foldD_55_ * foldD_55_);
    float profile_53_ = exp(-((mix(foldD2_54_, (foldD2_54_ * foldD2_54_), 0.7) * 2.0)));
    float fold5H_59_ = (u_foldDepth * mix(0.35, 1.0, fract((sin(((u_seed + 158.87) * 39.425)) * 43758.547))));
    float fold5Ph_60_ = (fract((sin(((u_seed + 158.87) * 94.673)) * 43758.547)) * 6.2831855);
    float fold5Off_65_ = ((spread_20_ * 0.2857143) + (((fract((sin(((u_seed + 158.87) * 12.9898)) * 43758.547)) - 0.5) * 0.8) * (spread_20_ / 7.0)));
    float spine_64_ = ((fold5Off_65_ + (((((sin((((((along_6_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold5Ph_60_ * 1.0))) * 0.045) + (sin((((((along_6_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold5Ph_60_ * 2.0))) * 0.018)) + (sin((((((along_6_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold5Ph_60_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_22_)) + ((sin(((satinTime_12_ * 0.7) + fold5Ph_60_)) * (breeze_21_ * 0.08)) * free_22_));
    float fold5W_66_ = (u_foldWidth * mix(0.6, 1.5, fract((sin(((u_seed + 158.87) * 78.233)) * 43758.547))));
    float foldD_63_ = ((across_16_ - spine_64_) / (fold5W_66_ * open_26_));
    float foldD2_62_ = (foldD_63_ * foldD_63_);
    float profile_61_ = exp(-((mix(foldD2_62_, (foldD2_62_ * foldD2_62_), 0.7) * 2.0)));
    float fold6H_67_ = (u_foldDepth * mix(0.35, 1.0, fract((sin(((u_seed + 190.57) * 39.425)) * 43758.547))));
    float fold6Ph_68_ = (fract((sin(((u_seed + 190.57) * 94.673)) * 43758.547)) * 6.2831855);
    float fold6Off_73_ = ((spread_20_ * 0.42857143) + (((fract((sin(((u_seed + 190.57) * 12.9898)) * 43758.547)) - 0.5) * 0.8) * (spread_20_ / 7.0)));
    float spine_72_ = ((fold6Off_73_ + (((((sin((((((along_6_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold6Ph_68_ * 1.0))) * 0.045) + (sin((((((along_6_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold6Ph_68_ * 2.0))) * 0.018)) + (sin((((((along_6_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold6Ph_68_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_22_)) + ((sin(((satinTime_12_ * 0.7) + fold6Ph_68_)) * (breeze_21_ * 0.08)) * free_22_));
    float fold6W_74_ = (u_foldWidth * mix(0.6, 1.5, fract((sin(((u_seed + 190.57) * 78.233)) * 43758.547))));
    float foldD_71_ = ((across_16_ - spine_72_) / (fold6W_74_ * open_26_));
    float foldD2_70_ = (foldD_71_ * foldD_71_);
    float profile_69_ = exp(-((mix(foldD2_70_, (foldD2_70_ * foldD2_70_), 0.7) * 2.0)));
    float clothPx_4_ = ((((((((fold0H_5_ * (0.7 + (sin((((((along_6_ / alongExtent_10_) + 0.5) * 2.4) + fold0Ph_11_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_13_) + ((fold1H_27_ * (0.7 + (sin((((((along_6_ / alongExtent_10_) + 0.5) * 2.4) + fold1Ph_28_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_29_)) + ((fold2H_35_ * (0.7 + (sin((((((along_6_ / alongExtent_10_) + 0.5) * 2.4) + fold2Ph_36_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_37_)) + ((fold3H_43_ * (0.7 + (sin((((((along_6_ / alongExtent_10_) + 0.5) * 2.4) + fold3Ph_44_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_45_)) + ((fold4H_51_ * (0.7 + (sin((((((along_6_ / alongExtent_10_) + 0.5) * 2.4) + fold4Ph_52_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_53_)) + ((fold5H_59_ * (0.7 + (sin((((((along_6_ / alongExtent_10_) + 0.5) * 2.4) + fold5Ph_60_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_61_)) + ((fold6H_67_ * (0.7 + (sin((((((along_6_ / alongExtent_10_) + 0.5) * 2.4) + fold6Ph_68_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_69_));
    float along_76_ = dot((q_7_ - vec2(0.004, 0.0)), drapeT_9_);
    float across_80_ = dot((q_7_ - vec2(0.004, 0.0)), drapeP_17_);
    float hang_83_ = clamp(((along_76_ / alongExtent_10_) + 0.5), 0.0, 1.0);
    float free_82_ = mix(1.0, hang_83_, pinning_24_);
    float spine_81_ = ((fold0Off_19_ + (((((sin((((((along_76_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold0Ph_11_ * 1.0))) * 0.045) + (sin((((((along_76_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold0Ph_11_ * 2.0))) * 0.018)) + (sin((((((along_76_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold0Ph_11_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_82_)) + ((sin(((satinTime_12_ * 0.7) + fold0Ph_11_)) * (breeze_21_ * 0.08)) * free_82_));
    float open_84_ = mix(1.0, mix(0.7, 1.2, hang_83_), pinning_24_);
    float foldD_79_ = ((across_80_ - spine_81_) / (fold0W_25_ * open_84_));
    float foldD2_78_ = (foldD_79_ * foldD_79_);
    float profile_77_ = exp(-((mix(foldD2_78_, (foldD2_78_ * foldD2_78_), 0.7) * 2.0)));
    float spine_88_ = ((fold1Off_33_ + (((((sin((((((along_76_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold1Ph_28_ * 1.0))) * 0.045) + (sin((((((along_76_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold1Ph_28_ * 2.0))) * 0.018)) + (sin((((((along_76_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold1Ph_28_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_82_)) + ((sin(((satinTime_12_ * 0.7) + fold1Ph_28_)) * (breeze_21_ * 0.08)) * free_82_));
    float foldD_87_ = ((across_80_ - spine_88_) / (fold1W_34_ * open_84_));
    float foldD2_86_ = (foldD_87_ * foldD_87_);
    float profile_85_ = exp(-((mix(foldD2_86_, (foldD2_86_ * foldD2_86_), 0.7) * 2.0)));
    float spine_92_ = ((fold2Off_41_ + (((((sin((((((along_76_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold2Ph_36_ * 1.0))) * 0.045) + (sin((((((along_76_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold2Ph_36_ * 2.0))) * 0.018)) + (sin((((((along_76_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold2Ph_36_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_82_)) + ((sin(((satinTime_12_ * 0.7) + fold2Ph_36_)) * (breeze_21_ * 0.08)) * free_82_));
    float foldD_91_ = ((across_80_ - spine_92_) / (fold2W_42_ * open_84_));
    float foldD2_90_ = (foldD_91_ * foldD_91_);
    float profile_89_ = exp(-((mix(foldD2_90_, (foldD2_90_ * foldD2_90_), 0.7) * 2.0)));
    float spine_96_ = ((fold3Off_49_ + (((((sin((((((along_76_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold3Ph_44_ * 1.0))) * 0.045) + (sin((((((along_76_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold3Ph_44_ * 2.0))) * 0.018)) + (sin((((((along_76_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold3Ph_44_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_82_)) + ((sin(((satinTime_12_ * 0.7) + fold3Ph_44_)) * (breeze_21_ * 0.08)) * free_82_));
    float foldD_95_ = ((across_80_ - spine_96_) / (fold3W_50_ * open_84_));
    float foldD2_94_ = (foldD_95_ * foldD_95_);
    float profile_93_ = exp(-((mix(foldD2_94_, (foldD2_94_ * foldD2_94_), 0.7) * 2.0)));
    float spine_100_ = ((fold4Off_57_ + (((((sin((((((along_76_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold4Ph_52_ * 1.0))) * 0.045) + (sin((((((along_76_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold4Ph_52_ * 2.0))) * 0.018)) + (sin((((((along_76_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold4Ph_52_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_82_)) + ((sin(((satinTime_12_ * 0.7) + fold4Ph_52_)) * (breeze_21_ * 0.08)) * free_82_));
    float foldD_99_ = ((across_80_ - spine_100_) / (fold4W_58_ * open_84_));
    float foldD2_98_ = (foldD_99_ * foldD_99_);
    float profile_97_ = exp(-((mix(foldD2_98_, (foldD2_98_ * foldD2_98_), 0.7) * 2.0)));
    float spine_104_ = ((fold5Off_65_ + (((((sin((((((along_76_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold5Ph_60_ * 1.0))) * 0.045) + (sin((((((along_76_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold5Ph_60_ * 2.0))) * 0.018)) + (sin((((((along_76_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold5Ph_60_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_82_)) + ((sin(((satinTime_12_ * 0.7) + fold5Ph_60_)) * (breeze_21_ * 0.08)) * free_82_));
    float foldD_103_ = ((across_80_ - spine_104_) / (fold5W_66_ * open_84_));
    float foldD2_102_ = (foldD_103_ * foldD_103_);
    float profile_101_ = exp(-((mix(foldD2_102_, (foldD2_102_ * foldD2_102_), 0.7) * 2.0)));
    float spine_108_ = ((fold6Off_73_ + (((((sin((((((along_76_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold6Ph_68_ * 1.0))) * 0.045) + (sin((((((along_76_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold6Ph_68_ * 2.0))) * 0.018)) + (sin((((((along_76_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold6Ph_68_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_82_)) + ((sin(((satinTime_12_ * 0.7) + fold6Ph_68_)) * (breeze_21_ * 0.08)) * free_82_));
    float foldD_107_ = ((across_80_ - spine_108_) / (fold6W_74_ * open_84_));
    float foldD2_106_ = (foldD_107_ * foldD_107_);
    float profile_105_ = exp(-((mix(foldD2_106_, (foldD2_106_ * foldD2_106_), 0.7) * 2.0)));
    float clothMx_75_ = ((((((((fold0H_5_ * (0.7 + (sin((((((along_76_ / alongExtent_10_) + 0.5) * 2.4) + fold0Ph_11_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_77_) + ((fold1H_27_ * (0.7 + (sin((((((along_76_ / alongExtent_10_) + 0.5) * 2.4) + fold1Ph_28_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_85_)) + ((fold2H_35_ * (0.7 + (sin((((((along_76_ / alongExtent_10_) + 0.5) * 2.4) + fold2Ph_36_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_89_)) + ((fold3H_43_ * (0.7 + (sin((((((along_76_ / alongExtent_10_) + 0.5) * 2.4) + fold3Ph_44_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_93_)) + ((fold4H_51_ * (0.7 + (sin((((((along_76_ / alongExtent_10_) + 0.5) * 2.4) + fold4Ph_52_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_97_)) + ((fold5H_59_ * (0.7 + (sin((((((along_76_ / alongExtent_10_) + 0.5) * 2.4) + fold5Ph_60_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_101_)) + ((fold6H_67_ * (0.7 + (sin((((((along_76_ / alongExtent_10_) + 0.5) * 2.4) + fold6Ph_68_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_105_));
    float clothX_3_ = ((clothPx_4_ - clothMx_75_) / 0.008);
    float along_111_ = dot((q_7_ + vec2(0.0, 0.004)), drapeT_9_);
    float across_115_ = dot((q_7_ + vec2(0.0, 0.004)), drapeP_17_);
    float hang_118_ = clamp(((along_111_ / alongExtent_10_) + 0.5), 0.0, 1.0);
    float free_117_ = mix(1.0, hang_118_, pinning_24_);
    float spine_116_ = ((fold0Off_19_ + (((((sin((((((along_111_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold0Ph_11_ * 1.0))) * 0.045) + (sin((((((along_111_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold0Ph_11_ * 2.0))) * 0.018)) + (sin((((((along_111_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold0Ph_11_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_117_)) + ((sin(((satinTime_12_ * 0.7) + fold0Ph_11_)) * (breeze_21_ * 0.08)) * free_117_));
    float open_119_ = mix(1.0, mix(0.7, 1.2, hang_118_), pinning_24_);
    float foldD_114_ = ((across_115_ - spine_116_) / (fold0W_25_ * open_119_));
    float foldD2_113_ = (foldD_114_ * foldD_114_);
    float profile_112_ = exp(-((mix(foldD2_113_, (foldD2_113_ * foldD2_113_), 0.7) * 2.0)));
    float spine_123_ = ((fold1Off_33_ + (((((sin((((((along_111_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold1Ph_28_ * 1.0))) * 0.045) + (sin((((((along_111_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold1Ph_28_ * 2.0))) * 0.018)) + (sin((((((along_111_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold1Ph_28_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_117_)) + ((sin(((satinTime_12_ * 0.7) + fold1Ph_28_)) * (breeze_21_ * 0.08)) * free_117_));
    float foldD_122_ = ((across_115_ - spine_123_) / (fold1W_34_ * open_119_));
    float foldD2_121_ = (foldD_122_ * foldD_122_);
    float profile_120_ = exp(-((mix(foldD2_121_, (foldD2_121_ * foldD2_121_), 0.7) * 2.0)));
    float spine_127_ = ((fold2Off_41_ + (((((sin((((((along_111_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold2Ph_36_ * 1.0))) * 0.045) + (sin((((((along_111_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold2Ph_36_ * 2.0))) * 0.018)) + (sin((((((along_111_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold2Ph_36_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_117_)) + ((sin(((satinTime_12_ * 0.7) + fold2Ph_36_)) * (breeze_21_ * 0.08)) * free_117_));
    float foldD_126_ = ((across_115_ - spine_127_) / (fold2W_42_ * open_119_));
    float foldD2_125_ = (foldD_126_ * foldD_126_);
    float profile_124_ = exp(-((mix(foldD2_125_, (foldD2_125_ * foldD2_125_), 0.7) * 2.0)));
    float spine_131_ = ((fold3Off_49_ + (((((sin((((((along_111_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold3Ph_44_ * 1.0))) * 0.045) + (sin((((((along_111_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold3Ph_44_ * 2.0))) * 0.018)) + (sin((((((along_111_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold3Ph_44_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_117_)) + ((sin(((satinTime_12_ * 0.7) + fold3Ph_44_)) * (breeze_21_ * 0.08)) * free_117_));
    float foldD_130_ = ((across_115_ - spine_131_) / (fold3W_50_ * open_119_));
    float foldD2_129_ = (foldD_130_ * foldD_130_);
    float profile_128_ = exp(-((mix(foldD2_129_, (foldD2_129_ * foldD2_129_), 0.7) * 2.0)));
    float spine_135_ = ((fold4Off_57_ + (((((sin((((((along_111_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold4Ph_52_ * 1.0))) * 0.045) + (sin((((((along_111_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold4Ph_52_ * 2.0))) * 0.018)) + (sin((((((along_111_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold4Ph_52_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_117_)) + ((sin(((satinTime_12_ * 0.7) + fold4Ph_52_)) * (breeze_21_ * 0.08)) * free_117_));
    float foldD_134_ = ((across_115_ - spine_135_) / (fold4W_58_ * open_119_));
    float foldD2_133_ = (foldD_134_ * foldD_134_);
    float profile_132_ = exp(-((mix(foldD2_133_, (foldD2_133_ * foldD2_133_), 0.7) * 2.0)));
    float spine_139_ = ((fold5Off_65_ + (((((sin((((((along_111_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold5Ph_60_ * 1.0))) * 0.045) + (sin((((((along_111_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold5Ph_60_ * 2.0))) * 0.018)) + (sin((((((along_111_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold5Ph_60_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_117_)) + ((sin(((satinTime_12_ * 0.7) + fold5Ph_60_)) * (breeze_21_ * 0.08)) * free_117_));
    float foldD_138_ = ((across_115_ - spine_139_) / (fold5W_66_ * open_119_));
    float foldD2_137_ = (foldD_138_ * foldD_138_);
    float profile_136_ = exp(-((mix(foldD2_137_, (foldD2_137_ * foldD2_137_), 0.7) * 2.0)));
    float spine_143_ = ((fold6Off_73_ + (((((sin((((((along_111_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold6Ph_68_ * 1.0))) * 0.045) + (sin((((((along_111_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold6Ph_68_ * 2.0))) * 0.018)) + (sin((((((along_111_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold6Ph_68_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_117_)) + ((sin(((satinTime_12_ * 0.7) + fold6Ph_68_)) * (breeze_21_ * 0.08)) * free_117_));
    float foldD_142_ = ((across_115_ - spine_143_) / (fold6W_74_ * open_119_));
    float foldD2_141_ = (foldD_142_ * foldD_142_);
    float profile_140_ = exp(-((mix(foldD2_141_, (foldD2_141_ * foldD2_141_), 0.7) * 2.0)));
    float clothPy_110_ = ((((((((fold0H_5_ * (0.7 + (sin((((((along_111_ / alongExtent_10_) + 0.5) * 2.4) + fold0Ph_11_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_112_) + ((fold1H_27_ * (0.7 + (sin((((((along_111_ / alongExtent_10_) + 0.5) * 2.4) + fold1Ph_28_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_120_)) + ((fold2H_35_ * (0.7 + (sin((((((along_111_ / alongExtent_10_) + 0.5) * 2.4) + fold2Ph_36_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_124_)) + ((fold3H_43_ * (0.7 + (sin((((((along_111_ / alongExtent_10_) + 0.5) * 2.4) + fold3Ph_44_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_128_)) + ((fold4H_51_ * (0.7 + (sin((((((along_111_ / alongExtent_10_) + 0.5) * 2.4) + fold4Ph_52_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_132_)) + ((fold5H_59_ * (0.7 + (sin((((((along_111_ / alongExtent_10_) + 0.5) * 2.4) + fold5Ph_60_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_136_)) + ((fold6H_67_ * (0.7 + (sin((((((along_111_ / alongExtent_10_) + 0.5) * 2.4) + fold6Ph_68_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_140_));
    float along_145_ = dot((q_7_ - vec2(0.0, 0.004)), drapeT_9_);
    float across_149_ = dot((q_7_ - vec2(0.0, 0.004)), drapeP_17_);
    float hang_152_ = clamp(((along_145_ / alongExtent_10_) + 0.5), 0.0, 1.0);
    float free_151_ = mix(1.0, hang_152_, pinning_24_);
    float spine_150_ = ((fold0Off_19_ + (((((sin((((((along_145_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold0Ph_11_ * 1.0))) * 0.045) + (sin((((((along_145_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold0Ph_11_ * 2.0))) * 0.018)) + (sin((((((along_145_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold0Ph_11_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_151_)) + ((sin(((satinTime_12_ * 0.7) + fold0Ph_11_)) * (breeze_21_ * 0.08)) * free_151_));
    float open_153_ = mix(1.0, mix(0.7, 1.2, hang_152_), pinning_24_);
    float foldD_148_ = ((across_149_ - spine_150_) / (fold0W_25_ * open_153_));
    float foldD2_147_ = (foldD_148_ * foldD_148_);
    float profile_146_ = exp(-((mix(foldD2_147_, (foldD2_147_ * foldD2_147_), 0.7) * 2.0)));
    float spine_157_ = ((fold1Off_33_ + (((((sin((((((along_145_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold1Ph_28_ * 1.0))) * 0.045) + (sin((((((along_145_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold1Ph_28_ * 2.0))) * 0.018)) + (sin((((((along_145_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold1Ph_28_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_151_)) + ((sin(((satinTime_12_ * 0.7) + fold1Ph_28_)) * (breeze_21_ * 0.08)) * free_151_));
    float foldD_156_ = ((across_149_ - spine_157_) / (fold1W_34_ * open_153_));
    float foldD2_155_ = (foldD_156_ * foldD_156_);
    float profile_154_ = exp(-((mix(foldD2_155_, (foldD2_155_ * foldD2_155_), 0.7) * 2.0)));
    float spine_161_ = ((fold2Off_41_ + (((((sin((((((along_145_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold2Ph_36_ * 1.0))) * 0.045) + (sin((((((along_145_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold2Ph_36_ * 2.0))) * 0.018)) + (sin((((((along_145_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold2Ph_36_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_151_)) + ((sin(((satinTime_12_ * 0.7) + fold2Ph_36_)) * (breeze_21_ * 0.08)) * free_151_));
    float foldD_160_ = ((across_149_ - spine_161_) / (fold2W_42_ * open_153_));
    float foldD2_159_ = (foldD_160_ * foldD_160_);
    float profile_158_ = exp(-((mix(foldD2_159_, (foldD2_159_ * foldD2_159_), 0.7) * 2.0)));
    float spine_165_ = ((fold3Off_49_ + (((((sin((((((along_145_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold3Ph_44_ * 1.0))) * 0.045) + (sin((((((along_145_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold3Ph_44_ * 2.0))) * 0.018)) + (sin((((((along_145_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold3Ph_44_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_151_)) + ((sin(((satinTime_12_ * 0.7) + fold3Ph_44_)) * (breeze_21_ * 0.08)) * free_151_));
    float foldD_164_ = ((across_149_ - spine_165_) / (fold3W_50_ * open_153_));
    float foldD2_163_ = (foldD_164_ * foldD_164_);
    float profile_162_ = exp(-((mix(foldD2_163_, (foldD2_163_ * foldD2_163_), 0.7) * 2.0)));
    float spine_169_ = ((fold4Off_57_ + (((((sin((((((along_145_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold4Ph_52_ * 1.0))) * 0.045) + (sin((((((along_145_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold4Ph_52_ * 2.0))) * 0.018)) + (sin((((((along_145_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold4Ph_52_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_151_)) + ((sin(((satinTime_12_ * 0.7) + fold4Ph_52_)) * (breeze_21_ * 0.08)) * free_151_));
    float foldD_168_ = ((across_149_ - spine_169_) / (fold4W_58_ * open_153_));
    float foldD2_167_ = (foldD_168_ * foldD_168_);
    float profile_166_ = exp(-((mix(foldD2_167_, (foldD2_167_ * foldD2_167_), 0.7) * 2.0)));
    float spine_173_ = ((fold5Off_65_ + (((((sin((((((along_145_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold5Ph_60_ * 1.0))) * 0.045) + (sin((((((along_145_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold5Ph_60_ * 2.0))) * 0.018)) + (sin((((((along_145_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold5Ph_60_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_151_)) + ((sin(((satinTime_12_ * 0.7) + fold5Ph_60_)) * (breeze_21_ * 0.08)) * free_151_));
    float foldD_172_ = ((across_149_ - spine_173_) / (fold5W_66_ * open_153_));
    float foldD2_171_ = (foldD_172_ * foldD_172_);
    float profile_170_ = exp(-((mix(foldD2_171_, (foldD2_171_ * foldD2_171_), 0.7) * 2.0)));
    float spine_177_ = ((fold6Off_73_ + (((((sin((((((along_145_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold6Ph_68_ * 1.0))) * 0.045) + (sin((((((along_145_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold6Ph_68_ * 2.0))) * 0.018)) + (sin((((((along_145_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold6Ph_68_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_151_)) + ((sin(((satinTime_12_ * 0.7) + fold6Ph_68_)) * (breeze_21_ * 0.08)) * free_151_));
    float foldD_176_ = ((across_149_ - spine_177_) / (fold6W_74_ * open_153_));
    float foldD2_175_ = (foldD_176_ * foldD_176_);
    float profile_174_ = exp(-((mix(foldD2_175_, (foldD2_175_ * foldD2_175_), 0.7) * 2.0)));
    float clothMy_144_ = ((((((((fold0H_5_ * (0.7 + (sin((((((along_145_ / alongExtent_10_) + 0.5) * 2.4) + fold0Ph_11_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_146_) + ((fold1H_27_ * (0.7 + (sin((((((along_145_ / alongExtent_10_) + 0.5) * 2.4) + fold1Ph_28_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_154_)) + ((fold2H_35_ * (0.7 + (sin((((((along_145_ / alongExtent_10_) + 0.5) * 2.4) + fold2Ph_36_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_158_)) + ((fold3H_43_ * (0.7 + (sin((((((along_145_ / alongExtent_10_) + 0.5) * 2.4) + fold3Ph_44_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_162_)) + ((fold4H_51_ * (0.7 + (sin((((((along_145_ / alongExtent_10_) + 0.5) * 2.4) + fold4Ph_52_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_166_)) + ((fold5H_59_ * (0.7 + (sin((((((along_145_ / alongExtent_10_) + 0.5) * 2.4) + fold5Ph_60_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_170_)) + ((fold6H_67_ * (0.7 + (sin((((((along_145_ / alongExtent_10_) + 0.5) * 2.4) + fold6Ph_68_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_174_));
    float clothY_109_ = ((clothPy_110_ - clothMy_144_) / 0.008);
    vec3 _e3145 = nudgeNormal(vec3(0.0, 0.0, -1.0), (clothX_3_ * -0.3), (clothY_109_ * -0.3));
    vec2 fibreT_179_ = vec2(cos((u_fiberAngle * 0.017453292)), sin((u_fiberAngle * 0.017453292)));
    vec2 fibreP_178_ = vec2(-(fibreT_179_.y), fibreT_179_.x);
    float along_183_ = dot(q_7_, drapeT_9_);
    float across_185_ = dot(q_7_, drapeP_17_);
    float hang_191_ = clamp(((along_183_ / alongExtent_10_) + 0.5), 0.0, 1.0);
    float free_190_ = mix(1.0, hang_191_, pinning_24_);
    float spine_189_ = ((fold0Off_19_ + (((((sin((((((along_183_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold0Ph_11_ * 1.0))) * 0.045) + (sin((((((along_183_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold0Ph_11_ * 2.0))) * 0.018)) + (sin((((((along_183_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold0Ph_11_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_190_)) + ((sin(((satinTime_12_ * 0.7) + fold0Ph_11_)) * (breeze_21_ * 0.08)) * free_190_));
    float open_192_ = mix(1.0, mix(0.7, 1.2, hang_191_), pinning_24_);
    float foldD_188_ = ((across_185_ - spine_189_) / (fold0W_25_ * open_192_));
    float foldD2_187_ = (foldD_188_ * foldD_188_);
    float profile_186_ = exp(-((mix(foldD2_187_, (foldD2_187_ * foldD2_187_), 0.7) * 2.0)));
    float spine_196_ = ((fold1Off_33_ + (((((sin((((((along_183_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold1Ph_28_ * 1.0))) * 0.045) + (sin((((((along_183_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold1Ph_28_ * 2.0))) * 0.018)) + (sin((((((along_183_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold1Ph_28_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_190_)) + ((sin(((satinTime_12_ * 0.7) + fold1Ph_28_)) * (breeze_21_ * 0.08)) * free_190_));
    float foldD_195_ = ((across_185_ - spine_196_) / (fold1W_34_ * open_192_));
    float foldD2_194_ = (foldD_195_ * foldD_195_);
    float profile_193_ = exp(-((mix(foldD2_194_, (foldD2_194_ * foldD2_194_), 0.7) * 2.0)));
    float spine_200_ = ((fold2Off_41_ + (((((sin((((((along_183_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold2Ph_36_ * 1.0))) * 0.045) + (sin((((((along_183_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold2Ph_36_ * 2.0))) * 0.018)) + (sin((((((along_183_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold2Ph_36_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_190_)) + ((sin(((satinTime_12_ * 0.7) + fold2Ph_36_)) * (breeze_21_ * 0.08)) * free_190_));
    float foldD_199_ = ((across_185_ - spine_200_) / (fold2W_42_ * open_192_));
    float foldD2_198_ = (foldD_199_ * foldD_199_);
    float profile_197_ = exp(-((mix(foldD2_198_, (foldD2_198_ * foldD2_198_), 0.7) * 2.0)));
    float spine_204_ = ((fold3Off_49_ + (((((sin((((((along_183_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold3Ph_44_ * 1.0))) * 0.045) + (sin((((((along_183_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold3Ph_44_ * 2.0))) * 0.018)) + (sin((((((along_183_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold3Ph_44_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_190_)) + ((sin(((satinTime_12_ * 0.7) + fold3Ph_44_)) * (breeze_21_ * 0.08)) * free_190_));
    float foldD_203_ = ((across_185_ - spine_204_) / (fold3W_50_ * open_192_));
    float foldD2_202_ = (foldD_203_ * foldD_203_);
    float profile_201_ = exp(-((mix(foldD2_202_, (foldD2_202_ * foldD2_202_), 0.7) * 2.0)));
    float spine_208_ = ((fold4Off_57_ + (((((sin((((((along_183_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold4Ph_52_ * 1.0))) * 0.045) + (sin((((((along_183_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold4Ph_52_ * 2.0))) * 0.018)) + (sin((((((along_183_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold4Ph_52_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_190_)) + ((sin(((satinTime_12_ * 0.7) + fold4Ph_52_)) * (breeze_21_ * 0.08)) * free_190_));
    float foldD_207_ = ((across_185_ - spine_208_) / (fold4W_58_ * open_192_));
    float foldD2_206_ = (foldD_207_ * foldD_207_);
    float profile_205_ = exp(-((mix(foldD2_206_, (foldD2_206_ * foldD2_206_), 0.7) * 2.0)));
    float spine_212_ = ((fold5Off_65_ + (((((sin((((((along_183_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold5Ph_60_ * 1.0))) * 0.045) + (sin((((((along_183_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold5Ph_60_ * 2.0))) * 0.018)) + (sin((((((along_183_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold5Ph_60_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_190_)) + ((sin(((satinTime_12_ * 0.7) + fold5Ph_60_)) * (breeze_21_ * 0.08)) * free_190_));
    float foldD_211_ = ((across_185_ - spine_212_) / (fold5W_66_ * open_192_));
    float foldD2_210_ = (foldD_211_ * foldD_211_);
    float profile_209_ = exp(-((mix(foldD2_210_, (foldD2_210_ * foldD2_210_), 0.7) * 2.0)));
    float spine_216_ = ((fold6Off_73_ + (((((sin((((((along_183_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold6Ph_68_ * 1.0))) * 0.045) + (sin((((((along_183_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold6Ph_68_ * 2.0))) * 0.018)) + (sin((((((along_183_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold6Ph_68_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_190_)) + ((sin(((satinTime_12_ * 0.7) + fold6Ph_68_)) * (breeze_21_ * 0.08)) * free_190_));
    float foldD_215_ = ((across_185_ - spine_216_) / (fold6W_74_ * open_192_));
    float foldD2_214_ = (foldD_215_ * foldD_215_);
    float profile_213_ = exp(-((mix(foldD2_214_, (foldD2_214_ * foldD2_214_), 0.7) * 2.0)));
    float clothAcross_184_ = ((across_185_ - (((((((profile_186_ * (spine_189_ - fold0Off_19_)) + (profile_193_ * (spine_196_ - fold1Off_33_))) + (profile_197_ * (spine_200_ - fold2Off_41_))) + (profile_201_ * (spine_204_ - fold3Off_49_))) + (profile_205_ * (spine_208_ - fold4Off_57_))) + (profile_209_ * (spine_212_ - fold5Off_65_))) + (profile_213_ * (spine_216_ - fold6Off_73_)))) + ((((((((fold0H_5_ * 0.25) * (sign(foldD_188_) * (1.0 - profile_186_))) + ((fold1H_27_ * 0.25) * (sign(foldD_195_) * (1.0 - profile_193_)))) + ((fold2H_35_ * 0.25) * (sign(foldD_199_) * (1.0 - profile_197_)))) + ((fold3H_43_ * 0.25) * (sign(foldD_203_) * (1.0 - profile_201_)))) + ((fold4H_51_ * 0.25) * (sign(foldD_207_) * (1.0 - profile_205_)))) + ((fold5H_59_ * 0.25) * (sign(foldD_211_) * (1.0 - profile_209_)))) + ((fold6H_67_ * 0.25) * (sign(foldD_215_) * (1.0 - profile_213_)))));
    vec2 onCloth_182_ = ((drapeT_9_ * ((along_183_ / alongExtent_10_) + 0.5)) + (drapeP_17_ * clothAcross_184_));
    float along_181_ = dot(onCloth_182_, fibreT_179_);
    float across_217_ = dot(onCloth_182_, fibreP_178_);
    float _e3760 = mxNoiseFloat2_(vec2((along_181_ * 14.0), (across_217_ * 420.0)));
    float _e3770 = mxNoiseFloat2_(vec2(((along_181_ * 26.0) + 3.1), ((across_217_ * 900.0) + 7.7)));
    float threads_180_ = (_e3760 + (_e3770 * 0.5));
    vec3 n_1_ = normalize(vec3((_e3145.x + (fibreP_178_.x * (threads_180_ * (u_weave * 0.1)))), (_e3145.y + (fibreP_178_.y * (threads_180_ * (u_weave * 0.1)))), _e3145.z));
    vec2 key_219_ = vec2(cos((u_lightAngle * 0.017453292)), sin((u_lightAngle * 0.017453292)));
    vec3 L_218_ = normalize(vec3(key_219_.x, key_219_.y, -0.65));
    vec3 Lfill_220_ = normalize(vec3(-(key_219_).x, -(key_219_).y, -0.45));
    float diffuse_0_ = ((0.18 + (clamp(((dot(n_1_, L_218_) + 0.35) / 1.35), 0.0, 1.0) * 0.9)) + (clamp(((dot(n_1_, Lfill_220_) + 0.6) / 1.6), 0.0, 1.0) * (u_fill * 0.45)));
    float along_224_ = dot(q_7_, drapeT_9_);
    float across_228_ = dot(q_7_, drapeP_17_);
    float hang_231_ = clamp(((along_224_ / alongExtent_10_) + 0.5), 0.0, 1.0);
    float free_230_ = mix(1.0, hang_231_, pinning_24_);
    float spine_229_ = ((fold0Off_19_ + (((((sin((((((along_224_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold0Ph_11_ * 1.0))) * 0.045) + (sin((((((along_224_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold0Ph_11_ * 2.0))) * 0.018)) + (sin((((((along_224_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold0Ph_11_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_230_)) + ((sin(((satinTime_12_ * 0.7) + fold0Ph_11_)) * (breeze_21_ * 0.08)) * free_230_));
    float open_232_ = mix(1.0, mix(0.7, 1.2, hang_231_), pinning_24_);
    float foldD_227_ = ((across_228_ - spine_229_) / (fold0W_25_ * open_232_));
    float foldD2_226_ = (foldD_227_ * foldD_227_);
    float profile_225_ = exp(-((mix(foldD2_226_, (foldD2_226_ * foldD2_226_), 0.7) * 2.0)));
    float spine_236_ = ((fold1Off_33_ + (((((sin((((((along_224_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold1Ph_28_ * 1.0))) * 0.045) + (sin((((((along_224_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold1Ph_28_ * 2.0))) * 0.018)) + (sin((((((along_224_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold1Ph_28_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_230_)) + ((sin(((satinTime_12_ * 0.7) + fold1Ph_28_)) * (breeze_21_ * 0.08)) * free_230_));
    float foldD_235_ = ((across_228_ - spine_236_) / (fold1W_34_ * open_232_));
    float foldD2_234_ = (foldD_235_ * foldD_235_);
    float profile_233_ = exp(-((mix(foldD2_234_, (foldD2_234_ * foldD2_234_), 0.7) * 2.0)));
    float spine_240_ = ((fold2Off_41_ + (((((sin((((((along_224_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold2Ph_36_ * 1.0))) * 0.045) + (sin((((((along_224_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold2Ph_36_ * 2.0))) * 0.018)) + (sin((((((along_224_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold2Ph_36_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_230_)) + ((sin(((satinTime_12_ * 0.7) + fold2Ph_36_)) * (breeze_21_ * 0.08)) * free_230_));
    float foldD_239_ = ((across_228_ - spine_240_) / (fold2W_42_ * open_232_));
    float foldD2_238_ = (foldD_239_ * foldD_239_);
    float profile_237_ = exp(-((mix(foldD2_238_, (foldD2_238_ * foldD2_238_), 0.7) * 2.0)));
    float spine_244_ = ((fold3Off_49_ + (((((sin((((((along_224_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold3Ph_44_ * 1.0))) * 0.045) + (sin((((((along_224_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold3Ph_44_ * 2.0))) * 0.018)) + (sin((((((along_224_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold3Ph_44_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_230_)) + ((sin(((satinTime_12_ * 0.7) + fold3Ph_44_)) * (breeze_21_ * 0.08)) * free_230_));
    float foldD_243_ = ((across_228_ - spine_244_) / (fold3W_50_ * open_232_));
    float foldD2_242_ = (foldD_243_ * foldD_243_);
    float profile_241_ = exp(-((mix(foldD2_242_, (foldD2_242_ * foldD2_242_), 0.7) * 2.0)));
    float spine_248_ = ((fold4Off_57_ + (((((sin((((((along_224_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold4Ph_52_ * 1.0))) * 0.045) + (sin((((((along_224_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold4Ph_52_ * 2.0))) * 0.018)) + (sin((((((along_224_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold4Ph_52_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_230_)) + ((sin(((satinTime_12_ * 0.7) + fold4Ph_52_)) * (breeze_21_ * 0.08)) * free_230_));
    float foldD_247_ = ((across_228_ - spine_248_) / (fold4W_58_ * open_232_));
    float foldD2_246_ = (foldD_247_ * foldD_247_);
    float profile_245_ = exp(-((mix(foldD2_246_, (foldD2_246_ * foldD2_246_), 0.7) * 2.0)));
    float spine_252_ = ((fold5Off_65_ + (((((sin((((((along_224_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold5Ph_60_ * 1.0))) * 0.045) + (sin((((((along_224_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold5Ph_60_ * 2.0))) * 0.018)) + (sin((((((along_224_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold5Ph_60_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_230_)) + ((sin(((satinTime_12_ * 0.7) + fold5Ph_60_)) * (breeze_21_ * 0.08)) * free_230_));
    float foldD_251_ = ((across_228_ - spine_252_) / (fold5W_66_ * open_232_));
    float foldD2_250_ = (foldD_251_ * foldD_251_);
    float profile_249_ = exp(-((mix(foldD2_250_, (foldD2_250_ * foldD2_250_), 0.7) * 2.0)));
    float spine_256_ = ((fold6Off_73_ + (((((sin((((((along_224_ / alongExtent_10_) + 0.5) * 3.1) + (satinTime_12_ * 0.35)) + (fold6Ph_68_ * 1.0))) * 0.045) + (sin((((((along_224_ / alongExtent_10_) + 0.5) * 6.7) + (satinTime_12_ * -0.22)) + (fold6Ph_68_ * 2.0))) * 0.018)) + (sin((((((along_224_ / alongExtent_10_) + 0.5) * 11.3) + (satinTime_12_ * 0.5)) + (fold6Ph_68_ * 3.0))) * 0.007)) * mix(0.35, 1.0, breeze_21_)) * free_230_)) + ((sin(((satinTime_12_ * 0.7) + fold6Ph_68_)) * (breeze_21_ * 0.08)) * free_230_));
    float foldD_255_ = ((across_228_ - spine_256_) / (fold6W_74_ * open_232_));
    float foldD2_254_ = (foldD_255_ * foldD_255_);
    float profile_253_ = exp(-((mix(foldD2_254_, (foldD2_254_ * foldD2_254_), 0.7) * 2.0)));
    float cloth0_223_ = ((((((((fold0H_5_ * (0.7 + (sin((((((along_224_ / alongExtent_10_) + 0.5) * 2.4) + fold0Ph_11_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_225_) + ((fold1H_27_ * (0.7 + (sin((((((along_224_ / alongExtent_10_) + 0.5) * 2.4) + fold1Ph_28_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_233_)) + ((fold2H_35_ * (0.7 + (sin((((((along_224_ / alongExtent_10_) + 0.5) * 2.4) + fold2Ph_36_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_237_)) + ((fold3H_43_ * (0.7 + (sin((((((along_224_ / alongExtent_10_) + 0.5) * 2.4) + fold3Ph_44_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_241_)) + ((fold4H_51_ * (0.7 + (sin((((((along_224_ / alongExtent_10_) + 0.5) * 2.4) + fold4Ph_52_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_245_)) + ((fold5H_59_ * (0.7 + (sin((((((along_224_ / alongExtent_10_) + 0.5) * 2.4) + fold5Ph_60_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_249_)) + ((fold6H_67_ * (0.7 + (sin((((((along_224_ / alongExtent_10_) + 0.5) * 2.4) + fold6Ph_68_) + (satinTime_12_ * 0.4))) * 0.3))) * profile_253_));
    float clothCurv_222_ = ((((clothPx_4_ + clothMx_75_) + (clothPy_110_ + clothMy_144_)) - (cloth0_223_ * 4.0)) / 1.6e-5);
    float cavity_221_ = clamp((1.0 - (clothCurv_222_ * 0.0012)), 0.6, 1.1);
    vec2 _e4492 = uv;
    vec3 _e4494 = perspectiveViewRay(_e4492, aspect_8_, 0.6);
    float gloss_259_ = u_gloss;
    float baseA_258_ = mix(0.05, 0.45, (1.0 - gloss_259_));
    float aniso_260_ = u_anisotropy;
    float baseA_261_ = mix(0.05, 0.45, 0.85);
    float grazing_262_ = (1.0 - clamp(-(dot(n_1_, _e4494)), 0.0, 1.0));
    float sheenPow_263_ = mix(3.0, 1.0, mix(0.7, 0.3, gloss_259_));
    float _e4554 = wardAnisotropicSpecular(WardSpecularInput(n_1_, vec3(fibreT_179_.x, fibreT_179_.y, 0.0), L_218_, _e4494, (baseA_258_ * (1.0 + (aniso_260_ * 7.0))), max((baseA_258_ * (1.0 - (aniso_260_ * 0.55))), 0.02)));
    float _e4580 = wardAnisotropicSpecular(WardSpecularInput(n_1_, vec3(fibreT_179_.x, fibreT_179_.y, 0.0), L_218_, _e4494, (baseA_261_ * (1.0 + ((aniso_260_ * 0.5) * 7.0))), max((baseA_261_ * (1.0 - ((aniso_260_ * 0.5) * 0.55))), 0.02)));
    vec3 _e4610 = tonemapNeutral(((u_color.xyz * (diffuse_0_ * cavity_221_)) + (u_highlightColor.xyz * ((((_e4554 * mix(0.25, 0.9, gloss_259_)) + (_e4580 * (u_bloom * 0.35))) + ((pow(grazing_262_, sheenPow_263_) * clamp(((dot(n_1_, L_218_) + 0.5) / 1.5), 0.0, 1.0)) * (u_sheen * 0.6))) * cavity_221_))));
    composed_264_ = vec4(_e4610, 1.0);
    vec4 _e4614 = composed_264_;
    vec3 _e4616 = tone_linear(_e4614.xyz);
    vec3 _e4617 = linearToSrgb(_e4616);
    float _e4619 = composed_264_.w;
    O = vec4(_e4617, _e4619);
    return;
}
// ---- adapter (atlas) ----
const vec3 SC_BG = vec3(0.07, 0.07, 0.08); // shows through transparent pixels
void main() {
  scMain();
  O = vec4(O.rgb + SC_BG * (1.0 - O.a), 1.0);
  O.rgb += (h1(gl_FragCoord.xy + fract(T) * 61.0) - 0.5) / 255.0;
}
