# Finding an idea that belongs to this subject

Step 2 of [the workflow](../sites.md). The output is one sentence: **"The site is a [thing] that [does something]."** Not a mood ("clean, bold, premium"), not a technique ("WebGL hero"), not a style ("Swiss"). Those come after and answer to the sentence.

Real ones, from [the teardowns](teardowns/README.md): the site is the printed box the books arrive in (Aardvark). The site is a valley drawn in vertical lines, because the hotel does not exist yet (Son Daven). The site is one thread you pull (MindMarket).

## First, collect material

Ten facts nobody else in the category could list. If the brief lacks them, research or ask; ideas made from adjectives come out generic every time.

Objects on the table · tools and the marks they leave · units and tolerances · documents and forms · words only insiders use · the sound it makes · the time of day it matters · what happens just before and just after · the smallest part · the mistake beginners make.

## Eight methods

Run at least four. Write one sentence for each, fast, before judging any. The brands below are invented.

| Method | Question | Worked example |
|---|---|---|
| **1. Its own objects** | Which physical thing already organises this work? | *Halden Ropeworks, climbing ropes.* The page is one rope, 60 m long, drawn at true scale: 1 screen = 5 m. Every product and rating sits at the metre mark where it matters; the middle mark is the middle of the page. |
| **2. It demonstrates itself** | Can the page do what the product does, to its own content? | *Tidewater, a tool that shortens long reports.* The home page opens as 1,400 words. A slider takes it to 700, 200, 40, and the page is still true at each length. The pitch is the 40-word version. |
| **3. Take the verb literally** | What verb do customers use? Let the page do it. | *Notch, meeting scheduling, "find a gap".* The week is a wall of blocks; the headline can only fit where a gap opens, and dragging one meeting makes room for it. |
| **4. A constraint** | What is the strictest rule this subject lives under? Obey it. | *Low Lamp, a night train.* The site may only use the light a sleeping compartment has: one reading lamp follows the pointer or thumb, everything else is ink-blue. Copy is short because it is midnight. |
| **5. One material** | If the page were made of one stuff, which, and how does it behave when touched? | *Osier & Daughters, willow baskets.* Every rule, border and divider is one continuous woven strand; sections are where the weave changes pattern. Nothing is a box. |
| **6. A borrowed format** | Which document does this audience already know how to read? | *Merrow Street Dental, a two-chair clinic.* The site is an appointment card: time, who, what, how long, what it costs. The first visit is written minute by minute. |
| **7. Change the scale** | What if you saw it at 1:1, at 100:1, or from very far? | *Quern, stone-milled flour.* Start on one grain filling the screen. Each scroll step is ten times further out: grain, handful, sack, mill, valley. The price is per handful. |
| **8. The clock** | When is it needed? Let the page know the time. | *Bakehouse No. 9.* The page shows what is on the shelf now, from the bake schedule. At 05:40 it shows the dough. After closing it shows tomorrow. |

