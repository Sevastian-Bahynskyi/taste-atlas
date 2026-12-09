void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R; vec2 p = vec2((uv.x - 0.5) * R.x / R.y, uv.y);
  float n = fb(vec2(p.x * 3.0, p.y * 2.0 - T * 1.4)) * 0.6 + fb(vec2(p.x * 6.0, p.y * 4.0 - T * 2.4)) * 0.4;
  float v = clamp(1.05 - uv.y * 1.35 - abs(p.x) * 1.7 + n * 0.85 - 0.25, 0.0, 1.0);
  vec3 col = vec3(1.6 * v, 1.15 * v * v, 0.5 * pow(v, 4.0));
  col = mix(vec3(0.03, 0.01, 0.01), col, smoothstep(0.0, 0.25, v)); col += grain(fc) * 0.04; O = vec4(col, 1.0); }
