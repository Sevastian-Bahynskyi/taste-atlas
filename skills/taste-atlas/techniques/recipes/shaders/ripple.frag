void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R; vec2 d = (uv - M) * vec2(R.x / R.y, 1.0); float r = length(d);
  float w = sin(r * 70.0 - T * 6.0) * exp(-r * 4.5) * 0.012; vec2 u = uv + normalize(d + 1e-5) * w;
  vec3 col = mix(vec3(0.05, 0.35, 0.6), vec3(0.55, 0.9, 0.95), u.y + 0.15 * sin(u.x * 7.0 + T * 0.3));
  col += w * 22.0; col += grain(fc) * 0.03; O = vec4(col, 1.0); }
