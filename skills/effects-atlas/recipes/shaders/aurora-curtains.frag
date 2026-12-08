void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R;
  vec3 col = mix(vec3(0.01, 0.02, 0.06), vec3(0.06, 0.03, 0.12), uv.y);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float y = 0.55 + 0.12 * sin(uv.x * (2.5 + fi) + T * (0.25 + 0.07 * fi) + fi * 2.0) + 0.1 * (fb(vec2(uv.x * 2.0 + fi * 3.0, T * 0.1)) - 0.5);
    float body = smoothstep(y - 0.32, y, uv.y) * smoothstep(y + 0.05, y, uv.y);
    float streak = 0.55 + 0.45 * fb(vec2(uv.x * 40.0 + fi * 10.0, T * 0.15));
    vec3 c = i == 0 ? vec3(0.2, 0.95, 0.7) : (i == 1 ? vec3(1.0, 0.4, 0.7) : vec3(0.55, 0.45, 1.0));
    col += c * body * streak * 0.55;
  }
  col += grain(fc) * 0.05;
  O = vec4(col, 1.0);
}
