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

## The blind test

Three agents on the same model got the same plain request, a website for a shop with six handmade kites: one with no atlas, one with the old version (`main` at db6db10), one with this version. A script shuffled them and the key stayed closed until one person had judged the pages.

- **This version came first, "obviously one level above".** No atlas came second, the old version last.
- All three had nearly the same idea: a wind slider that lifts each kite at its own wind, over a beach, with LULL in big letters. So the idea did not decide it.
- All three also laid the kites out to scale, took the order as a letter and ended at dusk; two of them sew up a tear for the free repair. The first idea of a strong model is the first idea of every strong model.
- What the winner did differently: a sky and a letter colour of its own for each kite, each name as wide as the screen with the kite large across it, more grounds (shed, yellow, red, sand, dusk), and pictures with more in them. Measured over the whole scroll: colour 90 against 59 and 52, screens filled 91 % against 79 and 67.
- The page with the old version was last ("unpolished, too simple"): the same beach behind six small kites with the same column of text.
- None of the three had the old AI signs, not even the one without the atlas. The request was full of real facts and asked for wow. The agents also had this repository's AGENTS.md in view, which may have helped; a cleaner test would hide it.
- The agent opened 9 pages of the skill, against 19 with the old version.
- It also worked longest: 98 minutes, against 76 for the old version and 31 for no atlas, with about the same number of tokens. Part of the win may be the extra rounds of looking.
- Still weak on the winning page: kites cover part of the first word, the fixed logo lies on the last heading, six chapters share one layout, and the opening is cramped on a phone held sideways. `story`, `audit` and `shoot` now look for these.

## What it still can't promise

- One win on one subject is a strong hint, not proof. `change.md` has not been tested blind, and nor has a quiet subject that needs no showpiece.
- The pieces run in Chromium with software graphics. Speed on a real phone is not measured.
- Taste in the last ten per cent still depends on how many rounds of looking the agent does. The skill can ask for them; it can't do them.

## Small pilot, 28 December 2026

- [x] Built Half Tide, a fictional Wednesday print workshop in Leith. A visitor can line up two plates, take the gannet print and save the date. Kept the working page and browser records local.
- [x] Compared three distinct versions with RISOTTO Studio, Actual Source and Print Club London. The first page lost the colour after the poster. A ticket carried the ink into the workshop details. Moving the beacon cleared the bird's tail. Sliding the orange plate now brings the beak, crosses and beacon into register together.
- [x] Tried both ends of the slider and its centre, checked the exported SVG and calendar, and read the console at 1440 and 390. The new-page gate, freshness check and throttled performance run passed. No animation frames ran at rest.

Two things slowed the loop. A single saved reference was four times as wide as the page beside it. The comparison now puts ordinary pictures at the same width and keeps wide strips together. The main site spent six minutes checking before revealing that the phone visit used a different query string. The gate now tells you about missing actions up front and checks the log again at the end. Use the same address on both devices.

The tools could verify that the print downloaded. I had to spot the accidental join between wing and lighthouse by eye.

## Two paired trials

- [x] New page. “Make me a website for my café.”
- [x] Changed page. “Improve this community tool library website. Make it feel like our little workshop and make it much easier to find and reserve a tool on a phone. Keep our opening hours, prices, tool list, reservation method and existing links working.”

Each pair had the same prompt and environment. Four independent GPT-6.3 Astra sessions ran at high reasoning, one at a time, outside the project. Each started with an empty folder or the same Yard 17 file. One session in each pair used Taste Atlas. The other chose its own skills with Taste Atlas excluded. No project instructions were supplied. One workshop session resumed after a usage limit.

- [x] Saved each site unchanged. Randomised the two pairs separately. Kept the picker, reveal, pictures and four working sites local.
- [x] Independently visited all four at 1440 and 390. Tried the menus, keyboard, hours, failed searches and Saturday hammer requests. Checked the email drafts without sending. Four fresh audits passed.
- [ ] Blind preference. Compare both sites before revealing the key. Pick the one you would keep, or a tie. Give one reason from the first view and one from the task.

The two workshops independently chose similar signs, colours and drawings. The cafés took different approaches to the opening. The gate can catch faults in either version. It cannot say which is more inviting.

## Check records

- [x] Running `story` and `beside` together left both sets of pictures but only one record. Reproduced on Half Tide. The verifier now reads the latest file while saving each result. A rerun kept both records and all three pictures. The regression test also checks that a failed comparison leaves those records intact.
