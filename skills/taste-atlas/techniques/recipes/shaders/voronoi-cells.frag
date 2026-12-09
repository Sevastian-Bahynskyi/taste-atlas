void main() {
  vec2 fc = gl_FragCoord.xy; vec2 p = fc / R.y * 5.0; vec2 i = floor(p); vec2 f = fract(p);
  float md = 8.0; float md2 = 8.0; vec2 mid = vec2(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y);
    vec2 o = vec2(h1(i + g), h1(i + g + 17.3)); o = 0.5 + 0.45 * sin(T * 0.5 + 6.2831 * o);
    vec2 r = g + o - f; float d = dot(r, r);
    if (d < md) { md2 = md; md = d; mid = i + g; } else if (d < md2) { md2 = d; } }
  float edge = sqrt(md2) - sqrt(md);
  vec3 cell = 0.6 + 0.3 * cos(6.2831 * (h1(mid) * 0.3 + vec3(0.5, 0.6, 0.75)));
  vec3 col = cell * (0.8 + 0.2 * sqrt(md)) + 0.15 * (1.0 - sqrt(md));
  col = mix(vec3(0.06, 0.06, 0.09), col, smoothstep(0.02, 0.07, edge));
  col += grain(fc) * 0.03; O = vec4(col, 1.0); }
