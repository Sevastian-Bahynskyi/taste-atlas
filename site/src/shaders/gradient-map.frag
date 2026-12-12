void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R; vec2 p = uv * vec2(R.x / R.y, 1.0);
  float g = fb(p * 2.5) * 0.7 + 0.3 * (1.0 - uv.y);
  g += 0.25 * smoothstep(0.15, 0.0, length(p - vec2(0.9, 0.62)));
  float k = 0.5 + 0.5 * sin(T * 0.4);
  vec3 a0 = mix(vec3(0.1, 0.05, 0.3), vec3(0.05, 0.2, 0.2), k); vec3 a1 = mix(vec3(1.0, 0.55, 0.4), vec3(0.95, 0.9, 0.5), k);
  vec3 col = mix(a0, a1, smoothstep(0.2, 0.85, g)); col += grain(fc) * 0.05; O = vec4(col, 1.0); }
