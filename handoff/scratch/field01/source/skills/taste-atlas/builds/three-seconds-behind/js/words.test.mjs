// node words.test.mjs
import assert from "node:assert/strict";
import { speak, readNumber } from "./words.js";
const say = (n, de, en) => assert.deepEqual(speak(n).whole, { de, en });
say(27843, "siebenundzwanzigtausendachthundertdreiundvierzig", "twenty-seven thousand eight hundred and forty-three");
say(1, "eins", "one"); say(16, "sechzehn", "sixteen"); say(17, "siebzehn", "seventeen"); say(21, "einundzwanzig", "twenty-one"); say(30, "dreißig", "thirty");
say(101, "einhunderteins", "one hundred and one"); say(1001, "eintausendeins", "one thousand and one");
say(1100, "eintausendeinhundert", "one thousand one hundred"); say(66000, "sechsundsechzigtausend", "sixty-six thousand");
say(100000, "einhunderttausend", "one hundred thousand"); say(777777, "siebenhundertsiebenundsiebzigtausendsiebenhundertsiebenundsiebzig", "seven hundred and seventy-seven thousand seven hundred and seventy-seven");
// every digit that is not said must be a zero, every other is heard once and is right
for (let n = 1; n < 1e6; n += 37) {
  const heard = {}; speak(n).de.forEach(g => g.hear.forEach(h => { assert(!(h.at in heard)); heard[h.at] = h.d; }));
  [...String(n)].reverse().forEach((d, i) => assert.equal(heard[i] ?? "0", d, n));
}
assert.deepEqual(speak(27).de[0].hear.map(h => h.d), ["7", "2"]);
assert.equal(readNumber("27.843"), 27843); assert.equal(readNumber("abc"), null); assert.equal(readNumber("1,2"), null);
console.log("numbers are right");
