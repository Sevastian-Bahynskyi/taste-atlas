// What stands outside, drawn once into one image: eight strips, each as long as four windows, that the train runs past.
// Red is the shape, green its lit windows and lamps, blue the side that catches light. The shader colours them for the hour.
import { BlendMode, PaintStyle, Skia, StrokeCap, type SkCanvas, type SkImage } from "@shopify/react-native-skia";
import { HAMBURG } from "./letters";

export const STRIP = { width: 2048, height: 160, rows: 8 };

const W = STRIP.width, H = STRIP.height;
// The same "random" numbers every time, so a town keeps its windows.
const dice = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

type Ink = [shape: number, light: number, tone: number];
function pen(canvas: SkCanvas) {
  const paint = Skia.Paint();
  paint.setAntiAlias(true);
  const ink = ([r, g, b]: Ink) => paint.setColor(Float32Array.of(r, g, b, 1));
  return {
    box: (x: number, y: number, w: number, h: number, c: Ink) => { ink(c); paint.setStyle(PaintStyle.Fill); canvas.drawRect(Skia.XYWHRect(x, H - y - h, w, h), paint); },
    dot: (x: number, y: number, r: number, c: Ink) => { ink(c); paint.setStyle(PaintStyle.Fill); canvas.drawCircle(x, H - y, r, paint); },
    /** An SVG path with y pointing up from the ground, moved to x and scaled. */
    shape: (d: string, x: number, c: Ink, k = 1, lift = 0, line = 0) => {
      ink(c);
      paint.setStyle(line ? PaintStyle.Stroke : PaintStyle.Fill);
      paint.setStrokeWidth(line);
      paint.setStrokeCap(StrokeCap.Round);
      const path = Skia.Path.MakeFromSVGString(d);
      if (!path) return;
      canvas.save();
      canvas.translate(x, H - lift);
      canvas.scale(k, -Math.abs(k));
      canvas.drawPath(path, paint);
      canvas.restore();
    },
  };
}
type Pen = ReturnType<typeof pen>;
const dark: Ink = [1, 0, 0.12], mid: Ink = [1, 0, 0.42], pale: Ink = [1, 0, 0.8], lit: Ink = [1, 1, 0.6];

/** Rows of windows, some with somebody at home. */
function windows(p: Pen, r: () => number, x: number, y: number, cols: number, rows: number, dx: number, dy: number, w: number, h: number, home: number): void {
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) p.box(x + i * dx, y + j * dy, w, h, r() < home ? [1, 0.45 + r() * 0.55, 0.5] : [1, 0, 0.02]);
}

