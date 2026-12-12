// sc-isometric-cubes.frag · Isometric tumbling-blocks tiling — a 3D cube illusion (rhombille pattern). Prepend _common.glsl.
// Source: https://github.com/shader-effects-inc/shaders/tree/2ec1d92664475defd215d264ad9a2b66e91e0853/packages/core/src/shaders/IsometricCubes (shaders.com, shaders-core 1.7.0)
// Original authors: Shader Effects Inc. and the shaders contributors · Licence: MIT, see ../LICENSES/shaders-com-MIT.txt.
// Changes: ported from the WGSL the repo's own tests snapshot for this component (IsometricCubes),
// translated to GLSL ES 3.00 with naga, then tidied: props became constants holding their defaults (colours are linear RGB, as
// the original converts them); the per-node clock is T x speed; uv, size and pointer come from the atlas header;
// identifiers the header owns gained a trailing _; the premultiplied result is composited over a ground and dithered.
// Defaults changed for the atlas (taste rules): colorA = '#e8664a'; colorB = '#1f3b33'; lineColor = '#f2ede4';
// ---- props (shaders.com defaults) ----
precision highp int;
const float u_cells = 6.0;
const float u_rotation = 0.0;
const float u_thickness = 1.0;
const float u_softness = 0.0;
const vec4 u_colorA = vec4(0.687277, 0.155244, 0.085755, 1.0);
const vec4 u_colorB = vec4(0.019034, 0.042738, 0.033543, 1.0);
const float u_colorVariation = 1.0;
const vec4 u_lineColor = vec4(0.880635, 0.848236, 0.782881, 1.0);
// ---- ported code ----
struct HexCell {
    vec2 gv;
    vec2 id;
};
struct final_Input {
    vec2 uv;
};

#define _vs2fs_location0 vec2(gl_FragCoord.x / R.x, 1.0 - gl_FragCoord.y / R.y) // top-left uv, like the WebGPU original

vec2 flooredMod2_(vec2 p, vec2 m) {
    return vec2((p.x - (m.x * floor((p.x / m.x)))), (p.y - (m.y * floor((p.y / m.y)))));
}

HexCell hexTiling(vec2 p_1, vec2 s) {
    vec2 sh = (s * 0.5);
    vec2 _e4 = flooredMod2_(p_1, s);
    vec2 a_1 = (_e4 - sh);
    vec2 _e7 = flooredMod2_((p_1 - sh), s);
    vec2 b_1 = (_e7 - sh);
    vec2 gv = ((dot(a_1, a_1) < dot(b_1, b_1)) ? a_1 : b_1);
    return HexCell(gv, (p_1 - gv));
}

float cellHash(vec2 id) {
    vec2 q0_ = fract((id * vec2(123.34, 345.45)));
    vec2 q1_ = (q0_ + vec2(dot(q0_, (q0_ + vec2(34.345)))));
    return fract((q1_.x * q1_.y));
}

float lineMaskFromField(float field, float lineWidth, float lo, float hi) {
    return ((1.0 - smoothstep(lo, hi, field)) * step(0.0001, lineWidth));
}

float strokeBandSymmetric(float field_1, float lineWidth_1, float aaWidth) {
    float _e5 = lineMaskFromField(field_1, lineWidth_1, (lineWidth_1 - aaWidth), (lineWidth_1 + aaWidth));
    return _e5;
}

