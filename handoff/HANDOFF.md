# Taste Atlas: handoff to Codex, 29 December 2026

Branch `claude/night-handoff`, from main `004a9c3`. It only adds `trial-sites/`, `special-sites/` and this folder. **The skill itself is unchanged, here and on main.** The new version is a patch.

## The goal, in the user's words

Taste Atlas should "work the same way as a very polished prompt" and "win in 10 out of 10 websites comparison", from one short sentence and also when both sides get a detailed, polished prompt. Small elements (buttons, links, fields, labels) are "very crucial": each one complete, thoughtful, polished, in the site's own style.

## Where it stands

Draft version 4 against the same prompt without it: **3 wins, 1 loss, 1 tie**. Exceptional: 3 of 5 with, 2 of 5 without. Of the three truly blind pairs: 2 wins, 1 tie. The goal is not met. One run per site, one model, one judge. The sites with it took longer (about 30 to 50 minutes against 15 to 30; both were allowed 60).

- Votes word for word: `votes/`. Sites and key: `../trial-sites/README.md`.
- Agreed direction from the earlier Codex session: `decisions.md`, and `handoff/` on branch `codex/side-b-handoff`.

## What version 4 is

Apply it on a branch with `git apply handoff/version-4.patch`. The structure check and all 29 skill tests passed on it.

- `brief.md` (new): the agent writes a bold brief before any code. Their words are law; list the page everyone else would make; find **the verb**, one thing the visitor does to the thing itself; fill in a fixed form; choose the heat, 1 to 10.
- `small-parts.md` (new): what a finished button, link, field, choice, date, menu and so on does; three to five get their own idea; then use them badly.
- `make.md` rewritten around that: pictures by medium, build the first screen and the verb alone and film it, few sections, small parts, compare.
- `verify.mjs film` (new): the whole screen at both sizes while a press, drag or key happens. `strip` only ever showed the pressed element.
- Small edits in SKILL, bar, slop and change.

## What the votes say, and what to try in version 5 (none of this is tested)

1. **An idea has to explain itself at first sight.** This decided both the loss and a win. Physio with: a hill shaped like a sleeper, snow that thaws, and then a flower for every body part. The flowers were a second metaphor nobody could read. Circus without lost for the same reason ("why are we falling"). Version 4 asks for a surprising idea and never asks whether a stranger gets it. Add a test to the brief: in three seconds, what is this business and why this picture? One metaphor per site; what each product gets must come from the same one.
2. **Calm sites are the weak spot.** Neither calm pair had an exceptional site on either side. All three wild pairs had one. Low heat needs its own way to be unforgettable.
3. **Order in richness wins.** Arcade with won on "order and beauty in everything". Keep that.
4. **More must not cost polish or readability.** Bookkeeper with had more elements, without was more polished and readable. With a detailed prompt, finish what was asked before adding, and keep text off busy ground.
5. My own guesses before the vote were wrong on two of five (I expected physio with to win and circus without to be ahead). Don't let an agent's opinion stand in for the vote.

## What can probably go

In three runs that were looked at (notary H, arcade with, physio with) the agents opened the core pages and some craft pages (svg, choreography, assets, mobile-web, page-types, scripts). None opened the styles, the library or the references. The user already said the 71 styles "ruin everything". Test before removing.

## Next steps

1. Write version 5 from the five points above.
2. Run new pairs on new subjects, mostly calm ones. Finish the hearing clinic and bike shop (`trial-sites/unfinished`); the cheese shop prompt is unused.
3. Slim the skill, with a pair to prove nothing got worse.
4. Test a redesign of an existing page.
5. Install and merge only when the user says so.

## How to run a pair

`kit/`: `prompts/` (all requests), `setup.py <run> <prompt> with|without [pictures]` makes a job folder with its JOB.md, `DESK.md` is for an agent that makes pictures in ChatGPT, `vote/` builds the voting page (`pack.py` draws the letters once), `tools/film.cjs` and `act.cjs` take pictures of a page. The scripts carry paths of the user's Mac and expect the patched skill in `atlas/` beside them; change both.

Same prompt, tools and time for both sides. Fresh agents. Keep the first result. Draw the subject at random (`draw.py`).

## Rules from the user

- Ask before anything reaches `main`: it updates the live site. The installed skill links to `skills/taste-atlas` in the main folder, so editing there goes live on the user's Mac at once.
- `special-sites/` holds the sites the user calls special. Add one only when they say so.
- Never tell the user which site is which, or describe an idea, before they vote. I did that with two pairs and spoiled them.
- They read only finished messages. Short, plain words, no repeated permission questions.
- Playwright and fresh agents are allowed. No iPhone or Simulator.
- About six builds used up one usage window. Plan for that.
