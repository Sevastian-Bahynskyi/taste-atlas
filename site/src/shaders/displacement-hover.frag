vec3 photo(vec2 uv) {
  vec3 sky = mix(vec3(1.0, 0.7, 0.45), vec3(0.35, 0.45, 0.8), uv.y);
  float sun = smoothstep(0.12, 0.1, length((uv - vec2(0.62, 0.55)) * vec2(R.x / R.y, 1.0)));
  sky = mix(sky, vec3(1.0, 0.95, 0.8), sun);
  float hill = 0.32 + 0.08 * sin(uv.x * 6.0) + 0.05 * fb(vec2(uv.x * 4.0, 0.0));
  float hill2 = 0.2 + 0.06 * sin(uv.x * 9.0 + 2.0);
  vec3 col = mix(sky, vec3(0.25, 0.2, 0.35), step(uv.y, hill)); col = mix(col, vec3(0.12, 0.1, 0.2), step(uv.y, hill2));
  return col; }
void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R;
  float near = exp(-pow(length((uv - M) * vec2(R.x / R.y, 1.0)) / 0.25, 2.0));
  vec2 n = vec2(fb(uv * 6.0 + T * 0.3), fb(uv * 6.0 + 4.0 - T * 0.3)) - 0.5;
  vec3 col = photo(uv + n * 0.09 * near); col += grain(fc) * 0.04; O = vec4(col, 1.0); }
