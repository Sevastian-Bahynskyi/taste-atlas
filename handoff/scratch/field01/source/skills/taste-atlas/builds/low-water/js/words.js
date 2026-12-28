// Dates, hours and lengths in plain words. Island time is UTC all year.
const f = (o) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...o });
const H = f({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" }), S = f({ weekday: "short", day: "numeric", month: "short" }), L = f({ weekday: "long", day: "numeric", month: "long" });
export const clock = (t) => H.format(Math.round(t / 6e4) * 6e4);
export const day = (t) => S.format(t).replace(",", "");
export const longDay = (t) => L.format(t).replace(",", "");
export const midnight = (t) => Math.floor(t / 864e5) * 864e5;
export const metres = (m) => (m < 0.995 ? `${Math.max(1, Math.round(m * 100))} cm` : `${m.toFixed(1)} m`);
export const many = (n, one, more = one + "s") => `${n} ${n === 1 ? one : more}`;
export const span = (ms) => { const m = Math.round(ms / 3e5) * 5, h = Math.floor(m / 60), r = m % 60; return [h && many(h, "hour"), r && `${r} minutes`].filter(Boolean).join(" ") || "a few minutes"; };
