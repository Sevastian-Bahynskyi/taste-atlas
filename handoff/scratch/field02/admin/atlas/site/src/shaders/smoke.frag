void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R; vec2 p = uv * vec2(R.x / R.y, 1.0) * 2.0;
  vec2 q = vec2(fb(p + vec2(0.0, T * 0.1)), fb(p + vec2(5.2, 1.3) - T * 0.08));
  vec2 r = vec2(fb(p + 4.0 * q + vec2(1.7, 9.2) + T * 0.05), fb(p + 4.0 * q + vec2(8.3, 2.8)));
  float v = fb(p + 4.0 * r);
  vec3 col = mix(vec3(0.03, 0.03, 0.05), vec3(0.86, 0.86, 0.9), smoothstep(0.35, 0.85, v) * (1.0 - uv.y * 0.3));
  col += grain(fc) * 0.05; O = vec4(col, 1.0); }
