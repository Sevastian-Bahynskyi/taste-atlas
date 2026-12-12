// tr-whip-pan.frag · "WhipPan" from gl-transitions. A transition: TX (outgoing) -> TX2 (incoming) as K goes 0 -> 1. Prepend _common.glsl;
// play it with mountTransition() in fx-runner.js.
// Source: https://github.com/gl-transitions/gl-transitions/blob/master/transitions/WhipPan.glsl (npm gl-transitions@3.7.0, glsl3 build)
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
// Description: A fast camera pan that streaks both images with motion blur, the incoming one arriving from the opposite side
// Tags: slide, motion-blur, directional

// @param Direction in which the images move
const vec2 direction = vec2(-1.0, 0.0);
// @range(0, 1) Length of the motion blur at full speed
const float blur = 0.4;

const int SAMPLES = 24;

// The panned strip: the outgoing image, then the incoming one behind it
vec4 strip(vec2 q, vec2 d) {
  vec2 qt = q + d;
  // which side of the seam between the two images (works for diagonals too)
  if (dot(q - 0.5, -d) < 0.5 * dot(d, d)) {
    return getFromColor(clamp(q, 0.0, 1.0));
  }
  return getToColor(clamp(qt, 0.0, 1.0));
}

float rand(vec2 co) {
  return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
}

vec4 transition(vec2 uv) {
  vec2 d = sign(direction);
  float p = progress;
  float h = 1.0 - abs(2.0 * p - 1.0); // 0 at both ends, 1 in the middle
  // mostly cubic, with a bit of linear so that it starts moving at once
  float e = 0.5 * h * (0.1 + 0.9 * h * h);
  float pos = p < 0.5 ? e : 1.0 - e;
  float len = blur * h * (0.1 + 2.7 * h * h) / 2.8; // follows the speed

  vec2 q = uv - d * pos;
  // average along the motion, jittered to hide the sample steps
  float jitter = rand(uv);
  vec3 color = vec3(0.0);
  float alpha = 0.0;
  for (int i = 0; i < SAMPLES; i++) {
    float t = (float(i) + jitter) / float(SAMPLES) - 0.5;
    vec4 c = strip(q + d * t * len, d);
    color += c.rgb * c.a;
    alpha += c.a;
  }
  return vec4(color / max(alpha, 1e-5), alpha / float(SAMPLES));
}
// ---- adapter (atlas) ----
void main() { progress = K; ratio = R.x / R.y; O = transition(gl_FragCoord.xy / R); }
