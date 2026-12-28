# Keeping the library

For whoever edits this repository; the skill doesn't load it. Paths are from `skills/taste-atlas/library/`.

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

- New verdict from chat or a page: add it to [`verdicts.json`](../skills/taste-atlas/library/verdicts.json) (target id, v, date, seen, where, note); never delete an old one.
- New name for an effect: add it to [`aliases.json`](../skills/taste-atlas/library/aliases.json). Element placement and same-effect merges: [`curation.json`](../skills/taste-atlas/library/curation.json).
- Hand-made demos (built here, not in the lab; the `showpieces` family): write `demos/<family>/<id>.js` (+ `<id>.css`) to the same module contract, then add the entry to [`handmade.json`](../skills/taste-atlas/library/handmade.json) (id, family, element, kind, libs, name, feel, tech, source, licence, and `rebuilds`: the idea or reference ids it rebuilds; their INDEX.md lines then say "rebuilt as <id>", and `view.html?id=<that idea>` opens the rebuild). The generator indexes them and never deletes or rewrites their folder; a rebuild starts unjudged (the owner's verdict on the original stays on the original).
- Then `node scripts/build-library.mjs` (rebuilds index.json and INDEX.md from the committed files). With the private lab: `node scripts/build-library.mjs --lab <lab dir>` also refreshes `lab.json` and the lab's demo modules (hand-made families are kept). `node scripts/check-structure.mjs` checks the library is up to date.
