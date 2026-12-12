// sc-chalkboard.frag · Renders content as a chalk drawing on a blackboard, with edge strokes and cross-hatch shading. Prepend _common.glsl.
// Source: https://github.com/shader-effects-inc/shaders/tree/2ec1d92664475defd215d264ad9a2b66e91e0853/packages/core/src/shaders/Chalkboard (shaders.com, shaders-core 1.7.0)
// Original authors: Shader Effects Inc. and the shaders contributors · Licence: MIT, see ../LICENSES/shaders-com-MIT.txt.
// Changes: ported from the WGSL the repo's own tests snapshot for this component ((a) RTT stylization filter path),
// translated to GLSL ES 3.00 with naga, then tidied: props became constants holding their defaults (colours are linear RGB, as
// the original converts them); the per-node clock is T x speed; uv, size and pointer come from the atlas header; the child layer is TX, read through scChild() (flipped, linearised);
// identifiers the header owns gained a trailing _; the premultiplied result is composited over a ground and dithered.
// ---- props (shaders.com defaults) ----
precision highp int;
const float u_edgeThickness = 1.5;
const float u_edgeSensitivity = 0.5;
const float u_hatchScale = 16.0;
const float u_shading = 0.05;
const float u_grain = 0.45;
const vec4 u_boardColor = vec4(0.0, 0.0, 0.0, 1.0);
const vec4 u_chalkColor = vec4(0.835956, 0.823317, 0.718887, 1.0);
// ---- ported code ----
vec4 scChild(vec2 uv) { vec4 c = texture(TX, vec2(uv.x, 1.0 - uv.y)); return vec4(pow(c.rgb, vec3(2.2)) * c.a, c.a); }

struct final_Input {
    vec2 uv;
};

#define _vs2fs_location0 vec2(gl_FragCoord.x / R.x, 1.0 - gl_FragCoord.y / R.y) // top-left uv, like the WebGPU original

float chalkHatchLine(vec2 P, float hatchScale, float shade, float sa, float ca, float thr) {
    float ry = ((P.x * sa) + (P.y * ca));
    float hl = (abs((fract((ry / hatchScale)) - 0.5)) * 2.0);
    float line = (1.0 - smoothstep(0.0, 0.35, hl));
    return (line * step(thr, shade));
}

uvec2 floatBitsToUint2_(vec2 v) {
    return floatBitsToUint(v);
}

float noise_hash12_(vec2 p) {
    uvec2 _e5 = floatBitsToUint2_((p * vec2(141421360.0, 2718281700.0)));
    return (float(((_e5.x ^ _e5.y) * 3141592653u)) / 4294967300.0);
}

float chalkHash21_(vec2 p_1) {
    float _e1 = noise_hash12_(p_1);
    return _e1;
}

float chalkVnoise(vec2 p_2) {
    vec2 i = floor(p_2);
    vec2 f = fract(p_2);
    vec2 u = ((f * f) * ((f * -2.0) + vec2(3.0)));
    float _e10 = chalkHash21_(i);
    float _e16 = chalkHash21_(vec2((i.x + 1.0), i.y));
    float _e22 = chalkHash21_(vec2(i.x, (i.y + 1.0)));
    float _e30 = chalkHash21_(vec2((i.x + 1.0), (i.y + 1.0)));
    return mix(mix(_e10, _e16, u.x), mix(_e22, _e30, u.x), u.y);
}

vec4 chalkboardCompose(vec4 sobelA, vec4 sobelB, vec2 uv_1, vec2 viewport, vec4 misc, vec4 params, vec4 boardColor, vec4 chalkColor) {
    float tl = sobelA.x;
    float t = sobelA.y;
    float tr = sobelA.z;
    float l = sobelA.w;
    float r = sobelB.x;
    float bl = sobelB.y;
    float bo = sobelB.z;
    float br = sobelB.w;
    float centerLum = misc.x;
    float centerAlpha = misc.y;
    float edgeSensitivity = params.x;
    float hatchScale_1 = params.y;
    float shading = params.z;
    float grain_ = params.w;
    float gx = (((((-(tl) - (l * 2.0)) - bl) + tr) + (r * 2.0)) + br);
    float gy = (((((-(tl) - (t * 2.0)) - tr) + bl) + (bo * 2.0)) + br);
    float edgeMag = sqrt(((gx * gx) + (gy * gy)));
    float edgeHigh = mix(1.0, 0.08, edgeSensitivity);
    float edge = smoothstep((edgeHigh * 0.4), edgeHigh, edgeMag);
    float shade_1 = (1.0 - centerLum);
    vec2 P_1 = (uv_1 * viewport);
    float _e58 = chalkHatchLine(P_1, hatchScale_1, shade_1, 0.7068252, 0.7073883, 0.22);
    float _e62 = chalkHatchLine(P_1, hatchScale_1, shade_1, -0.7068252, 0.7073883, 0.5);
    float _e67 = chalkHatchLine(P_1, hatchScale_1, shade_1, 0.0, 1.0, 0.78);
    float hatch = (max(max(_e58, _e62), _e67) * shading);
    float _e75 = chalkVnoise((P_1 * 0.5));
    float dust = mix((1.0 - grain_), 1.0, _e75);
    float chalkMask = clamp((max(edge, hatch) * dust), 0.0, 1.0);
    float _e84 = chalkVnoise((P_1 * 0.9));
    float boardGrain = ((_e84 - 0.5) * 0.04);
    vec3 boardRGB = (boardColor.xyz + vec3(boardGrain));
    vec3 col = mix(boardRGB, chalkColor.xyz, vec3(chalkMask));
    return vec4(col, centerAlpha);
}

