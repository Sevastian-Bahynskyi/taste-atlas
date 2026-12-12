// sc-strands.frag · Flowing ribbons of light with a multi-color gradient. Prepend _common.glsl.
// Source: https://github.com/shader-effects-inc/shaders/tree/2ec1d92664475defd215d264ad9a2b66e91e0853/packages/core/src/shaders/Strands (shaders.com, shaders-core 1.7.0)
// Original authors: Shader Effects Inc. and the shaders contributors · Licence: MIT, see ../LICENSES/shaders-com-MIT.txt.
// Changes: ported from the WGSL the repo's own tests snapshot for this component ((a) animated multi-stop generator),
// translated to GLSL ES 3.00 with naga, then tidied: props became constants holding their defaults (colours are linear RGB, as
// the original converts them); the per-node clock is T x speed; uv, size and pointer come from the atlas header;
// identifiers the header owns gained a trailing _; the premultiplied result is composited over a ground and dithered.
// Defaults changed for the atlas (taste rules):
//   stops = [{'color':'#5e1b10','position':0},{'color':'#dd4300','position':0.34},{'color':'#ffa54b','position':0.67},{'color':'#fdf6d8','position':1}];
// ---- props (shaders.com defaults) ----
precision highp int;
const vec2 u_start = vec2(0.0, 0.5);
const vec2 u_end = vec2(1.0, 0.5);
const float u_amplitude = 2.0;
const float u_frequency = 0.3;
const float u_lineCount = 8.0;
const float u_lineWidth = 0.05;
const float u_softness = 0.05;
const float u_spread = 0.2;
const float u_colorScale = 1.0;
const float u_colorVariance = 1.0;
const float u_pinEdges = -1.0;
const float u_speed = 0.5;
const float u_colorSpeed = 1.0;
const float u_stopCount = 4.0;
const vec4 u_colorsArray[8] = vec4[8](vec4(0.094006, 0.014312, 0.007423, 1.0), vec4(0.60465, 0.078267, 0.016415, 1.0), vec4(0.889263, 0.396967, 0.108387, 1.0), vec4(0.97148, 0.923596, 0.70874, 1.0), vec4(0.0, 0.0, 0.0, 0.0), vec4(0.0, 0.0, 0.0, 0.0), vec4(0.0, 0.0, 0.0, 0.0), vec4(0.0, 0.0, 0.0, 0.0));
const vec4 u_positionsArray[2] = vec4[2](vec4(0.0, 0.34, 0.67, 1.0), vec4(0.0, 0.0, 0.0, 0.0));
const vec3 u_convertedColorsArray[8] = vec3[8](vec3(0.328928, 0.084835, 0.052746), vec3(0.60079, 0.158565, 0.121043), vec3(0.79617, 0.068317, 0.131474), vec3(0.970843, -0.00432, 0.039585), vec3(0.0, 0.0, 0.0), vec3(0.0, 0.0, 0.0), vec3(0.0, 0.0, 0.0), vec3(0.0, 0.0, 0.0));
// ---- ported code ----
struct MixStep {
    vec3 conv;
    float alpha;
};
struct final_Input {
    vec2 uv;
};

#define _vs2fs_location0 vec2(gl_FragCoord.x / R.x, 1.0 - gl_FragCoord.y / R.y) // top-left uv, like the WebGPU original

vec3 toneLift(vec3 rgb) {
    return pow(max(rgb, vec3(0.0)), vec3(0.85));
}

vec3 sRGBToP3_(vec3 srgb) {
    float r = (((srgb.x * 0.8224621) + (srgb.y * 0.177538)) + (srgb.z * 0.0));
    float g = (((srgb.x * 0.0331941) + (srgb.y * 0.9668058)) + (srgb.z * 0.0));
    float b_1 = (((srgb.x * 0.0170826) + (srgb.y * 0.0723974)) + (srgb.z * 0.9105199));
    return vec3(r, g, b_1);
}

vec3 oklabToRgb(vec3 lab) {
    float L = lab.x;
    float a_1 = lab.y;
    float b_2 = lab.z;
    float l = ((L + (a_1 * 0.39633778)) + (b_2 * 0.21580376));
    float m = ((L - (a_1 * 0.105561346)) - (b_2 * 0.06385417));
    float s = ((L - (a_1 * 0.08948418)) - (b_2 * 1.2914855));
    float l_1 = pow(l, 3.0);
    float m_1 = pow(m, 3.0);
    float s_1 = pow(s, 3.0);
    return vec3((((l_1 * 4.0767417) - (m_1 * 3.3077116)) + (s_1 * 0.23096994)), (((l_1 * -1.268438) + (m_1 * 2.6097574)) - (s_1 * 0.34131938)), (((l_1 * -0.0041960864) - (m_1 * 0.7034186)) + (s_1 * 1.7076147)));
}

