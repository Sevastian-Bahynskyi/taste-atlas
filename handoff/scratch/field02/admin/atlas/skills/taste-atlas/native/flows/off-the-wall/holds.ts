// Climbing holds. Six shapes are worked out once as small relief pictures (which way the surface looks, how deep it lies), and lit
// again on every frame. So the light stays where the skylight is while a hold turns, falls and comes back.
import { AlphaType, ColorType, FilterMode, MipmapMode, Skia, TileMode, type SkImage, type SkShader } from "@shopify/react-native-skia";

/** The same throw every time. */
export const dice = (seed: number) => { let s = seed * 9301 + 49297; return (): number => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; }; };

export const KINDS = 6, TILE = 176; // pixels of one relief picture; a hold fills four fifths of it
// width, height, and how much the outline swings once, twice and three times round
const SHAPE = [[0.86, 0.62, 0.05, 0.06, 0.03], [0.8, 0.62, 0.1, 0.05, 0.02], [0.92, 0.36, 0.03, 0.04, 0.05], [0.7, 0.66, 0.06, 0.05, 0.06], [0.46, 0.88, 0.04, 0.05, 0.03], [0.78, 0.74, 0.04, 0.02, 0.15]];
const BOLT = [0.04, 0.3, 0.06, 0.22, 0.04, 0.04]; // how far under the middle the bolt sits
const near = (v: number, w: number): number => Math.exp(-((v / w) ** 2)), step = (a: number, b: number, v: number): number => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** How high the surface stands off the wall, and how far inside the outline this is. */
function rise(k: number, x: number, y: number): [number, number] {
  const [w, h, a1, a2, a3] = SHAPE[k], t = Math.atan2(y / h, x / w), small = Math.min(w, h);
  const d = (1 - Math.hypot(x / w, y / h) / (1 + a1 * Math.cos(t + k * 1.7 + 0.4) + a2 * Math.cos(2 * t + k * 2.3) + a3 * Math.cos(3 * t + 1.57) + 0.018 * Math.cos(5 * t + k * 3.1))) * small;
  if (d < -0.08) return [0, d];
  const u = Math.min(1, Math.max(0, d / small)), dome = Math.max(0, 1 - (1 - u) ** 2.3) ** 0.62;
  let z: number;
  if (k === 0) z = 0.5 * dome * (1 - 0.1 * y); // sloper: nothing to hold but friction
  else if (k === 1) z = dome * (0.6 - 0.66 * near(x - 0.02, 0.5) * near(y + 0.17, 0.17) + 0.2 * near(y - 0.06 - 0.1 * x * x, 0.1) * step(0.7, 0.4, Math.abs(x))); // jug: a bucket
  else if (k === 2) z = 0.46 * Math.max(0, 1 - (1 - u) ** 1.6) ** 0.6 * (0.42 + 0.75 * step(0.3, -0.2, y)) * step(-0.36, -0.24, y + 0.03 * Math.cos(x * 5)); // rail
  else if (k === 3) z = 0.52 * dome - 0.6 * (step(0.17, 0.1, Math.hypot(x + 0.22, (y + 0.13) * 0.85)) + step(0.17, 0.1, Math.hypot(x - 0.2, (y + 0.17) * 0.85))); // two pockets
  else if (k === 4) z = dome * (0.66 - 0.26 * Math.exp(-((Math.abs(x) - 0.33) ** 2) / 0.02 - (y - 0.05) ** 2 / 0.16)); // pinch
  else z = Math.min(0.5, 0.62 * Math.min(0.92 - 0.1 * x + y, 0.92 - (0.9 * x + 0.48 * y) * 1.05, 0.92 + 0.9 * x - 0.48 * y), 0.95 * u ** 0.45); // a cut block
  const hole = step(0.135, 0.12, Math.hypot(x, y - BOLT[k]));
  return [Math.max(0, z + (Math.min(z, 0.1) - z) * hole), d];
}
export type Relief = { form: SkShader; wear: SkShader; soft: SkShader };
type Sheet = { form: Uint8Array; wear: Uint8Array };
const W = TILE * KINDS;
let sheet: Sheet | null = null, kept: Relief | null = null;
/** Works out one shape. Call it once per kind, with a pause between, then `relief()`. */
export function shape(k: number): void {
  sheet ??= { form: new Uint8Array(W * TILE * 4), wear: new Uint8Array(W * TILE * 4) };
  const N = TILE, z = new Float32Array(N * N), d = new Float32Array(N * N), rnd = dice(k * 77 + 5), grit = new Float32Array(64 * 64).map(rnd), at = (i: number): number => ((i + 0.5) / N * 2 - 1) * 1.12;
  const cloud = (x: number, y: number): number => { const X = Math.floor(x), Y = Math.floor(y), u = step(0, 1, x - X), v = step(0, 1, y - Y), g = (a: number, b: number): number => grit[(a & 63) + (b & 63) * 64]; return (g(X, Y) * (1 - u) + g(X + 1, Y) * u) * (1 - v) + (g(X, Y + 1) * (1 - u) + g(X + 1, Y + 1) * u) * v; };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const r = rise(k, at(i), at(j)); z[i + j * N] = r[0]; d[i + j * N] = r[1]; }
  const px = 2.24 / N, get = (i: number, j: number): number => z[Math.min(N - 1, Math.max(0, i)) + Math.min(N - 1, Math.max(0, j)) * N], round = [[10, 0], [7, 7], [0, 10], [-7, 7], [-10, 0], [-7, -7], [0, -10], [7, -7]];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const o = (i + k * N + j * W) * 4, h = z[i + j * N], q = d[i + j * N];
    sheet.form[o + 3] = 255; sheet.wear[o + 3] = 255; sheet.form[o] = 128; sheet.form[o + 1] = 128;
    sheet.wear[o + 1] = 255 * Math.min(1, Math.max(0, q * 2.5 + 0.5));
    if (q < -0.03) continue;
    // sand in the resin, so that it grips
    const gx = (get(i + 1, j) - get(i - 1, j)) / (2 * px) + (rnd() + rnd() - 1) * 0.2, gy = (get(i, j + 1) - get(i, j - 1)) / (2 * px) + (rnd() + rnd() - 1) * 0.2, l = Math.hypot(gx, gy, 1);
    sheet.form[o] = 127.5 - (127.5 * gx) / l; sheet.form[o + 1] = 127.5 - (127.5 * gy) / l; sheet.form[o + 2] = 255 * h;
    let deep = 0; for (const [a, b] of round) deep += Math.max(0, get(i + a, j + b) - h);
    sheet.wear[o] = 255 * Math.max(0, 1 - deep * 0.62); sheet.wear[o + 2] = 255 * (0.6 * cloud(at(i) * 9 + 20, at(j) * 9 + 20) + 0.4 * cloud(at(i) * 23 + 40, at(j) * 23 + 40));
  }
}
export function relief(): Relief {
  if (kept) return kept;
  const image = (bytes: Uint8Array): SkImage => Skia.Image.MakeImage({ width: W, height: TILE, colorType: ColorType.RGBA_8888, alphaType: AlphaType.Opaque }, Skia.Data.fromBytes(bytes), W * 4)!;
  const form = image(sheet!.form), wear = image(sheet!.wear), q = 4, blur = Skia.Surface.Make(W / q, TILE / q)!, p = Skia.Paint();
  p.setImageFilter(Skia.ImageFilter.MakeBlur(1.7, 1.7, TileMode.Clamp, null));
  blur.getCanvas().drawImageRectOptions(wear, Skia.XYWHRect(0, 0, W, TILE), Skia.XYWHRect(0, 0, W / q, TILE / q), FilterMode.Linear, MipmapMode.None, p); blur.flush();
  const shader = (i: SkImage): SkShader => i.makeShaderOptions(TileMode.Clamp, TileMode.Clamp, FilterMode.Linear, MipmapMode.None);
  kept = { form: shader(form), wear: shader(wear), soft: shader(blur.makeImageSnapshot()) }; sheet = null;
  return kept;
}

