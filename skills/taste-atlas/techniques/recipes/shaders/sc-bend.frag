// sc-bend.frag · Bends the ends of the frame toward you like a curved display — content at the edges swells closer under real perspective, or curls away when the strength goes negative. Prepend _common.glsl.
// Source: https://github.com/shader-effects-inc/shaders/tree/2ec1d92664475defd215d264ad9a2b66e91e0853/packages/core/src/shaders/Bend (shaders.com, shaders-core 1.7.0)
// Original authors: Shader Effects Inc. and the shaders contributors · Licence: MIT, see ../LICENSES/shaders-com-MIT.txt.
// Changes: ported from the WGSL the repo's own tests snapshot for this component ((b) RTT filter path (fragment)),
// translated to GLSL ES 3.00 with naga, then tidied: props became constants holding their defaults (colours are linear RGB, as
// the original converts them); the per-node clock is T x speed; uv, size and pointer come from the atlas header; the child layer is TX, read through scChild() (flipped, linearised);
// identifiers the header owns gained a trailing _; the premultiplied result is composited over a ground and dithered.
// ---- props (shaders.com defaults) ----
precision highp int;
const float u_strength = 0.5;
const float u_falloff = 0.0;
const float u_angle = 0.0;
// ---- ported code ----
vec4 scChild(vec2 uv) { vec4 c = texture(TX, vec2(uv.x, 1.0 - uv.y)); return vec4(pow(c.rgb, vec3(2.2)) * c.a, c.a); }

struct final_Input {
    vec2 uv;
};

#define _vs2fs_location0 vec2(gl_FragCoord.x / R.x, 1.0 - gl_FragCoord.y / R.y) // top-left uv, like the WebGPU original

vec2 bendRemap(float strength, float falloff, float angle, vec2 uv_1, float aspect) {
    float angleRad = (angle * 0.017453292);
    vec2 dir = vec2(cos(angleRad), sin(angleRad));
    vec2 perp = vec2((dir.y * -1.0), dir.x);
    vec2 p = vec2(((uv_1.x - 0.5) * aspect), (uv_1.y - 0.5));
    float sScreen = dot(p, dir);
    float tScreen = dot(p, perp);
    float sHalf = max((((abs(dir.x) * aspect) + abs(dir.y)) * 0.5), 0.001);
    float snScreen = (sScreen / sHalf);
    float b = (strength * 1.2);
    float f = (clamp(falloff, 0.0, 1.0) * 0.9);
    float fSpan = (1.0 - f);
    float m = abs(snScreen);
    float sig = ((snScreen >= 0.0) ? 1.0 : -1.0);
    float a2_ = (b * m);
    float disc = (((4.0 * fSpan) * fSpan) + (((4.0 * a2_) * 2.0) * (m - f)));
    bool nearZero = (abs(a2_) < 1e-5);
    float denom = (nearZero ? 1.0 : (a2_ * 2.0));
    float uQuad = ((sqrt(max(disc, 0.0)) - (2.0 * fSpan)) / denom);
    float uOn = (nearZero ? ((m - f) / fSpan) : uQuad);
    float u = ((disc >= 0.0) ? max(uOn, 0.0) : 6.0);
    float snBend = (sig * (f + (u * fSpan)));
    bool inFlat = (m <= f);
    float sn = (inFlat ? snScreen : snBend);
    float z = (inFlat ? 0.0 : ((b * u) * u));
    float tSrc = ((tScreen * (2.0 - z)) / 2.0);
    vec2 srcP = ((dir * (sn * sHalf)) + (perp * tSrc));
    return vec2(((srcP.x / aspect) + 0.5), (srcP.y + 0.5));
}

vec3 catmullRomAxisPositions(float uv_2, float texSize) {
    float samplePos = (uv_2 * texSize);
    float texPos1_ = (floor((samplePos - 0.5)) + 0.5);
    float f_1 = (samplePos - texPos1_);
    float w1_ = (1.0 + ((f_1 * f_1) * (-2.5 + (1.5 * f_1))));
    float w2_ = (f_1 * (0.5 + (f_1 * (2.0 - (1.5 * f_1)))));
    float w12_ = max((w1_ + w2_), 1e-6);
    float offset12_ = (w2_ / w12_);
    return vec3(((texPos1_ - 1.0) / texSize), ((texPos1_ + offset12_) / texSize), ((texPos1_ + 2.0) / texSize));
}

