// sc-carbon-fiber.frag · Photorealistic woven carbon fibre — interlaced tows whose anisotropic sheen flips ninety degrees cell to cell, raised into a quilted weave and finished with a glossy clearcoat that mirrors the studio. Plain or twill, in any shape.. Prepend _common.glsl.
// Source: https://github.com/shader-effects-inc/shaders/tree/2ec1d92664475defd215d264ad9a2b66e91e0853/packages/core/src/shaders/CarbonFiber (shaders.com, shaders-core 1.7.0)
// Original authors: Shader Effects Inc. and the shaders contributors · Licence: MIT, see ../LICENSES/shaders-com-MIT.txt.
// Changes: ported from the WGSL the repo's own tests snapshot for this component ((a) flat twill weave),
// translated to GLSL ES 3.00 with naga, then tidied: props became constants holding their defaults (colours are linear RGB, as
// the original converts them); the per-node clock is T x speed; uv, size and pointer come from the atlas header;
// identifiers the header owns gained a trailing _; the premultiplied result is composited over a ground and dithered.
// ---- props (shaders.com defaults) ----
precision highp int;
const vec2 u_center = vec2(0.5, 0.5);
const float u_scale = 1.0;
const float u_rotation = 0.0;
const float u_saRadius = 0.35;
const float u_saSides = 6.0;
const float u_saRounding = 0.0;
const float u_saInnerRatio = 0.4;
const float u_saRotation = 0.0;
const float u_saHeight = 0.25;
const float u_saOffset = 0.2;
const float u_saAperture = 270.0;
const float u_bevelWidth = 0.05;
const float u_bevelShape = 0.0;
const float u_weaveAngle = 0.0;
const float u_weaveScale = 30.0;
const float u_relief = 0.5;
const float u_lightAngle = 215.0;
const float u_roughness = 0.5;
const float u_envRotation = 0.0;
const float u_environment = 2.0;
const float u_clearcoat = 1.2;
const vec4 u_darkColor = vec4(0.003405, 0.003666, 0.004322, 1.0);
const vec4 u_lightColor = vec4(0.489363, 0.508094, 0.55931, 1.0);
const float u_fiberSheen = 1.2;
const float u_edgeSoftness = 0.05;
// ---- ported code ----
struct TangentFrame {
    vec3 tangent;
    vec3 bitangent;
};
struct WardSpecularInput {
    vec3 normal;
    vec3 tangent;
    vec3 light;
    vec3 view;
    float alphaAlong;
    float alphaAcross;
};
struct final_Input {
    vec2 uv;
};

#define _vs2fs_location0 vec2(gl_FragCoord.x / R.x, 1.0 - gl_FragCoord.y / R.y) // top-left uv, like the WebGPU original

vec2 sdfSpaceUV(vec2 center, float scale, float rotation, vec2 uv_1, float aspect) {
    float centerX = center.x;
    float centerY = (1.0 - center.y);
    float dxAc = ((uv_1.x - centerX) * aspect);
    float dy_1 = (uv_1.y - centerY);
    float rotRad = (rotation * 0.017453292);
    float cosR = cos(rotRad);
    float sinR = sin(rotRad);
    float rdx = ((dxAc * cosR) + (dy_1 * sinR));
    float rdy = ((dy_1 * cosR) - (dxAc * sinR));
    return vec2(((rdx / scale) + 0.5), ((rdy / scale) + 0.5));
}

float circleSdf(float dx, float dy, float radius) {
    return (sqrt(((dx * dx) + (dy * dy))) - radius);
}

vec4 analyticSdf_circleSDF(vec2 uv_2, float r, float n, float round_1_, float inner, float rot, float h, float off, float ap) {
    float dist = 0.0;
    float dx_1 = (uv_2.x - 0.5);
    float dy_2 = (uv_2.y - 0.5);
    float rotRad_1 = (rot * 0.017453292);
    float cosR_1 = cos(rotRad_1);
    float sinR_1 = sin(rotRad_1);
    float rdx_1 = ((dx_1 * cosR_1) + (dy_2 * sinR_1));
    float rdy_1 = ((dy_2 * cosR_1) - (dx_1 * sinR_1));
    float _e27 = circleSdf(rdx_1, rdy_1, r);
    dist = _e27;
    float _e28 = dist;
    return vec4(_e28, 0.0, 0.0, 1.0);
}

