// node frame.test.mjs : holds the page's arithmetic against cases with a known answer.
import assert from "node:assert/strict";
import { N, beam, page, under } from "./js/frame.js";
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol * Math.max(1e-9, Math.abs(b)), `${what}: ${a}, expected ${b}`);
const even = (q) => new Float64Array(N + 1).fill(q / N).map((x, n) => (n % N ? x : x / 2)), pins = (...at) => { const s = new Float64Array(N + 1); for (const x of at) s[Math.round(x * N)] = 1e7; return s; };

let r = beam(even(1), pins(0, 1), 1);                                    // one span, even load
near(r.v[N / 2], 5 / 384, 0.01, "sag of a single span"); near(r.M[N / 2], 1 / 8, 0.01, "moment in the middle"); near(r.R[0], 0.5, 0.001, "half to each side");
r = beam(even(1), pins(0, 0.5, 1), 1);                                   // two spans: the middle support takes five eighths
near(r.R[N / 2], 0.625, 0.01, "middle support"); near(r.M[N / 2], -1 / 32, 0.05, "moment over it");
r = beam(even(1), pins(0.25, 0.5, 0.51), 1); assert.ok(r.R.every((x) => x >= 0), "a column never pulls");

let seed = 7, fell = 0; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < 400; i++) {                                          // any page, anything pulled out: all of it arrives at the ground
  let sum = 0; const add = (x) => (sum += x, x);
  const storeys = Array.from({ length: 1 + Math.floor(rnd() * 7) }, () => { const n = 1 + Math.floor(rnd() * 5), keep = Math.floor(rnd() * n); return { own: add(1 + 9 * rnd()), EI: 5 + 40 * rnd(), columns: Array.from({ length: n }, (_, j) => { const own = 2 * rnd(), out = j === keep || rnd() < 0.6 ? 0 : 1; if (!out) sum += own; return { part: under(j / n + 0.02, 0.8 / n), k: 4e4, own, out }; }) }; });
  const ground = page(storeys).reduce((a, b) => a + b, 0);
  if (storeys.every((s) => s.stands)) near(ground, sum, 1e-6, "weight at the ground"); else fell++;
}
console.log(`Known beams match. Of 400 random pages ${fell} would tip over; in the others every tonne reaches the ground.`);
