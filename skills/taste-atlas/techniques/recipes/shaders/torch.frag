void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R; vec2 p = uv * vec2(R.x / R.y, 1.0);
  vec2 m = M * vec2(R.x / R.y, 1.0);
  float v = fb(p * 2.0 + vec2(T * 0.05));
  vec3 lit = mix(vec3(1.0, 0.42, 0.65), vec3(1.0, 0.72, 0.45), smoothstep(0.35, 0.7, v));
  lit = mix(lit, vec3(0.6, 0.45, 1.0), smoothstep(0.6, 0.8, fb(p * 1.3 + 4.0)));
  float l = exp(-pow(length(p - m) / 0.28, 2.0));
  vec3 col = mix(vec3(0.06, 0.03, 0.08), lit, l * 0.95);
  col += grain(fc) * 0.07;
  O = vec4(col, 1.0);
}
