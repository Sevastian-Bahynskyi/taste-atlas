// The birds, alive. Everything here is worked out from the time and a few numbers, so a frame can be drawn at any moment and is
// always the same. It runs on the UI thread and draws with plain canvas calls: five birds are some fifty small pictures.
import { PaintStyle, Skia, StrokeCap, StrokeJoin, type SkCanvas, type SkPaint, type SkShader } from "@shopify/react-native-skia";
import type { PartName, Plate } from "./birds";

/** Puts the hour on a painted feather: the sky from above, the grass from below, the sun from behind, and a lamp for what you should see. */
export const LIT = `
uniform shader art;
uniform shader form;
uniform float2 at; uniform float2 box; uniform float2 res;
uniform float2 up; uniform float3 sun; uniform float3 warm; uniform float3 cool; uniform float3 fill;
uniform float known; uniform float thin; uniform float solid; uniform float3 spot; uniform float3 rim;
half4 main(float2 p) {
  float2 q = at+p-box; float4 a = float4(art.eval(q*res.x));
  if (a.a < .004) return half4(0.);
  float3 c = a.rgb/a.a; float e = 3.6;
  float2 g = float2(form.eval((q+float2(e,0.))*res.y).a-form.eval((q-float2(e,0.))*res.y).a,form.eval((q+float2(0.,e))*res.y).a-form.eval((q-float2(0.,e))*res.y).a);
  float3 n = normalize(float3(-g*4.2,1.));
  float high = dot(n.xy,up)*.5+.5, back = max(0.,dot(normalize(n.xy+.0001),sun.xy))*smoothstep(.10,.72,1.-n.z)*rim.x*(1.-smoothstep(rim.y,rim.z,p.y)); // where one part lies on another there is no edge
  float lum = dot(c,float3(.3,.59,.11));
  float3 dim = float3(.030,.042,.075)+c*float3(.10,.11,.15);          // somebody is there, but you do not know who
  float key = max(0.,dot(n,normalize(float3(up*.7-float2(up.y,-up.x)*.45,.85))));
  float3 day = c*(cool*(.30+.55*high)+fill*(.16+.95*key)+float3(.10,.11,.05)*(1.-high));
  float3 k = mix(dim*(.6+cool*1.1*high),day,known);
  k += warm*back*(sun.z*(.45+.75*smoothstep(.0,.5,lum)+.35*(1.-known)));
  k += warm*c*thin*.95*sun.z;                                         // light comes through an open wing
  float lamp = exp(-dot(p-spot.xy,p-spot.xy)*.00072)*spot.z; k = k*(1.-.55*spot.z*(1.-lamp/max(spot.z,.001)))+c*float3(1.30,1.16,.88)*lamp*(.30+.95*key);
  // one that is still to be found is no more than a shape in the morning mist
  float3 ghost = cool*.66; k = mix(ghost,k,smoothstep(.45,1.,solid)); float al = a.a*min(1.,solid*2.6);
  return half4(half3(clamp(k,0.,1.))*al,al);
}`;
export const lit = Skia.RuntimeEffect.Make(LIT)!;

export type Look = { warm: number[]; cool: number[]; fill: number[]; sun: { x: number; y: number }; shine: number };
export type Pose = {
  x: number; y: number; k: number; flip: number; known: number; solid: number; lamp: number;
  /** Degrees the body leans, breath, 0 looks ahead / 0.5 at you / 1 back over its shoulder, degrees the head tips, how far the beak is open. */
  lean: number; breath: number; turn: number; nod: number; gape: number;
  /** 0 folded, 1 out; where in the beat; tail 0 shut, 1 fanned; feet 0 hanging, 1 round the wire; how high above it. */
  wings: number; beat: number; fan: number; grip: number; lift: number;
};
export type Shaders = { art: SkShader; form: SkShader };

