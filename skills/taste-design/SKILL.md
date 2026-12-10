---
name: taste-design
description: Choose a visual direction from real references and build it without AI slop. Use when someone asks to design or redesign a screen, a landing page, an app flow or a component, asks for "something fancy", "premium", "make it pop", a hero, a background, a glow, a shader or an effect, or asks "what would look good here?". It picks qualities and references from the taste-atlas, proposes 2–3 directions, builds the chosen one and verifies it side by side against its reference and the rules.
---

# Taste: design

Designs from references, never from the category average. Knowledge lives in [`../taste-atlas/`](../taste-atlas/SKILL.md); this file is the procedure.

## 1. Read the context

- What the screen is for, who uses it, the one thing it must make clear.
- Platform and version (web, iOS, Android; iOS 26+ means Liquid Glass and the floating tab bar are native), stack (`package.json` or equivalent), design tokens, brand files.
- The project's own taste, brand or exemptions files win over the atlas. So do the owner's marks.

## 2. Choose qualities, then references

1. From [`references/index.md`](../taste-atlas/references/index.md), pick **one or two qualities** the screen should carry (what it should make people feel or understand).
2. Inside each quality page, pick references whose **contexts** match this screen; read **Not for** and **Needs**. One technique can serve different purposes in different settings: choose by quality and context, not by effect.
3. **Check each reference's Needs against the assets you can get.** With no asset budget (no photography, film or 3D), prefer references whose quality comes from type, layout, data or interaction; a reference that depends on commissioned film is lost before you start. When a reference's face or palette is this category's default (C8, C3), take its role, not the face.
4. If the atlas has nothing fitting, find real references (live sites, App Store screenshots, the platform's own apps) and say where they came from. Never use as a reference something an agent built on its own; a build where a named human owned the art direction and the assets counts (say who).

## 3. Propose directions

- **House-style check first (A13).** Read the five newest entries in [`data/outputs.json`](../../data/outputs.json) (newest first; outputs from this same session count too). A direction that matches one of them on three of background, accent, display face and signature effect needs a reason from this product's references, or a different direction.
- Two or three clearly different directions, each tied to the product's idea and to named references, each with: the quality, the reference, where the focal moment sits (one per screen, A3), the technique and its cost.
- For the recommended direction, write one line per section: the idea that section carries and what in it belongs only to this product. A section with no line will become a stock grid.
- Recommend one and say why. When the owner is reachable, show directions on the real screen with real content, in both themes, at phone width: a running page, not a description or a token list.
- The owner picks. Anything that changes identity (palette, type family, a new effect, the layout of a key screen) waits for that pick. **If the owner can't be reached,** describe the other directions in text with their references, build only the recommended one, mark every identity choice as pending in the report, and don't start a second page on the same identity.

## 4. Build

- **Assets are a gate.** Before building, write the asset table: source ([`techniques/assets.md`](../taste-atlas/techniques/assets.md)), licence, pixel size against the largest displayed size × device pixel ratio (at least 1.0), bytes. If the quality depends on an asset you can't make well, say so with the direction.
- **One signature effect per page.** Every other interactive block is static, CSS-weight or visibly quieter (A3).
- **Every section has a point of view.** Quieter is not generic: each section below the first screen passes the template test (A2) on its own. A stock card grid, feature row or shop grid that would fit any product fails, however tidy. Spend the craft on the page first, then verify; the process must not eat the build.
- **Phone first.** Build and check at 390 px, then enhance for desktop. Every gesture works with one thumb, sets `touch-action`, handles `pointercancel`, needs no hover and traps no scroll.
- Build exactly the chosen direction; lose no existing feature or state. Technique last: [`techniques/README.md`](../taste-atlas/techniques/README.md) for recipes and porting. Install or write your own code; never paste restricted code (E10).
- Prefer the platform's own material and controls (H3, N4, N11). Ship a still or CSS version first, then the effect.

## 5. Verify side by side

Capture with [`scripts/verify.mjs`](../taste-atlas/scripts/verify.mjs): `shoot` (phone, desktop, dark, reduced motion, 200 % text, 320 px), `perf` (the gate below, pass/fail) and `strip` (frame strips: flick, hold-then-release, idle).

1. **Against the reference:** the reference and your build open at the same size. Does yours carry the same quality at the same restraint? Write one line on what matches and what does not.
2. **Against the rules, in this order:** the [RULES.md](../taste-atlas/RULES.md) **First pass** on the rendered screen; the motion craft E7 and E11–E16 for every living effect (hold-then-release, 30 and 120 Hz, idle 5 s, grab mid-flight, screen reader on); the performance gate below; then the scanner (`scripts/scan.mjs`) as a supplement, since it sees only code.
3. **A fresh reviewer is mandatory.** A subagent gets only the 390 and 1440 screenshots (plus `--steps` scroll shots: a full-page shot shows a pinned section as empty space), a frame strip of each living effect (a still page: its load sequence), captures of the references (`verify.mjs ref <url>`, kept private, never committed) and the First pass; no code, no brief. It answers: (a) reference vs build, pairwise: which carries the quality? (b) the three things that look most like an AI made this; (c) the moment that felt broken or unfinished; (d) which section could belong to any product; (e) would a demanding client pick this over a competent default build, and why not. A second reviewer reads the effect code against E11–E16. Answer every line before "Done". Never grade your own work; compare versions pairwise, never on a scale.
4. **Finish pass:** wrapped or clipped labels, fields that overflow, controls that do nothing (`#` links, an Undo with no effect), every weekday checked against its date's year.
5. Screens to check: phone width and desktop (or both mobile platforms), light and dark, the largest text size, reduced motion, slow network, no WebGL.

## Done when

- The chosen direction is built one to one, the side-by-side note is written, and the output is added to `data/outputs.json`.
- The First pass has no S1 fail, every reviewer line has an answer, and contested rules are listed for the owner.
- **Performance gate** (390 px, 4× CPU throttle): 0 animation frames after 2 s without input and when off screen; under 100 ms of main thread per second in every section; no task over 200 ms; full-screen canvases at DPR ≤ 1.5 on touch; total decoded image memory stated.
- The owner has seen it running.

Budget for the whole loop (references, directions, assets, build, two capture rounds, reviewers, fixes): about 1.5–2 hours for one page, not 30 minutes. When time runs short, cut in this order: the text alternatives, the second capture round, the code reviewer. Never cut the fresh reviewer or the finish pass: they catch what you can't see.
