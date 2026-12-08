void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R; vec2 p = uv * vec2(R.x / R.y, 1.0);
  float a = smoothstep(0.48, 0.52, fb(p * 1.4 + vec2(T * 0.05, 0.0)) + 0.1 * sin(T * 0.3));
  float b = smoothstep(0.48, 0.52, fb((p + vec2(0.035, -0.02)) * 1.4 + vec2(T * 0.05, 0.0) + 0.6));
  float g = h1(fc * 0.91) ; float speck = step(0.55, h1(floor(fc / 2.0) + 7.0));
  vec3 paper = vec3(0.98, 0.95, 0.9);
  vec3 pink = vec3(1.0, 0.33, 0.55); vec3 blue = vec3(0.25, 0.45, 1.0);
  vec3 col = paper * mix(vec3(1.0), pink, a * (0.75 + 0.25 * speck)) * mix(vec3(1.0), blue, b * 0.8 * (0.7 + 0.3 * g));
  col += (g - 0.5) * 0.07;
  O = vec4(col, 1.0);
}
