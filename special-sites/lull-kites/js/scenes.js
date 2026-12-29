// Where everything hangs in the picture. x and y run from -1 to 1 across the window, a is the kite's share of it, angles in degrees.
const row = (kinds, h, aspect, y, down, gap = .15) => { // one row of cloth letters, centred
  const w = { L: .74, U: .92 }, tot = kinds.reduce((s, k) => s + w[k], 0) + gap * (kinds.length - 1); let x = -tot * h / aspect; const k = 2 * h / aspect;
  return kinds.map((c, i) => { const o = { h, x, y, down: down[i] }; x += (w[c] + gap) * k; return o; });
};
function word(aspect, tall) {
  const h = Math.min(tall ? .24 : .32, aspect * (tall ? .25 : .186));
  const baseline = (tall ? .41 : .30) - h;
  return row(["L", "U", "L", "L"], h, aspect, baseline, [-.47, -.50, -.46, -.52]).map((l, i) => ({
    ...l, y: l.y + h * [-.11, -.23, .14, -.04][i], roll: [6, -5, 7, -6][i], yaw: [12, 6, -9, -15][i], pitch: -6
  }));
}
export const letters = { wide: aspect => word(aspect, false), tall: aspect => word(aspect, true) };
const noon = { sun: [.42, .62, -.66], sunC: [1.55, 1.47, 1.32], sky: [.50, .72, 1.05], low: [.72, .70, .62], expo: 1.0 };
export const scenes = [
  { id: "hero", light: noon, letters },
  { id: "tern", wind: 1.5, light: { sun: [-.5, .28, -.80], sunC: [1.75, 1.10, .78], sky: [.62, .62, .86], low: [.95, .66, .55], expo: 1.0, line: [.25, .12, .2] },
    hero: { wide: { x: -0.53, y: 0.665, a: 0.2, yaw: 18, pitch: 28, roll: 14 }, tall: { x: -0.56, y: 0.63, a: 0.36, yaw: 14, pitch: 26, roll: 14 } },
    ground: { wide: { x: -.30, y: -.50, a: .15, yaw: 20, pitch: -74 }, tall: { x: -.55, y: -.34, a: .24, yaw: 20, pitch: -74 } },
    hold: { wide: { x: .16, y: .14, a: 1.12, yaw: -20, pitch: 30, roll: 10 }, tall: { x: .0, y: .12, a: .98, yaw: -14, pitch: 30, roll: 12 } },
    out: { wide: { x: .7, y: 4.6, a: 1.6, yaw: 20, pitch: 50, roll: 30 }, tall: { x: .5, y: 4.2, a: 1.4, yaw: 20, pitch: 50, roll: 30 } } },
  { id: "heron", wind: 2.5, light: { sun: [.55, .34, -.76], sunC: [1.7, 1.28, .88], sky: [.62, .72, .92], low: [.90, .78, .62], expo: 1.02, line: [.16, .2, .3] },
    hero: { wide: { x: 0.72, y: 0.38, a: 0.3, yaw: -22, pitch: 34, roll: -16 }, tall: { x: 0.51, y: 0.635, a: 0.41, yaw: -20, pitch: 34, roll: -18 } },
    ground: { wide: { x: .52, y: -.47, a: .20, yaw: -16, pitch: -76 }, tall: { x: .42, y: -.36, a: .34, yaw: -16, pitch: -76 } },
    from: { wide: { x: -1.2, y: -2.0, a: .7, yaw: 40, pitch: 60, roll: -30 }, tall: { x: -.9, y: -1.7, a: .7, yaw: 40, pitch: 60, roll: -30 } },
    hold: { wide: { x: -.12, y: .19, a: 1.18, yaw: 20, pitch: 38, roll: -10 }, tall: { x: 0, y: .10, a: 1.12, yaw: 16, pitch: 36, roll: -12 } },
    out: { wide: { x: -.9, y: 4.6, a: 1.9, yaw: -10, pitch: 30, roll: -36 }, tall: { x: -.6, y: 4.2, a: 1.6, yaw: -10, pitch: 30, roll: -36 } } },
  { id: "mol", wind: 3, light: { sun: [-.40, .72, -.56], sunC: [1.6, 1.52, 1.38], sky: [.46, .70, 1.10], low: [.62, .72, .85], expo: 1.02 },
    hero: { wide: { x: -0.04, y: -0.24, a: 0.104, yaw: 14, pitch: 16, roll: -12 }, tall: { x: 0.07, y: -0.115, a: 0.15, yaw: 14, pitch: 16, roll: -12 } },
    ground: { wide: { x: -.02, y: -.52, a: .10, yaw: 10, pitch: -70, roll: 20 }, tall: { x: -.1, y: -.38, a: .15, yaw: 10, pitch: -70, roll: 20 } },
    from: { wide: { x: 1.2, y: -2.0, a: .4, yaw: -40, pitch: 50, roll: 40 }, tall: { x: .9, y: -1.7, a: .4, yaw: -40, pitch: 50, roll: 40 } },
    hold: { wide: { x: .20, y: .20, a: .84, yaw: -22, pitch: 14, roll: 12 }, tall: { x: .04, y: .18, a: .72, yaw: -18, pitch: 14, roll: 10 } },
    out: { wide: { x: 1.1, y: 4.6, a: 1.2, yaw: 30, pitch: 40, roll: 50 }, tall: { x: .8, y: 4.2, a: 1.0, yaw: 30, pitch: 40, roll: 50 } } },
  { id: "skate", wind: 3, light: { sun: [.12, .56, -.82], sunC: [1.45, 1.40, 1.28], sky: [.66, .84, .98], low: [.80, .88, .92], expo: 1.0, line: [.1, .25, .32] },
    hero: { wide: { x: 0.48, y: -0.17, a: 0.33, yaw: -26, pitch: 30, roll: -10 }, tall: { x: 0.51, y: -0.14, a: 0.36, yaw: -24, pitch: 30, roll: -10 } },
    ground: { wide: { x: .30, y: -.50, a: .14, yaw: -26, pitch: -76, roll: 10 }, tall: { x: .72, y: -.40, a: .22, yaw: -26, pitch: -76, roll: 10 } },
    from: { wide: { x: -1.3, y: -1.9, a: .5, yaw: 40, pitch: 60, roll: -40 }, tall: { x: -.9, y: -1.7, a: .5, yaw: 40, pitch: 60, roll: -40 } },
    hold: { wide: { x: -.20, y: .29, a: .86, yaw: 24, pitch: 26, roll: -14 }, tall: { x: -.04, y: .20, a: .92, yaw: 18, pitch: 26, roll: -12 } },
    out: { wide: { x: -1.3, y: 4.6, a: 1.5, yaw: -20, pitch: 50, roll: -50 }, tall: { x: -.8, y: 4.2, a: 1.3, yaw: -20, pitch: 50, roll: -50 } } },
  { id: "dragon", wind: 4, light: { sun: [-.42, .40, -.80], sunC: [1.75, 1.35, .92], sky: [.50, .60, .80], low: [.62, .58, .56], expo: 1.08 },
    // a path of points: x, y, metres away
    hero: {
      wide: { a: 1, path: [[-.46, -.25, 12], [-.72, -.14, 13], [-.84, .07, 15], [-.73, .25, 16], [-.51, .19, 18], [-.34, .25, 20], [-.28, .53, 21], [-.12, .69, 22]] },
      tall: { a: 1, path: [[-.36, -.22, 18], [-.64, -.12, 19], [-.55, .08, 20], [-.26, .105, 21], [.08, .10, 22], [.44, .12, 23], [.78, .19, 24], [.95, .36, 25]] }
    },
    ground: { wide: { a: 1, path: [[-.22, -.52, 22], [-.10, -.49, 24], [.0, -.48, 26], [.08, -.47, 28], [.16, -.47, 30], [.22, -.46, 32], [.28, -.46, 34], [.34, -.455, 36]] }, tall: { a: 1, path: [[-.36, -.40, 24], [-.20, -.38, 25], [-.05, -.36, 27], [.06, -.355, 28], [.16, -.35, 30], [.24, -.345, 32], [.32, -.34, 34], [.40, -.335, 36]] } },
    from: { wide: { a: 1, path: [[1.4, -1.6, 9], [1.5, -1.7, 11], [1.6, -1.8, 13], [1.6, -1.9, 15], [1.6, -2, 17], [1.6, -2.1, 19], [1.6, -2.2, 22], [1.6, -2.3, 24]] }, tall: { a: 1, path: [[1.4, -1.6, 9], [1.5, -1.7, 11], [1.6, -1.8, 13], [1.6, -1.9, 15], [1.6, -2, 17], [1.6, -2.1, 19], [1.6, -2.2, 22], [1.6, -2.3, 24]] } },
    hold: { wide: { a: 1, path: [[.38, -.46, 7.2], [.74, -.40, 8.2], [.96, .10, 9.6], [.62, .66, 11], [.10, .52, 12], [-.28, .50, 13.5], [-.60, .70, 15.5], [-.90, .52, 18]] }, tall: { a: 1, path: [[-.06, -.06, 6.6], [.42, -.12, 7.6], [.66, .06, 8.8], [.20, .20, 9.6], [-.44, .17, 11], [-.74, .34, 13], [-.24, .50, 15], [.56, .46, 18]] } },
    out: { wide: { a: 1, path: [[.9, 2.2, 5], [.7, 2.0, 6], [.5, 1.9, 8], [.6, 1.9, 10], [.9, 1.8, 12], [1.1, 1.7, 14], [1.2, 1.6, 17], [1.4, 1.5, 20]] }, tall: { a: 1, path: [[.9, 2.2, 5], [.7, 2.0, 6], [.5, 1.9, 8], [.6, 1.9, 10], [.9, 1.8, 12], [1.1, 1.7, 14], [1.2, 1.6, 17], [1.4, 1.5, 20]] } } },
  { id: "box", wind: 5, light: { sun: [.50, .24, -.80], sunC: [1.9, 1.12, .52], sky: [.52, .66, .74], low: [1.0, .68, .38], expo: 1.04, line: [.2, .14, .12] },
    hero: { wide: { x: -0.87, y: 0.39, a: 0.115, yaw: 28, pitch: 14, roll: 16 }, tall: { x: -0.85, y: 0.025, a: 0.134, yaw: -24, pitch: 18, roll: -14 } },
    ground: { wide: { x: -.86, y: -.40, a: .13, yaw: 40, pitch: -80, roll: 30 }, tall: { x: -.84, y: -.40, a: .15, yaw: 40, pitch: -80, roll: 30 } },
    from: { wide: { x: -1.2, y: -2.0, a: .4, yaw: 120, pitch: 50, roll: 40 }, tall: { x: -.9, y: -1.7, a: .4, yaw: 120, pitch: 50, roll: 40 } },
    hold: { wide: { x: -.16, y: .08, a: .76, yaw: 26, pitch: 14, roll: 14 }, tall: { x: .02, y: .24, a: .74, yaw: 24, pitch: 20, roll: 12 } },
    out: { wide: { x: -.5, y: 4.6, a: 1.2, yaw: -60, pitch: 50, roll: 30 }, tall: { x: -.4, y: 4.2, a: 1.1, yaw: -60, pitch: 50, roll: 30 } } },
];
