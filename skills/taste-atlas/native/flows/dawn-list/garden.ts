// The garden behind the window. Four layers are painted once, leaf by leaf, into one image: red is how solid a place is, green
// how much light comes through it, blue how dark or light it is itself. The shader puts the hour on them: sky, sun, mist, rims.
// Lengths are in points of a 402 wide phone.
import { BlendMode, Skia, TileMode, type SkCanvas, type SkImage } from "@shopify/react-native-skia";
import { brush, dice, svg, type Brush, type P, type RGB } from "./feathers";

const WIDE = 1024, ROWS = [130, 250, 250, 340] as const, FINE = 1.5;
type Ink = [solid: number, through: number, tone: number];

/** A crown of leaves: clumps that catch light on top and are dark below. */
function crown(b: Brush, r: () => number, x: number, y: number, rx: number, ry: number, leaf: number, many: number, bloom = 0): void {
  const clumps = Array.from({ length: Math.round(5 + rx / 7) }, (): [number, number, number] => { const a = r() * 6.283, d = Math.sqrt(r()) * 0.84; return [x + Math.cos(a) * d * rx, y + Math.sin(a) * d * ry, (0.26 + r() * 0.2) * Math.min(rx, ry) + 4]; }).sort((m, n) => n[1] - m[1]);
  for (const [cx, cy, cr] of clumps) {
    b.dot(cx, cy, cr * 0.82, [1, 0.12, 0.1]);
    for (let i = 0; i < many; i++) {
      const a = r() * 6.283, d = Math.sqrt(r()) * 1.12, ly = cy + Math.sin(a) * d * cr * 0.92, up = 0.5 - ((ly - cy) / cr) * 0.5;
      b.leaf(cx + Math.cos(a) * d * cr, ly, r() * 360, leaf * (0.7 + r() * 0.6), leaf * 0.5, [1, 0.18 + 0.75 * d * r(), Math.max(0, Math.min(0.85, 0.12 + 0.62 * up * (0.6 + 0.5 * r())))]);
    }
    if (bloom) for (let i = 0; i < many * bloom; i++) { const a = -r() * 3.14, d = 0.5 + r() * 0.6; b.dot(cx + Math.cos(a) * d * cr, cy + Math.sin(a) * d * cr, 1.5 + r(), [1, 0.95, 0.97]); }
  }
}
const box = (b: Brush, x: number, y: number, w: number, h: number, c: Ink): void => b.path(`M${x} ${y}h${w}v${h}h${-w}Z`, c as RGB);

/** Beyond the gardens: a wood on a hill, the village roofs, a church. Ground at the bottom edge. */
function far(b: Brush): void {
  const r = dice(41), H = ROWS[0], hill = (x: number): number => H - 34 - 12 * Math.sin(x * 0.0075 + 0.6) - 7 * Math.sin(x * 0.019 + 2);
  b.path(svg([[-10, H], ...Array.from({ length: 104 }, (_, i): P => [i * 10 - 10, hill(i * 10 - 10)]), [WIDE + 10, H]]), [1, 0, 0.22]);
  for (let x = -6; x < WIDE; x += 5 + r() * 7) { const h = 9 + r() * 14, y = hill(x) + 5; for (let i = 0; i < 9; i++) b.dot(x + (r() - 0.5) * 9, y - r() * h, 2.4 + r() * 2.6, [1, 0.2, 0.12 + 0.35 * r()]); }
  for (let i = 0; i < 26; i++) {
    const x = 20 + i * 39 + r() * 16, w = 24 + r() * 20, h = 15 + r() * 9, y = H - 5 - r() * 12, g = r() < 0.5;
    box(b, x, y - h, w, h + 20, [1, 0, 0.5]); b.path(g ? `M${x - 3} ${y - h}L${x + w / 2} ${y - h - 13}L${x + w + 3} ${y - h}Z` : `M${x - 3} ${y - h}L${x + 4} ${y - h - 12}H${x + w - 4}L${x + w + 3} ${y - h}Z`, [1, 0, 0.12]);
    box(b, x + w * 0.68, y - h - 17, 4, 10, [1, 0, 0.2]);
    for (let j = 0; j < 2; j++) if (r() < 0.4) box(b, x + 5 + j * 11, y - h + 5, 4, 5, [1, 1, 1]);
  }
  // the church stands where the sun comes up
  box(b, 470, H - 62, 15, 60, [1, 0, 0.4]); b.path(`M467 ${H - 62}L477.500 ${H - 112}L488 ${H - 62}Z`, [1, 0, 0.1]); box(b, 477, H - 121, 1.2, 11, [1, 0, 0.1]); box(b, 474.500, H - 118, 6, 1.2, [1, 0, 0.1]);
  box(b, 485, H - 32, 40, 30, [1, 0, 0.46]); b.path(`M482 ${H - 32}L492 ${H - 50}H520L528 ${H - 32}Z`, [1, 0, 0.14]);
}

