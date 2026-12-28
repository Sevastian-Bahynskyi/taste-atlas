// The atlas data is written for agents and keeps who judged what. The page speaks to visitors, so before any
// section reads the data, every "owner" phrasing is rewritten in place. Imported first by main.js.
import atlas from "../data/atlas.json";
import thinks from "../data/thinks.json";

const RULES = [
  [/^owner picks$/, "You pick"],
  [/\bOwner-approved\b/g, "Approved"],
  [/\bowner-approved\b/g, "approved"],
  [/\bThe owner singled it out:/g, "Singled out:"],
  [/\bThe owner(, [^:"]+)?:/g, "Our note$1:"],
  [/\bThe owner also noted\b/g, "Also noted"],
  [/\b([Tt])he owner's (?:stated )?benchmark\b/g, "$1he benchmark"],
  [/\bthe owner picks\b/g, "you pick"],
  [/\bthe owner liked\b/g, "you liked"],
  [/\bthe owner's\b/g, "your"],
  [/\bThe owner's\b/g, "Your"],
  [/\bthe owner\b/g, "you"],
  [/\bThe owner\b/g, "You"],
];
const say = (s) => RULES.reduce((t, [re, to]) => t.replace(re, to), s);

function scrub(node) {
  if (Array.isArray(node)) node.forEach((v, i) => { if (typeof v === "string") node[i] = say(v); else scrub(v); });
  else if (node && typeof node === "object") for (const k in node) { const v = node[k]; if (typeof v === "string") node[k] = say(v); else scrub(v); }
}
scrub(atlas);
scrub(thinks);
