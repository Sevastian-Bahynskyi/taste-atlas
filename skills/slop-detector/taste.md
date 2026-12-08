# Taste: how "good" is decided

Shared by `slop-detector` and `unslop`. It states how a design reaches "good", and what premium looks like when it gets there. A project's own taste file, brand rules or the owner's marks always win over this file.

## 1. Removing slop is not design

A list of tells is a floor. It catches mistakes; it never sets a direction and never proves a screen is good.

A redesign that works only from a checklist (remove the gradients, regroup, change the palette) tends to come out *boring*, then worse, and often deletes something the owner loved. The cause is always the same: the work had no references.

- Start visual work from **references** and the owner's marks, not from the tell list.
- Never remove a feature or a look the owner might like without showing what goes and asking first.
- **Never grade your own work with your own rules.** The owner, or an independent reviewer holding the owner's marks, judges it.
- Approving a token list or a palette in text is not approving a look. Show it on a real screen.
- Never swap one trend for another (§ 5).

## 2. How "good" is decided

1. **References first.** Collect real screens from well-loved products in the same category and a few outside it (public App Store screenshots, live sites, Awwwards and Godly for the web, Mobbin-style libraries when available). Put them on one page where the owner can mark love or hate and leave a note. Work out *why* each loved screen works: the one idea it carries, its type scale, its density, its one moment of richness.
2. **Directions.** Make several clearly different directions, each tied to the product's core idea, each clickable "almost like using the app". Never a still mock-up alone.
3. **Narrow by the owner's picks.** Keep what was loved, drop what was hated, mix. If a new round is worse, go back to the liked version and refine it.
4. **The prototype is the specification.** Once approved, build it one to one and lose no existing feature. Before building, list what the prototype doesn't show and ask.
5. **The owner judges on a real screen**: the phone in their hand, the page in their browser, both themes, real content. Not a description, not a token table, not your own score.
6. **Pairwise, never a scale.** To compare two versions, show both side by side in random order and ask which better meets the goal without adding a tell; swap the order and ask again. Two agreeing answers decide; a split goes to the owner.

Breadth for its own sake doesn't work. Fifteen weak prototypes lose to three strong ones with a clear brief.

## 3. What reads as premium

Tendencies, not laws. Each comes with where it was learned.

**Idea and meaning**
- **The screen says what the product is at a glance.** "Good-looking but generic" fails, however polished: if you can swap the product's name for another and the screen still fits, it has no decision in it yet (the *template test*).
- **One focal moment per screen.** One element carries the richness: a photo, a number, an illustration, one living effect. Chrome, controls and body text stay quiet.
- **Colour means something.** It marks state, ownership or the product's idea. Pick it by a rule (a role, a meaning), not by eye. A colour nobody can explain is decoration.
- **Content is the decoration.** Real photos, real data, the user's own words and drawings beat blobs, meshes and stock art.

**Form**
- **Hierarchy from size and space, not weight and caps.** At least three size steps; display weight rarely above 700; sentence case.
- **Spacing has rhythm.** Related things sit close, groups sit apart; one spacing value everywhere means proximity tells nothing ([Refactoring UI](https://www.refactoringui.com/)).
- **One style family.** One icon set at one stroke, one radius system by role, one light direction, one shadow vocabulary. "We can do something crazy, but we should be very unified."
- **Material over shine.** Grain, paper, ink, glass that refracts, real light with a source. Not glossy orbs, chrome or foil.
- **Depth from surface steps.** A slightly lighter or darker surface, a hairline at most. Not border plus wide shadow plus glow on one element.
- **Platform-native.** iOS feels like iOS and Android like Android: their navigation, sheets, controls, haptics and type ([Apple HIG](https://developer.apple.com/design/human-interface-guidelines), [Material 3](https://m3.material.io)). A website doesn't need to look like an app, and an app never looks like a website.
- **Real things look real.** A drawn object keeps the detail that makes it that object; pinned-up pictures come in two or three sizes, not a uniform grid.

**Craft**
- **No seams** between parts that should be one piece; overlapping items get a light or translucent edge, never a dark outline.
- **Every theme holds.** Check contrast and drawings in light and dark, at the largest text size, at phone width.
- **Conventions unless there's a reason.** Weeks start on the locale's day, Back returns where you came from, the primary action sits where thumbs expect it.
- **Every element earns its place.** Something with no function, two of the same thing with no reason, a title repeating its component: remove or explain.
- **Human marks over machine polish.** Slightly rough, hand-made, alive (a boil on a drawn line, grain that moves) beats a perfect generated sheen.

**Motion**
- **Believable.** Liquid fills from the bottom, the card under a swiped card is there, the last frame looks intended.
- **Calm and purposeful.** Small idle life where it was asked for; state changes 200–350 ms with ease-out; no bounce on things no finger moved; content visible by default.
- **Buggy motion is worse than none.** A flicker or a killed animation is a bug to fix first.

**Copy**
- **Short and direct.** Name what happens, in the product's own nouns. No hype words, no brackets, no meta lines that only say what a thing is.
- **Facts as pictures.** "It must be visual" when a picture would do.
- **Don't lead with "AI".** Name the outcome.

## 4. Showing work to the owner

- **Visual first.** A page with the thing running, not a description. Short and schematic; a picture or a box diagram before text.
- **Recommend.** Propose your pick and why; ask at most a few one-line questions.
- **Variants for anything new and visible:** three on the same screen, the owner picks, then build exactly that.
- **Publish pages; never leave a local preview open in the owner's browser.**

## 5. Never swap one trend for another

Removing a tell doesn't license the next default. These are trend swaps, and each is a finding:
- purple gradient → cream paper background with a soft serif display, by reflex;
- glass everything → neumorphism everything;
- Inter → another "safe" geometric sans with nothing else changed;
- emoji icons → a random icon pack in a different style from the rest;
- an AI blob mesh → an AI grain mesh.

A fix uses the project's existing tokens and direction, or becomes a proposal for the owner. When the project has no direction yet, the fix is the plainest correct version plus a note that the look needs references (§ 2), not a new aesthetic picked by the agent.

## Sources

- The method and the owner-voiced rules come from a 2026 mobile redesign where an audit-only pass failed and a references-first pass succeeded.
- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines) and [Material 3](https://m3.material.io): platform conventions.
- [Refactoring UI](https://www.refactoringui.com/): hierarchy by size, spacing systems, depth from light.
- [impeccable](https://github.com/pbakaus/impeccable): anti-pattern lists for agent-built UI.
- [Anthropic frontend-design skill](https://github.com/anthropics/skills): "avoid generic AI aesthetics".
