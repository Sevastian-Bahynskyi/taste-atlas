// The three briefs of "How it thinks". Ideas, reasons and the idea that won are from the notes of the builds themselves
// (skills/taste-atlas/builds/<slug>/README.md). The losing pages are sketched here in HTML; the winners are stills of the
// real sites, once with their own name and once with the other one, taken from the running page (public/ideas/).
const nav = (links, extra = "") => `<div class="tk-nav"><b class="tk-name"></b><span>${links.map((l) => `<i>${l}</i>`).join("")}</span>${extra}</div>`;

/** A day of tide as a dial: the line stands further out where the water is higher. */
function dial() {
  const at = (h, r) => { const a = (h / 24) * Math.PI * 2 - Math.PI / 2; return `${(100 + Math.cos(a) * r).toFixed(1)} ${(100 + Math.sin(a) * r).toFixed(1)}`; };
  const tide = Array.from({ length: 97 }, (_, i) => at(i / 4, 46 + 17 * Math.cos(((i / 4 - 8) / 12.4) * Math.PI * 2))).join("L");
  return `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="86" class="ring"/>${Array.from({ length: 24 }, (_, h) => `<path d="M${at(h, h % 6 ? 81 : 76)}L${at(h, 86)}"/>`).join("")}<path class="sea" d="M${tide}Z"/>
    ${[0, 6, 12, 18].map((h) => { const [x, y] = at(h, 68).split(" "); return `<text x="${x}" y="${+y + 3}">${h}</text>`; }).join("")}<path class="hand" d="M${at(14.4, 0)}L${at(14.4, 74)}"/><circle cx="100" cy="100" r="4"/></svg>`;
}
const clock = `<div class="tk-pg tk-dial">${nav(["Rooms", "Tides", "Contact"])}${dial()}<div><p>Next low water</p><strong>14:23</strong><p>The road is open from 12:01 to 16:45.</p><em>Book a room</em></div></div>`;
const serif = (img) => `<div class="tk-pg tk-serif"><img src="${img}" alt="">${nav(["Rooms", "Dining", "Offers"])}<div><strong class="tk-name"></strong><p>Where the land meets the sea</p><em>Book your stay</em></div></div>`;
const dockets = `<div class="tk-pg tk-rail">${nav(["Orders", "Staff", "Reports"])}<ul>${[["Table 4", "2 baguettes", "1 rye"], ["To go", "6 croissants", "2 buns"], ["Hotel", "24 rolls", "4 country"], ["Table 9", "1 focaccia", "1 brioche"], ["School", "60 rolls", ""]]
  .map(([a, b, c], i) => `<li style="--r:${[-2.2, 1.4, -0.6, 2.6, -1.6][i]}deg;--h:${[78, 66, 84, 70, 76][i]}%"><b class="tk-name"></b><u>${a}</u><span>${b}</span><span>${c}</span><small>04:${10 + i * 9}</small></li>`).join("")}</ul></div>`;
const hours = `<div class="tk-pg tk-hours"><svg viewBox="0 0 160 100" preserveAspectRatio="none"><path d="M0 88C40 88 44 24 80 24S120 88 160 88"/></svg><i></i>${nav(["Plan", "Price", "Log in"])}<strong>04:12</strong><p>Good morning. The page is as dark as your street.</p></div>`;
const depth = `<div class="tk-pg tk-depth">${nav(["Season", "Visit", "Tickets"])}<ol>${[0, 100, 200, 300].map((m) => `<li>${m}</li>`).join("")}</ol><strong>&minus;312 m</strong><p>Keep scrolling. You are going down.</p></div>`;
const tags = `<div class="tk-pg tk-tags">${nav(["Season", "Visit", "Tickets"])}<ul>${Array.from({ length: 21 }, (_, i) => `<li class="${[3, 9, 10, 16].includes(i) ? "out" : ""}" style="--r:${((i * 37) % 9) - 4}deg"><span>${101 + i * 7}</span></li>`).join("")}</ul></div>`;

/** @param {(id: string) => string} kit the url of a kit photo */
export const briefs = (kit) => [
  { slug: "low-water", name: "Low Water", other: "The Grand", ask: "An inn on a tidal island", ideas: [
    { idea: "A tide clock with a normal page under it.", page: clock, out: "Still fits. Any harbour office could have it." },
    { idea: "Every word lies at a height in metres. One sea covers them in order.", won: true, out: "Nonsense. No other hotel is an island twice a day." },
    { idea: "Dark blue sea and white serif letters.", page: serif(kit("texture-2")), out: "Still fits. Every hotel by the sea has it." }] },
  { slug: "leaven", name: "Leaven", other: "Taskly", ask: "Software that plans a bakery's night", ideas: [
    { idea: "You set the hour you open. The page counts back to when each dough is mixed.", won: true, out: "Nonsense. Why would a task list bake its numbers?" },
    { idea: "Order slips on a steel rail.", page: dockets, out: "Still fits. Any kitchen app could have it." },
    { idea: "A page that follows the clock.", page: hours, out: "Still fits. Everybody has a clock." }] },
  { slug: "nordschacht", name: "Nordschacht", other: "Cinema 12", ask: "A concert hall in a salt mine", ideas: [
    { idea: "A depth counter that runs while you scroll.", page: depth, out: "Still fits. Every mine and every ocean site has one." },
    { idea: "The miners' brass tags as a menu.", page: tags, out: "Still fits. It is a prop, not the hall." },
    { idea: "The hall has no light. Each visitor carries a lamp down, and the wall of salt glows.", won: true, out: "Nonsense. A cinema wants it dark." }] },
];
