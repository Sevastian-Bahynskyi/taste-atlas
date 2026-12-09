void main() {
  vec2 fc = gl_FragCoord.xy; vec2 p = (fc - 0.5 * R) / R.y; vec3 col = vec3(0.0, 0.0, 0.02);
  float a = atan(p.y, p.x); float r = length(p);
  for (int i = 0; i < 3; i++) { float fi = float(i); float cells = 70.0 + fi * 45.0;
    float id = floor((a / 6.2831 + 0.5) * cells); float sp = h1(vec2(id, fi));
    float z = fract(sp * 7.0 + T * (0.18 + 0.25 * sp)); float sr = z * z * 1.1; float len = 0.01 + 0.18 * z * z;
    float ang = (id + 0.5) / cells * 6.2831 - 3.14159; float da = abs(a - ang) * r;
    col += vec3(0.8, 0.9, 1.0) * smoothstep(0.003, 0.0, da) * smoothstep(sr - len, sr, r) * smoothstep(sr + 0.01, sr, r) * z * 1.6; }
  O = vec4(col, 1.0); }
