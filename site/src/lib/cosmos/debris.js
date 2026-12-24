// Where each piece of generic interface is on its way into the hole, at any time t (seconds). Nothing is simulated:
// the same t always gives the same picture. Hole units (its Schwarzschild radius = 1), hole at the origin.
import { PIECES, SHEET } from "./pieces.js";
import { add, sub, scl, cross, norm, mix, clamp, smooth, slerpFrame, turn } from "./vec.js";

// Gas and pieces share one orbit law; cosmos-ring.frag and cosmos-scene.frag use the same numbers.
export const SPIN = 5.5;                 // angular speed at radius r is SPIN r^-1.5
export const SINK = 42;                  // a circle of radius r0 shrinks as r^3 = r0^3 - SINK * age
export const SLOTS = 6;                  // pieces alive at once (array size in the shader)
const FLIGHT = 8.0, GAP = 4.4, CAUGHT = SLOTS * GAP - FLIGHT, R0 = 10.2;
const ORDER = [0, 4, 1, 2, 5, 3, 6, 7];  // the hero first, then a mix of wide and small

/** The disk's own axes for its normal n: e1 where the orbit's angle is 0, e2 a quarter turn on. */
export function diskAxes(n) { const e1 = norm(cross(n, [0, 0, 1])); return { e1, e2: cross(n, e1) }; }

/**
 * Uniforms for all pieces at time t. from: where they come from (hole units), up: the viewer's up, eye: the viewer.
 * speed scales nothing here: pass a t that already runs faster when the visitor scrolls.
 */
export function debris(t, n, { from, up, eye }) {
  const K = new Float32Array(SLOTS * 4), S = new Float32Array(SLOTS * 4), R = new Float32Array(SLOTS * 4);
  const C = new Float32Array(SLOTS * 4), X = new Float32Array(SLOTS * 4), Y = new Float32Array(SLOTS * 4);
  const { e1, e2 } = diskAxes(n);
  for (let i = 0; i < SLOTS; i++) {
    const turnNo = Math.floor(t / (SLOTS * GAP) - i / SLOTS + 1), age = t - (turnNo + i / SLOTS - 1) * SLOTS * GAP; // 0..SLOTS*GAP
    const k = turnNo * SLOTS + i, p = PIECES[ORDER[((k % ORDER.length) + ORDER.length) % ORDER.length]];
    const jit = (q) => { const s = Math.sin(k * 127.1 + q * 311.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
    const hw = p.size / 2, hh = hw * p.h / p.w, r0 = R0 + jit(1) * 0.7, phi = 0.52 + jit(2) * 0.12;
    K.set([phi, age - FLIGHT, r0, 1], i * 4);
    S.set([hw, hh, 1, 0], i * 4);
    R.set([p.x / SHEET, p.y / SHEET, p.w / SHEET, p.h / SHEET], i * 4);
    if (age >= FLIGHT) continue;
    // Flight: a curve that ends on the orbit, with the orbit's own velocity, so being caught shows no kink.
    const er = add(scl(e1, Math.cos(phi)), scl(e2, Math.sin(phi))), et = add(scl(e1, -Math.sin(phi)), scl(e2, Math.cos(phi)));
    const end = scl(er, r0), vEnd = add(scl(et, SPIN / Math.sqrt(r0)), scl(er, -SINK / (3 * r0 * r0)));
    const start = add(from, [jit(3) * 1.6, jit(4) * 1.5, jit(5) * 1.5]), u = age / FLIGHT, u2 = u * u, u3 = u2 * u;
    const m0 = scl(sub(end, start), 0.55), m1 = scl(vEnd, FLIGHT);
    const pos = add(add(scl(start, 2 * u3 - 3 * u2 + 1), scl(m0, u3 - 2 * u2 + u)), add(scl(end, -2 * u3 + 3 * u2), scl(m1, u3 - u2)));
    // It drifts in facing the viewer, a little askew, and is laid down onto the disk as it is caught.
    const z = norm(sub(eye, pos)), fx = norm(cross(up, z)), face = { x: fx, y: cross(z, fx) }, loose = 1 - smooth(0.55, 1, u);
    let f = slerpFrame(face, { x: et, y: er }, smooth(0.30, 1, u) * smooth(0.2, 1, u));
    const tilt = norm(add(scl(f.x, jit(6)), scl(f.y, 0.8 + 0.4 * jit(7)))), wob = (0.34 * Math.sin(age * 0.55 + jit(8) * 3) + 0.1) * loose;
    f = { x: turn(f.x, tilt, wob), y: turn(f.y, tilt, wob) };
    // Tides: stretched along the way it is being pulled, a touch thinner across.
    const pull = smooth(0.6, 1, u) * 0.0;
    C.set([...pos, smooth(0, 0.1, u)], i * 4);
    X.set([...scl(f.x, hw * (1 + pull)), 0], i * 4);
    Y.set([...scl(f.y, hh), 0], i * 4);
  }
  return { PK: K, PS: S, PR: R, PC: C, PX: X, PY: Y };
}
export const LIFE = SLOTS * GAP; export { FLIGHT, CAUGHT };
void mix; void clamp;
