// sc-flow-field.frag · Fluid-like distortion with constant smooth motion. Prepend _common.glsl.
// Source: https://github.com/shader-effects-inc/shaders/tree/2ec1d92664475defd215d264ad9a2b66e91e0853/packages/core/src/shaders/FlowField (shaders.com, shaders-core 1.7.0)
// Original authors: Shader Effects Inc. and the shaders contributors · Licence: MIT, see ../LICENSES/shaders-com-MIT.txt.
// Changes: ported from the WGSL the repo's own tests snapshot for this component ((b) RTT filter path (fragment)),
// translated to GLSL ES 3.00 with naga, then tidied: props became constants holding their defaults (colours are linear RGB, as
// the original converts them); the per-node clock is T x speed; uv, size and pointer come from the atlas header; the child layer is TX, read through scChild() (flipped, linearised);
// identifiers the header owns gained a trailing _; the premultiplied result is composited over a ground and dithered.
// ---- props (shaders.com defaults) ----
precision highp int;
const float u_detail = 2.0;
const float u_strength = 0.15;
const float u_speed = 0.0;
const float u_seed = 0.0;
const float u_evolutionSpeed = 0.0;
// ---- ported code ----
vec4 scChild(vec2 uv) { vec4 c = texture(TX, vec2(uv.x, 1.0 - uv.y)); return vec4(pow(c.rgb, vec3(2.2)) * c.a, c.a); }

struct final_Input {
    vec2 uv;
};

#define _vs2fs_location0 vec2(gl_FragCoord.x / R.x, 1.0 - gl_FragCoord.y / R.y) // top-left uv, like the WebGPU original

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

