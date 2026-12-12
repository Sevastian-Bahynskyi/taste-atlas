// sc-weave.frag · Interlaced textile weave pattern with two thread colors going over and under each other. Prepend _common.glsl.
// Source: https://github.com/shader-effects-inc/shaders/tree/2ec1d92664475defd215d264ad9a2b66e91e0853/packages/core/src/shaders/Weave (shaders.com, shaders-core 1.7.0)
// Original authors: Shader Effects Inc. and the shaders contributors · Licence: MIT, see ../LICENSES/shaders-com-MIT.txt.
// Changes: ported from the WGSL the repo's own tests snapshot for this component ((a) generator emits weaveColor with floored-mod parity, no RTT),
// translated to GLSL ES 3.00 with naga, then tidied: props became constants holding their defaults (colours are linear RGB, as
// the original converts them); the per-node clock is T x speed; uv, size and pointer come from the atlas header;
// identifiers the header owns gained a trailing _; the premultiplied result is composited over a ground and dithered.
// ---- props (shaders.com defaults) ----
precision highp int;
const float u_cells = 10.0;
const float u_rotation = 0.0;
const float u_gap = 0.25;
const vec4 u_colorA = vec4(0.552011, 0.552011, 0.552011, 1.0);
const vec4 u_colorB = vec4(0.074214, 0.074214, 0.074214, 1.0);
// ---- ported code ----
struct CellTile {
    vec2 cell;
    vec2 local;
};
struct final_Input {
    vec2 uv;
};

#define _vs2fs_location0 vec2(gl_FragCoord.x / R.x, 1.0 - gl_FragCoord.y / R.y) // top-left uv, like the WebGPU original

CellTile squareTiling(vec2 p) {
    return CellTile(floor(p), fract(p));
}

float bandMask(float x, float lo, float hi) {
    return (smoothstep(lo, hi, x) * smoothstep(lo, hi, (1.0 - x)));
}

float flooredMod1_(float x_1, float m) {
    return (x_1 - (m * floor((x_1 / m))));
}

vec4 weaveColor(vec2 scaledUV, float gap, vec4 colorA, vec4 colorB) {
    CellTile _e4 = squareTiling(scaledUV);
    float _e6 = fwidth(scaledUV.x);
    float pixel = (_e6 * 0.5);
    float _e12 = bandMask(_e4.local.y, gap, (gap + pixel));
    float _e16 = bandMask(_e4.local.x, gap, (gap + pixel));
    float _e23 = flooredMod1_((_e4.cell.x + _e4.cell.y), 2.0);
    float intersection = (_e12 * _e16);
    float hVis = clamp((_e12 - (intersection * _e23)), 0.0, 1.0);
    float vVis = clamp((_e16 - (intersection * (1.0 - _e23))), 0.0, 1.0);
    float weightA = (colorA.w * hVis);
    float weightB = (colorB.w * vVis);
    float totalAlpha = clamp((weightA + weightB), 0.0, 1.0);
    float safeWeight = max((weightA + weightB), 0.001);
    float r = (((colorA.x * weightA) + (colorB.x * weightB)) / safeWeight);
    float g = (((colorA.y * weightA) + (colorB.y * weightB)) / safeWeight);
    float b = (((colorA.z * weightA) + (colorB.z * weightB)) / safeWeight);
    return vec4(r, g, b, totalAlpha);
}

float aspectOf(vec2 viewport) {
    return (viewport.x / max(viewport.y, 1e-6));
}

vec2 rotateAboutCanvasCentre(vec2 p_1, float aspect, float cosA, float sinA) {
    float centerX = (aspect * 0.5);
    float cx = (p_1.x - centerX);
    float cy = (p_1.y - 0.5);
    return vec2((((cx * cosA) - (cy * sinA)) + centerX), (((cx * sinA) + (cy * cosA)) + 0.5));
}

vec2 latticeFrame(vec2 uv_1, vec2 viewport_1, float cells, float rotationDeg) {
    float _e4 = aspectOf(viewport_1);
    vec2 correctedUV = vec2((uv_1.x * _e4), uv_1.y);
    float rotRad = (rotationDeg * 0.017453292);
    float cosR = cos(rotRad);
    float sinR = sin(rotRad);
    vec2 _e13 = rotateAboutCanvasCentre(correctedUV, _e4, cosR, sinR);
    return (_e13 * cells);
}

vec3 linearToSrgb(vec3 color) {
    vec3 a = ((pow(color, vec3(0.41666)) * 1.055) - vec3(0.055));
    vec3 b_1 = (color * 12.92);
    bvec3 factor = lessThanEqual(color, vec3(0.0031308));
    return mix(a, b_1, factor);
}

vec3 tone_linear(vec3 color_1) {
    return vec3(color_1.x, color_1.y, color_1.z);
}

void scMain() {
    final_Input in_ = final_Input(_vs2fs_location0);
    vec2 uv = vec2(0.0);
    vec4 composed_0_ = vec4(0.0);
    uv = vec2(in_.uv.x, (1.0 - in_.uv.y));
    vec2 _e9 = uv;
    vec2 _e22 = latticeFrame(_e9, R, u_cells, u_rotation);
    vec4 _e35 = weaveColor(_e22, u_gap, u_colorA, u_colorB);
    composed_0_ = _e35;
    vec4 _e37 = composed_0_;
    vec3 _e39 = tone_linear(_e37.xyz);
    vec3 _e40 = linearToSrgb(_e39);
    float _e42 = composed_0_.w;
    O = vec4(_e40, _e42);
    return;
}
// ---- adapter (atlas) ----
const vec3 SC_BG = vec3(0.07, 0.07, 0.08); // shows through transparent pixels
void main() {
  scMain();
  O = vec4(O.rgb + SC_BG * (1.0 - O.a), 1.0);
  O.rgb += (h1(gl_FragCoord.xy + fract(T) * 61.0) - 0.5) / 255.0;
}
