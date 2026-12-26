// The useful half: who comes, when they speak, what it costs, and a letter to take away. You speak first, German follows.
import { Row, wordsOf } from "./row.js";
import { sizes, LAG } from "./score.js";
import { isWide } from "./scene.js";
import { live, timeline } from "./time.js";

const NAMES = { de: ["German", "Deutsch"], en: ["English", "Englisch"], fr: ["French", "Französisch"], es: ["Spanish", "Spanisch"], it: ["Italian", "Italienisch"] };
const list = (items, and) => items.length < 2 ? items.join("") : items.slice(0, -1).join(", ") + and + items.at(-1);
const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/** Pure arithmetic, tested in plan.test.mjs. */
export function quote({ langs, hours, guests }, cost) {
  const booths = langs.length <= 2 ? 1 : langs.length;
  const each = hours > 7 ? 3 : 2;
  return { booths, each, voices: booths * each, total: booths * each * cost.voice + booths * cost.booth + cost.tech + guests * cost.set };
}
export function shifts(from, hours, each) {
  const [h, m] = from.split(":").map(Number);
  return Array.from({ length: hours * 2 }, (_, i) => { const t = h * 60 + m + i * 30; return { time: `${Math.floor(t / 60) % 24}:${String(t % 60).padStart(2, "0")}`, voice: i % each }; });
}

