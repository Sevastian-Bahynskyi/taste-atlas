vec3 scene(vec2 uv) {
  vec2 p = uv * vec2(R.x / R.y, 1.0);
  float v = fb(p * 1.6 + vec2(T * 0.06, -T * 0.04));
  vec3 col = mix(vec3(0.99, 0.9, 0.94), vec3(1.0, 0.45, 0.66), smoothstep(0.35, 0.7, v));
  col = mix(col, vec3(0.62, 0.46, 0.98), smoothstep(0.55, 0.85, fb(p * 1.2 + 3.0 + T * 0.03)));
  float stripes = smoothstep(0.45, 0.55, abs(fract((p.x + p.y) * 6.0) - 0.5) * 2.0);
  col = mix(col, col * 0.86, stripes * 0.5);
  return col;
}
void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R;
  float w = 26.0; float lx = fract(fc.x / w) - 0.5;
  vec2 s = vec2((floor(fc.x / w) * w + w * 0.5 + lx * w * 2.4) / R.x, uv.y);
  vec3 col = scene(s);
  col += smoothstep(0.3, 0.5, lx) * 0.12 - smoothstep(-0.3, -0.5, lx) * 0.06;
  O = vec4(col, 1.0);
}
