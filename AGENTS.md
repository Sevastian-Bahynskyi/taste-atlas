# Agents

This repository holds one agent skill, `skills/taste-atlas`. Start at its `SKILL.md`: it routes each kind of request to the right page and to the third-party skills that own craft and checks (Impeccable, Emil Kowalski's skill, apple-design, frontend-design, the Expo skills).

Editing it:
- **Element pages** (`skills/taste-atlas/elements/`) are hand-written. Each way needs a name, one line of what you see, where it's live (URL, or reel + second) and how to build it on web and app. ★ marks the owner's picks; remove what the owner rejects. The `## References` block between the `refs` markers is generated.
- **References** are real, live products, text and links only: never images, never something built here. They live in `data/refs.json` (with an `elements` list) and `data/qualities.json`; `references/` and the element reference blocks are generated. Import a curated set with `node scripts/build.mjs --import-refs <folder>`.
- After any edit: `node scripts/build.mjs`, then `node scripts/check-structure.mjs`, which must pass before a commit.
- Don't restate what Impeccable, Emil or the Expo skills already say; link the skill.
- Techniques are this repo's own sketches, not references. Keep `techniques/recipes/gallery.json` in sync when you add a recipe, and check the root `index.html` (served over HTTP) shows it without console errors.
- Never paste code from React Bits, Aceternity, 21st.dev, Codrops, Shadertoy, Lygia or CodePen; install it through its package or CLI, or write your own from the idea (`techniques/libraries.md` has the licence classes).
- `archive/` holds the round-7 rule system (146 rules, scanner, design/audit/fix skills), tag `rules-v7`. It isn't loaded by the skill.
