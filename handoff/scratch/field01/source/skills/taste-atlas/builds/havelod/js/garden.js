// The one garden. The page is a third phone in it: it keeps the same events as the app (native/apps/havelod/store.tsx), plays
// them with the same rules (model.js is the app's own model.ts and seed.ts, bundled) and swaps them over the same line.
import { august, dryBeds, play, refuse, who } from "./model.js";

export * from "./model.js";
export const me = "emre";
export const room = Math.random().toString(36).slice(2, 8);
const page = `page${room}`, listeners = new Set();
let events = [], gone = [], garden = play(august, []);
export const now = { at: "19:20" }; // the hour where you are on the page; walk.js moves it

const line = "BroadcastChannel" in window ? new BroadcastChannel(`havelod-${room}`) : null;
const tell = () => line?.postMessage({ kind: "all", from: page, events, gone });
line?.addEventListener("message", ({ data }) => {
  if (data.from === page) return;
  if (data.kind === "hello") return tell();
  const before = events.length + gone.length;
  gone = [...new Set([...gone, ...data.gone])];
  events = [...new Map([...data.events, ...events].map((e) => [e.id, e])).values()].filter((e) => !gone.includes(e.id)).sort((a, b) => (a.id < b.id ? -1 : 1));
  if (events.length + gone.length !== before) changed("phone");
});

function changed(from) {
  garden = play(august, events);
  for (const run of listeners) run(garden, from);
}

/** `run(garden, from)` now and after every change. `from` is "page", "phone" or "start". */
export function listen(run) { listeners.add(run); run(garden, "start"); }
export const see = () => garden;
export const done = () => events;

let n = 0;
/** Does something as Emre. Returns the event, or null when somebody was faster. */
export function act(doing) {
  if (refuse(garden, doing)) return null;
  const event = { ...doing, id: `${Date.now().toString(36)}-${String(n++).padStart(3, "0")}${page}`, by: me, at: now.at };
  events = [...events, event];
  changed("page"); tell();
  return event;
}
export function undo(id) {
  events = events.filter((e) => e.id !== id); gone = [...gone, id];
  changed("page"); tell();
}

const words = ["No", "One", "Two", "Three", "Four", "Five", "Six"];
export const dryWords = (g) => { const d = dryBeds(g).length; return d ? `${words[d]} dry ${d === 1 ? "bed" : "beds"}` : "All watered"; };
export const evening = (g) => { const by = g.evenings[0].by; return by ? `${who(by).name} waters tonight.` : "Nobody is down for tonight."; };
