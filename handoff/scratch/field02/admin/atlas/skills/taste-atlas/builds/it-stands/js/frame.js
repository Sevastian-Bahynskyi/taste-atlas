// The structure. Every headline is a beam, every block of text a column, and the whole page is worked out from the roof down.
// A beam is cut into short pieces with a height and a slope at each joint (the standard stiffness method, the one in every textbook).
// Units: the page is 1 wide, loads are in tonnes. Nothing here knows about pixels.
export const N = 96;                       // pieces per beam
const D = 2 * (N + 1), H = 1 / N, BAND = 4;

// One beam. load[n] is what comes down at joint n, spring[n] how firmly it is held up there (0 is not at all).
// Columns can push but not pull: where a beam wants to lift off, the column lets go and we work it out again.
export function beam(load, spring, EI) {
  const held = Array.from(spring, (k) => k > 0), v = new Float64Array(N + 1), M = new Float64Array(N + 1), R = new Float64Array(N + 1);
  let u, stands = false, used;
  for (let round = 0; round < 24 && !stands; round++) {
    const A = new Float64Array(D * BAND), b = new Float64Array(D), c = EI / H ** 3, k = [[12, 6 * H, -12, 6 * H], [6 * H, 4 * H * H, -6 * H, 2 * H * H], [-12, -6 * H, 12, -6 * H], [6 * H, 2 * H * H, -6 * H, 4 * H * H]];
    for (let e = 0; e < N; e++) for (let i = 0; i < 4; i++) for (let j = i; j < 4; j++) A[(2 * e + i) * BAND + j - i] += c * k[i][j];
    for (let n = 0; n <= N; n++) { b[2 * n] = load[n]; if (held[n]) A[2 * n * BAND] += spring[n]; }
    u = solve(A, b); used = [...held]; stands = true;
    for (let n = 0; n <= N; n++) if (spring[n] > 0) { const want = u[2 * n] > 0; if (want !== held[n]) { held[n] = want; stands = false; } }
  }
  for (let n = 0; n <= N; n++) { v[n] = u[2 * n]; R[n] = used[n] ? spring[n] * v[n] : 0; }
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  if (Math.abs(sum(R) - sum(load)) > 1e-6 * sum(load)) stands = false;                 // balanced on a point: the sums no longer close
  for (let n = 1; n < N; n++) M[n] = EI * (v[n - 1] - 2 * v[n] + v[n + 1]) / H ** 2;   // + where it hangs through, - over a column
  return { v, M: M.map((m) => -m), R, stands };   // stands: false when it would tip over
}

// Cholesky for a matrix that only has numbers near its diagonal.
function solve(A, b) {
  for (let i = 0; i < D; i++) {
    const d = A[i * BAND];
    for (let a = 1; a < BAND && i + a < D; a++) {
      const f = A[i * BAND + a] / d; if (!f) continue;
      for (let c = a; c < BAND && i + c < D; c++) A[(i + a) * BAND + c - a] -= f * A[i * BAND + c];
      b[i + a] -= f * b[i]; A[i * BAND + a] = f;
    }
  }
  for (let i = D - 1; i >= 0; i--) { b[i] /= A[i * BAND]; for (let a = 1; a < BAND && i + a < D; a++) b[i] -= A[i * BAND + a] * b[i + a]; }
  return b;
}

// Which joints lie under a column that starts at x and is w wide, and how much of each.
export function under(x, w) {
  const part = new Float64Array(N + 1); let sum = 0;
  for (let n = 0; n <= N; n++) { const a = Math.max(x, (n - 0.5) * H, 0), b = Math.min(x + w, (n + 0.5) * H, 1); if (b > a) sum += part[n] = b - a; }
  return part.map((p) => p / sum);
}

// The whole page. storeys: [{ own, EI, extra: [n → tonnes], columns: [{ part, k, own, out 0…1 }] }] from the roof down.
// Fills in, per storey: come (what arrives at each joint), v, M, R, total; per column: N, what it carries.
export function page(storeys) {
  let come = new Float64Array(N + 1);
  for (const s of storeys) {
    s.come = come.map((c, n) => c + s.own * (n % N ? 1 : 0.5) / N + (s.extra ? s.extra[n] : 0));
    const spring = new Float64Array(N + 1);
    for (const c of s.columns) if (c.out < 1) for (let n = 0; n <= N; n++) spring[n] += c.part[n] * c.k * (1 - c.out) ** 3;
    Object.assign(s, beam(s.come, spring, s.EI)); s.total = s.come.reduce((a, b) => a + b, 0);
    const next = new Float64Array(N + 1);
    for (const c of s.columns) {
      c.N = 0; if (c.out >= 1) continue;
      for (let n = 0; n <= N; n++) if (c.part[n]) c.N += s.R[n] * c.part[n] * c.k * (1 - c.out) ** 3 / spring[n];
      for (let n = 0; n <= N; n++) next[n] += c.part[n] * (c.N + c.own * (1 - c.out));
    }
    come = next;
  }
  return come;                              // what the ground gets
}