/** The gardens next door: old apple trees in blossom, a shed, a greenhouse, beans on their poles. */
function mid(b: Brush): void {
  const r = dice(97), H = ROWS[1];
  const tree = (x: number, w: number, h: number, bloom: number): void => {
    const y = H - 10;
    b.path(`M${x - w * 0.09} ${y + 12}C${x - w * 0.02} ${y - h * 0.25} ${x - w * 0.07} ${y - h * 0.4} ${x - w * 0.2} ${y - h * 0.62}`, [1, 0, 0.1], 1, w * 0.07); b.path(`M${x - w * 0.03} ${y - h * 0.25}C${x + w * 0.06} ${y - h * 0.4} ${x + w * 0.16} ${y - h * 0.5} ${x + w * 0.22} ${y - h * 0.66}`, [1, 0, 0.1], 1, w * 0.05);
    crown(b, r, x, y - h * 0.66, w * 0.5, h * 0.36, 8, 40, bloom);
  };
  for (let x = -20; x < WIDE; x += 32 + r() * 20) crown(b, r, x, H - 22 - r() * 14, 30, 26, 8, 12);
  // the greenhouse: panes that hold the sky
  box(b, 604, H - 84, 104, 84, [1, 1, 0.55]); b.path(`M598 ${H - 84}L656 ${H - 124}L714 ${H - 84}Z`, [1, 1, 0.66]); for (let i = 0; i <= 6; i++) b.path(`M${604 + i * 17.3} ${H}V${H - 84}L656 ${H - 124}`, [1, 0, 0.75], 1, 1.8); b.path(`M598 ${H - 84}H714M604 ${H - 42}H708M598 ${H - 84}L656 ${H - 124}L714 ${H - 84}`, [1, 0, 0.8], 1, 2.4);
  // the shed, one window lit: somebody else is up
  box(b, 262, H - 78, 78, 80, [1, 0, 0.34]); for (let i = 0; i < 11; i++) b.path(`M${265 + i * 7.1} ${H}v-78`, [1, 0, 0.16], 1, 1); b.path(`M252 ${H - 76}L266 ${H - 108}H338L352 ${H - 76}Z`, [1, 0, 0.18]); box(b, 292, H - 62, 21, 20, [1, 1, 1]); b.path(`M302.500 ${H - 62}v20M292 ${H - 52}h21`, [1, 0, 0.1], 1, 1.6);
  for (let i = 0; i < 9; i++) b.path(`M${392 + i * 9} ${H}L${399 + i * 9 - (i % 2) * 14} ${H - 74}`, [1, 0, 0.3], 1, 1.6);
  tree(120, 190, 190, 0.35); tree(438, 96, 122, 0); tree(556, 130, 150, 0.4); tree(792, 176, 176, 0.35); tree(955, 130, 142, 0);
  for (let x = -10; x < WIDE; x += 20 + r() * 14) crown(b, r, x, H - 6, 20, 14, 7, 9, r() < 0.3 ? 0.2 : 0);
}

/** A bough of the tree at the house, hanging in from the top corner. */
function bough(b: Brush): void {
  const r = dice(12);
  for (const [d, w] of [["M1024 34C950 52 890 46 820 70C780 84 742 88 704 112", 9], ["M906 50C880 78 850 92 842 128", 5], ["M800 76C790 100 770 116 752 142", 3.5], ["M960 48C948 90 930 120 936 160", 5]] as const) { b.path(d, [1, 0, 0.12], 1, w); b.path(d, [1, 0, 0.4], 0.5, w * 0.3); }
  for (const [x, y, k] of [[1000, 30, 40], [950, 62, 34], [936, 150, 26], [900, 40, 32], [856, 66, 28], [842, 128, 24], [806, 62, 24], [768, 92, 21], [752, 142, 18], [712, 112, 17], [926, 108, 24], [884, 92, 20], [1010, 96, 36]]) crown(b, r, x, y, k, k * 0.8, 13, 13, 0.22);
}

