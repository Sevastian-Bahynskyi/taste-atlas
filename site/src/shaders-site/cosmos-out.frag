// The print: scene plus bloom, exposed like film (each channel rolls off by itself, so fire goes orange, gold, white),
// a floor at the page's own black, grain and a dither against banding.
uniform sampler2D S0; uniform sampler2D S1; uniform float EXPO; uniform float BLOOM; uniform float SAT;
void main() {
  vec2 uv = gl_FragCoord.xy / R;
  vec4 s = texture(S0, uv);
  vec3 c = s.rgb + texture(S1, uv).rgb * BLOOM;
  c *= EXPO;
  // Roll off by the brightest channel (keeps the hue of fire), then let what is far past white bleed to white.
  float m = max(c.r, max(c.g, c.b)) + 1e-5, d = 1.0 - exp(-m);
  vec3 hue = c / m, flat_ = 1.0 - exp(-c);
  c = mix(hue * d, flat_, smoothstep(0.0, 1.0, m / (m + SAT)));
  c = pow(max(c, vec3(0.0)), vec3(1.0 / 2.2));
  c = vec3(0.043, 0.043, 0.047) + c * (1.0 - vec3(0.043, 0.043, 0.047));
  c += (h1(gl_FragCoord.xy) + h1(gl_FragCoord.xy + 17.3) - 1.0) * (1.2 / 255.0) + grain(gl_FragCoord.xy) * 0.012;
  O = vec4(c, 1.0);
}
