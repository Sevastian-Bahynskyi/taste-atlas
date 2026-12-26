// The garden as plain data. Everything people do is an event, and the garden is what you get by playing the events over the
// first state. That one decision gives undo (drop the event), offline (events not sent yet), two phones that agree (swap
// events) and the diary (read the events aloud) without any extra bookkeeping.
import type { Crop, Produce } from "./art/plants";

export const crops: Record<Crop, { name: string; one: string; many: string; tip: string }> = {
  tomato: { name: "Tomatoes", one: "tomato", many: "tomatoes", tip: "Ripe when they come off with half a turn." },
  courgette: { name: "Courgettes", one: "courgette", many: "courgettes", tip: "Pick them short. Overnight they turn into marrows." },
  carrot: { name: "Carrots", one: "carrot", many: "carrots", tip: "Pull the ones with orange shoulders first." },
  beetroot: { name: "Beetroot", one: "beetroot", many: "beetroots", tip: "Best the size of a tennis ball. The leaves are good too." },
  cabbage: { name: "Red cabbage", one: "red cabbage", many: "red cabbages", tip: "Leave these until October, after the first cold night." },
  bean: { name: "Climbing beans", one: "handful of beans", many: "handfuls of beans", tip: "The more you pick, the more they give." },
  dahlia: { name: "Dahlias", one: "dahlia", many: "dahlias", tip: "Cut above a pair of leaves and two more will come." },
  lettuce: { name: "Lettuce", one: "lettuce", many: "lettuces", tip: "Take the outer leaves and it keeps growing." },
};

export type Household = { id: string; name: string; with?: string; plot: string; flower: Crop; seed: number };
export const households: Household[] = [
  { id: "aase", name: "Aase", plot: "Plot 3", flower: "dahlia", seed: 3 },
  { id: "emre", name: "Emre", with: "Leyla and Can", plot: "Plot 7", flower: "tomato", seed: 2 },
  { id: "ruth", name: "Ruth", plot: "Plot 1", flower: "cabbage", seed: 3 },
  { id: "oksana", name: "Oksana", with: "Danylo", plot: "Plot 4", flower: "dahlia", seed: 1 },
  { id: "bent", name: "Bent", with: "Inger", plot: "Plot 2", flower: "beetroot", seed: 5 },
  { id: "thilde", name: "Thilde", plot: "Plot 6", flower: "dahlia", seed: 2 },
];
export const who = (id: string) => households.find((h) => h.id === id) ?? households[0]!;

export type Bed = { id: string; crop: Crop | null; x: number; y: number; w: number; h: number; glass?: boolean; dry: boolean; wateredBy?: string; wateredAt?: string; ripe: number; most: number; soon?: string };
export type Thing = { id: string; kind: Produce; name: string; count: number; unit: [one: string, many: string]; from: string; note?: string; until: string };
/** `day` counts from today. A rainy evening needs nobody. */
export type Evening = { day: number; by: string | null; rain?: number };
export type Entry = { id: string; day: number; at: string; by: string; kind: Doing["type"]; text: string; picture?: Produce };
export type Garden = { beds: Bed[]; table: Thing[]; evenings: Evening[]; diary: Entry[] };

export type Doing =
  | { type: "water"; beds: string[] }
  | { type: "pick"; bed: string; count: number; to: "home" | "table" }
  | { type: "put"; kind: Produce; name: string; count: number; unit: [string, string]; until: string; note?: string }
  | { type: "take"; thing: string; count: number }
  | { type: "evening"; day: number; taker: string | null }
  | { type: "plant"; bed: string; crop: Crop };
export type Event = Doing & { id: string; by: string; at: string };

// ---- Words ----

const numbers = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
export const count = (n: number) => numbers[n] ?? String(n);
export const amount = (n: number, [one, many]: readonly [string, string]) => `${n} ${n === 1 ? one : many}`;
const list = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);

/** The demo lives on one evening, so that screenshots and turns stay true: Thursday 13 August. */
const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export function day(offset: number) {
  const date = new Date(2026, 7, 13 + offset);
  const weekday = names[date.getDay()]!;
  return { weekday, short: weekday.slice(0, 3), date: date.getDate(), month: date.getMonth() === 7 ? "August" : date.getMonth() < 7 ? "July" : "September", when: offset === 0 ? "tonight" : offset === 1 ? "tomorrow" : `on ${weekday}` };
}