bool outsideShape(float sdf, float pxH) {
    return (sdf > (pxH * 2.0));
}

vec2 offsetUV(vec2 uv_3, float ox, float oy) {
    return vec2((uv_3.x + ox), (uv_3.y + oy));
}

vec3 bevelledFlatNormal(vec2 grad, float sinTilt) {
    float glen = max(length(grad), 0.0001);
    float sB = min(sinTilt, 0.9995);
    return vec3(((grad.x / glen) * sB), ((grad.y / glen) * sB), (sqrt((1.0 - (sB * sB))) * -1.0));
}

vec2 fieldGradient(vec4 surf0_, vec4 surfX, vec4 surfY, float eps) {
    return vec2(((surfX.x - surf0_.x) / eps), ((surfY.x - surf0_.x) / eps));
}

float bevelSin(float t, float shape) {
    float sRound = (1.0 - t);
    float k1_ = smoothstep(0.0, 0.14, t);
    float k2_ = smoothstep(0.68, 0.92, t);
    float sMach = mix(1.0, (0.72 * (1.0 - k2_)), k1_);
    return mix(sRound, sMach, shape);
}

vec2 patternCoords(vec2 sdfUV, vec4 surf0_1, float volumetric) {
    return vec2(((volumetric > 0.5) ? surf0_1.y : (sdfUV.x - 0.5)), ((volumetric > 0.5) ? surf0_1.z : (sdfUV.y - 0.5)));
}

float mxFade(float t_1) {
    return (((t_1 * t_1) * t_1) * ((t_1 * ((t_1 * 6.0) - 15.0)) + 10.0));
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
    uint h_1 = (hash & 7u);
    float u = ((h_1 < 4u) ? x_2 : y_1);
    float v_1 = (2.0 * ((h_1 < 4u) ? y_1 : x_2));
    float uu = (((h_1 & 1u) != 0u) ? -(u) : u);
    float vv = (((h_1 & 2u) != 0u) ? -(v_1) : v_1);
    return (uu + vv);
}

