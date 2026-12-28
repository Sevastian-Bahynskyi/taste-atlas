void main() {
  vec2 fc = gl_FragCoord.xy; vec2 p = (fc - 0.5 * R) / R.y;
  vec2 c = vec2(0.3 * sin(T * 0.35), 0.07 * cos(T * 0.27)); vec2 d = p - c;
  float core = exp(-dot(d, d) * 500.0); float streak = exp(-abs(d.y) * 140.0) * exp(-abs(d.x) * 1.3);
  float halo = exp(-length(d) * 6.0) * 0.3; float ghost = exp(-pow(length(p + c * 0.7) / 0.05, 2.0)) * 0.22;
  float ring = exp(-pow((length(p + c * 0.35) - 0.12) / 0.01, 2.0)) * 0.08;
  vec3 col = vec3(0.01, 0.01, 0.03) + vec3(0.35, 0.6, 1.0) * streak * 1.2 + vec3(1.0) * core + vec3(0.5, 0.7, 1.0) * halo + vec3(0.6, 1.0, 0.8) * ghost + vec3(1.0, 0.6, 0.9) * ring;
  col = 1.0 - exp(-col * 1.5); col += grain(fc) * 0.035; O = vec4(col, 1.0); }
