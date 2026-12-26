// The season and the arithmetic of the hall. Everything on the site that shows a number asks this file.
// 480 seats = 24 x 20 blocks of salt = 12 lifts x 40 people. Lift k fills blocks (k-1)*40+1 … k*40: two columns of the wall.
export const SEATS = 480, LIFTS = 12, PER_LIFT = 40, COLS = 24, ROWS = 20;

// Sabine: T = 0.161 V / A. The empty hall (62 x 17 x 14 m) absorbs like 212 m² of open window and rings 11.2 s.
// A person in a winter coat adds 0.442 m²; 480 of them bring it down to 5.6 s.
const VOLUME = 62 * 17 * 14, EMPTY = 212.12, COAT = 0.4419;
export const echo = (people) => (0.161 * VOLUME) / (EMPTY + COAT * people);
export const seconds = (t, digits = 1) => t.toFixed(digits);

/** Lifts leave every four minutes: 90 s down, 30 s out, 90 s up, 30 s in. */
export const liftTime = (concert, lift) => {
  const first = concert.time === "16:00" ? 15 * 60 : 18 * 60 + 30, m = first + (lift - 1) * 4;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
export const lastUp = (concert) => (concert.time === "16:00" ? "18:40" : "22:10");

export const rng = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** Which lamps are taken for a concert: a Set of numbers 1…480. The middle lifts sell first, because they sit in the middle. */
const cache = new Map();
export function taken(concert) {
  if (cache.has(concert.id)) return cache.get(concert.id);
  const r = rng(concert.id.length * 977 + concert.sold * 31), set = new Set(), order = [];
  for (let n = 1; n <= SEATS; n++) { const lift = Math.ceil(n / PER_LIFT); order.push([Math.abs(lift - 6.5) / 6 * 0.5 + r() * 0.75, n]); }
  order.sort((a, b) => a[0] - b[0]);
  for (const [, n] of order.slice(0, concert.sold)) set.add(n);
  cache.set(concert.id, set);
  return set;
}
export const liftOf = (lamp) => Math.ceil(lamp / PER_LIFT);
/** Free lamps in one lift, in order from the front. */
export function freeIn(concert, lift) {
  const t = taken(concert), out = [];
  for (let n = (lift - 1) * PER_LIFT + 1; n <= lift * PER_LIFT; n++) if (!t.has(n)) out.push(n);
  return out;
}
/** The n free lamps of a lift that hang closest together, as near as possible to the best row: far enough back to see over the stage. */
export function together(concert, lift, n) {
  const free = freeIn(concert, lift); let best = 0, worst = Infinity;
  for (let i = 0; i + n <= free.length; i++) { const w = (free[i + n - 1] - free[i]) * 3 + Math.abs(place(free[i]).row - 8); if (w < worst) { worst = w; best = i; } }
  return free.slice(best, best + n);
}
/** Block position on the wall: column 0…23 from the left, row 0…19 from the floor. Seats lie the same way in the hall. */
export const place = (lamp) => { const i = lamp - 1, lift = Math.floor(i / PER_LIFT), k = i % PER_LIFT; return { col: lift * 2 + (k % 2), row: Math.floor(k / 2) }; };
export const lampAt = (col, row) => Math.floor(col / 2) * PER_LIFT + row * 2 + (col % 2) + 1;

const day = (iso) => new Date(`${iso}T12:00:00Z`);
export const fmt = (iso, o) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...o }).format(day(iso));
export const euro = (n) => (Number.isInteger(n) ? `€${n}` : `€${n.toFixed(2)}`);

