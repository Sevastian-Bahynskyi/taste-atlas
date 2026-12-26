// Haveforeningen Svaleager, a made-up garden with six households, on Thursday 13 August. The map is 390 wide and 548 high.
// The picture of it is rendered from the same numbers (builds/havelod/making/scenes.py, BEDS): move a bed here and it has to be rendered again.
import type { Bed, Entry, Evening, Garden } from "./model";

export const MAP = { width: 390, height: 548 };
export const SHED = { x: 206, y: 108, w: 166, h: 100 };
export const TABLE = { x: 18, y: 466, w: 210, h: 74 };

const beds: Bed[] = [
  { id: "glass", crop: "tomato", x: 16, y: 30, w: 214, h: 70, glass: true, dry: true, ripe: 14, most: 14, wateredBy: "bent", wateredAt: "yesterday" },
  { id: "south", crop: "courgette", x: 16, y: 118, w: 172, h: 96, dry: true, ripe: 5, most: 6, wateredBy: "bent", wateredAt: "yesterday" },
  { id: "long", crop: "carrot", x: 248, y: 8, w: 126, h: 92, dry: true, ripe: 0, most: 20, soon: "Ready in two weeks", wateredBy: "bent", wateredAt: "yesterday" },
  { id: "round", crop: "beetroot", x: 16, y: 232, w: 140, h: 98, dry: true, ripe: 8, most: 12, wateredBy: "bent", wateredAt: "yesterday" },
  { id: "north", crop: "cabbage", x: 172, y: 232, w: 202, h: 98, dry: false, ripe: 0, most: 6, soon: "Ready in October", wateredBy: "ruth", wateredAt: "this morning" },
  { id: "poles", crop: "bean", x: 16, y: 372, w: 200, h: 72, dry: true, ripe: 6, most: 8, wateredBy: "bent", wateredAt: "yesterday" },
  { id: "cut", crop: "dahlia", x: 232, y: 350, w: 142, h: 94, dry: false, ripe: 9, most: 12, wateredBy: "thilde", wateredAt: "at lunch" },
];

const evenings: Evening[] = [
  { day: 0, by: "emre" }, { day: 1, by: "aase" }, { day: 2, by: null, rain: 9 }, { day: 3, by: "ruth" }, { day: 4, by: "oksana" }, { day: 5, by: "bent" },
  { day: 6, by: null }, { day: 7, by: "emre" }, { day: 8, by: "thilde" }, { day: 9, by: "aase" }, { day: 10, by: "ruth" }, { day: 11, by: "oksana" }, { day: 12, by: "bent" }, { day: 13, by: "thilde" },
];

/** Who watered on each of the 28 evenings before today; "rain" did it itself, null means nobody came. */
export const lastWeeks = ["ruth", "bent", "rain", "aase", "emre", "oksana", "thilde", "bent", "ruth", "rain", "rain", "aase", "emre", "oksana", "bent", null, "ruth", "thilde", "aase", "rain", "emre", "oksana", "bent", "ruth", "thilde", "rain", "aase", "bent"] as const;

const diary: Entry[] = [
  { id: "d1", day: 0, at: "12:40", by: "thilde", kind: "water", text: "watered the dahlias" },
  { id: "d2", day: 0, at: "12:35", by: "thilde", kind: "put", text: "put 3 jars of redcurrant jelly on the table", picture: "jar" },
  { id: "d3", day: 0, at: "07:15", by: "ruth", kind: "water", text: "watered the red cabbage" },
  { id: "d4", day: -1, at: "20:05", by: "bent", kind: "water", text: "watered 7 beds" },
  { id: "d5", day: -1, at: "19:50", by: "bent", kind: "put", text: "put 11 apples on the table", picture: "apple" },
  { id: "d6", day: -1, at: "17:20", by: "emre", kind: "pick", text: "picked 6 tomatoes", picture: "tomato" },
  { id: "d7", day: -2, at: "18:30", by: "aase", kind: "water", text: "watered 5 beds" },
  { id: "d8", day: -2, at: "18:10", by: "oksana", kind: "take", text: "took 2 courgettes from the table", picture: "courgette" },
];

export const august: Garden = {
  beds, evenings, diary,
  table: [
    { id: "t1", kind: "jar", name: "Redcurrant jelly", count: 3, unit: ["jar", "jars"], from: "thilde", until: "Sunday", note: "Please bring the jars back." },
    { id: "t2", kind: "apple", name: "Early apples", count: 11, unit: ["apple", "apples"], from: "bent", until: "Friday", note: "Windfalls. Good for cake." },
    { id: "t3", kind: "lettuce", name: "Lettuce", count: 2, unit: ["head", "heads"], from: "ruth", until: "tonight" },
  ],
};

/** The same ground in its first week: marked out, nothing planted, nothing on the table. */
export const firstDay: Garden = { beds: beds.map((b) => ({ id: b.id, x: b.x, y: b.y, w: b.w, h: b.h, glass: b.glass, crop: null, dry: false, ripe: 0, most: 0 })), evenings: evenings.map((e) => ({ day: e.day, rain: e.rain, by: null })), diary: [], table: [] };