/** One hold under the skylight. Lengths are in points from its middle; `half` is half of its picture. */
const LIT = `
uniform shader form; uniform shader wear; uniform shader frost;
uniform float kind; uniform float tile; uniform float r; uniform float turn; uniform float bolt; uniform float3 paint; uniform float bright;
uniform float2 spot; uniform float frostK; uniform float cold; uniform float2 grow; uniform float seed; uniform float gone;
float hash(float2 p) { float3 a = fract(p.xyx*float3(.1031,.1030,.0973)); a += dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); }
half4 main(float2 p) {
  float2 q = p/r; if (max(abs(q.x),abs(q.y)) > .995) return half4(0.);
  float2 t = float2((kind+q.x*.5+.5)*tile,(q.y*.5+.5)*tile);
  float4 f = float4(form.eval(t)), w = float4(wear.eval(t)); float al = smoothstep(.5-.9/r,.5+2.4/r,w.g);
  if (al < .004) return half4(0.);
  float2 m = f.xy*2.-1.; float3 n = float3(m,sqrt(max(.02,1.-dot(m,m))));
  float cs = cos(turn), sn = sin(turn); n.xy = float2(n.x*cs-n.y*sn,n.x*sn+n.y*cs);     // the surface as it hangs now, the light as it always is
  float3 L = normalize(float3(-.42,-.66,.62)), H = normalize(L+float3(0.,0.,1.));
  float ao = w.r, dif = max(0.,dot(n,L)), wrap = max(0.,dot(n,L)*.6+.4), hi = pow(max(0.,dot(n,H)),26.);
  float speck = step(.965,hash(floor((q+seed)*r*1.3)))*.10;
  float3 c = paint*(1.-.10*w.b)+speck;
  float3 k = c*(float3(1.10,1.02,.88)*dif*1.02*mix(.55,1.,ao)+float3(.26,.36,.37)*ao*(.62-.38*n.y)+float3(.34,.13,.20)*ao*max(0.,n.y)*.75+c*wrap*.13);
  k += float3(1.,.97,.90)*hi*.26*ao;
  k = mix(k,float3(.93,.95,.90)*(.30+.80*wrap),clamp((smoothstep(.44,.80,w.b)*.55*max(0.,-n.y+.12)+(1.-ao)*.55*smoothstep(.4,.7,w.b)),0.,.75)); // chalk, where hands go
  // the bolt, sunk in its hole
  float by = kind > .5 && kind < 1.5 ? .30 : kind > 2.5 && kind < 3.5 ? .22 : kind > 1.5 && kind < 2.5 ? .06 : .04; float2 b = q*1.12-float2(0.,by); float br = length(b);
  if (br < .15) {
    float ba = bolt; float2 h = float2(b.x*cos(ba)-b.y*sin(ba),b.x*sin(ba)+b.y*cos(ba)); float hex = max(abs(h.x)*.866+abs(h.y)*.5,abs(h.y));
    float2 bw = float2(b.x*cs-b.y*sn,b.x*sn+b.y*cs); float side = dot(normalize(bw+.0001),float2(-.55,-.83));
    float3 steel = float3(.50,.53,.55)*(.55+.5*max(0.,-side))+float3(.6)*pow(max(0.,-side*.5+.5),6.)*smoothstep(.10,.075,br);
    steel = mix(steel,float3(.05,.055,.06)+.20*smoothstep(.045,.062,hex)*max(0.,side),smoothstep(.064,.058,hex));
    float well = smoothstep(.142,.128,br); k = mix(k,k*.28,well*(.5+.5*side)); k = mix(k,steel*bright,smoothstep(.108,.100,br));
  }
  k *= bright;
  if (cold > .001) {
    float2 pw = float2(p.x*cs-p.y*sn,p.x*sn+p.y*cs)+spot; float4 z = float4(frost.eval(pw*frostK)); float arrive = z.g;
    float in1 = smoothstep(arrive-.02,arrive+.10,grow.x)*(1.-gone);
    float cap = smoothstep(.10,.62,-n.y+.35*(w.b-.5)), rimE = smoothstep(.72,.52,w.g);
    float cover = in1*clamp(.30+.62*cap+.55*rimE+z.r*.75,0.,1.);
    float3 ice = mix(float3(.50,.70,.82),float3(.93,.98,1.),clamp(wrap*.80+z.r*.45+cap*.20,0.,1.))*(.55+.55*wrap)+hi*.7;
    k = mix(k,ice,cover*.90);
  }
  return half4(half3(clamp(k,0.,1.))*al,al);
}`;
export const lit = Skia.RuntimeEffect.Make(LIT)!;
/** Its shadow on the wall: sharp and close when it is bolted on, wide and faint when it comes away. Also the paint that never saw the light. */
export const cast = Skia.RuntimeEffect.Make(`
uniform shader soft; uniform shader wear; uniform float kind; uniform float tile; uniform float r; uniform float much; uniform float wide; uniform float3 tone;
half4 main(float2 p) {
  float2 q = p/r; if (max(abs(q.x),abs(q.y)) > .99) return half4(0.);
  float2 t = float2((kind+q.x*.5+.5)*tile,(q.y*.5+.5)*tile); float a = mix(smoothstep(.44,.56,float(wear.eval(t).g)),smoothstep(.16-.10*wide,.62+.25*wide,float(soft.eval(t*.25).g)),min(1.,wide*4.));
  a *= much*smoothstep(1.,.90,max(abs(q.x),abs(q.y))); return half4(half3(tone)*a,a);
}`)!;
