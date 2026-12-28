// Everything that is drawn in this flow, as plates for the press. A card is 300 by 400, with a white edge and its name under the picture.
import type { SkFont } from "@shopify/react-native-skia";
import { BARE, BLUE, BOTH, RED, type Ink, type Press } from "./press";

export type PrintId = "swim" | "tram" | "lemon" | "dog";
export type Fonts = { stamp: (size: number) => SkFont; hand: (size: number) => SkFont };
const ART = "M14 14H286V366H14Z";
const skin: Ink = { r: 0.36, b: 0 }, wood: Ink = { r: 0.5, b: 0.62 };

/** Your words as large as they fit: measured, because twelve W are not twelve i. */
function words(p: Press, text: string, fonts: Fonts, ink: Ink, y = 66): void {
  const wide = fonts.stamp(100).getTextWidth(text) || 1, size = Math.min(50, (24400 / wide));
  p.text(text, 28, y - (50 - size) * 0.36, fonts.stamp(size), ink);
}

function swim(p: Press): void {
  p.fade(ART, "r", [0, 60, 0.03], [0, 196, 0.62]);
  p.dot(214, 158, 46, RED);
  // the far shore, with a steeple and somebody's bathing hut
  p.path("M0 186C30 172 52 176 74 170L78 150L82 170C104 164 128 176 150 178C186 172 232 180 300 168V200H0Z", { b: 0.52, r: 0.3 });
  p.path("M0 190C70 184 210 190 300 184V210H0Z", { b: 0.85, r: 0.3 });
  // the sea, darker towards you
  p.path("M0 196H300V380H0Z", BLUE);
  p.fade("M0 292H300V380H0Z", "r", [0, 292, 0], [0, 372, 0.72]);
  for (const [x, y, w] of [[172, 200, 84], [184, 206, 34]]) p.path(`M${x} ${y}q${w / 4} -3 ${w / 2} 0t${w / 2} 0`, RED, 2.8);
  for (const [x, y, w] of [[22, 204, 40], [96, 206, 34], [30, 226, 26], [250, 236, 40], [104, 224, 22]]) p.path(`M${x} ${y}q${w / 4} -4 ${w / 2} 0t${w / 2} 0`, { b: 0.35 }, 2);
  // two swans
  for (const [x, y, k] of [[52, 206, 1], [84, 209, 0.78]]) p.move(x, y, 0, k, () => { p.path("M-15 1C-17 -8 -7 -11 0 -9C6 -8 9 -8 10 -13C11 -18 6 -19 6 -24C6 -30 15 -30 16 -24L20 -22L15 -21C14 -15 17 -8 13 -2C10 3 -11 4 -15 1Z", BARE); p.path("M-10 -3C-4 -7 2 -6 6 -3", { b: 0.5 }, 1.4); });
  // the man in the kayak, very surprised
  p.move(250, 219, -3, 0.96, () => { p.path("M-28 0C-12 6 14 6 30 -2C22 8 -18 11 -28 0Z", RED); p.path("M-6 1C-7 -9 -3 -13 1 -13S8 -9 7 1Z", BOTH); p.dot(1, -18, 5, { r: 0.3, b: 0 }); p.path("M-4 -20A5 5 0 0 1 6 -20Z", BOTH); p.path("M-19 -14L20 -3", BARE, 2); p.path("M-24 -18L-17 -11M18 -6L25 0", BARE, 4.6); });
  // the swimmer: wake, kick, back, arm, head
  p.path("M14 268C50 262 80 268 104 276C74 276 44 284 14 296Z", { b: 0.3, r: 0 });
  p.path("M14 280C46 274 70 276 92 281C66 283 40 290 14 304Z", BARE);
  for (const [x, y, r] of [[36, 252, 4], [48, 243, 6], [60, 252, 7], [28, 262, 5], [70, 243, 3.4], [54, 232, 2.6], [40, 234, 2], [66, 262, 6]]) p.dot(x, y, r, BARE);
  p.path("M46 272C52 262 60 258 72 264L80 272Z", skin);
  p.path("M66 282C78 258 110 243 142 243C166 243 184 254 194 282Z", skin);
  p.path("M96 252C104 262 108 272 109 284H132C130 268 126 254 119 246Z", RED); p.path("M150 243C158 254 162 268 163 284H174C174 268 168 254 160 245Z", RED);
  p.path("M70 280C84 262 104 252 124 249", { r: 0.85, b: 0 }, 2);
  p.path("M190 256C196 234 222 226 238 240C250 252 248 272 236 282H194Z", { r: 0.34, b: 0 });
  p.path("M186 262C184 238 206 224 224 230C236 234 243 242 244 251C226 246 214 256 210 280H190Z", RED); p.path("M196 246C202 238 212 234 222 236", BARE, 3);
  p.path("M206 262L246 254", BOTH, 3); p.path("M232 252C238 249 246 250 247 255C247 261 238 263 233 260Z", BOTH); p.path("M239 268C243 267 246 268 247 270", BOTH, 2.4);
  p.path("M128 262C126 236 132 206 146 188C152 180 164 178 172 185L252 252C260 260 254 270 244 266C238 263 234 260 228 256L166 212C158 224 156 242 158 262Z", { r: 0.44, b: 0 });
  p.path("M134 256C133 234 139 211 151 195", { r: 0.95, b: 0 }, 2.4); p.path("M172 190L248 254", { r: 0, b: 0 }, 2.2); p.path("M244 256L256 264M240 258L250 267", { r: 0.95, b: 0 }, 1.6);
  for (const [x, y, r] of [[262, 246, 3], [270, 256, 4], [258, 236, 2], [274, 244, 2]]) p.dot(x, y, r, BARE);
  // the wave in front of them
  p.path("M14 288C40 276 62 286 84 280S124 288 146 280S190 288 212 278S262 284 286 270V318H14Z", BLUE);
  p.path("M14 288C40 276 62 286 84 280S124 288 146 280S190 288 212 278S262 284 286 270", BARE, 5);
  p.path("M150 292C180 286 214 294 244 288M30 300C60 294 84 302 112 296", { b: 0.25 }, 2.6);
  p.path("M0 316C34 304 60 318 96 310S160 320 196 310S262 318 300 306", { r: 0, b: 0.2 }, 4);
  p.path("M0 342C40 330 76 344 112 334S184 346 220 336S270 340 300 332", { r: 0.2, b: 0.45 }, 4.4);
}

