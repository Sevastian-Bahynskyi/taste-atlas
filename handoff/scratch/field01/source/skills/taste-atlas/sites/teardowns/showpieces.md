# Teardowns: showpieces and studios

How to read these: [README](README.md). **Seen** = captured live on 24 Dec 2026 at 1440×900 (and 390×844 where a phone line exists). **Read** = from the linked write-up, not checked by us. `vh` = one screen of scroll. We render WebGL in software, so our loading times are pessimistic.

## Lando Norris

[landonorris.com](https://landonorris.com/) · showpiece · racing driver · Awwwards **Site of the Year 2025**, 8.18 (design 8.12, usability 7.9, creativity 8.71) · dev 7.58 · read: [Rick Xi](https://rickcreates.com/design/r/2025-11-20-lando-norris), [OFF+BRAND](https://www.itsoffbrand.com/our-work/lando-norris)

- **Idea:** you know the helmet, not the face; so start with the face and let the visitor paint the helmet onto it.
- **First five seconds (seen):** full neon screen with "LOAD NORRIS", then a plain studio portrait on off-white. Patches of helmet appear on their own along an invisible path, so the interaction demonstrates itself before you touch anything.
- **Scroll, 15.1 vh (seen):** portrait 2.0, shrinking into a card while type streams behind it → manifesto 1.15, still → **photo strip moving sideways 3.5 while the ground turns from olive to off-white** → on track / off track 2.0 → helmet wall 2.4 → store 1 → partners 0.9 → socials 1 → footer 1.
- **Type:** a thin serif (Brier) and a heavy grotesque (Mona Sans) inside the same line at 93 to 110 px, line-height 0.81 to 0.91; body 16.7 px. Two voices for two halves of one person. Ratio 6.5 : 1.
- **Colour:** off-white, olive, near-black; neon only on signature, buttons and three words.
- **Signature:** the pointer reveals helmet through a fluid mask; trails fade in 1 to 2 s; after 2 s idle a ghost pointer sweeps an S curve in 2.5 s (read).
- **Quiet:** photos are drained of colour so neon stays the brightest thing; the helmet wall is a plain grid of 16 cells.
- **Phone (seen):** 11.9 vh, same order. A labelled button (TAP TO LOCK) decides whether a finger paints or scrolls. The sideways strip becomes a vertical scatter.
- **Stack:** Webflow, three.js, GSAP, Lenis, Rive. 6.2 MB.
- **Steal:** an idle demonstration of the signature. No instruction text needed.
- **Wrong:** 8 px labels; no reduced-motion rule found; the partnership link was dead (read).

## Sleep Well Creative

[sleep-well-creatives.com](https://sleep-well-creatives.com/) · showpiece · one-person editorial project · Awwwards SOTD 28 Jan 2026, 8.03 · dev 7.42 (animation 9.0, accessibility 6.4) · read: [Rick Xi](https://rickcreates.com/design/r/2026-02-07-sleep-well-creative)

- **Idea:** advice about sleep as a two-ink picture book you scroll at night.
- **Structure (measured from the DOM, about 46 vh desktop, 33 phone):** each argument gets 1.2 to 1.9 vh of type on a flat ground, then a 3D plate acts it out for 1 to 4 vh; the solutions chapter takes **12.8 vh**, the longest pinned stretch in the sample.
- **Type:** Editorial (serif) at 101, 65 and 37 px, −0.02 em; body 18 px at 1.4.
- **Colour:** navy and cream swap at every change of topic; yellow only inside pictures.
- **Signature (read):** ink-blot opening, then scenes with hand-painted patterns and outlines instead of realistic light. Titles appear letter by letter, 2 s each, 20 ms apart: slow on purpose.
- **Quiet:** the text chapters are nearly still. The alternation is the pacing.
- **Phone (seen):** nothing happens until "Enter Site" is tapped; then the full story in 33 vh. Every plate is recomposed for portrait: the phone in the hand, the eye and the lamp each fill the width, and the text chapters become one column with alternating left and right paragraphs. The best phone version of a 3D site in the sample.
- **Steal:** alternate argument and plate. Text pages rest the eye, pictures spend the attention.
- **Wrong:** we counted 46.9 MB, 41.9 of it video, the same on the phone; a gate before any content.

## The Watch (FS 60P)

[thewatch.60fps.fr](https://thewatch.60fps.fr/) · showpiece · studio demonstration · Awwwards SOTD 17 Aug 2026, 7.59 (read) · read: [Rick Xi](https://rickcreates.com/design/r/2026-08-17-the-watch)

- **Idea:** one watch, never leaving the screen; type is the architecture it moves through.
- **First five seconds (seen):** pale grey, one thin circle drawing itself as progress; the circle stays and becomes the dial behind the watch. Then the watch lands between "FS" and "60P", covering the 6. Loader, hero and layout grid are the same circle.
- **Scroll, 38.5 vh (seen up to 15):** hero → watch tilts through two lines of type → name turned vertical, watch in front, then side-on around the letters → parts slide apart on one axis with vertical labels → **ground goes black**, movement alone, particles gather → "highly precise automatic movement" in stacked capitals → back to pale grey, watch whole. Each state holds about 2 vh.
- **Type:** Nekst 400 at **350 px** (24 vw) and 192 px, line-height 0.78 to 0.80; every other text is Inter at 9 to 12 px. Ratio about 30 : 1, nothing between.
- **Colour:** greys; the only colour is in the gears and four colourways.
- **Signature:** real overlap. Letters pass behind and in front of the object, so type and model share one space.
- **Motion (read):** text and watch follow the scroll with different lags, words settle first, object second. That difference is what reads as mass.
- **Quiet:** no menu, no button, no price.
- **Stack:** three.js; one 12.6 MB of data, mostly geometry.
- **Steal:** turn the loader into the first compositional element, and put the object between two layers of type.
- **Wrong:** 12 px grey copy beside a 350 px word is decoration, not information; 38 screens with nothing to do at the end.

## Lama Lama

[lamalama.com](https://lamalama.com/) · distinctive to showpiece · agency · Awwwards Site of the Month, July 2026, 7.51 · dev 7.37 · read: [Rick Xi](https://rickcreates.com/design/r/2026-07-20-lama-lama)

- **Idea:** the logo is a 4×4 pixel mark, so every image, cover and transition is built from that square.
- **First five seconds (seen):** three seconds of black with a tiny percentage, then the mark, then squares spreading into a mesh. Content arrived after 7 s in our run (read: about 8 s on a fast machine). The slowest useful opening in the sample.
- **Scroll, about 7 vh (seen):** full-screen film with a three-line capital headline 1 → statement 0.7 → **client rows, name left and a strip of moving thumbnails right, 1.6** → what we do 1.4 → logos 0.6 → office photos 1.2 → contact 0.8. Short for an agency.
- **Type:** Suisse at 72 and 80 px bold capitals, line-height 0.80, −0.02 em; statements 40 to 48 px regular; body 16 px; mono 10 px labels.
- **Colour:** #1A1C1C and #F9F4EB. Colour belongs to client work alone.
- **Signature (read):** seams between sections are a band of squares tied to scroll; page cover fills in 0.65 s in the logo's own drawing order.
- **Quiet:** the client list is a table with hairlines; it is the part people came for, so it has no effects.
- **Steal:** derive the transition grid from the logo's own construction. It cannot be swapped to another brand.
- **Wrong:** a loader that long for a page that is mostly text and thumbnails; 32.5 MB counted.

## Jesper Landberg

[jesperlandberg.com](https://jesperlandberg.com/) · showpiece · developer portfolio · Awwwards SOTD 29 Sep 2026, 7.73 (read) · read: [Animorio](https://animorio.com/en/journal/jesper-landberg-how-its-made/), [Rick Xi](https://rickcreates.com/design/r/2026-09-29-jesper-landberg)

- **Idea:** proof by material: eight projects are one bent ribbon you pull past yourself.
- **First seven seconds (seen):** black; three dashes light as things load; the ribbon is suddenly there, one project filling a third of the screen.
- **Structure (seen):** no page scroll at all. The wheel moves the ribbon sideways and it loops; cards near you are large and bright, far ones recede over a faint floor grid.
- **Type:** 13 to 17 px only. Four words in the four corners (name, profile, featured/full, newsletter) are the entire interface.
- **Colour:** black, white, and the projects.
- **Quiet:** everything that is not the ribbon.
- **Steal:** when the work is strong, let its images be the only large thing and push interface to the corners.
- **Wrong:** 44 MB counted; no reduced motion and pinch zoom disabled (read); a recruiter cannot scan eight names at once in the default view.

## Gil Huybrecht

[gilhuybrecht.com](https://gilhuybrecht.com/) · distinctive · designer portfolio · Awwwards SOTD 21 Sep 2026, 7.66 (read) · read: [Rick Xi](https://rickcreates.com/design/r/2026-09-21-gil-huybrecht)

- **Idea:** a contact sheet: all the work at once, in ragged rows, on black.
- **Structure (measured, 4.9 vh):** one header, one grid. Read: 19 projects in 84 cells over 12 rows, 14 columns, a name only on each project's first cell and numbers on the rest.
- **Type:** one face, one weight, **one size, 16 px** at 1440. Hierarchy comes from position alone. The profile page then uses about four times that size, with nothing between.
- **Signature (read):** hover dims the other 18 projects to 20 % in 0.25 s; click sends all frames of a project flying into the reading column, corners first, middle bowed like lifted paper, most of the distance in half a second.
- **Loading (seen):** our run was still at "70 %" on black after 13 s with 98.6 MB counted (videos included). The site preloads everything so no project opens empty.
- **Phone (seen):** the better version. No canvas; the first work is visible at 1.7 s, two frames per project side by side, 6.1 vh in all and 3.2 MB.
- **Steal:** dimming the rest as the way to group. No boxes, no titles, no filters.
- **Wrong:** making everyone download every project before seeing one.

## Monet 100

[100yearsmonet.com](https://100yearsmonet.com/) · showpiece · independent centenary tribute · Awwwards SOTD 6 Dec 2026, 7.26 (read) · dev 6.91 (read) · read: [Animorio](https://animorio.com/en/journal/monet-100-how-its-made/)

- **Idea:** walk on the pond, from the garden into the room where the water lilies hang.
- **First seconds (seen):** three giant numerals roll from 000 to 100 over a dim garden. The loader counts years since the painter's death, so waiting is already content. Then "Enter".
- **Sequence (seen to 2.5 of 20 vh):** a film of the life, the year large in the corner and one sentence per scene lighting up as you scroll (1847, 1857, 1909, 1926) → the picture dims into a dark gallery with a flooded floor → words stand in the room and are mirrored in the water: "Light, not things."
- **Type:** Quelia, a high-contrast display face, at 55 to 64 px over Manrope 15 px; reflections are the ornament.
- **Colour:** everything dark except the paintings and the numerals.
- **Signature:** text belongs to the space: it stands on the floor, catches the light and reflects.
- **Quiet:** the captions, four facts each, in plain sans.
- **Phone:** not captured. **Stack:** three.js, GSAP; 28.2 MB and 906 requests by the time we stopped.
- **Steal:** make the loading number mean something in the story.
- **Wrong:** scroll does nothing until "Enter"; the generated-looking garden film is weaker than the real paintings it leads to.
