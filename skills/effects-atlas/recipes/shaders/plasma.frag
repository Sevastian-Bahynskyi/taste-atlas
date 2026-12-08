void main() {
  vec2 fc = gl_FragCoord.xy; vec2 p = (fc - 0.5 * R) / R.y * 3.0; float t = T * 0.5;
  float v = sin(p.x + t) + sin(p.y * 1.3 + t * 1.2) + sin((p.x + p.y) * 0.8 + t * 0.7) + sin(length(p + vec2(sin(t * 0.5), cos(t * 0.3)) * 2.0) * 2.0);
  vec3 col = 0.5 + 0.5 * cos(v * 0.9 + vec3(0.0, 2.1, 4.2) + t * 0.2); col = pow(col, vec3(1.3));
  col += grain(fc) * 0.04; O = vec4(col, 1.0); }