vec3 catmullRomAxisWeights(float uv_3, float texSize_1) {
    float samplePos_1 = (uv_3 * texSize_1);
    float texPos1_1 = (floor((samplePos_1 - 0.5)) + 0.5);
    float f_2 = (samplePos_1 - texPos1_1);
    float w0_ = (f_2 * (-0.5 + (f_2 * (1.0 - (0.5 * f_2)))));
    float w1_1 = (1.0 + ((f_2 * f_2) * (-2.5 + (1.5 * f_2))));
    float w2_1 = (f_2 * (0.5 + (f_2 * (2.0 - (1.5 * f_2)))));
    float w3_ = ((f_2 * f_2) * (-0.5 + (0.5 * f_2)));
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

float edgeTransparentMask(vec2 uv_4) {
    float inX = (step(0.0, uv_4.x) * step(uv_4.x, 1.0));
    float inY = (step(0.0, uv_4.y) * step(uv_4.y, 1.0));
    return (inX * inY);
}

vec3 linearToSrgb(vec3 color_1) {
    vec3 a = ((pow(color_1, vec3(0.41666)) * 1.055) - vec3(0.055));
    vec3 b_1 = (color_1 * 12.92);
    bvec3 factor = lessThanEqual(color_1, vec3(0.0031308));
    return mix(a, b_1, factor);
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
    vec2 _e21 = uv;
    vec2 _e26 = bendRemap(u_strength, u_falloff, u_angle, _e21, (R.x / R.y));
    vec2 crSize_1_ = vec2(uvec2(textureSize(TX, 0).xy));
    vec3 _e32 = catmullRomAxisPositions(_e26.x, crSize_1_.x);
    vec3 _e35 = catmullRomAxisPositions(_e26.y, crSize_1_.y);
    vec3 _e38 = catmullRomAxisWeights(_e26.x, crSize_1_.x);
    vec3 _e41 = catmullRomAxisWeights(_e26.y, crSize_1_.y);
    vec4 _e48 = crOut_6_;
    vec4 _e54 = scChild( vec2(vec2(_e32.x, _e35.x)));
    crOut_6_ = (_e48 + (_e54 * (_e38.x * _e41.x)));
    vec4 _e60 = crOut_6_;
    vec4 _e66 = scChild( vec2(vec2(_e32.y, _e35.x)));
    crOut_6_ = (_e60 + (_e66 * (_e38.y * _e41.x)));
    vec4 _e72 = crOut_6_;
    vec4 _e78 = scChild( vec2(vec2(_e32.z, _e35.x)));
    crOut_6_ = (_e72 + (_e78 * (_e38.z * _e41.x)));
    vec4 _e84 = crOut_6_;
    vec4 _e90 = scChild( vec2(vec2(_e32.x, _e35.y)));
    crOut_6_ = (_e84 + (_e90 * (_e38.x * _e41.y)));
    vec4 _e96 = crOut_6_;
    vec4 _e102 = scChild( vec2(vec2(_e32.y, _e35.y)));
    crOut_6_ = (_e96 + (_e102 * (_e38.y * _e41.y)));
    vec4 _e108 = crOut_6_;
    vec4 _e114 = scChild( vec2(vec2(_e32.z, _e35.y)));
    crOut_6_ = (_e108 + (_e114 * (_e38.z * _e41.y)));
    vec4 _e120 = crOut_6_;
    vec4 _e126 = scChild( vec2(vec2(_e32.x, _e35.z)));
    crOut_6_ = (_e120 + (_e126 * (_e38.x * _e41.z)));
    vec4 _e132 = crOut_6_;
    vec4 _e138 = scChild( vec2(vec2(_e32.y, _e35.z)));
    crOut_6_ = (_e132 + (_e138 * (_e38.y * _e41.z)));
    vec4 _e144 = crOut_6_;
    vec4 _e150 = scChild( vec2(vec2(_e32.z, _e35.z)));
    crOut_6_ = (_e144 + (_e150 * (_e38.z * _e41.z)));
    vec4 _e156 = crOut_6_;
    crOut_6_ = max(_e156, vec4(0.0, 0.0, 0.0, 0.0));
    vec4 _e168 = crOut_6_;
    float _e171 = crOut_6_.w;
    vec2 _e184 = uv;
    vec2 _e189 = bendRemap(u_strength, u_falloff, u_angle, _e184, (R.x / R.y));
    float _e190 = edgeTransparentMask(_e189);
    vec4 _e193 = unpremultiplyAlpha(vec4(_e168.xyz, (_e171 * _e190)));
    vec4 _e198 = blend_normal(vec4(1.0, 1.0, 1.0, 0.0), _e193, 1.0);
    composed_7_ = _e198;
    vec4 _e200 = composed_7_;
    vec3 _e202 = tone_linear(_e200.xyz);
    vec3 _e203 = linearToSrgb(_e202);
    float _e205 = composed_7_.w;
    O = vec4(_e203, _e205);
    return;
}
// ---- adapter (atlas) ----
const vec3 SC_BG = vec3(0.07, 0.07, 0.08); // shows through transparent pixels
void main() {
  scMain();
  O = vec4(O.rgb + SC_BG * (1.0 - O.a), 1.0);
  O.rgb += (h1(gl_FragCoord.xy + fract(T) * 61.0) - 0.5) / 255.0;
}
