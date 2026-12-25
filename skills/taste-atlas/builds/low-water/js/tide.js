// The sea at Varrow, an invented island.
//
// Real tides are a sum of slow waves, each driven by one motion of the moon or
// the sun. The speeds below are the real ones, and so are the positions of moon
// and sun, so springs come a day or two after a real full or new moon. The
// sizes (amp, metres) and delays (lag, degrees) belong to a place, and this
// place is made up. Never plan a real crossing with these numbers.
//
// All times are UTC. The island keeps one clock all year, as tide tables do.

export const HOUR = 3600e3;
export const DAY = 24 * HOUR;

const PARTS = [
  // name  speed in degrees an hour  size  delay
  { name: "M2", speed: 28.9841042, amp: 1.70, lag: 196 }, // the moon, twice a day
  { name: "S2", speed: 30.0,       amp: 0.58, lag: 214 }, // the sun, twice a day
  { name: "N2", speed: 28.4397295, amp: 0.30, lag: 178 }, // the moon, near and far
  { name: "K2", speed: 30.0821373, amp: 0.15, lag: 212 }, // moon and sun north and south
  { name: "K1", speed: 15.0410686, amp: 0.11, lag: 60 },  // once a day: one tide is higher
  { name: "O1", speed: 13.9430356, amp: 0.08, lag: 330 },
];

export const MEAN = 2.7;      // mean sea level, metres above the lowest sand
export const ROAD = 2.0;      // the lowest stone of the road
export const HIGHEST = 5.6;   // the sea has never been above this

const START = Date.UTC(2000, 0, 1, 12);

// Where moon and sun stand at START, as each part counts it (degrees).
const PHASE0 = (() => {
  const s = 218.3165, h = 280.4661, p = 83.3532; // mean longitudes at J2000
  const T = 180;                                 // 12:00: the sun's hour angle
  return {
    M2: 2 * T + 2 * h - 2 * s,
    S2: 2 * T,
    N2: 2 * T + 2 * h - 3 * s + p,
    K2: 2 * T + 2 * h,
    K1: T + h - 90,
    O1: T + h - 2 * s + 90,
  };
})();

const RAD = Math.PI / 180;

/** Height of the sea in metres at a time in milliseconds. */
export function level(t) {
  const hours = (t - START) / HOUR;
  let sum = MEAN;
  for (const c of PARTS) sum += c.amp * Math.cos((c.speed * hours + PHASE0[c.name] - c.lag) * RAD);
  return sum;
}

/** Metres an hour, plus when it rises. */
export const rate = (t) => (level(t + 6e4) - level(t - 6e4)) * 30;

function cross(f, a, b) {           // where f changes sign between a and b
  const up = f(a) < 0;
  for (let i = 0; i < 24; i++) {
    const m = (a + b) / 2;
    if (f(m) < 0 === up) a = m; else b = m;
  }
  return (a + b) / 2;
}

/** High and low waters between two times: [{ t, high, level }]. */
export function turns(from, to) {
  const list = [], step = 0.5 * HOUR;
  for (let t = from; t < to; t += step) {
    const a = rate(t), b = rate(t + step);
    if (a > 0 !== b > 0) {
      const at = cross(rate, t, t + step);
      list.push({ t: at, high: a > 0, level: level(at) });
    }
  }
  return list;
}

/** Every stretch between two times in which the sea is below `height`. */
export function dry(from, to, height = ROAD) {
  const f = (t) => level(t) - height, list = [], step = 10 * 6e4;
  let open = f(from) < 0 ? from : null;
  for (let t = from; t < to; t += step) {
    const a = f(t), b = f(t + step);
    if (a < 0 === b < 0) continue;
    const at = cross(f, t, t + step);
    if (b < 0) open = at;
    else if (open !== null) { list.push({ from: open, to: at }); open = null; }
  }
  if (open !== null) list.push({ from: open, to });
  return list;
}

const five = 5 * 6e4;

/**
 * The hours we let people cross. The road needs 15 minutes to drain, and we
 * close it 30 minutes before the sea is back. Under an hour is no crossing.
 */
export function crossings(from, to) {
  return dry(from - DAY, to + DAY)
    .map((d) => ({
      from: Math.ceil((d.from + 15 * 6e4) / five) * five,
      to: Math.floor((d.to - 30 * 6e4) / five) * five,
      dry: d,
    }))
    .filter((c) => c.to - c.from >= HOUR && c.from >= from && c.from < to);
}

/** The next low water after t whose sea is under `height`. */
export function nextLow(t, height = Infinity, days = 45) {
  return turns(t, t + days * DAY).find((x) => !x.high && x.level < height) || null;
}

/** The last high water before t. */
export function lastHigh(t) {
  const list = turns(t - 14 * HOUR, t).filter((x) => x.high);
  return list[list.length - 1] || { t: t - 6 * HOUR, level: level(t - 6 * HOUR), high: true };
}

/** Days since new moon, 0 to 29.5. */
export function moonAge(t) {
  const d = (t - START) / DAY;
  const age = ((218.3165 + 13.17639648 * d) - (280.4661 + 0.98564736 * d)) % 360;
  return ((age + 360) % 360) / 360 * 29.530588;
}
