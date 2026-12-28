// What hangs on the wall and how it moves. Each hold knows when it was last put on or taken off, and its place follows from the time
// since then. Runs on the UI thread; every frame can be worked out on its own.
import { PaintStyle, Skia, type SkCanvas, type SkFont, type SkPaint, type SkShader } from "@shopify/react-native-skia";
import { FROST, rime } from "./frost";
import { TILE, cast, dice, lit, type Relief } from "./holds";

const PINK = [0.98, 0.42, 0.62], GOLD = [1, 0.78, 0.13];
export type Spec = { x: number; y: number; kind: number; size: number; turn: number; paint: number[]; day: string };
/** December, from the ground up: one hold for each visit. x runs over the screen, y over the free part of the wall. */
export const ROUTE: Spec[] = [
  { x: 0.15, y: 0.85, kind: 1, size: 1.08, turn: -0.12, paint: PINK, day: "1 Dec" }, { x: 0.4, y: 0.9, kind: 2, size: 0.95, turn: 0.1, paint: GOLD, day: "3 Dec" },
  { x: 0.29, y: 0.67, kind: 3, size: 0.86, turn: 0.2, paint: PINK, day: "6 Dec" }, { x: 0.55, y: 0.7, kind: 0, size: 0.95, turn: -0.25, paint: PINK, day: "8 Dec" },
  { x: 0.77, y: 0.77, kind: 1, size: 0.84, turn: 0.18, paint: GOLD, day: "10 Dec" }, { x: 0.73, y: 0.52, kind: 5, size: 0.86, turn: 0.1, paint: PINK, day: "13 Dec" },
  { x: 0.47, y: 0.47, kind: 4, size: 0.9, turn: 0.5, paint: GOLD, day: "15 Dec" }, { x: 0.16, y: 0.47, kind: 0, size: 0.9, turn: 0.22, paint: PINK, day: "17 Dec" },
  { x: 0.33, y: 0.27, kind: 2, size: 1, turn: -0.2, paint: PINK, day: "20 Dec" }, { x: 0.6, y: 0.27, kind: 3, size: 0.9, turn: -0.15, paint: GOLD, day: "22 Dec" }, { x: 0.8, y: 0.17, kind: 1, size: 0.98, turn: 0.12, paint: PINK, day: "23 Dec" },
];
export const SLOTS = 14, ALL = ROUTE.length + SLOTS;
const slot = (i: number): Spec => ({ x: 0, y: 0, kind: [0, 3, 5, 1, 4, 0, 3, 5, 1, 0, 4, 3, 1, 5][i], size: 1, turn: ((i * 37) % 11) / 11 - 0.5, paint: i % 3 ? PINK : GOLD, day: "" });
export const SPECS: Spec[] = [...ROUTE, ...Array.from({ length: SLOTS }, (_, i) => slot(i))];
/** Middle and half width on the wall. x counts on past the right edge of the screen: the bare part begins at `width`. */
export type Place = [x: number, y: number, r: number];

const luck = Array.from({ length: 240 }, dice(9));
const clamp = (v: number): number => { "worklet"; return Math.min(1, Math.max(0, v)); };
const ease = (v: number): number => { "worklet"; const t = clamp(v); return t * t * (3 - 2 * t); };
export const placeNow = (a: Place, b: Place, g: number): Place => { "worklet"; const e = ease(g); return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e]; };

export type Rig = {
  size: [number, number]; S: number; time: number; pan: number; floor: number;
  from: Place[]; to: Place[]; go: number;
  /** For each hold: is it on, and since when. A moment that is still to come means it waits its turn. */
  on: boolean[]; since: number[];
  key: boolean; keySince: number; book: number; tags: number; /** Where the back arrow ends, and where the free wall begins. */ clear: number; high: number;
  grow: number; gone: number; bright: number; note: string; noted: number;
};
type Stuff = { relief: Relief; frost: SkShader; hand: SkFont | null; big: SkFont | null };

