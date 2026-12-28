// Booking: concert → people → lift → names → demo. One choice decides the seat too: lift k owns two columns of the wall.
import { start } from "../../../kit/js/kit.js";
import form from "../../../kit/js/form.js";
import { SEASON, find, taken, freeIn, together, place, liftTime, lastUp, echo, euro, fmt, mine, LIFTS, PER_LIFT, SEATS } from "./season.js";
import { salt, hangLamps } from "./wall.js";
start();
const $ = (id) => document.getElementById(id), el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const CHAIR_LIFTS = [6, 7], url = new URLSearchParams(location.search);
let show = find(url.get("c")) ?? SEASON.find((c) => c.sold < SEATS), lift = 0, lamps = [];
const party = () => Math.min(6, Math.max(1, Math.round(+$("party").value) || 1));
const long = (c) => fmt(c.date, { weekday: "long", day: "numeric", month: "long" });

// ---- 1. the concert ----
$("concert").append(...SEASON.map((c) => el("option", { value: c.id, textContent: `${fmt(c.date, { day: "numeric", month: "short" })}, ${c.who}${c.sold === SEATS ? " (sold out)" : ""}` })));
function choose(c) {
  show = c; lift = 0; $("concert").value = c.id; $("returns").hidden = false; $("listed").hidden = true;
  $("who").textContent = c.who; $("when").textContent = `${long(c)}, ${c.time}. ${euro(c.price)}, about ${c.length} minutes.`; $("works").innerText = c.works.join("\n");
  document.title = `${c.who}: book a lift | Nordschacht`; history.replaceState(null, "", `?c=${c.id}`); build(); update();
}
$("concert").addEventListener("change", (e) => choose(find(e.target.value)));

// ---- 2. the wall ----
let blocks = [];
function build() {
  const t = taken(show); blocks = [];
  $("pick").replaceChildren(...Array.from({ length: LIFTS }, (_, k) => {
    const wall = el("span", { className: "blocks", ariaHidden: "true" });
    for (let n = k * PER_LIFT + 1; n <= (k + 1) * PER_LIFT; n++) {
      const { col, row } = place(n), b = el("i");
      b.style.cssText = `--row:${row};--col:${col % 2};--c:rgb(${salt(n)})`; if (t.has(n)) b.className = "lit"; blocks[n] = b; wall.append(b);
    }
    const input = el("input", { type: "radio", name: "lift", value: k + 1 });
    return el("label", { className: "lift" }, input, el("span", { className: "t", textContent: liftTime(show, k + 1) }), wall, el("span", { className: "n" }));
  }));
}
$("pick").addEventListener("change", (e) => { lift = +e.target.value; update(); });
$("party").addEventListener("input", () => update()); $("chair").addEventListener("change", () => update());

