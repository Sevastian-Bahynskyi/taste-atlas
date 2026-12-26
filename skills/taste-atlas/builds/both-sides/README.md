# Both Sides

The website of Halfway, invented software for contracts. One border runs down the page. Left of it is theirs, right of it is yours, and each side always has exactly half.

Open `index.html` over HTTP. There is no build step and no library. `node deal.test.mjs` checks the rule.

## Brief
Software in which two sides write one contract. A serious product with a demonstration that is honest and funny. You leave with a price you argued for.

## Idea
In a contract, what one side wins the other side gives. So the page obeys that: **the two colours can change places, but never size.** Pull a clause your way and the border bulges back somewhere else, at the same moment, under your finger. You feel what a concession is before you have read a word about the product.

The demonstration is the shop itself: the contract you pull at is the contract you would sign with Halfway, price included.

## Near pages found
Before-and-after sliders, split-screen heroes, configurators where the price moves. No page where the border itself is bound to a rule, and none that lets you haggle with it.

## Ideas dropped
- Two lawyers who argue in the margin. Funny for a minute, but you only watch.
- A chat that haggles with you. It has to pretend to think, and its limits stay hidden.
- Handshake, scales, chess pieces. Pictures of a deal are not a deal.

## Storyboard
1. **First screen.** For one second the whole page is theirs. Then half of it is given away: "Half of this page is yours." The border follows your pointer and gives back the same space elsewhere.
2. **Both sides start too far out.** "Contracts in minutes", they wrote. "It must never break", you wrote. Both are struck out and written smaller and truer, together, and the border comes to the middle.
3. **What it does.** Three things. The border walks round them.
4. **Now pull.** Six clauses. The first one moves a little by itself, and the others answer. Then it is yours. The areas are measured below: 50.0 and 50.0.
5. **Then we agree.** The border turns until it lies flat, and is the line you sign on. Any straight line through the middle of a rectangle halves it, so the rule holds on the way.
6. **Signed.** Your ink changes colour where it crosses the line. They sign next to you. Copy the contract, or wipe it off.

## The rule
- Each clause has a place between 10 and 90. The sum of all six never changes.
- The others pay in equal parts. The last three clauses you touched pay last; a dot on the handle shows which.
- The price is a clause like any other: €95 at their end, €15 at yours.
- The border is made of upright pieces and S-curves. An S-curve covers the average of its two ends, so equal sums are equal areas. The page still measures the curve it has drawn and prints that number, not the sum.

## Files
| File | Does |
|---|---|
| `js/deal.js` | the clauses, their wording, the rule. No pictures in it |
| `js/border.js` | the border of one section: a second copy of the words in the other colours, cut along the curve |
| `js/main.js` | what the border does in each section, pulling, signing |

The second copy is hidden from screen readers. The handles are sliders: arrow keys move them, and the clause and its counterpart are read out.

## Mistakes on the way
- Handles in the middle of the words hid what they changed. They stand above the words now.
- "yours." stood on their side of the first screen. It moved over.

## Still weak
- Without scripts it is a plain blue page with all the words, and one side.
- Five wordings for each clause: between two of them you pull and only the area answers.
- Not tried on a real phone yet.