/** The hedge under the window, with the weeds that grow higher than it. The words stand on it. */
function hedge(b: Brush): void {
  const r = dice(333), top = 120, H = ROWS[3];
  // grass: blades that thin out and bend, some with an ear on them
  for (let i = 0; i < 170; i++) {
    const x = r() * WIDE, h = (18 + r() * 66) * (0.5 + 0.7 * Math.abs(Math.sin(x * 0.011))), bend = (r() - 0.5) * 46, w = 0.8 + r() * 1.1, y = top + 34, tx = x + bend, ty = top - h;
    b.path(`M${x - w} ${y}Q${x + bend * 0.15 - w} ${top - h * 0.55} ${tx} ${ty}Q${x + bend * 0.15 + w} ${top - h * 0.5} ${x + w} ${y}Z`, [1, 0.6, 0.2 + r() * 0.35]);
    if (i % 4 === 0) for (let j = 0; j < 7; j++) b.leaf(tx - bend * 0.018 * j * j * 0.4, ty + j * 2.9, 74 + (j % 2) * 34, 5.500, 1.9, [1, 0.8, 0.62]);
  }
  // cow parsley: every ray a stalk, every stalk a small umbrella of its own
  for (const [x, h, k] of [[46, 112, 1], [92, 78, 0.72], [150, 96, 0.86], [322, 92, 0.8], [372, 116, 1.05], [418, 74, 0.7], [560, 104, 0.95], [648, 84, 0.8], [720, 110, 1], [850, 90, 0.85], [930, 112, 1]]) {
    const y = top - h + 8, lean = (r() - 0.5) * 16;
    b.path(`M${x - lean} ${top + 40}Q${x - lean * 0.4} ${top - h * 0.4} ${x} ${y + 20 * k}`, [1, 0.4, 0.26], 1, 2.2 * k);
    for (let i = 0; i < 13; i++) { const t = i / 12 - 0.5, ex = x + t * 74 * k, ey = y + Math.abs(t) ** 2 * 34 * k - r() * 4; b.path(`M${x} ${y + 20 * k}Q${x + t * 30 * k} ${y + 8 * k} ${ex} ${ey}`, [1, 0.5, 0.36], 1, 0.9 * k); for (let j = 0; j < 9; j++) b.dot(ex + (r() - 0.5) * 9.5 * k, ey - 1 - r() * 4.500 * k, (0.9 + r() * 0.9) * k, [1, 1, 0.95]); }
  }
  // the hedge itself: leaf over leaf from the bottom up. Under the first hand's breadth it is in shade and only repeats.
  b.path(`M-5 ${top + 12}H${WIDE + 5}V${H}H-5Z`, [1, 0.05, 0.06]);
  const edge = (x: number): number => top + 9 * Math.sin(x * 0.021 + 1) + 6 * Math.sin(x * 0.053);
  const leaves: P[] = Array.from({ length: 5200 }, () => { const x = r() * (WIDE + 20) - 10; return [x, edge(x) - 4 + r() ** 1.15 * (H - top)]; });
  leaves.sort((m, n) => n[1] - m[1]);
  for (const [x, y] of leaves) { const clump = 0.5 + 0.5 * Math.sin(x * 0.11 + y * 0.05) * Math.sin(y * 0.13 - x * 0.03), k = 9 + r() * 6; b.leaf(x, y, -90 + (r() - 0.5) * 250, k, k * 0.55, [1, y < edge(x) + 8 ? 0.35 + r() * 0.6 : r() * 0.25, 0.1 + 0.6 * clump * (0.5 + 0.6 * r())], 0.35); }
  // dog roses
  for (let i = 0; i < 26; i++) {
    const x = r() * WIDE, y = edge(x) + 4 + r() * 46, k = 3.4 + r() * 2.2, a0 = r() * 72;
    for (let j = 0; j < 5; j++) { b.leaf(x, y, a0 + j * 72, k * 1.5, k * 1.35, [1, 0.8, 0.96], 0.3); }
    b.dot(x, y, k * 0.34, [1, 0.3, 0.6]);
  }
}

