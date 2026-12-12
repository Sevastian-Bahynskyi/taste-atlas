# Craft basics (owner-added, 10 Dec 2026)

Short rules the owner chose from the reels. They add to Impeccable and Emil's skill; they don't replace them.

## Colour: 2 + 1 (Diego Aranda)
Two colours do 90 % of the work. One surprising colour gets 10 %, only on what you want pressed. Pairs from the reel: black/white + lime; navy/cream + coral; forest/beige + electric purple. A page with no third colour is a choice to defend, not a default.

## Spacing scale (Arshan Adili)
One scale: 4, 8, 12, 16, 24, 32 (then 48, 64 for sections). Related things sit closer. At most three gap sizes on one screen. Bigger text gets more padding. Snap to 8.

## Nested corners (Arshan Adili)
Inner radius = outer radius − the gap between them. When that nears zero, keep a small radius (2–4) so it doesn't look square. Check on the largest and smallest instance.

## Motion, 10 tips (Dzianis Kravchu; Emil's skill says the same in depth)
Shrink on press · a plain button or popover starts at 95 % with a fade; a morph from zero is right when one thing grows into another (pill → panel, card → page), because it grows out of the trigger · grow from the trigger · stagger lists · skeletons over spinners · roll numbers · shake on error · draw the check · exit faster than enter · be optimistic (show the result, sync in the background).

## No status dots (owner rule, 11–12 Dec 2026)
Never put a little coloured dot before a label to mark a state, still or animated: "● Live", "● Online", "● New", "● High risk", pulsing or breathing dots, ping rings, glowing beacons, radar rings, breathing halos. It is pure AI slop. A live or active state is shown by the thing itself (its content moving, the label's own words or weight, a colour change on the element). Dots that ARE content stay (a map point, a chart marker, a node in a diagram, a colour swatch). Remove any status dot you find while touching a screen.

## No side accent bars (owner rule, 11 Dec 2026)
Never mark a card, callout, quote or list item with a coloured bar down one edge (border-left stripe, inset box-shadow stripe). It is an AI-slop smell. Use the content, a heading colour, a tag or the whole surface instead.

## Back-gesture bugs (mobile, Arshan Adili)
Test these before shipping a flow: back mid-payment pays twice · back closes the whole app · back after send sends again · swipe back wipes the form · back from a deep link leaves the app · back skips screens · back restarts onboarding · back does nothing · back shows login while signed in · back opens a deleted page · back cancels an upload silently · an accidental edge swipe.

## Hero, 10 steps (Kevin Kopp)
The list lives on the hero page: [`elements/hero.md`](elements/hero.md). Its removals overlap Impeccable; its additions (full-screen imagery, spread layout, text reveal, media switch) are hero options.

## Show a shader on what suits it (owner rule, 12 Dec 2026)
A shader judged on the wrong picture looks broken. Check `techniques/recipes/inputs.json` first. Generators (liquid metal, mesh gradient, god rays, auras) show raw and full-bleed, never pasted on a poster. Filters get the picture they were made for: water, waves and lenses on real photos and landscapes; halftones on mid-tone portraits and products; glitch, VHS and CRT on a face or a night scene. Transitions get two pictures that belong together (same light, same subject family). Flat poster art and dark space scenes shred most filters. Look at every pairing before you show it.