vec3 isoCubeField(vec2 scaledUV, float thickness, float softness) {
    HexCell _e6 = hexTiling(scaledUV, vec2(1.0, 1.7320508));
    float s0_ = dot(_e6.gv, vec2(0.0, 1.0));
    float s1_ = dot(_e6.gv, vec2(-0.8660254, -0.5));
    float s2_ = dot(_e6.gv, vec2(0.8660254, -0.5));
    bool isTop = (s0_ >= max(s1_, s2_));
    bool isLeft = (s1_ >= s2_);
    float tone = (isTop ? 1.0 : (isLeft ? 0.5 : 0.74));
    float ix = roundEven((_e6.id.x * 2.0));
    float iy = roundEven((_e6.id.y * 1.1547005));
    float _e41 = cellHash(vec2(ix, iy));
    float mx = max(s0_, max(s1_, s2_));
    float mn = min(s0_, min(s1_, s2_));
    float midScore = ((((s0_ + s1_) + s2_) - mx) - mn);
    float internal = (mx - midScore);
    vec2 pAbs = vec2(abs(_e6.gv.x), abs(_e6.gv.y));
    float hexDist = max(dot(pAbs, vec2(0.5, 0.8660254)), pAbs.x);
    float rimDist = (0.5 - hexDist);
    float edgeField = min(internal, rimDist);
    float lineWidth_2 = (thickness * 0.02);
    float _e70 = fwidth(scaledUV.x);
    float aaWidth_1 = ((_e70 * 0.5) + (softness * 0.5));
    float _e76 = strokeBandSymmetric(edgeField, lineWidth_2, aaWidth_1);
    return vec3(_e41, tone, _e76);
}

float aspectOf(vec2 viewport) {
    return (viewport.x / max(viewport.y, 1e-6));
}

vec2 rotateAboutCanvasCentre(vec2 p_2, float aspect, float cosA, float sinA) {
    float centerX = (aspect * 0.5);
    float cx = (p_2.x - centerX);
    float cy = (p_2.y - 0.5);
    return vec2((((cx * cosA) - (cy * sinA)) + centerX), (((cx * sinA) + (cy * cosA)) + 0.5));
}

vec2 latticeFrameCW(vec2 uv_1, vec2 viewport_1, float cells, float rotationDeg) {
    float _e4 = aspectOf(viewport_1);
    vec2 correctedUV = vec2((uv_1.x * _e4), uv_1.y);
    float ang = -((rotationDeg * 0.017453292));
    float cosR = cos(ang);
    float sinR = sin(ang);
    vec2 _e14 = rotateAboutCanvasCentre(correctedUV, _e4, cosR, sinR);
    return (_e14 * cells);
}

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

vec3 linearToSrgb(vec3 color) {
    vec3 a_2 = ((pow(color, vec3(0.41666)) * 1.055) - vec3(0.055));
    vec3 b_2 = (color * 12.92);
    bvec3 factor = lessThanEqual(color, vec3(0.0031308));
    return mix(a_2, b_2, factor);
}

vec3 tone_linear(vec3 color_1) {
    return vec3(color_1.x, color_1.y, color_1.z);
}

void scMain() {
    final_Input in_ = final_Input(_vs2fs_location0);
    vec2 uv = vec2(0.0);
    vec4 composed_1_ = vec4(0.0);
    uv = vec2(in_.uv.x, (1.0 - in_.uv.y));
    vec2 _e9 = uv;
    vec2 _e22 = latticeFrameCW(_e9, R, u_cells, u_rotation);
    vec3 _e31 = isoCubeField(_e22, u_thickness, u_softness);
    vec4 _e46 = mixColors(u_colorA, u_colorB, (_e31.x * u_colorVariation));
    composed_1_ = vec4(mix((_e46.xyz * _e31.y), u_lineColor.xyz, _e31.z), 1.0);
    vec4 _e60 = composed_1_;
    vec3 _e62 = tone_linear(_e60.xyz);
    vec3 _e63 = linearToSrgb(_e62);
    float _e65 = composed_1_.w;
    O = vec4(_e63, _e65);
    return;
}
// ---- adapter (atlas) ----
const vec3 SC_BG = vec3(0.07, 0.07, 0.08); // shows through transparent pixels
void main() {
  scMain();
  O = vec4(O.rgb + SC_BG * (1.0 - O.a), 1.0);
  O.rgb += (h1(gl_FragCoord.xy + fract(T) * 61.0) - 0.5) / 255.0;
}