function tram(p: Press): void {
  p.path(ART, BLUE); p.fade(ART, "r", [0, 120, 0], [0, 250, 0.8]);
  p.dot(244, 104, 15, BARE); p.dot(238, 100, 13, { r: 0, b: 1 });
  for (const [x, y] of [[36, 96], [62, 118], [96, 90], [186, 92], [210, 118], [270, 132], [150, 84]]) p.dot(x, y, 1.6, BARE);
  // the street on both sides, running away from you
  p.path("M0 104L30 104V88H42V104L58 128V148L84 158V176L104 184V270H0Z", BOTH); p.path("M300 84L268 100V80H256V108L238 126V150L214 162V178L196 186V270H300Z", BOTH);
  for (const [x, y, w, h, on] of [[20, 130, 13, 22, 1], [40, 140, 11, 18, 0], [20, 172, 13, 24, 0], [40, 178, 11, 20, 1], [64, 164, 8, 14, 1], [64, 192, 8, 15, 0], [88, 190, 6, 11, 1], [20, 214, 34, 30, 2], [262, 124, 14, 24, 0], [243, 138, 11, 19, 1], [262, 168, 14, 25, 1], [243, 176, 11, 20, 1], [222, 176, 8, 14, 0], [222, 200, 8, 14, 1], [204, 196, 6, 10, 1], [246, 214, 34, 30, 2]] as const)
    p.path(`M${x} ${y}h${w}v${h}h${-w}Z`, on === 1 ? { r: 0.42, b: 0 } : on ? { r: 0, b: 0 } : { r: 0.35, b: 0.9 });
  p.path("M20 214h34v8q-4 5 -8.500 0t-8.500 0t-8.500 0t-8.500 0ZM246 214h34v8q-4 5 -8.500 0t-8.500 0t-8.500 0t-8.500 0Z", RED); p.path("M37 224v20M263 224v20", BOTH, 2);
  // wet cobbles and the rails
  p.path("M0 262L300 262V380H0Z", { b: 1, r: 0.66 });
  for (let j = 0; j < 7; j++) for (let i = 0; i < 9 - j * 0.4; i++) { const y = 276 + j * j * 1.5 + j * 6.4, w = 13 + j * 4; p.path(`M${150 + (i - 4) * w * 1.65 + (j % 2) * w * 0.8} ${y}h${w}`, { b: 0.72, r: 0.3 }, 1.5); }
  p.path("M122 296L56 380M178 296L244 380", BARE, 4); p.path("M122 296L56 380M178 296L244 380", { b: 0.4 }, 1.2);
  p.fade("M84 304L20 380H132L112 304Z", "r", [98, 304, 0], [98, 372, 0.6]); p.fade("M84 304L20 380H132L112 304Z", "b", [98, 304, 0.05], [98, 370, 0.95]);
  p.fade("M216 304L280 380H168L188 304Z", "r", [202, 304, 0], [202, 372, 0.6]); p.fade("M216 304L280 380H168L188 304Z", "b", [202, 304, 0.05], [202, 370, 0.95]);
  // wires and the arm that drinks from them
  p.path("M150 86V120M14 92L150 118L286 72", BARE, 1.6); p.path("M126 122H174M134 132L128 122M166 132L172 122M150 144L134 132M150 144L166 132", BARE, 2.6);
  // the tram
  p.path("M66 306H234L226 320H74Z", BOTH); p.path("M82 146H218C230 146 236 156 236 168V292C236 304 230 310 220 310H80C70 310 64 304 64 292V168C64 156 70 146 82 146Z", RED);
  p.path("M82 146H218C230 146 236 156 236 168V176H64V168C64 156 70 146 82 146Z", { r: 0.18, b: 0 });
  p.box(96, 152, 108, 20, BOTH, 4); p.path("M64 236H236V244H64Z", BARE); p.fade("M208 176H236V310H208Z", "b", [208, 0, 0], [238, 0, 0.7]);
  p.path("M76 182H224V230H76Z", BOTH); p.path("M80 186H147V226H80Z", { r: 0.12, b: 0 }); p.path("M153 186H220V226H153Z", { r: 0.12, b: 0 });
  // the driver, and somebody asleep against the glass
  p.path("M88 226C88 212 96 208 106 208S124 212 124 226Z", BLUE); p.dot(106, 199, 8.500, skin); p.path("M96 197C96 188 116 188 117 196L122 198H96Z", BLUE); p.path("M102 201h.1M110 201h.1", BOTH, 2.2); p.path("M103 205q4 3 7 0", BOTH, 1.3);
  p.path("M182 226C184 212 194 206 204 208C214 210 219 216 220 226Z", { r: 1, b: 0.5 }); p.move(207, 200, 24, 1, () => { p.dot(0, 0, 8.500, skin); p.path("M-9 1C-12 -12 10 -14 9.500 2C5 -3 -3 -5 -9 1Z", BOTH); p.path("M-4 3q2 1.500 3.500 0M2 3q2 1.500 3.500 0", BOTH, 1.2); });
  p.path("M160 190L170 190L158 208V194Z", BARE); p.path("M84 190L98 190L84 214Z", BARE);
  for (const x of [92, 208]) { p.dot(x, 268, 15, BOTH); p.dot(x, 268, 12, BARE); p.dot(x, 268, 12, { r: 0.12 }, 2); }
  p.path("M126 262H174M126 270H174M126 278H174", BOTH, 3); p.path("M110 300H190", BARE, 4);
}

