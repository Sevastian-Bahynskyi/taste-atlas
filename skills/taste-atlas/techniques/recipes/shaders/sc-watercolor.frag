// sc-watercolor.frag · Painterly watercolor look — Kuwahara flattening, pigment edge darkening, paper grain and bleeding. Prepend _common.glsl.
// Source: https://github.com/shader-effects-inc/shaders/tree/2ec1d92664475defd215d264ad9a2b66e91e0853/packages/core/src/shaders/Watercolor (shaders.com, shaders-core 1.7.0)
// Original authors: Shader Effects Inc. and the shaders contributors · Licence: MIT, see ../LICENSES/shaders-com-MIT.txt.
// Changes: ported from the WGSL the repo's own tests snapshot for this component ((a) RTT filter path),
// translated to GLSL ES 3.00 with naga, then tidied: props became constants holding their defaults (colours are linear RGB, as
// the original converts them); the per-node clock is T x speed; uv, size and pointer come from the atlas header; the child layer is TX, read through scChild() (flipped, linearised);
// identifiers the header owns gained a trailing _; the premultiplied result is composited over a ground and dithered.
// ---- props (shaders.com defaults) ----
precision highp int;
const float u_bleed = 1.0;
const vec4 u_paperColor = vec4(0.958548, 0.931259, 0.84756, 1.0);
const float u_paper = 0.35;
const float u_strength = 1.0;
// ---- ported code ----
vec4 scChild(vec2 uv) { vec4 c = texture(TX, vec2(uv.x, 1.0 - uv.y)); return vec4(pow(c.rgb, vec3(2.2)) * c.a, c.a); }

struct final_Input {
    vec2 uv;
};

#define _vs2fs_location0 vec2(gl_FragCoord.x / R.x, 1.0 - gl_FragCoord.y / R.y) // top-left uv, like the WebGPU original

uvec2 floatBitsToUint2_(vec2 v) {
    return floatBitsToUint(v);
}

float hash12_(vec2 p) {
    uvec2 _e5 = floatBitsToUint2_((p * vec2(141421360.0, 2718281700.0)));
    return (float(((_e5.x ^ _e5.y) * 3141592653u)) / 4294967300.0);
}

float noise_value12_(vec2 p_1) {
    vec2 i = floor(p_1);
    vec2 f0_ = (p_1 - i);
    vec2 f = ((f0_ * f0_) * (vec2(3.0) - (f0_ * 2.0)));
    float _e10 = hash12_(i);
    float _e15 = hash12_((i + vec2(1.0, 0.0)));
    float _e22 = hash12_((i + vec2(0.0, 1.0)));
    float _e26 = hash12_((i + vec2(1.0)));
    return mix(mix(_e10, _e15, f.x), mix(_e22, _e26, f.x), f.y);
}

vec2 watercolorUvBase(vec2 uv_1, vec2 viewport, float bleed, float time) {
    float t = (time * 0.03);
    float _e10 = noise_value12_(((uv_1 * 5.0) + vec2(t, t)));
    float _e18 = noise_value12_((((uv_1 * 5.0) + vec2(31.4)) + vec2(t, t)));
    vec2 wob = (vec2(_e10, _e18) - vec2(0.5));
    vec2 texel = vec2((1.0 / viewport.x), (1.0 / viewport.y));
    return (uv_1 + (((wob * bleed) * texel) * 8.0));
}

vec2 watercolorTapUV(vec2 uvBase, vec2 viewport_1, float ox, float oy) {
    return vec2((uvBase.x + (ox / viewport_1.x)), (uvBase.y + (oy / viewport_1.y)));
}

vec4 unpremultiplyAlpha(vec4 color) {
    float alpha = color.w;
    vec3 straightRGB = ((alpha > 0.001) ? (color.xyz / vec3(alpha)) : vec3(0.0));
    return vec4(straightRGB, alpha);
}