float chalkLuma(vec4 color) {
    return dot(vec3(color.x, color.y, color.z), vec3(0.299, 0.587, 0.114));
}

vec4 unpremultiplyAlpha(vec4 color_1) {
    float alpha = color_1.w;
    vec3 straightRGB = ((alpha > 0.001) ? (color_1.xyz / vec3(alpha)) : vec3(0.0));
    return vec4(straightRGB, alpha);
}

vec2 chalkOffsetUV(vec2 uv_2, vec2 viewport_1, float edgeThickness, float ox, float oy) {
    float texelX = (1.0 / viewport_1.x);
    float texelY = (1.0 / viewport_1.y);
    return vec2((uv_2.x + ((texelX * edgeThickness) * ox)), (uv_2.y + ((texelY * edgeThickness) * oy)));
}

vec3 linearToSrgb(vec3 color_2) {
    vec3 a = ((pow(color_2, vec3(0.41666)) * 1.055) - vec3(0.055));
    vec3 b = (color_2 * 12.92);
    bvec3 factor = lessThanEqual(color_2, vec3(0.0031308));
    return mix(a, b, factor);
}

vec3 tone_linear(vec3 color_3) {
    return vec3(color_3.x, color_3.y, color_3.z);
}

void scMain() {
    final_Input in_ = final_Input(_vs2fs_location0);
    vec2 uv = vec2(0.0);
    vec4 composed_0_ = vec4(0.0);
    uv = vec2(in_.uv.x, (1.0 - in_.uv.y));
    vec2 _e11 = uv;
    vec2 _e22 = chalkOffsetUV(_e11, R, u_edgeThickness, -1.0, -1.0);
    vec4 _e23 = scChild( vec2(_e22));
    vec4 _e24 = unpremultiplyAlpha(_e23);
    float _e25 = chalkLuma(_e24);
    vec2 _e28 = uv;
    vec2 _e39 = chalkOffsetUV(_e28, R, u_edgeThickness, 0.0, -1.0);
    vec4 _e40 = scChild( vec2(_e39));
    vec4 _e41 = unpremultiplyAlpha(_e40);
    float _e42 = chalkLuma(_e41);
    vec2 _e45 = uv;
    vec2 _e56 = chalkOffsetUV(_e45, R, u_edgeThickness, 1.0, -1.0);
    vec4 _e57 = scChild( vec2(_e56));
    vec4 _e58 = unpremultiplyAlpha(_e57);
    float _e59 = chalkLuma(_e58);
    vec2 _e62 = uv;
    vec2 _e73 = chalkOffsetUV(_e62, R, u_edgeThickness, -1.0, 0.0);
    vec4 _e74 = scChild( vec2(_e73));
    vec4 _e75 = unpremultiplyAlpha(_e74);
    float _e76 = chalkLuma(_e75);
    vec2 _e80 = uv;
    vec2 _e91 = chalkOffsetUV(_e80, R, u_edgeThickness, 1.0, 0.0);
    vec4 _e92 = scChild( vec2(_e91));
    vec4 _e93 = unpremultiplyAlpha(_e92);
    float _e94 = chalkLuma(_e93);
    vec2 _e97 = uv;
    vec2 _e108 = chalkOffsetUV(_e97, R, u_edgeThickness, -1.0, 1.0);
    vec4 _e109 = scChild( vec2(_e108));
    vec4 _e110 = unpremultiplyAlpha(_e109);
    float _e111 = chalkLuma(_e110);
    vec2 _e114 = uv;
    vec2 _e125 = chalkOffsetUV(_e114, R, u_edgeThickness, 0.0, 1.0);
    vec4 _e126 = scChild( vec2(_e125));
    vec4 _e127 = unpremultiplyAlpha(_e126);
    float _e128 = chalkLuma(_e127);
    vec2 _e131 = uv;
    vec2 _e142 = chalkOffsetUV(_e131, R, u_edgeThickness, 1.0, 1.0);
    vec4 _e143 = scChild( vec2(_e142));
    vec4 _e144 = unpremultiplyAlpha(_e143);
    float _e145 = chalkLuma(_e144);
    vec2 _e147 = uv;
    vec2 _e154 = uv;
    vec4 _e155 = scChild( vec2(_e154));
    vec4 _e156 = unpremultiplyAlpha(_e155);
    float _e157 = chalkLuma(_e156);
    vec2 _e160 = uv;
    vec4 _e161 = scChild( vec2(_e160));
    vec4 _e162 = unpremultiplyAlpha(_e161);
    vec4 _e192 = chalkboardCompose(vec4(_e25, _e42, _e59, _e76), vec4(_e94, _e111, _e128, _e145), _e147, R, vec4(_e157, _e162.w, 0.0, 0.0), vec4(u_edgeSensitivity, u_hatchScale, u_shading, u_grain), u_boardColor, u_chalkColor);
    composed_0_ = _e192;
    vec4 _e194 = composed_0_;
    vec3 _e196 = tone_linear(_e194.xyz);
    vec3 _e197 = linearToSrgb(_e196);
    float _e199 = composed_0_.w;
    O = vec4(_e197, _e199);
    return;
}
// ---- adapter (atlas) ----
const vec3 SC_BG = vec3(0.07, 0.07, 0.08); // shows through transparent pixels
void main() {
  scMain();
  O = vec4(O.rgb + SC_BG * (1.0 - O.a), 1.0);
  O.rgb += (h1(gl_FragCoord.xy + fract(T) * 61.0) - 0.5) / 255.0;
}
