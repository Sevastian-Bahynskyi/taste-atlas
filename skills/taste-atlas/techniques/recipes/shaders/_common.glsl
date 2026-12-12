#version 300 es
// Shared header for every .frag in this folder. fx-runner.js prepends it.
// R: canvas size in pixels. T: seconds. M: pointer 0..1 (bottom-left origin). K: 0..1 progress over the first 2 s.
// TX: optional texture (text or image). C0..C4 and SHAPE: palette and shape for aura.frag.
// Transitions (tr-*.frag): TX is the outgoing image, TX2 the incoming one, K the progress (mountTransition sets it).
precision highp float;
uniform vec2 R; uniform float T; uniform vec2 M; uniform float K; uniform sampler2D TX; uniform sampler2D TX2;
uniform vec3 C0; uniform vec3 C1; uniform vec3 C2; uniform vec3 C3; uniform vec3 C4; uniform float SHAPE;
out vec4 O;
// Sample the optional texture with a bottom-left origin, like gl_FragCoord.
vec3 tx(vec2 uv) { return texture(TX, vec2(uv.x, 1.0 - uv.y)).rgb; }
vec3 tx2(vec2 uv) { return texture(TX2, vec2(uv.x, 1.0 - uv.y)).rgb; }
float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p) { float v = 0.0; float a = 0.5; for (int i = 0; i < 5; i++) { v += a * vn(p); p = p * 2.03 + 1.7; a *= 0.5; } return v; }
float grain(vec2 fc) { return h1(fc * 0.73 + fract(T * 7.0) * 91.0) - 0.5; }
vec3 ramp(float v) {
  vec3 c = vec3(1.0);
  c = mix(c, vec3(1.0, 0.87, 0.25), smoothstep(0.05, 0.2, v));
  c = mix(c, vec3(1.0, 0.36, 0.16), smoothstep(0.18, 0.33, v));
  c = mix(c, vec3(0.93, 0.14, 0.55), smoothstep(0.3, 0.45, v));
  c = mix(c, vec3(0.12, 0.47, 1.0), smoothstep(0.45, 0.62, v));
  c = mix(c, vec3(0.05, 0.09, 0.38), smoothstep(0.62, 0.8, v));
  c = mix(c, vec3(0.02, 0.03, 0.16), smoothstep(0.85, 1.0, v));
  return c;
}
