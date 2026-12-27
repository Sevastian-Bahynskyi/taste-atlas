# Skill tools

Use the absolute skill directory in place of `<skill>`. Run from the project directory. Keep temporary screenshots outside the repository.

## Search and source review

```sh
node "<skill>/scripts/find.mjs" cards-galleries
node "<skill>/scripts/find.mjs" buttons-controls copied
node "<skill>/scripts/find.mjs" "tilted drum"
node "<skill>/scripts/find.mjs" --app sheets-modals         # React Native demos (native/) instead of the web library
node "<skill>/scripts/find.mjs" --draw lake                 # drawn recipes: SVG, 3D scenes, shaders; no word lists them all
node "<skill>/scripts/review.mjs" src/Card.tsx src/card.css
```

Search takes ordinary words ("show five products", "how it is made"), an element name, an alias or an id, and prints up to six pieces, favourites first. Exact ids also say when something was rejected. The same pieces sorted by what you have to show: [special.md](../special.md).

```sh
node "<skill>/scripts/take.mjs" r4-cover-flow src/pieces     # copies it with everything it needs; prints how to mount it
```

`take` works for library pieces, scenes, drawings, galleries and shaders. It never writes over a folder that exists.

Review only relevant source files. Hints are advisory. For React Native files add `--counts` for literal tints, radii, gradients, emoji and start labels. Check [native hints](../mobile/slop.md) against the [finish list](../mobile/details.md). Inspect nearby styles, component props, icons and pseudo-elements before changing code. A chart point, colour swatch or separator can be meaningful. A missing file returns 2.

## Starting something new

```sh
node "<skill>/scripts/start.mjs" ./site --type shop                           # copy the web kit and a starter page; never overwrites
node "<skill>/scripts/start-app.mjs" ./my-app                                 # copy the React Native kit into an Expo app; never overwrites
```

## Browser verification

These are the measurements. Using the page like a visitor is the job of the [Playwright MCP](../SKILL.md#before-a-web-job-the-playwright-mcp); a web job needs both.

`shoot` returns 1 for overflow, browser errors or suspected rendered markers. It prints counts and element coordinates without page text. Check the screenshots and source, correct confirmed problems and rerun. Document false positives. A clean run still needs human or agent visual inspection. Hidden states, canvas, embedded frames and arbitrary language or markup can evade detection.

Captures for web work: showing options side by side, checking a build at phone and desktop width, and recording a live reference to rebuild from (see [`../sources.md`](../sources.md#look-then-rebuild)). Web only; for the app use the simulator. It needs Playwright from your own project (this repository has none): run it where `node_modules/playwright` exists, or set `PLAYWRIGHT_FROM=/path/to/package.json`. `CHROMIUM=/path/to/chrome` picks the browser binary.

```sh
node "<skill>/scripts/verify.mjs" map page.html                         # an existing page: every band with its layout, spacing and pictures, a screenshot of each, and what stands out
node "<skill>/scripts/verify.mjs" beside page.html --with https://a.com,shot.png   # your page over others on one sheet
node "<skill>/scripts/verify.mjs" shoot page.html                       # 390 / 1440, full pages, dark, reduced motion, sideways phone, 320 px, 200 % text; overflow + console errors
node "<skill>/scripts/verify.mjs" audit page.html                       # scrolls the page, then lists what is broken and what looks generic, at 390 and 1440
node "<skill>/scripts/verify.mjs" story page.html --frames 24           # the whole scroll on one contact sheet per viewport (--phone or --desktop for one)
node "<skill>/scripts/verify.mjs" perf page.html                        # idle and main-thread cost at 390 px, 4× CPU throttle (nonzero exit on gate failure)
node "<skill>/scripts/verify.mjs" strip page.html --sel .gallery --do hold   # frame strip: flick | hold | idle | tap | scroll | play
node "<skill>/scripts/verify.mjs" shoot page.html --steps 6             # also first-screen shots at 6 scroll positions (pinned sections)
node "<skill>/scripts/verify.mjs" ref https://example.com --steps 6     # private captures of a reference for the reviewer; blank frames skipped
```

**Reading `audit`:** `broken` lines are measured (contrast, invisible text, targets, large text under a fixed bar, missing title) and fail the run. `generic` lines are patterns that make pages look alike: keep one only with a reason. Text over a photo, gradient or canvas can't be measured, so check it in the screenshots. A page of live interface miniatures reports their tiny labels too.

**Reading `story`:** it prints how colourful, how filled and how changing the page is, and names the empty and the look-alike screens; [what the numbers mean](../bar.md#look). Then squint at the sheet. Neighbouring frames that look the same are dead scroll. One frame should clearly be the peak. The last frame should not be the emptiest.

Reference captures are other people's work: keep them out of the repository.

Output goes to `--out` (default `./verify/`). Healthy numbers: 0 animation frames at rest, under 100 ms of main thread per second, no task over 200 ms. Headless GPU numbers say nothing about a mid-range Android; confirm there.

## App verification (iOS Simulator)

Open the screen to check in the simulator first (the app's own dev build, Expo Go, or the [lab](../native/README.md#see-them-live)).

```sh
node "<skill>/scripts/verify-native.mjs" shoot --out <private-temp-dir> --name checkout
```

It captures the current screen in light, dark and the largest accessibility text size, then restores the simulator's settings. With the `agent-device` CLI installed it also lists touch targets under 44 × 44 pt and exits 1 if there are any. React Native applies a new text size on the next render: if the large-text shot looks unchanged, reopen the screen and run again. Look at all four shots: text that is clipped, overlapping or squeezed letter by letter at the largest size usually needs a row that stacks (`useWindowDimensions().fontScale`), a container with `minHeight` instead of `height`, or a scroll view so the main button stays reachable. Cap `maxFontSizeMultiplier` only on display numbers, fixed-size objects and chrome, never on body text. Haptics, gesture feel and frame rate need a real phone.
