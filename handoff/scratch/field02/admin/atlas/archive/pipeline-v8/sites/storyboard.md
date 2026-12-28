# Scoring a page as a sequence

Step 5 of [the workflow](../sites.md). A page is read in time, one screen after another, so write it as a score before you write markup. The output is the table at the end of this page, filled in, for desktop and phone.

Lengths are in `vh`: one screen of scrolling. Ranges marked *sample* were measured on the [torn-down sites](teardowns/README.md).

## The eight kinds of beat

| Beat | Job | Length | Density | Notes from the sample |
|---|---|---|---|---|
| **Opening** | say what it is and set the rule of this page | 0.8 to 1.2; up to 2 if it transforms while leaving | one thought, one action | Moto 1, Aardvark 1.2, Lando 2.0 (portrait shrinks into the next beat) |
| **Statement** | one sentence, whole screen, nothing else | 0.6 to 1.0 | under 25 words | Lama Lama 0.7, Son Daven 1.0, Lando 1.15 |
| **Demonstration (the peak)** | the idea happens | 2.5 to 5 pinned; more only if each screen brings a new state | one object, one label at a time | Moto 2.5, Aardvark 3.0, Lando 3.5, Maxima 3.9, MindMarket about 5 |
| **Tour** | the same score repeated for 3 to 5 things | 1.2 to 1.8 per item | caption fixed, world changes | Floema 5 × 1.5, Lightweight 5 × 1 |
| **Proof** | evidence: people, figures, press | 0.6 to 1.2 | two quotes, or one figure | Linear 0.6 twice, in the page's only bright colours |
| **Plain facts** | list, table, prices, questions, specification | 0.8 to 1.6, never pinned | dense, sortable, searchable | the calmest and most useful screens on every good site |
| **Rest** | let the last thing land | 0.3 to 0.6 | empty ground, or one small object | Plnty leaves 0.4 to 0.9 of bare floor between chapters |
| **Ending** | the last word and the next step | 0.6 to 1.2 | one sentence, one action, then links | Linear's largest type (72 px) is here; Son Daven stacks its sheep into a tower |

**Every screen of a pinned beat must earn itself:** if the picture at 40 % and 60 % looks the same, cut the length. On a laptop trackpad one flick covers 1 to 2 vh, so a state shorter than 0.4 vh is not seen, and one longer than 1.5 vh without change feels broken.

## Rules of rhythm

1. **Never two loud beats in a row.** Loud = pinned, full-bleed, moving or over 8 vw type. After a loud beat comes a rest or plain facts.
2. **Change at least two of four at each hinge:** ground, scale, density, direction. All four is the peak's privilege. None is a dead stretch.
3. **One peak**, starting between 10 and 50 % of the page. Before it, promise; after it, evidence. On 12 scrolling pages in the sample the longest beat started within the first 30 % on 9; nobody saves the best for the end, because most visitors never get there.
4. **Ground is the bass line.** Write the sequence of grounds first as a strip of colours (dark dark light red light dark). If it is one value for five beats, either shorten it or let images break it.
5. **Repeat to teach, break to surprise.** Two or three beats may share a layout exactly; the next must not.
6. **Text and spectacle take turns.** Nobody reads a paragraph beside a turning object. Give it a caption of up to 12 words, or stop the object.
7. **Errand lane.** From any beat, price, contact and sign-up are one click away: a fixed header, a rail, or a menu that is also a map (Seasats).
8. **Quiet sites score too.** Their peak is a real product moment, not a pin. Contrast comes from scale and ground alone.

## Openings

Decide what exists at each moment, in writing: **0 s** (first paint) · **1 s** (readable) · **3 s** (idea visible) · **5 s** (idea demonstrated, page usable). Linear, Stripe, Plnty and Teenage Engineering were readable by 1.7 s on our slow test machine; the heaviest showpieces still showed a counter at 7 s.

| Opening | How | Use when |
|---|---|---|
| Already there | everything complete at first paint, then one thing starts working | quiet sites, tools |
| Object lands | empty ground, object arrives in under 1 s, covers part of the name | one hero object |
| Loader becomes layout | the first line or circle stays and is the grid | geometry matters |
| Shows you how | the signature performs itself once, slowly, before any input | an interaction people would miss |
| Too close | an abstract crop, one pull back | material, scale |
| Fact first | one true sentence at full width | public causes, research, finance |
| Now | the hour, the shelf, the weather, the queue | places and shops |

A loader is allowed only if it already shows the idea, lasts under 1.2 s after first paint, and is skipped on return visits.

## Hinges between beats

- **Hand-off:** an object from beat A becomes the ground of beat B (Aardvark's box lid). The strongest hinge, worth one per page.
- **Cover:** B slides over A, which shrinks to 0.9 and dims 40 %. Good for changes of topic.
- **Blind:** B is unclipped from below while the caption stays (Floema).
- **Edge:** one drawn line belonging to the subject (sauce, torn paper, tide) cuts every ground change (Crav).
- **Hard cut:** full-bleed colour change with no animation. Underused, always crisp.
- **Black out:** 0.3 vh of nothing before the peak.

Use at most two kinds. Fades between every section are not a hinge; they are an apology.

## Clocks

Give each moving thing exactly one: **scroll-bound** (stops when the finger stops, reversible), **event** (plays once, under 1.2 s, when it enters), or **loop** (only while visible, small, pausable). MindMarket binds its ribbon to scroll and springs its characters on events; because no element does both, the page never feels late.

## Endings

Do not trail off into a sitemap. Return to the opening image, changed by what happened: the night train arrives, the parts close into the watch, the crowd turns into the signature. Then one action in the visitor's words. Then the links, small.

## The phone version is a second score

Write it as its own column, not as notes. Compared with desktop, on 14 pages we measured at both sizes: total length 0.63 to 1.47 times (median 0.85); the peak kept its **full length** on 5 of the 8 with a pinned one and was cut to a little over half on the rest; display type at 39 to 69 % of its desktop size (median 46 %, 10 pages).

- Keep the peak; delete a lesser beat instead (Plnty removes two whole sections).
- Turn sideways runs into vertical scatter or a native swipe row with the next item showing 10 to 15 %.
- Object in the top 55 `svh`, words below, action in the thumb's third.
- If a gesture competes with scrolling, add a visible mode switch (Lando's lock button) or change the gesture.
- Tours: one item per screen, caption at a fixed height.

## The format

```
IDEA      the site is a … that …
LEVEL     quiet | distinctive | showpiece      LENGTH  desktop … vh / phone … svh
GROUNDS   ink → ink → bone → red → bone → ink
#  BEAT       vh   GROUND  WHAT YOU SEE            WORDS (max)      MOVES / CLOCK             HINGE OUT    PHONE
1  opening    1.0  …       …                       … (12)           … / event 0.8 s           hand-off     same, 1.0
```

Three filled examples: [a quiet tool, a portfolio, a physical product](storyboard-examples.md).

**Read it back before building:** cover the WHAT YOU SEE column. Can you still tell where the peak is from length, ground and motion alone? Then read only the WORDS column aloud: it should be a complete, convincing 30-second pitch.