export type Ground = { sharp: SkImage; soft: SkImage };
export function garden(): Ground {
  const H = ROWS.reduce((a, b) => a + b, 0), sheet = Skia.Surface.Make(WIDE * FINE, H * FINE)!, c = sheet.getCanvas(), b = brush(c);
  c.drawColor(Skia.Color("transparent"), BlendMode.Src); c.scale(FINE, FINE);
  let y = 0;
  [far, mid, bough, hedge].forEach((draw, i) => { c.save(); c.translate(0, y); c.clipRect(Skia.XYWHRect(0, 0, WIDE, ROWS[i]), 1, false); draw(b); c.restore(); y += ROWS[i]; });
  sheet.flush();
  const sharp = sheet.makeImageSnapshot(), k = 0.5, small = Skia.Surface.Make(WIDE * k, H * k)!, sc: SkCanvas = small.getCanvas();
  // the same out of focus, row by row, so that no layer runs into the next
  y = 0;
  for (const h of ROWS) {
    const p = Skia.Paint(); p.setImageFilter(Skia.ImageFilter.MakeBlur(5 * k, 5 * k, TileMode.Decal, null));
    sc.save(); sc.clipRect(Skia.XYWHRect(0, y * k, WIDE * k, h * k), 1, false); sc.drawImageRect(sharp, Skia.XYWHRect(0, y * FINE, WIDE * FINE, h * FINE), Skia.XYWHRect(0, y * k, WIDE * k, h * k), p); sc.restore(); y += h;
  }
  small.flush();
  return { sharp, soft: small.makeImageSnapshot() };
}

/** Where the sun is at an hour, 0 before anybody is up, 1 when it is day: below the hill until 0.55. */
export function sunAt(hour: number, width: number, horizon: number, scale: number): { x: number; y: number } {
  "worklet";
  return { x: width * 0.4 + hour * 16 * scale, y: horizon - 6 * scale + (0.56 - hour) * 330 * scale };
}

