// What the light does at a given hour. The sun is where it really stands at 50
// degrees north on that date, so winter light is low and the shadows are long.
// Night is lit by the moon and kept bright enough to read by.

const RAD = Math.PI / 180, LAT = 50 * RAD;

/** Sun at a UTC time: height in degrees, and the direction it shines from (x right, y down the page). */
export function sun(t) {
  const d = (t - Date.UTC(2000, 0, 1, 12)) / 864e5;
  const g = (357.529 + 0.98560028 * d) * RAD, q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD, e = 23.436 * RAD;
  const decl = Math.asin(Math.sin(e) * Math.sin(L));
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const gmst = (18.697374558 + 24.06570982441908 * d) * 15 * RAD;
  const H = gmst - ra;
  const alt = Math.asin(Math.sin(LAT) * Math.sin(decl) + Math.cos(LAT) * Math.cos(decl) * Math.cos(H));
  // azimuth from north, clockwise; north is up the page, where the mainland is
  const az = Math.atan2(-Math.sin(H), Math.tan(decl) * Math.cos(LAT) - Math.sin(LAT) * Math.cos(H));
  return { alt: alt / RAD, x: Math.sin(az), y: -Math.cos(az) };
}

// [height of the sun, colour of its light, colour of the sky's light, sky seen in the water]
const STEPS = [
  [-14, [0.46, 0.56, 0.74], [0.30, 0.38, 0.55], [0.36, 0.47, 0.66]],
  [-7,  [0.44, 0.50, 0.72], [0.40, 0.44, 0.66], [0.52, 0.52, 0.74]],
  [-1,  [0.80, 0.42, 0.40], [0.52, 0.50, 0.70], [0.98, 0.68, 0.66]],
  [4,   [1.10, 0.66, 0.36], [0.50, 0.54, 0.70], [1.00, 0.82, 0.68]],
  [12,  [1.06, 0.90, 0.70], [0.49, 0.56, 0.68], [0.86, 0.92, 0.94]],
  [30,  [1.00, 0.95, 0.86], [0.46, 0.55, 0.62], [0.80, 0.92, 0.96]],
  [62,  [0.98, 0.97, 0.92], [0.46, 0.55, 0.60], [0.78, 0.92, 0.96]],
];
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

export function light(t) {
  const s = sun(t);
  let i = 0;
  while (i < STEPS.length - 2 && s.alt > STEPS[i + 1][0]) i++;
  const [a, b] = [STEPS[i], STEPS[i + 1]];
  let k = Math.min(1, Math.max(0, (s.alt - a[0]) / (b[0] - a[0])));
  const night = Math.min(1, Math.max(0, (-s.alt - 5) / 5));
  // by night the moon takes over, from the other side
  const x = s.x * (1 - 2 * night), y = s.y * (1 - 2 * night);
  const n = Math.hypot(x, y) || 1;
  // slope of the light: 1 is long shadows, 0.35 is a high summer sun
  const low = Math.min(1, Math.max(0.42, 1.12 - Math.abs(s.alt) / 62));
  return { sun: mix(a[1], b[1], k), sky: mix(a[2], b[2], k), glass: mix(a[3], b[3], k), x: x / n, y: y / n, low, night, alt: s.alt };
}

/** Morning, day and so on, for sentences. */
export function partOfDay(t) {
  const s = sun(t);
  if (s.alt > 5) return "in daylight";
  if (s.alt > -6) return new Date(t).getUTCHours() < 12 ? "at first light" : "at dusk";
  return "in the dark";
}
export const isLight = (t) => sun(t).alt > -4;
