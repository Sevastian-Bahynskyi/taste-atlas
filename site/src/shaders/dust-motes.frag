void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R; vec2 p = fc / R.y;
  vec3 col = mix(vec3(0.06, 0.05, 0.04), vec3(0.22, 0.15, 0.08), exp(-pow((uv.x - 0.62) * 2.0, 2.0)) * uv.y);
  for (int i = 0; i < 44; i++) { float fi = float(i); float dep = h1(vec2(fi, 9.0));
    vec2 c = vec2(fract(h1(vec2(fi, 1.0)) + 0.02 * sin(T * 0.3 + fi)) * R.x / R.y, fract(h1(vec2(fi, 2.0)) + T * 0.015 * (0.3 + dep)));
    float r = 0.002 + 0.006 * dep; float bl = 0.005 * (1.0 - dep) + 0.0015; float d = length(p - c);
    col += vec3(1.0, 0.86, 0.6) * smoothstep(r + bl, r - bl * 0.2, d) * (0.3 + 0.7 * dep) * (0.6 + 0.4 * sin(T * 2.0 + fi)); }
  col += grain(fc) * 0.05; O = vec4(col, 1.0); }
