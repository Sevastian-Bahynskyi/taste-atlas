# Library

Running pieces, and what has been tried and liked. ★ is a favourite, ✓ is good, ✗ was rejected after seeing it: don't use those. [special.md](../special.md) sorts the best ones by what you have to show. The index is [INDEX.md](INDEX.md); the full data is `index.json`.

## Find a thing (cheaply)

- From the skill directory use `node scripts/find.mjs cylinder` for compact matches.
- `grep -i "cylinder" library/INDEX.md`: one line per effect, and every other name it goes by is on that line (aliases come from [`aliases.json`](aliases.json)).
- Or read one element's block: `sed -n '/^## cards-galleries/,/^## /p' library/INDEX.md`. "Already liked" (★ then ✓) comes first.
- Don't read `demos/` to browse. Open one demo file only when you build that thing.

## See it live

Serve the skill folder over HTTP (`python3 -m http.server --bind 127.0.0.1 -d skills/taste-atlas 8000`), then open:
- `library/view.html?id=r4-tilted-drum`: one demo at the size it was made for (about 440 × 320); `&size=fill` fills the screen, which suits most canvas and WebGL demos;
- `library/view.html?element=cards-galleries` or `?family=scroll-3d`: a grid that runs each demo while it is on screen.

When someone has to choose, show them pieces running, never only names or links.

## Use a demo

`node <skill>/scripts/take.mjs <id> <folder>` copies one with everything it needs. By hand:

```js
import { mount } from "./library/demos/scroll-3d/r4-tilted-drum.js";
const demo = await mount(document.querySelector("#stage")); // the element needs a size
// …
demo.destroy(); // stops its loops, removes listeners, frees WebGL
```

- `mount(el, opts) → Promise<{ destroy(), host, tile }>`. `opts.pictures: ["a.jpg", …]` replaces the painted stand-ins; `opts.track: section` lets the page's scroll drive a piece that scrolls inside itself; `opts.zoom` sets how much larger than its 440 × 320 tile a DOM piece is drawn (by default as large as its box allows). `opts.reduced` overrides `prefers-reduced-motion`; `opts.fonts: false` skips the Google Fonts link; `opts.onError(e)` hears a runtime error.
- Each module exports `tile`: the original object (id, name, feel, kind, libs, `mount(host, api)`). [`runtime.js`](runtime.js) is the `api` it was written against: `loop`, `on`, `canvas`, `shader`, `three`, `scrollArea`, `gsap`, `photo`, `pointer`/`ptr`. Libraries load from jsDelivr at exact versions (GSAP 3.13.0, three.js 0.170.0).
- Helpers shared by a family live in `demos/<family>/_kit.js` and `_kit.css`; a demo's own styles are in `<id>.css`, scoped to `.t-<id>`. A module loads `_kit.css` first and its own CSS after it, so its rules win over the kit's resets at equal specificity.
- The code is original. Building for real: keep the mechanism, change its look, words and detail to the subject, and port it to the project's stack where that helps (React `useEffect` mount and cleanup; Reanimated or Skia on mobile).
