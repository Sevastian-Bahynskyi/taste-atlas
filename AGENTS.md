# Agents

This repository holds three agent skills under `skills/`: `effects-atlas`, `slop-detector` and `unslop` (each has a `SKILL.md` entry point). `unslop` reads `slop-detector/taste.md` and `tells.md`, so install all three together.

When a task asks for a gradient, a background, a glow, a shader, "something fancy" or a premium feel, read `skills/effects-atlas/SKILL.md` and follow it. Propose 2–4 options from `catalog.md` with references, then build the chosen one from `recipes/`.

Editing this repo: keep `recipes/gallery.json` in sync when you add a recipe, and check the gallery (`index.html`, served over HTTP) shows it without console errors.

When a task asks whether UI looks AI-made or generic, or to audit a design, read `skills/slop-detector/SKILL.md`. When it asks to fix or "deslopify" UI, read `skills/unslop/SKILL.md`. Keep tell IDs in `tells.md`, `fix-protocol.md` and `scripts/scan.mjs` in sync.
