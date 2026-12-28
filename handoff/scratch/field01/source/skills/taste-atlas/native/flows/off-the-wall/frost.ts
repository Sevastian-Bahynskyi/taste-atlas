// Frost. One picture holds the crystals (red) and the moment the cold reaches each spot (green), measured from the top right corner.
// Growing it is then a matter of one number that rises.
import { BlendMode, ColorType, AlphaType, FilterMode, MipmapMode, PaintStyle, Skia, StrokeCap, TileMode, type SkShader } from "@shopify/react-native-skia";
import { dice } from "./holds";

export const FROST = { width: 512, height: 640 };
/** One feather of ice: a stem that bends a little, with barbs at sixty degrees that carry barbs of their own. */
function feather(rnd: () => number, x: number, y: number, a: number, long: number, out: string[][]): void {
  const n = Math.max(6, Math.round(long / 6)), bend = (rnd() - 0.5) * 0.9 / n; let px = x, py = y, dir = a;
  let stem = `M${px.toFixed(1)} ${py.toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    px += Math.cos(dir) * 6; py += Math.sin(dir) * 6; dir += bend; stem += `L${px.toFixed(1)} ${py.toFixed(1)}`;
    const reach = long * 0.36 * Math.sin(Math.min(1, (i + 1.5) / n * 1.25) * Math.PI) ** 0.8 * (0.7 + rnd() * 0.5) + 3;
    for (const side of [-1, 1]) {
      const b = dir + side * (0.95 + rnd() * 0.12), ex = px + Math.cos(b) * reach, ey = py + Math.sin(b) * reach;
      out[1].push(`M${px.toFixed(1)} ${py.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}`);
      for (let j = 1; j < reach / 4.5; j++) { const t = (j * 4.5) / reach, qx = px + (ex - px) * t, qy = py + (ey - py) * t, l = (1 - t) * reach * 0.34 + 1.5; for (const s2 of [-1, 1]) { const c = b + s2 * 1.0; out[2].push(`M${qx.toFixed(1)} ${qy.toFixed(1)}l${(Math.cos(c) * l).toFixed(1)} ${(Math.sin(c) * l).toFixed(1)}`); } }
    }
  }
  out[0].push(stem);
}
let kept: SkShader | null = null;
export function frost(): SkShader {
  if (kept) return kept;
  const { width: W, height: H } = FROST, rnd = dice(41), w = W / 4, h = H / 4, grit = new Float32Array(1024).map(rnd), bytes = new Uint8Array(w * h * 4);
  const cloud = (x: number, y: number): number => { const X = Math.floor(x), Y = Math.floor(y), s = (t: number): number => t * t * (3 - 2 * t), u = s(x - X), v = s(y - Y), g = (a: number, b: number): number => grit[(a & 31) + (b & 31) * 32]; return (g(X, Y) * (1 - u) + g(X + 1, Y) * u) * (1 - v) + (g(X, Y + 1) * (1 - u) + g(X + 1, Y + 1) * u) * v; };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const far = Math.hypot((w - i) / w, (j / h) * 1.05) / 1.42, o = (i + j * w) * 4; bytes[o + 1] = 255 * Math.min(1, Math.max(0, far * 0.9 + 0.22 * (cloud(i * 0.055, j * 0.055) - 0.5) + 0.12 * (cloud(i * 0.17 + 9, j * 0.17) - 0.5))); bytes[o + 3] = 255; }
  const field = Skia.Image.MakeImage({ width: w, height: h, colorType: ColorType.RGBA_8888, alphaType: AlphaType.Opaque }, Skia.Data.fromBytes(bytes), w * 4)!;
  const s = Skia.Surface.Make(W, H)!, c = s.getCanvas(), p = Skia.Paint(), rect = Skia.XYWHRect(0, 0, W, H);
  c.drawImageRectOptions(field, Skia.XYWHRect(0, 0, w, h), rect, FilterMode.Linear, MipmapMode.None, p);
  const lines: string[][] = [[], [], []];
  for (let j = 0; j < 11; j++) for (let i = 0; i < 9; i++) { const x = ((i + rnd() * 1.1 + (j % 2) * 0.5) / 9) * W, y = ((j + rnd()) / 11) * H; feather(rnd, x, y, Math.atan2(y + 40, x - W - 40) + (rnd() - 0.5) * 1.9, 26 + 92 * rnd() ** 2, lines); }
  p.setAntiAlias(true); p.setStyle(PaintStyle.Stroke); p.setStrokeCap(StrokeCap.Round); p.setBlendMode(BlendMode.Plus);
  lines.forEach((l, i) => { const path = Skia.Path.MakeFromSVGString(l.join(""))!; p.setStrokeWidth([2.2, 1.2, 0.8][i]); p.setColor(Float32Array.of([0.62, 0.36, 0.22][i], 0, 0, 1)); c.drawPath(path, p); });
  s.flush();
  kept = s.makeImageSnapshot().makeShaderOptions(TileMode.Clamp, TileMode.Clamp, FilterMode.Linear, MipmapMode.None);
  return kept;
}

/** The frost that lies on the wall itself. `gone` is the thaw: the sheet cracks into plates, and the plates drop out one after the other. */
export const RIME = `
uniform shader frost; uniform float frostK; uniform float grow; uniform float gone; uniform float S; uniform float floorY; uniform float time;
float hash(float2 p) { float3 a = fract(p.xyx*float3(.1031,.1030,.0973)); a += dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); }
float2 hash2(float2 p) { return float2(hash(p),hash(p+57.3)); }
half4 main(float2 p) {
  if (p.y > floorY || grow < .005) return half4(0.);
  float4 z = float4(frost.eval(p*frostK)); float2 t = float2(p.x*.42+p.y*.91,p.y*.42-p.x*.91)*frostK*1.75; float fine = float(frost.eval(abs(mod(t,float2(1000.,1240.))-float2(500.,620.))).r);   // the same crystals again, smaller and the other way
  float fern = max(z.r,fine*.72), at = z.g-.10*fern, in1 = smoothstep(at-.015,at+.055,grow), front = smoothstep(at-.02,at+.02,grow)*(1.-smoothstep(at+.02,at+.15,grow));
  float keep = 1., crack = 0.;
  if (gone > .001) {
    float2 q = p/(58.*S), i = floor(q); float d1 = 9., d2 = 9.; float2 who = i;
    for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { float2 c = i+float2(float(x),float(y)); float d = length(c+.15+.7*hash2(c)-q); if (d < d1) { d2 = d1; d1 = d; who = c; } else if (d < d2) d2 = d; }
    float late = .22+.62*hash(who+3.); keep = 1.-smoothstep(late,late+.03,gone); crack = (1.-smoothstep(.0,.055,d2-d1))*smoothstep(0.,.14,gone);
  }
  float2 e = float2(1.4,1.4)*S; float bump = float(frost.eval((p-e)*frostK).r)-z.r;
  float old = smoothstep(0.,.55,grow-at), film = .16+.56*old+.20*(hash(floor(p*.9/S))-.5)*old, a = in1*(film+fern*.62)+front*.30; float glint = step(.9965,hash(floor(p/S*1.1)))*in1*(.4+.6*sin(time*2.+p.x)); a = clamp(a+glint,0.,.96)*keep;
  float3 c = mix(float3(.56,.76,.84),float3(.95,.99,1.),clamp(fern*1.1+.22+bump*.9+front*.4,0.,1.)); c -= .16*clamp(-bump,0.,1.); c = mix(c,float3(.10,.26,.30),crack*.75*in1); a = max(a,crack*in1*.6*keep);
  a *= smoothstep(0.,3.*S,floorY-p.y);
  return half4(half3(clamp(c,0.,1.))*a,a);
}`;
export const rime = Skia.RuntimeEffect.Make(RIME)!;