function lemon(p: Press): void {
  p.path(ART, RED); p.fade(ART, "b", [0, 90, 0], [0, 330, 0.36]);
  // striped awning shade behind, then the crate
  p.path("M14 168L286 152V192L14 206Z", { r: 1, b: 0.5 });
  const one = (x: number, y: number, a: number, k: number, leaf = false): void => p.move(x, y, a, k, () => {
    p.path("M-60 8C-52 -5 -44 -36 2 -38C46 -38 52 -6 67 3C74 7 68 13 62 16C48 30 40 52 2 52C-44 52 -46 18 -58 13Z", BOTH);
    p.path("M-62 2C-52 -5 -46 -42 0 -44C44 -44 50 -12 65 -3C72 1 66 7 60 10C46 24 38 44 0 44C-46 44 -48 12 -60 7Z", BARE);
    p.inside("M-62 2C-52 -5 -46 -42 0 -44C44 -44 50 -12 65 -3C72 1 66 7 60 10C46 24 38 44 0 44C-46 44 -48 12 -60 7Z", () => {
      p.path("M-70 60V2C-44 26 24 30 66 -30L80 -8V60Z", { r: 0.3, b: 0 }); p.path("M-60 60V18C-30 42 30 42 72 0V60Z", { r: 0.62, b: 0 });
      for (const [u, v] of [[-30, -16], [-14, -28], [-8, -8], [10, -20], [28, -12], [22, 4], [-22, 6], [4, 12], [40, -2], [-40, 0], [30, -28]]) p.dot(u, v, 1.5, { r: 0.5, b: 0 });
      p.path("M-34 -20C-26 -32 -10 -36 4 -36", BARE, 5);
    });
    if (leaf) { p.path("M-58 2C-88 -8 -92 -38 -78 -54C-56 -46 -46 -22 -58 2Z", BLUE); p.path("M-59 0C-66 -18 -72 -34 -76 -48M-64 -14L-77 -18M-67 -24L-58 -30", BARE, 1.7); }
  });
  one(100, 166, -18, 0.86, true); one(206, 160, 14, 0.88); one(150, 178, 4, 0.8);
  one(60, 222, 12, 0.84); one(240, 216, -24, 0.86, true);
  // one still in its paper, the way they travel
  p.path("M104 226C100 196 124 182 150 184C178 184 200 200 196 230C194 262 170 270 150 270C126 270 106 258 104 226Z", BLUE);
  p.path("M118 214C126 200 138 206 150 226C160 204 174 200 184 212M150 226C140 236 132 250 130 264M150 226C162 238 168 250 170 264M150 226L150 262", { b: 0.25, r: 0 }, 2.6); p.path("M138 190L150 226L164 188L156 176L148 184L142 174Z", { b: 0.55, r: 0 });
  // and one cut open
  p.dot(232, 276, 41, BOTH); p.dot(230, 272, 40, { r: 0.5, b: 0 }); p.dot(230, 272, 36, BARE);
  for (let i = 0; i < 9; i++) p.move(230, 272, i * 40, 1, () => p.path("M0 -5C-9 -15 -11 -27 -7 -31C-3 -33 3 -33 7 -31C11 -27 9 -15 0 -5Z", { r: 0.3, b: 0 }));
  one(96, 284, -6, 0.98);
  // the crate
  p.path("M14 306H286V366H14Z", BOTH); p.path("M14 310L286 306V330L14 333Z", { r: 0.28, b: 0.34 }); p.path("M14 341L286 338V362L14 366Z", { r: 0.28, b: 0.34 });
  p.path("M30 317C80 313 120 323 170 316S250 317 280 313M20 351C70 347 130 357 190 349S260 353 282 349", { b: 0.85, r: 0.3 }, 1.6);
  p.path("M36 304H58V366H36ZM244 304H266V366H244Z", wood); for (const x of [47, 255]) for (const y of [319, 352]) p.dot(x, y, 2.6, BOTH);
}

