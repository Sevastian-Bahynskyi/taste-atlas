# Audit of the skill, 27 December 2026

Why: two agents of equal strength built the same shop from the same request. One used Taste Atlas, the other found its own skills. The one **without** the atlas was clearly better, and neither was near an award. This page says what we found and what changed.

## What held it back

| Finding | Evidence | Now |
|---|---|---|
| The idea tests never asked whether you want the product | The atlas shop spent five and a half screens on glasses of water. The other showed the bottle among its ingredients in every view | The first test is "do I want it?" ([make.md](../skills/taste-atlas/make.md), step 2) |
| Nearly every rule told the agent to do less | Braking words against pushing words: SKILL 17 to 2, sites 31 to 4, concept 27 to 4, finish 28 to 1, choreography 26 to 1. "One scene a site", "the rest, quieter", "remove a third", "ship the still", "come here last" | Gone. Two things are closed: signs that nobody decided, and what stops people using the page |
| Too much to read before starting | 21,700 words on the whole-site route, 158,000 in the skill | 5,900 words in the six pages every job can need; a job reads two or three of them |
| The best material wasn't used | None of 129 demos, 84 shaders, 6 scenes, 13 drawings and 25 transitions appeared in the atlas shop | [special.md](../skills/taste-atlas/special.md) sorts the best 80 by what you have to show |
| Much of it could not be used in a real page | Pieces were fixed at 320 px high, scrolled inside their own box and had painted stand-ins for pictures | `pictures`, `track` and `zoom` options; all 49 favourites were run full screen with our own pictures; `take.mjs` copies a piece with everything it needs |
| No way to change a page that exists | Two lines in the old text, and "skip inspiration" | [change.md](../skills/taste-atlas/change.md): look, understand, decide about every part, how far, one system, something of its own, compare |
| Nothing made the agent compare itself with good work | The checks looked for faults. A page can have no faults and be poor | [bar.md](../skills/taste-atlas/bar.md) and `verify.mjs beside`: next to the best, name the biggest gap, fix it, again |
| Objects made in code look cheap | The winner modelled in Blender and baked the light. The atlas mentioned Blender in one table cell | A small [Blender studio](../skills/taste-atlas/techniques/recipes/blender/studio.py) that runs from a script, with one finished example |

## What a stranger met

- It proposed directions and waited. Someone who says "make me a website" wants a website. Now it decides, says so in a line, and finishes.
- Search needed every word to match: "show five products", "hot sauce shop" and "bottle" found nothing. Now they find pieces.
- The slop check saw 2 of about 12 signs on a page written to have them all. Now 11.
- The browser tools stopped without Playwright in the project, and pages opened from disk lost their scripts. Now the tools look in the usual places, say what to install, and serve local pages themselves.
- Pages talked about "the owner" (188 times), reel authors, round numbers and our own marks. A stranger can't know who that is. Now it's plain language; the bookkeeping is in [library-verdicts.md](library-verdicts.md).
- Every element page ended with the same colour formula, so every page drifted to the same colours. Removed.

## What was worth keeping

Running pieces and what people liked and rejected; the table of typical AI looks; the bans on status dots and side stripes; light, lens and material tables; the drawing and gradient pages; motion timing; phone limits; page types; 25 sites taken apart; the kit; the tools that take pictures.

## Tried on a real case

[Fernway](../skills/taste-atlas/builds/fernway/README.md) is a page written to have every sign in the book, then changed by following `change.md`. Signs found by `audit`: 11 kinds before, none after. Pictures: none before, on every screen after. What the try-out taught went back into the skill: layers with their own shadow, draft renders first, phones get their own arrangement.

This was done by the same agent that wrote the pipeline, so it shows that the route works, not that a stranger's agent will walk it as well.

## What it still can't promise

- Whether the new version beats no atlas is not shown yet. It needs the same blind test: one subject, three builds (no atlas, old, new), judged without knowing which is which.
- The pieces run in Chromium with software graphics. Speed on a real phone is not measured.
- Taste in the last ten per cent still depends on how many rounds of looking the agent does. The skill can ask for them; it can't do them.
