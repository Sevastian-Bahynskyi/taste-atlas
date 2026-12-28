void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R; vec2 p = (fc - 0.5 * R) / R.x;
  float t = T * 3.0; float shape = SHAPE;
  vec2 q = vec2(fb(p * 1.6 + vec2(0.0, t * 0.06)), fb(p * 1.6 + vec2(5.2, -t * 0.05)));
  vec2 w = p + 0.42 * (q - 0.5);
  vec2 cen = mix(vec2(0.0, -1.55), vec2(0.0, 0.12), shape);
  float rad = mix(1.55, 0.33 + 0.03 * sin(t * 0.5), shape);
  float d = length((w - cen) * vec2(1.0, mix(1.0, 0.9, shape)));
  float zb = (d - rad) / mix(0.07, 0.16, shape);
  float zh = (d - rad) / mix(0.38, 0.42, shape);
  float band = exp(-zb * zb); float halo = exp(-zh * zh);
  float inside = 1.0 - smoothstep(rad - mix(0.5, 0.17, shape), rad + 0.02, d);
  vec3 col = C0; col = mix(col, C1, halo * 0.9); col = mix(col, C3, inside); col = mix(col, C2, band);
  float b = (1.0 - smoothstep(-1.2, -0.35, w.y + 0.12 * sin(w.x * 4.0 + t * 0.35))) * (1.0 - smoothstep(-0.2, 0.9, w.x + 0.3 * sin(t * 0.2)));
  col = mix(col, C4, b * 0.9);
  col += grain(fc) * 0.075;
  col *= 1.0 - 0.35 * pow(length(uv - 0.5), 2.2);
  O = vec4(col, 1.0);
}
