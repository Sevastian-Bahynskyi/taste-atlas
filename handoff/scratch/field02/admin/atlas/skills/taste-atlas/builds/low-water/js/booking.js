// Booking a crossing. You choose two stretches of dry road from a picture of
// the next four weeks, then a room. Every rule here comes from the sea.

import { level, crossings, turns, ROAD, HOUR, DAY } from "./tide.js";
import { isLight, sun } from "./light.js";
import { clock, day, longDay, midnight, many, span } from "./words.js";
import { ROOMS, DISCOUNT } from "./rooms.js";

const DAYS = 28, KEY = "low-water-booking";
const TRIP = { car: 10, foot: 45 };                                  // minutes to get over
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/** Is a room already taken on a night? Invented, but the same for everybody. */
export function taken(room, night) { let n = Math.floor(night / DAY) * 7 + room.id.charCodeAt(0) * 31 + room.id.length * 17; n = Math.imul(n ^ (n >>> 7), 2654435761); return ((n >>> 0) % 100) < 17; }
export const nightsBetween = (a, b) => { const l = []; for (let n = midnight(a - 5 * HOUR); n < midnight(b); n += DAY) l.push(n); return l; };   // come before 5 in the morning and you have the night before too

export function price(room, nights) {
  const cheap = nights.filter((n) => { const c = crossings(n, n + DAY); return !c.length || Math.max(...c.map((x) => x.to - x.from)) < 2.5 * HOUR; }).length;
  return { full: nights.length * room.price, cheap, total: nights.length * room.price - cheap * DISCOUNT };
}
/** The hours at which you can set off inside a stretch of dry road. */
export function setOffs(c, way) { const l = []; for (let t = c.from; t <= c.to - TRIP[way] * 6e4; t += 15 * 6e4) l.push(t); return l; }

