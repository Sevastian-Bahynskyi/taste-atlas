void main() {
  vec2 fc = gl_FragCoord.xy; vec2 cell = floor(fc / 14.0) * 14.0 + 7.0; vec2 uv = cell / R;
  vec2 p = (cell - 0.5 * R) / R.x;
  float v = fb(p * 2.0 + vec2(T * 0.1, -T * 0.07));
  vec3 col = mix(vec3(0.24, 0.13, 0.72), vec3(1.0, 0.3, 0.55), smoothstep(0.3, 0.6, v));
  col = mix(col, vec3(1.0, 0.75, 0.35), smoothstep(0.6, 0.8, v));
  vec2 f = fract(fc / 14.0); col *= 0.9 + 0.1 * step(0.08, f.x) * step(0.08, f.y);
  O = vec4(col, 1.0);
}
