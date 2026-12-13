// sc-spherize.frag · Map content onto a 3D sphere surface with depth distortion. Prepend _common.glsl.
// Source: https://github.com/shader-effects-inc/shaders/tree/2ec1d92664475defd215d264ad9a2b66e91e0853/packages/core/src/shaders/Spherize (shaders.com, shaders-core 1.7.0)
// Original authors: Shader Effects Inc. and the shaders contributors · Licence: MIT, see ../LICENSES/shaders-com-MIT.txt.
// Changes: ported from the WGSL the repo's own tests snapshot for this component ((a) RTT sphere distortion),
// translated to GLSL ES 3.00 with naga, then tidied: props became constants holding their defaults (colours are linear RGB, as
// the original converts them); the per-node clock is T x speed; uv, size and pointer come from the atlas header; the child layer is TX, read through scChild() (flipped, linearised);
// identifiers the header owns gained a trailing _; the premultiplied result is composited over a ground and dithered.
// ---- props (shaders.com defaults) ----
precision highp int;
const vec2 u_center = vec2(0.5, 0.5);
const float u_radius = 1.0;
const float u_depth = 1.0;
const vec4 u_lightColor = vec4(1.0, 1.0, 1.0, 1.0);
const vec2 u_lightPosition = vec2(0.3, 0.7);
const float u_lightIntensity = 0.5;
const float u_lightSoftness = 0.5;
// ---- ported code ----
vec4 scChild(vec2 uv) { vec4 c = texture(TX, vec2(uv.x, 1.0 - uv.y)); return vec4(pow(c.rgb, vec3(2.2)) * c.a, c.a); }

struct SphereBulge {
    vec2 uv;
    float coverage;
    vec3 normal;
};
struct final_Input {
    vec2 uv;
};

#define _vs2fs_location0 vec2(gl_FragCoord.x / R.x, 1.0 - gl_FragCoord.y / R.y) // top-left uv, like the WebGPU original

