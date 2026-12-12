float dots(vec2 fc, float ang, float cell, float v) {
  mat2 r = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
  vec2 g = r * fc / cell; vec2 f = fract(g) - 0.5;
  float rad = sqrt(clamp(v, 0.0, 1.0)) * 0.62;
  return smoothstep(rad, rad - 0.12, length(f));
}
void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R; vec2 p = uv * vec2(R.x / R.y, 1.0);
  float a = fb(p * 1.5 + vec2(T * 0.07, 0.0));
  float b = fb(p * 1.3 + vec2(4.0, -T * 0.06));
  float pinkDots = dots(fc, 0.26, 9.0, smoothstep(0.35, 0.75, a));
  float lilacDots = dots(fc + 3.0, 1.31, 9.0, smoothstep(0.4, 0.8, b));
  vec3 paper = vec3(1.0, 0.97, 0.93);
  vec3 col = paper * mix(vec3(1.0), vec3(1.0, 0.36, 0.58), pinkDots) * mix(vec3(1.0), vec3(0.6, 0.45, 0.95), lilacDots * 0.9);
  O = vec4(col, 1.0);
}
