// sc-wave-distortion.frag · Wave-based distortion with multiple waveform types. Prepend _common.glsl.
// Source: https://github.com/shader-effects-inc/shaders/tree/2ec1d92664475defd215d264ad9a2b66e91e0853/packages/core/src/shaders/WaveDistortion (shaders.com, shaders-core 1.7.0)
// Original authors: Shader Effects Inc. and the shaders contributors · Licence: MIT, see ../LICENSES/shaders-com-MIT.txt.
// Changes: ported from the WGSL the repo's own tests snapshot for this component ((b) RTT filter path (fragment)),
// translated to GLSL ES 3.00 with naga, then tidied: props became constants holding their defaults (colours are linear RGB, as
// the original converts them); the per-node clock is T x speed; uv, size and pointer come from the atlas header; the child layer is TX, read through scChild() (flipped, linearised);
// identifiers the header owns gained a trailing _; the premultiplied result is composited over a ground and dithered.
// ---- props (shaders.com defaults) ----
precision highp int;
const float u_angle = 0.0;
const float u_frequency = 1.0;
const float u_strength = 0.3;
const float u_speed = 1.0;
// ---- ported code ----
vec4 scChild(vec2 uv) { vec4 c = texture(TX, vec2(uv.x, 1.0 - uv.y)); return vec4(pow(c.rgb, vec3(2.2)) * c.a, c.a); }

struct final_Input {
    vec2 uv;
};

#define _vs2fs_location0 vec2(gl_FragCoord.x / R.x, 1.0 - gl_FragCoord.y / R.y) // top-left uv, like the WebGPU original

float wavePhase(vec2 uv_1, float aspect, float angle, float frequency, float t) {
    vec2 centeredUV = (uv_1 - vec2(0.5));
    vec2 aspectCorrectedUV = vec2((centeredUV.x * aspect), centeredUV.y);
    float angleRad = (angle * 0.017453292);
    float cosA = cos(angleRad);
    float sinA = sin(angleRad);
    float rotatedY = ((aspectCorrectedUV.x * sinA) + (aspectCorrectedUV.y * cosA));
    return ((((rotatedY + 0.5) * frequency) * 6.2831855) + t);
}

float waveformSine(float phase) {
    return sin(phase);
}

vec2 waveApply(vec2 uv_2, float aspect_1, float angle_1, float strength, float wave) {
    float angleRad_1 = (angle_1 * 0.017453292);
    float cosA_1 = cos(angleRad_1);
    float sinA_1 = sin(angleRad_1);
    float displacement = ((wave * strength) * 0.5);
    float displacementX = ((displacement * cosA_1) / aspect_1);
    float displacementY = (displacement * sinA_1);
    return vec2((uv_2.x + displacementX), (uv_2.y + displacementY));
}

vec2 waveDistortSine(vec2 uv_3, float aspect_2, float angle_2, float frequency_1, float strength_1, float t_1) {
    float _e6 = wavePhase(uv_3, aspect_2, angle_2, frequency_1, t_1);
    float _e7 = waveformSine(_e6);
    vec2 _e8 = waveApply(uv_3, aspect_2, angle_2, strength_1, _e7);
    return _e8;
}

vec3 catmullRomAxisPositions(float uv_4, float texSize) {
    float samplePos = (uv_4 * texSize);
    float texPos1_ = (floor((samplePos - 0.5)) + 0.5);
    float f = (samplePos - texPos1_);
    float w1_ = (1.0 + ((f * f) * (-2.5 + (1.5 * f))));
    float w2_ = (f * (0.5 + (f * (2.0 - (1.5 * f)))));
    float w12_ = max((w1_ + w2_), 1e-6);
    float offset12_ = (w2_ / w12_);
    return vec3(((texPos1_ - 1.0) / texSize), ((texPos1_ + offset12_) / texSize), ((texPos1_ + 2.0) / texSize));
}

