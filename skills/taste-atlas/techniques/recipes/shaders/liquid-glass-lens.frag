vec3 scene(vec2 uv) {
  vec2 p = uv * vec2(R.x / R.y, 1.0);
  float v = fb(p * 1.6 + vec2(T * 0.06, -T * 0.04));
  vec3 col = mix(vec3(0.99, 0.9, 0.94), vec3(1.0, 0.45, 0.66), smoothstep(0.35, 0.7, v));
  col = mix(col, vec3(0.62, 0.46, 0.98), smoothstep(0.55, 0.85, fb(p * 1.2 + 3.0 + T * 0.03)));
  float stripes = smoothstep(0.45, 0.55, abs(fract((p.x + p.y) * 6.0) - 0.5) * 2.0);
  col = mix(col, col * 0.86, stripes * 0.5);
  return col;
}
void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R;
  vec2 m = M; float asp = R.x / R.y;
  vec2 d = (uv - m) * vec2(asp, 1.0); float r = length(d); float rad = 0.22;
  vec3 col = scene(uv);
  if (r < rad) {
    float z = sqrt(1.0 - pow(r / rad, 2.0));
    vec2 n = d / rad;
    vec2 off = -n * (1.0 - z) * 0.18 / vec2(asp, 1.0);
    col = vec3(scene(uv + off * 1.0).r, scene(uv + off * 1.12).g, scene(uv + off * 1.25).b);
    col += pow(1.0 - z, 3.0) * 0.5;
    col += smoothstep(0.35, 0.0, length(n - vec2(-0.45, 0.45))) * 0.35;
  }
  col *= 1.0 - 0.25 * smoothstep(rad, rad + 0.05, r) * smoothstep(rad + 0.12, rad, r);
  O = vec4(col, 1.0);
}
