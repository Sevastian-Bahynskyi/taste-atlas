// How a bird is painted: not as a shape with a pattern on it, but feather over feather from the tail to the beak, each one a
// small stroke with its own tint, a light fringe and a shadow under it. A plate is painted once and then only moved and lit.
import { BlurStyle, PaintStyle, Skia, StrokeCap, StrokeJoin, type SkCanvas, type SkPath } from "@shopify/react-native-skia";

export type P = [number, number];
export type RGB = [number, number, number];
/** The same "random" numbers every time, so a bird keeps its feathers. */
export const dice = (seed: number) => (): number => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
export const rgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as RGB;
export const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const step = (a: number, b: number, x: number): number => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** A closed curve through the points you give it. */
export function outline(points: P[], fine = 10): P[] {
  const n = points.length, all: P[] = [];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [points[(i + n - 1) % n], points[i], points[(i + 1) % n], points[(i + 2) % n]];
    for (let k = 0; k < fine; k++) {
      const t = k / fine, q = (j: 0 | 1): number => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      all.push([q(0), q(1)]);
    }
  }
  return all;
}
export const svg = (points: P[], closed = true): string => "M" + points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join("L") + (closed ? "Z" : "");
export function inside(points: P[], [x, y]: P): boolean {
  let is = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [ax, ay] = points[i], [bx, by] = points[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) is = !is;
  }
  return is;
}

const UNIT = "M0 0C.12 -.42 .62 -.56 .9 -.3C1.04 -.14 1.04 .14 .9 .3C.62 .56 .12 .42 0 0Z", TIP = "M.5 -.47C.72 -.47 .84 -.38 .92 -.27C1.03 -.12 1.03 .12 .92 .27C.84 .38 .72 .47 .5 .47";
export type Brush = ReturnType<typeof brush>;
export function brush(canvas: SkCanvas) {
  const paint = Skia.Paint(), unit = Skia.Path.MakeFromSVGString(UNIT)!, tip = Skia.Path.MakeFromSVGString(TIP)!;
  paint.setAntiAlias(true); paint.setStrokeCap(StrokeCap.Round); paint.setStrokeJoin(StrokeJoin.Round);
  const ink = (c: RGB, a = 1, line = 0): void => { paint.setColor(Float32Array.of(c[0], c[1], c[2], a)); paint.setStyle(line ? PaintStyle.Stroke : PaintStyle.Fill); paint.setStrokeWidth(line); };
  const at = (d: string): SkPath => Skia.Path.MakeFromSVGString(d)!;
  const me = {
    canvas,
    path: (d: string, c: RGB, a = 1, line = 0): void => { ink(c, a, line); canvas.drawPath(at(d), paint); },
    dot: (x: number, y: number, r: number, c: RGB, a = 1, line = 0): void => { ink(c, a, line); canvas.drawCircle(x, y, r, paint); },
    /** The same, out of focus. */
    haze: (d: string, c: RGB, a: number, blur: number, line = 0): void => { ink(c, a, line); const f = Skia.MaskFilter.MakeBlur(BlurStyle.Normal, blur, true); paint.setMaskFilter(f); canvas.drawPath(at(d), paint); paint.setMaskFilter(null); },
    /** One small feather: its shadow, itself, the light on its fringe. `angle` in degrees, where its tip points. */
    small: (x: number, y: number, angle: number, long: number, wide: number, c: RGB, fringe: RGB, much: number, under = 0.3): void => {
      canvas.save(); canvas.translate(x, y); canvas.rotate(angle, 0, 0); canvas.scale(long, wide);
      ink([c[0] * 0.25, c[1] * 0.25, c[2] * 0.28], under); canvas.save(); canvas.translate(0.09, 0.05); canvas.drawPath(unit, paint); canvas.restore();
      ink(c); canvas.drawPath(unit, paint);
      if (much > 0.02) { ink(fringe, much, 0.09); canvas.drawPath(tip, paint); }
      canvas.restore();
    },
    /** A leaf: the same shape, with a little dark under it when it lies on others. */
    leaf: (x: number, y: number, angle: number, long: number, wide: number, c: RGB, under = 0): void => {
      canvas.save(); canvas.translate(x, y); canvas.rotate(angle, 0, 0); canvas.scale(long, wide);
      if (under) { ink([1, 0, 0], under); canvas.save(); canvas.translate(0.08, 0.12); canvas.drawPath(unit, paint); canvas.restore(); }
      ink(c); canvas.drawPath(unit, paint); canvas.restore();
    },
    /** Many hairs of one colour in one go. */
    hairs: (d: string, c: RGB, a: number, line: number): void => { if (d) me.path(d, c, a, line); },
    /** A flight feather from quill to tip, with a shaft, barbs and an edge. `bow` bends it. */
    long: (from: P, to: P, wide: number, c: RGB, edge: RGB, much = 0.5, bow = 0, round = 0.9, dark = 0.42): void => {
      const dx = to[0] - from[0], dy = to[1] - from[1], len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
      const p = (t: number, side: number): P => { const b = Math.sin(t * Math.PI) * bow; return [from[0] + dx * t - uy * (side + b), from[1] + dy * t + ux * (side + b)]; };
      const a = wide * 0.38, b = wide * 0.62; // the vane in front of the shaft is the narrow one
      const s = (q: P): string => `${q[0].toFixed(2)} ${q[1].toFixed(2)}`;
      const d = `M${s(p(0, 0))}C${s(p(0.1, -a))} ${s(p(0.3, -a))} ${s(p(0.55, -a))}S${s(p(round + 0.06, -a * 0.9))} ${s(p(1, 0))}C${s(p(1.0, b * 0.7))} ${s(p(round - 0.06, b))} ${s(p(0.6, b))}S${s(p(0.08, b * 0.8))} ${s(p(0, 0))}Z`;
      me.haze(d, [0, 0, 0], dark, wide * 0.09);
      me.path(d, c);
      canvas.save(); canvas.clipPath(at(d), 1, true);
      me.haze(`M${s(p(0, b))}L${s(p(1, b))}`, [c[0] * 0.35, c[1] * 0.35, c[2] * 0.4], 0.75, wide * 0.16, wide * 0.36);
      const n = Math.round(len / 2.2);
      const barbs = ["", ""];
      for (let i = 2; i < n; i++) { const t = i / n; barbs[i % 2] += `M${s(p(t, 0))}L${s(p(t + 0.1, b))}M${s(p(t, 0))}L${s(p(t + 0.06, -a))}`; }
      me.path(barbs[0], [0, 0, 0], 0.1, 0.4); me.path(barbs[1], [1, 1, 1], 0.07, 0.4);
      canvas.restore();
      me.path(`M${s(p(0.02, 0))}Q${s(p(0.5, bow * 0.0))} ${s(p(0.97, 0))}`, mix(c, [0, 0, 0], 0.45), 0.8, 0.7);
      if (much) me.path(`M${s(p(0.22, -a * 0.98))}C${s(p(0.4, -a))} ${s(p(round, -a))} ${s(p(0.995, -a * 0.1))}`, edge, much, Math.max(0.7, wide * 0.09));
    },
  };
  return me;
}

