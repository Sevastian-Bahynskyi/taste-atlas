float bayer(ivec2 q) {
  int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
  return float(m[(q.y & 3) * 4 + (q.x & 3)]) / 16.0;
}
void main() {
  vec2 fc = gl_FragCoord.xy; vec2 cell = floor(fc / 3.0); vec2 uv = cell * 3.0 / R;
  vec2 p = uv * vec2(R.x / R.y, 1.0);
  float v = fb(p * 1.8 + vec2(T * 0.08, -T * 0.05)) * 0.9 + 0.35 * (1.0 - uv.y) - 0.1;
  float on = step(bayer(ivec2(cell)), clamp(v, 0.0, 1.0));
  vec3 col = mix(vec3(0.12, 0.05, 0.16), vec3(1.0, 0.55, 0.72), on);
  O = vec4(col, 1.0);
}
