void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R; vec2 p = uv * vec2(R.x / R.y, 1.0) * 1.6;
  vec2 q = vec2(fb(p + vec2(0.0, T * 0.06)), fb(p + vec2(5.2, 1.3) - T * 0.05));
  vec2 r = vec2(fb(p + 3.5 * q + vec2(1.7, 9.2)), fb(p + 3.5 * q + vec2(8.3, 2.8) + T * 0.03));
  float v = fb(p + 3.5 * r);
  vec3 ink = mix(vec3(0.08, 0.16, 0.55), vec3(0.75, 0.1, 0.45), smoothstep(0.3, 0.7, r.x));
  vec3 col = mix(vec3(0.97, 0.95, 0.91), ink, smoothstep(0.48, 0.78, v));
  col += grain(fc) * 0.03; O = vec4(col, 1.0); }