vec3 watercolorCompose(vec4 sum0_, vec4 sum1_, vec4 sum2_, vec4 sum3_, vec3 sq0_, vec3 sq1_, vec3 sq2_, vec3 sq3_, float invN, vec4 originalBleed, vec4 paperColor, float paper, float strength, float grain_) {
    vec4 picked = vec4(0.0);
    float best = 0.0;
    vec3 result = vec3(0.0);
    vec4 mean0_ = (sum0_ * invN);
    vec4 mean1_ = (sum1_ * invN);
    vec4 mean2_ = (sum2_ * invN);
    vec4 mean3_ = (sum3_ * invN);
    vec3 rgb0_ = vec3(mean0_.x, mean0_.y, mean0_.z);
    vec3 rgb1_ = vec3(mean1_.x, mean1_.y, mean1_.z);
    vec3 rgb2_ = vec3(mean2_.x, mean2_.y, mean2_.z);
    vec3 rgb3_ = vec3(mean3_.x, mean3_.y, mean3_.z);
    vec3 var0_ = ((sq0_ * invN) - (rgb0_ * rgb0_));
    vec3 var1_ = ((sq1_ * invN) - (rgb1_ * rgb1_));
    vec3 var2_ = ((sq2_ * invN) - (rgb2_ * rgb2_));
    vec3 var3_ = ((sq3_ * invN) - (rgb3_ * rgb3_));
    float sigma0_ = ((var0_.x + var0_.y) + var0_.z);
    float sigma1_ = ((var1_.x + var1_.y) + var1_.z);
    float sigma2_ = ((var2_.x + var2_.y) + var2_.z);
    float sigma3_ = ((var3_.x + var3_.y) + var3_.z);
    picked = vec4(mean0_.x, mean0_.y, mean0_.z, mean0_.w);
    best = sigma0_;
    vec4 _e73 = picked;
    float _e74 = best;
    picked = ((sigma1_ < _e74) ? mean1_ : _e73);
    float _e77 = best;
    best = min(_e77, sigma1_);
    vec4 _e79 = picked;
    float _e80 = best;
    picked = ((sigma2_ < _e80) ? mean2_ : _e79);
    float _e83 = best;
    best = min(_e83, sigma2_);
    vec4 _e85 = picked;
    float _e86 = best;
    picked = ((sigma3_ < _e86) ? mean3_ : _e85);
    float _e89 = best;
    best = min(_e89, sigma3_);
    vec4 _e91 = picked;
    vec4 _e92 = unpremultiplyAlpha(_e91);
    result = vec3(_e92.x, _e92.y, _e92.z);
    float paperMul = mix(1.0, grain_, paper);
    vec3 paperTint = vec3(paperColor.x, paperColor.y, paperColor.z);
    vec3 _e104 = result;
    vec3 _e106 = result;
    result = mix((_e104 * paperMul), (_e106 * paperTint), vec3((paper * 0.4)));
    vec3 origRgb = vec3(originalBleed.x, originalBleed.y, originalBleed.z);
    vec3 _e116 = result;
    vec3 finalRGB = mix(origRgb, _e116, vec3(strength));
    return finalRGB;
}

