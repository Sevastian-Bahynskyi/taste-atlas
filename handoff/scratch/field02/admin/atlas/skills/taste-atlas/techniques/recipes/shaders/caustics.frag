// Water caustics: two layers of moving Voronoi cells, warped by noise. Bright lines sit where
// neighbouring cells meet (F2 - F1 small), the way light focuses on a pool floor.
float causticLayer(vec2 p, float t) {
  vec2 i = floor(p); vec2 f = fract(p);
  float d1 = 8.0; float d2 = 8.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(x, y);
    vec2 o = vec2(h1(i + g), h1(i + g + 31.7));
    o = 0.5 + 0.42 * sin(t + 6.2831 * o);
    float d = length(g + o - f);
    if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) { d2 = d; }
  }
  return pow(1.0 - smoothstep(0.0, 0.09, d2 - d1), 2.2);
}
void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R.y;
  vec2 warp = 0.55 * vec2(fb(uv * 1.8 + T * 0.06), fb(uv * 1.8 + 7.3 - T * 0.06));
  float a = causticLayer(uv * 4.0 + warp, T * 0.7);
  float b = causticLayer(uv * 6.5 - warp * 1.4 + 3.1, T * 0.9 + 1.7);
  float l = a * 0.6 + b * 0.45 + a * b * 1.2;
  vec3 deep = mix(vec3(1.0, 0.55, 0.72), vec3(0.78, 0.6, 0.98), fc.x / R.x);
  vec3 col = deep * 0.86 + vec3(1.0, 0.97, 0.95) * clamp(l, 0.0, 1.0) * 0.85;
  col += grain(fc) * 0.04;
  O = vec4(col, 1.0);
}