const chalk = Skia.RuntimeEffect.Make(`
uniform float much; uniform float glow;
float hash(float2 p) { float3 a = fract(p.xyx*float3(.1031,.1030,.0973)); a += dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); }
half4 main(float2 p) { float g = hash(floor(p*1.6))*.6+hash(floor(p*.7))*.4; float a = much*(glow+(1.-glow)*smoothstep(.12,.62,g)); return half4(half3(.95,.97,.93)*a,a); }`)!;

export function drawRig(c: SkCanvas, paint: SkPaint, f: Rig, stuff: Stuff): void {
  "worklet";
  const [W, H] = f.size, { relief: rl, frost, hand, big } = stuff, S = f.S, K = FROST.width / W, shift = -f.pan * W, fill = (r: number, g: number, b: number, a: number): void => { "worklet"; paint.setColor(Float32Array.of(r, g, b, a)); };
  const box = (r: number): ReturnType<typeof Skia.XYWHRect> => { "worklet"; return Skia.XYWHRect(-r, -r, r * 2, r * 2); };
  const shaded = (sh: SkShader, r: number): void => { "worklet"; paint.setShader(sh); c.drawRect(box(r), paint); paint.setShader(null); sh.dispose(); };
  const place = f.from.map((a, i) => { "worklet"; const p = placeNow(a, f.to[i], f.go); return [p[0] + shift, p[1], p[2]]; });
  const seen = (x: number, r: number): boolean => { "worklet"; return x > -r && x < W + r; };
  paint.setAntiAlias(true); paint.setStyle(PaintStyle.Fill); fill(0, 0, 0, 1);

  // what stays when a hold is gone: paint that never saw the light, a threaded hole, chalk around it
  for (let i = 0; i < ALL; i++) {
    const [x, y, r] = place[i], s = SPECS[i];
    if (!seen(x, r * 1.4)) continue;
    c.save(); c.translate(x, y); c.rotate((s.turn * 180) / Math.PI, 0, 0);
    if (i < ROUTE.length) { shaded(cast.makeShaderWithChildren([s.kind, TILE, r * 1.22, 0.17, 0.4, 0.86, 0.92, 0.86], [rl.soft, rl.wear]), r * 1.22); shaded(cast.makeShaderWithChildren([s.kind, TILE, r, 0.62, 0, ...(i === 4 || i === 5 ? [0.24, 0.13, 0.06] : [0.02, 0.2, 0.15])], [rl.soft, rl.wear]), r); }
    c.restore();
    fill(0.01, 0.03, 0.03, 0.95); c.drawCircle(x, y, 4.6 * S, paint); fill(0.62, 0.68, 0.66, 0.5); paint.setStyle(PaintStyle.Stroke); paint.setStrokeWidth(1.1 * S); c.drawCircle(x, y, 4.9 * S, paint); paint.setStyle(PaintStyle.Fill); fill(0, 0, 0, 1);
  }
  // written on the wall in chalk
  const write = (words: string, x: number, y: number, font: SkFont, much: number, glow: number): void => { "worklet"; const sh = chalk.makeShader([much, glow]); paint.setShader(sh); c.save(); c.translate(x, y); c.rotate(-4, 0, 0); c.drawText(words, 0, 0, paint, font); c.restore(); paint.setShader(null); sh.dispose(); };
  if (hand && big && f.pan < 0.98) {
    const x = 20 * S + shift, y = f.clear + 30 * S;
    if (f.book > 0.01) { const l = 90 * S; const glow = Skia.Shader.MakeRadialGradient({ x: x + 52 * S, y: y }, l, [Float32Array.of(1, 0.95, 0.75, 0.4 * f.book), Float32Array.of(1, 0.95, 0.75, 0)], null, 0); paint.setShader(glow); c.drawCircle(x + 52 * S, y, l, paint); paint.setShader(null); glow.dispose(); }
    write("214 routes", x, y, big, 0.92, 0.25 + f.book * 0.6); if (f.floor - f.clear > 235 * S) { write("one hold", x + 2 * S, y + 21 * S, hand, 0.9 * f.tags, 0.2); write("per visit", x + 5 * S, y + 38 * S, hand, 0.9 * f.tags, 0.2); }
  }
  // the locker key on its hook
  if (hand && f.pan < 0.98) {
    const x = W * 0.43 + shift, y = f.high + 6 * S, t = f.time - f.keySince, away = f.key ? 1 - ease(t / 0.5) : ease(t / 0.55), swing = Math.sin(f.time * 1.7) * 2.2 + (t < 4 && f.key ? 16 * Math.exp(-t * 1.3) * Math.cos(t * 6) : 0);
    fill(0.75, 0.78, 0.8, 1); c.drawCircle(x, y, 3 * S, paint); fill(0.25, 0.28, 0.3, 1); c.drawCircle(x + 0.6, y + 0.8, 1.6 * S, paint);
    if (away < 0.99) {
      c.save(); c.translate(x, y - away * 60 * S); c.rotate(swing, 0, 0); const a = 1 - away;
      for (const under of [1, 0]) {
        const o = under ? 5 * S : 0; c.save(); c.translate(o, o * 1.4); const col = (r: number, g: number, b: number): void => { "worklet"; if (under) fill(0, 0.04, 0.04, 0.32 * a); else fill(r, g, b, a); };
        paint.setStyle(PaintStyle.Stroke); paint.setStrokeWidth(1.8 * S); col(0.82, 0.84, 0.86); c.drawCircle(0, 7 * S, 7 * S, paint); paint.setStyle(PaintStyle.Fill);
        c.save(); c.translate(0, 13 * S); c.rotate(24, 0, 0); col(0.72, 0.75, 0.78); c.drawCircle(0, 6 * S, 6.5 * S, paint); c.drawRect(Skia.XYWHRect(-2 * S, 10 * S, 4 * S, 17 * S), paint); c.drawRect(Skia.XYWHRect(1 * S, 19 * S, 5 * S, 2.6 * S), paint); c.drawRect(Skia.XYWHRect(1 * S, 23.5 * S, 4 * S, 2.6 * S), paint); if (!under) { fill(0.2, 0.26, 0.26, a); c.drawCircle(0, 4 * S, 2 * S, paint); } c.restore();
        c.save(); c.translate(0, 13 * S); c.rotate(-20, 0, 0); col(0.96, 0.45, 0.16); c.drawRRect(Skia.RRectXY(Skia.XYWHRect(-13 * S, 2 * S, 26 * S, 18 * S), 5 * S, 5 * S), paint); if (!under) { fill(1, 0.75, 0.5, 0.6 * a); c.drawRRect(Skia.RRectXY(Skia.XYWHRect(-12 * S, 3 * S, 24 * S, 2.4 * S), S, S), paint); fill(0.16, 0.05, 0.03, a); c.drawText("118", -9.5 * S, 16 * S, paint, hand); } c.restore();
        c.restore();
      }
      c.restore();
    }
  }
  // frost on the wall lies under the holds
  if (f.grow > 0.005) { const sh = rime.makeShaderWithChildren([K, f.grow, f.gone, S, f.floor, f.time], [frost]); paint.setShader(sh); c.drawRect(Skia.XYWHRect(0, 0, W, f.floor), paint); paint.setShader(null); sh.dispose(); }

  // icicles, longer the longer it lasts
  if (f.grow > 0.05) for (let i = 0; i < ROUTE.length; i++) {
    const [x, y, r] = place[i], s = SPECS[i];
    if (!f.on[i] || f.time < f.since[i] + 0.8 || !seen(x, r)) continue;
    const far = Math.hypot((W - x) / W, ((y * K) / FROST.height) * 1.05) / 1.42;
    const cold = clamp((f.grow - far * 0.9 - 0.03) / 0.62), hang = s.kind === 2 ? 0.26 : s.kind === 4 ? 0.62 : 0.42;
    for (let j = 0; j < 4; j++) {
      const q = luck[(i * 4 + j) % 200], long = cold * (12 + 38 * q) * S * (r / (44 * S)), ix = x + ((j - 1.5) * 0.24 + (q - 0.5) * 0.12) * r * (s.kind === 4 ? 0.6 : 1.25), drop = f.gone > 0.12 + q * 0.5 ? (f.gone - 0.12 - q * 0.5) * 1.7 : 0, iy = y + r * hang + 900 * S * drop * drop, half = (1.5 + 2.3 * q) * S * Math.min(1, cold * 2);
      if (long < 3 || iy > H) continue;
      const d = `M${ix - half} ${iy - 3}Q${ix - half * 0.5} ${iy + long * 0.5} ${ix} ${iy + long}Q${ix + half * 0.6} ${iy + long * 0.5} ${ix + half} ${iy - 3}Z`, path = Skia.Path.MakeFromSVGString(d)!;
      fill(0.7, 0.88, 0.95, 0.82); c.drawPath(path, paint); paint.setStyle(PaintStyle.Stroke); paint.setStrokeWidth(1.1 * S); fill(1, 1, 1, 0.9); c.drawLine(ix - half * 0.35, iy, ix - half * 0.1, iy + long * 0.72, paint); paint.setStyle(PaintStyle.Fill); path.dispose();
    }
  }
  // strips of tape with the day on them, over the ice so that they can be read
  if (hand) for (let i = 0; i < ROUTE.length; i++) {
    const [x, y, r] = place[i], s = SPECS[i];
    if (!seen(x, r) || f.tags < 0.02) continue;
    const wide = (s.day.length > 5 ? 47 : 41) * S, h = 18 * S, near = clamp(r / (34 * S * s.size)) * 0.3 + 0.7, low = s.kind === 2 ? 0.46 : s.kind === 4 ? 0.8 : 0.66;
    c.save(); c.translate(x + (luck[i] - 0.5) * 10 * S, y + r * low + 9 * S * near); c.scale(near, near); c.rotate((luck[i + 20] - 0.5) * 13, 0, 0);
    fill(0, 0.05, 0.04, 0.35 * f.tags); c.drawRect(Skia.XYWHRect(-wide / 2 + 1, -h / 2 + 2, wide, h), paint);
    fill(0.93, 0.9, 0.8, 0.96 * f.tags); c.drawRect(Skia.XYWHRect(-wide / 2, -h / 2, wide, h), paint); fill(1, 1, 0.97, 0.35 * f.tags); c.drawRect(Skia.XYWHRect(-wide / 2, -h / 2, wide, 2.2 * S), paint);
    fill(0.1, 0.12, 0.2, f.tags); c.drawText(s.day, -wide / 2 + 5 * S, 5 * S, paint, hand); c.restore();
  }
  // a note across the wall: what is agreed, and from when
  if (hand && big && f.noted > 0.01 && f.note) {
    const wide = (f.note.length * 9.6 + 22) * S, k = f.noted;
    c.save(); c.translate(W - wide / 2 - 44 * S, f.clear + 15 * S); c.rotate(3, 0, 0); c.scale(1 + (1 - k) * 0.5, 1 + (1 - k) * 0.5);
    fill(0, 0.05, 0.04, 0.4 * k); c.drawRect(Skia.XYWHRect(-wide / 2 + 1.5, -13 * S + 3, wide, 27 * S), paint); fill(1, 0.82, 0.24, k); c.drawRect(Skia.XYWHRect(-wide / 2, -13 * S, wide, 27 * S), paint); fill(0.1, 0.06, 0.1, k); c.drawText(f.note, -wide / 2 + 11 * S, 8 * S, paint, big); c.restore();
  }

  // the holds. The ones that fall come last, because they come towards you
  for (const falling of [false, true]) for (let i = 0; i < ALL; i++) {
    const [x0, y0, r0] = place[i], s = SPECS[i], age = f.time - f.since[i], on = f.on[i], loose = !on && age > 0;
    if (loose !== falling || (on && age < 0) || !seen(x0, r0 * 1.3)) continue;
    let x = x0, y = y0, r = r0, turn = s.turn, bolt = s.kind * 0.7, lift = 0, solid = 1;
    if (on && age < 1.6) { // comes from the hand, sits down with a jolt, and the bolt is turned home
      const a = clamp(age / 0.26), b = Math.max(0, age - 0.26); lift = (1 - a) * (1 - a); solid = clamp(age / 0.12); r *= 1 + lift * 0.55 - 0.07 * Math.exp(-b * 13) * (age > 0.26 ? 1 : 0); y += lift * 34 * S;
      turn += lift * 0.7 + (age > 0.26 ? 0.13 * Math.exp(-b * 7) * Math.sin(b * 34) : 0); bolt -= 7 * (1 - ease(b / 0.75));
    } else if (loose) { // the bolt gives, it tips, and then it is a stone
      const t = age - 0.24, v = luck[i + 60] - 0.5; if (t > 1.5) continue;
      if (t < 0) { bolt -= age * 9; turn += age * age * 3 * (v > 0 ? 1 : -1); y += age * 12 * S; }
      else { lift = clamp(t * 3.2); y += 3 * S + 1350 * S * t * t + 60 * S * t; x += v * 190 * S * t; turn += (v > 0 ? 1 : -1) * (0.17 + t * (3 + 5 * luck[i + 80])); r *= 1 + t * 0.42; bolt -= 2.2; }
      if (y > H + r) continue;
    }
    const wide = 0.3 + lift * 0.7, off = (0.1 + lift * 0.6) * r0; // the skylight is up on the left, so shadows go down to the right
    c.save(); c.translate(x + off * 0.62, y + off); c.rotate((turn * 180) / Math.PI, 0, 0); shaded(cast.makeShaderWithChildren([s.kind, TILE, r * 1.06, (0.66 - 0.36 * lift) * solid, wide, 0, 0.05, 0.05], [rl.soft, rl.wear]), r * 1.06); c.restore();
    fill(0, 0, 0, solid); c.save(); c.translate(x, y); c.rotate((turn * 180) / Math.PI, 0, 0);
    shaded(lit.makeShaderWithChildren([s.kind, TILE, r, turn, bolt, ...s.paint, f.bright, x, y, K, f.grow > 0.02 ? 1 : 0, f.grow, 0, i, ease((f.gone - 0.25) / 0.5)], [rl.form, rl.wear, frost]), r); c.restore(); fill(0, 0, 0, 1);
  }
  // plates of ice on their way down
  if (f.gone > 0.02 && f.gone < 0.999) for (let i = 0; i < 26; i++) {
    const t = (f.gone - 0.2 - luck[i + 100] * 0.55) * 1.7; if (t < 0) continue;
    const x = luck[i + 130] * W + (luck[i + 160] - 0.5) * 70 * S * t, y = luck[i + 190] * f.floor * 0.95 + 1100 * S * t * t, r = (12 + 20 * luck[(i * 3) % 200]) * S; if (y > H + r) continue;
    let d = ""; for (let j = 0; j < 5; j++) { const a = (j / 5) * 6.283 + luck[(i + j * 7) % 200], q = r * (0.55 + 0.6 * luck[(i * 5 + j) % 200]); d += `${j ? "L" : "M"}${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}`; }
    const path = Skia.Path.MakeFromSVGString(`${d}Z`)!; c.save(); c.translate(x, y); c.rotate(t * 260 * (luck[i + 160] - 0.5) + i * 40, 0, 0); c.scale(1, 0.55 + 0.45 * Math.cos(t * 9 + i)); fill(0.8, 0.94, 0.98, 0.6); c.drawPath(path, paint); paint.setStyle(PaintStyle.Stroke); paint.setStrokeWidth(1.3 * S); fill(1, 1, 1, 0.85); c.drawPath(path, paint); paint.setStyle(PaintStyle.Fill); c.restore(); path.dispose();
  }
}
