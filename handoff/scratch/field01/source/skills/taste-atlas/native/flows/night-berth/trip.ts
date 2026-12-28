// Every number on every screen comes from here: which nights run, what is taken, what a bed costs, where you are at 03:20.
import { PLACE, WEATHER } from "./scene";

export type Way = 0 | 1; // 0 Copenhagen to Basel, 1 the way back
export type Drink = "Coffee" | "Tea" | "Nothing";
/** What a place needs to be drawn: which one, its weather, the moon, and 1 for the other end of the night
 *  (Copenhagen in the morning, Basel in the evening). See `here` in scene.ts. */
export type Sky = [place: number, weather: number, moon: number, late: number];

export const TIERS = [
  { n: 5, name: "Upper", price: 5, eye: 1, room: "86 cm to the ceiling, up a ladder. Nobody climbs past you." },
  { n: 3, name: "Middle", price: 0, eye: 0, room: "74 cm of headroom. The window is right beside your pillow." },
  { n: 1, name: "Lower", price: 15, eye: -1, room: "92 cm of headroom, so you can sit up. Boots live under you." },
];
export const tierOf = (bed: number) => TIERS.find((t) => t.n === bed % 10) ?? TIERS[1];

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], MONTHS = ["January", "February", "March"];
/** Days are counted from Friday 19 February 2027. The moon is full in the night of the 20th. */
export function dateOf(day: number) {
  const d = new Date(Date.UTC(2027, 1, 19 + day));
  const name = DAYS[d.getUTCDay()], date = `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
  return { name, short: name.slice(0, 3), date, full: `${name} ${date}`, num: d.getUTCDate(), month: MONTHS[d.getUTCMonth()] };
}
/** "Friday 19 to Saturday 20 February": a night belongs to two days. */
export const spanOf = (day: number): string => {
  const a = dateOf(day), b = dateOf(day + 1);
  return a.month === b.month ? `${a.name} ${a.num} to ${b.full}` : `${a.full} to ${b.full}`;
};

export type Night = { day: number; from: number; taken: number[]; weather: number; moon: number; words: string; full?: string };
const { clear, rain, snow, cloud, fog } = WEATHER;
const every = [11, 13, 15, 21, 23, 25, 31, 33, 35, 41, 43, 45, 51, 53, 55, 61, 63, 65];
const OUT: Night[] = [
  { day: 0, from: 79, taken: [15, 11, 21, 33, 35, 31, 43, 53, 51, 65], weather: rain, moon: -1, words: "Rain as far as Hamburg" },
  { day: 1, from: 0, taken: every, weather: cloud, moon: 0.5, words: "Full moon behind the clouds", full: "Everyone wanted the full moon" },
  { day: 2, from: 84, taken: [11, 15, 21, 25, 31, 33, 41, 51, 55, 61, 63, 65], weather: snow, moon: -1, words: "Snow, most of the way" },
  { day: 3, from: 69, taken: [21, 33, 51, 65], weather: clear, moon: 0.56, words: "Clear, with a big moon" },
  { day: 4, from: 64, taken: [31], weather: clear, moon: -1, words: "Dark and full of stars" },
];
const BACK: Omit<Night, "day">[] = [
  { from: 74, taken: [13, 15, 23, 31, 35, 41, 53, 61], weather: clear, moon: -1, words: "Clear, and no moon until late" },
  { from: 69, taken: [11, 21, 25, 33, 43, 55], weather: cloud, moon: -1, words: "Clouds, dry" },
  { from: 64, taken: [15, 33, 51], weather: fog, moon: -1, words: "Fog on the river" },
  { from: 0, taken: every, weather: rain, moon: -1, words: "Rain all the way", full: "A school trip took the whole coach" },
  { from: 79, taken: [11, 13, 23, 35, 41, 45, 53, 61, 65], weather: snow, moon: -1, words: "Snow over the hills" },
];
/** The way back starts after you have arrived: the first train is the evening after your first full day. */
export const nightsOf = (way: Way, arrived: number): Night[] => way ? BACK.map((n, i) => ({ ...n, day: arrived + 1 + i })) : OUT;

export const LINE = [
  { from: "Copenhagen", to: "Basel", leaves: "18:45", there: "08:31", knock: "07:15", platform: "5" },
  { from: "Basel", to: "Copenhagen", leaves: "19:28", there: "09:12", knock: "07:30", platform: "12" },
];
export type Stop = { min: number; place: number; name: string; words: string };
const at = (h: number, m: number): number => (h < 12 ? h + 24 : h) * 60 + m;
export const STOPS: Stop[][] = [
  [
    { min: at(18, 45), place: PLACE.city, name: "Copenhagen", words: "The lamps of the town go past." },
    { min: at(20, 5), place: PLACE.sea, name: "Sea bridge", words: "Eighteen kilometres of sea." },
    { min: at(23, 31), place: PLACE.station, name: "Hamburg", words: "Four minutes. Stay in bed." },
    { min: at(3, 20), place: PLACE.fields, name: "Black fields", words: "One farm has a light on." },
    { min: at(7, 15), place: PLACE.alps, name: "The Alps", words: "The sun gets there first." },
    { min: at(8, 31), place: PLACE.rhine, name: "Basel", words: "You are there. Mind the step." },
  ],
  [
    { min: at(19, 28), place: PLACE.rhine, name: "Basel", words: "The river has its lights on." },
    { min: at(23, 40), place: PLACE.fields, name: "Black fields", words: "One farm has a light on." },
    { min: at(4, 26), place: PLACE.station, name: "Hamburg", words: "Four minutes. Stay in bed." },
    { min: at(7, 30), place: PLACE.sea, name: "Sea bridge", words: "Sunrise, on both sides." },
    { min: at(9, 12), place: PLACE.city, name: "Copenhagen", words: "You are there. Mind the step." },
  ],
];
export const clock = (min: number): string => `${String(Math.floor(min / 60) % 24).padStart(2, "0")}:${String(Math.floor(min) % 60).padStart(2, "0")}`;
export const left = (s: number): string => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** The five nights as five views from the same window, and one night as the places it passes. */
export const nightReel = (way: Way, nights: Night[]): Sky[] => nights.map((n) => [way ? PLACE.rhine : PLACE.city, n.weather, n.moon, way]);
export const tripReel = (way: Way, n: Night): Sky[] => STOPS[way].map(({ place, min }, i, all) => {
  const last = i === all.length - 1, wet = n.weather === rain ? cloud : n.weather === fog ? clear : n.weather;
  if (place === PLACE.station) return [place, clear, (min / 1440) % 1, 0];
  if (place === PLACE.fields) return [place, wet, way ? -1 : n.moon, 0];
  if (place === PLACE.alps) return [place, clear, -1, 0];
  if (i > 2) return [place, clear, -1, way];
  return [place, last ? clear : n.weather, n.moon, way];
});

export type Ticket = { way: Way; night: Night; bed: number; drink: Drink; card: string; price: number; off?: boolean };
export const CARDS = [{ kind: "Debit", no: "4417" }, { kind: "Credit", no: "0932" }];
export const HOLD = 600; // seconds a bed waits for you
export const RUSH = 45; // the bed somebody else takes while you look at it