/** Copenhagen over the roofs: the corkscrew of Our Saviour, the town hall, the marble dome, the castle, cranes and mills. */
function spires(p: Pen): void {
  const r = dice(71);
  for (let x = -20; x < W; x += 34 + r() * 30) { const h = 16 + r() * 20, w = 30 + r() * 40; p.box(x, 0, w, h, dark); p.shape(`M0 0L${w / 2} 9L${w} 0Z`, x, dark, 1, h); windows(p, r, x + 5, 5, Math.floor(w / 9), 2, 8, 9, 3, 4, 0.36); }
  // Our Saviour: a square tower and a spire with the stair winding round it.
  p.box(300, 0, 34, 62, mid); p.box(296, 60, 42, 5, pale); p.box(304, 65, 26, 16, dark);
  p.shape("M0 0L30 0L15 62Z", 302, dark, 1, 79);
  for (let i = 0; i < 5; i++) p.shape(`M${-1 + i * 2.7} ${i * 11}Q15 ${5 + i * 11} ${31 - i * 2.7} ${7 + i * 11}`, 302, pale, 1, 80, 2.6 - i * 0.3);
  p.box(316, 139, 2, 12, pale); p.dot(317, 142, 3, [1, 0.7, 0.8]);
  // The town hall with its clock.
  p.box(620, 0, 110, 38, dark); p.box(702, 0, 24, 96, mid); p.shape("M-3 0L27 0L20 12L15 40L12 52L9 40L4 12Z", 702, dark, 1, 96); p.dot(714, 84, 7, [1, 0.95, 0.7]); windows(p, r, 628, 8, 7, 3, 10, 9, 4, 5, 0.5);
  // The marble dome.
  p.box(1010, 0, 92, 34, mid); p.box(1022, 34, 68, 12, dark); p.shape("M0 0C0 46 18 60 32 62C46 60 64 46 64 0Z", 1024, dark, 1, 46); p.shape("M12 0C12 40 24 56 32 60M32 0V60M52 0C52 40 40 56 32 60", 1024, mid, 1, 46, 1.4); p.box(1050, 106, 12, 14, mid); p.shape("M0 0L6 16L12 0Z", 1050, dark, 1, 120);
  // The castle tower with its crown.
  p.box(1380, 0, 130, 34, dark); p.box(1430, 0, 26, 78, mid); p.shape("M-2 0H28L22 10V22L17 30L15 56H11L9 30L4 22V10Z", 1430, dark, 1, 78); windows(p, r, 1388, 8, 9, 2, 12, 11, 4, 6, 0.45);
  // Harbour cranes and three mills on the reef.
  for (const x of [1660, 1716]) { p.box(x, 0, 4, 58, dark); p.box(x + 14, 0, 4, 58, dark); p.box(x - 30, 56, 82, 4, dark); p.shape("M-28 0L10 26L50 0", x, dark, 1, 58, 1.6); p.dot(x + 10, 86, 1.8, [1, 1, 0]); }
  for (const x of [1860, 1920, 1980]) { p.box(x - 1, 0, 2.4, 60, mid); for (const a of [0.3, 2.4, 4.5]) p.shape(`M0 0L${Math.cos(a + x) * 30} ${Math.sin(a + x) * 30}`, x, pale, 1, 60, 1.8); }
}

/** Five floors along the line: gables, chimneys, stairwells with the light on, a corner bar. */
function houses(p: Pen): void {
  const r = dice(1999);
  let x = 0;
  for (let i = 0; x < W - 60; i++) {
    const w = Math.min(W - x, 96 + r() * 74), h = 78 + r() * 34, face: Ink = [1 - 0.04 * Math.floor(r() * 4), 0, 0.14 + r() * 0.3];
    p.box(x, 0, w - 2, h, face);
    if (i % 3 === 1) p.shape(`M0 0H${w - 2}L${w - 14} 20H12Z`, x, dark, 1, h);
    else if (i % 3 === 2) { p.shape(`M0 0H${w - 2}L${w / 2} 30Z`, x, dark, 1, h); p.box(x + w / 2 - 4, h + 6, 8, 9, r() < 0.6 ? lit : dark); }
    else p.box(x - 1, h, w, 4, dark);
    for (let c = 0; c < 2; c++) { const at = x + 16 + r() * (w - 44); p.box(at, h, 11, 25, dark); p.box(at + 2, h + 25, 2.5, 4, dark); p.box(at + 7, h + 25, 2.5, 4, dark); }
    const cols = Math.floor((w - 16) / 15);
    windows(p, r, x + 9, 22, cols, Math.floor((h - 26) / 17), 15, 17, 8, 11, 0.4);
    for (let j = 0; j < cols; j++) for (let k = 0; k < Math.floor((h - 26) / 17); k++) { p.box(x + 12.4 + j * 15, 22 + k * 17, 1.1, 11, face); p.box(x + 8 + j * 15, 20 + k * 17, 10, 1.6, pale); }
    if (i % 4 === 0) { p.box(x + 8, 2, w - 20, 13, [1, 1, 0.9]); p.box(x + 8, 14, w - 20, 4, pale); for (let j = 1; j < 5; j++) p.box(x + 8 + (j * (w - 20)) / 5, 2, 2, 13, face); }
    x += w;
  }
}

