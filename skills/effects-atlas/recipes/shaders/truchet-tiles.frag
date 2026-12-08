void main() {
  vec2 fc = gl_FragCoord.xy; vec2 p = fc / R.y * 7.0 + vec2(T * 0.15, 0.0); vec2 i = floor(p); vec2 f = fract(p);
  if (h1(i) > 0.5) f.x = 1.0 - f.x;
  float d = min(abs(length(f) - 0.5), abs(length(f - 1.0) - 0.5));
  float w = fwidth(d) * 1.5;
  vec3 tint = mix(vec3(0.3, 0.9, 0.8), vec3(0.95, 0.45, 0.9), fract((i.x + i.y) * 0.07));
  vec3 col = mix(vec3(0.06, 0.06, 0.1), tint, 1.0 - smoothstep(0.07 - w, 0.07 + w, d));
  O = vec4(col, 1.0); }