vec3 catmullRomAxisWeights(float uv_5, float texSize_1) {
    float samplePos_1 = (uv_5 * texSize_1);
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
    vec2 _e9 = uv;
    vec2 _e32 = waveDistortSine(_e9, (R.x / R.y), u_angle, u_frequency, u_strength, ((T * u_speed) * 0.5));
    vec2 crSize_1_ = vec2(uvec2(textureSize(TX, 0).xy));
    vec3 _e38 = catmullRomAxisPositions(_e32.x, crSize_1_.x);
    vec3 _e41 = catmullRomAxisPositions(_e32.y, crSize_1_.y);
    vec3 _e44 = catmullRomAxisWeights(_e32.x, crSize_1_.x);
    vec3 _e47 = catmullRomAxisWeights(_e32.y, crSize_1_.y);
    vec4 _e54 = crOut_6_;
    vec4 _e60 = scChild( vec2(vec2(_e38.x, _e41.x)));
    crOut_6_ = (_e54 + (_e60 * (_e44.x * _e47.x)));
    vec4 _e66 = crOut_6_;
    vec4 _e72 = scChild( vec2(vec2(_e38.y, _e41.x)));
    crOut_6_ = (_e66 + (_e72 * (_e44.y * _e47.x)));
    vec4 _e78 = crOut_6_;
    vec4 _e84 = scChild( vec2(vec2(_e38.z, _e41.x)));
    crOut_6_ = (_e78 + (_e84 * (_e44.z * _e47.x)));
    vec4 _e90 = crOut_6_;
    vec4 _e96 = scChild( vec2(vec2(_e38.x, _e41.y)));
    crOut_6_ = (_e90 + (_e96 * (_e44.x * _e47.y)));
    vec4 _e102 = crOut_6_;
    vec4 _e108 = scChild( vec2(vec2(_e38.y, _e41.y)));
    crOut_6_ = (_e102 + (_e108 * (_e44.y * _e47.y)));
    vec4 _e114 = crOut_6_;
    vec4 _e120 = scChild( vec2(vec2(_e38.z, _e41.y)));
    crOut_6_ = (_e114 + (_e120 * (_e44.z * _e47.y)));
    vec4 _e126 = crOut_6_;
    vec4 _e132 = scChild( vec2(vec2(_e38.x, _e41.z)));
    crOut_6_ = (_e126 + (_e132 * (_e44.x * _e47.z)));
    vec4 _e138 = crOut_6_;
    vec4 _e144 = scChild( vec2(vec2(_e38.y, _e41.z)));
    crOut_6_ = (_e138 + (_e144 * (_e44.y * _e47.z)));
    vec4 _e150 = crOut_6_;
    vec4 _e156 = scChild( vec2(vec2(_e38.z, _e41.z)));
    crOut_6_ = (_e150 + (_e156 * (_e44.z * _e47.z)));
    vec4 _e162 = crOut_6_;
    crOut_6_ = max(_e162, vec4(0.0, 0.0, 0.0, 0.0));
    vec4 _e174 = crOut_6_;
    vec4 _e175 = unpremultiplyAlpha(_e174);
    vec4 _e180 = blend_normal(vec4(1.0, 1.0, 1.0, 0.0), _e175, 1.0);
    composed_7_ = _e180;
    vec4 _e182 = composed_7_;
    vec3 _e184 = tone_linear(_e182.xyz);
    vec3 _e185 = linearToSrgb(_e184);
    float _e187 = composed_7_.w;
    O = vec4(_e185, _e187);
    return;
}
// ---- adapter (atlas) ----
const vec3 SC_BG = vec3(0.07, 0.07, 0.08); // shows through transparent pixels
void main() {
  scMain();
  O = vec4(O.rgb + SC_BG * (1.0 - O.a), 1.0);
  O.rgb += (h1(gl_FragCoord.xy + fract(T) * 61.0) - 0.5) / 255.0;
}
