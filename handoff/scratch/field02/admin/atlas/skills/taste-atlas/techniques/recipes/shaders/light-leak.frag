void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R;
  vec3 col = mix(vec3(0.05, 0.04, 0.05), vec3(0.17, 0.12, 0.13), uv.y);
  float a = exp(-pow(length((uv - vec2(-0.08 + 0.12 * sin(T * 0.22), 0.72)) * vec2(1.0, 0.55)) / 0.42, 2.0));
  float b = exp(-pow(length((uv - vec2(1.06, 0.22 + 0.12 * sin(T * 0.17))) * vec2(0.65, 1.0)) / 0.33, 2.0));
  col += vec3(1.0, 0.42, 0.12) * a * 1.15 + vec3(1.0, 0.18, 0.32) * b * 0.85;
  col += vec3(1.0, 0.85, 0.55) * pow(a, 5.0) * 0.6;
  col += grain(fc) * 0.13; col *= 1.0 - 0.45 * pow(length(uv - 0.5), 2.0);
  O = vec4(col, 1.0); }
