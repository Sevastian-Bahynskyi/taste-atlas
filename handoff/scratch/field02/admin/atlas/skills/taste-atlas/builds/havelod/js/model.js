// Written by native/apps/havelod/export-web.mjs from model.ts and seed.ts. Edit those, not this.
// model.ts
var crops = {
  tomato: { name: "Tomatoes", one: "tomato", many: "tomatoes", tip: "Ripe when they come off with half a turn." },
  courgette: { name: "Courgettes", one: "courgette", many: "courgettes", tip: "Pick them short. Overnight they turn into marrows." },
  carrot: { name: "Carrots", one: "carrot", many: "carrots", tip: "Pull the ones with orange shoulders first." },
  beetroot: { name: "Beetroot", one: "beetroot", many: "beetroots", tip: "Best the size of a tennis ball. The leaves are good too." },
  cabbage: { name: "Red cabbage", one: "red cabbage", many: "red cabbages", tip: "Leave these until October, after the first cold night." },
  bean: { name: "Climbing beans", one: "handful of beans", many: "handfuls of beans", tip: "The more you pick, the more they give." },
  dahlia: { name: "Dahlias", one: "dahlia", many: "dahlias", tip: "Cut above a pair of leaves and two more will come." },
  lettuce: { name: "Lettuce", one: "lettuce", many: "lettuces", tip: "Take the outer leaves and it keeps growing." }
};
var households = [
  { id: "aase", name: "Aase", plot: "Plot 3", flower: "dahlia", seed: 3 },
  { id: "emre", name: "Emre", with: "Leyla and Can", plot: "Plot 7", flower: "tomato", seed: 2 },
  { id: "ruth", name: "Ruth", plot: "Plot 1", flower: "cabbage", seed: 3 },
  { id: "oksana", name: "Oksana", with: "Danylo", plot: "Plot 4", flower: "dahlia", seed: 1 },
  { id: "bent", name: "Bent", with: "Inger", plot: "Plot 2", flower: "beetroot", seed: 5 },
  { id: "thilde", name: "Thilde", plot: "Plot 6", flower: "dahlia", seed: 2 }
];
var who = (id) => households.find((h) => h.id === id) ?? households[0];
var numbers = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
var count = (n) => numbers[n] ?? String(n);
var amount = (n, [one, many]) => `${n} ${n === 1 ? one : many}`;
var list = (names) => names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
var names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
function day(offset) {
  const date = new Date(2026, 7, 13 + offset);
  const weekday = names[date.getDay()];
  return { weekday, short: weekday.slice(0, 3), date: date.getDate(), month: date.getMonth() === 7 ? "August" : date.getMonth() < 7 ? "July" : "September", when: offset === 0 ? "tonight" : offset === 1 ? "tomorrow" : `on ${weekday}` };
}
function sentence(e, beds, table) {
  switch (e.type) {
    case "water": {
      const names = e.beds.map((id) => crops[beds.find((b) => b.id === id)?.crop ?? "tomato"].name.toLowerCase());
      return names.length > 3 ? `watered ${names.length} beds` : `watered the ${list(names)}`;
    }
    case "pick": {
      const crop = crops[beds.find((b) => b.id === e.bed)?.crop ?? "tomato"];
      return `picked ${amount(e.count, [crop.one, crop.many])}${e.to === "table" ? " for the table" : ""}`;
    }
    case "put":
      return `put ${amount(e.count, e.unit)} on the table`;
    case "take": {
      const t = table.find((x) => x.id === e.thing);
      return t ? `took ${amount(e.count, t.unit)} from the table` : "took something from the table";
    }
    case "evening":
      return e.taker ? `will water ${day(e.day).when}` : `can’t water ${day(e.day).when}`;
    case "plant":
      return `planted ${crops[e.crop].name.toLowerCase()}`;
  }
}
function play(first, events) {
  const g = { beds: first.beds.map((b) => ({ ...b })), table: first.table.map((t) => ({ ...t })), evenings: first.evenings.map((t) => ({ ...t })), diary: [...first.diary] };
  for (const e of events) {
    g.diary.unshift({ id: e.id, day: 0, at: e.at, by: e.by, kind: e.type, text: sentence(e, g.beds, g.table), picture: picture(e, g) });
    switch (e.type) {
      case "water":
        for (const b of g.beds)
          if (e.beds.includes(b.id))
            Object.assign(b, { dry: false, wateredBy: e.by, wateredAt: e.at });
        break;
      case "pick": {
        const b = g.beds.find((x) => x.id === e.bed);
        if (!b?.crop)
          break;
        b.ripe = Math.max(0, b.ripe - e.count);
        const c = crops[b.crop];
        if (e.to === "table")
          lay(g.table, { id: e.id, kind: b.crop, name: c.name, count: e.count, unit: [c.one, c.many], from: e.by, until: "Saturday" });
        break;
      }
      case "put":
        lay(g.table, { id: e.id, kind: e.kind, name: e.name, count: e.count, unit: e.unit, from: e.by, until: e.until, note: e.note });
        break;
      case "take": {
        const t = g.table.find((x) => x.id === e.thing);
        if (t)
          t.count = Math.max(0, t.count - e.count);
        break;
      }
      case "evening": {
        const t = g.evenings.find((x) => x.day === e.day);
        if (t)
          t.by = e.taker;
        break;
      }
      case "plant": {
        const b = g.beds.find((x) => x.id === e.bed);
        if (b)
          Object.assign(b, { crop: e.crop, dry: true, ripe: 0, most: 12, soon: "Just planted" });
        break;
      }
    }
  }
  return g;
}
function lay(table, thing) {
  const same = table.find((t) => t.kind === thing.kind && t.from === thing.from && t.name === thing.name && t.count > 0);
  if (same)
    same.count += thing.count;
  else
    table.unshift(thing);
}
function picture(e, g) {
  if (e.type === "pick")
    return g.beds.find((b) => b.id === e.bed)?.crop ?? undefined;
  if (e.type === "put")
    return e.kind;
  if (e.type === "take")
    return g.table.find((t) => t.id === e.thing)?.kind;
  if (e.type === "plant")
    return e.crop;
  return;
}
var dryBeds = (g) => g.beds.filter((b) => b.crop && b.dry);
var ripeBeds = (g) => g.beds.filter((b) => b.ripe > 0);
var onTable = (g) => g.table.filter((t) => t.count > 0);
var tonight = (g) => g.evenings.find((e) => e.day === 0);
function refuse(g, e) {
  if (e.type === "take") {
    const left = g.table.find((t) => t.id === e.thing)?.count ?? 0;
    if (left < e.count)
      return left ? `Only ${left} left` : "Somebody was faster";
  }
  if (e.type === "pick" && (g.beds.find((b) => b.id === e.bed)?.ripe ?? 0) < e.count)
    return "Already picked";
  return null;
}
// seed.ts
var MAP = { width: 390, height: 548 };
var SHED = { x: 206, y: 108, w: 166, h: 100 };
var TABLE = { x: 18, y: 466, w: 210, h: 74 };
var beds = [
  { id: "glass", crop: "tomato", x: 16, y: 30, w: 214, h: 70, glass: true, dry: true, ripe: 14, most: 14, wateredBy: "bent", wateredAt: "yesterday" },
  { id: "south", crop: "courgette", x: 16, y: 118, w: 172, h: 96, dry: true, ripe: 5, most: 6, wateredBy: "bent", wateredAt: "yesterday" },
  { id: "long", crop: "carrot", x: 248, y: 8, w: 126, h: 92, dry: true, ripe: 0, most: 20, soon: "Ready in two weeks", wateredBy: "bent", wateredAt: "yesterday" },
  { id: "round", crop: "beetroot", x: 16, y: 232, w: 140, h: 98, dry: true, ripe: 8, most: 12, wateredBy: "bent", wateredAt: "yesterday" },
  { id: "north", crop: "cabbage", x: 172, y: 232, w: 202, h: 98, dry: false, ripe: 0, most: 6, soon: "Ready in October", wateredBy: "ruth", wateredAt: "this morning" },
  { id: "poles", crop: "bean", x: 16, y: 372, w: 200, h: 72, dry: true, ripe: 6, most: 8, wateredBy: "bent", wateredAt: "yesterday" },
  { id: "cut", crop: "dahlia", x: 232, y: 350, w: 142, h: 94, dry: false, ripe: 9, most: 12, wateredBy: "thilde", wateredAt: "at lunch" }
];
var evenings = [
  { day: 0, by: "emre" },
  { day: 1, by: "aase" },
  { day: 2, by: null, rain: 9 },
  { day: 3, by: "ruth" },
  { day: 4, by: "oksana" },
  { day: 5, by: "bent" },
  { day: 6, by: null },
  { day: 7, by: "emre" },
  { day: 8, by: "thilde" },
  { day: 9, by: "aase" },
  { day: 10, by: "ruth" },
  { day: 11, by: "oksana" },
  { day: 12, by: "bent" },
  { day: 13, by: "thilde" }
];
var lastWeeks = ["ruth", "bent", "rain", "aase", "emre", "oksana", "thilde", "bent", "ruth", "rain", "rain", "aase", "emre", "oksana", "bent", null, "ruth", "thilde", "aase", "rain", "emre", "oksana", "bent", "ruth", "thilde", "rain", "aase", "bent"];
var diary = [
  { id: "d1", day: 0, at: "12:40", by: "thilde", kind: "water", text: "watered the dahlias" },
  { id: "d2", day: 0, at: "12:35", by: "thilde", kind: "put", text: "put 3 jars of redcurrant jelly on the table", picture: "jar" },
  { id: "d3", day: 0, at: "07:15", by: "ruth", kind: "water", text: "watered the red cabbage" },
  { id: "d4", day: -1, at: "20:05", by: "bent", kind: "water", text: "watered 7 beds" },
  { id: "d5", day: -1, at: "19:50", by: "bent", kind: "put", text: "put 11 apples on the table", picture: "apple" },
  { id: "d6", day: -1, at: "17:20", by: "emre", kind: "pick", text: "picked 6 tomatoes", picture: "tomato" },
  { id: "d7", day: -2, at: "18:30", by: "aase", kind: "water", text: "watered 5 beds" },
  { id: "d8", day: -2, at: "18:10", by: "oksana", kind: "take", text: "took 2 courgettes from the table", picture: "courgette" }
];
var august = {
  beds,
  evenings,
  diary,
  table: [
    { id: "t1", kind: "jar", name: "Redcurrant jelly", count: 3, unit: ["jar", "jars"], from: "thilde", until: "Sunday", note: "Please bring the jars back." },
    { id: "t2", kind: "apple", name: "Early apples", count: 11, unit: ["apple", "apples"], from: "bent", until: "Friday", note: "Windfalls. Good for cake." },
    { id: "t3", kind: "lettuce", name: "Lettuce", count: 2, unit: ["head", "heads"], from: "ruth", until: "tonight" }
  ]
};
var firstDay = { beds: beds.map((b) => ({ id: b.id, x: b.x, y: b.y, w: b.w, h: b.h, glass: b.glass, crop: null, dry: false, ripe: 0, most: 0 })), evenings: evenings.map((e) => ({ day: e.day, rain: e.rain, by: null })), diary: [], table: [] };
export {
  MAP,
  SHED,
  TABLE,
  amount,
  august,
  count,
  crops,
  day,
  dryBeds,
  firstDay,
  households,
  lastWeeks,
  onTable,
  play,
  refuse,
  ripeBeds,
  sentence,
  tonight,
  who
};