export function makeBooking({ now, onHour, onDone }) {
  const legs = document.getElementById("legs"), days = document.getElementById("days"), fields = document.getElementById("fields"), form = document.getElementById("form");
  const first = midnight(now), list = crossings(first, first + DAYS * DAY).filter((c) => c.to - 45 * 6e4 > now);
  const S = { over: null, back: null, leg: "over", overAt: 0, backAt: 0, way: "car", room: "step", guests: 2, name: "", mail: "" };
  let errors = {};
  try { const s = JSON.parse(sessionStorage.getItem(KEY)); if (s) for (const k of ["way", "room", "guests", "name", "mail"]) S[k] = s[k] ?? S[k]; if (s) for (const k of ["over", "back"]) S[k] = list.find((c) => c.from === s[k]) || null; if (s) { S.overAt = s.overAt; S.backAt = s.backAt; } } catch {}
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify({ ...S, over: S.over?.from, back: S.back?.from })); } catch {} };

  // --- the picture of four weeks -------------------------------------------------
  days.innerHTML = `<div class="hours" aria-hidden="true"><span>midnight</span><span>6</span><span>noon</span><span>18</span><span>midnight</span></div><div class="field"><canvas></canvas><ol>${Array.from({ length: DAYS }, (_, i) => `<li><span class="date">${day(first + i * DAY)}</span><div class="row" data-day="${first + i * DAY}"></div></li>`).join("")}</ol></div>`;
  for (const c of list) {
    const row = days.querySelector(`[data-day="${midnight(c.from)}"]`), b = document.createElement("button"); b.type = "button"; b.dataset.from = c.from;
    const x0 = (c.from - midnight(c.from)) / DAY, x1 = Math.min(1, (c.to - midnight(c.from)) / DAY); b.style.left = `min(${x0 * 100}%, 100% - var(--pill))`; b.style.width = (x1 - x0) * 100 + "%";
    b.setAttribute("aria-label", `${longDay(c.from)}, ${clock(c.from)} to ${clock(c.to)}`); b.innerHTML = `<i>${clock(c.from)}</i><i class="to">${clock(c.to)}</i>`; if (x1 - x0 < 0.075) b.classList.add("thin"); if (x0 > (innerWidth < 760 ? 0.82 : 0.83)) b.classList.add("edge"); row.append(b);
    if (midnight(c.to) > midnight(c.from)) { const next = days.querySelector(`[data-day="${midnight(c.to)}"]`); if (next) { const s = document.createElement("span"); s.className = "rest"; s.dataset.from = c.from; s.style.width = ((c.to - midnight(c.to)) / DAY) * 100 + "%"; next.append(s); } }
  }
  function paint() {                                                 // one spot of colour for every two and a half minutes of the month
    const cv = days.querySelector("canvas"), W = 576, H = DAYS * 12; cv.width = W; cv.height = H; const g = cv.getContext("2d"), im = g.createImageData(W, H);
    const col = (d) => (d < 0 ? [226 + d * 14, 217 + d * 14, 206 + d * 10] : d < 0.07 ? [250, 252, 247] : (() => { const k = 1 - Math.exp(-d * 0.95); return [150 + (4 - 150) * k, 205 + (74 - 205) * k, 180 + (66 - 180) * k]; })());
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const dayT = first + Math.floor(j / 12) * DAY + (i / W) * DAY, r = (j + 0.5) / 12 - 0.5, k = Math.floor(r), t = first + k * DAY + (i / W) * DAY; const d = level(t) + (level(t + DAY) - level(t)) * (r - k) - ROAD, c = col(d), n = 1 - 0.26 * Math.min(1, Math.max(0, (-sun(dayT).alt - 1) / 9)), o = (j * W + i) * 4; im.data[o] = c[0] * n; im.data[o + 1] = c[1] * n; im.data[o + 2] = c[2] * (n + (1 - n) * 0.45); im.data[o + 3] = 255; }
    g.putImageData(im, 0, 0);
  }
  paint();

  days.addEventListener("click", (e) => { const b = e.target.closest("[data-from]"); if (!b) return; choose(list.find((c) => c.from === +b.dataset.from)); });
  days.addEventListener("keydown", (e) => {                          // arrows walk through the crossings
    if (!e.target.dataset.from || !/^Arrow/.test(e.key)) return; const all = [...days.querySelectorAll("button[data-from]")], i = all.indexOf(e.target); e.preventDefault(); all[Math.min(all.length - 1, Math.max(0, i + (/Right|Down/.test(e.key) ? 1 : -1)))].focus(); });

  function choose(c) {
    errors = {};
    if (S.leg === "over") { S.over = c; S.overAt = pick(c, S.way); if (S.back && !nightsBetween(S.overAt, S.backAt).length) S.back = null; S.leg = "back"; onHour(S.overAt); }
    else if (!S.over) { S.over = c; S.overAt = pick(c, S.way); onHour(S.overAt); }
    else { const at = pick(c, S.way);
      if (c.from <= S.over.from) errors.back = `${day(c.from)}, ${clock(c.from)} is not after your way over. Choose a later strip, or change the way over.`;
      else if (!nightsBetween(S.overAt, at).length) errors.back = "That takes you home before you have slept here. Choose a crossing on a later day.";
      else if (nightsBetween(S.overAt, at).length > 14) errors.back = "Two weeks is the longest stay we can write down here. For longer, ring us.";
      else { S.back = c; S.backAt = at; onHour(at); } }
    save(); render();
  }
  const pick = (c, way) => { const l = setOffs(c, way), good = way === "foot" ? l.filter((t) => isLight(t) && isLight(t + 45 * 6e4)) : l; const x = good.length ? good : l; return x[Math.min(2, x.length - 1)]; };

  // --- what is chosen --------------------------------------------------------------
  function render() {
    const { over, back } = S, room = ROOMS.find((r) => r.id === S.room), nights = over && back ? nightsBetween(S.overAt, S.backAt) : [];
    for (const b of days.querySelectorAll("[data-from]")) { const f = +b.dataset.from, on = f === over?.from ? "over" : f === back?.from ? "back" : ""; b.classList.toggle("on", !!on); b.dataset.leg = on; if (b.tagName === "BUTTON") b.setAttribute("aria-pressed", !!on); }
    for (const li of days.querySelectorAll("li")) { const d = +li.querySelector(".row").dataset.day; li.classList.toggle("stay", !!(over && back) && d > midnight(over.from) && d < midnight(back.from)); li.classList.toggle("ends", d === midnight(over?.from ?? 0) || d === midnight(back?.from ?? 0)); }
    const leg = (id, label, c, at) => `<button type="button" data-leg="${id}" aria-pressed="${S.leg === id}"><span>${label}</span><b>${c ? `${day(at)}, ${clock(at)}` : S.leg === id ? "Choose a strip" : "Not chosen yet"}</b></button>`;
    legs.innerHTML = leg("over", "The way over", over, S.overAt) + leg("back", "The way back", back, S.backAt) + (errors.back || errors.over ? `<p class="error" role="alert">${esc(errors.over || errors.back)}</p>` : "");

    const shut = over && back ? turns(S.overAt, S.backAt).filter((x) => x.high && x.level > ROAD).length : 0, p = price(room, nights);
    const at = (id, c, v) => `<label class="f"><span>${id === "over" ? "Set off at" : "Set off home at"}</span><select name="${id}At" ${c ? "" : "disabled"}>${c ? setOffs(c, S.way).map((t) => `<option value="${t}" ${t === v ? "selected" : ""}>${clock(t)}</option>`).join("") : "<option>No crossing yet</option>"}</select></label>`;
    const wrong = (id, what) => (errors[id + "At"] ? `<p class="error" id="e-${id}At">${what} ${esc(errors[id + "At"])}</p>` : "");
    const keep = document.activeElement?.name, val = document.activeElement?.value, isRadio = document.activeElement?.type === "radio";
    fields.innerHTML = `
      <fieldset><legend>How do you come?</legend><div class="two">
        <label class="pick"><input type="radio" name="way" value="car" ${S.way === "car" ? "checked" : ""}><span>By car<small>10 minutes, any hour</small></span></label>
        <label class="pick"><input type="radio" name="way" value="foot" ${S.way === "foot" ? "checked" : ""}><span>On foot<small>45 minutes, in daylight</small></span></label></div></fieldset>
      <div class="two">${at("over", over, S.overAt)}${at("back", back, S.backAt)}</div>${wrong("over", "The way over:")}${wrong("back", "The way back:")}
      <fieldset><legend>Which room?</legend><div class="roomlist">${ROOMS.map((r) => { const t = nights.find((n) => taken(r, n)); return `<label class="pick"><input type="radio" name="room" value="${r.id}" ${S.room === r.id ? "checked" : ""}><span>${r.name}<small>${t !== undefined ? `taken on ${day(t)}` : `sleeps ${r.sleeps}`}</small></span><b>£${r.price}</b></label>`; }).join("")}</div>${errors.room ? `<p class="error" id="e-room">${esc(errors.room)}</p>` : ""}</fieldset>
      <label class="f"><span>How many of you?</span><select name="guests">${[1, 2, 3, 4].map((n) => `<option ${n === +S.guests ? "selected" : ""}>${n}</option>`).join("")}</select></label>${errors.guests ? `<p class="error" id="e-guests">${esc(errors.guests)}</p>` : ""}
      <label class="f"><span>Your name, as we should write it in the sand</span><input name="name" autocomplete="name" maxlength="40" value="${esc(S.name)}" ${errors.name ? 'aria-invalid="true" aria-describedby="e-name"' : ""}></label>${errors.name ? `<p class="error" id="e-name">${esc(errors.name)}</p>` : ""}
      <label class="f"><span>Email</span><input name="mail" type="email" autocomplete="email" inputmode="email" value="${esc(S.mail)}" ${errors.mail ? 'aria-invalid="true" aria-describedby="e-mail"' : ""}></label>${errors.mail ? `<p class="error" id="e-mail">${esc(errors.mail)}</p>` : ""}
      <div class="sum">${nights.length ? `<p><b>£${p.total}</b> for ${many(nights.length, "night")}, dinner and breakfast included.${p.cheap ? ` The road is open for under two and a half hours on ${many(p.cheap, "day")}, so ${p.cheap === 1 ? "that night is" : "those nights are"} £${DISCOUNT} less.` : ""}</p><p>While you are here the sea closes the road ${many(shut, "time")}.</p>` : `<p>Choose both crossings and the price stands here.</p>`}</div>
      <button class="btn" type="submit">Book these crossings</button>
      <p class="small">This is an example. The form checks everything and sends nothing.</p>`;
    if (keep && fields.contains(form.elements[keep]?.[0] || form.elements[keep])) { const e = isRadio ? fields.querySelector(`[name="${keep}"][value="${val}"]`) : form.elements[keep]; e?.focus({ preventScroll: true }); }
  }
  legs.addEventListener("click", (e) => { const b = e.target.closest("[data-leg]"); if (b) { S.leg = b.dataset.leg; errors = {}; render(); legs.querySelector(`[data-leg="${S.leg}"]`).focus({ preventScroll: true }); } });
  fields.addEventListener("input", (e) => { const n = e.target.name; if (n === "name" || n === "mail") { S[n] = e.target.value; save(); } });
  fields.addEventListener("change", (e) => {
    const n = e.target.name; if (!n || n === "name" || n === "mail") return;
    S[n] = n.endsWith("At") ? +e.target.value : e.target.value; delete errors[n];
    if (n === "way") { for (const id of ["over", "back"]) if (S[id]) { const l = setOffs(S[id], S.way); if (!l.includes(S[id + "At"])) S[id + "At"] = pick(S[id], S.way); } errors = {}; }
    if (n === "room") delete errors.guests; if (n === "guests") delete errors.room;
    if (n.endsWith("At")) onHour(S[n]); save(); render(); });

  function check() {
    const e = {}, room = ROOMS.find((r) => r.id === S.room);
    if (!S.over) e.over = "Choose a pale strip for the way over."; else if (!S.back) e.back = "Choose a later strip for the way back.";
    if (S.way === "foot") for (const id of ["over", "back"]) if (S[id] && !(isLight(S[id + "At"]) && isLight(S[id + "At"] + 45 * 6e4))) { const ok = setOffs(S[id], "foot").filter((t) => isLight(t) && isLight(t + 45 * 6e4)); e[id + "At"] = ok.length ? `you would walk in the dark at ${clock(S[id + "At"])}. Leave between ${clock(ok[0])} and ${clock(ok[ok.length - 1])}.` : "this crossing is in the dark. Come by car, or choose a strip in daylight."; }
    if (S.over && S.back) { const t = nightsBetween(S.overAt, S.backAt).find((n) => taken(room, n)); if (t !== undefined) { const free = ROOMS.filter((r) => r.sleeps >= S.guests && !nightsBetween(S.overAt, S.backAt).some((n) => taken(r, n))); e.room = `${room.name} is taken on the night of ${day(t)}. ${free.length ? `${free.map((r) => r.name).join(" and ")} ${free.length === 1 ? "is" : "are"} free for your nights.` : `No room for ${S.guests} is free on all your nights. Try a shorter stay.`}`; } }
    if (+S.guests > room.sleeps) e.guests = `${room.name} sleeps ${room.sleeps}. ${room.sleeps < 4 ? "The Long Room sleeps 4." : ""}`;
    if (!S.name.trim()) e.name = "Write your name, so we know what to put in the sand."; if (!/^\S+@\S+\.\S+$/.test(S.mail.trim())) e.mail = S.mail.trim() ? "This does not look like an email address. It needs an @ and a dot." : "Write your email address."; return e;
  }
  form.addEventListener("submit", (ev) => {
    ev.preventDefault(); errors = check(); render(); const k = Object.keys(errors);
    if (k.length) { const n = k[0], el = n === "over" || n === "back" ? legs.querySelector(`[data-leg="${n}"]`) : n === "room" ? form.elements.room[0] : form.elements[n]; if (n === "over" || n === "back") S.leg = n; el?.focus(); el?.scrollIntoView({ block: "center" }); return; }
    const room = ROOMS.find((r) => r.id === S.room), nights = nightsBetween(S.overAt, S.backAt);
    onDone({ ...S, name: S.name.trim(), room, nights: nights.length, total: price(room, nights).total, shut: turns(S.overAt, S.backAt).filter((x) => x.high && x.level > ROAD).length });
  });
  render();
  return { setRoom(id) { S.room = id; save(); render(); }, get state() { return S; } };
}

/** The two crossings as a calendar file. */
export function calendar(b) {
  const z = (t) => new Date(t).toISOString().replace(/[-:]|\.\d+/g, ""), ev = (id, t, m, title, end) => ["BEGIN:VEVENT", `UID:low-water-${t}-${id}`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(t)}`, `DTEND:${z(t + m * 6e4)}`, `SUMMARY:${title}`, `DESCRIPTION:The road closes at ${clock(end)}. This is an example booking and an invented tide.`, "END:VEVENT"];
  const m = TRIP[b.way]; return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Low Water//Example//EN", ...ev("over", b.overAt, m, "Cross to Varrow", b.over.to), ...ev("back", b.backAt, m, "Cross back from Varrow", b.back.to), "END:VCALENDAR"].join("\r\n");
}
export { TRIP, span };