SphereBulge sphereBulge(vec2 uv_1, vec2 viewport, vec2 center, float radius, float depth) {
    float aspect = (viewport.x / viewport.y);
    float centerX = center.x;
    float centerY = (1.0 - center.y);
    float cuX = ((uv_1.x - centerX) * aspect);
    float cuY = (uv_1.y - centerY);
    float sphereX = ((cuX * 2.0) / radius);
    float sphereY = ((cuY * 2.0) / radius);
    float radiusSq = ((sphereX * sphereX) + (sphereY * sphereY));
    float sphereAlpha = (1.0 - smoothstep(0.98, 1.0, radiusSq));
    float z = sqrt(max(0.0, (1.0 - radiusSq)));
    float depthFactor = (1.0 + (z * depth));
    float finalX = (((sphereX / depthFactor) * radius) / 2.0);
    float finalY = (((sphereY / depthFactor) * radius) / 2.0);
    float transformedX = ((finalX / aspect) + centerX);
    float transformedY = (finalY + centerY);
    vec3 normal_1 = normalize(vec3(sphereX, sphereY, z));
    return SphereBulge(vec2(transformedX, transformedY), sphereAlpha, normal_1);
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

vec4 rimComposite(vec4 straight, vec3 lightColor, float rim, float coverage) {
    float r = (straight.x + (lightColor.x * rim));
    float g = (straight.y + (lightColor.y * rim));
    float b = (straight.z + (lightColor.z * rim));
    float a = (straight.w * coverage);
    return vec4(r, g, b, a);
}

vec4 unpremultiplyAlpha(vec4 color) {
    float alpha = color.w;
    vec3 straightRGB = ((alpha > 0.001) ? (color.xyz / vec3(alpha)) : vec3(0.0));
    return vec4(straightRGB, alpha);
}

float rimLight(vec3 normal, vec2 lightPos, float intensity, float softness) {
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    float fresnelPower = (1.0 + (4.0 * (1.0 - softness)));
    float fresnel = pow((1.0 - max(dot(normal, viewDir), 0.0)), fresnelPower);
    float lightDir2Dx = ((lightPos.x - 0.5) * 2.0);
    float lightDir2Dy = (((1.0 - lightPos.y) - 0.5) * 2.0);
    vec2 normalDir = normalize(vec2((normal.x + 0.0001), (normal.y + 0.0001)));
    vec2 lightDirNorm = normalize(vec2((lightDir2Dx + 0.0001), (lightDir2Dy + 0.0001)));
    float directionality = max(0.0, dot(normalDir, lightDirNorm));
    float directionalBias = pow(directionality, 2.0);
    return (((fresnel * directionalBias) * intensity) * 2.0);
}

vec3 linearToSrgb(vec3 color_1) {
    vec3 a_1 = ((pow(color_1, vec3(0.41666)) * 1.055) - vec3(0.055));
    vec3 b_1 = (color_1 * 12.92);
    bvec3 factor = lessThanEqual(color_1, vec3(0.0031308));
    return mix(a_1, b_1, factor);
}

vec3 tone_linear(vec3 color_2) {
    return vec3(color_2.x, color_2.y, color_2.z);
}

void scMain() {
    final_Input in_ = final_Input(_vs2fs_location0);
    vec2 uv = vec2(0.0);
    vec4 crOut_6_ = vec4(0.0, 0.0, 0.0, 0.0);
    vec4 composed_8_ = vec4(0.0);
    uv = vec2(in_.uv.x, (1.0 - in_.uv.y));
    vec2 _e9 = uv;
    SphereBulge _e26 = sphereBulge(_e9, R, u_center, u_radius, u_depth);
    vec2 crUV_0_ = _e26.uv;
    vec2 crSize_1_ = vec2(uvec2(textureSize(TX, 0).xy));
    vec3 _e33 = catmullRomAxisPositions(crUV_0_.x, crSize_1_.x);
    vec3 _e36 = catmullRomAxisPositions(crUV_0_.y, crSize_1_.y);
    vec3 _e39 = catmullRomAxisWeights(crUV_0_.x, crSize_1_.x);
    vec3 _e42 = catmullRomAxisWeights(crUV_0_.y, crSize_1_.y);
    vec4 _e49 = crOut_6_;
    vec4 _e55 = scChild( vec2(vec2(_e33.x, _e36.x)));
    crOut_6_ = (_e49 + (_e55 * (_e39.x * _e42.x)));
    vec4 _e61 = crOut_6_;
    vec4 _e67 = scChild( vec2(vec2(_e33.y, _e36.x)));
    crOut_6_ = (_e61 + (_e67 * (_e39.y * _e42.x)));
    vec4 _e73 = crOut_6_;
    vec4 _e79 = scChild( vec2(vec2(_e33.z, _e36.x)));
    crOut_6_ = (_e73 + (_e79 * (_e39.z * _e42.x)));
    vec4 _e85 = crOut_6_;
    vec4 _e91 = scChild( vec2(vec2(_e33.x, _e36.y)));
    crOut_6_ = (_e85 + (_e91 * (_e39.x * _e42.y)));
    vec4 _e97 = crOut_6_;
    vec4 _e103 = scChild( vec2(vec2(_e33.y, _e36.y)));
    crOut_6_ = (_e97 + (_e103 * (_e39.y * _e42.y)));
    vec4 _e109 = crOut_6_;
    vec4 _e115 = scChild( vec2(vec2(_e33.z, _e36.y)));
    crOut_6_ = (_e109 + (_e115 * (_e39.z * _e42.y)));
    vec4 _e121 = crOut_6_;
    vec4 _e127 = scChild( vec2(vec2(_e33.x, _e36.z)));
    crOut_6_ = (_e121 + (_e127 * (_e39.x * _e42.z)));
    vec4 _e133 = crOut_6_;
    vec4 _e139 = scChild( vec2(vec2(_e33.y, _e36.z)));
    crOut_6_ = (_e133 + (_e139 * (_e39.y * _e42.z)));
    vec4 _e145 = crOut_6_;
    vec4 _e151 = scChild( vec2(vec2(_e33.z, _e36.z)));
    crOut_6_ = (_e145 + (_e151 * (_e39.z * _e42.z)));
    vec4 _e157 = crOut_6_;
    crOut_6_ = max(_e157, vec4(0.0, 0.0, 0.0, 0.0));
    vec4 _e164 = crOut_6_;
    vec4 _e165 = unpremultiplyAlpha(_e164);
    float _e184 = rimLight(_e26.normal, u_lightPosition, u_lightIntensity, u_lightSoftness);
    vec4 _e186 = rimComposite(_e165, u_lightColor.xyz, _e184, _e26.coverage);
    composed_8_ = _e186;
    vec4 _e188 = composed_8_;
    vec3 _e190 = tone_linear(_e188.xyz);
    vec3 _e191 = linearToSrgb(_e190);
    float _e193 = composed_8_.w;
    O = vec4(_e191, _e193);
    return;
}
// ---- adapter (atlas) ----
const vec3 SC_BG = vec3(0.07, 0.07, 0.08); // shows through transparent pixels
void main() {
  scMain();
  O = vec4(O.rgb + SC_BG * (1.0 - O.a), 1.0);
  O.rgb += (h1(gl_FragCoord.xy + fract(T) * 61.0) - 0.5) / 255.0;
}
