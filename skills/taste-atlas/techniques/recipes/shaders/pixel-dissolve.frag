vec3 imgA(vec2 uv) { return mix(vec3(0.15, 0.15, 0.2), vec3(0.4, 0.3, 0.9), uv.y); }
vec3 imgB(vec2 uv) { return mix(vec3(0.95, 0.8, 0.3), vec3(0.95, 0.35, 0.4), uv.x); }
void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R; vec2 cell = floor(fc / 16.0);
  float k = fract(T * 0.25); float order = h1(cell) * 0.85 + uv.x * 0.15;
  vec3 col = order < k * 1.15 ? imgB(uv) : imgA(uv);
  vec2 f = fract(fc / 16.0); col *= 0.94 + 0.06 * step(0.06, f.x) * step(0.06, f.y);
  O = vec4(col, 1.0); }