export function sentence(e: Event, beds: Bed[], table: Thing[]): string {
  switch (e.type) {
    case "water": {
      const names = e.beds.map((id) => crops[beds.find((b) => b.id === id)?.crop ?? "tomato"].name.toLowerCase());
      return names.length > 3 ? `watered ${names.length} beds` : `watered the ${list(names)}`;
    }
    case "pick": {
      const crop = crops[beds.find((b) => b.id === e.bed)?.crop ?? "tomato"];
      return `picked ${amount(e.count, [crop.one, crop.many])}${e.to === "table" ? " for the table" : ""}`;
    }
    case "put": return `put ${amount(e.count, e.unit)} on the table`;
    case "take": { const t = table.find((x) => x.id === e.thing); return t ? `took ${amount(e.count, t.unit)} from the table` : "took something from the table"; }
    case "evening": return e.taker ? `will water ${day(e.day).when}` : `can’t water ${day(e.day).when}`;
    case "plant": return `planted ${crops[e.crop].name.toLowerCase()}`;
  }
}

// ---- Playing the events ----

export function play(first: Garden, events: Event[]): Garden {
  const g: Garden = { beds: first.beds.map((b) => ({ ...b })), table: first.table.map((t) => ({ ...t })), evenings: first.evenings.map((t) => ({ ...t })), diary: [...first.diary] };
  for (const e of events) {
    g.diary.unshift({ id: e.id, day: 0, at: e.at, by: e.by, kind: e.type, text: sentence(e, g.beds, g.table), picture: picture(e, g) });
    switch (e.type) {
      case "water":
        for (const b of g.beds) if (e.beds.includes(b.id)) Object.assign(b, { dry: false, wateredBy: e.by, wateredAt: e.at });
        break;
      case "pick": {
        const b = g.beds.find((x) => x.id === e.bed);
        if (!b?.crop) break;
        b.ripe = Math.max(0, b.ripe - e.count);
        const c = crops[b.crop];
        if (e.to === "table") lay(g.table, { id: e.id, kind: b.crop, name: c.name, count: e.count, unit: [c.one, c.many], from: e.by, until: "Saturday" });
        break;
      }
      case "put": lay(g.table, { id: e.id, kind: e.kind, name: e.name, count: e.count, unit: e.unit, from: e.by, until: e.until, note: e.note }); break;
      case "take": { const t = g.table.find((x) => x.id === e.thing); if (t) t.count = Math.max(0, t.count - e.count); break; }
      case "evening": { const t = g.evenings.find((x) => x.day === e.day); if (t) t.by = e.taker; break; }
      case "plant": { const b = g.beds.find((x) => x.id === e.bed); if (b) Object.assign(b, { crop: e.crop, dry: true, ripe: 0, most: 12, soon: "Just planted" }); break; }
    }
  }
  return g;
}

function lay(table: Thing[], thing: Thing) {
  const same = table.find((t) => t.kind === thing.kind && t.from === thing.from && t.name === thing.name && t.count > 0);
  if (same) same.count += thing.count; else table.unshift(thing);
}
function picture(e: Event, g: Garden): Produce | undefined {
  if (e.type === "pick") return g.beds.find((b) => b.id === e.bed)?.crop ?? undefined;
  if (e.type === "put") return e.kind;
  if (e.type === "take") return g.table.find((t) => t.id === e.thing)?.kind;
  if (e.type === "plant") return e.crop;
  return undefined;
}

export const dryBeds = (g: Garden) => g.beds.filter((b) => b.crop && b.dry);
export const ripeBeds = (g: Garden) => g.beds.filter((b) => b.ripe > 0);
export const onTable = (g: Garden) => g.table.filter((t) => t.count > 0);
export const tonight = (g: Garden) => g.evenings.find((e) => e.day === 0)!;
/** Is this doing still possible, now that other phones have had their say? */
export function refuse(g: Garden, e: Doing): string | null {
  if (e.type === "take") { const left = g.table.find((t) => t.id === e.thing)?.count ?? 0; if (left < e.count) return left ? `Only ${left} left` : "Somebody was faster"; }
  if (e.type === "pick" && (g.beds.find((b) => b.id === e.bed)?.ripe ?? 0) < e.count) return "Already picked";
  return null;
}
