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

## Directions to choose from

Here `choose` stands for `node "<skill>/scripts/choose.mjs"`. One folder per direction with its own `index.html`, shared files beside them, and `directions.json` with the names, one-sentence promises and your recommendation (the top of `choose.mjs` shows it). `<folder>` below holds them; `--out` is the job folder of `verify.mjs`.

```sh
choose <folder> --out <job>                       # serves them and waits; run it in the background, it ends when a person presses Build
choose <folder> --out <job> --pack choices.html   # one file for the host's own preview, a phone or a mail
choose <folder> --out <job> --pick ink --said "Ink, but keep the drawer" --keep "the drawer" --without "the sound"
choose <folder> --out <job> --pick ink --delegated "you decide"
choose --out <job> --directed "all black, one huge zipper"
choose --out <job>                                # what was decided, for a new session
```

One direction is alive at a time, so graphics memory and sound stop when you leave it. Try the picker yourself at the `/?test` address: presses there are never saved. The words must be the person's own.

`direction.json` keeps the choice, their words and earlier choices. `chosen/` keeps the sample as they saw it: start the build from it and pass `<job>/chosen/<id>/index.html` to `beside`. The [gate](#browser-verification) fails while a shown set has no answer, when the promise changed after the choice, or when `chosen/` was altered. Editing the build leaves the choice alone. A job without a record passes and says so.

`--pack` joins stylesheets, pictures and modules that are named in full in quotes. It lists files it could not find a use for. Libraries from a CDN stay links.

## Browser verification

Use the [Playwright MCP](../SKILL.md#before-a-web-job-the-playwright-mcp) to visit the page. Use test data. Session logs include typed text. Keep them and the pictures private.

Run from the project with Playwright installed, or set `PLAYWRIGHT_FROM=/path/to/package.json`. The tools use full Chromium or installed Chrome. Set `CHROMIUM` to choose another executable. The report says when hardware graphics are unavailable.

Use one URL and one private output folder per job. The default is `./verify/`. Here `verify` stands for `node "<skill>/scripts/verify.mjs"`.

```sh
verify map <url> --out <folder>                       # before changing an existing page
verify story <url> --out <folder>                     # the whole scroll at both sizes
verify beside <url> --with <url>,<picture> --out <folder>
verify gate <url> --job change --out <folder>
verify gate <url> --check --out <folder>              # just before handover
```

| Job | What the gate needs |
|---|---|
| `new` (default) | Three [compare rounds](../bar.md#rounds). `beside` keeps a picture for each distinct version. |
| `change` | Map the original page first. Then the same three rounds. |
| `part`, `fix` | No compare rounds. |
| `audit` | Inspect an unchanged page. This report only covers the audit. |

Every job needs the MCP visit. Open the URL, scroll with the wheel, click, press keys, try a phone size and read the console. The gate reads the latest matching `.playwright-mcp/session-*/session.md`. Use `--session <file>` for another log. For a file served separately to the MCP, give its address with `--mcp-url <url>`. If MCP cannot run, use `--no-mcp "reason"`. The reason heads the report.

### The Playwright MCP from a shell

When its tools are not loaded in your session, `browser.mjs` runs the same server and keeps the page open between calls. Serve from the folder where you run the gate, so it finds the log.

```sh
node "<skill>/scripts/browser.mjs" serve . &
node "<skill>/scripts/browser.mjs" browser_navigate '{"url":"http://localhost:5173/"}' browser_mouse_wheel '{"deltaX":0,"deltaY":800}'
node "<skill>/scripts/browser.mjs" browser_resize '{"width":390,"height":844}' browser_take_screenshot '{"filename":"phone.png"}' browser_console_messages
```

`gate` runs `audit`, `story`, `shoot` and `motion`. Read `gate.txt` and open the pictures. `proof.json` holds the version, tools, picture hashes and MCP call numbers. A fresh pass is required to finish. `--check` fails if the page or evidence changed. Keep the same options for the source and output folders. For dynamic pages or lazy imports, use `--source <project-folder>` throughout. Otherwise the version uses same-origin files loaded by the opening view.

- **MUST FIX** covers missing checks, browser errors, overflow, unreadable text, overlap at rest, small targets and missing metadata or image alternatives. For a deliberate finding, rerun with `--allow "id=reason"` using its printed ID. Repeat for another finding. The report prints the reasons. Missing proof still fails.
- **LOOK AT THIS** points out [slop signs](../slop.md), long lines and stretches with little detail or change. Judge them from the pictures. They never fail a run.

The audit samples the picture with and without text. Check canvas lettering, blends, embedded frames and hidden states by eye. A session log shows which controls you tried. Only you can say whether they worked.

Run any measurement on its own. Use the same `--out` folder for the job.

```sh
verify audit <url>                          # scroll, readability and anchors at 390 and 1440
verify motion <url>                         # timings, alignment and frame gaps on both screens
verify motion <url> --sel .menu --do tap    # isolate a tap, hover or scroll in a separate output folder
verify shoot <url> --steps 6                # phone, desktop, full pages, dark, reduced motion, narrow, sideways and zoom
verify strip <url> --sel .gallery --do hold # flick, hold, idle, tap, scroll or play
verify film <url> --press "#open"           # the whole screen while it happens; --drag ".knob" --by 300,0, --key ArrowRight, --at 0.4; no action = the arrival
verify perf <url>                           # idle and main-thread cost with 4× CPU throttle
verify ref <url> --steps 6                  # private reference pictures
```

`shoot` fails on browser errors or sideways overflow. `perf` reports animation frames at rest, main-thread time, long tasks and memory. Confirm performance on a real phone.

`motion.json` separates played CSS and Web Animations from transition settings on rendered elements (`style`). Look for one-off times and curves, jumps, offsets, shifts, late or overlapping entrances, and movement repeated with reduced motion. Frame gaps estimate missed frames from the browser’s own cadence. Run alone on hardware. Check the pictures for near misses in repeated edges, gaps, sizes, baselines and centring. These are leads for review. A script cannot infer intent or read the timeline inside a canvas.

## App verification (iOS Simulator)

Open the screen to check in the simulator first (the app's own dev build, Expo Go, or the [lab](../native/README.md#see-them-live)).

```sh
node "<skill>/scripts/verify-native.mjs" shoot --out <private-temp-dir> --name checkout
```

It captures the current screen in light, dark and the largest accessibility text size, then restores the simulator's settings. With the `agent-device` CLI installed it also lists touch targets under 44 × 44 pt and exits 1 if there are any. React Native applies a new text size on the next render: if the large-text shot looks unchanged, reopen the screen and run again. Look at all four shots: text that is clipped, overlapping or squeezed letter by letter at the largest size usually needs a row that stacks (`useWindowDimensions().fontScale`), a container with `minHeight` instead of `height`, or a scroll view so the main button stays reachable. Cap `maxFontSizeMultiplier` only on display numbers, fixed-size objects and chrome, never on body text. Haptics, gesture feel and frame rate need a real phone.
