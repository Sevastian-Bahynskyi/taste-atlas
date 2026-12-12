void main() {
  vec2 fc = gl_FragCoord.xy; vec2 p = fc / R.y;
  vec3 col = mix(vec3(0.03, 0.02, 0.05), vec3(0.12, 0.06, 0.1), fc.y / R.y);
  for (int i = 0; i < 26; i++) { float fi = float(i);
    vec2 c = vec2(h1(vec2(fi, 1.0)) * R.x / R.y, fract(h1(vec2(fi, 2.0)) + T * 0.018 * (0.5 + h1(vec2(fi, 3.0)))));
    float r = 0.035 + 0.07 * h1(vec2(fi, 4.0)); float d = length(p - c);
    float disk = smoothstep(r, r - 0.005, d) * (0.55 + 0.45 * smoothstep(r * 0.5, r, d));
    vec3 hue = mix(vec3(1.0, 0.55, 0.25), vec3(1.0, 0.3, 0.55), h1(vec2(fi, 5.0)));
    col += hue * disk * 0.2; }
  col += grain(fc) * 0.04; O = vec4(col, 1.0); }
