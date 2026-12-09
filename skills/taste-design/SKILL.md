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
3. If the atlas has nothing fitting, find real references (live sites, App Store screenshots, the platform's own apps) and say where they came from. Never use something an agent built as a reference.

## 3. Propose directions

- Two or three clearly different directions, each tied to the product's idea and to named references, each with: the quality, the reference, where the focal moment sits (one per screen, A3), the technique and its cost.
- Recommend one and say why. Show directions on the real screen with real content, in both themes, at phone width: a running page, not a description or a token list.
- The owner picks. Anything that changes identity (palette, type family, a new effect, the layout of a key screen) waits for that pick.

## 4. Build

- Decide where the assets come from before building: [`techniques/assets.md`](../taste-atlas/techniques/assets.md). If the quality depends on an asset you cannot make well, say so with the direction.
- Build exactly the chosen direction; lose no existing feature or state.
- Technique last: [`techniques/README.md`](../taste-atlas/techniques/README.md) for recipes and porting, the linked build paths for the rest. Install or write your own code; never paste restricted code (E10).
- Prefer the platform's own material and controls (H3, N4, N11). Ship a still or CSS version first, then the effect.

## 5. Verify side by side

1. **Against the reference:** the reference and your build open at the same size. Does yours carry the same quality at the same restraint? Write one line on what matches and what does not.
2. **Against the rules:** walk [`RULES.md`](../taste-atlas/RULES.md) sections 1, 2 and 4 (taste, UX laws and platform floor, motion and effects), then run the scanner and the screenshot tells. The [audit skill](../taste-audit/SKILL.md) has the report format.
3. **Never grade your own work.** Ask a fresh reviewer (a subagent with only the screenshots, the reference and RULES.md) for the rule pass, and ask the owner for the taste judgement. Compare versions pairwise, never on a scale.
4. Screens to check: phone width and desktop (or both mobile platforms), light and dark, the largest text size, reduced motion, slow network.

## Done when

The chosen direction is built one to one, the side-by-side note is written, the rule pass has no S1 fail, contested rules are listed for the owner, and the owner has seen it running.