/** The long bridge: two pylons, the main cable hanging between them, hangers, and a road of small lights. */
function bridge(p: Pen): void {
  const deck = 40, top = 148, a = 500, b = 1240;
  const cable = (x: number): number => x < a ? deck + 6 + (top - deck - 6) * Math.max(0, (x - (a - 380)) / 380) ** 1.5 : x > b ? deck + 6 + (top - deck - 6) * Math.max(0, (b + 380 - x) / 380) ** 1.5 : deck + 8 + (top - deck - 8) * ((x - (a + b) / 2) / ((b - a) / 2)) ** 2;
  let d = "";
  for (let x = a - 380; x <= b + 380; x += 10) d += `${d ? "L" : "M"}${x} ${cable(x)}`;
  for (let x = a - 360; x <= b + 360; x += 14) p.box(x, deck, 1, cable(x) - deck, [0.5, 0, 0.35]);
  p.shape(d, 0, pale, 1, 0, 2.6);
  p.box(0, deck - 5, W, 6, mid); p.box(0, deck, W, 1.5, pale);
  for (let x = 40; x < W; x += 92) if (Math.abs(x - a) > 60 && Math.abs(x - b) > 60) p.box(x, 0, 8, deck - 4, dark);
  for (const x of [a, b]) {
    p.shape("M-13 0L-7 148H-2V0ZM13 0L7 148H2V0Z", x, mid); p.box(x - 9, 60, 18, 5, mid); p.box(x - 8, 104, 16, 5, mid); p.box(x - 7, 142, 14, 6, pale); p.box(x - 20, 0, 40, 8, dark);
    p.dot(x, 151, 3.4, [1, 1, 0]);
  }
  for (let x = 12; x < W; x += 32) p.dot(x, deck + 6, 1.7, [1, 1, 1]);
}

const limb = (r: () => number, x: number, y: number, a: number, len: number, w: number, p: Pen): void => {
  const u = x + Math.cos(a) * len, v = y + Math.sin(a) * len;
  p.shape(`M${x} ${y}Q${(x + u) / 2 + (r() - 0.5) * len * 0.3} ${(y + v) / 2} ${u} ${v}`, 0, [1, 0, 0.1 + w * 0.05], 1, 0, w);
  if (len < 6) return;
  const n = len > 22 ? 3 : 2;
  for (let i = 0; i < n; i++) limb(r, u, v, a + (i - (n - 1) / 2) * 0.62 + (r() - 0.5) * 0.4, len * (0.66 + r() * 0.14), Math.max(0.7, w * 0.62), p);
};
/** Winter country: hedges, bare trees, a farm with one window lit, a wooden fence. */
function country(p: Pen): void {
  const r = dice(47);
  for (let x = 0; x < W; x += 9) p.dot(x, 1 + 3 * Math.sin(x * 0.011) + r() * 3, 6 + r() * 6, dark);
  for (const [x, k] of [[120, 1], [212, 0.72], [470, 0.86], [905, 1.05], [975, 0.7], [1060, 0.9], [1450, 0.76], [1760, 1.06], [1835, 0.8], [1960, 0.62]]) limb(r, x, 4, 1.57, 36 * k, 6 * k, p);
  // the farm
  p.box(600, 0, 104, 34, [1, 0, 0.24]); p.shape("M-6 0H110L98 28H8Z", 600, dark, 1, 33); p.box(676, 55, 9, 15, dark); p.box(618, 13, 11, 11, lit); p.box(623, 13, 1.2, 11, dark); p.box(640, 0, 12, 22, dark); p.box(664, 13, 11, 11, [1, 0.16, 0.2]);
  p.box(722, 0, 62, 24, [1, 0, 0.18]); p.shape("M-5 0H67L31 26Z", 722, dark, 1, 24); p.dot(753, 34, 2, [1, 1, 0.3]);
  for (let x = 1120; x < 1400; x += 20) { p.box(x, 0, 3, 20, mid); p.box(x, 9, 20, 2, mid); p.box(x, 16, 20, 2, mid); }
  // a village church a long way off
  p.box(1560, 0, 16, 34, mid); p.shape("M0 0H16L8 32Z", 1560, dark, 1, 34); p.box(1576, 0, 40, 18, [1, 0, 0.26]); p.shape("M0 0H42L36 12H0Z", 1576, dark, 1, 18); p.box(1590, 6, 4, 8, lit); p.box(1602, 6, 4, 8, lit);
}

