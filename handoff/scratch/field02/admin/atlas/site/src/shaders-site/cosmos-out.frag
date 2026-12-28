// The print: scene plus bloom, exposed like film, on the page's own black, with grain and a dither against banding.
uniform sampler2D S0; uniform sampler2D S1; uniform float EXPO; uniform float BLOOM; uniform float SAT; uniform vec2 FADE; uniform float AVG;
void main() {
  vec2 uv = gl_FragCoord.xy / R;
  vec3 c = (texture(S0, uv).rgb + texture(S1, uv).rgb * BLOOM) * EXPO;
  // Roll off by the brightest channel (fire keeps its hue), then let what is far past white bleed to white.
  float m = max(c.r, max(c.g, c.b)) + 1e-5;
  c = mix(c / m * (1.0 - exp(-m)), 1.0 - exp(-c), smoothstep(0.0, 1.0, m / (m + SAT)));
  c = pow(max(c, vec3(0.0)), vec3(1.0 / 2.2));
  // While the section slides in or out, its leading edge dissolves into the page instead of cutting across it.
  c *= mix(1.0, smoothstep(1.0, 0.5, uv.y), FADE.x) * mix(1.0, smoothstep(0.0, 0.5, uv.y), FADE.y);
  const vec3 PAGE = vec3(0.043, 0.043, 0.047);
  c = PAGE + c * (1.0 - PAGE);
  c += (h1(gl_FragCoord.xy) + h1(gl_FragCoord.xy + 17.3) - 1.0) * (1.2 / 255.0) + grain(gl_FragCoord.xy) * 0.012;
  // The average of everything: contrast drains away until one flat grey is left.
  c = mix(c, vec3(0.545, 0.545, 0.553), AVG);
  O = vec4(c, 1.0);
}
