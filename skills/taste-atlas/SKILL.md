---
name: taste-atlas
description: Use whenever building or correcting website or mobile-app UI. Triggers include building a component, a screen or a page; fixing one; "make it better", "make it memorable", "this looks generic or AI-made"; "what are the options for X?"; "what style could this be?"; and looking for inspiration. Knows the elements (navigation, tab bar, buttons, toggles, forms, hero, steps and how it works, lists, cards and galleries, sheets, footer, backgrounds, text motion, scroll and pointer effects, transitions, numbers, empty and error states, onboarding, logos), each with several ways to build it and live examples. Also knows named styles, 37 live references, and free and paid sources and libraries. Routes craft and checks to Impeccable, Emil Kowalski's skill and the Expo skills.
---

# Taste Atlas

The atlas widens what you consider before you build. It answers three questions: what exists out there, how many ways a thing can be done, and where each is live. It also gives a light flow for building with the owner's picks.

It is not a rulebook. Craft and checks come from the skills in "Who does what" below; the atlas adds the ideas and the owner's taste.

## Route the request

| The ask | Do | Open |
|---|---|---|
| Build a component ("a pricing toggle", "the tab bar") | Step 4 straight away: 2–3 options, the owner picks, build. Use the project's style if it has one. | [`elements/<x>.md`](elements/README.md), [`sources.md`](sources.md) |
| Build a screen or a page | Steps 1–5 | [`styles.md`](styles.md) at step 2, [`elements/`](elements/README.md) at step 4 |
| Fix or polish something | Diagnose with Impeccable `critique` or `audit` (web) or `expo-design-system` (app). Fix the craft faults. For each weak element, offer options instead of only removing things. | [`elements/`](elements/README.md), [`checks.md`](checks.md) |
| "Looks generic", "feels AI-made", "flat", "grey" | Run Impeccable `critique` (its detector lists the tells), then name the top 3 reasons, one line each. Then propose: a named style, a 2 + 1 palette, and options for the one or two elements that would change it most. Removing things alone is never the answer. | [`problems.md`](problems.md), [`styles.md`](styles.md) |
| A problem, not a component ("people don't get it", "nobody clicks") | Pick 2–3 moves from different rows, then build the chosen one | [`problems.md`](problems.md) |
| "What exists?", "show me options", inspiration | Start from the owner's liked entries, then named ways and live links. Offer to open or run them. | [`library/INDEX.md`](library/INDEX.md), [`elements/`](elements/README.md), [`references/`](references/index.md), [`sources.md`](sources.md) |
| Choose a style | 3 named styles, each with a 2 + 1 palette, a type pairing and a live example | [`styles.md`](styles.md) |
| Mobile app | As above, native first | [`mobile.md`](mobile.md) |

## Use it as experience, not a menu

The pages are what a well-travelled designer has seen: what exists, what can be built, and with which parts. Read them before you think, then think about this product. The answer is often something no page lists.

