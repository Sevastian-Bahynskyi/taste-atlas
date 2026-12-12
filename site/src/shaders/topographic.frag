void main() {
  vec2 fc = gl_FragCoord.xy; vec2 p = fc / R.y;
  float v = fb(p * 2.0 + vec2(T * 0.025, -T * 0.018)) * 14.0;
  float d = min(fract(v), 1.0 - fract(v)); float w = fwidth(v);
  float line = 1.0 - smoothstep(0.0, w * 1.3, d);
  float major = 1.0 - step(0.5, mod(floor(v + 0.5), 5.0));
  vec3 paper = vec3(0.96, 0.94, 0.9);
  vec3 ink = mix(vec3(0.16, 0.38, 0.33), vec3(0.78, 0.36, 0.22), smoothstep(5.0, 9.0, v));
  vec3 col = mix(paper, ink, line * (0.55 + 0.45 * major));
  O = vec4(col, 1.0); }
