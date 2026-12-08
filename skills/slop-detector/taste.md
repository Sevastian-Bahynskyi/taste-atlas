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

## 6. Premium principles, sourced

The crafted side of the tells. Each line is short, testable and has a source.
Each principle is short, testable and sourced. "Slop tells" in tells.json are the failure side of these.

### Direction and authorship
1. **Ground the design in the subject.** Distinctive choices come from the subject's industry, materials and vernacular, not the category default. Source: Anthropic frontend-design skill, https://github.com/anthropics/claude-plugins-official/blob/main/plugins/frontend-design/skills/frontend-design/SKILL.md
2. **Spend boldness in one place.** One memorable element, everything around it quiet; "remove one accessory" before leaving the house. Source: Anthropic frontend-design skill (same URL).
3. **Plan, then review the plan against the brief.** If a part of the plan is what you would produce for any similar page, revise it before coding. Source: Anthropic frontend-design skill.
4. **The self-check: could someone guess your aesthetic from the category alone?** If yes (or category-plus-avoidance), rework. Source: Impeccable new-work, https://github.com/pbakaus/impeccable/blob/main/skill/reference/new-work.md
5. **Ask "would I notice if it disappeared?"** Premium work feels like it came from somewhere and has a voice. Source: Kosta Canatselis, https://world.hey.com/kostac/spot-the-slop-a-ui-designer-s-guide-to-fixing-ai-defaults-4c448c9c
6. **Replace one default with a choice, not another default.** Swapping purple for cream+terracotta recreates the tell; make the decision from a reference. Sources: Unslop UI, https://claudecodehq.com/playbooks/unslop-ui ; codemyspec, https://codemyspec.com/blog/vibe-coded-websites-look-the-same
7. **Write rules you can verify by looking** ("buttons are pill-shaped with a hard black shadow"), not "generous padding". Source: https://robotsonpayroll.substack.com/p/how-to-avoid-that-vibe-coded-look
8. **Restyle the words with the pixels.** Typography, colour, imagery and copy change together. Source: 925studios guide, https://www.925studios.co/blog/ai-slop-web-design-guide

### Typography
9. **One family or two, and if two make them clearly distinct.** Type carries personality; treat headline type as an active part of the design. Source: Anthropic frontend-design skill.
10. **A fixed role scale with distinct steps; ratio 1.125-1.25 for product UI; body measure 45-75ch.** Source: Impeccable typeset/operate, https://github.com/pbakaus/impeccable/blob/main/skill/reference/typeset.md
11. **Tune display type**: negative tracking on large headings (about -0.02 to -0.03em), `text-wrap: balance` on titles and `pretty` on body. Sources: Impeccable craft-floor; Jakub Krehel, https://jakub.kr/writing/details-that-make-interfaces-feel-better
12. **Tabular numbers for changing figures; optical alignment over geometry.** Sources: Jakub Krehel (same); Vercel Web Interface Guidelines, https://vercel.com/design/guidelines
13. **Inter is fine when it is a decision.** Linear pairs Inter with Inter Display for headings and calls the result consistent and restrained. Source: https://linear.app/now/how-we-redesigned-the-linear-ui
14. **On Apple platforms let the system font carry UI and support Dynamic Type; a brand face is for display moments.** Sources: Apple HIG Typography, https://developer.apple.com/design/human-interface-guidelines/typography ; Impeccable ios.md.

### Colour and depth
15. **Colour does a job.** Name tokens by function (action, feedback); accent for primary actions, selection and state only. Sources: Kosta Canatselis; Impeccable operate.md.
16. **Contrast, not hue, builds hierarchy; if everything is contrasted nothing stands out.** Source: NN/g visual hierarchy, https://www.nngroup.com/articles/visual-hierarchy-ux-definition/
17. **Greys carry a hint of the brand hue; text on colour is tinted from that colour, not grey.** Sources: Refactoring UI, https://www.refactoringui.com/ ; Impeccable craft-floor.
18. **Derive themes from few variables in a perceptual space.** Linear reduced 98 variables per theme to three (base, accent, contrast) using LCH. Source: Linear (same URL).
19. **Use real depth: two shadow layers, a semi-transparent border, tint toward the background hue; child radii concentric with the parent.** Sources: Vercel Web Interface Guidelines; Jakub Krehel.
20. **Pick one elevation device per surface** (border or shadow), not both plus a tint. Source: Impeccable craft-floor.
21. **Colour is never the only signal.** Source: Apple HIG Accessibility, https://developer.apple.com/design/human-interface-guidelines/accessibility ; Refactoring UI.

