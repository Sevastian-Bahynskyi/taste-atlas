vec3 src(vec2 uv) { float v = fb(uv * vec2(3.0, 5.0) + vec2(0.0, T * 0.05));
  return mix(mix(vec3(0.08, 0.05, 0.15), vec3(0.95, 0.35, 0.45), smoothstep(0.35, 0.6, v)), vec3(1.0, 0.9, 0.6), smoothstep(0.62, 0.8, v)); }
void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R; vec3 best = src(uv); float bl = dot(best, vec3(0.33));
  for (int i = 1; i < 28; i++) { vec3 c = src(uv + vec2(0.0, float(i) * 0.008)); float l = dot(c, vec3(0.33));
    if (l > 0.5 && l > bl) { best = c; bl = l; } }
  O = vec4(best, 1.0); }
