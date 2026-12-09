void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R; vec2 p = uv * vec2(R.x / R.y, 1.0);
  float th = fb(p * 2.2 + vec2(T * 0.05, T * 0.03)) + 0.35 * uv.y + 0.15 * (M.x - 0.5);
  vec3 film = 0.5 + 0.5 * cos(6.2831 * (th * 1.6 + vec3(0.0, 0.33, 0.67)));
  vec3 pearl = vec3(0.97, 0.95, 0.98);
  vec3 col = mix(pearl, film, 0.42);
  col += pow(max(0.0, 1.0 - length(uv - vec2(0.3, 0.75)) * 2.2), 3.0) * 0.35;
  col += grain(fc) * 0.035;
  O = vec4(col, 1.0);
}
