// A two-ink press. A drawing is a plate: how much red and how much blue each point takes, and where the paper ends.
// The shader prints it: dots for the tints, ink that misses the paper's tooth, and a red drum that sits a hair off.
import { BlendMode, ClipOp, PaintStyle, Skia, StrokeCap, StrokeJoin, TileMode, type SkCanvas, type SkFont, type SkImage } from "@shopify/react-native-skia";

/** How much ink: 0 none, 1 solid, between them dots. Leave one out and that ink stays as it was. */
export type Ink = { r?: number; b?: number };
export const RED: Ink = { r: 1, b: 0 }, BLUE: Ink = { r: 0, b: 1 }, BOTH: Ink = { r: 1, b: 1 }, BARE: Ink = { r: 0, b: 0 };

export function press(canvas: SkCanvas) {
  const paint = Skia.Paint();
  const put = (draw: () => void, { r, b }: Ink): void => {
    // Take the old ink off, then lay the new one on. The two drums never touch each other's ink.
    for (const [drum, much] of [[0, r], [1, b]] as const) {
      if (much === undefined) continue;
      paint.setBlendMode(BlendMode.Multiply); paint.setColor(Float32Array.of(drum ? 1 : 0, drum ? 0 : 1, 1, 1)); draw();
      if (much) { paint.setBlendMode(BlendMode.Plus); paint.setColor(Float32Array.of(drum ? 0 : much, drum ? much : 0, 0, 1)); draw(); }
    }
  };
  const line = (w: number): void => {
    paint.setAntiAlias(true); paint.setShader(null); paint.setStyle(w ? PaintStyle.Stroke : PaintStyle.Fill);
    paint.setStrokeWidth(w); paint.setStrokeCap(StrokeCap.Round); paint.setStrokeJoin(StrokeJoin.Round);
  };
  const at = (d: string) => Skia.Path.MakeFromSVGString(d);
  const pen = {
    /** A shape, or a line when it has a width. */
    path: (d: string, ink: Ink, w = 0): void => { const p = at(d); if (p) { line(w); put(() => canvas.drawPath(p, paint), ink); } },
    dot: (x: number, y: number, r: number, ink: Ink, w = 0): void => { line(w); put(() => canvas.drawCircle(x, y, r, paint), ink); },
    box: (x: number, y: number, w: number, h: number, ink: Ink, round = 0): void => { line(0); put(() => canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(x, y, w, h), round, round), paint), ink); },
    /** One ink running from much to little across a shape. */
    fade: (d: string, drum: "r" | "b", from: [number, number, number], to: [number, number, number]): void => {
      const p = at(d);
      if (!p) return;
      line(0);
      const blue = drum === "b", tint = (a: number) => Float32Array.of(blue ? 0 : a, blue ? a : 0, 0, 1);
      paint.setBlendMode(BlendMode.Multiply); paint.setColor(Float32Array.of(blue ? 1 : 0, blue ? 0 : 1, 1, 1)); canvas.drawPath(p, paint);
      paint.setBlendMode(BlendMode.Plus); paint.setColor(Float32Array.of(1, 1, 1, 1));
      paint.setShader(Skia.Shader.MakeLinearGradient(Skia.Point(from[0], from[1]), Skia.Point(to[0], to[1]), [tint(from[2]), tint(to[2])], null, TileMode.Clamp));
      canvas.drawPath(p, paint); paint.setShader(null);
    },
    /** Where there is paper at all. */
    cut: (d: string, w = 0): void => { const p = at(d); if (p) { line(w); paint.setBlendMode(BlendMode.Src); paint.setColor(Float32Array.of(0, 0, 1, 1)); canvas.drawPath(p, paint); } },
    bite: (x: number, y: number, r: number): void => { line(0); paint.setBlendMode(BlendMode.Clear); canvas.drawCircle(x, y, r, paint); },
    text: (words: string, x: number, y: number, font: SkFont, ink: Ink): void => { line(0); put(() => canvas.drawText(words, x, y, paint, font), ink); },
    inside: (d: string, draw: () => void): void => { const p = at(d); if (p) { canvas.save(); canvas.clipPath(p, ClipOp.Intersect, true); draw(); canvas.restore(); } },
    move: (x: number, y: number, turn: number, k: number, draw: () => void): void => { canvas.save(); canvas.translate(x, y); canvas.rotate(turn, 0, 0); canvas.scale(k, Math.abs(k)); draw(); canvas.restore(); },
  };
  return pen;
}
export type Press = ReturnType<typeof press>;

/** Draws a plate, `fine` pixels to a unit. */
export function plate(width: number, height: number, fine: number, draw: (p: Press) => void): SkImage | null {
  const surface = Skia.Surface.Make(Math.ceil(width * fine), Math.ceil(height * fine));
  if (!surface) return null;
  const canvas = surface.getCanvas();
  canvas.scale(fine, fine);
  draw(press(canvas));
  surface.flush();
  return surface.makeImageSnapshot();
}

/** `k` points to a unit, `fine` plate pixels to a unit, `cell` units from dot to dot, `off` how far the red drum misses, `bare` for ink with no paper of its own. */
export const printed = Skia.RuntimeEffect.Make(`
uniform shader inks;
uniform float k; uniform float fine; uniform float cell; uniform float2 off; uniform float bare;

float hash(float2 p) { p = fract(p*float2(.1031,.1030)); p += dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float noise(float2 p) {
  float2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+float2(1.,0.)),f.x),mix(hash(i+float2(0.,1.)),hash(i+float2(1.,1.)),f.x),f.y);
}
// tint to dots: they grow until they touch, then the gaps between them close
float dots(float2 p, float a, float turn) {
  float c = cos(turn), s = sin(turn);
  float2 q = float2(c*p.x-s*p.y,s*p.x+c*p.y)/cell;
  float wave = .5+.25*(cos(q.x*6.2832)+cos(q.y*6.2832));
  float soft = .22/max(k*cell*.16,.6)*.5+.045;
  return smoothstep(1.-a-soft,1.-a+soft,wave*.96+.02)*smoothstep(.0,.10,a);
}
float ink(float a, float2 p, float turn, float seed) {
  if (a < .012) return 0.;
  float tooth = noise(p*1.9+seed)*.6+noise(p*4.3-seed)*.4;
  float flood = noise(p*.045+seed*3.);                  // the drum never inks quite evenly
  float solid = 1.-.62*smoothstep(.70,.86,tooth+(.5-flood)*.10)-.10*flood;
  float shot = dots(p,a,turn)*(1.-.45*smoothstep(.68,.84,tooth));
  return mix(shot,solid,smoothstep(.93,.985,a));
}
half4 main(float2 at) {
  float2 p = at/k;
  // ink creeps a little along the fibres, so no edge is quite straight
  float2 creep = (float2(noise(p*1.3+7.),noise(p*1.3+31.))-.5)*.9;
  half4 key = inks.eval((p+creep)*fine), red = inks.eval((p+creep*.8+off)*fine);
  float there = inks.eval(p*fine).b;
  float r = ink(red.r,p,.26,3.), b = ink(key.g,p,1.31,11.);
  float fibre = (noise(p*float2(.9,3.1))+noise(p*float2(3.7,1.1)))*.5;
  float3 c = float3(.990,.970,.930)*(.965+.05*fibre);
  c *= mix(float3(1.),float3(1.,.275,.200),r*.97);
  c *= mix(float3(1.),float3(.130,.235,.830),b*.97);
  if (bare > .5) { there = max(r,b); c = float3(.10,.07,.20); }   // a postmark is ink and nothing else
  return half4(half3(c)*there,there);
}`)!;