Then try **collisions**: a method applied to an unexpected fact (4 × the smallest part, 6 × the beginner's mistake). The third or fourth idea is usually the first one that is yours.

`node "<skill>/scripts/directions.mjs" "<subject>" --level distinctive` prints three contrasting combinations when you are stuck in one groove. It knows structures and styles, not your facts: use it to break symmetry, then rewrite each result with a real object in it.

## Tests that kill weak ideas

Apply in order; one clear fail is enough.

1. **Swap.** Put a competitor's name on it. Still fine? It is a skin, not an idea.
2. **Retell.** Say it to someone in one sentence, without "sleek", "immersive" or "interactive". Could they draw the first screen?
3. **Screenshot.** One frame, no motion, no caption. Would it make somebody ask what it is?
4. **Silence.** Remove all animation. Does the page still express the idea through layout, words and images? If not, you had an effect.
5. **Errand.** Can a hurried visitor find price, hours or sign-up inside 10 seconds without understanding the concept?
6. **Phone.** Describe the 390 px version. If the answer is "simplified", the idea depends on width or hover.
7. **Second screen.** What does the idea do to the pricing table and the footer? If nothing, it is a hero, not a site.
8. **Make.** Name who draws every picture it needs. If the answer is "a photo shoot" and there is none, choose again.
9. **Taste.** Would you be a little nervous showing it? No nerves at all usually means you have seen it before.

Two survivors: prefer the one whose *phone* version you can picture more clearly.

## From idea to every decision

Work through this table in writing. Each cell must follow from the sentence; if a choice could go either way, the idea is not yet doing its job. Example: *Quern, "a page that steps back ten times"*.

| Decision | Ask the idea | Quern |
|---|---|---|
| Structure | What are its natural parts, in what order? | five distances, not five sections |
| Ground | What is behind the subject in real life? | stone grey, warming as we move outdoors |
| Colour | Which two colours does the material have? Which one appears only when something happens? | husk and slate; poppy red only on "add to basket" |
| Type | What would label this object? How big does its world write? | a sturdy slab, as stamped on sacks; one line at 16 vw per distance |
| Image | One drawing rule for everything | engraved with one line weight, whatever the scale |
| Motion | How does the thing itself move? Heavy, loose, sudden, slow to stop? | each step settles like a sack put down: 0.9 s, `cubic-bezier(.2,.8,.2,1)`, no bounce |
| Signature | The one moment the sentence is literally true | the pull back from one grain to the valley |
| Copy | Who speaks, and what do they never say? | the miller: weights, days, names of wheat; never "artisanal" |
| Sound, cursor, loader | Only if the idea requires it | none |
| Table, form, footer, 404 | How does it look when it is boring? | order sheet; 404 is an empty sack |

Then cut. The idea gets **one** loud expression (the signature) and is otherwise carried by small, exact choices: a ruler that is really in grams, a divider that is really a strand.

## Where AI designers converge right now

These appear without being asked for. Each is a sign that no decision was made. If the idea truly demands one, keep it and write down why.

| Default | Do instead |
|---|---|
| Cream ground, high-contrast serif, terracotta or rust accent | Take ground and ink from the subject's material. Paper is not always cream; ink is not always black. Try a coloured ground |
| Near-black ground, one acid green or orange mark, mono labels | If it must be dark, say why it is night. Try the same page on a mid-tone |
| Violet to blue gradients, glowing orbs, aurora, mesh | Light from a source in the scene, or flat colour |
| Italic serif for the one "emotional" word in a sans headline | Emphasis by size, position, or a physical change to the word |
| Small capitals label above every heading; 01 / 02 / 03 numerals | Let the heading speak. Number only things that are counted or ordered |
| Headline, sentence, two pill buttons, centred, product shot below | Start from the content's own shape: list, map, object, form, table |
| Three equal cards with icons; bento grid with one chart, one globe, one avatar pile | One thing explained properly, then a dense list |
| Fade up 20 px on every block | Most content arrives already there. Choose one reveal that means something |
| Ticker of words, magnetic buttons, custom cursor, grain over everything, all together | At most one, and only if the subject moves, attracts, points or is printed |
| Counters rolling to round numbers, invented customers, "trusted by" | One exact, checkable figure in a sentence |
| Fake terminal, fake dashboard, fake chat full of nonsense | One real task with real values that add up |
| Hairline borders and crosshair corners as "technical" decoration | Marks that measure something true |
| Giant wordmark footer | End on the last beat of the story: a signature, a place, a next step |
| Copy in threes, "not X, but Y", "crafted", "seamless", "elevate", "where A meets B" | Nouns, numbers, names. Read [voice](../references/qualities/q-voice.md) |
| Coffee, ceramics, watch, perfume or space as the demo subject | The user's own subject, or one with an unusual tool in it |

**Self-check before building:** name the last three pages you made. If the new one shares its ground, its type class and its hero layout with any of them, change two of the three.

Next: [score it as a sequence](storyboard.md).
