# Agents

This repository holds four agent skills under `skills/`: `taste-atlas` (the knowledge base and its index), `taste-design`, `taste-audit` and `taste-fix`. The last three read `../taste-atlas/`, so install all four together.

Using it: start at `skills/taste-atlas/SKILL.md`; it says where to go for each job. For a design or "make it fancy" request follow `taste-design`; to judge UI follow `taste-audit`; to fix findings follow `taste-fix`.

Editing it:
- Rules live only in `data/rules.json`. `skills/taste-atlas/RULES.md`, `quick/`, `full/` and `references/` (except `references/README.md`) are generated: edit the data, run `node scripts/build.mjs`, then `node scripts/check-structure.mjs`, which must pass before any commit.
- IDs are stable. Never renumber; retire an ID with `"retired": true`. A scanner pattern in `skills/taste-atlas/scripts/scan.mjs` is keyed by a rule ID.
- Add a rule only after the same failure shows up in two or more products or sessions; prefer a scanner pattern over a new sentence. Every rule needs a one-line check, a fix and at least one sourced piece of evidence.
- Owner votes set a rule's `confidence`; a contested rule is never S1. Do not delete a rule because of one vote.
- References are real, live products, text and links only: never images, never something built here. Import a curated set with `node scripts/build.mjs --import-refs <folder>`.
- Techniques are sketches, not references. Keep `techniques/recipes/gallery.json` in sync when you add a recipe, and check the root `index.html` (served over HTTP) shows it without console errors.
- Never paste code from React Bits, Aceternity, 21st.dev, Codrops, Shadertoy, Lygia or CodePen; link it or write your own from the idea.
