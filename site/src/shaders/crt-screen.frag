vec2 bend(vec2 uv) { uv = uv * 2.0 - 1.0; vec2 o = abs(uv.yx) / vec2(5.0, 4.0); uv += uv * o * o; return uv * 0.5 + 0.5; }
void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = bend(fc / R);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) { O = vec4(0.0, 0.0, 0.0, 1.0); return; }
  vec3 col = vec3(tx(uv + vec2(0.0018, 0.0)).r, tx(uv).g, tx(uv - vec2(0.0018, 0.0)).b);
  col *= 0.7 + 0.3 * sin(uv.y * R.y * 1.7);
  col *= 0.92 + 0.08 * sin(fc.x * 2.2);
  col *= 1.0 - 0.7 * pow(length(uv - 0.5) * 1.25, 2.5);
  col *= 0.96 + 0.04 * sin(T * 50.0);
  col += exp(-pow((uv.y - fract(T * 0.15)) * 30.0, 2.0)) * 0.04;
  O = vec4(col * 1.35, 1.0); }
