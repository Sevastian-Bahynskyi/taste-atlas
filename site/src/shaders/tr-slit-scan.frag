// tr-slit-scan.frag · "SlitScan" from gl-transitions. A transition: TX (outgoing) -> TX2 (incoming) as K goes 0 -> 1. Prepend _common.glsl;
// play it with mountTransition() in fx-runner.js.
// Source: https://github.com/gl-transitions/gl-transitions/blob/master/transitions/SlitScan.glsl (npm gl-transitions@3.7.0, glsl3 build)
// Original author: gre · Licence: MIT, notice kept below; texts in ../LICENSES/.
// Changes: parameter uniforms became constants holding the published defaults (edit them, or make them uniforms again);
// an adapter maps progress, ratio, getFromColor and getToColor onto the atlas uniforms; the transition code is unchanged.
// ---- adapter (atlas) ----
precision highp int;
float progress, ratio; // set from K and R in main()
vec4 getFromColor(vec2 uv) { return texture(TX, vec2(uv.x, 1.0 - uv.y)); }
vec4 getToColor(vec2 uv) { return texture(TX2, vec2(uv.x, 1.0 - uv.y)); }
// ---- original, gl-transitions ----
// Author: gre
// License: MIT
// Description: A bright vertical slit sweeps across the frame like classic slit-scan photography, freezing stretched time-ribbons of the outgoing image behind it while unrolling the incoming image
// Tags: slitscan, optical, streak, photography, wipe
// Preview: 0.48

// @range(0.08, 0.45) Width of the stretched time-ribbon trailing the slit
const float ribbonWidth = 0.24;
// @range(0, 1) Brightness of the sweeping vertical slit beam
const float slitGlow = 0.75;

const float PI = 3.14159265359;

vec4 transition(vec2 uv) {
  float pad = 0.06;
  float slitX = mix(-pad, 1.0 + ribbonWidth + pad, progress);
  float trailX = slitX - ribbonWidth;

  float inRibbon = clamp((uv.x - trailX) / max(ribbonWidth, 0.001), 0.0, 1.0);
  float aheadMask = smoothstep(slitX - 0.004, slitX + 0.004, uv.x);
  float behindMask = smoothstep(trailX + 0.004, trailX - 0.004, uv.x);
  float ribbonMask = clamp(1.0 - aheadMask - behindMask, 0.0, 1.0);

  float scanWave = sin(uv.y * 28.0 + progress * 10.0) * 0.004 * ribbonMask;
  float fromSampleX = mix(uv.x, clamp(slitX + scanWave, 0.0, 1.0), ribbonMask * 0.92);
  float toSampleX = mix(uv.x, clamp(trailX - scanWave, 0.0, 1.0), ribbonMask * 0.85);

  vec4 fromCol = getFromColor(vec2(fromSampleX, uv.y));
  vec4 toCol = getToColor(vec2(toSampleX, uv.y));

  float chromaShift = 0.006 * ribbonMask * sin(inRibbon * PI);
  float fromR = getFromColor(vec2(clamp(fromSampleX + chromaShift, 0.0, 1.0), uv.y)).r;
  float fromB = getFromColor(vec2(clamp(fromSampleX - chromaShift, 0.0, 1.0), uv.y)).b;
  fromCol.r = mix(fromCol.r, fromR, 0.65);
  fromCol.b = mix(fromCol.b, fromB, 0.65);

  float ribbonMix = smoothstep(0.72, 0.12, inRibbon);
  vec4 ribbonCol = mix(fromCol, toCol, ribbonMix);

  vec4 result = fromCol * aheadMask + toCol * behindMask + ribbonCol * ribbonMask;

  float bDist = (uv.x - slitX) / 0.014;
  float hDist = (uv.x - slitX) / 0.055;
  float beam = exp(-bDist * bDist);
  float halo = exp(-hDist * hDist) * 0.35;
  float glowEnv = smoothstep(0.0, 0.05, progress) * smoothstep(1.0, 0.95, progress);
  vec3 slitLight = vec3(1.0, 0.96, 0.88) * (beam + halo) * slitGlow * glowEnv;
  result.rgb += slitLight * result.a;

  return result;
}
// ---- adapter (atlas) ----
void main() { progress = K; ratio = R.x / R.y; O = transition(gl_FragCoord.xy / R); }