float watercolorGrain(vec2 uv_2, vec2 viewport_2) {
    float _e5 = noise_value12_(((uv_2 * viewport_2) * 0.5));
    return _e5;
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
    vec4 composed_18_ = vec4(0.0);
    uv = vec2(in_.uv.x, (1.0 - in_.uv.y));
    vec2 _e9 = uv;
    vec2 _e22 = watercolorUvBase(_e9, R, u_bleed, T);
    vec2 _e31 = watercolorTapUV(_e22, R, -0.5, -0.5);
    vec4 wcTap_0_ = scChild( vec2(_e31));
    vec2 _e41 = watercolorTapUV(_e22, R, -2.5, -0.5);
    vec4 wcTap_2_ = scChild( vec2(_e41));
    vec2 _e51 = watercolorTapUV(_e22, R, -0.5, -2.5);
    vec4 wcTap_3_ = scChild( vec2(_e51));
    vec2 _e61 = watercolorTapUV(_e22, R, -2.5, -2.5);
    vec4 wcTap_4_ = scChild( vec2(_e61));
    vec2 _e71 = watercolorTapUV(_e22, R, 0.5, -0.5);
    vec4 wcTap_5_ = scChild( vec2(_e71));
    vec2 _e81 = watercolorTapUV(_e22, R, 2.5, -0.5);
    vec4 wcTap_6_ = scChild( vec2(_e81));
    vec2 _e91 = watercolorTapUV(_e22, R, 0.5, -2.5);
    vec4 wcTap_7_ = scChild( vec2(_e91));
    vec2 _e101 = watercolorTapUV(_e22, R, 2.5, -2.5);
    vec4 wcTap_8_ = scChild( vec2(_e101));
    vec2 _e111 = watercolorTapUV(_e22, R, -0.5, 0.5);
    vec4 wcTap_9_ = scChild( vec2(_e111));
    vec2 _e121 = watercolorTapUV(_e22, R, -2.5, 0.5);
    vec4 wcTap_10_ = scChild( vec2(_e121));
    vec2 _e131 = watercolorTapUV(_e22, R, -0.5, 2.5);
    vec4 wcTap_11_ = scChild( vec2(_e131));
    vec2 _e141 = watercolorTapUV(_e22, R, -2.5, 2.5);
    vec4 wcTap_12_ = scChild( vec2(_e141));
    vec2 _e151 = watercolorTapUV(_e22, R, 0.5, 0.5);
    vec4 wcTap_13_ = scChild( vec2(_e151));
    vec2 _e161 = watercolorTapUV(_e22, R, 2.5, 0.5);
    vec4 wcTap_14_ = scChild( vec2(_e161));
    vec2 _e171 = watercolorTapUV(_e22, R, 0.5, 2.5);
    vec4 wcTap_15_ = scChild( vec2(_e171));
    vec2 _e181 = watercolorTapUV(_e22, R, 2.5, 2.5);
    vec4 wcTap_16_ = scChild( vec2(_e181));
    vec4 _e185 = scChild( vec2(_e22));
    vec4 _e186 = unpremultiplyAlpha(_e185);
    vec2 _e316 = uv;
    float _e321 = watercolorGrain(_e316, R);
    vec3 _e322 = watercolorCompose(((((vec4(0.0, 0.0, 0.0, 0.0) + wcTap_0_) + wcTap_2_) + wcTap_3_) + wcTap_4_), ((((vec4(0.0, 0.0, 0.0, 0.0) + wcTap_5_) + wcTap_6_) + wcTap_7_) + wcTap_8_), ((((vec4(0.0, 0.0, 0.0, 0.0) + wcTap_9_) + wcTap_10_) + wcTap_11_) + wcTap_12_), ((((vec4(0.0, 0.0, 0.0, 0.0) + wcTap_13_) + wcTap_14_) + wcTap_15_) + wcTap_16_), ((((vec3(0.0, 0.0, 0.0) + (wcTap_0_.xyz * wcTap_0_.xyz)) + (wcTap_2_.xyz * wcTap_2_.xyz)) + (wcTap_3_.xyz * wcTap_3_.xyz)) + (wcTap_4_.xyz * wcTap_4_.xyz)), ((((vec3(0.0, 0.0, 0.0) + (wcTap_5_.xyz * wcTap_5_.xyz)) + (wcTap_6_.xyz * wcTap_6_.xyz)) + (wcTap_7_.xyz * wcTap_7_.xyz)) + (wcTap_8_.xyz * wcTap_8_.xyz)), ((((vec3(0.0, 0.0, 0.0) + (wcTap_9_.xyz * wcTap_9_.xyz)) + (wcTap_10_.xyz * wcTap_10_.xyz)) + (wcTap_11_.xyz * wcTap_11_.xyz)) + (wcTap_12_.xyz * wcTap_12_.xyz)), ((((vec3(0.0, 0.0, 0.0) + (wcTap_13_.xyz * wcTap_13_.xyz)) + (wcTap_14_.xyz * wcTap_14_.xyz)) + (wcTap_15_.xyz * wcTap_15_.xyz)) + (wcTap_16_.xyz * wcTap_16_.xyz)), 0.25, _e186, u_paperColor, u_paper, u_strength, _e321);
    composed_18_ = vec4(_e322, _e186.w);
    vec4 _e326 = composed_18_;
    vec3 _e328 = tone_linear(_e326.xyz);
    vec3 _e329 = linearToSrgb(_e328);
    float _e331 = composed_18_.w;
    O = vec4(_e329, _e331);
    return;
}
// ---- adapter (atlas) ----
const vec3 SC_BG = vec3(0.07, 0.07, 0.08); // shows through transparent pixels
void main() {
  scMain();
  O = vec4(O.rgb + SC_BG * (1.0 - O.a), 1.0);
  O.rgb += (h1(gl_FragCoord.xy + fract(T) * 61.0) - 0.5) / 255.0;
}
