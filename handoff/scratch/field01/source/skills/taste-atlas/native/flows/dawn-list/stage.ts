// Who sits where on each screen, and the frame that follows from it: wires, dew, birds in flight, and the known song drawn over
// the one you heard. A place is a row of numbers, so that one screen can turn into the next by mixing them.
import { PaintStyle, Skia, StrokeCap, StrokeJoin, type SkCanvas, type SkPaint } from "@shopify/react-native-skia";
import type { BirdId, Plate } from "./birds";
import { drawBird, idle, type Look, type Pose, type Shaders } from "./flock";
import { sunAt } from "./garden";
import { loud, type Note } from "./songs";

export const ORDER: BirdId[] = ["blackbird", "robin", "tit", "wren", "thrush"];
/** x, size, which way it looks (1 right), how much you see of it, how solid, which feature is lit, its wire left and right, how thick that is. */
export type Place = [x: number, k: number, flip: number, known: number, solid: number, lamp: number, left: number, right: number, thick: number];
export type Song = { x: number; y: number; dir: number; speed: number; low: number; step: number; now: number; life: number; solid: number };
export const TOUCH = 1.25; // seconds into a landing when the feet meet the wire

/** The light of an hour, for the birds. The garden's shader keeps the same colours. */
export function lookAt(hour: number, width: number, horizon: number, scale: number): Look {
  "worklet";
  const three = (a: number[], b: number[], c: number[]): number[] => { "worklet"; const t = hour < 0.5 ? hour * 2 : hour * 2 - 1, p = hour < 0.5 ? a : b, q = hour < 0.5 ? b : c; return p.map((v, i) => v + (q[i] - v) * t); };
  return { warm: three([1, 0.46, 0.2], [1, 0.64, 0.32], [1, 0.9, 0.66]), cool: three([0.17, 0.22, 0.4], [0.46, 0.5, 0.66], [0.66, 0.78, 0.88]), fill: three([0.2, 0.2, 0.28], [0.66, 0.6, 0.56], [0.86, 0.83, 0.76]), sun: sunAt(hour, width, horizon, scale), shine: 1.2 - 0.5 * hour };
}

export type Frame = {
  size: [number, number]; S: number; hour: number; time: number; horizon: number;
  from: Place[]; to: Place[]; go: number; fly: number; watch: number; plates: (Plate | null)[]; lights: (Shaders | null)[]; order: number[];
  /** Who is landing, and for how many seconds already. */
  lander: number; land: number;
  singer: number; notes: Note[]; voice: number; known: Note[]; hits: number[]; line: number; song: Song | null;
};
const clamp = (v: number): number => { "worklet"; return Math.min(1, Math.max(0, v)); };
const ease = (v: number): number => { "worklet"; const t = clamp(v); return t * t * (3 - 2 * t); };
export const share = (go: number, i: number, fly: number): number => { "worklet"; return ease(fly ? go * 1.32 - i * 0.08 : go); };
export function placeNow(from: Place, to: Place, g: number): Place { "worklet"; return from.map((v, i) => v + (to[i] - v) * g) as Place; }
/** How far the wire hangs down at x: its own weight, somebody landing on it, somebody singing on it. */
function sagAt(x: number, W: number, f: Frame, at: number, shake: number): number {
  "worklet";
  const u = clamp(x / W), v = clamp(at / W), own = 26 * f.S * u * (1 - u), t = f.land - TOUCH;
  const dip = f.lander >= 0 && t > 0 ? 15 * f.S * (Math.exp(-t * 2.4) * Math.cos(t * 10.5 - 1.1) * Math.min(1, t * 14) + 0.16) : 0;
  return own + dip * (u < v ? u / Math.max(v, 0.01) : (1 - u) / Math.max(1 - v, 0.01)) + shake * Math.sin(f.time * 74 + x * 0.09) * Math.sin(u * Math.PI);
}
export const beakOf = (p: Place, plate: Plate, y: number): { x: number; y: number } => { "worklet"; const s = p[2] < 0 ? -1 : 1; return { x: p[0] + s * p[1] * (plate.head[0] + plate.gape[0] + plate.beak[0] * 0.8), y: y + p[1] * (plate.head[1] + plate.gape[1] + 1) }; };
/** Where a moment of the song hangs in the air, and at what height. */
const airX = (s: Song, t: number): number => { "worklet"; return s.x + s.dir * (s.now - t) * s.speed; };
const airY = (s: Song, pitch: number): number => { "worklet"; return s.low - pitch * s.step; };

