// Bloom, on the way up: the wider level spread by a tent, added to this one.
uniform sampler2D S0; uniform sampler2D S1; uniform vec2 PX; uniform float SPREAD;
void main() {
  vec2 uv = gl_FragCoord.xy / R; vec3 c = vec3(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) c += texture(S0, uv + PX * vec2(float(x), float(y))).rgb * float((2 - abs(x)) * (2 - abs(y)));
  O = vec4(texture(S1, uv).rgb + c / 16.0 * SPREAD, 1.0);
}
