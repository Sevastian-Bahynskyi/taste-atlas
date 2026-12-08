// The aura with a number on it: dark core behind the digits, digits filled with flowing heat colours.
// Needs: aura.frag pasted above with its main() renamed to auraColor() returning col, and a texture
// whose red channel is the sharp text and green channel a heavily blurred copy (see fx-runner.js textMask()).
void main() {
  vec2 fc = gl_FragCoord.xy; vec2 uv = fc / R;
  vec3 col = auraColor();
  vec4 s = texture(TX, vec2(uv.x, 1.0 - uv.y));
  float nn = vn(uv * vec2(5.0, 2.5) + vec2(T * 0.5, -T * 0.35));
  float v = 0.47 + 0.3 * sin(6.2 * (uv.x * 0.9 - uv.y * 0.5 + nn * 0.7) - T * 1.6);
  col = mix(col, col * 0.55, s.g * 0.6);
  col = mix(col, ramp(v), s.r);
  O = vec4(col, 1.0);
}