const clamp01 = (v: number): number => { "worklet"; return Math.min(1, Math.max(0, v)); };
function part(c: SkCanvas, paint: SkPaint, plate: Plate, sh: Shaders, name: PartName, turned: number, flipped: number, look: Look, dir: number[], o: { known: number; thin: number; solid: number; lamp: number[] }): void {
  "worklet";
  const { at, box } = plate.parts[name], a = -turned, cs = Math.cos(a), sn = Math.sin(a);
  // the light in the part's own directions: undo the mirror, then the turn
  const turnIn = (x: number, y: number): number[] => { const mx = x * flipped; return [mx * cs - y * sn, mx * sn + y * cs]; };
  const s = turnIn(dir[0], dir[1]), u = turnIn(0, -1);
  const shader = lit.makeShaderWithChildren([at[0], at[1], box[0], box[1], plate.fine, plate.coarse, u[0], u[1], s[0], s[1], look.shine, ...look.warm, ...look.cool, ...look.fill, o.known, o.thin, o.solid, o.lamp[0], o.lamp[1], o.lamp[2], name === "wing" ? 0.12 : 1, name === "head" || name === "front" ? plate.r * 0.35 : 900, name === "head" || name === "front" ? plate.r * 0.95 : 1000], [sh.art, sh.form]);
  paint.setShader(shader); c.drawRect(Skia.XYWHRect(box[0], box[1], box[2], box[3]), paint); paint.setShader(null); shader.dispose();
}

/** `lamp` is which feature is lit, 1 to 5, and how much of it: 2.8 is the second one at 0.8. */
function spotFor(lamp: number, on: 0 | 1 | 2): number[] {
  "worklet";
  const which = Math.floor(lamp + 0.001), much = Math.min(1, (lamp - which) * 1.02);
  if (which < 1) return [0, 0, 0];
  const S = [[[10, -84, 1], [-90, -30, 0.4], [6, 6, 0.8]], [[48, -104, 1], [0, 0, 0], [10, 30, 1]], [[44, -78, 1], [0, 0, 0], [0, 60, 0.4]], [[-50, -66, 0.75], [-62, -110, 1], [-60, 40, 0.3]], [[36, -78, 1], [0, 0, 0], [14, 40, 0.7]]][which - 1][on];
  return [S[0], S[1], Math.max(0.001, S[2]) * much];
}