export function planner() {
  const form = document.getElementById("plan"), bill = document.querySelector(".bill"), stage = document.getElementById("total");
  const ask = document.getElementById("ask"), letter = document.getElementById("letter"), hours = document.getElementById("shift-stage");
  const cost = Object.fromEntries([...document.querySelectorAll("[data-rate]")].map(r => [r.dataset.rate, +r.dataset.cost]));
  const playTotal = timeline();
  let state, q, rows = [], times = [];
  bill.hidden = document.querySelector(".day").hidden = false;

  function read() {
    const boxes = [...form.elements.lang], on = boxes.filter(b => b.checked);
    const whole = (el, lo, hi, def) => Math.min(hi, Math.max(lo, Math.round(+el.value) || def));
    return { langs: on.map(b => b.value), from: form.from.value, hours: whole(form.hours, 1, 10, 6), guests: whole(form.guests, 1, 2000, 80) };
  }
  function money(lang) { return new Intl.NumberFormat(lang, { style: "currency", currency: "EUR", minimumFractionDigits: 0, maximumFractionDigits: q.total % 1 ? 2 : 0 }).format(q.total); }

  function layout() {
    const z = sizes(stage.clientWidth, innerHeight), fs = Math.min(z.room * .27, innerHeight * .42);
    rows.forEach((r, i) => { r.layout(fs, z.room); r.place(i * fs * .55); });
    stage.style.height = fs * 1.47 + "px";
    // the day as a wall: one line is two hours, on a phone one hour
    if (times.wide !== isWide(hours.clientWidth)) return wall();
    let y = 0;
    times.forEach(r => { r.layout(times.wide ? z.fs * 1.1 : z.fs * 1.25, z.room, 1.15); r.place(y); r.el.style.left = z.m + "px"; y += r.fs * .86; });
    hours.style.height = y + z.fs * .2 + "px";
  }

  function wall() {
    const day = shifts(state.from, state.hours, q.each), wide = isWide(hours.clientWidth), per = wide ? 4 : 2;
    hours.textContent = ""; times = []; times.wide = wide;
    for (let i = 0; i < day.length; i += per) {
      const words = day.slice(i, i + per).map((d, k, a) => ({ text: d.time + (k < a.length - 1 ? " " : ""), wt: [900, 900, 160][d.voice], mod: 1, two: d.voice === 1, voice: d.voice }));
      const row = new Row(words, { lang: "x", voice: "interpreter" });
      row.spans.forEach((sp, k) => sp.classList.add("v" + words[k].voice));
      times.push(row); hours.append(row.el);
    }
    layout();
    times.forEach(r => r.say(r.words.length, 0, true));
  }

  function update(e) {
    state = read();
    if (state.langs.length < 2) { // one language needs no interpreter: the last two stay
      if (e) e.target.checked = true;
      update();
      document.getElementById("sum").textContent = "Two languages are the minimum. With one, you do not need us.";
      return;
    }
    q = quote(state, cost);
    const en = money("en-IE"), de = money("de-DE").replace(/\s/g, "\u00a0");
    document.getElementById("sum").textContent =
      `${en} for ${list(state.langs.map(l => NAMES[l][0]), " and ")}: ${count(q.voices, "interpreter", "interpreters")} in ${count(q.booths, "booth", "booths")}, one technician and ${count(state.guests, "headset", "headsets")}.`;
    stage.textContent = "";
    rows = [new Row(wordsOf(en, { chars: true, wt: 900 }), { lang: "en" }), new Row(wordsOf(de, { chars: true, wt: 900 }), { lang: "de", voice: "interpreter" })];
    stage.append(...rows.map(r => r.el));
    layout();
    rows[0].say(rows[0].words.length, 0, true);
    playTotal([[live ? LAG : 0, () => rows[1].say(rows[1].words.length, 0, !live)]]);

    document.getElementById("shifts").textContent = shifts(state.from, state.hours, q.each).map(d => `${d.time} voice ${d.voice + 1}`).join(", ");
    wall();
    document.getElementById("shifts-note").textContent = q.each === 2
      ? "Each time belongs to one voice. After half an hour the other one takes over and the first one writes down numbers."
      : "Each time belongs to one voice. On a day this long there are three, so everybody gets a full hour of rest.";
    write();
  }

  form.addEventListener("input", e => { if (e.target.name !== "lang") update(e); }); // the boxes answer on "change"
  form.addEventListener("change", e => { // what is out of range is put right when you leave the field
    if (e.target === form.hours) e.target.value = read().hours;
    if (e.target === form.guests) e.target.value = read().guests;
    update(e);
  });
  form.addEventListener("submit", e => e.preventDefault());

  // The letter. English is written at once; every change reaches the German after three seconds.
  const iso = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), now = new Date();
  ask.day.min = iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
  const err = document.getElementById("day-err"), note = document.getElementById("copy-note"), mid = document.getElementById("ask-plan");
  const late = () => ask.day.value && ask.day.value < ask.day.min;
  function write() {
    const date = ask.day.value && !late() ? new Date(ask.day.value + "T12:00") : null, what = ask.event.value.trim(), who = ask.who.value.trim();
    const when = l => date.toLocaleDateString(l, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const plan = `${count(state.hours, "hour", "hours")}. Languages: ${list(state.langs.map(l => NAMES[l][0]), " and ")}. Headsets: ${state.guests}. Price on your website: ${money("en-IE")}.`;
    const en = `Hello,\nwe need interpreters ${date ? `on ${when("en-GB")}` : "(date to follow)"} from ${state.from}, for ${plan}\n${what ? `The event: ${what}\n` : ""}Are you free?\nKind regards${who ? ",\n" + who : ""}`;
    const de = `Guten Tag,\nwir brauchen ${date ? `am ${when("de-DE").replace(", ", ", dem ")},` : "(Datum folgt)"} ab ${state.from} Uhr für ${count(state.hours, "Stunde", "Stunden")} ein Dolmetschteam. Sprachen: ${list(state.langs.map(l => NAMES[l][1]), " und ")}. Kopfhörer: ${state.guests}. Preis auf Ihrer Website: ${money("de-DE")}.\n${what ? `Die Veranstaltung: ${what}\n` : ""}Haben Sie Zeit?\nMit freundlichen Grüßen${who ? "\n" + who : ""}`;
    mid.textContent = `from ${state.from}, for ${plan}`;
    if (write.en === en) return;
    // a real delay, one per change: type a word, and the German types it after you
    if (live && write.en) setTimeout(() => { letter.textContent = de; }, LAG); else letter.textContent = de;
    write.en = en;
    write.de = de;
  }
  ask.noValidate = true;
  ask.addEventListener("input", () => { if (!late()) err.textContent = ""; write(); });
  ask.addEventListener("submit", async e => {
    e.preventDefault();
    err.textContent = !ask.day.value ? "Please choose a date first." : late() ? "This date has passed. We are late, but not that late." : "";
    ask.day.setAttribute("aria-invalid", !!err.textContent);
    if (err.textContent) { ask.day.focus(); return; }
    try { await navigator.clipboard.writeText(write.en + "\n\n" + write.de); note.textContent = "Copied, in both languages. Nothing was sent, because this team is invented."; }
    catch { note.textContent = "The browser did not allow it. Please select the text and copy it."; }
  });
  update();
  return { layout };
}
