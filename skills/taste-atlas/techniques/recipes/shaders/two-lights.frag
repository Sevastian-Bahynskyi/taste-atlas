void main() {
  vec2 fc = gl_FragCoord.xy; vec2 p = (fc - 0.5 * R) / R.y;
  float k = 0.5 + 0.5 * sin(T * 0.35);
  float sep = mix(0.42, 0.02, smoothstep(0.2, 0.9, k));
  vec2 a = vec2(-sep * 0.5, 0.03 * sin(T)); vec2 b = vec2(sep * 0.5, -0.03 * sin(T * 1.3));
  vec2 wp = p + 0.06 * (vec2(fb(p * 3.0 + T * 0.2), fb(p * 3.0 - T * 0.2)) - 0.5);
  float la = exp(-pow(length(wp - a) / 0.2, 2.0)); float lb = exp(-pow(length(wp - b) / 0.2, 2.0));
  vec3 col = vec3(0.05, 0.03, 0.09) + vec3(1.0, 0.42, 0.66) * la + vec3(0.45, 0.6, 1.0) * lb;
  col += vec3(1.0, 0.92, 0.95) * pow(la * lb * 4.0, 2.0) * 0.6;
  col += grain(fc) * 0.06;
  O = vec4(col, 1.0);
}