/** Under the great roof in Hamburg: glass gables, the footbridge, a train on the next track. */
function hall(p: Pen): void {
  p.box(0, 0, W, H, [1, 0, 0.34]);
  for (let x = 0; x < W; x += 512) {
    p.shape("M12 40V70C40 158 472 158 500 70V40Z", x, [1, 0.34, 0.75]);
    for (let i = 1; i < 16; i++) p.box(x + 12 + i * 30.5, 40, i % 4 ? 1.6 : 5, 110, [1, 0, 0.3]);
    for (const y of [62, 84, 106, 126]) p.box(x + 10, y, 492, 2, [1, 0, 0.3]);
    p.shape("M6 40V70C36 164 476 164 506 70V40", x, [1, 0, 0.12], 1, 0, 7); p.box(x - 7, 0, 16, 100, [1, 0, 0.2]);
    p.box(x + 60, 134, 40, 3, lit); p.box(x + 236, 143, 40, 3, lit); p.box(x + 412, 134, 40, 3, lit);
  }
  p.box(0, 44, W, 13, [1, 0, 0.2]); for (let x = 6; x < W; x += 18) p.box(x, 47, 12, 7, [1, 0.62, 0.6]);
  // the next train, its lamps on
  for (let x = 0; x < W; x += 512) { p.shape("M4 6Q4 40 14 42H498Q508 40 508 6Z", x, [1, 0, 0.62]); p.box(x + 4, 6, 504, 6, [1, 0, 0.16]); for (let i = 0; i < 8; i++) p.shape("M3 0H41Q44 0 44 3V14Q44 17 41 17H3Q0 17 0 14V3Q0 0 3 0Z", x + 26 + i * 58, i % 3 === 2 ? [1, 0.2, 0.2] : lit, 1, 20); }
}

/** People on the platform, late. Everyone has a reason to stand there. */
function people(p: Pen): void {
  const coat = (x: number, k: number, c: Ink, more: (c: Ink) => void = () => {}): void => {
    p.shape("M-9 0H-2V40H2V0H10L9 44H-10Z", x, dark, k); // legs
    p.shape("M-13 34C-15 60 -16 76 -9 84C-4 88 5 88 10 84C17 76 16 58 14 34Z", x, c, k); // coat
    p.shape("M2 34C4 60 6 76 4 86C8 87 9 85 11 83C17 75 16 58 14 34Z", x, [1, 0, Math.min(1, c[2] + 0.28)], k); // its lit side
    p.shape("M-4 84H4V92H-4Z", x, [1, 0, 0.5], k); p.shape("M-7 96C-7 88 7 88 7 96C8 106 -7 107 -7 96Z", x, [1, 0, 0.72], k);
    p.shape("M-8 97C-9 109 9 110 8 97C6 101 -2 103 -8 97Z", x, dark, k);
    more(c);
  };
  // under the board: the conductor with cap and lamp, two people saying goodbye
  p.box(1000, 0, 5, 138, mid); p.dot(1002, 130, 21, dark); p.dot(1002, 130, 18, [1, 1, 1]);
  p.box(1096, 0, 5, 120, mid); p.box(1306, 0, 5, 120, mid); p.box(1086, 98, 234, 44, [1, 0.12, 0]); p.box(1089, 101, 228, 38, [1, 0.55, 0]); p.shape(HAMBURG, 1104, [1, 1, 1], 1.02, 111);
  coat(1054, 0.98, [1, 0, 0.16], () => { p.shape("M-11 100H12C12 106 8 111 0 111C-8 111 -11 106 -11 100Z", 1054, dark, 0.98); p.box(1045, 98, 19, 2.6, [1, 0.5, 0.9]); p.shape("M12 74L25 46", 1054, [1, 0, 0.3], 0.98, 0, 6); p.box(1074, 32, 10, 13, dark); p.dot(1079, 38, 4.6, [1, 1, 1]); });
  coat(1206, 0.95, [1, 0, 0.62]); coat(1224, 0.86, [1, 0, 0.26]); p.shape("M0 74C10 80 18 78 26 70", 1203, [1, 0, 0.85], 0.95, 0, 6); p.box(1238, 0, 26, 24, [1, 0, 0.4]); p.box(1247, 24, 8, 3, dark);
  // one with a rucksack reading the board
  coat(600, 0.95, [1, 0, 0.44], () => p.shape("M-14 46C-28 48 -28 78 -13 80Z", 600, [1, 0, 0.2], 0.95));
  // the bench, the sleeper on the bench
  p.box(760, 22, 120, 5, pale); p.box(770, 0, 4, 24, dark); p.box(866, 0, 4, 24, dark); p.box(760, 46, 120, 4, mid); p.shape("M0 0C4 18 24 20 40 15C60 18 78 16 92 4V0Z", 768, [1, 0, 0.5], 1, 27); p.dot(774, 38, 8, [1, 0, 0.75]);
  // a trolley of mail, a child on a suitcase and the parent beside it
  p.box(1420, 12, 86, 5, mid); p.dot(1434, 7, 7, dark); p.dot(1492, 7, 7, dark); p.box(1424, 17, 34, 28, [1, 0, 0.35]); p.box(1460, 17, 40, 20, [1, 0, 0.55]); p.box(1468, 37, 26, 17, [1, 0, 0.28]); p.box(1508, 14, 3, 46, mid);
  coat(1640, 1.16, [1, 0, 0.3]); p.box(1668, 0, 32, 38, [1, 0, 0.52]); p.box(1680, 38, 8, 4, dark); p.shape("M-8 0C-9 20 -6 32 0 32C6 32 9 20 8 0Z", 1684, [1, 0, 0.72], 1, 38); p.dot(1684, 78, 8, [1, 0, 0.78]); p.shape("M-9 0C-9 13 9 13 9 0Z", 1684, [1, 0.1, 0.5], 1, 79); p.dot(1684, 93, 3, [1, 0.2, 0.9]);
  // the kiosk
  p.box(1800, 0, 170, 112, [1, 0, 0.24]); p.box(1812, 38, 146, 54, [1, 0.9, 0.9]); p.box(1794, 94, 182, 12, [1, 0, 0.7]); for (let x = 1794; x < 1976; x += 26) p.box(x, 94, 13, 12, [1, 0, 0.2]);
  for (let i = 0; i < 12; i++) p.box(1820 + i * 11, 38, 7, 10 + (i % 4) * 3, [1, 0.3, 0.3]); p.shape("M-13 0C-15 20 -10 30 0 30C10 30 15 20 13 0Z", 1890, [1, 0.1, 0.3], 1, 38); p.dot(1890, 76, 8.5, [1, 0.35, 0.6]);
}

