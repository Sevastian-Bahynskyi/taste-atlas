void main() {
  vec2 fc = gl_FragCoord.xy; vec2 p = (fc - 0.5 * R) / R.y; float hz = -0.08; vec3 col;
  if (p.y > hz) {
    col = mix(vec3(0.98, 0.38, 0.55), vec3(0.1, 0.04, 0.22), smoothstep(hz, 0.5, p.y));
    vec2 s = p - vec2(0.0, 0.1); float sun = smoothstep(0.205, 0.2, length(s));
    float cut = step(0.45, fract(s.y * 26.0 + T * 0.6)) + step(0.0, s.y);
    col = mix(col, mix(vec3(1.0, 0.88, 0.35), vec3(1.0, 0.3, 0.55), smoothstep(0.2, -0.2, s.y)), sun * clamp(cut, 0.0, 1.0));
  } else {
    float z = 0.35 / (hz - p.y + 0.002); vec2 g = vec2(p.x * z, z + T * 1.2);
    vec2 f = abs(fract(g) - 0.5); vec2 w = fwidth(g) * 1.2;
    float line = max(1.0 - smoothstep(0.0, w.x, f.x - 0.47 + w.x), 1.0 - smoothstep(0.0, w.y, f.y - 0.47 + w.y));
    float fog = exp(-z * 0.12);
    col = vec3(0.06, 0.02, 0.12) + vec3(1.0, 0.25, 0.75) * line * fog * 1.2;
  }
  col += grain(fc) * 0.04; O = vec4(col, 1.0); }