/** Covers a shape with small feathers. `way` says where they point, `size` how long they are, `tint` what colour they have there.
    Down lies over them: fine hairs that hide where one feather ends, and that stand off the edge a little. */
export function cover(b: Brush, shape: P[], seed: number, gap: number, o: { way: (p: P) => number; order: (p: P) => number; size: (p: P) => number; tint: (p: P) => RGB; fringe: (p: P) => [RGB, number]; loose?: number; down?: number; slim?: number; gap?: (p: P) => number }): void {
  const r = dice(seed), xs = shape.map((p) => p[0]), ys = shape.map((p) => p[1]), left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...ys), foot = Math.max(...ys);
  const scatter = (g: number): P[] => {
    const spots: P[] = [];
    for (let y = top, odd = 0; y < foot; y += g * 0.8, odd ^= 1) for (let x = left + (odd * g) / 2; x < right; x += g) {
      const p: P = [x + (r() - 0.5) * g * 0.8, y + (r() - 0.5) * g * 0.8];
      if (inside(shape, p) && (!o.gap || r() < (g / (g * o.gap(p))) ** 2)) spots.push(p);
    }
    return spots;
  };
  // the skin under it, so that no gap shows what is behind the bird
  b.canvas.save(); b.canvas.clipPath(Skia.Path.MakeFromSVGString(svg(shape))!, 1, true);
  for (const p of scatter(gap * 1.6)) { const c = o.tint(p); b.dot(p[0], p[1], gap * 1.4, [c[0] * 0.85, c[1] * 0.85, c[2] * 0.85]); }
  b.canvas.restore();
  const keyed = scatter(gap).map((p) => [o.order(p) + r() * gap * 0.3, p] as const).sort((m, n) => n[0] - m[0]);
  for (const [, p] of keyed) {
    const c = o.tint(p), k = 0.93 + r() * 0.14, long = o.size(p) * (0.9 + r() * 0.25), [f, much] = o.fringe(p);
    b.small(p[0], p[1], o.way(p) + (r() - 0.5) * (o.loose ?? 14), long, long * (o.slim ?? 0.56), [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)], f, much * (0.5 + r() * 0.6), 0.22);
  }
  if (!o.down) return;
  // hairs, sorted into a few pots of paint
  const pots = new Map<string, [RGB, string]>();
  for (const p of scatter(gap * 0.42)) {
    const c = o.tint(p), k = r() < 0.5 ? 0.78 : 1.2, a = ((o.way(p) + (r() - 0.5) * 34) * Math.PI) / 180, l = o.size(p) * (0.35 + r() * 0.5);
    const q = c.map((v) => Math.min(1, Math.round(v * k * 9) / 9)) as RGB, key = q.join();
    const line = `M${p[0].toFixed(1)} ${p[1].toFixed(1)}l${(Math.cos(a) * l).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)}`, pot = pots.get(key);
    if (pot) pot[1] += line; else pots.set(key, [q, line]);
  }
  for (const [c, d] of pots.values()) b.hairs(d, c, o.down, 0.5);
}
/** The way along a line of points, and how far along it the nearest place is. */
export function along(line: P[]): (p: P) => { angle: number; far: number; side: number } {
  const parts = line.slice(1).map((b, i) => { const a = line[i]; return { a, dx: b[0] - a[0], dy: b[1] - a[1], len: Math.hypot(b[0] - a[0], b[1] - a[1]) }; });
  return ([x, y]) => {
    let best = { angle: 0, far: 0, side: 0 }, near = 1e9, sum = 0;
    const w: [number, number, number][] = [];
    for (const { a, dx, dy, len } of parts) {
      const t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / (len * len))), ox = x - a[0] - dx * t, oy = y - a[1] - dy * t, d = Math.hypot(ox, oy);
      w.push([dx / len, dy / len, 1 / (d * d + 40)]);
      if (d < near) { near = d; best = { angle: 0, far: sum + t * len, side: (dx * oy - dy * ox) / len }; }
      sum += len;
    }
    const sx = w.reduce((s, v) => s + v[0] * v[2], 0), sy = w.reduce((s, v) => s + v[1] * v[2], 0);
    best.angle = (Math.atan2(sy, sx) * 180) / Math.PI;
    return best;
  };
}