/** Basel in the morning: the red cathedral over the Rhine, narrow houses, the old bridge. */
function rhine(p: Pen): void {
  const r = dice(17);
  for (let x = 0; x < W; x += 30) {
    const w = 26 + r() * 16, hill = 14 + 26 * Math.exp(-(((x - 700) / 420) ** 2)), h = hill + 18 + r() * 18;
    const face: Ink = [1, 0, 0.5 + r() * 0.5];
    p.box(x, 0, w, h, face); p.shape(`M-2 0H${w + 2}L${w / 2} ${12 + r() * 8}Z`, x, [1, 0, 0.16 + r() * 0.1], 1, h);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) p.box(x + 4 + i * 9, hill + 4 + j * 11, 4, 6.5, [1, 0.12, 0.08]);
    p.box(x, 0, w, hill - 4, [1, 0, 0.2]);
  }
  for (let x = 0; x < W; x += 16) p.dot(x, 6 + 8 * Math.exp(-(((x - 700) / 420) ** 2)), 9 + r() * 7, [1, 0, 0.1]);
  // the cathedral: a patterned roof and two towers that are not quite the same
  const stone: Ink = [1, 0.3, 0.55], shade: Ink = [1, 0.3, 0.3];
  p.box(700, 40, 150, 30, stone); p.shape("M-4 0H154L142 24H6Z", 700, [1, 0.6, 0.35], 1, 70); for (let i = 0; i < 9; i++) p.shape("M0 0L8 9L0 18L-8 9Z", 714 + i * 15, [1, 0.6, 0.75], 1, 73); for (let i = 0; i < 7; i++) p.shape("M0 0V12Q4 18 8 12V0Z", 712 + i * 20, [1, 0.3, 0.02], 1, 46);
  for (const [x, h] of [[664, 0], [628, 4]]) {
    p.box(x, 40, 27, 52 + h, stone); p.box(x, 40, 9, 52 + h, shade); p.shape("M0 0V14Q4 21 8 14V0Z", x + 10, [1, 0.3, 0.02], 1, 70); p.shape("M0 0V10Q3 15 6 10V0Z", x + 4, [1, 0.3, 0.05], 1, 48); p.shape("M0 0V10Q3 15 6 10V0Z", x + 16, [1, 0.3, 0.05], 1, 48);
    p.shape("M-1 0L8 8L5 34L13.500 58L22 34L19 8L28 0Z", x, stone, 1, 92 + h); p.shape("M-1 0L8 8L5 34L13.500 58L12 8Z", x, shade, 1, 92 + h);
    for (const q of [0, 27]) p.shape("M-3 0L0 16L3 0Z", x + q, shade, 1, 92 + h);
  }
  // the old bridge
  for (let i = 0; i < 6; i++) p.shape("M0 0H16V6C24 24 70 24 78 6V0H94V31H0Z", 1180 + i * 94, [1, 0, 0.62]); p.box(1170, 31, 584, 5, pale); p.box(1424, 34, 14, 22, [1, 0, 0.5]); p.shape("M-2 0H16L7 14Z", 1424, [1, 0.6, 0.5], 1, 56); for (let x = 1200; x < 1750; x += 78) { p.box(x, 34, 1.6, 20, dark); p.dot(x + 0.8, 55, 2.6, mid); }
}