/** One bird, its feet at x y. Lengths inside are the plate's units. */
export function drawBird(c: SkCanvas, paint: SkPaint, plate: Plate, sh: Shaders, p: Pose, look: Look, wire: (x: number) => number): void {
  "worklet";
  if (p.solid < 0.01) return;
  const flip = p.flip < 0 ? -1 : 1, rad = Math.PI / 180, width = Math.max(0.08, Math.abs(p.flip));
  const sx = look.sun.x - p.x, sy = look.sun.y - (p.y - 80 * p.k), len = Math.hypot(sx, sy) || 1, dir = [sx / len, sy / len];
  const o = { known: p.known, thin: 0, solid: p.solid, lamp: [0, 0, 0] }, hipY = -40;
  const put = (name: PartName, turned: number, extra?: { thin?: number; lamp?: number[]; dark?: number }): void => {
    "worklet";
    part(c, paint, plate, sh, name, turned, flip, extra?.dark ? { ...look, fill: look.fill.map((v) => v * 0.45) } : look, dir, { ...o, thin: extra?.thin ?? 0, lamp: extra?.lamp ?? [0, 0, 0] });
  };
  const lean = p.lean * rad, dive = 1 - p.grip;
  c.save(); c.translate(p.x, p.y - p.lift); c.scale(p.k * flip * width, p.k);

  // legs first: the feet hold the wire where it is, the body moves above them
  const leg = (dx: number, far: boolean): void => {
    "worklet";
    const wy = (wire(p.x + dx * p.k * flip) - p.y) / p.k, hx = plate.hip[0] + dx * 0.72, hy = hipY + 6, tone = (p.known * 0.85 + 0.1) * (far ? 0.62 : 1), light = 0.35 + 0.65 * Math.min(1, look.fill[0] + 0.25);
    const real = clamp01((p.solid - 0.45) / 0.55), seen = Math.min(1, p.solid * 2.6);
    const rgbOf = (k: number): Float32Array => { "worklet"; const m = (i: number): number => { "worklet"; return (plate.leg[i] * tone * light * k + 0.02 + i * 0.01) * real + look.cool[i] * 0.72 * (1 - real); }; return Float32Array.of(m(0), m(1), m(2), seen); };
    // hanging, the foot swings forward and opens; standing, it is on the wire
    const fx = dx * p.grip + (hx + 34) * dive, fy = (wy - 1.5) * p.grip + (hy + plate.shin * 0.82) * dive, ax = hx - 9 * p.grip + 4 * dive, ay = hy + 4;
    paint.setStyle(PaintStyle.Stroke); paint.setStrokeCap(StrokeCap.Round); paint.setStrokeJoin(StrokeJoin.Round);
    paint.setColor(rgbOf(0.62)); paint.setStrokeWidth(4.700); c.drawLine(ax, ay, fx, fy, paint);
    paint.setColor(rgbOf(1.05)); paint.setStrokeWidth(2.8); c.drawLine(ax - 0.4, ay, fx - 0.4, fy, paint);
    if (!far || dive > 0.05) {
      for (let i = -1; i < 2; i++) {
        // a toe lies over the wire and comes down in front of it; in the air it reaches out
        const tx = fx + i * 6.2 + (i === 1 ? 3 : 0) * p.grip + dive * (9 + i), ty = fy + 9.5 * p.grip - dive * (3 - i * 5), mx = fx + i * 5.200 + dive * 5, my = fy - 2.4 * p.grip - dive * 3;
        const path = Skia.Path.MakeFromSVGString(`M${fx} ${fy}Q${mx} ${my} ${(tx + mx) / 2 + i * p.grip} ${(ty + my) / 2}T${tx} ${ty}`)!;
        paint.setColor(rgbOf(0.55)); paint.setStrokeWidth(4.300); c.drawPath(path, paint);
        paint.setColor(rgbOf(1.1)); paint.setStrokeWidth(2.700); c.drawPath(path, paint);
        if (real > 0.5) paint.setColor(Float32Array.of(0.05, 0.045, 0.05, 1)); paint.setStrokeWidth(1.7); c.drawLine(tx, ty - 0.4, tx + 0.8 - i * 0.7 + dive * 3, ty + 3 - dive * 2, paint);
        path.dispose();
      }
    }
    paint.setStyle(PaintStyle.Fill); paint.setColor(Float32Array.of(0, 0, 0, 1));
  };
  leg(11, true);

  c.translate(0, hipY); c.rotate(p.lean, 0, 0); c.translate(0, -hipY);
  const puff = 1 + p.breath * 0.016;
  // the far wing, seen from below
  const stretch = Math.sin(p.beat * Math.PI * 2), out = p.wings, [wx, wy] = plate.shoulder;
  const wing = (near: boolean): void => {
    "worklet";
    // Up on one half of the beat, down and forward on the other. Seen from the side a wing foreshortens as it passes the level.
    const a = -96 + stretch * 58 + (near ? 0 : 14) + 26 * p.fan, tall = 0.52 + 0.48 * Math.abs(Math.sin((a + 8) * rad));
    c.save(); c.translate(wx - 6, wy + 6); c.rotate(a, 0, 0); c.scale(out * (0.8 + 0.2 * tall) * 1.08, -out * tall * (near ? 1.06 : 0.92));
    part(c, paint, plate, sh, "open", (a + p.lean) * rad, flip, near ? look : { ...look, fill: look.fill.map((v) => v * 0.55) }, dir, { ...o, thin: (near ? 0.55 : 0.85) * p.known, lamp: [0, 0, 0] });
    c.restore();
  };
  if (out > 0.02) wing(false);
  const [rx, ry] = plate.root, wag = p.breath * 0.7 - p.gape * 3 + p.fan * 26;
  c.save(); c.translate(rx, ry); c.rotate(wag, 0, 0); c.translate(-rx, -ry); put(p.fan > 0.4 ? "fan" : "tail", lean + wag * rad, { thin: p.fan * 0.5 * p.known, lamp: spotFor(p.lamp, 1) }); c.restore();
  c.save(); c.translate(0, hipY); c.scale(puff, 2 - 1 / puff); c.translate(0, -hipY);
  put("body", lean, { lamp: spotFor(p.lamp, 0) });
  c.restore();
  if (out < 0.5) { c.save(); c.translate(0, -p.breath * 0.7); put("wing", lean, { lamp: spotFor(p.lamp, 0) }); c.restore(); }
  leg(-9, false);

  // the head turns in jerks, as birds do: side, face, other side
  const [hx, hy] = plate.head, r = plate.r, t = p.turn, side = t < 0.32 || t > 0.68, way = t > 0.68 ? -1 : 1, squeeze = side ? 1 - 0.45 * Math.min(1, (t < 0.5 ? t : 1 - t) / 0.32) : 0.86 + 0.14 * (1 - Math.abs(t - 0.5) / 0.18);
  c.save(); c.translate(hx + (side && way < 0 ? -r * 0.18 : 0), hy + r * 0.7 - p.breath * 1.1); c.rotate(p.nod, 0, 0); c.scale(squeeze * way, 1); c.translate(0, -r * 0.7);
  const headLamp = spotFor(p.lamp, 2);
  if (side) {
    const [gx, gy] = plate.gape, wide = p.gape * 24, turned = lean + p.nod * rad;
    const beak = (name: "top" | "low", a: number): void => { "worklet"; c.save(); c.translate(gx, gy); c.rotate(a, 0, 0); part(c, paint, plate, sh, name, (turned + a * rad) * 1, flip * way, look, dir, { ...o, lamp: [0, 0, 0] }); c.restore(); };
    if (p.gape > 0.04) { // inside the beak
      const l = plate.beak[0] * 0.62, up = -wide * 0.32 * rad, down = wide * 0.68 * rad, path = Skia.Path.MakeFromSVGString(`M${gx - 3} ${gy}L${gx + Math.cos(up) * l} ${gy + Math.sin(up) * l}L${gx + Math.cos(down) * l * 0.9} ${gy + Math.sin(down) * l * 0.9}Z`)!;
      const m = 0.3 + 0.7 * p.known * Math.min(1, look.fill[0] + 0.3); paint.setColor(Float32Array.of(plate.mouth[0] * m, plate.mouth[1] * m, plate.mouth[2] * m, p.solid)); c.drawPath(path, paint); path.dispose(); paint.setColor(Float32Array.of(0, 0, 0, 1));
    }
    beak("low", wide * 0.68); beak("top", -wide * 0.32);
    part(c, paint, plate, sh, "head", turned, flip * way, look, dir, { ...o, lamp: headLamp });
  } else part(c, paint, plate, sh, "front", lean + p.nod * rad, flip * way, look, dir, { ...o, lamp: headLamp });
  // the last thing a dark bird keeps is the spark in its eye
  const ex = side ? plate.eye[0] : r * 0.59, spark = (1 - p.known) * 0.75 * clamp01(p.solid * 3 - 2);
  if (spark > 0.02) { paint.setColor(Float32Array.of(1, 0.86, 0.66, spark)); c.drawCircle(ex + 1.6, plate.eye[1] - 1.8, 1.5, paint); if (!side) c.drawCircle(-ex + 1.6, plate.eye[1] - 1.8, 1.5, paint); paint.setColor(Float32Array.of(0, 0, 0, 1)); }
  c.restore();
  if (out > 0.02) wing(true);
  c.restore();
}
const rnd = (n: number): number => { "worklet"; const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const quick = (t: number): number => { "worklet"; const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };
/** What a bird does when nothing happens: looks about in small jerks, breathes, shifts its weight. */
export function idle(i: number, time: number, watch: number): { turn: number; nod: number; breath: number } {
  "worklet";
  const pace = 1.55 + rnd(i + 3) * 0.9, u = time / pace + rnd(i) * 7, n = Math.floor(u), f = quick((u - n) * pace / 0.11);
  const turnAt = (m: number): number => { "worklet"; const v = rnd(m * 1.7 + i * 31); return v < 0.62 ? 0 : v < 0.8 ? 0.5 : 1; }, nodAt = (m: number): number => { "worklet"; return (rnd(m * 2.3 + i * 17) - 0.45) * 22; };
  const turn = turnAt(n - 1) + (turnAt(n) - turnAt(n - 1)) * f, nod = nodAt(n - 1) + (nodAt(n) - nodAt(n - 1)) * f;
  return { turn: turn + (0.5 - turn) * watch, nod: nod * (1 - watch) + watch * (rnd(i + 9) - 0.5) * 26, breath: Math.sin(time * (2.1 + rnd(i + 5) * 0.8) + i) };
}