export function drawStage(c: SkCanvas, paint: SkPaint, f: Frame): void {
  "worklet";
  const [W] = f.size, look = lookAt(f.hour, W, f.horizon, f.S), places = f.from.map((a, i) => placeNow(a, f.to[i], share(f.go, i, f.fly)));
  const volume = f.singer >= 0 ? loud(f.notes, f.voice) : 0, landX = f.lander >= 0 ? places[f.lander][0] : W / 2;
  const wireOf = (p: Place, shake: number) => (x: number): number => { "worklet"; return p[6] + ((p[7] - p[6]) * x) / W + sagAt(x, W, f, landX, shake); };

  // the wires, each one once
  const drawn: number[] = [], w = look.warm, dark = 0.02 + f.hour * 0.04;
  paint.setAntiAlias(true); paint.setStyle(PaintStyle.Stroke); paint.setStrokeCap(StrokeCap.Round); paint.setStrokeJoin(StrokeJoin.Round);
  for (let i = 0; i < 5; i++) {
    const p = places[i], key = Math.round(p[6]) * 10000 + Math.round(p[7]);
    if (drawn.includes(key) || p[8] < 0.05) continue;
    drawn.push(key);
    const sings = f.singer === i || (f.singer >= 0 && Math.abs(places[f.singer][6] - p[6]) < 1), wire = wireOf(p, sings ? volume * 0.55 : 0);
    let d = "";
    for (let j = 0; j <= 30; j++) { const x = -12 + ((W + 24) * j) / 30; d += `${j ? "L" : "M"}${x.toFixed(1)} ${wire(x).toFixed(2)}`; }
    const path = Skia.Path.MakeFromSVGString(d)!, thick = p[8] * f.S;
    paint.setColor(Float32Array.of(dark, dark + 0.01, dark + 0.03, 1)); paint.setStrokeWidth(thick); c.drawPath(path, paint);
    c.save(); c.translate(0, -thick * 0.26); paint.setColor(Float32Array.of(w[0], w[1], w[2], 0.35 + 0.25 * f.hour)); paint.setStrokeWidth(Math.max(0.6, thick * 0.2)); c.drawPath(path, paint); c.restore();
    path.dispose();
    // dew hangs from it until somebody lands
    paint.setStyle(PaintStyle.Fill);
    const t = f.lander >= 0 ? f.land - TOUCH : -1;
    for (let j = 0; j < 20; j++) {
      const r = Math.abs(Math.sin(j * 91.7 + i * 13.1)), x = ((j + 0.2 + r * 0.6) / 20) * W, big = (1.1 + 1.5 * Math.abs(Math.sin(j * 37.3 + i))) * f.S, late = Math.abs(x - landX) / 900 + r * 0.1;
      const fall = t > late && Math.abs(p[6] - places[f.lander][6]) < 1 ? 460 * (t - late) * (t - late) : 0;
      if (fall > f.size[1]) continue;
      const y = wire(x) + thick * 0.5 + big * 0.7 + fall, near = Math.exp(-Math.hypot(x - look.sun.x, y - look.sun.y) / (170 * f.S)), glint = 0.35 + 0.65 * near + 0.25 * Math.sin(f.time * (1 + r) + j * 2.3);
      paint.setColor(Float32Array.of(0.1 + 0.4 * w[0], 0.12 + 0.4 * w[1], 0.2 + 0.4 * w[2], 0.62)); c.drawCircle(x, y, big, paint);
      paint.setColor(Float32Array.of(1, 0.6 + 0.4 * w[1], 0.4 + 0.6 * w[2], clamp(glint))); c.drawCircle(x + big * 0.12, y + big * 0.32, big * 0.5, paint);
    }
    paint.setStyle(PaintStyle.Stroke);
  }
  paint.setStyle(PaintStyle.Fill); paint.setColor(Float32Array.of(0, 0, 0, 1));

  // small ones first, so that the bird you look at is in front
  const row = [0, 1, 2, 3, 4].sort((a, b) => places[a][1] - places[b][1]);
  for (const i of row) {
    const plate = f.plates[i], sh = f.lights[i], p = places[i];
    if (!plate || !sh || p[0] < -160 || p[0] > W + 160) continue;
    const sings = f.singer === i, wire = wireOf(p, sings ? volume * 0.55 : 0), still = idle(i, f.time, f.watch), v = sings ? volume : 0, busy = sings && f.voice > -0.4;
    const pose: Pose = { x: p[0], y: wire(p[0]), k: p[1], flip: p[2], known: p[3], solid: p[4], lamp: p[5], lean: busy ? -5 - v * 2 : 0, breath: still.breath * (1 - v) + v * 1.6, turn: busy ? 0 : still.turn, nod: busy ? -13 - v * 5 : still.nod, gape: v, wings: 0, beat: 0, fan: 0, grip: 1, lift: 0 };
    const g = share(f.go, i, f.fly), far = Math.hypot(f.to[i][0] - f.from[i][0], f.to[i][6] - f.from[i][6]);
    if (f.fly && g > 0.001 && g < 0.999 && far > 26) { // it changes its perch
      const up = Math.sin(g * Math.PI), out = clamp(g * 9) * clamp((1 - g) * 7), going = f.to[i][0] - f.from[i][0];
      pose.lift = up * Math.min(80, 24 + far * 0.2) * f.S; pose.wings = out; pose.beat = f.time * 7 + i * 0.3; pose.lean = -12 - 24 * ease((g - 0.6) / 0.3) * out; pose.fan = ease((g - 0.62) / 0.2) * out; pose.grip = 1 - out; pose.turn = 0; pose.nod = 8; if (Math.abs(going) > 40 && g < 0.8) pose.flip = Math.sign(going);
    }
    if (i === f.lander && f.land < TOUCH + 1.2) { // it arrives: a long glide in, a brake with everything spread, feet first
      const t = f.land, k = clamp(t / TOUCH), slow = 1 - (1 - k) ** 2.1, brake = ease((k - 0.6) / 0.26), after = t - TOUCH;
      if (after < 0) {
        const X = -150 * f.S, Y = pose.y - 236 * f.S;
        pose.x = X + (p[0] - X) * slow; pose.y = Y + (pose.y - Y) * (0.32 * k + 0.68 * k * k) - Math.sin(k * Math.PI) * 18 * f.S; pose.k *= 0.86 + 0.14 * slow; // it comes up from below at the end, as birds do
        pose.wings = 1; pose.beat = k < 0.42 ? 0.62 + 0.16 * Math.sin(t * 5) : t * 8.5; pose.lean = 24 * (1 - ease(k / 0.5)) - 40 * brake; pose.fan = brake; pose.grip = 0; pose.nod = 26 * brake - 14 * (1 - brake); pose.turn = 0; pose.flip = Math.abs(p[2]);
      } else {
        const shut = ease((after - 0.12) / 0.34);
        pose.wings = 1 - shut; pose.beat = 0.25 + 0.1 * Math.sin(after * 30); pose.fan = 1 - ease(after / 0.6); pose.grip = clamp(after / 0.12); pose.lean = -40 * Math.exp(-after * 7) + 13 * Math.exp(-after * 3) * Math.sin(after * 11); pose.nod = 10 * Math.exp(-after * 4); pose.breath = -2.4 * Math.exp(-after * 5); pose.turn = 0;
      }
    }
    // a bird you know is easier to see in the dark
    const lift = 0.42 * p[3] * (1 - Math.min(1, f.hour * 2)), seen = lift > 0.01 ? { ...look, fill: look.fill.map((v2) => v2 + lift) } : look;
    drawBird(c, paint, plate, sh, pose, seen, (x) => { "worklet"; return wire(x); });
  }

  // how this bird is known to sing: a clean line on the mist, gold where the two agree
  const s = f.song;
  if (s && f.line > 0.01) {
    const reach = f.line * 10.2;
    paint.setStyle(PaintStyle.Stroke); paint.setStrokeCap(StrokeCap.Round);
    f.known.forEach(([a, b, lo, hi], i) => {
      if (a > reach) return;
      const end = Math.min(b, reach), k = (end - a) / (b - a), x1 = airX(s, a), x2 = airX(s, end), y1 = airY(s, lo), y2 = airY(s, lo + (hi - lo) * k), m = (x1 + x2) / 2, hit = f.hits[i] ?? 0;
      const path = Skia.Path.MakeFromSVGString(`M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`)!;
      paint.setColor(Float32Array.of(0.05, 0.08, 0.16, hit > 0 ? 0.72 : 0.45)); paint.setStrokeWidth((hit > 0 ? 6.5 : 5) * f.S); c.drawPath(path, paint);
      paint.setColor(hit > 0 ? Float32Array.of(1, 0.8, 0.25, 1) : Float32Array.of(1, 0.98, 0.95, 0.92)); paint.setStrokeWidth((hit > 0 ? 3.2 : 2) * f.S); c.drawPath(path, paint);
      path.dispose();
    });
    paint.setStyle(PaintStyle.Fill);
  }
}

