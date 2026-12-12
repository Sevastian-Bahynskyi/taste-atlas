float shapeAt(vec2 p) {
  float r = length(p); float a = atan(p.y, p.x);
  float heart = r - 0.22 * (1.0 + 0.12 * sin(a * 5.0 + T * 0.8) + 0.08 * fb(vec2(a * 2.0, T * 0.3)));
  return smoothstep(0.012, -0.012, heart) - smoothstep(0.012, -0.012, heart + 0.05);
}
void main() {
  vec2 fc = gl_FragCoord.xy; vec2 p = (fc - 0.5 * R) / R.y;
  vec2 dir = normalize(p + 1e-5) * (0.012 + 0.006 * sin(T));
  vec3 col = vec3(shapeAt(p + dir), shapeAt(p), shapeAt(p - dir));
  col = col * vec3(1.0, 0.85, 1.0) + vec3(0.03, 0.02, 0.05);
  col += grain(fc) * 0.06;
  O = vec4(col, 1.0);
}
