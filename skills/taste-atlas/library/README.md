# Library

Everything the owner has already judged, in one place: a running demo of every lab effect the owner did not reject (counts at the top of INDEX.md), the references, reel picks and outside ideas, each with every verdict it got, how the owner saw it when they gave it, and its other names. The index is [INDEX.md](INDEX.md); the full data is `index.json`.

## Find a thing (cheaply)

- From the skill directory use `node scripts/find.mjs cylinder` for compact matches.
- `grep -i "cylinder" library/INDEX.md`: one line per effect, and every other name it goes by is on that line (aliases come from [`aliases.json`](aliases.json)).
- Or read one element's block: `sed -n '/^## cards-galleries/,/^## /p' library/INDEX.md`. "Already liked" (★ then ✓) comes first.
- Don't read `demos/` to browse. Open one demo file only when you build that thing.

## See it live

Serve the skill folder over HTTP (`python3 -m http.server --bind 127.0.0.1 -d skills/taste-atlas 8000`), then open:
- `library/view.html?id=r4-tilted-drum`: one demo at the size it was made for (about 440 × 320); `&size=fill` fills the screen, which suits most canvas and WebGL demos;
- `library/view.html?element=cards-galleries` or `?family=scroll-3d`: a grid that runs each demo while it is on screen.

Use this whenever the owner must see a demo: on a review page, embed the running demo (or a recorded clip of it), never only a link.

## Use a demo

```js
import { mount } from "./library/demos/scroll-3d/r4-tilted-drum.js";
const demo = await mount(document.querySelector("#stage")); // the element needs a size
// …
demo.destroy(); // stops its loops, removes listeners, frees WebGL
```

- `mount(el, opts) → Promise<{ destroy(), host, tile }>`. `opts.reduced` overrides `prefers-reduced-motion`; `opts.fonts: false` skips the Google Fonts link; `opts.onError(e)` hears a runtime error.
- Each module exports `tile`: the original object (id, name, feel, kind, libs, `mount(host, api)`). [`runtime.js`](runtime.js) is the `api` it was written against: `loop`, `on`, `canvas`, `shader`, `three`, `scrollArea`, `gsap`, `photo`, `pointer`/`ptr`. Libraries load from jsDelivr at exact versions (GSAP 3.13.0, three.js 0.170.0).
- Helpers shared by a family live in `demos/<family>/_kit.js` and `_kit.css`; a demo's own styles are in `<id>.css`, scoped to `.t-<id>`. A module loads `_kit.css` first and its own CSS after it, so its rules win over the kit's resets at equal specificity.
- The code is original (written for the lab from the idea named in each file's header). Pictures are painted stand-ins (`api.photo`): a real build needs the product's own images.
- Building for real: keep the mechanism, port it to the project's stack (React `useEffect` mount and cleanup; Reanimated or Skia on mobile), and use the real content.

## Verdict rules

1. **Every verdict says how it was seen:** `live` (it ran in front of the owner), `preview` (a clip, a capture or a reel), `unseen` (the owner answered without being able to open it).
2. **A "no" given unseen is not a ban.** It shows as `?`. Show the thing and ask again.
3. **Conflicting verdicts on the same effect** (the same id, or ids joined by an alias) mean ask the owner again, showing it live. The newest verdict does not silently win. They are listed under "Ask the owner again" at the top of INDEX.md.
4. **A project ban cites an index id** ("no r4-tilted-drum"), so it can't spread to a different effect with a similar name.
5. **Review pages play the thing inside the page:** a rebuilt demo or a recorded clip. Links out don't open from inside review pages, and some sources (React Bits) don't load on a phone.
6. Rejected after seeing it (✗): only the index line stays, with the owner's note. No code is kept.

On 10 Dec the owner answered "No" to five carousels (cylinder, dome, globe, helix, drag wall) on a page where none of the links opened; they are recorded as `unseen`. On 11 Dec the owner said they love 6G Studio's helix, Outpace's curved wall, Phantom's drag wall, the whole "Scroll in depth" page and `r4-sphere-index`. The three "Scroll in depth" demos rejected live on 9 Dec stay rejected: the page-wide love was not read as overturning them.

## Update it

Only when explicitly curating the shared Atlas. Keep local project preferences separate. Run build commands from the Atlas repository root.

- New verdict from chat or a page: add it to [`verdicts.json`](verdicts.json) (target id, v, date, seen, where, note); never delete an old one.
- New name for an effect: add it to [`aliases.json`](aliases.json). Element placement and same-effect merges: [`curation.json`](curation.json).
- Hand-made demos (built here, not in the lab; the `showpieces` family): write `demos/<family>/<id>.js` (+ `<id>.css`) to the same module contract, then add the entry to [`handmade.json`](handmade.json) (id, family, element, kind, libs, name, feel, tech, source, licence, and `rebuilds`: the idea or reference ids it rebuilds; their INDEX.md lines then say "rebuilt as <id>", and `view.html?id=<that idea>` opens the rebuild). The generator indexes them and never deletes or rewrites their folder; a rebuild starts unjudged (the owner's verdict on the original stays on the original).
- Then `node scripts/build-library.mjs` (rebuilds index.json and INDEX.md from the committed files). With the private lab: `node scripts/build-library.mjs --lab <lab dir>` also refreshes `lab.json` and the lab's demo modules (hand-made families are kept). `node scripts/check-structure.mjs` checks the library is up to date.