/** Song you can see. On a cold morning a bird's breath hangs in front of its beak, and with the sun behind it the notes show. */
export const BREATH = `
uniform float dot1; uniform float4 notes[14]; uniform float many;
uniform float2 beak; uniform float dir; uniform float speed; uniform float low; uniform float pitch;
uniform float now; uniform float life; uniform float solid; uniform float S; uniform float time; uniform float2 sun; uniform float hour;
float hash(float2 p) { float3 a = fract(p.xyx*float3(.1031,.1030,.0973)); a += dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); }
float noise(float2 p) { float2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+float2(1.,0.)),f.x),mix(hash(i+float2(0.,1.)),hash(i+float2(1.,1.)),f.x),f.y); }
float fbm(float2 p) { return .5*noise(p)+.28*noise(p*2.03+7.1)+.15*noise(p*4.1+3.7)+.07*noise(p*8.3+1.9); }
half4 main(float2 p0) {
  float2 p = p0*dot1; float u = (p.x-beak.x)*dir;
  if (solid < .01 || u < -6.*S || u > (now+.6)*speed+30.*S || u/speed > life+1.) return half4(0.);
  float age0 = max(0.,u/speed);
  // the longer it hangs there, the more the air has pulled at it
  float2 w = float2(noise(p/S*.045+float2(time*.22,3.)),noise(p/S*.045+float2(9.,-time*.20)))-.5; float2 w2 = float2(noise(p/S*.13-time*.3),noise(p/S*.13+17.+time*.3))-.5;
  float2 q = p+(w*(5.+age0*2.0)+w2*(2.5+age0*.8))*S;
  float at = now-(q.x-beak.x)*dir/speed, age = max(0.,now-at), core = 0., halo = 0.;
  for (int i = 0; i < 14; i++) {
    if (float(i) >= many) break;
    float4 n = notes[i]; float a = n.x, b = min(n.y,now); if (b <= a || at < a-.5 || at > b+.5) continue;
    float s = clamp((at-a)/(n.y-a),0.,1.), e = s*s*(3.-2.*s), f = mix(n.z,n.w,e), slope = (n.w-n.z)*6.*s*(1.-s)/(n.y-a)*pitch/speed;
    float lift = smoothstep(0.,.75,age), y = mix(beak.y,low-f*pitch,lift);
    float ya = mix(beak.y,low-n.z*pitch,lift), yb = mix(beak.y,low-n.w*pitch,lift), y0 = min(ya,yb), y1 = max(ya,yb);
    float along2 = max(0.,max(a-at,at-b))*speed/S, d = abs(q.y-y)/S/sqrt(1.+slope*slope);
    float loudness = .55+.45*sin(3.1416*s), wide = (6.2+min(age,8.)*.75)*(.62+.6*loudness)*mix(.55,1.,lift);
    float over = max(0.,max(y0-q.y,q.y-y1))/S, r2 = d*d+along2*along2+over*over; core = max(core,exp(-r2/(wide*wide))*loudness); halo += exp(-r2/(wide*wide*10.))*loudness*.40;
  }
  float smoke = fbm(p/S*.052+float2(time*.16*-dir,-time*.12)+w*1.4), fade = (1.-smoothstep(life*.55,life,age0))*solid;
  float dense = clamp(core*(.62+.75*smoothstep(.28,.72,smoke))+halo*(.25+1.1*smoothstep(.40,.75,smoke)),0.,1.)*fade;
  float near = exp(-length(p-sun)/S*.0050);
  float3 c = mix(float3(1.,.80,.62),float3(1.,.97,.90),clamp(core*.9+hour*.4,0.,1.))+float3(.5,.28,.08)*near*.5;
  c = mix(c,float3(1.,.99,.95),core*core*.55);
  c = mix(c,float3(1.,.66,.16),smoothstep(.8,1.,hour)*.9);                 // in full daylight only the sun in it still shows
  float al = clamp(dense*.96,0.,1.);
  return half4(half3(min(c,1.)*al),al);
}`;
export const breath = Skia.RuntimeEffect.Make(BREATH)!;