function dog(p: Press): void {
  p.fade(ART, "r", [0, 40, 0.05], [0, 340, 0.8]);
  p.dot(150, 208, 112, { r: 1, b: 0 });
  // shoulders, all tufts
  p.path("M36 380L44 344L34 346L54 314L46 314L78 284L74 276L110 262H192L226 276L222 284L252 312L246 314L264 344L256 344L266 380Z", BLUE);
  p.path("M60 330l-8 24M80 306l-10 28M232 308l10 26M246 334l8 20M96 330l-6 30M206 328l8 32", { b: 0.35 }, 3);
  // ears: one up, one that never got up
  p.path("M92 156L78 92L88 98L98 82L132 128Z", BLUE); p.path("M96 142L90 106L114 128Z", { r: 0.8, b: 0.4 });
  p.path("M196 130C214 104 246 104 260 126L252 126L262 156L250 150L246 176L236 162L222 172L208 158Z", BOTH);
  // the head
  p.path("M88 162C90 126 122 108 152 108C186 108 214 128 214 164L224 176L212 182L222 206L206 206L208 232L192 226L184 256L170 244L152 264L136 244L118 256L112 228L94 232L98 206L80 208L92 184L78 178Z", BLUE);
  // pale brows, muzzle and beard, cut out of the paper
  p.path("M104 154L112 134L118 144L128 128L132 142L144 134L142 158L126 154Z", BARE); p.path("M160 158L158 134L170 142L174 128L184 144L190 134L198 156L178 154Z", BARE);
  p.path("M150 164C162 164 172 178 176 194L196 200L188 208L200 222L184 222L186 242L172 236L166 256L152 246L138 258L132 238L116 244L118 222L102 224L112 208L104 200L126 194C130 178 140 164 150 164Z", BARE);
  p.path("M126 206l-12 6M128 216l-8 12M176 206l12 6M174 216l8 12M140 232l-4 12M164 232l4 12", { b: 0.6 }, 2);
  // eyes that have seen the biscuit
  for (const x of [125, 177]) { p.dot(x, 168, 10.500, BOTH); p.dot(x + 1, 166, 9, { r: 0.8, b: 0.9 }); p.dot(x + 3.500, 163, 3.200, BARE); p.path(`M${x - 11} 163q11 -11 22 0`, BOTH, 3); }
  p.path("M134 186C134 176 168 176 168 186C168 196 158 202 151 202S134 196 134 186Z", BOTH); p.path("M141 184q5 -4 11 -3", BARE, 2.4);
  p.path("M151 202V212M151 212C144 222 134 222 128 214M151 212C158 222 168 222 174 214", BOTH, 3);
  p.path("M142 218H164C166 236 162 248 153 248S140 236 142 218Z", RED); p.path("M153 222V238", { b: 0.5 }, 2);
  p.path("M92 128l10 -6M202 122l10 8M84 190l12 -4M206 190l12 6M150 116v12M136 118l3 10M166 118l-3 10", { b: 0.35 }, 2.4);
  // the scarf
  p.path("M88 270C120 288 184 288 214 268L224 288C186 308 116 308 78 290Z", RED); p.path("M136 298L176 296L188 344L156 326L132 346Z", RED); p.path("M96 280l6 14M122 288l3 14M184 288l4 12M206 280l6 10M148 306l2 14M166 304l6 18", BARE, 3.4);
}

