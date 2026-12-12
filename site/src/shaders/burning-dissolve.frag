vec3 imgA(vec2 uv) { return mix(vec3(0.95, 0.5, 0.3), vec3(0.3, 0.2, 0.6), uv.y); }
vec3 imgB(vec2 uv) { return mix(vec3(0.1, 0.55, 0.55), vec3(0.9, 0.9, 0.7), uv.x * 0.7 + uv.y * 0.3); }
void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R; float k = 0.5 + 0.5 * sin(T * 0.6);
  float n = fb(uv * vec2(R.x / R.y, 1.0) * 4.0);
  float e = smoothstep(k - 0.02, k + 0.02, n);
  float glow = exp(-pow((n - k) / 0.03, 2.0));
  vec3 col = mix(imgB(uv), imgA(uv), e) + vec3(1.0, 0.75, 0.4) * glow * 1.3;
  O = vec4(col, 1.0); }
