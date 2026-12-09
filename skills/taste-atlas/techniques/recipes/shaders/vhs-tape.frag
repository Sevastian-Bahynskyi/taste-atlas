void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R;
  float band = smoothstep(0.0, 0.04, abs(fract(uv.y * 0.6 - T * 0.11) - 0.5) - 0.42);
  float jit = (vn(vec2(uv.y * 90.0, T * 14.0)) - 0.5) * 0.006 + (1.0 - band) * 0.035 * (vn(vec2(uv.y * 220.0, T * 40.0)) - 0.5);
  vec2 u = vec2(uv.x + jit, uv.y);
  vec3 col = vec3(tx(u + vec2(0.007, 0.0)).r, tx(u).g, tx(u - vec2(0.005, 0.0)).b);
  col = mix(col, vec3(dot(col, vec3(0.3, 0.59, 0.11))), 0.15) * vec3(1.05, 0.97, 1.08);
  col += (1.0 - band) * 0.3 * h1(fc * 0.37 + T);
  col *= 0.88 + 0.12 * sin(fc.y * 1.4);
  col += grain(fc) * 0.12; O = vec4(col, 1.0); }