function update() {
  const n = party(), chair = $("chair").checked, full = show.sold === SEATS;
  $("pick").querySelectorAll(".lift").forEach((l, k) => {
    const free = freeIn(show, k + 1).length, no = free < n || (chair && !CHAIR_LIFTS.includes(k + 1)), input = l.querySelector("input");
    input.disabled = no; l.toggleAttribute("data-no", no); l.querySelector(".n").textContent = free ? `${free} left` : "full"; input.setAttribute("aria-label", `${liftTime(show, k + 1)}, ${free} places left, sits ${k < 4 ? "on the left" : k < 8 ? "in the middle" : "on the right"}`);
    if (no && lift === k + 1) { lift = 0; input.checked = false; }
  });
  blocks.forEach((b) => b.classList.remove("you")); lamps = lift ? together(show, lift, n) : [];
  lamps.forEach((l, i) => { blocks[l].style.setProperty("--k", i); blocks[l].classList.add("you"); });
  const say = $("say"), us = n === 1 ? "you" : `the ${["", "", "two", "three", "four", "five", "six"][n]} of you`; delete say.dataset.wrong;
  if (full) say.textContent = "Every lamp is taken. It rings for 5.6 s.";
  else if (![...$("pick").querySelectorAll("input")].some((i) => !i.disabled)) say.textContent = chair ? "Lifts 6 and 7 have no room for all of you that evening. Ring us on +49 30 23125 312 and we will make some." : "No lift has that many places together. Try fewer people, or ring us.";
  else if (!lift) say.textContent = `${SEATS - show.sold} lamps are still to be had. The middle lifts sit in the middle of the hall. Now the hall rings ${echo(show.sold).toFixed(1)} s.`;
  else say.textContent = `Down at ${liftTime(show, lift)}, ${n === 1 ? "lamp" : "lamps"} ${list(lamps)}. Now the hall rings ${echo(show.sold).toFixed(2)} s. With ${us} it will be ${echo(show.sold + n).toFixed(2)} s.`;
  $("people").hidden = $("pay").hidden = full; $("full").hidden = !full; $("lifts").toggleAttribute("data-full", full); $("lifts-h").textContent = full ? "A full house" : "Pick your lift"; if (full) otherNights();
  $("half").max = n; if (+$("half").value > n) $("half").value = n; $("half").dispatchEvent(new Event("input")); people(n); bill(n);
  $("send").firstElementChild.textContent = n === 1 ? "Light my lamp" : "Light our lamps";
}
const list = (a) => (a.length < 2 ? `${a[0]}` : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`);

// ---- 3. names ----
function people(n) {
  const box = $("names");
  while (box.children.length > n) box.lastChild.remove();
  while (box.children.length < n) {
    const i = box.children.length + 1, id = `name-${i}`;
    box.append(el("div", { className: "field" }, el("label", { htmlFor: id }), el("input", { className: "input", id, name: id, required: true, autocomplete: i === 1 ? "name" : "off", maxLength: 60 })));
    
  }
  [...box.children].forEach((f, i) => { const who = lamps[i] ? `Lamp ${lamps[i]}` : n === 1 ? "Your lamp" : `Person ${i + 1}`; f.firstChild.textContent = lamps[i] || n > 1 ? who : "Your name"; f.querySelector("input").dataset.missing = `${who} needs a name`; });
}
function bill(n) {
  const free = $("chair").checked && n > 1 ? 1 : 0, half = Math.min(+$("half").value || 0, n - free), sum = (n - free - half / 2) * show.price, line = (what, how, cls = "") => [el("dt", { textContent: what, className: cls }), el("dd", { textContent: how, className: cls })];
  $("bill").replaceChildren(...line(`${n} ${n === 1 ? "place" : "places"} at ${euro(show.price)}`, euro(n * show.price)), ...(half ? line(`${half} at half price`, `−${euro((half * show.price) / 2)}`) : []), ...(free ? line("Companion, free", `−${euro(show.price)}`) : []), ...line("Lift down and up, lamps, booking", "included"), ...line("Total", euro(sum), "total"));
}
$("half").addEventListener("input", () => bill(party()));

// ---- a full night ----
function otherNights() { // the next evenings with room for you, soonest first
  const n = party(), next = SEASON.filter((c) => c.id !== show.id && SEATS - c.sold >= n).sort((a, b) => (a.date < show.date) - (b.date < show.date) || a.date.localeCompare(b.date)).slice(0, 4);
  $("others").replaceChildren(...next.map((c) => { const a = el("a", { href: `?c=${c.id}` }, el("b", { textContent: fmt(c.date, { day: "numeric", month: "long" }) }), el("span", { textContent: c.who }), el("small", { textContent: `${SEATS - c.sold} left, ${euro(c.price)}` })); a.addEventListener("click", (e) => { e.preventDefault(); choose(c); scrollTo({ top: 0 }); $("concert").focus({ preventScroll: true }); }); return el("li", {}, a); }));
}
form($("returns"), { keep: "", send: async () => {
  await new Promise((r) => setTimeout(r, 500)); const n = Math.min(6, Math.max(1, +$("want").value || 1));
  $("returns").hidden = true; $("listed").hidden = false; $("listed").replaceChildren(el("h2", { textContent: "You are on the list" }), el("p", { textContent: `${n === 1 ? "One place" : `${n} places`} for ${show.who} on ${long(show)}. If lamps come back we write to ${$("r-email").value}.` }), el("p", { className: "note", textContent: "This was a demonstration. Nothing was sent." }));
} });

// ---- 4. the end of the demo ----
$("book").addEventListener("submit", (e) => {
  if (lift) return; // the kit's form check takes over
  e.preventDefault(); e.stopImmediatePropagation(); const say = $("say"); say.dataset.wrong = ""; say.textContent = "Pick a lift first. Any column with dark blocks has room."; $("lifts").scrollIntoView({ block: "start", behavior: "smooth" }); $("pick").querySelector("input:not(:disabled)")?.focus({ preventScroll: true });
}, true);
form($("book"), { keep: "", send: async () => { await new Promise((r) => setTimeout(r, 700)); done(); } });

function done() {
  const names = lamps.map((_, i) => $(`name-${i + 1}`).value.trim()), n = lamps.length;
  mine.set({ c: show.id, lift, lamps });
  $("done-h").textContent = n === 1 ? `Lamp ${lamps[0]} is yours` : `Lamps ${list(lamps)} are yours`;
  $("done-say").textContent = `${show.who}, ${long(show)}. Down at ${liftTime(show, lift)}, in lift ${lift} of 12.`;
  $("tags").replaceChildren(...lamps.map((l, i) => { const li = el("li", { className: "tag" }); li.innerHTML = tag(l, liftTime(show, lift)); li.append(el("span", { textContent: names[i] })); return li; }));
  const at = liftTime(show, lift), [h, m] = at.split(":").map(Number), be = h * 60 + m - 30, hm = (x) => `${Math.floor(x / 60)}:${String(x % 60).padStart(2, "0")}`;
  $("plan").replaceChildren(...[[hm(be), "At the gate. Bags in the cloakroom, coats stay on. You get your lamps here."], [at, "The lift goes. Ninety seconds."], [show.time, "The concert, after one minute without light."], [lastUp(show), "Last lift up, at the latest."]].flatMap(([a, b]) => [el("dt", { textContent: a }), el("dd", { textContent: b })]));
  $("fly").textContent = n === 1 ? "See it on the wall" : "See them on the wall"; $("book").hidden = true; $("done").hidden = false; setTimeout(() => hangLamps($("done-wall"), taken(show), lamps, 90), 350); // the hall fills lift by lift, then your lamps come on, one after the other
  document.title = "Your lamps | Nordschacht"; scrollTo(0, 0); $("done").focus({ preventScroll: true });
}
const tag = (n, t) => `<svg viewBox="0 0 120 132" role="img" aria-label="Brass tag, lamp ${n}, lift ${t}"><defs><linearGradient id="b${n}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8d6a35"/><stop offset=".28" stop-color="#e9cf93"/><stop offset=".42" stop-color="#b98f4e"/><stop offset=".74" stop-color="#7c5a2b"/><stop offset="1" stop-color="#c9a263"/></linearGradient></defs><path fill-rule="evenodd" fill="url(#b${n})" d="M60 2c9 0 15 6 16 13a58 58 0 1 1-32 0C45 8 51 2 60 2Zm0 9a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Z"/><circle cx="60" cy="73" r="49" fill="none" stroke="#5d4220" stroke-width="1.5" opacity=".7"/><circle cx="60" cy="74" r="49" fill="none" stroke="#fbe9bd" stroke-width=".8" opacity=".6"/><g fill="#fbe9bd" opacity=".55" transform="translate(0 1)"><text x="60" y="87" font-size="42">${n}</text></g><g fill="#2f2010"><text x="60" y="86" font-size="42">${n}</text><text x="60" y="48" font-size="11">Nordschacht</text><text x="60" y="106" font-size="14">${t}</text></g></svg>`;
$("undo").addEventListener("click", () => { mine.set(null); $("done").hidden = true; $("book").hidden = false; document.title = `${show.who}: book a lift | Nordschacht`; $("lifts").scrollIntoView(); $("concert").focus({ preventScroll: true }); });
$("ics").addEventListener("click", () => {
  const utc = (hm, plus = 0) => { const off = show.date >= "2027-03-28" ? 2 : 1, [h, m] = hm.split(":").map(Number); return new Date(Date.UTC(+show.date.slice(0, 4), +show.date.slice(5, 7) - 1, +show.date.slice(8), h - off, m + plus)).toISOString().replace(/[-:]|\.\d+/g, ""); };
  const text = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Nordschacht//demo//EN", "BEGIN:VEVENT", `UID:${show.id}-${lamps[0]}@nordschacht.example`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART:${utc(liftTime(show, lift))}`, `DTEND:${utc(show.time, show.length)}`, `SUMMARY:Demo: ${show.who}, lift at ${liftTime(show, lift)}`, "LOCATION:Nordschacht\\, Schachtweg 1\\, Ebbenrode", `DESCRIPTION:Demonstration only. Lamps ${lamps.join("\\, ")}. Keep your coat on: 14 degrees.`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = el("a", { href: URL.createObjectURL(new Blob([text], { type: "text/calendar" })), download: "nordschacht.ics" }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

choose(show);
const wanted = +url.get("lift"); if (wanted) { const i = $("pick").querySelectorAll("input")[wanted - 1]; if (i && !i.disabled) { i.checked = true; lift = wanted; update(); } }
