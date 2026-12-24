// The planner in sentences. Used by every page, so a number is said the same way everywhere.
import { BY_ID, DOUGHS, clock, span, solve } from "./plan.js";

const NUM = ["no", "one", "two", "three", "four"];
export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const inWords = (n, one, many = `${one}s`) => `${NUM[n] ?? n} ${n === 1 ? one : many}`;
export const pairs = (n) => (n === 1 ? "one pair of hands" : `${NUM[n]} pairs of hands`);
const STEP = { bulk: "sit in bulk", rest: "lie on the bench", proof: "stand in proof" };

function clash(c, open) {
  const many = BY_ID[c.dough]?.many;
  if (c.kind === "stale") return `${c.pieces} ${many} would come out at ${clock(open, c.at)}. That is ${span(-c.at)} before the doors, too long to still be good.`;
  if (c.kind === "shift") return `One person would be on shift for ${span(c.long)}, starting at ${clock(open, c.at)}.`;
  if (c.step === "ripen") return `The leaven would stand ${span(c.by)} past ripe before the last mix.`;
  return `${c.pieces} ${many} would ${STEP[c.step]} ${span(c.by)} too long, until ${clock(open, c.at)}.`;
}
/** { title, text, more } for a night. */
export function verdict(night, plan = solve(night)) {
  if (!plan) return { fits: false, title: "Nothing to bake.", text: "Add a loaf and the night appears.", more: 0 };
  const load = plural(plan.loads.length, "load");
  if (plan.fits) return { fits: true, title: "It fits.", text: `${plan.total} pieces, ${load}, ${inWords(night.ovens, "oven")}, ${pairs(night.hands)}. The last bake is out at ${clock(night.open, plan.lastOut)}.`, more: 0 };
  const worst = [...plan.clashes].sort((a, b) => weight(b) - weight(a))[0];
  return { fits: false, title: "It does not fit.", text: clash(worst, night.open), more: plan.clashes.length - 1 };
}
const weight = (c) => (c.kind === "stale" ? 3e4 + c.by : c.kind === "shift" ? 2e4 + c.by : c.by * (c.pieces ?? 1) ** 0.5);

const JOB = { feed: "Feed the leaven", mix: "Mix", divide: "Divide", shape: "Shape", load: "Load", unload: "Take out" };
/** The night as a list of jobs in the order they are done, one entry per job. */
export function jobs(plan, open) {
  const list = plan.tasks.flatMap((tasks, person) => tasks.map((t) => {
    const d = BY_ID[t.dough], oven = t.load && (t.kind === "load" || t.kind === "unload") ? t.load.bake.oven + 1 : null;
    const what = t.kind === "feed" ? "for the country loaves" : t.kind === "mix" ? `for ${t.pieces} ${d.many}` : `${t.pieces} ${d.many}`;
    const note = t.kind === "load" ? `oven ${oven}, ${d.heat} °C, ${d.bake} min` : t.kind === "unload" ? `from oven ${oven}` : t.kind === "feed" ? "26 °C, 6 h" : "";
    return { from: t.from, time: clock(open, t.from), job: JOB[t.kind], what, note, person: person + 1, kind: t.kind };
  }));
  return list.sort((a, b) => a.from - b.from || a.person - b.person);
}
export const orderLine = (night) => DOUGHS.filter((d) => night.orders[d.id]).map((d) => `${night.orders[d.id]} ${night.orders[d.id] === 1 ? d.name.toLowerCase() : d.many}`).join(", ");
export const day = (date, how = { weekday: "long" }) => date.toLocaleDateString("en-GB", how);
