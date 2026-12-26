// Numbers as people say them, 0 to 999,999, and the order in which German speakers let you hear the digits.
const DE = ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"];
const DE10 = ["", "", "zwanzig", "dreißig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"];
const EN = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const EN10 = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

const de99 = (n, last) => n < 20 ? (n === 1 && !last ? "ein" : DE[n]) : (n % 10 ? (n % 10 === 1 ? "ein" : DE[n % 10]) + "und" : "") + DE10[Math.floor(n / 10)];
const en99 = n => n < 20 ? EN[n] : EN10[Math.floor(n / 10)] + (n % 10 ? "-" + EN[n % 10] : "");

/** Groups in spoken order. Each has the words and the digits you know after it: `at` counts from the right. */
export function speak(n) {
  const de = [], en = [];
  const digits = String(n);
  const at = i => ({ at: i, d: digits[digits.length - 1 - i] });
  if (n === 0) return { de: [{ text: "null", hear: [at(0)] }], en: ["zero"], whole: { de: "null", en: "zero" } };
  const group = (v, base, last) => {
    const h = Math.floor(v / 100), r = v % 100;
    if (h) { de.push({ text: (h === 1 ? "ein" : DE[h]) + "hundert", hear: [at(base + 2)] }); en.push(EN[h] + " hundred"); }
    if (r) {
      const two = r > 9;
      // from 13 on the unit is heard first: drei-zehn, sieben-und-zwanzig. Ten, eleven and twelve are one sound.
      const hear = two ? (r > 12 && r % 10 ? [at(base), at(base + 1)] : [at(base + 1), at(base)]) : [at(base)];
      de.push({ text: de99(r, last), hear });
      en.push((h || (last && n > 99) ? "and " : "") + en99(r));
    }
  };
  const t = Math.floor(n / 1000), rest = n % 1000;
  if (t) { group(t, 3, false); de.push({ text: "tausend", hear: [] }); en.push("thousand"); }
  if (rest) group(rest, 0, true);
  return { de, en, whole: { de: de.map(g => g.text).join(""), en: en.join(" ") } };
}

/** "27,843", "27.843" or "27 843" as a number, or null. */
export function readNumber(text) {
  const t = text.trim();
  if (!/^\d{1,3}([., ]?\d{3})?$/.test(t) && !/^\d{1,6}$/.test(t)) return null;
  return +t.replace(/\D/g, "");
}
