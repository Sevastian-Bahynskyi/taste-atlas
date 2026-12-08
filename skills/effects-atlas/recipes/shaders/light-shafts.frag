void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R; float asp = R.x / R.y;
  vec2 src = vec2(0.5 + 0.08 * sin(T * 0.2), 1.12);
  vec2 d = (uv - src) * vec2(asp, 1.0);
  float ang = atan(d.x, -d.y); float r = length(d);
  float rays = fb(vec2(ang * 7.0, T * 0.12)) * 0.6 + fb(vec2(ang * 19.0, -T * 0.08)) * 0.4;
  rays = pow(smoothstep(0.35, 0.85, rays), 1.4) * smoothstep(1.35, 0.0, r) * smoothstep(0.6, 0.0, abs(ang));
  vec3 bg = mix(vec3(0.07, 0.03, 0.09), vec3(0.18, 0.06, 0.2), uv.y);
  vec3 col = bg + vec3(1.0, 0.62, 0.72) * rays * 1.25 + vec3(1.0, 0.85, 0.7) * exp(-r * r * 9.0) * 0.6;
  col += grain(fc) * 0.06;
  O = vec4(col, 1.0);
}