export function print(p: Press, id: PrintId, name: string, text: string, fonts: Fonts): void {
  p.cut("M0 0H300V400H0Z");
  p.inside(ART, () => {
    ({ swim, tram, lemon, dog })[id](p);
    words(p, text, fonts, id === "swim" || id === "dog" ? BOTH : BARE, 68);
  });
  p.text(name, 16, 387, fonts.hand(15), BLUE);
}

/** Size in units of each piece that is cut out, so that the paper behind it shows. */
export const SIZE = { box: [240, 420], van: [220, 130], bag: [300, 340], stamp: [62, 76], mark: [90, 90] } as const;

/** The pillar box. The card goes in at SLOT: what is lower than that is in front of it. */
export const SLOT = 131;
export function box(p: Press): void {
  p.cut("M22 420V396H30V110H20V88C24 40 70 20 120 20S216 40 220 88V110H210V396H218V420Z"); p.cut("M106 24V8H134V24Z");
  p.path("M106 24V12Q120 4 134 12V24Z", RED); p.path("M20 88C24 40 70 20 120 20S216 40 220 88Z", RED); p.path("M36 70C54 42 84 32 112 30", BARE, 5);
  p.path("M20 86H220V110H20Z", RED); p.path("M24 86H216", BOTH, 2.6); p.path("M30 110H210V396H30Z", RED); p.path("M30 110H210V120H30Z", BOTH);
  p.fade("M150 20C196 26 217 50 220 88V110H210V396H150Z", "b", [146, 0, 0], [214, 0, 0.85]); p.fade("M30 120H60V396H30Z", "b", [30, 0, 0.55], [60, 0, 0]);
  p.path("M72 206V386", { r: 0.3, b: 0 }, 5);
  // the mouth: a hood, the dark, and a lip that catches the light
  p.path("M46 126Q120 114 194 126V131H46Z", RED); p.box(46, 124, 148, 30, BOTH, 5); p.path("M42 153H198V166Q120 172 42 166Z", RED); p.path("M44 154H196", BARE, 4); p.path("M46 167Q120 173 194 167", BOTH, 2.4);
  // the plate with the times, the horn, the door and its lock
  p.box(80, 184, 80, 62, BOTH, 5); p.box(83, 187, 74, 56, BARE, 3); p.path("M92 200H148M92 210H134M92 232H126", { b: 0.9 }, 3); p.box(92, 216, 40, 9, RED, 1);
  p.path("M46 262H194V380H46Z", { r: 0, b: 0 }, 2.6); p.path("M46 262H194V380H46Z", { r: 1, b: 1 }, 1.4); p.dot(180, 320, 7, BOTH); p.dot(180, 320, 4.6, BARE); p.path("M180 320v5", BOTH, 2.4);
  p.path("M98 336C82 336 76 322 84 312C94 300 118 302 122 316C126 330 108 340 98 330C92 322 104 314 110 320M120 312L152 290L160 306L122 320", BARE, 5);
  p.path("M22 396H218V420H22Z", BOTH); p.path("M30 396H210", { r: 1, b: 0.4 }, 3);
}
/** The wall behind it, as large as the screen: plain paper as far down as `from`, where the words are, and pavement from `floor`. */
export function wall(p: Press, w: number, h: number, from: number, floor: number): void {
  p.cut(`M0 0H${w}V${h}H0Z`);
  p.fade(`M0 ${from}H${w}V${floor}H0Z`, "b", [0, from, 0], [0, floor, 0.36]);
  for (let j = 0, y = from + 34; y < floor - 12; j++, y += 15) for (let i = -1; i * 50 < w; i++) {
    const luck = Math.abs(Math.sin(i * 12.9 + j * 78.2) * 43758.5) % 1, near = Math.abs((i * 50 + 25) / w - 0.5);
    if (luck < 0.1 + near * 0.55) p.path(`M${i * 50 + (j % 2) * 25 + 3} ${y}h44v10h-44Z`, { b: 0.3 + luck * 0.6 });
  }
  p.path(`M0 ${floor}H${w}V${h}H0Z`, { b: 0.6, r: 0 }); p.path(`M0 ${floor}H${w}`, BOTH, 3);
  for (let i = 0; i < 6; i++) p.path(`M${w / 2 + (i - 2.5) * 74} ${floor}L${w / 2 + (i - 2.5) * 96} ${h}`, BLUE, 1.8);
  p.path(`M${w / 2 - 60} ${floor + 10}C${w / 2} ${floor - 2} ${w * 0.86} ${floor} ${w} ${floor + 12}V${floor + 40}H${w / 2 - 60}Z`, { b: 1, r: 0.3 });
}
/** It comes at half past five. */
export function van(p: Press): void {
  p.cut("M10 104V30Q10 16 24 16H148Q158 16 164 24L186 58L206 66Q212 70 212 78V108H196A19 19 0 0 1 158 108H72A19 19 0 0 1 34 108H10Z"); p.cut("M53 88A19 19 0 1 0 53.100 88ZM177 88A19 19 0 1 0 177.100 88Z");
  p.path("M10 104V30Q10 16 24 16H148Q158 16 164 24L186 58L206 66Q212 70 212 78V108H10Z", BLUE); p.path("M10 74H212V88H10Z", RED); p.path("M134 26H150Q155 26 158 31L174 58H134Z", BARE); p.path("M150 58C150 48 154 44 160 46C166 48 168 52 168 58Z", BOTH); p.dot(156, 40, 6, skin); p.path("M149 38C150 31 162 31 163 38Z", RED);
  p.path("M50 54C38 54 34 44 40 37C48 28 64 30 66 40C68 50 56 56 50 49C46 43 54 38 58 42M64 37L88 24L93 36L66 43", BARE, 3.4); p.path("M126 22V104M182 76V104", BOTH, 2);
  p.dot(208, 82, 4.500, BARE); p.path("M12 100H212V108H12Z", BOTH);
  for (const x of [53, 177]) { p.dot(x, 107, 19, BOTH); p.dot(x, 107, 9, { r: 0, b: 0.4 }); p.dot(x, 107, 3, BOTH); }
}
/** A canvas bag. The card stands behind HEM. */
export const HEM = 118;
export function bag(p: Press): void {
  p.cut("M70 120C74 30 104 8 150 8S226 30 230 120H212C208 48 190 26 150 26S92 48 88 120Z"); p.cut("M24 96H276L292 340H8Z");
  p.path("M70 120C74 30 104 8 150 8S226 30 230 120H212C208 48 190 26 150 26S92 48 88 120Z", { r: 1, b: 0.55 }); p.path("M79 112C84 38 108 17 150 17S216 38 221 112", BARE, 1.600);
  p.path("M24 96H276L278 122H22Z", BOTH);
  p.path("M20 118H280L292 340H8Z", BLUE); p.fade("M190 118H280L292 340H190Z", "r", [190, 0, 0], [290, 0, 0.75]); p.path("M20 118H280L281 132H19Z", { r: 0, b: 0.45 }); p.path("M22 125H278", BLUE, 1.800);
  // an outside pocket with somebody's life in it
  p.path("M58 206H168L172 312H54Z", { r: 0.5, b: 1 }); p.path("M58 206H168L168.600 220H57.400Z", BARE); p.path("M62 226L59 306H167L164 226", { b: 0.3 }, 1.800);
  p.path("M78 206V178L86 168L94 178V206Z", RED); p.path("M78 180h16", BOTH, 2); p.path("M108 206V186H142V206Z", BARE); p.path("M114 192h22M114 198h14", BLUE, 2);
  p.path("M198 118H222V196H198Z", RED); p.path("M202 122V192M218 122V192", BARE, 1.500); p.box(192, 182, 36, 28, BOTH, 4); p.box(198, 188, 24, 16, BARE, 2); p.path("M210 184V206", BOTH, 3);
  p.dot(236, 262, 21, RED); p.dot(236, 262, 21, BARE, 2); p.path("M225 266C230 250 244 250 247 262C242 262 242 268 246 272Z", BARE);
}
/** The table you write at: planks, a coffee gone cold and a pen, down where your thumb is. */
export function table(p: Press, w: number, h: number, low: number): void {
  p.cut(`M0 0H${w}V${h}H0Z`); p.path(`M0 0H${w}V${h}H0Z`, BLUE);
  for (let j = 0, y = 46; y < h; j++, y += 92) {
    p.path(`M0 ${y}H${w}`, { r: 0.75 }, 2.6); p.path(`M${(j * 211) % w} ${y}v92`, { r: 0.75 }, 2.6);
    for (let i = 0; i < 5; i++) { const x = (i * 137 + j * 83) % w - 40, l = 90 + ((i * 53 + j * 31) % 90), v = y + 14 + i * 16; p.path(`M${x} ${v}q${l / 4} ${i % 2 ? 7 : -7} ${l / 2} 0t${l / 2} 0`, { r: 0.42 }, 1.6); }
  }
  p.move(w - 34, low, 0, 1, () => { p.dot(7, 9, 50, { r: 0.8 }); p.path("M-40 -24C-62 -40 -72 -14 -48 4", BLUE, 14); p.path("M-40 -24C-62 -40 -72 -14 -48 4", BARE, 9); p.dot(0, 0, 48, BARE); p.dot(0, 0, 48, BLUE, 2.4); p.dot(0, 0, 36, BLUE); p.dot(0, 1, 32, BOTH); p.path("M-22 -10C-16 -22 0 -26 12 -22", { r: 1, b: 0.5 }, 3); });
  p.move(24, low + 26, -11, 1.15, () => { p.path("M4 8H128L146 14L128 21H4Z", { r: 0.8 }); p.path("M0 0H124V12H0Z", RED); p.path("M124 0L144 6L124 12Z", BARE); p.path("M137 4L146 6L137 8.500Z", BOTH); p.path("M6 3H84", BARE, 2); p.path("M96 0V12M102 0V12", BOTH, 2); });
}
/** The stamp, with its bitten edge, and the postmark, which is only ink: it takes the card's own paper. */
export function stamp(p: Press, fonts: Fonts): void {
  p.cut("M1 1H61V75H1Z");
  for (let i = 0; i < 9; i++) for (const x of [1, 61]) p.move(x, 1 + i * 9.25, 0, 1, () => p.bite(0, 0, 2.7));
  for (let i = 1; i < 7; i++) for (const y of [1, 75]) p.bite(1 + i * 8.6, y, 2.7);
  p.path("M5 5H57V71H5Z", RED); p.path("M5 46H57V71H5Z", BLUE); p.path("M10 48C16 26 32 18 50 24C42 30 41 40 48 50Z", BARE); p.path("M16 46C20 32 30 26 40 27", { b: 0.7 }, 1.800); p.dot(22, 20, 6, BARE); p.path("M8 53q6 -4 12 0t12 0t12 0t12 0", BARE, 2);
  p.text("2.90", 31 - fonts.stamp(11).getTextWidth("2.90") / 2, 67, fonts.stamp(11), BARE);
}
export function mark(p: Press, fonts: Fonts): void {
  p.dot(45, 45, 42, BOTH, 4); p.dot(45, 45, 35.5, BOTH, 1.6);
  for (const y of [22, 66]) p.path(`M26 ${y}c6 -5 12 5 19 0s12 5 19 0`, BOTH, 2.6);
  const centre = (w: string, y: number, size: number): void => p.text(w, 45 - fonts.stamp(size).getTextWidth(w) / 2, y, fonts.stamp(size), BOTH);
  centre("29.12", 44, 17); centre("17:30", 59, 12);
}