vec4 ribbonPathFrame(vec2 uv_1, vec2 viewport, vec2 start, vec2 end, float pinFlag) {
    float aspectRatio = (viewport.x / max(viewport.y, 1e-6));
    vec2 startPos = vec2((start.x * aspectRatio), (1.0 - start.y));
    vec2 endPos = vec2((end.x * aspectRatio), (1.0 - end.y));
    vec2 aspectUV = vec2((uv_1.x * aspectRatio), uv_1.y);
    vec2 direction = vec2((endPos.x - startPos.x), (endPos.y - startPos.y));
    float len = max(length(direction), 1e-6);
    vec2 normalizedDir = vec2((direction.x / len), (direction.y / len));
    vec2 perpDir = vec2(-(normalizedDir.y), normalizedDir.x);
    vec2 relativePos = vec2((aspectUV.x - startPos.x), (aspectUV.y - startPos.y));
    float progress = (dot(relativePos, normalizedDir) / len);
    float perpDist = dot(relativePos, perpDir);
    bool pinOn = (pinFlag > 0.0);
    float clampedProg = clamp(progress, 0.0, 1.0);
    float pinch = (pinOn ? sin((clampedProg * 3.1415927)) : 1.0);
    float fade = (smoothstep(0.0, 0.06, progress) * (1.0 - smoothstep(0.94, 1.0, progress)));
    float edgeFade = (pinOn ? fade : 1.0);
    return vec4(progress, perpDist, pinch, edgeFade);
}

vec3 awMix(vec3 a, vec3 b, float wA, float wB, float sw) {
    return (((a * wA) + (b * wB)) / vec3(sw));
}

MixStep mixPreconvertedInSpace(vec3 convA, float alphaA, vec3 convB, float alphaB, float t) {
    float weightA = (alphaA * (1.0 - t));
    float weightB = (alphaB * t);
    float totalWeight = (weightA + weightB);
    float safeWeight = max(totalWeight, 0.001);
    vec3 _e12 = awMix(convA, convB, weightA, weightB, safeWeight);
    return MixStep(_e12, totalWeight);
}

MixStep gradientStopsInSpace(float t_1, vec4 colors[8], vec4 positions[2], vec3 converted[8], float stopCount) {
    vec3 conv = vec3(0.0);
    float alpha = 0.0;
    int i = 1;
    float clampedT = clamp(t_1, 0.0, 1.0);
    int n = int(stopCount);
    vec3 c0_ = converted[0];
    conv = vec3(c0_.x, c0_.y, c0_.z);
    alpha = colors[0].w;
    bool loop_init = true;
    while(true) {
        if (!loop_init) {
            int _e67 = i;
            i = (_e67 + 1);
        }
        loop_init = false;
        int _e20 = i;
        if ((_e20 < n)) {
        } else {
            break;
        }
        {
            int _e22 = i;
            vec4 va = positions[((_e22 - 1) >> 2u)];
            int _e28 = i;
            vec4 vb = positions[(_e28 >> 2u)];
            int _e32 = i;
            float posA = va[((_e32 - 1) & 3)];
            int _e38 = i;
            float posB = vb[(_e38 & 3)];
            float seg = clamp(((clampedT - posA) / max((posB - posA), 1e-6)), 0.0, 1.0);
            vec3 _e50 = conv;
            float _e51 = alpha;
            int _e52 = i;
            int _e54 = i;
            MixStep _e57 = mixPreconvertedInSpace(_e50, _e51, converted[_e52], colors[_e54].w, seg);
            conv = vec3(_e57.conv.x, _e57.conv.y, _e57.conv.z);
            alpha = _e57.alpha;
        }
    }
    vec3 _e69 = conv;
    float _e70 = alpha;
    return MixStep(_e69, _e70);
}

