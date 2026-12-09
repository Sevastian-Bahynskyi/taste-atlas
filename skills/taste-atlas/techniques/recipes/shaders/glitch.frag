void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R; float t = floor(T * 9.0);
  float burst = step(0.72, h1(vec2(t, 1.0)));
  float row = floor(uv.y * 26.0);
  float shift = (h1(vec2(row, t)) - 0.5) * 0.14 * burst * step(0.6, h1(vec2(floor(uv.y * 8.0), t + 3.0)));
  vec2 u = vec2(uv.x + shift, uv.y); float ca = 0.004 + 0.018 * burst;
  vec3 col = vec3(tx(u + vec2(ca, 0.0)).r, tx(u).g, tx(u - vec2(ca, 0.0)).b);
  col += step(0.992, h1(vec2(floor(fc.y * 0.5), t))) * 0.25;
  col += grain(fc) * 0.08; O = vec4(col, 1.0); }
