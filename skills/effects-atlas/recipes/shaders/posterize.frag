void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R; vec2 p = uv * vec2(R.x / R.y, 1.0);
  float v = fb(p * 1.8 + vec2(T * 0.05, 0.0)) * 0.8 + uv.y * 0.3;
  float steps = 6.0; float q = floor(v * steps) / steps;
  vec3 col = mix(vec3(0.12, 0.1, 0.3), vec3(1.0, 0.6, 0.35), q);
  col = mix(col, vec3(1.0, 0.95, 0.85), smoothstep(0.8, 0.85, q));
  O = vec4(col, 1.0); }