export const SEASON = [
  { id: "spem", date: "2027-01-22", time: "19:30", who: "Kantorei Ebbenrode", with: "Marta Lindqvist-Boe, conductor", works: ["Thomas Tallis: Spem in alium, for forty voices, sung twice", "Johannes Ockeghem: Deo gratias"], length: 55, price: 42, sold: 431, why: "Forty parts, forty singers. The choir fills exactly one lift." },
  { id: "chaconne", date: "2027-01-26", time: "19:30", who: "Jorun Aske, violin", works: ["Heinrich Ignaz Franz Biber: Passacaglia in G minor", "Johann Sebastian Bach: Partita no. 2 in D minor"], length: 60, price: 28, sold: 74, why: "One violin. The hall plays the other parts." },
  { id: "organum", date: "2027-02-06", time: "19:30", who: "Trio Halvard", with: "three voices", works: ["Pérotin: Viderunt omnes", "Anonymous, Notre-Dame school: two conductus", "Guillaume de Machaut: Rose, liz, printemps"], length: 65, price: 34, sold: 288, why: "Written around 1200 for a stone church with the same long echo." },
  { id: "cathedral", date: "2027-02-13", time: "19:30", who: "Ida Morgenroth, piano", works: ["Claude Debussy: La cathédrale engloutie", "Franz Liszt: Nuages gris", "Franz Schubert: Sonata in B flat, D 960"], length: 75, price: 44, sold: 480, why: "Our piano came down slung under the cage in 2009. It has not been up since." },
  { id: "drone", date: "2027-02-24", time: "19:30", who: "Tove Maan, hurdy-gurdy", works: ["Hildegard von Bingen: three antiphons", "Tove Maan: Standing Water"], length: 60, price: 24, sold: 58, why: "A wheel that never stops, in a hall that never quite does either." },
  { id: "trombones", date: "2027-03-05", time: "19:30", who: "Posaunen\u00adquartett Grube Acht", works: ["Ludwig van Beethoven: Drei Equale", "Anton Bruckner: two Aequali", "Giovanni Gabrieli: Canzon seconda"], length: 60, price: 30, sold: 197, why: "Four trombones, one in each corner of the hall." },
  { id: "family", date: "2027-03-14", time: "16:00", who: "How long is a note?", with: "Nora Quist, voice and singing saw, with lift attendant Emil Dorn", works: ["A concert for people from six years up, with stopwatches"], length: 45, price: 12, sold: 342, why: "Everyone gets to clap once. You will see why once is enough." },
  { id: "tenebrae", date: "2027-03-26", time: "19:30", who: "Consort Nachtigall", works: ["Carlo Gesualdo: Tenebrae Responsories for Good Friday", "Gregorio Allegri: Miserere"], length: 80, price: 46, sold: 480, why: "The old service puts out one candle after each psalm. We put out one lift." },
  { id: "creep", date: "2027-04-10", time: "19:30", who: "Duo Sandvik and Paal, cellos", works: ["Hanna Wieck-Olsen: Kriechen (first performance)", "Jean-Baptiste Barrière: Sonata for two cellos in G"], length: 65, price: 30, sold: 163, why: "Salt flows. The new piece moves at the speed the hall is closing, times a million." },
  { id: "clarinet", date: "2027-04-20", time: "19:30", who: "Imre Hallasz, bass clarinet", works: ["Johann Sebastian Bach: Cello Suite no. 2, transcribed", "Imre Hallasz: Below the Break"], length: 55, price: 24, sold: 41, why: "A Tuesday in April. The longest echo you will get all season." },
  { id: "worksChoir", date: "2027-05-01", time: "19:30", who: "Werkschor Nordschacht", with: "the works choir, average age 71", works: ["Miners' songs, and the one they sang on the last shift"], length: 60, price: 14, sold: 402, why: "They sang here before there were chairs." },
  { id: "sevenwords", date: "2027-05-09", time: "16:00", who: "Quartett Aldenrath", works: ["Joseph Haydn: The Seven Last Words"], length: 70, price: 36, sold: 251, why: "Seven slow movements in a row. Most halls dread that. Ours was made for it." },
  { id: "alone", date: "2027-05-21", time: "19:30", who: "Sabeth Orlo, soprano, alone", works: ["Hildegard von Bingen: O vis aeternitatis", "Barbara Strozzi: L'eraclito amoroso", "Improvisation in four parts"], length: 50, price: 32, sold: 219, why: "She sings a chord by herself: the first note is still there when the third arrives." },
  { id: "glass", date: "2027-06-02", time: "19:30", who: "Ensemble Zechstein", with: "six players, 48 glasses", works: ["Arvid Selle: Two Hundred and Fifty-Five Million Years, in sixty minutes"], length: 60, price: 28, sold: 109, why: "The glasses are filled with brine from the mine." },
  { id: "tears", date: "2027-06-12", time: "19:30", who: "Grauwacke Consort", with: "five viols and a lute", works: ["John Dowland: Lachrimae, or Seaven Teares", "Henry Purcell: Fantasias in four parts"], length: 70, price: 36, sold: 276, why: "Salt water, set for five viols." },
  { id: "last", date: "2027-06-25", time: "19:30", who: "Kantorei Ebbenrode", with: "Marta Lindqvist-Boe, conductor", works: ["Alessandro Striggio: Ecce beatam lucem, for forty voices", "Anton Bruckner: Locus iste, Christus factus est"], length: 60, price: 42, sold: 318, why: "Last night of the season. The first piece is about light; bring yours." },
];
export const find = (id) => SEASON.find((c) => c.id === id);

// The visitor's own (pretend) booking stays in this browser, so the wall can keep a lamp for them.
const KEY = "nordschacht-lamps";
export const mine = {
  get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } },
  set(v) { try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch {} },
};