vec2 edgeMirrorUV(vec2 uv_1) {
    float mirrorX = (abs(uv_1.x) - 2.0 * trunc(abs(uv_1.x) / 2.0));
    float mirrorY = (abs(uv_1.y) - 2.0 * trunc(abs(uv_1.y) / 2.0));
    return vec2(((mirrorX >= 1.0) ? (2.0 - mirrorX) : mirrorX), ((mirrorY >= 1.0) ? (2.0 - mirrorY) : mirrorY));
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

uint mxHashInt2_(int x_1, int y, int z) {
    uint a_1 = (3735928584u + uint(x_1));
    uint b_1 = (3735928584u + uint(y));
    uint c_1 = (3735928584u + uint(z));
    uint _e10 = mxBjfinal(a_1, b_1, c_1);
    return _e10;
}

float mxGradientFloat3_(uint hash, float x_2, float y_1, float z_1) {
    bool local = false;
    uint h = (hash & 15u);
    float u = ((h < 8u) ? x_2 : y_1);
    if (!((h == 12u))) {
        local = (h == 14u);
    } else {
        local = true;
    }
    bool _e17 = local;
    float inner = (_e17 ? x_2 : z_1);
    float v_1 = ((h < 4u) ? y_1 : inner);
    float uu = (((h & 1u) != 0u) ? -(u) : u);
    float vv = (((h & 2u) != 0u) ? -(v_1) : v_1);
    return (uu + vv);
}

float mxTrilerp(float v0_, float v1_, float v2_, float v3_, float v4_, float v5_, float v6_, float v7_, float s, float t_1, float r) {
    float s1_ = (1.0 - s);
    float t1_ = (1.0 - t_1);
    float r1_ = (1.0 - r);
    return ((r1_ * ((t1_ * ((v0_ * s1_) + (v1_ * s))) + (t_1 * ((v2_ * s1_) + (v3_ * s))))) + (r * ((t1_ * ((v4_ * s1_) + (v5_ * s))) + (t_1 * ((v6_ * s1_) + (v7_ * s))))));
}

float mxGradientScale3d(float v) {
    return (0.982 * v);
}

float mxPerlinNoiseFloat3_(vec3 p) {
    int X = int(floor(p.x));
    int Y = int(floor(p.y));
    int Z = int(floor(p.z));
    float fx = (p.x - float(X));
    float fy = (p.y - float(Y));
    float fz = (p.z - float(Z));
    float _e19 = mxFade(fx);
    float _e20 = mxFade(fy);
    float _e21 = mxFade(fz);
    uint _e22 = mxHashInt2_(X, Y, Z);
    float _e23 = mxGradientFloat3_(_e22, fx, fy, fz);
    uint _e26 = mxHashInt2_((X + 1), Y, Z);
    float _e29 = mxGradientFloat3_(_e26, (fx - 1.0), fy, fz);
    uint _e32 = mxHashInt2_(X, (Y + 1), Z);
    float _e35 = mxGradientFloat3_(_e32, fx, (fy - 1.0), fz);
    uint _e40 = mxHashInt2_((X + 1), (Y + 1), Z);
    float _e45 = mxGradientFloat3_(_e40, (fx - 1.0), (fy - 1.0), fz);
    uint _e48 = mxHashInt2_(X, Y, (Z + 1));
    float _e51 = mxGradientFloat3_(_e48, fx, fy, (fz - 1.0));
    uint _e56 = mxHashInt2_((X + 1), Y, (Z + 1));
    float _e61 = mxGradientFloat3_(_e56, (fx - 1.0), fy, (fz - 1.0));
    uint _e66 = mxHashInt2_(X, (Y + 1), (Z + 1));
    float _e71 = mxGradientFloat3_(_e66, fx, (fy - 1.0), (fz - 1.0));
    uint _e78 = mxHashInt2_((X + 1), (Y + 1), (Z + 1));
    float _e85 = mxGradientFloat3_(_e78, (fx - 1.0), (fy - 1.0), (fz - 1.0));
    float _e86 = mxTrilerp(_e23, _e29, _e35, _e45, _e51, _e61, _e71, _e85, _e19, _e20, _e21);
    float _e87 = mxGradientScale3d(_e86);
    return _e87;
}

float mxNoiseFloat3_(vec3 p_1) {
    float _e1 = mxPerlinNoiseFloat3_(p_1);
    return _e1;
}

vec2 flowFieldUV(vec2 uv_2, float aspect, float scale, float strength, float time, float evolutionTime) {
    vec2 aspectCorrectedUV = vec2((uv_2.x * aspect), uv_2.y);
    float drift1_ = (time * 0.7);
    float evolve1_ = (evolutionTime * 0.2);
    float _e25 = mxNoiseFloat3_(vec3(((aspectCorrectedUV.x * scale) + (drift1_ * 0.3)), ((aspectCorrectedUV.y * scale) + (drift1_ * 0.5)), evolve1_));
    float angle1_ = (_e25 * 6.2831855);
    vec2 flow1_ = vec2(cos(angle1_), sin(angle1_));
    float drift2_ = (time * 0.5);
    float evolve2_ = (evolutionTime * 0.15);
    float _e56 = mxNoiseFloat3_(vec3((((aspectCorrectedUV.x * (scale * 2.3)) + (drift2_ * -0.4)) + 173.5), (((aspectCorrectedUV.y * (scale * 2.3)) + (drift2_ * 0.3)) + 291.7), (evolve2_ + 50.0)));
    float angle2_ = (_e56 * 6.2831855);
    vec2 flow2_ = vec2(cos(angle2_), sin(angle2_));
    float drift3_ = (time * 0.3);
    float evolve3_ = (evolutionTime * 0.1);
    float _e87 = mxNoiseFloat3_(vec3((((aspectCorrectedUV.x * (scale * 4.7)) + (drift3_ * 0.2)) + 527.3), (((aspectCorrectedUV.y * (scale * 4.7)) + (drift3_ * -0.6)) + 839.1), (evolve3_ + 100.0)));
    float angle3_ = (_e87 * 6.2831855);
    vec2 flow3_ = vec2(cos(angle3_), sin(angle3_));
    vec2 combinedFlow = ((flow1_ + (flow2_ * 0.5)) + (flow3_ * 0.25));
    float flowLength = max(length(combinedFlow), 0.001);
    vec2 normalizedFlow = (combinedFlow / vec2(flowLength));
    vec2 finalFlow = vec2(((normalizedFlow.x * strength) / aspect), (normalizedFlow.y * strength));
    return vec2((uv_2.x + finalFlow.x), (uv_2.y + finalFlow.y));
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
    vec4 composed_0_ = vec4(0.0);
    uv = vec2(in_.uv.x, (1.0 - in_.uv.y));
    vec2 _e16 = uv;
    vec2 _e51 = flowFieldUV(_e16, (R.x / R.y), u_detail, u_strength, (((T * u_speed) + u_seed) * 0.1), (((T * u_evolutionSpeed) + u_seed) * 0.1));
    vec2 _e52 = edgeMirrorUV(_e51);
    vec4 _e53 = scChild( vec2(_e52));
    vec4 _e54 = unpremultiplyAlpha(_e53);
    vec4 _e59 = blend_normal(vec4(1.0, 1.0, 1.0, 0.0), _e54, 1.0);
    composed_0_ = _e59;
    vec4 _e61 = composed_0_;
    vec3 _e63 = tone_linear(_e61.xyz);
    vec3 _e64 = linearToSrgb(_e63);
    float _e66 = composed_0_.w;
    O = vec4(_e64, _e66);
    return;
}
// ---- adapter (atlas) ----
const vec3 SC_BG = vec3(0.07, 0.07, 0.08); // shows through transparent pixels
void main() {
  scMain();
  O = vec4(O.rgb + SC_BG * (1.0 - O.a), 1.0);
  O.rgb += (h1(gl_FragCoord.xy + fract(T) * 61.0) - 0.5) / 255.0;
}
