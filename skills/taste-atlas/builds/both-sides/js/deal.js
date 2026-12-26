// The deal, without any picture. Each clause sits somewhere between the two sides: 0 is all theirs, 1 is all yours.
// The one rule: the sum never changes. What you win in one clause has to come out of the others.
export const MIN = 0.1, MAX = 0.9;
export const CLAUSES = [
  { id: "leave", name: "Leaving", says: ["You stay for three years.", "You stay for a year.", "You can leave after six months.", "You can leave after a month.", "You can leave on any day."] },
  { id: "pay", name: "Paying", says: ["You pay a year ahead.", "You pay a month ahead.", "You pay on the day.", "You pay within thirty days.", "You pay within ninety days."] },
  { id: "rise", name: "New prices", says: ["The price goes up when we like.", "The price goes up twice a year.", "The price goes up once a year.", "The price goes up every third year.", "The price never goes up."] },
  { id: "help", name: "Help", says: ["If it breaks, we answer in a week.", "If it breaks, we answer in two days.", "If it breaks, we answer tomorrow.", "If it breaks, we answer in an hour.", "If it breaks, we answer in four minutes."] },
  { id: "data", name: "Your texts", says: ["When you go, we keep your texts for ten years.", "When you go, we keep your texts for a year.", "When you go, we keep your texts for a month.", "When you go, we keep your texts for a day.", "When you go, we keep nothing."] },
  { id: "cost", name: "The price", dear: 95, cheap: 15 },
];
export const euros = (c, v) => Math.round(c.dear + (c.cheap - c.dear) * (v - MIN) / (MAX - MIN));
export const words = (c, v) => (c.says ? c.says[Math.min(4, Math.max(0, Math.floor((v - MIN) / (MAX - MIN) * 5)))] : `It costs €${euros(c, v)} a month.`);

/** Move clause k to `to`. The others pay, all by the same amount: first those you have not touched, and only then the ones you hold.
 *  Returns the new values. If nobody has anything left to give, the clause stops earlier. */
export const move = (from, k, to, held = new Set()) => {
  const v = [...from]; let need = Math.min(MAX, Math.max(MIN, to)) - v[k];
  const pay = (who) => {
    for (let turn = 0; turn < 9 && Math.abs(need) > 1e-12; turn++) {
      const can = who.filter((i) => (need > 0 ? v[i] > MIN + 1e-12 : v[i] < MAX - 1e-12)); if (!can.length) return;
      const each = need / can.length; for (const i of can) { const d = need > 0 ? Math.min(each, v[i] - MIN) : Math.max(each, v[i] - MAX); v[i] -= d; v[k] += d; }
      need = Math.min(MAX, Math.max(MIN, to)) - v[k];
    }
  };
  const others = v.map((_, i) => i).filter((i) => i !== k); pay(others.filter((i) => !held.has(i))); pay(others.filter((i) => held.has(i)));
  return v;
};
