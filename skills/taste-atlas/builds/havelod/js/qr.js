// A QR code as SVG path data, for addresses up to about 210 characters. Byte mode, error level M, versions 1 to 10.
const PER_BLOCK = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BLOCKS = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5], TOTAL = [26, 44, 70, 100, 134, 172, 196, 242, 292, 346];
const ALIGN = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];

// Arithmetic in the field the error correction is defined in.
const EXP = [], LOG = [];
for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x > 255) x ^= 0x11d; }
const times = (a, b) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0);

function correction(data, n) {
  let g = [1];
  for (let i = 0; i < n; i++) g = [...g, 0].map((v, j) => v ^ (j ? times(g[j - 1], EXP[i]) : 0));
  const rest = [...data, ...Array(n).fill(0)];
  for (let i = 0; i < data.length; i++) { const lead = rest[i]; if (lead) g.forEach((v, j) => { rest[i + j] ^= times(v, lead); }); }
  return rest.slice(data.length);
}

/** Returns { size, d }: draw `d` in a viewBox of `0 0 size size` and leave four units of white around it. */
export function qr(text) {
  const bytes = [...new TextEncoder().encode(text)];
  const v = TOTAL.findIndex((t, i) => t - PER_BLOCK[i] * BLOCKS[i] >= bytes.length + (i < 9 ? 2 : 3)) + 1;
  if (!v) return null;
  const ecc = PER_BLOCK[v - 1], blocks = BLOCKS[v - 1], room = TOTAL[v - 1] - ecc * blocks;

  // 1. The message as bits, padded to fill the room.
  let bits = "0100" + bytes.length.toString(2).padStart(v < 10 ? 8 : 16, "0") + bytes.map((b) => b.toString(2).padStart(8, "0")).join("");
  bits += "0".repeat(Math.min(4, room * 8 - bits.length));
  bits += "0".repeat((8 - (bits.length % 8)) % 8);
  const data = bits.match(/.{8}/g).map((b) => parseInt(b, 2));
  for (let i = 0; data.length < room; i++) data.push(i % 2 ? 17 : 236);

  // 2. Split into blocks, add correction, weave them together.
  const short = Math.floor(room / blocks), long = room % blocks, parts = [];
  for (let i = 0, at = 0; i < blocks; i++) { const n = short + (i >= blocks - long ? 1 : 0); parts.push(data.slice(at, at + n)); at += n; }
  const fixes = parts.map((p) => correction(p, ecc)), stream = [];
  for (let i = 0; i <= short; i++) for (const p of parts) if (i < p.length) stream.push(p[i]);
  for (let i = 0; i < ecc; i++) for (const f of fixes) stream.push(f[i]);

  // 3. The fixed marks. `m` holds the colour, `fixed` where data may not go.
  const size = 17 + v * 4, m = Array.from({ length: size }, () => Array(size).fill(0)), fixed = m.map((r) => [...r]);
  const set = (x, y, on) => { if (x >= 0 && y >= 0 && x < size && y < size) { m[y][x] = on ? 1 : 0; fixed[y][x] = 1; } };
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const far = Math.max(Math.abs(x), Math.abs(y)); set(cx + x, cy + y, far !== 2 && far !== 4); }
  const a = ALIGN[v - 1];
  for (const cy of a) for (const cx of a) if (![[6, 6], [6, a.at(-1)], [a.at(-1), 6]].some(([x, y]) => x === cx && y === cy)) for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(cx + x, cy + y, Math.max(Math.abs(x), Math.abs(y)) !== 1);
  const check = (value, poly, n) => { let r = value << n; for (let i = 31 - Math.clz32(r); i >= n; i--) if ((r >> i) & 1) r ^= poly << (i - n); return (value << n) | r; };
  const format = check(0b00000, 0x537, 10) ^ 0x5412; // level M, mask 0
  for (let i = 0; i < 15; i++) {
    const on = (format >> i) & 1;
    if (i < 6) set(8, i, on); else if (i < 8) set(8, i + 1, on); else if (i === 8) set(7, 8, on); else set(14 - i, 8, on);
    if (i < 8) set(size - 1 - i, 8, on); else set(8, size - 15 + i, on);
  }
  set(8, size - 8, 1);
  if (v > 6) { const info = check(v, 0x1f25, 12); for (let i = 0; i < 18; i++) { const on = (info >> i) & 1, p = Math.floor(i / 3), q = size - 11 + (i % 3); set(p, q, on); set(q, p, on); } }

  // 4. The data, up and down in columns of two, under mask 0.
  let i = 0;
  for (let right = size - 1; right > 0; right -= 2) {
    if (right === 6) right = 5;
    for (let n = 0; n < size; n++) for (const x of [right, right - 1]) {
      const y = ((right + 1) & 2) === 0 ? size - 1 - n : n;
      if (fixed[y][x]) continue;
      const bit = i < stream.length * 8 ? (stream[i >> 3] >> (7 - (i & 7))) & 1 : 0;
      m[y][x] = bit ^ ((x + y) % 2 === 0 ? 1 : 0);
      i++;
    }
  }
  return { size, d: m.map((row, y) => row.map((on, x) => (on ? `M${x} ${y}h1v1h-1Z` : "")).join("")).join("") };
}
