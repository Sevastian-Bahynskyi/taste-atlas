# References

A curated atlas of real, polished, live sites, apps and OS features that show what good taste looks like. Not a library: a few dozen references, each chosen because it carries one or more **qualities** well. Never something built for this repository; the technique sketches in [`../techniques/`](../techniques/README.md) are not references.

Index of everything: [index.md](index.md), with one generated page per quality in `qualities/`.

## How to pick

1. **Quality first.** What should the screen make people feel or understand? Pick one or two qualities from the index (for example "content moves through space", "a control explains its state"). A quality is the *why*.
2. **Then context.** Inside the quality page, find references whose **contexts** match where you are working (a landing hero, onboarding, settings, a product story). The same quality works in many contexts, and one technique can serve different qualities in different places: an effect is not a use case. Read **Not for** before you commit.
3. **Then technique.** Only now read **Technique**, **Needs** and **Build path**. If the reference depends on assets you don't have (art-directed renders, real product photos), it is the wrong reference for this project, however good it is.
4. **Set the dial.** Each reference says how it scales from subtle to loud. Product UI usually sits at the subtle end; one focal moment per screen.

Bring two or three references per decision, not one: the owner picks, and the pick is the direction.

## How to use one

- **Link, never copy.** Study the live page; build from the linked official docs or library examples in your own code. No screenshots of references go into a product or into this repository: references here are text and links only.
- **Build side by side.** Keep the reference open next to your build at the same size. Compare the quality, not the pixels: does yours carry the same idea, at the same restraint?
- **Check the build, not the reference.** A build from a reference still goes through the craft check in [`../checks.md`](../checks.md) and the skills it routes to (Impeccable, Emil, Expo). A reference never licenses a fault it does not need.
- **Native beats imitation.** When the platform has the thing (iOS Liquid Glass for glass, system sheets, the system tab bar), use the platform's own version.

## Entry fields

Each reference has: title and live URL, kind (site, app, os, concept), qualities, **why it is good**, **contexts**, **not for**, **dial**, **technique**, **needs** (assets that make or break it), **build path** (official docs and library examples) and what it was **built with**, when that is public, including any public note on Claude use. A date says when the URL was last checked.

## Updating

The pages here are generated from `data/refs.json` and `data/qualities.json` (schema below). Edit the data, then run `node scripts/build.mjs`; `node scripts/check-structure.mjs` verifies links, budgets and that no image slipped in. To import a new curated set from a folder that holds `refs.json` and `qualities.json`:

```sh
node scripts/build.mjs --import-refs <folder>
```

The import drops private fields (`captures`, `owner_signal`) and refuses entries with missing fields, unknown qualities or non-http links.

- `qualities.json`: `[{id, name, one_line, signals: [..], fails_when}]`, at most about 15.
- `refs.json`: `[{id, title, url, kind, by, qualities: [1–3 ids], why_good, contexts: [..], not_for, dial, technique, build_path: [{label, url}], assets_needed, built_with: {stack, claude, evidence}, checked, elements: [..], owner_mark?, status?: "candidate"}]`. A reference's full entry lives on its first quality's page; its other qualities link to it.

The first 32 references were checked live and rated Good by the owner on 9 Dec 2026 (two rated Bad were removed); ★ marks the ones the owner later said they love (seen live). Entries with `status: "candidate"` were added from the owner's finds but not yet judged: show one live before you lean on it. Every verdict, with how it was seen, is in [`../library/INDEX.md`](../library/INDEX.md). Worked examples rebuilt from them are in [`../techniques/showcase/`](../techniques/showcase/README.md).
