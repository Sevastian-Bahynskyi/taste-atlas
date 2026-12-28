# The bar, and the loop that gets you there

## Look

Use the same URL and private folder throughout. For each round run both commands.

```sh
node <skill>/scripts/verify.mjs story <url> --out <folder>
node <skill>/scripts/verify.mjs beside <url> --with <reference>,<reference> --out <folder>
```

Open the sheets. Use the page in the [MCP browser](SKILL.md#before-a-web-job-the-playwright-mcp). Try the action the design depends on before polishing. Record the full view before, during and after it on desktop and phone. For movement inside one element, use `verify.mjs strip <url> --sel "<css>" --do tap` (or `flick`, `hold`, `play`, `scroll`). The gate scrolls. A click elsewhere tells you nothing about this moment.

Watch it at normal speed. Try going back and interrupting it. Does the visitor gain anything over a direct cut? If the still wins, rethink the action or cut it. Keep the task easy with reduced motion.

Choose two or three real sites that excel at the same job from the [references](references/index.md), [teardowns](sites/teardowns/README.md), Awwwards or Godly. If a site won't load, pass a saved picture. Include the old version when changing a page.

## Ask, in this order

The first weak answer gives you the next change.

1. **Want.** Which would a stranger open? Do you want to have it, eat it or go there?
2. **Rich.** Where would you stop scrolling? Try a closer view, more of the real thing or a shorter section. A quiet screen can earn its place.
3. **Made.** At full size, study the main picture. Are its proportions, edges, shadows, surface and company believable? A better model or [better light](techniques/scenes.md#why-model-made-3d-looks-cheap-and-the-fix) can change the whole page.
4. **Alive.** On the strip, what has weight? What answers your hand?
5. **Own.** Cover the logo. Whose site is it?
6. **Surprise.** Name the moment you would send to a friend. Is there another further down?
7. **Composed.** Does your eye know where to go? Do the pictures share a world?
8. **Clear.** Can you read the important words while things move across them?
9. **Easy.** How quickly can you find the price, book or order on the phone?

## Rounds

Give this loop most of your time. Each round, write one sentence naming the gap. Fix the biggest thing, even if it means rebuilding the main object. Three rounds count when `beside` has pictures from three distinct versions. Single parts and small fixes skip the rounds.

**Finished** needs a [fresh passing report](scripts/README.md#browser-verification) and your judgment: say why someone will remember this page.

## A fresh critic

When you think you're done, you have a first draft. Give a fresh subagent the address, a browser and nothing about the work. It visits on both sizes, then names the eight worst things with a fix for each, and what must not be touched. Take another full pass. A second fresh one compares before and after without knowing which is which. Keep the new one only if it wins. Two critics at most. ([Where this comes from](https://claude.dev/blog/getting-the-most-out-of-opus-5-6).)

## What juries reward

Across [sixteen award sheets and 25 sites](sites/teardowns/README.md), usability was the lowest mark on fifteen winners. Loaders, lost control of scrolling, tiny labels and one repeated reveal cost the most. The best had a memorable change of scale, pictures that belonged together and an ending that answered the opening.