float mxBilerp(float v0_, float v1_, float v2_, float v3_, float s, float t_2) {
    float s1_ = (1.0 - s);
    return (((1.0 - t_2) * ((v0_ * s1_) + (v1_ * s))) + (t_2 * ((v2_ * s1_) + (v3_ * s))));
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

float mxNoiseFloat2_(vec2 p_1) {
    float _e1 = mxPerlinNoiseFloat2_(p_1);
    return _e1;
}

vec3 perspectiveViewRay(vec2 uv_4, float aspect_1, float fov) {
    return normalize(vec3((((uv_4.x - 0.5) * aspect_1) * fov), ((uv_4.y - 0.5) * fov), 1.0));
}

float studio5Softbox(float rx, float ry, float envC, float envS, float keyRad, float drift, float envStr, float skyGain) {
    float lum = 0.0;
    float ex = ((rx * envC) - (ry * envS));
    float ey = ((rx * envS) + (ry * envC));
    vec2 p_3 = vec2(ex, ey);
    float sky = smoothstep(-0.7, 0.85, ey);
    lum = ((sky * sky) * skyGain);
    float r0_ = (keyRad * 1.0);
    float _e23 = lum;
    lum = (_e23 + ((smoothstep(r0_, (r0_ * 0.2), length((p_3 - vec2((0.0 + drift), 0.55)))) * 1.7) * envStr));
    float r1_ = (keyRad * 1.15);
    float _e39 = lum;
    lum = (_e39 + ((smoothstep(r1_, (r1_ * 0.2), length((p_3 - vec2((-0.55 + drift), 0.18)))) * 1.05) * envStr));
    float r2_ = (keyRad * 1.0);
    float _e55 = lum;
    lum = (_e55 + ((smoothstep(r2_, (r2_ * 0.2), length((p_3 - vec2((0.55 + drift), 0.1)))) * 1.0) * envStr));
    float r3_ = (keyRad * 1.3);
    float _e71 = lum;
    lum = (_e71 + ((smoothstep(r3_, (r3_ * 0.2), length((p_3 - vec2((0.2 + drift), -0.5)))) * 0.7) * envStr));
    float r4_ = (keyRad * 1.1);
    float _e87 = lum;
    lum = (_e87 + ((smoothstep(r4_, (r4_ * 0.2), length((p_3 - vec2((-0.35 + drift), -0.25)))) * 0.85) * envStr));
    float _e101 = lum;
    return _e101;
}

TangentFrame orthonormalTangentFrame(vec3 normal, vec3 dir) {
    vec3 T3_ = normalize((dir - (normal * dot(normal, dir))));
    vec3 B3_ = vec3(((normal.y * T3_.z) - (normal.z * T3_.y)), ((normal.z * T3_.x) - (normal.x * T3_.z)), ((normal.x * T3_.y) - (normal.y * T3_.x)));
    return TangentFrame(T3_, B3_);
}

float wardAnisotropicSpecular(WardSpecularInput p_2) {
    TangentFrame _e3 = orthonormalTangentFrame(p_2.normal, p_2.tangent);
    vec3 H = normalize((p_2.light - p_2.view));
    float hT = dot(H, _e3.tangent);
    float hB = dot(H, _e3.bitangent);
    float hN = clamp(abs(dot(H, p_2.normal)), 0.0001, 1.0);
    float aT = max(p_2.alphaAlong, 0.0001);
    float aB = max(p_2.alphaAcross, 0.0001);
    float expo = ((((hT / aT) * (hT / aT)) + ((hB / aB) * (hB / aB))) / ((hN + 1.0) * 0.5));
    return exp((expo * -1.0));
}

float insideMask(float sdf_1, float sharpEdge, float pxH_1, float minPixels) {
    float w = max((sharpEdge * 0.03125), (pxH_1 * minPixels));
    return clamp(((sdf_1 * -1.0) / w), 0.0, 1.0);
}

float silhouetteAlpha(float sdf_2, float edgeSoftness, float pxH_2) {
    float sharpEdge_1 = max((edgeSoftness * 0.5), 0.001);
    float _e10 = insideMask(sdf_2, sharpEdge_1, pxH_2, 1.5);
    return smoothstep(0.0, 1.0, _e10);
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
    vec4 carbonFiber_0_ = vec4(0.0, 0.0, 0.0, 0.0);
    vec4 composed_36_ = vec4(0.0);
    uv = vec2(in_.uv.x, (1.0 - in_.uv.y));
    vec2 _e21 = uv;
    vec2 _e26 = sdfSpaceUV(u_center, u_scale, u_rotation, _e21, (R.x / R.y));
    vec4 _e59 = analyticSdf_circleSDF(_e26, u_saRadius, u_saSides, u_saRounding, u_saInnerRatio, u_saRotation, u_saHeight, u_saOffset, u_saAperture);
    float sdf_1_ = (_e59.x / u_scale);
    float pxH_4_ = (1.0 / R.y);
    bool _e79 = outsideShape(sdf_1_, pxH_4_);
    if (!(_e79)) {
        vec2 _e83 = offsetUV(_e26, 0.01, 0.0);
        vec4 _e116 = analyticSdf_circleSDF(_e83, u_saRadius, u_saSides, u_saRounding, u_saInnerRatio, u_saRotation, u_saHeight, u_saOffset, u_saAperture);
        vec2 _e119 = offsetUV(_e26, 0.0, 0.01);
        vec4 _e152 = analyticSdf_circleSDF(_e119, u_saRadius, u_saSides, u_saRounding, u_saInnerRatio, u_saRotation, u_saHeight, u_saOffset, u_saAperture);
        vec2 _e154 = fieldGradient(_e59, _e116, _e152, 0.01);
        float _e170 = bevelSin(clamp((-(sdf_1_) / max(u_bevelWidth, 0.003)), 0.0, 1.0), u_bevelShape);
        vec3 _e171 = bevelledFlatNormal(_e154, _e170);
        vec2 weaveT_11_ = vec2(cos((u_weaveAngle * 0.017453292)), sin((u_weaveAngle * 0.017453292)));
        vec2 weaveP_10_ = vec2(-(weaveT_11_.y), weaveT_11_.x);
        vec2 _e192 = patternCoords(_e26, _e59, 0.0);
        float along_16_ = dot(_e192, weaveT_11_);
        float wA_15_ = (along_16_ * u_weaveScale);
        float cellX_14_ = floor(wA_15_);
        float across_20_ = dot(_e192, weaveP_10_);
        float wB_19_ = (across_20_ * u_weaveScale);
        float cellY_18_ = floor(wB_19_);
        float s4_13_ = ((cellX_14_ - cellY_18_) + 64.0);
        float parity_12_ = (((s4_13_ - (4.0 * floor((s4_13_ / 4.0)))) >= 2.0) ? 1.0 : 0.0);
        vec2 crossAxis_9_ = mix(weaveP_10_, weaveT_11_, parity_12_);
        float fB_23_ = (fract(wB_19_) - 0.5);
        float fA_24_ = (fract(wA_15_) - 0.5);
        float acrossLocal_22_ = mix(fB_23_, fA_24_, parity_12_);
        float alongLocal_25_ = mix(along_16_, across_20_, parity_12_);
        float _e248 = mxNoiseFloat2_(vec2((alongLocal_25_ * 2.0), (acrossLocal_22_ * 40.0)));
        float crossTilt_21_ = ((sin((acrossLocal_22_ * 3.1415927)) * (u_relief * 0.32)) + ((sin((acrossLocal_22_ * 43.982296)) + (_e248 * 0.18)) * 0.13));
        vec3 n_5_ = normalize(vec3((_e171.x + (crossAxis_9_.x * crossTilt_21_)), (_e171.y + (crossAxis_9_.y * crossTilt_21_)), _e171.z));
        vec2 light_27_ = vec2(cos((u_lightAngle * 0.017453292)), sin((u_lightAngle * 0.017453292)));
        vec3 L_26_ = normalize(vec3(light_27_.x, light_27_.y, -0.7));
        vec2 fiber_28_ = mix(weaveT_11_, weaveP_10_, parity_12_);
        vec2 _e287 = uv;
        vec3 _e300 = perspectiveViewRay(_e287, (R.x / R.y), 0.6);
        float rough_31_ = clamp(u_roughness, 0.0, 1.0);
        float baseA_30_ = mix(0.06, 0.5, rough_31_);
        vec3 R_33_ = reflect(_e300, n_5_);
        vec2 env_34_ = vec2(cos((u_envRotation * 0.017453292)), sin((u_envRotation * 0.017453292)));
        float grazing_35_ = (1.0 - clamp(-(dot(n_5_, _e300)), 0.0, 1.0));
        float _e345 = studio5Softbox(R_33_.x, R_33_.y, env_34_.x, env_34_.y, 0.16, 0.0, u_environment, 0.3);
        float coat_32_ = ((_e345 * (0.05 + (pow(grazing_35_, 5.0) * 0.95))) * u_clearcoat);
        float _e387 = wardAnisotropicSpecular(WardSpecularInput(n_5_, vec3(fiber_28_.x, fiber_28_.y, 0.0), L_26_, _e300, (baseA_30_ * 6.0), baseA_30_));
        float _e419 = silhouetteAlpha(sdf_1_, u_edgeSoftness, pxH_4_);
        carbonFiber_0_ = vec4(((mix(u_darkColor.xyz, u_lightColor.xyz, vec3(clamp(((0.035 + (clamp(((dot(n_5_, L_26_) * 0.5) + 0.5), 0.0, 1.0) * 0.1)) + (_e387 * u_fiberSheen)), 0.0, 1.3))) * mix(0.5, 1.0, smoothstep(0.0, 0.05, min((0.5 - abs(fA_24_)), (0.5 - abs(fB_23_)))))) + vec3(coat_32_)), _e419);
    }
    vec4 _e421 = carbonFiber_0_;
    composed_36_ = _e421;
    vec4 _e423 = composed_36_;
    vec3 _e425 = tone_linear(_e423.xyz);
    vec3 _e426 = linearToSrgb(_e425);
    float _e428 = composed_36_.w;
    O = vec4(_e426, _e428);
    return;
}
// ---- adapter (atlas) ----
const vec3 SC_BG = vec3(0.07, 0.07, 0.08); // shows through transparent pixels
void main() {
  scMain();
  O = vec4(O.rgb + SC_BG * (1.0 - O.a), 1.0);
  O.rgb += (h1(gl_FragCoord.xy + fract(T) * 61.0) - 0.5) / 255.0;
}
