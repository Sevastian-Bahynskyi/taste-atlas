void main() {
  vec2 fc = gl_FragCoord.xy; vec2 p = (fc - 0.5 * R) / R.y; vec2 o = vec2(0.09 * sin(T * 0.3), 0.04 * cos(T * 0.23));
  float g1 = smoothstep(0.42, 0.58, abs(fract(length(p - o) * 42.0) - 0.5) * 2.0);
  float g2 = smoothstep(0.42, 0.58, abs(fract(length(p + o) * 42.0) - 0.5) * 2.0);
  vec3 col = vec3(0.98, 0.97, 0.95) * (1.0 - (1.0 - g1) * 0.85) * (1.0 - (1.0 - g2) * 0.85);
  O = vec4(col, 1.0); }
