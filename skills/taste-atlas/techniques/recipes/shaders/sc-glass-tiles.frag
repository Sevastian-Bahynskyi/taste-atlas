// sc-glass-tiles.frag · Refraction-like distortion in a tile grid pattern. Prepend _common.glsl.
// Source: https://github.com/shader-effects-inc/shaders/tree/2ec1d92664475defd215d264ad9a2b66e91e0853/packages/core/src/shaders/GlassTiles (shaders.com, shaders-core 1.7.0)
// Original authors: Shader Effects Inc. and the shaders contributors · Licence: MIT, see ../LICENSES/shaders-com-MIT.txt.
// Changes: ported from the WGSL the repo's own tests snapshot for this component ((b) RTT filter path (fragment)),
// translated to GLSL ES 3.00 with naga, then tidied: props became constants holding their defaults (colours are linear RGB, as
// the original converts them); the per-node clock is T x speed; uv, size and pointer come from the atlas header; the child layer is TX, read through scChild() (flipped, linearised);
// identifiers the header owns gained a trailing _; the premultiplied result is composited over a ground and dithered.
// ---- props (shaders.com defaults) ----
precision highp int;
const float u_intensity = 2.0;
const float u_tileCount = 20.0;
const float u_rotation = 0.0;
const float u_roundness = 0.0;
// ---- ported code ----
vec4 scChild(vec2 uv) { vec4 c = texture(TX, vec2(uv.x, 1.0 - uv.y)); return vec4(pow(c.rgb, vec3(2.2)) * c.a, c.a); }

struct final_Input {
    vec2 uv;
};

#define _vs2fs_location0 vec2(gl_FragCoord.x / R.x, 1.0 - gl_FragCoord.y / R.y) // top-left uv, like the WebGPU original

vec2 glassTilesUV(vec2 uv_1, float aspect, float intensity, float baseTileCount, float rotationDegrees, float roundnessAmount) {
    bool isWide = (aspect > 1.0);
    vec2 tileCount = vec2((isWide ? baseTileCount : (baseTileCount * aspect)), (isWide ? (baseTileCount / aspect) : baseTileCount));
    vec2 aspectCorrectedUV = vec2((uv_1.x * aspect), uv_1.y);
    float rotationRadians = (rotationDegrees * 0.017453292);
    float cosA = cos(rotationRadians);
    float sinA = sin(rotationRadians);
    vec2 centered = (aspectCorrectedUV - vec2((0.5 * aspect), 0.5));
    float rotatedX = ((centered.x * cosA) - (centered.y * sinA));
    float rotatedY = ((centered.x * sinA) + (centered.y * cosA));
    vec2 rotatedUV = (vec2(rotatedX, rotatedY) + vec2((0.5 * aspect), 0.5));
    vec2 gridUV = vec2((rotatedUV.x / aspect), rotatedUV.y);
    vec2 cellCoord = (floor((gridUV * tileCount)) / tileCount);
    vec2 localUV = (gridUV - cellCoord);
    vec2 oneOverTile = (vec2(1.0) / tileCount);
    vec2 normalizedLocalUV = (localUV / oneOverTile);
    vec2 fromCenter = (normalizedLocalUV - vec2(0.5));
    float distFromCenter = ((fromCenter.x * fromCenter.x) + (fromCenter.y * fromCenter.y));
    float roundnessFactor = (1.0 - (distFromCenter * (roundnessAmount * 4.0)));
    float clampedRoundness = max(roundnessFactor, 0.0);
    float distortionFactor = (intensity * 0.025);
    float scaleFactor = (distortionFactor * clampedRoundness);
    vec2 distortion = vec2(((fromCenter.x * scaleFactor) / aspect), (fromCenter.y * scaleFactor));
    return (uv_1 + distortion);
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
    vec2 _e9 = uv;
    vec2 _e30 = glassTilesUV(_e9, (R.x / R.y), u_intensity, u_tileCount, u_rotation, u_roundness);
    vec2 crSize_1_ = vec2(uvec2(textureSize(TX, 0).xy));
    vec3 _e36 = catmullRomAxisPositions(_e30.x, crSize_1_.x);
    vec3 _e39 = catmullRomAxisPositions(_e30.y, crSize_1_.y);
    vec3 _e42 = catmullRomAxisWeights(_e30.x, crSize_1_.x);
    vec3 _e45 = catmullRomAxisWeights(_e30.y, crSize_1_.y);
    vec4 _e52 = crOut_6_;
    vec4 _e58 = scChild( vec2(vec2(_e36.x, _e39.x)));
    crOut_6_ = (_e52 + (_e58 * (_e42.x * _e45.x)));
    vec4 _e64 = crOut_6_;
    vec4 _e70 = scChild( vec2(vec2(_e36.y, _e39.x)));
    crOut_6_ = (_e64 + (_e70 * (_e42.y * _e45.x)));
    vec4 _e76 = crOut_6_;
    vec4 _e82 = scChild( vec2(vec2(_e36.z, _e39.x)));
    crOut_6_ = (_e76 + (_e82 * (_e42.z * _e45.x)));
    vec4 _e88 = crOut_6_;
    vec4 _e94 = scChild( vec2(vec2(_e36.x, _e39.y)));
    crOut_6_ = (_e88 + (_e94 * (_e42.x * _e45.y)));
    vec4 _e100 = crOut_6_;
    vec4 _e106 = scChild( vec2(vec2(_e36.y, _e39.y)));
    crOut_6_ = (_e100 + (_e106 * (_e42.y * _e45.y)));
    vec4 _e112 = crOut_6_;
    vec4 _e118 = scChild( vec2(vec2(_e36.z, _e39.y)));
    crOut_6_ = (_e112 + (_e118 * (_e42.z * _e45.y)));
    vec4 _e124 = crOut_6_;
    vec4 _e130 = scChild( vec2(vec2(_e36.x, _e39.z)));
    crOut_6_ = (_e124 + (_e130 * (_e42.x * _e45.z)));
    vec4 _e136 = crOut_6_;
    vec4 _e142 = scChild( vec2(vec2(_e36.y, _e39.z)));
    crOut_6_ = (_e136 + (_e142 * (_e42.y * _e45.z)));
    vec4 _e148 = crOut_6_;
    vec4 _e154 = scChild( vec2(vec2(_e36.z, _e39.z)));
    crOut_6_ = (_e148 + (_e154 * (_e42.z * _e45.z)));
    vec4 _e160 = crOut_6_;
    crOut_6_ = max(_e160, vec4(0.0, 0.0, 0.0, 0.0));
    vec4 _e172 = crOut_6_;
    vec4 _e173 = unpremultiplyAlpha(_e172);
    vec4 _e178 = blend_normal(vec4(1.0, 1.0, 1.0, 0.0), _e173, 1.0);
    composed_7_ = _e178;
    vec4 _e180 = composed_7_;
    vec3 _e182 = tone_linear(_e180.xyz);
    vec3 _e183 = linearToSrgb(_e182);
    float _e185 = composed_7_.w;
    O = vec4(_e183, _e185);
    return;
}
// ---- adapter (atlas) ----
const vec3 SC_BG = vec3(0.07, 0.07, 0.08); // shows through transparent pixels
void main() {
  scMain();
  O = vec4(O.rgb + SC_BG * (1.0 - O.a), 1.0);
  O.rgb += (h1(gl_FragCoord.xy + fract(T) * 61.0) - 0.5) / 255.0;
}