- **Start from the job:** what the screen must do, for whom, and with what content. A reference earns its place only if it serves that.
- **Decide what each option is:**
  - *Adopt:* a known way fits as it is (a native tab bar, a checkout like Stripe's). Say so; reinventing a solved pattern is not creativity.
  - *Adapt:* take the mechanism from a reference and move it onto this product's content, brand and platform.
  - *Invent:* combine two references, or change one thing about a known way (its trigger, material, scale or timing), until it becomes something new.
- **Offer 2–3 options that differ in kind, and make at least one adapted or invented.** For each, name what it grew from and where that can be seen live (a URL, or a reel and the second).
- **Leave a reference out** when it fights the content, the platform or the brand. A reel the owner liked shows an idea they like, not something every product needs.
- **The ★ marks show the owner's taste.** Use them as a compass for new ideas, not a list to repeat.

**Start from what the owner already liked.** Before offering options for an element, read that element's block in [`library/INDEX.md`](library/INDEX.md): `sed -n '/^## cards-galleries/,/^## /p' library/INDEX.md`, or `grep -i "<name>"` (every alias is on the line). Offer from its ★ and ✓ entries first, then add adapted or invented ones; don't re-offer a ✗ unless asked. Then open the element page, so you also see everything else that exists.

**Keep it cheap:** grep the index or read one element block, never the whole library or `demos/`. Open a demo file only when you build that thing. To show one running: `library/view.html?id=<id>` ([how](library/README.md#see-it-live)).

## Owner verdicts

- Every verdict records how the owner saw the thing: `live`, `preview` (clip, capture, reel) or `unseen`. A "no" given unseen is not a ban (`?` in the index): show it and ask again.
- Two verdicts that disagree on one effect (same id, or ids joined by an alias): ask again with it running. The newest does not silently win.
- A project ban names an index id. A review page plays the thing (a running demo or a recorded clip), never only an outbound link.
- Record new verdicts in `library/verdicts.json`, then `node scripts/build-library.mjs`. Details: [`library/README.md`](library/README.md#verdict-rules).

## The flow for something new

1. **Idea and structure.** List the sections or screens, with one line each on what it carries. The owner approves the structure before any UI.
2. **Style and palette.** Offer 2–3 named styles from [`styles.md`](styles.md), each with a 2 + 1 palette and a type pairing. Show them on the real content when you can. The owner picks.
3. **Plain working build.** Use real content, working controls, the picked tokens, and native controls on mobile. No effects yet.
4. **Element pass.** For each element that deserves it, build 2–3 running options from at least two sources.
   - Web: show them side by side; Impeccable `generate` or `live` can cycle them.
   - App: put them behind a dev switch on the simulator.

   The owner picks; build that one exactly, and lose no feature or state.
5. **Check** in one bounded round:
   - web: Impeccable `audit` and `polish`, then Emil's review;
   - app: `expo-design-system` and `expo-animation`;
   - both: [`checks.md`](checks.md).

The owner's picks are the quality gate. Don't grade your own work on a scale, and don't use a Claude judge in place of the owner.

## Colour: 2 + 1

Two colours do 90 % of the work. One surprising colour gets 10 %, only on what you want pressed. Always state the three colours. If a page reads grey, run 2 + 1 again or Impeccable `colorize`. Grey is not taste.

## Look, then rebuild

Paid libraries and prompt shops still show what they sell. For any reference:
1. Open it live and record it.
2. Name the element, trigger, timing and states.
3. Rebuild it from free parts with the product's own content.

Never paste their code or prompt text, and never copy their images, fonts or logos. The full method and every source are in [`sources.md`](sources.md#look-then-rebuild).

## Who does what

| Skill | Use it for |
|---|---|
| **Impeccable** (`impeccable`) | Product context, the craft floor, and the commands `critique`, `audit`, `polish`, `harden`, `clarify`, `colorize`, `bolder`, `quieter`, `animate`, `generate`, `live`. Keep its setup (`context`, the craft floor) before UI edits. **When this flow runs, steps 1–2 belong to the atlas:** feed Impeccable the picked style and palette and call it by command, not through its `init`/`new-work` direction flow. Its scores inform the work; the owner's pick decides. |
| **Emil Kowalski** (`emil-design-eng`) | Web motion and press feel: easing, origin, timing, transitions vs keyframes. Web only. |
| **apple-design** | Gestures, springs, interruptible motion, materials, on the web |
| **frontend-design** | Committing to a bold direction and type at step 2 |
| **Expo skills** | Everything "how" on mobile; see [`mobile.md`](mobile.md) |
| **The project's design skill** | Brand, the owner's taste, project rules. It always wins. |

Don't restate what those skills already say. The atlas holds what exists, where it lives and what the owner liked.

**Precedence:** the project's own skill and the owner's marks come first, then platform conventions (Apple HIG, Material, iOS 26 Liquid Glass), then the atlas. A native pattern is never "slop".

## Habits worth keeping

- **Read the context first:** what the screen is for, the platform and version, the stack in `package.json`, and the brand files.
- **Check what the idea needs.** If it depends on photography, film or 3D you don't have, say so with the option, or pick one that runs on type, layout, data or interaction.
- **Build phone first** (390 px), then desktop. Gestures work with one thumb; nothing needs hover.
- **One signature moment per page;** everything else supports it. If another section must be memorable too, make it the signature and quiet the hero, or give it a quieter version of the same idea.
- **Never swap one trend for another.** When removing a focal effect, bring 2–4 replacements for the owner to choose from.
- **Finish pass:** wrapped or clipped labels, overflowing fields, controls that do nothing, dates that don't match their weekday.

## Files

- [`library/`](library/README.md): every demo, reference and idea the owner judged, with verdicts (how seen), aliases and running code; [`INDEX.md`](library/INDEX.md) by element.
- [`elements/`](elements/README.md): 20 element pages, each listing ways, live examples, the web and app build, where the third colour goes, and references.
- [`problems.md`](problems.md): common problems and different moves for each.
- [`styles.md`](styles.md): named styles, each with a palette, type and examples.
- [`sources.md`](sources.md): where to look, free and paid, and how to rebuild from looking.
- [`references/`](references/index.md): 37 live references (32 owner-approved, 5 candidates), by element, quality and context.
- [`checks.md`](checks.md): the owner's craft rules (colour, spacing, corners, motion, back gesture, hero).
- [`mobile.md`](mobile.md): native first, which Expo skill does what.
- [`techniques/`](techniques/README.md): this repo's own recipes (143 shaders incl. 60 transitions, galleries, showcase demos), the effects catalog, the library list with licence classes, and asset sourcing.
- [`gradients.md`](gradients.md): what a premium gradient is (measured from grainient.supply), 18 OKLCH palettes, and the shader and CSS recipes. Gradients aren't slop; bad gradients are.
- [`scripts/`](scripts/README.md): `verify.mjs` for web captures, frame strips and recording references.
