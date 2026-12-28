// Bloom, on the way down: a 13-tap box that keeps small bright things from flickering as they move.
uniform sampler2D S0; uniform vec2 PX; uniform float FIRST;
vec3 tap(vec2 uv, float x, float y) { return texture(S0, uv + PX * vec2(x, y)).rgb; }
vec3 tame(vec3 c) { return c / (1.0 + max(c.r, max(c.g, c.b)) * 0.06 * FIRST); }
void main() {
  vec2 uv = gl_FragCoord.xy / R;
  vec3 c = tame(tap(uv, 0.0, 0.0)) * 0.125;
  c += (tame(tap(uv, -1.0, -1.0)) + tame(tap(uv, 1.0, -1.0)) + tame(tap(uv, -1.0, 1.0)) + tame(tap(uv, 1.0, 1.0))) * 0.125;
  c += (tame(tap(uv, -2.0, 0.0)) + tame(tap(uv, 2.0, 0.0)) + tame(tap(uv, 0.0, -2.0)) + tame(tap(uv, 0.0, 2.0))) * 0.0625;
  c += (tame(tap(uv, -2.0, -2.0)) + tame(tap(uv, 2.0, -2.0)) + tame(tap(uv, -2.0, 2.0)) + tame(tap(uv, 2.0, 2.0))) * 0.03125;
  O = vec4(c, 1.0);
}
