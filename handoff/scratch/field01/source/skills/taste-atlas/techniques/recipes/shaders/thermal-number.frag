void main() {
  vec2 uv = gl_FragCoord.xy / R;
  vec4 s = texture(TX, vec2(uv.x, 1.0 - uv.y));
  float nn = vn(uv * vec2(6.0, 3.0) + vec2(T * 0.4, -T * 0.3));
  float v = mix(s.g, s.r, 0.55) * (0.82 + 0.36 * nn);
  float rev = clamp(K * 1.7 - (1.0 - uv.x) * 0.5 - nn * 0.4, 0.0, 1.0);
  O = vec4(ramp(v * rev), 1.0);
}
