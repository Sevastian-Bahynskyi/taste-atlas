# Fernway: changing a page that exists

Big plants for offices in Ghent, rented by the month (an invented company). [Before](before/index.html): one page with nearly every sign in [slop.md](../../slop.md). After: `index.html`. This is [change.md](../../change.md), followed step by step. Serve over HTTP; no libraries, no build.

**Asked:** "This page looks like AI made it. Make it good."

## 1 and 2. Looked, understood

`verify.mjs map` found eight bands, 0 % picture, two rows of equal cards in the same layout, every heading centred. `audit` found eleven kinds of sign.

What was good was in the small print: every plant has a **true height**, a **light it needs** and a **price a month**; a gardener comes **every week**; a tired plant is replaced **within 48 hours**; delivery takes **five working days**. A visitor's question is "what would that look like in our office, and what does it cost?" The page answered neither.

## 3. Decided about every part

| Band | Verdict | Became |
|---|---|---|
| Hero: pill with a dot, gradient words, two buttons | rebuild | a sunny office with the six plants in it. Press a price tag and a plant goes or comes, and the monthly price follows |
| Three feature cards with emoji | rebuild | the gardener, the tired plant and the 48 hours, shown: scroll and a monstera wilts, is taken away, and a new one lands |
| Six plants in six text cards | rebuild | a row at real height beside a door of 2.01 m, with the height in big letters behind the leaves |
| 500+ offices, 12k plants, 99 % | remove | nothing true to say |
| "Transformed our workspace", Sarah J., CEO | remove | invented |
| "Ready to go green?" and a mail button | rebuild | the same office in the evening, with an order slip: your plants, the sum, the day they arrive |
| Menu, addresses `#f` `#p` `#c`, the mail address | keep | the same targets |

## 4 to 6. How far, one system, something of its own

"Make it good" with no limits means a new look with the same facts. The colours are the room's: pink wall, leaf green, blue door, yellow lamp. One plump face whose g, y and f curl like tendrils (Bagel Fat One) with Figtree for reading. Four text sizes under the headings. One list of plants in `site.js` drives the room, the row, the bar and the slip.

## 7. The pictures

All made in the [Blender studio](../../techniques/assets.md#a-model-of-your-own), scripts in [making](making/plants.py). A leaf is a strip along a bent line with a fold, a wave and light coming through; six recipes place them. The room is rendered empty and once for each plant, so every plant is a layer with its own shadow, and the headline can stand between the wall and the leaves. Phones get their own arrangement, not a crop. The wilting is one number, `droop`, in fourteen steps.

## 8. What the rounds found

1. The height numbers ran into each other, the end of the row was empty, headings sat on leaves.
2. The headline hid the lamp and the door; the intro covered a price tag; cream letters on pink were too pale, dark green reads and looks stronger.
3. On the phone the picture was mostly floor. New camera, plants gathered in front.
4. "In your office by Friday 1 January": a holiday. The date now skips them.
5. 320 px, a tablet and a phone on its side each broke something small.

## Limits

The order opens the visitor's own mail; there is no server. Prices, heights and promises are the ones on the old page. Tested in Chromium only, not on a real phone.
