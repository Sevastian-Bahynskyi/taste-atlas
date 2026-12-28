# It Stands

The website of Undercroft, an invented office of structural engineers. Every block of text on the page carries what is above it. You may pull blocks out.

Open `index.html` over HTTP. There is no build step and no library. `node frame.test.mjs` checks the arithmetic.

## Brief
A small office that looks at old houses, bridges and roofs. Say what they do, what it costs and how to write to them. Black on white, no colour, no pictures.

## Idea
The layout is not drawn, it is worked out. A headline is a beam, a paragraph is a column, a letter of 20 px weighs ten kilos. From the roof down the page computes where the weight goes, and shows it with the only things it has:

- **Boldness is load.** A paragraph is as bold as what it carries. A headline is bold where it is bent most and thin where it is not. Nobody chose which letters are bold.
- **Thin lines are weight.** Each is worth the same number of kilos. They start where weight comes in, end where it is carried, and never cross. Where they gather they look like a vault, because a vault is what they are.

Pages where everything falls down exist many times. Here it stays up, which is the engineers' whole job.

## Near pages found
Type that gets heavier under the pointer, a headline loaded by scroll speed, a wall of letter blocks. In each the letters act a load. None works one out, and none is a page you can take apart.

## Ideas dropped
- Letting it collapse. Funny once, and the opposite of what is for sale.
- Lines through the paragraphs. They could not be read, and the bold type already says it.
- Colour for danger. A part that would fail turns black instead, and the page says which one it is.

## Storyboard
1. **First screen.** "This page holds itself up." A load walks along the headline once, the letters swell under it and the lines follow.
2. **First touch.** Your pointer or thumb is a load too. Then the middle block says: pull this block out. It comes, the headline sags, its neighbours take over.
3. **The wrong one.** It comes only as far as it safely can. "Stop. Without it, the headline above it breaks at “page”." You can prop it first, as on a real site, and then it goes.
4. **Quiet.** "Forty metres and nothing in the middle": one large empty arch.
5. **Practical.** Three prices, as columns.
6. **The heaviest.** All 58 tonnes on one paragraph, which holds the address.
7. **The end.** Black ground. The camera backs away, and the page is one tall building, with your holes in it. Blow, and it sways and stays.

On a phone it is a narrower building with fewer words per column and its own, smaller weight. The end shows that one.

## Files
| File | Does |
|---|---|
| `js/frame.js` | the structure: beams on columns that push but never pull (stiffness method, 96 pieces a beam). No pixels in it |
| `js/type.js`, `js/widths.js` | sets every line to an exact width by letter width, so edges and line breaks hold while the weight changes; the table comes from `make/font.py` |
| `js/page.js` | HTML into beams and columns, sizes, boldness, lines |
| `js/pull.js` | trying a block out before it goes, refusing, props |
| `js/ground.js` | the building at the end and the wind |
| `js/main.js` | one clock, the first second, leaning |

## What is true and what is not
- Loads, moments and reactions are computed again on every frame in which something moves. The test holds them against textbook cases and checks that every tonne reaches the ground.
- Each storey is solved on the one below as if that were stiff. Real frames work together more than this.
- The strength of a headline is chosen from its load on a normal day, with room to spare. Sag is drawn far larger than it would be.
- The wind bends the picture and shifts the load. It is not a wind calculation.

## Mistakes on the way
- With strength set for the normal day only, nothing could be pulled out. A page nobody can touch teaches nothing, so the first block you are asked to pull always comes out; this was checked at seven sizes.
- "Balanced on one point" still gave tidy numbers. The page now checks that the sums close, and calls it tipping over.
- Weights at 300 and 700 only made lines 2% too wide: the font does not grow evenly. The table now has every hundred.

## Still weak
- On a phone the storeys carry fewer words, so some detail about prices is only on wider screens.
- Without scripts it is a plain page: same words, no structure.
- Not tried on a real phone yet.
