// sc-twirl.frag · Rotate and twist content around a center point. Prepend _common.glsl.
// Source: https://github.com/shader-effects-inc/shaders/tree/2ec1d92664475defd215d264ad9a2b66e91e0853/packages/core/src/shaders/Twirl (shaders.com, shaders-core 1.7.0)
// Original authors: Shader Effects Inc. and the shaders contributors · Licence: MIT, see ../LICENSES/shaders-com-MIT.txt.
// Changes: ported from the WGSL the repo's own tests snapshot for this component ((b) RTT filter path (fragment)),
// translated to GLSL ES 3.00 with naga, then tidied: props became constants holding their defaults (colours are linear RGB, as
// the original converts them); the per-node clock is T x speed; uv, size and pointer come from the atlas header; the child layer is TX, read through scChild() (flipped, linearised);
// identifiers the header owns gained a trailing _; the premultiplied result is composited over a ground and dithered.
// ---- props (shaders.com defaults) ----
precision highp int;
const vec2 u_center = vec2(0.5, 0.5);
const float u_intensity = 1.0;
// ---- ported code ----
vec4 scChild(vec2 uv) { vec4 c = texture(TX, vec2(uv.x, 1.0 - uv.y)); return vec4(pow(c.rgb, vec3(2.2)) * c.a, c.a); }

struct final_Input {
    vec2 uv;
};

#define _vs2fs_location0 vec2(gl_FragCoord.x / R.x, 1.0 - gl_FragCoord.y / R.y) // top-left uv, like the WebGPU original

vec2 twirlUV(vec2 center, float intensity, vec2 uv_1, float aspect) {
    vec2 centerPos = vec2(center.x, (1.0 - center.y));
    vec2 delta = (uv_1 - centerPos);
    vec2 acd = vec2((delta.x * aspect), delta.y);
    float angle = (intensity * length(acd));
    float cosA = cos(angle);
    float sinA = sin(angle);
    float rotatedX = ((cosA * acd.x) - (sinA * acd.y));
    float rotatedY = ((sinA * acd.x) + (cosA * acd.y));
    return vec2(((rotatedX / aspect) + centerPos.x), (rotatedY + centerPos.y));
}

vec3 catmullRomAxisPositions(float uv_2, float texSize) {
    float samplePos = (uv_2 * texSize);
    float texPos1_ = (floor((samplePos - 0.5)) + 0.5);
    float f = (samplePos - texPos1_);
    float w1_ = (1.0 + ((f * f) * (-2.5 + (1.5 * f))));
    float w2_ = (f * (0.5 + (f * (2.0 - (1.5 * f)))));
    float w12_ = max((w1_ + w2_), 1e-6);
    float offset12_ = (w2_ / w12_);
    return vec3(((texPos1_ - 1.0) / texSize), ((texPos1_ + offset12_) / texSize), ((texPos1_ + 2.0) / texSize));
}

vec3 catmullRomAxisWeights(float uv_3, float texSize_1) {
    float samplePos_1 = (uv_3 * texSize_1);
    float texPos1_1 = (floor((samplePos_1 - 0.5)) + 0.5);
    float f_1 = (samplePos_1 - texPos1_1);
    float w0_ = (f_1 * (-0.5 + (f_1 * (1.0 - (0.5 * f_1)))));
    float w1_1 = (1.0 + ((f_1 * f_1) * (-2.5 + (1.5 * f_1))));
    float w2_1 = (f_1 * (0.5 + (f_1 * (2.0 - (1.5 * f_1)))));
    float w3_ = ((f_1 * f_1) * (-0.5 + (0.5 * f_1)));
    return vec3(w0_, (w1_1 + w2_1), w3_);
}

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
    vec4 crOut_6_ = vec4(0.0, 0.0, 0.0, 0.0);
    vec4 composed_7_ = vec4(0.0);
    uv = vec2(in_.uv.x, (1.0 - in_.uv.y));
    vec2 _e17 = uv;
    vec2 _e22 = twirlUV(u_center, u_intensity, _e17, (R.x / R.y));
    vec2 crSize_1_ = vec2(uvec2(textureSize(TX, 0).xy));
    vec3 _e28 = catmullRomAxisPositions(_e22.x, crSize_1_.x);
    vec3 _e31 = catmullRomAxisPositions(_e22.y, crSize_1_.y);
    vec3 _e34 = catmullRomAxisWeights(_e22.x, crSize_1_.x);
    vec3 _e37 = catmullRomAxisWeights(_e22.y, crSize_1_.y);
    vec4 _e44 = crOut_6_;
    vec4 _e50 = scChild( vec2(vec2(_e28.x, _e31.x)));
    crOut_6_ = (_e44 + (_e50 * (_e34.x * _e37.x)));
    vec4 _e56 = crOut_6_;
    vec4 _e62 = scChild( vec2(vec2(_e28.y, _e31.x)));
    crOut_6_ = (_e56 + (_e62 * (_e34.y * _e37.x)));
    vec4 _e68 = crOut_6_;
    vec4 _e74 = scChild( vec2(vec2(_e28.z, _e31.x)));
    crOut_6_ = (_e68 + (_e74 * (_e34.z * _e37.x)));
    vec4 _e80 = crOut_6_;
    vec4 _e86 = scChild( vec2(vec2(_e28.x, _e31.y)));
    crOut_6_ = (_e80 + (_e86 * (_e34.x * _e37.y)));
    vec4 _e92 = crOut_6_;
    vec4 _e98 = scChild( vec2(vec2(_e28.y, _e31.y)));
    crOut_6_ = (_e92 + (_e98 * (_e34.y * _e37.y)));
    vec4 _e104 = crOut_6_;
    vec4 _e110 = scChild( vec2(vec2(_e28.z, _e31.y)));
    crOut_6_ = (_e104 + (_e110 * (_e34.z * _e37.y)));
    vec4 _e116 = crOut_6_;
    vec4 _e122 = scChild( vec2(vec2(_e28.x, _e31.z)));
    crOut_6_ = (_e116 + (_e122 * (_e34.x * _e37.z)));
    vec4 _e128 = crOut_6_;
    vec4 _e134 = scChild( vec2(vec2(_e28.y, _e31.z)));
    crOut_6_ = (_e128 + (_e134 * (_e34.y * _e37.z)));
    vec4 _e140 = crOut_6_;
    vec4 _e146 = scChild( vec2(vec2(_e28.z, _e31.z)));
    crOut_6_ = (_e140 + (_e146 * (_e34.z * _e37.z)));
    vec4 _e152 = crOut_6_;
    crOut_6_ = max(_e152, vec4(0.0, 0.0, 0.0, 0.0));
    vec4 _e164 = crOut_6_;
    vec4 _e165 = unpremultiplyAlpha(_e164);
    vec4 _e170 = blend_normal(vec4(1.0, 1.0, 1.0, 0.0), _e165, 1.0);
    composed_7_ = _e170;
    vec4 _e172 = composed_7_;
    vec3 _e174 = tone_linear(_e172.xyz);
    vec3 _e175 = linearToSrgb(_e174);
    float _e177 = composed_7_.w;
    O = vec4(_e175, _e177);
    return;
}
// ---- adapter (atlas) ----
const vec3 SC_BG = vec3(0.07, 0.07, 0.08); // shows through transparent pixels
void main() {
  scMain();
  O = vec4(O.rgb + SC_BG * (1.0 - O.a), 1.0);
  O.rgb += (h1(gl_FragCoord.xy + fract(T) * 61.0) - 0.5) / 255.0;
}
