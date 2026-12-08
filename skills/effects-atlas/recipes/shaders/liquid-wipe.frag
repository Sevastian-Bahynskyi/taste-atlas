vec3 imgA(vec2 uv) { return mix(vec3(0.05, 0.08, 0.2), vec3(0.2, 0.5, 0.9), uv.y); }
vec3 imgB(vec2 uv) { return mix(vec3(0.98, 0.92, 0.85), vec3(0.95, 0.55, 0.45), uv.y); }
void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R; float k = fract(T * 0.22) * 1.6 - 0.3;
  float edge = k + 0.08 * sin(uv.y * 9.0 + T * 3.0) + 0.05 * (fb(uv * 5.0 + T * 0.4) - 0.5);
  float m = smoothstep(edge - 0.01, edge + 0.01, uv.x);
  vec2 dis = vec2(0.03 * exp(-pow((uv.x - edge) / 0.06, 2.0)), 0.0);
  vec3 col = mix(imgB(uv - dis), imgA(uv + dis), m);
  col += exp(-pow((uv.x - edge) / 0.008, 2.0)) * 0.35; O = vec4(col, 1.0); }