/** Foothills: firs, steep roofs with snow on them, a small white church. */
function village(p: Pen): void {
  const r = dice(8848);
  for (let x = -4; x < W; x += 11 + r() * 13) { const h = 26 + r() * 40, w = h * 0.36; for (let j = 0; j < 4; j++) p.shape(`M${-w * (1 - j * 0.21)} 0L0 ${h * 0.46}L${w * (1 - j * 0.21)} 0Q0 ${-h * 0.05} ${-w * (1 - j * 0.21)} 0Z`, x, j % 2 ? [1, 0, 0.2] : dark, 1, j * h * 0.2); }
  for (const [x, k] of [[260, 1], [330, 0.8], [402, 1.1], [760, 0.9], [1190, 1], [1262, 0.84], [1330, 1.04], [1396, 0.8], [1840, 0.96]]) {
    p.box(x, 0, 58 * k, 27 * k, [1, 0, 0.44]); p.box(x, 0, 58 * k, 10 * k, [1, 0, 0.7]); p.shape("M-9 0L29 27L67 0L62 -3L29 20L-4 -3Z", x, [1, 0, 1], k, 27 * k); p.shape("M0 0L29 20L58 0Z", x, [1, 0, 0.36], k, 26 * k);
    for (let i = 0; i < 3; i++) p.box(x + (8 + i * 17) * k, 13 * k, 7 * k, 8 * k, r() < 0.75 ? lit : [1, 0, 0.1]); p.box(x + 42 * k, 42 * k, 6 * k, 12 * k, mid);
  }
  p.box(1100, 0, 20, 62, [1, 0, 0.95]); p.box(1100, 0, 7, 62, [1, 0, 0.6]); p.dot(1110, 52, 4.5, [1, 0.4, 0.3]); p.shape("M-3 0H23C25 14 14 16 11.500 26L10 42L8.500 26C6 16 -5 14 -3 0Z", 1100, [1, 0, 0.24], 1, 62); p.box(1120, 0, 50, 27, [1, 0, 0.86]); p.shape("M0 0H54L46 20H0Z", 1120, [1, 0, 1], 1, 27); for (let i = 0; i < 3; i++) p.box(1128 + i * 13, 9, 4, 11, lit);
}

let image: SkImage | null = null;
export function landscape(): SkImage | null {
  if (image) return image;
  const surface = Skia.Surface.Make(W, H * STRIP.rows);
  if (!surface) return null;
  const canvas = surface.getCanvas();
  canvas.drawColor(Skia.Color("black"), BlendMode.Src);
  [spires, houses, bridge, country, hall, people, rhine, village].forEach((draw, row) => {
    canvas.save();
    canvas.translate(0, row * H);
    canvas.clipRect(Skia.XYWHRect(0, 0, W, H), 1, false);
    draw(pen(canvas));
    canvas.restore();
  });
  surface.flush();
  return (image = surface.makeImageSnapshot());
}
