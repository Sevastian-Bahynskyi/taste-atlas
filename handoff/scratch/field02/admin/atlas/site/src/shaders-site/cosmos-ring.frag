// The accretion disk's gas, kept in polar coordinates: x = angle (one turn, wraps), y = radius from RA to RB (in units
// of the hole's Schwarzschild radius). Its orbit is faster further in, so any pattern winds up into fine trailing
// filaments. Two patterns take turns: each is wound for a while, then handed over, so nothing ever winds up for good.
// r = density (its log, 0..1), g = hot knots.
uniform sampler2D NX;
const float TAU = 6.2831853, RA = 1.5, RB = 12.0, PERIOD = 52.0;

float omega(float r) { return 5.5 * pow(r, -1.5); }          // SPIN in debris.js

vec2 gas(float ph, float r, float age, float seed) {
  float a = ph / TAU - omega(r) * age / TAU;                  // the angle this gas had when its pattern was fresh
  float big = texture(NX, vec2(a * 1.0 + seed, r * 0.045 + seed)).r;
  float mid = texture(NX, vec2(a * 2.0 - seed, r * 0.16 + 0.37 + seed)).g;
  float fil = texture(NX, vec2(a * 3.0 + 0.35 * big, r * 0.41 + 0.10 * mid + seed)).b;
  float hair = texture(NX, vec2(a * 4.0 + 0.3 * mid, r * 1.35 + 0.2 * big - seed)).b;
  float groove = texture(NX, vec2(a * 1.0 + 0.21, r * 3.1 + 0.30 * mid)).a;
  float d = 0.36 * big + 0.24 * mid + 0.24 * fil + 0.12 * hair + 0.10 * groove;
  return vec2(d, smoothstep(0.62, 0.92, mid) * smoothstep(0.45, 0.85, fil));
}

void main() {
  vec2 uv = gl_FragCoord.xy / R;
  float r = mix(RA, RB, uv.y), ph = uv.x * TAU;
  float t0 = mod(T, PERIOD), t1 = mod(T + PERIOD * 0.5, PERIOD);
  float k = abs(t0 / PERIOD - 0.5) * 2.0; k = k * k * (3.0 - 2.0 * k);
  vec2 g = mix(gas(ph, r, t0 + 16.0, 0.13), gas(ph, r, t1 + 16.0, 0.61), k);
  O = vec4(g, 0.0, 1.0);
}
