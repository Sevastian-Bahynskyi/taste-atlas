# Teardowns: places and organisations

How to read these: [README](README.md). **Seen** = captured live on 24 Dec 2026 at 1440×900 (and 390×844 where a phone line exists). **Read** = from the linked write-up, not checked by us. `vh` = one screen of scroll.

## Son Daven

[sondaven.com](https://sondaven.com/en) · distinctive to showpiece · hotel project seeking investors · Awwwards Site of the Month, June 2026, 7.62 · dev **8.09** · CSSDA Website of the Day · read: [Animorio](https://animorio.com/en/journal/son-daven-how-its-made/)

- **Idea:** the hotel does not exist yet, so the valley is drawn: mountains, sheep and birds as engravings made of vertical lines.
- **First five seconds (seen):** dark brown, a walking sheep of ruled lines, the name across the full width in the same hatching. The loader already contains the whole visual language. Then the building photo with "up to 10%" and "up to 30%" beside the name: the investor's question is answered on screen one.
- **Scroll, 36.9 vh (seen):** photo hero shrinking into a hatched landscape 4.0 → one quoted sentence between engraved flowers 1.0 → about 2.2 → map of the valley 2.2 → **why here, 9.4 pinned: cards crossing a sky of birds** → timeline 1.7 → apartments 2.2 → figures 1.2 → seasons 1.3 → developer 3 → gallery 1.4 → news 1.4 → offer 2 → questions 2 → a tower of sheep 2.
- **Type:** a serif at 144, 72 and 40 px, −0.064 em, line-height 0.83 to 1.0, against an extended sans in capitals at 10 to 16 px with +0.08 em. Display is tight and tall, labels are wide and flat: opposite proportions, no middle.
- **Colour:** two, sand #A89474 and brown #2C2824, swapping roles every one or two sections. Photos are the only other colour.
- **Signature (read):** one shader reads brightness per cell of a 100×100 grid and draws a line that wide. Animating only the black and white points (25/200 to 45/175 on scroll; 1.2 s for summer to winter) makes the picture draw or erase itself.
- **Quiet:** apartments, figures and questions are plain ruled tables.
- **Phone (seen):** 26.6 vh. Hatched mountains and the sheep tower survive; the crossing cards become a plain column.
- **Stack:** Webflow, GSAP, Lenis, Barba, raw WebGL.
- **Steal:** run every image through one drawing rule. It makes mixed photography, video and illustration look like one hand.
- **Wrong:** the loader waits for 120 frames (over 7 s in our run, on a slow machine); no reduced motion; the notice "by continuing you agree" sits on every phone screen until dismissed.

## Maxima Therapy

[maximatherapy.com](https://maximatherapy.com/) · distinctive · therapy provider · Awwwards SOTD 7 Apr 2026, 7.73 · dev **7.98** · read: [Rick Xi](https://rickcreates.com/design/r/2026-04-07-maxima-therapy)

- **Idea:** "see life from a different angle" taken literally: nothing on the page sits quite straight.
- **First five seconds (seen):** letters tumble in and settle into the sentence by 3 s; at 4.5 s the last word, ANGLE, tips over; by 7 s the page has opened onto a giant illustrated wheel. The joke explains the brand before any paragraph.
- **Scroll, 12.4 vh (seen):** wheel 1.1 → **pile of tilted service cards, peeled off one at a time, 3.9** → one sentence 0.6 → a 575 px word, "learn", over a photo with drawings on top 1.5 → heading with stickers 2.5 → big illustration → three steps 0.8 → next programme in green 1.9.
- **Type:** Robuck Rounded capitals at 214 and 62 px, line-height 0.80; ABC Diatype Rounded 19 px body, 33 px intro. Ratio 11 : 1.
- **Colour:** red, blue, yellow, green on two creams, always flat; each programme owns one ground.
- **Signature (read):** the wheel turns 90° per programme, tips 3° first, overshoots about 6° and rests after about 2 s. Anticipation and overshoot are what make it feel heavy.
- **Quiet:** the practical part (referral, plan, sessions) is a plain white card with three rows.
- **Phone (seen):** 11 vh; wheel, card pile and tilted word all survive, because they are transforms on simple shapes. Buttons are large and never hover-only.
- **Weight (seen):** 1.7 MB, 108 requests, reduced-motion rules present. The best dev score among the ordinary organisations in the sample.
- **Steal:** pick one physical rule (everything is a few degrees off) and apply it to cards, menu, photos and section edges.
- **Wrong:** the opening replays on each visit (read); three and a half screens for four services is slow for someone comparing providers.

## MindMarket

[mindmarket.com](https://mindmarket.com/) · distinctive · research company · Awwwards Site of the Month, Dec 2025, 7.85 · dev 7.55 · read: [Awwwards case study](https://www.awwwards.com/mindmarket-case-study.html), [Rick Xi](https://rickcreates.com/design/r/2025-12-29-mindmarket)

- **Idea:** the service is a connection between people, so one thread runs through the page and you pull it with the scroll.
- **First five seconds (seen):** logo drawn in one stroke on cream (1.7 s), curtain up on solid green with three words at 140 px and a crowd of drawn people at the bottom edge.
- **Scroll, 15.3 vh (seen):** hero 1, covered by a rounded cream sheet 0.9 → **the ribbon with four stops, about 5** → a drawn crowd in grass 1 → repeat of the hero promise 1.3 → photo crossed by a yellow loop of text 1 → three numbers stacking 2.4 → articles 1.2 → clients 1.1 → yellow footer 1.
- **Type:** Inter 500, and only Inter, saved by size and −0.06 em: 140, 81, 53, 40, 30, 20 px. A plain face is fine when the drawing carries the character.
- **Colour:** green, cream, charcoal, plus four accents each owned by one part of the business and repeated on its button and page.
- **Signature:** an SVG path about a quarter of the window wide, in two halves with a gradient shadow where it crosses itself (read: first half 0 to 0.9 with a custom ease, second half linear, shadow over 0.15). Because the shadow is the only gradient in flat art, the crossing is where the eye goes.
- **Contrast of clocks:** the ribbon is scrubbed, the characters at each stop spring in once (1.75 s elastic) and then loop. Scroll-bound and self-running motion are kept apart.
- **Phone (seen):** 13.1 vh, no intro, same ribbon and four stops, props fixed.
- **Weight (seen):** 1.4 MB, 133 requests. A Site of the Month with no video and no 3D.
- **Steal:** a scrubbed line thick enough to be terrain, with cards sitting on it.
- **Wrong:** the hero message is repeated almost word for word at 7 vh; unattributed "60+ / 400+ / 50+" figures are the weakest beat.

## Squarespace Foundations

[brand.squarespace.com](https://brand.squarespace.com/) · distinctive · public brand book · Awwwards SOTD 1 Sep 2026, 7.38 (read) · dev 7.22 (read) · read: [Animorio](https://animorio.com/en/journal/squarespace-foundations-how-its-made/)

- **Idea:** a brand book you operate. The home page is six full-screen covers, each made only of its own subject.
- **First five seconds (seen):** "100% Loading" set enormous along the bottom edge, title rising out of a slot, then the six covers orbit a sentence in perspective before one takes the whole screen.
- **Structure (seen):** one screen, no scroll; the wheel steps through covers: black mark on white, a single letter g with its curve handles, one object on brown for colour, light on black for photography, a costume scene for campaign, a pile of interfaces for motion. Full contrast flips from cover to cover do the work of transitions.
- **Type:** Clarkson 400 only, 80 px at −0.04 em and line-height 0.80, 24 px, 16 px.
- **Colour:** black, white and whatever the photograph brings.
- **Interaction (read):** a type tester you write in, colour stripes that widen by distance to the pointer, an alphabet on a wheel that turns 6.5 steps. All pointer movement uses one time-corrected damping line with a different strength per element.
- **Quiet:** two words of navigation and two arrows.
- **Steal:** a cover per section that shows the subject at its most extreme crop. No labels needed.
- **Wrong:** 151.7 MB counted while idling on the home page, 110 of it video; the type tester locks scroll until it finishes (read); no reduced motion (read).

## Dropbox Brand

[brand.dropbox.com](https://brand.dropbox.com/) · quiet to distinctive · public brand guidelines · Awwwards Site of the Month (day award 12 Feb 2025, 7.67) · dev **7.80** (responsive 8.6, animation 8.4)

- **Idea:** the logo is a set of folded planes, so the guidelines are a floor plan that assembles itself.
- **First five seconds (seen):** hairlines slide in, meet, and draw the logo as their crossing points; then one sentence sits in one cell of the grid the lines left behind.
- **Scroll, only 3 vh (seen):** sentence 0.3 → a blue square with a second sentence while coloured panels wait at the edges 0.7 → the camera pulls back and **nine panels lock into one full-screen map** by 2 vh. Then it stops: the map is the navigation.
- **Type:** Sharp Grotesk 700 at 29 to 36 px, −0.02 em; Atlas Grotesk 14 px. Nothing is large, because the blocks are.
- **Colour:** each chapter owns one saturated ground with its label in a darker tone of the same hue. No black text on colour.
- **Quiet:** each panel holds one word and one glyph (two quotation marks, "Aa", a curve with handles).
- **Weight (seen):** 2.4 MB, 2.15 of it fonts; no canvas, no images. It is DOM and SVG.
- **Steal:** end the scroll on a menu. The story hands over to navigation instead of to a footer.
- **Wrong:** the consent card covers the menu's lower left for as long as it is ignored; 14 px body for a reference document.

## Polpharma Biologics

[polpharmabiologics.com](https://www.polpharmabiologics.com/) · distinctive · medicine manufacturer · CSSDA Website of the Day 3 Nov 2026, 8.52 (read) · read: [Animorio](https://animorio.com/en/journal/polpharma-biologics-how-its-made/)

- **Idea:** the round and the square of the logo are a cell and a vial; every picture on the page is held by one of them.
- **First two seconds (seen):** logo on white, then two overlapping glass circles over a deep teal gradient and a seven-word claim at 80 px. The rest is still.
- **Scroll, 29 vh (seen):** circles merge, separate and become the bottom of a vial 8 in all, pinned → "We know" huge, then its explanation slides apart from it 5 → **four pillars: a fan of glass tubes re-arranges inside a rotated square, caption column fixed, 5.6** → lifecycle as a numbered list 1.8 → pipeline table 1.8 → people 1.1 → news 1.3 → partner invitation 1 → footer.
- **Type:** Concrette (soft serif) 80, 60 and 40 px at −0.04 em; Season Sans 16 to 20 px.
- **Colour:** deep teal, mist, white. One warm red that only ever means "contact".
- **Signature:** the same fan of tubes takes four poses for four arguments. One asset, four states, no new art.
- **Quiet:** pipeline, people and news use plain tables and cards with the same two shapes.
- **Steal:** let two shapes from the logo be the only frames for images, icons and buttons.
- **Wrong:** 33.7 MB, 31.5 of it video; eight screens pass before the first plain fact; a corporate buyer needs the pipeline table far earlier.

