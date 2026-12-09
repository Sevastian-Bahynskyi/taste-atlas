void main() {
  vec2 fc = gl_FragCoord.xy; vec2 p = (fc - 0.5 * R) / R.y;
  float d1 = abs(length(p - vec2(0.0, 0.03)) - 0.24);
  float d2 = abs(p.y + 0.03) + max(abs(p.x) - 0.15, 0.0);
  float fl = 0.82 + 0.18 * step(0.12, h1(vec2(floor(T * 13.0), 0.0)));
  vec3 a = vec3(1.0, 0.25, 0.62); vec3 b = vec3(0.2, 0.85, 1.0);
  vec3 col = vec3(0.015, 0.012, 0.03);
  col += a * (0.0042 / max(d1, 0.0016)) * fl + a * exp(-d1 * 16.0) * 0.32 * fl;
  col += b * (0.0032 / max(d2, 0.0016)) + b * exp(-d2 * 18.0) * 0.25;
  col = 1.0 - exp(-col * 1.15); col += grain(fc) * 0.04; O = vec4(col, 1.0); }
