// Hand-written (not generated): shared helpers of the showpiece demos (handmade.json). Seeded random, 3D gradient noise,
// canvases and three.js texture helpers. Original code.

export function rng(seed = 1) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => ((s = (s + 0x6d2b79f5) >>> 0), (() => { let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; })());
}

// Classic 3D gradient noise in [-1, 1], seeded.
export function noise3(seed = 1) {
  const r = rng(seed), perm = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  const p = new Uint8Array(512); for (let i = 0; i < 512; i++) p[i] = perm[i & 255];
  const g = (h, x, y, z) => { h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z; return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); };
  const f = (t) => t * t * t * (t * (t * 6 - 15) + 10), L = (a, b, t) => a + (b - a) * t;
  return (x, y, z) => {
    const fx = Math.floor(x), fy = Math.floor(y), fz = Math.floor(z), X = fx & 255, Y = fy & 255, Z = fz & 255;
    x -= fx; y -= fy; z -= fz; const u = f(x), v = f(y), w = f(z);
    const A = p[X] + Y, AA = p[A] + Z, AB = p[A + 1] + Z, B = p[X + 1] + Y, BA = p[B] + Z, BB = p[B + 1] + Z;
    return L(L(L(g(p[AA], x, y, z), g(p[BA], x - 1, y, z), u), L(g(p[AB], x, y - 1, z), g(p[BB], x - 1, y - 1, z), u), v),
      L(L(g(p[AA + 1], x, y, z - 1), g(p[BA + 1], x - 1, y, z - 1), u), L(g(p[AB + 1], x, y - 1, z - 1), g(p[BB + 1], x - 1, y - 1, z - 1), u), v), w);
  };
}
export const fbm = (n, x, y, z, oct = 4) => { let a = 0, f = 1, amp = 0.5; for (let i = 0; i < oct; i++) { a += amp * n(x * f, y * f, z * f); f *= 2.03; amp *= 0.5; } return a; };

export function canvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return { c, x: c.getContext("2d") }; }

export function texture(THREE, source, { srgb = true, repeat = false, mips = true, aniso = 4 } = {}) {
  const t = new THREE.CanvasTexture(source);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.generateMipmaps = mips; t.minFilter = mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.anisotropy = aniso;
  t.needsUpdate = true; return t;
}

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (t) => t * t * (3 - 2 * t);
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));

// Adds a <style> scoped by the caller's selectors; removed on dispose.
export function style(api, css) { const s = document.createElement("style"); s.textContent = css; document.head.append(s); api.onDispose(() => s.remove()); return s; }
