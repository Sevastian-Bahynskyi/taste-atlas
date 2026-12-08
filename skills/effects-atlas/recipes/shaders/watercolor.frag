void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R; vec2 p = uv * vec2(R.x / R.y, 1.0);
  float paper = 0.94 + 0.04 * fb(fc * 0.08) + 0.02 * h1(fc);
  vec3 col = vec3(0.99, 0.97, 0.93) * paper;
  for (int i = 0; i < 3; i++) { float fi = float(i);
    vec2 c = vec2(0.3 + 0.35 * fi, 0.45 + 0.12 * sin(fi * 2.0 + T * 0.1));
    float v = length((p - c * vec2(R.x / R.y, 1.0)) * vec2(1.0, 1.2)) - 0.26 - 0.12 * (fb(p * 3.0 + fi * 7.0 + T * 0.03) - 0.5);
    float body = smoothstep(0.02, -0.02, v); float rim = exp(-pow(v / 0.012, 2.0)) * 0.6;
    vec3 pig = fi == 0.0 ? vec3(0.95, 0.45, 0.4) : (fi == 1.0 ? vec3(0.35, 0.55, 0.85) : vec3(0.95, 0.75, 0.3));
    col *= mix(vec3(1.0), pig, (body * 0.45 + rim) * (0.85 + 0.3 * fb(p * 9.0 + fi))); }
  O = vec4(col, 1.0); }
