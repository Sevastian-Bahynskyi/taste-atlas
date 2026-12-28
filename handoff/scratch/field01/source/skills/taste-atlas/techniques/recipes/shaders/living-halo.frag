void main() {
  vec2 fc = gl_FragCoord.xy; vec2 p = (fc - 0.5 * R) / R.y;
  float a = atan(p.y, p.x); float r = length(p);
  float wob = fb(vec2(a * 2.0, T * 0.25)) * 0.06;
  float ring = exp(-pow((r - 0.27 - wob) / 0.05, 2.0));
  float glow = exp(-pow((r - 0.27) / 0.2, 2.0)) * 0.55;
  vec3 hue = 0.55 + 0.45 * cos(6.2831 * (a / 6.2831 + T * 0.04 + vec3(0.0, 0.18, 0.42)));
  hue = mix(hue, vec3(1.0, 0.45, 0.65), 0.35);
  vec3 col = vec3(0.02, 0.01, 0.04) + hue * (ring * 1.2 + glow);
  col *= smoothstep(0.2, 0.26, r) * 0.85 + 0.15;
  col += grain(fc) * 0.05;
  O = vec4(col, 1.0);
}
