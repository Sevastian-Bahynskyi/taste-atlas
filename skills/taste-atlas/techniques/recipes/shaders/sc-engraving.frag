// sc-engraving.frag · Copper-plate line engraving — the image is redrawn as flowing line work whose weight swells with darkness, lines displaced by the form like a banknote portrait: a single plate, cross-hatched shadow plates, or one continuous spiral cut. Prepend _common.glsl.
// Source: https://github.com/shader-effects-inc/shaders/tree/2ec1d92664475defd215d264ad9a2b66e91e0853/packages/core/src/shaders/Engraving (shaders.com, shaders-core 1.7.0)
// Original authors: Shader Effects Inc. and the shaders contributors · Licence: MIT, see ../LICENSES/shaders-com-MIT.txt.
// Changes: ported from the WGSL the repo's own tests snapshot for this component ((a) RTT line-work filter (default cross-hatch)),
// translated to GLSL ES 3.00 with naga, then tidied: props became constants holding their defaults (colours are linear RGB, as
// the original converts them); the per-node clock is T x speed; uv, size and pointer come from the atlas header; the child layer is TX, read through scChild() (flipped, linearised);
// identifiers the header owns gained a trailing _; the premultiplied result is composited over a ground and dithered.
// ---- props (shaders.com defaults) ----
precision highp int;
const vec4 u_paperColor = vec4(0.895843, 0.856641, 0.769826, 1.0);
const vec4 u_inkColor = vec4(0.009738, 0.007106, 0.005401, 1.0);
const vec2 u_center = vec2(0.5, 0.5);
const float u_angle = 8.0;
const float u_frequency = 90.0;
const float u_relief = 0.6;
const float u_waviness = 0.35;
const float u_contrast = 1.15;
// ---- ported code ----
vec4 scChild(vec2 uv) { vec4 c = texture(TX, vec2(uv.x, 1.0 - uv.y)); return vec4(pow(c.rgb, vec3(2.2)) * c.a, c.a); }

struct final_Input {
    vec2 uv;
};

#define _vs2fs_location0 vec2(gl_FragCoord.x / R.x, 1.0 - gl_FragCoord.y / R.y) // top-left uv, like the WebGPU original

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

float noise_mxNoiseFloat2_(vec2 p_1) {
    float _e1 = mxPerlinNoiseFloat2_(p_1);
    return _e1;
}

float hatchPlate(vec2 p_2, float angleDeg, float frequency, float reliefPhase, float level, float aa) {
    float angleRad = (angleDeg * 0.017453292);
    float c_1 = cos(angleRad);
    float s_1 = sin(angleRad);
    float w = ((p_2.x * (s_1 * -1.0)) + (p_2.y * c_1));
    float phase = (((w * frequency) * 6.2831855) + reliefPhase);
    float v_2 = cos(phase);
    float thr = mix(-1.15, 1.15, clamp(level, 0.0, 1.0));
    return smoothstep((thr - aa), (thr + aa), v_2);
}

vec4 lineworkComposite_1_(vec4 childColor, vec2 uv_1, float aspect, vec4 paper, vec4 ink, vec2 center, vec4 p0_, vec4 p1_) {
    float cover = 0.0;
    float angleDeg_1 = p0_.x;
    float frequency_1 = p0_.y;
    float relief = p0_.z;
    float waviness = p0_.w;
    float contrast = p1_.x;
    float viewportY = p1_.y;
    float lum = dot(vec3(childColor.x, childColor.y, childColor.z), vec3(0.299, 0.587, 0.114));
    float level_1 = clamp((0.5 + ((lum - 0.5) * contrast)), 0.0, 1.0);
    vec2 pa = vec2((uv_1.x * aspect), uv_1.y);
    float _e37 = noise_mxNoiseFloat2_((pa * 3.1));
    float _e44 = noise_mxNoiseFloat2_(((pa * 3.1) + vec2(7.31, 3.77)));
    vec2 p_3 = (pa + (vec2(_e37, _e44) * (waviness * 0.06)));
    float aa_1 = clamp(((frequency_1 * 6.2831855) / max(viewportY, 1.0)), 0.02, 1.0);
    float reliefPhase_1 = ((relief * level_1) * 9.42);
    {
        float _e63 = hatchPlate(p_3, angleDeg_1, frequency_1, reliefPhase_1, level_1, aa_1);
        float level2_ = clamp((level_1 / 0.55), 0.0, 1.0);
        float _e75 = hatchPlate(p_3, (angleDeg_1 + 72.0), (frequency_1 * 0.92), (reliefPhase_1 * 0.7), level2_, aa_1);
        float level3_ = clamp((level_1 / 0.28), 0.0, 1.0);
        float _e87 = hatchPlate(p_3, (angleDeg_1 - 38.0), (frequency_1 * 1.13), (reliefPhase_1 * 0.5), level3_, aa_1);
        cover = max(_e63, max(_e75, _e87));
    }
    float _e98 = cover;
    vec3 rgb = mix(vec3(paper.x, paper.y, paper.z), vec3(ink.x, ink.y, ink.z), vec3(_e98));
    float _e104 = cover;
    float alpha = (childColor.w * mix(paper.w, ink.w, _e104));
    return vec4(rgb.x, rgb.y, rgb.z, alpha);
}

vec4 unpremultiplyAlpha(vec4 color) {
    float alpha_1 = color.w;
    vec3 straightRGB = ((alpha_1 > 0.001) ? (color.xyz / vec3(alpha_1)) : vec3(0.0));
    return vec4(straightRGB, alpha_1);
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
    vec2 _e11 = uv;
    vec4 _e12 = scChild( vec2(_e11));
    vec4 _e13 = unpremultiplyAlpha(_e12);
    vec2 _e14 = uv;
    vec4 _e60 = lineworkComposite_1_(_e13, _e14, (R.x / R.y), u_paperColor, u_inkColor, u_center, vec4(u_angle, u_frequency, u_relief, u_waviness), vec4(u_contrast, R.y, 0.0, 0.0));
    composed_0_ = _e60;
    vec4 _e62 = composed_0_;
    vec3 _e64 = tone_linear(_e62.xyz);
    vec3 _e65 = linearToSrgb(_e64);
    float _e67 = composed_0_.w;
    O = vec4(_e65, _e67);
    return;
}
// ---- adapter (atlas) ----
const vec3 SC_BG = vec3(0.07, 0.07, 0.08); // shows through transparent pixels
void main() {
  scMain();
  O = vec4(O.rgb + SC_BG * (1.0 - O.a), 1.0);
  O.rgb += (h1(gl_FragCoord.xy + fract(T) * 61.0) - 0.5) / 255.0;
}