### Layout and hierarchy
22. **Tight groups, generous separation, more space above a heading than below.** Source: Impeccable craft-floor; Refactoring UI "Avoid ambiguous spacing".
23. **Make the primary thing larger, closer or heavier; let secondary things recede.** Source: Kosta Canatselis; NN/g (about two large elements, three sizes).
24. **Break symmetry once, on purpose** (a larger cell, an off-centre hero). Source: 21st.dev, https://21st.dev/blog/website-not-look-ai-generated
25. **Lead with the real thing**: product screenshot, demo or characteristic image instead of drawn placeholders. Sources: 21st.dev; 925studios (Loom, Notion, Amplitude examples).
26. **Structure encodes information.** Borders, numbering, eyebrows and dividers appear only when they mean something. Source: Anthropic frontend-design skill.
27. **Fewer borders, more space and background contrast.** Source: Refactoring UI.

### Interaction and motion
28. **One authored moment, not scattered effects; motion answers a user action.** Sources: Anthropic frontend-design skill; Impeccable craft-floor.
29. **Animate by frequency and purpose; keep UI animations under about 300ms; no animation on keyboard-initiated actions.** Source: Emil Kowalski, https://emilkowal.ski/ui/you-dont-need-animations
30. **Animate transform and opacity only; never `transition: all`; interruptible, reduced-motion variants.** Source: Vercel Web Interface Guidelines.
31. **Every interactive element has rest, hover, focus, pressed, disabled, loading and error states; focus is visible.** Sources: Impeccable operate.md; Vercel Web Interface Guidelines.
32. **Design all five states** (loading as skeleton, empty with a reason and action, error with retry, offline, stale) and test with very long content. Sources: vmobify, https://vmobify.com/blog/mobile-ui-ux-rules-ai-agents-get-wrong ; Vercel guidelines.

### Copy
33. **Words are design material**: plain verbs, sentence case, active voice, a CTA that says exactly what happens; an action keeps the same name through the flow. Sources: Anthropic frontend-design skill; Apple HIG Writing, https://developer.apple.com/design/human-interface-guidelines/writing
34. **Errors state the problem and the recovery; they do not apologise or stay vague; empty screens invite action.** Source: Anthropic frontend-design skill.
35. **One claim only your product can make, with a real number.** Test: cover the logo; does the copy still work on a competitor's site? Source: 21st.dev.

### Platform craft (mobile)
36. **Use the platform's navigation and controls, brand through tint, type, motion and content.** Tab bar for 2-5 sections, stack for hierarchy, sheet for self-contained tasks, grouped lists for settings. Sources: Impeccable ios.md and android.md; Apple HIG Tab Bars, https://developer.apple.com/design/human-interface-guidelines/tab-bars
37. **Hit areas 44x44 pt (iOS) / 48x48 dp (Android) with space between; respect safe areas, system Back and edge-to-edge insets.** Sources: Apple HIG Accessibility; Google Accessibility Help, https://support.google.com/accessibility/android/answer/7101858 ; Android layout basics, https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-basics
38. **Semantic colours with light, dark and increased-contrast variants; Dark Mode is designed, not inverted.** Sources: Apple HIG Color, https://developer.apple.com/design/human-interface-guidelines/color ; Impeccable ios.md.
39. **Show something immediately while loading; onboarding is brief and optional; ask for permissions in context.** Sources: Apple HIG Loading and Onboarding; vmobify.
40. **Polish is the finish pass, not an afterthought: align labels, icons and buttons until it feels right after minutes of use.** Source: Linear redesign write-up.


## Sources

- The method and the owner-voiced rules come from a 2026 mobile redesign where an audit-only pass failed and a references-first pass succeeded.
- [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines) and [Material 3](https://m3.material.io): platform conventions.
- [Refactoring UI](https://www.refactoringui.com/): hierarchy by size, spacing systems, depth from light.
- [impeccable](https://github.com/pbakaus/impeccable): anti-pattern lists for agent-built UI.
- [Anthropic frontend-design skill](https://github.com/anthropics/skills): "avoid generic AI aesthetics".