vec4 ribbonsField(vec2 uv_2, vec2 viewport_1, vec2 start_1, vec2 end_1, vec4 packed1_, vec4 packed2_, vec4 packed3_, vec4 colors_1[8], vec4 positions_1[2], vec3 converted_1[8]) {
    vec3 accumColor = vec3(0.0);
    float accumWeight = 0.0;
    int idx = 0;
    MixStep stepRes = MixStep(vec3(0.0), 0.0);
    float amplitude = packed1_.x;
    float frequency = packed1_.y;
    float lineCount = packed1_.z;
    float lineWidth = packed1_.w;
    float softnessP = packed2_.x;
    float spread = packed2_.y;
    float colorScale = packed2_.z;
    float colorVariance = packed2_.w;
    float waveT = packed3_.y;
    float colorT = packed3_.z;
    float stopCount_1 = packed3_.w;
    vec4 _e22 = ribbonPathFrame(uv_2, viewport_1, start_1, end_1, packed3_.x);
    float progress_1 = _e22.x;
    float perpDist_1 = _e22.y;
    float pinch_1 = _e22.z;
    float edgeFade_1 = _e22.w;
    float thickness = (lineWidth * 0.07);
    float softness = ((softnessP * 0.08) + 0.0008);
    float denom = max((lineCount - 1.0), 1.0);
    float waveBase = ((progress_1 * 6.2831855) * frequency);
    float shimmerBase = ((progress_1 * 8.0) + (waveT * 2.0));
    float colorBase = ((progress_1 * colorScale) + colorT);
    int n_1 = int(roundEven(lineCount));
    bool loop_init_1 = true;
    while(true) {
        if (!loop_init_1) {
            int _e123 = idx;
            idx = (_e123 + 1);
        }
        loop_init_1 = false;
        int _e55 = idx;
        if ((_e55 < n_1)) {
        } else {
            break;
        }
        {
            int _e57 = idx;
            float fi = float(_e57);
            float norm = (fi / denom);
            float phase = (fi * 0.9);
            float strandT = (waveT * ((norm * 0.6) + 0.7));
            float wave = (sin(((waveBase + strandT) + phase)) + (sin((((waveBase * 2.1) - (strandT * 0.7)) + phase)) * 0.5));
            float displacement = ((wave * amplitude) * 0.06);
            float baseline = ((norm - 0.5) * spread);
            float centre = ((baseline + displacement) * pinch_1);
            float dd = abs((perpDist_1 - centre));
            float line = (1.0 - smoothstep(thickness, (thickness + softness), dd));
            float shimmer = ((sin((shimmerBase + fi)) * 0.15) + 0.85);
            float cc = (colorBase + (norm * colorVariance));
            float colorCoord = (1.0 - abs(((fract((cc * 0.5)) * 2.0) - 1.0)));
            MixStep _e112 = gradientStopsInSpace(colorCoord, colors_1, positions_1, converted_1, stopCount_1);
            stepRes = _e112;
            float weight = (line * shimmer);
            vec3 _e116 = accumColor;
            vec3 _e117 = stepRes.conv;
            accumColor = (_e116 + (_e117 * weight));
            float _e120 = accumWeight;
            accumWeight = (_e120 + weight);
        }
    }
    vec3 _e125 = accumColor;
    float _e126 = accumWeight;
    vec3 workingColor = (_e125 / vec3(max(_e126, 0.0001)));
    float _e131 = accumWeight;
    float alpha_1 = clamp((_e131 * edgeFade_1), 0.0, 1.0);
    return vec4(workingColor, alpha_1);
}

vec3 linearToSrgb(vec3 color) {
    vec3 a_2 = ((pow(color, vec3(0.41666)) * 1.055) - vec3(0.055));
    vec3 b_3 = (color * 12.92);
    bvec3 factor = lessThanEqual(color, vec3(0.0031308));
    return mix(a_2, b_3, factor);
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
    vec4 _e76[8] = u_colorsArray;
    vec4 _e80[2] = u_positionsArray;
    vec3 _e84[8] = u_convertedColorsArray;
    vec4 _e85 = ribbonsField(_e9, R, u_start, u_end, vec4(u_amplitude, u_frequency, u_lineCount, u_lineWidth), vec4(u_softness, u_spread, u_colorScale, u_colorVariance), vec4(u_pinEdges, (T * u_speed), (T * u_colorSpeed), u_stopCount), _e76, _e80, _e84);
    vec3 _e87 = oklabToRgb(_e85.xyz);
    vec3 _e88 = sRGBToP3_(_e87);
    vec3 _e89 = toneLift(_e88);
    vec2 _e90 = uv;
    vec4 _e157[8] = u_colorsArray;
    vec4 _e161[2] = u_positionsArray;
    vec3 _e165[8] = u_convertedColorsArray;
    vec4 _e166 = ribbonsField(_e90, R, u_start, u_end, vec4(u_amplitude, u_frequency, u_lineCount, u_lineWidth), vec4(u_softness, u_spread, u_colorScale, u_colorVariance), vec4(u_pinEdges, (T * u_speed), (T * u_colorSpeed), u_stopCount), _e157, _e161, _e165);
    composed_0_ = vec4(_e89, _e166.w);
    vec4 _e170 = composed_0_;
    vec3 _e172 = tone_linear(_e170.xyz);
    vec3 _e173 = linearToSrgb(_e172);
    float _e175 = composed_0_.w;
    O = vec4(_e173, _e175);
    return;
}
// ---- adapter (atlas) ----
const vec3 SC_BG = vec3(0.07, 0.07, 0.08); // shows through transparent pixels
void main() {
  scMain();
  O = vec4(O.rgb + SC_BG * (1.0 - O.a), 1.0);
  O.rgb += (h1(gl_FragCoord.xy + fract(T) * 61.0) - 0.5) / 255.0;
}