export const SCENE = `
uniform shader sharp;
uniform shader soft;
uniform float dot1;    // points in one pixel of the canvas
uniform float2 size;
uniform float S;       // points here for one point of a 402 wide phone
uniform float hz;      // where the wood on the hill stands
uniform float top;     // where the hedge begins
uniform float hour;
uniform float time;
uniform float2 sun;
uniform float2 eye;    // how far the camera has moved
uniform float zoom;
uniform float blur;    // 0 the garden is sharp, 1 it is far behind something near

float two(float x) { return x*x; }
float hash(float2 p) { float3 a = fract(p.xyx*float3(.1031,.1030,.0973)); a += dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z); }
float noise(float2 p) {
  float2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+float2(1.,0.)),f.x),mix(hash(i+float2(0.,1.)),hash(i+float2(1.,1.)),f.x),f.y);
}
float fbm(float2 p) { return .5*noise(p)+.27*noise(p*2.03+7.1)+.15*noise(p*4.1+3.7)+.08*noise(p*8.3+1.9); }

float3 at3(float3 a, float3 b, float3 c) { return hour < .5 ? mix(a,b,hour*2.) : mix(b,c,hour*2.-1.); }

// One layer. y0 and h say where it lies in the picture, foot is where its ground stands, far how little it moves.
float4 look(float y0, float h, float x, float up) {
  if (up < .5 || up > h-1.) return float4(0.);
  float2 q = float2(clamp(x,1.,1022.),y0+h-up);
  float4 a = float4(sharp.eval(q*1.5)), b = float4(soft.eval(q*.5));
  return mix(a,b,blur);
}

float3 sky(float2 p, float2 s) {
  float t = clamp((hz-p.y)/(hz*.98),0.,1.);
  float3 low = at3(float3(.95,.52,.30),float3(1.,.70,.42),float3(1.,.90,.70)), band = at3(float3(.62,.34,.40),float3(.93,.60,.50),float3(.80,.89,.92));
  float3 mid = at3(float3(.17,.24,.44),float3(.44,.50,.68),float3(.56,.74,.85)), high = at3(float3(.030,.060,.165),float3(.115,.215,.42),float3(.27,.50,.70));
  float3 c = mix(low,band,smoothstep(0.,.20,t)); c = mix(c,mid,smoothstep(.12,.48,t)); c = mix(c,high,smoothstep(.36,1.,t));
  float2 d = (p-s)/S; float r = length(d), wide = length(d*float2(.55,1.));
  // stars go out from the horizon up
  float2 g = p/S*.055, i = floor(g); float2 hh = float2(hash(i),hash(i+41.)); float st = smoothstep(.085,.0,length(fract(g)-.2-.6*hh))*step(.72,hash(i+9.))*(.7+.3*sin(time*(1.+hh.x*2.)+hh.y*40.));
  c += st*smoothstep(.35,.9,t)*smoothstep(.42,.05,hour)*.9;
  // cloud, high and thin, lit from below because the sun is still under it
  float2 u = float2(p.x/S*.0052+time*.0012,(p.y/S)*.021+p.x/S*.0022); float w = fbm(u+float2(.0,fbm(u*1.6+3.)*1.1));
  float puff = smoothstep(.46,.74,w)*smoothstep(.02,.16,t)*smoothstep(1.05,.55,t);
  float under = clamp(fbm(u+float2(0.,.16))-w+.42,0.,1.);
  float3 fire = at3(float3(.93,.42,.36),float3(1.,.66,.47),float3(1.,.985,.95)), ash = at3(float3(.16,.17,.32),float3(.52,.45,.58),float3(.80,.87,.93));
  c = mix(c,mix(ash,fire,smoothstep(.36,.62,under)*(.45+.65*exp(-wide*.0045))),puff*(.80-.2*hour));
  // the light of the sun before the sun
  float up = smoothstep(.50,.62,hour);
  c += at3(float3(1.,.45,.16),float3(1.,.60,.26),float3(.42,.32,.16))*(.62*exp(-wide*.013)+.22*exp(-wide*.0045));
  float disc = smoothstep(27.5,25.5,r); c = mix(c,at3(float3(1.,.6,.3),float3(1.,.82,.50),float3(1.,.985,.90)),disc);
  c += float3(1.,.80,.45)*up*(.55*exp(-max(0.,r-24.)*.045)+.16*exp(-r*.012))*(1.15-.55*hour);
  return c;
}

half4 main(float2 p0) {
  float2 p = p0*dot1;
  float3 warm = at3(float3(1.,.46,.20),float3(1.,.66,.34),float3(1.,.93,.72)), cool = at3(float3(.115,.165,.30),float3(.40,.45,.60),float3(.66,.80,.90));
  float3 mist = at3(float3(.40,.34,.46),float3(.98,.72,.56),float3(1.,.95,.84));
  float2 mid = float2(size.x*.5,hz);
  float2 f = mid+(p-mid)/mix(1.,zoom,.35)+eye*.12;          // the sky and the village hardly move
  float2 s = sun;
  float3 c = sky(f,s);
  float2 e = normalize(s-p+.01)*1.5;
  float near = exp(-length((p-s)/S)*.0062), risen = smoothstep(.50,.66,hour);
  // beyond
  float2 q = (f-float2(size.x*.5,hz))/S; float4 a = look(0.,130.,q.x+462.,34.-q.y);
  if (a.a > .01) {
    float3 k = mix(cool*.40,cool*.95,a.b/a.a); k = mix(k,mist,.50+.16*hour+.30*near); k += warm*step(.5,a.g/a.a)*step(.9,a.b/a.a)*(.9-.8*hour);
    c = mix(c,k,a.a*(1.-.55*near*risen));
  }
  float bank = fbm(float2(p.x/S*.006-time*.010,p.y/S*.022+time*.004));
  c = mix(c,mist+warm*.22*near,.72*smoothstep(-8.,26.,q.y)*smoothstep(100.,30.,q.y)*(.55+.8*bank));
  // the grass between, wet and full of light
  float2 g0 = mid+(p-mid)/mix(1.,zoom,.62)+eye*.35; float lawn = (g0.y-hz)/S-92.;
  if (lawn > -14.) { float3 k = mix(float3(.10,.15,.15),float3(.36,.50,.22),hour)*(.7+.6*noise(float2(g0.x/S*.05,lawn*.35))); k = mix(k,mist+warm*.25*near,.62); c = mix(c,k,smoothstep(-14.,2.,lawn)); }
  // next door
  float2 g = mid+(p-mid)/mix(1.,zoom,.62)+eye*.35; q = (g-float2(size.x*.5,hz+96.*S))/S;
  float sway = 1.1*sin(time*.55+q.x*.02)*smoothstep(0.,150.,-q.y);
  a = look(130.,250.,q.x+430.+sway,-q.y+20.);
  if (a.a > .01) {
    float4 a2 = look(130.,250.,q.x+430.+sway+e.x*1.8,-q.y+20.-e.y*1.8);
    float tone = a.b/a.a, thin = a.g/a.a, pane = step(.9,thin)*step(.5,tone);
    float3 leaf = mix(float3(.055,.090,.085),float3(.30,.42,.20),tone)*mix(cool*1.35,float3(1.05),hour*.55);
    float3 k = leaf*(.55+1.0*hour); k = mix(k,mix(cool*1.1,float3(1.,.93,.90),.35+.6*hour),step(.955,tone)*step(.9,thin)*step(thin,.985)*.85);
    k += warm*thin*tone*(.12+.95*near)*(.35+.9*risen); float rim = clamp(a.a-a2.a,0.,1.)+.5*clamp(a.b-a2.b,0.,1.); k += warm*rim*(.55*near+.32*hour);
    k = mix(k,mix(float3(1.,.70,.34)*1.05,mix(cool,warm,.5),step(tone,.8)*.8),pane*step(.985,thin)*(step(.8,tone)*(1.-.8*hour)+step(tone,.8)*.6));
    float deep = smoothstep(150.,0.,-q.y); k = mix(k,mist+warm*.18*near,(.20+.42*deep)*(.62+.5*bank)+.10*blur);
    c = mix(c,k,a.a);
  }
  // light that falls through the trees and shows in the mist
  float2 d = (p-s)/S; float ang = atan(d.y,d.x); float ray = noise(float2(ang*9.,time*.05))*.6+noise(float2(ang*23.,3.-time*.08))*.4;
  c += warm*risen*smoothstep(.40,.85,ray)*exp(-length(d)*.0060)*smoothstep(-30.,60.,d.y)*.34;
  c = mix(c,mist*1.02,.46*smoothstep(top-92.*S,top+6.*S,p.y)*(.35+.9*fbm(float2(p.x/S*.0075+time*.014,p.y/S*.020)))*(1.-.35*hour));
  // the bough of the tree at the house
  float2 bq = float2((p.x-size.x)/S+1012.+eye.x*.9/S,p.y/S-(-10.)+eye.y*.6/S+(zoom-1.)*120.); bq.x += 1.8*sin(time*.6+bq.y*.03)*smoothstep(1010.,720.,bq.x); bq.y += 1.6*sin(time*.5+bq.x*.02)*smoothstep(1010.,720.,bq.x);
  bq.x = min(bq.x,1020.);
  if (bq.x > 640. && bq.y < 240.) {
    a = mix(look(380.,250.,bq.x,250.-bq.y),float4(soft.eval(float2(clamp(bq.x,1.,1022.),380.+clamp(bq.y,1.,248.))*.5)),.55);
    float4 a2 = look(380.,250.,bq.x+e.x*2.,250.-bq.y-e.y*2.);
    float tone = a.b/max(a.a,.01), thin = a.g/max(a.a,.01);
    float3 k = mix(float3(.022,.042,.050),float3(.16,.26,.12),tone)*(.45+1.1*hour); k = mix(k,mix(cool,float3(1.,.90,.86),.3+.6*hour),step(.93,tone)*step(.9,thin)); k += warm*thin*tone*(.10+.75*near+.25*hour)*(.3+.7*risen)+warm*clamp(a.a-a2.a,0.,1.)*(.35*near+.25*hour);
    c = mix(c,k,a.a);
  }
  // the hedge, in the shadow of the house all morning; only its top gets the sun
  q = (p-float2(size.x*.5,top))/S; float down = q.y;
  if (down > -118.) {
    float wind = (1.6*sin(time*.8+q.x*.018)+.7*sin(time*1.9+q.x*.06))*smoothstep(0.,110.,-down);
    float x = q.x+232.+eye.x*1.2/S+wind; float inH = down+120.; if (inH > 300.) inH = 200.+abs(mod(inH-200.,200.)-100.);
    a = look(630.,340.,x,340.-inH); float4 a2 = look(630.,340.,x+e.x*1.6,340.-inH-e.y*1.6);
    float tone = a.b/max(a.a,.01), thin = a.g/max(a.a,.01);
    float shade = smoothstep(4.,84.,down);
    float3 k = mix(float3(.016,.042,.046),float3(.125,.235,.150),tone)*(.75+.75*hour);
    float flower = step(.93,tone)*step(.6,thin); k = mix(k,mix(cool*.9,float3(1.,.86,.82),.25+.7*hour),flower*(1.-.88*shade));
    k += warm*(1.-shade)*(thin*(.10+.55*near)+clamp(a.a-a2.a,0.,1.)*.9*(.35+near)+.6*clamp(a.b-a2.b,0.,1.))*(.35+.75*risen);
    k = mix(k,mix(float3(.022,.056,.060),float3(.040,.100,.078),hour),shade*.42);                       // where you read it is calm
    c = mix(c,k,max(a.a,step(16.,down)));
  }
  c = c/(1.+max(0.,max(c.r,max(c.g,c.b))-1.)*.55);
  c += (hash(p0+fract(time)*61.)-.5)*.016;
  return half4(half3(clamp(c,0.,1.)),1.);
}`;
