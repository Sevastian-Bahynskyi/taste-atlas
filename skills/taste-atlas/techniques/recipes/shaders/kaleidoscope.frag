void main() {
  vec2 fc = gl_FragCoord.xy; vec2 p = (fc - 0.5 * R) / R.y; float a = atan(p.y, p.x); float r = length(p);
  float n = 8.0; a = mod(a + T * 0.05, 6.2831 / n); a = abs(a - 3.14159 / n); vec2 q = vec2(cos(a), sin(a)) * r;
  float v = fb(q * 4.0 + vec2(T * 0.1, 0.0));
  vec3 col = 0.5 + 0.5 * cos(6.2831 * (v * 1.4 + vec3(0.0, 0.33, 0.67) + T * 0.02));
  col *= smoothstep(0.6, 0.15, r) * 0.9 + 0.1; col += grain(fc) * 0.04; O = vec4(col, 1.0); }
