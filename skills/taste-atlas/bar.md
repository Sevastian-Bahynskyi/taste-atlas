# The bar, and the loop that gets you there

A first version is never the good one. The difference between a page people scroll past and one they send to a friend is made here: look at it, put it next to something better, name the biggest difference, fix that, look again.

## Look

```
verify.mjs story <page>                               the whole scroll on one sheet, desktop and phone
verify.mjs beside <page> --with <url or image>,…      your page over others, same size, four places down each
verify.mjs strip <page> --sel "<css>" --do scroll     a movement frame by frame (also flick, hold, tap, play, idle)
```

Sheets show how it looks. How it feels you learn by using it: each round, go through the page once in the [Playwright MCP](SKILL.md#before-a-web-job-the-playwright-mcp) with the wheel and the pointer.

**Compare with two or three real sites that are the best at the same job**: the same kind of product, or the same kind of show. Pick from [the references](references/index.md), [the teardowns](sites/teardowns/README.md), Awwwards or Godly. If the machine can't reach them, use your browser or a screenshot tool and pass the saved image. If that fails too, use the questions below and be harder on yourself. Never compare with the previous version only: it always wins.

`story` also prints three numbers and names the screens that are empty or look like the one before. What they were on pages people judged:

| | Colour | Filled | Change per screen |
|---|---|---|---|
| kite shop, first place ("a level above, you want to keep scrolling") | 90 | 91 % | 45 |
| same shop, second | 59 | 79 % | 34 |
| same shop, last ("too simple, unpolished") | 52 | 67 % | 49, but 10 of 24 stops looked like the screen before |
| a typical AI landing page | 10 | 24 % | 8 |

In an earlier duel the winner also had far more colour, 83 against 49. That is a handful of pages, not a law, and a quiet subject may sit lower on purpose. Use the numbers to find the weak stretch, never as a target: noise scores well too.

## Ask, in this order

Answer from the pictures, in one honest sentence each. The first "no" is what you fix next.

1. **Want.** Shown both, which would a stranger open? Does the thing look so good that they want to have it, eat it, go there?
2. **Rich.** Is there something worth looking at on *every* screen of the story sheet? Any screen that is mostly plain ground with text gets a picture, moves closer to its neighbour, or goes.
3. **Made.** Look at the main picture at 100 %. Real proportions, soft edges, contact shadows, texture, a label you can read, things around it? Or primitive shapes in one colour? This is the most common gap in work made by models.
4. **Alive.** On the strip: does anything have weight? Do things start fast and settle, overlap, answer the hand? Or does everything fade up by the same 20 pixels?
5. **Own.** Cover the logo. Whose site is it? Where have you seen this layout before?
6. **Surprise.** Name the moment someone would show a friend. Then: is there a second one further down?
7. **Composed.** Sizes far apart, alignments that hold, spacing that groups, type set with care, one light.
8. **Clear.** Can you read the shop's name and every big word while things move across them? Does a fixed logo or menu lie on a heading, above all on the last screen?
9. **Easy.** Can the price, the order, the hours be found and done in seconds, on a phone?

| If the gap is | It is usually fixed by | not by |
|---|---|---|
| nobody would want it | a better model or picture of the thing; closer, larger, with its ingredients or its place | another effect |
| empty | more content pictures, tighter sections, two things side by side | a texture on the background |
| cheap 3D | baked light, bevels, a real label, finer material, a longer lens ([the table](techniques/scenes.md#why-model-made-3d-looks-cheap-and-the-fix)) | bloom |
| stiff | timing: overlap, follow-through, speed handed from the finger to the object | more animated elements |
| generic | what this subject alone has: its objects, words, printed matter, colours | a different font |
| confusing | order and words | an explanation |
| the same screen again and again | its own light, ground and scale for each; one that breaks the pattern | a new entrance animation |
| weak second half | giving the collection or the story its own display there | a longer first half |

## Rounds

At least three, and most of your time. Each round: sheet, comparison, one sentence naming the gap, the fix, sheet again. Fix the biggest thing, even if it means building the main object again. Small polish on a weak picture is lost work.

If you can start a helper with fresh eyes, give it only the two sheets and ask which it would open and what is wrong with the other. It hasn't fallen in love with your work.

**Finished** means: next to the best of its kind it isn't embarrassed; every screen survives being looked at alone; you can name the moment people will remember; it works on a phone. Time spent is not a reason, and neither is "no errors".

## What juries reward

Sixteen Awwwards score sheets and 25 sites measured live ([teardowns](sites/teardowns/README.md)):

- Design counts 40 %, usability 30, creativity 20, content 10. Usability was the lowest mark on 15 of 16 winners: easy points for a page that also works well.
- Display type is 4 to 11 times the body size. One or two typefaces. Two to four interface colours, with the strong colour in the pictures and the grounds.
- Showpieces are 15 to 46 screens long, quiet sites 3 to 17. The ground changes at least twice.
- Something is startlingly large. The last screen answers the first. All pictures obey one drawing rule.
- They lose points with loaders, scroll that is taken away, 8 to 11 px labels, the same reveal on every heading, and a phone version nobody looked at.
