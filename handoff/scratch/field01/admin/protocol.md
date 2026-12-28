# Field trial 01 • Side B

One pilot, simulated client, one human judge. Randomization stored in key.json before submission. Withhold until the user judges. Only the parent has access to chat history. Worker directions prohibit viewing other attempts, with no OS isolation.

## Brief
“Make me a website for Side B, my small screen-printing studio. We make gig posters. Show three of our prints and let bands request a quote. You choose the direction.”

## Method
Three independent fresh-context agents on the same default model. Each has a maximum target of 15 minutes wall time, a soft 12k generation-token target and identical delivery constraints. Realized time and tokens can differ. This is a Standard pilot. Each may invent business information, use npm packages, embed fonts and create original graphics. Self-contained HTML only, no runtime downloads. No image generation, external references, sub-agents, other repo context or shared critiques. Each attempts responsive Playwright inspection on desktop and mobile. A simulated mailto draft to hello@sideb.example is the end of the quote flow. No mail sent.

North — brief and constraints only.
East — creative instructions from SKILL.md, make.md, bar.md and slop.md at 004a9c32dbd6235596177bbff45e46bb3a347a74. No skill-specific tooling, comparisons against live references, separate critic or mandatory formal gate.
West — brief plus a short candidate intervention, reproduced below.

> Creative direction experiment. Act as the art director. Privately imagine three genuinely different visual identities and first-screen compositions. Pick the one you would frame as a still, with all motion turned off. Start by making the actual work something a band would covet, then design the entire experience around that level of art. Decide what gives each scene its depth, focal point, and relationship to the last. Keep a coherent identity but vary the compositions, scale, and pacing across the site. Invent a single surprising, subject-specific moment at the point where it adds the most, and let it end. Everyday tasks should feel easy. Choose techniques you can execute convincingly. Look at what the browser actually rendered. Would a great independent studio proudly put its name on that? If the visual premise feels cheap or anonymous, replace it even if the mechanics work.

## Decision rule
Ask first for a keeper, a tie or no keeper. Separately record whether any entry is exceptional and a specific reason. Note serious task failures separately. A preferred page can still fail the exceptional threshold. Do not select a production workflow on this evidence alone. Follow up on an unfamiliar brief and separate origin of ideas from execution. Avoid reporting a general win rate. Do not alter submitted designs or fix problems after collecting them. Keep evaluation results out of the participant files. User response pending.
