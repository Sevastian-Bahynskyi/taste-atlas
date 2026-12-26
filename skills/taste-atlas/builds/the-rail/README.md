# The Rail

A finished example: the site of an invented racecourse. Eleven horses gallop behind a white fence, and only while you move. Open `index.html` over HTTP. There is no build step, no library and no outside request.

**The brief.** Build The Rail, a racecourse seen from the fence. Visitors want the race days, the runners, the going, a ticket and the train home. Showpiece, with practical parts that work. Use the taste-atlas skill.

## From idea to page

1. **What is only true here?** At the rail you never see a whole horse. You see slices of it between white bars, and your eye makes the gallop.
2. **That is an old machine.** A barrier grid (scanimation, kinegram) shows a still picture through moving bars, and it moves. A racecourse already owns the bars.
3. **So one rule for the page.** If you stop, everything stops. No clock, no loop, no smoothing. Scroll, a finger, a mouse or the arrow keys move the fence.
4. **Every part has to use the slices in its own way**, or it goes out.
5. **Search.** Small one-animal demos, toys, books and generators of this trick are easy to find. We found no whole website built on it. That is a search result, not a proof.

## Storyboard

| Frame | What you see and do |
|---|---|
| First screen | "They run when you do." One horse behind the fence, all four feet in the air. The fence comes to a stop, then nothing moves. |
| First touch | The first pixel of scroll moves the bars and the horse gallops. "Lift the fence" shows the nonsense stripes behind it. |
| Big moment | The whole field passes. Then the fence goes up while you look, and the race is a torn, still print. |
| Quiet part | One horse comes apart into six sets of slices, and each grows into a whole drawing with the foot that lands. |
| The going | The slices lie flat, like a blind. Firm, good and soft ground stand in one picture, and the word is cut into the soil. |
| Race days | Four fields hang on the same eleven pegs, a quarter each. A new day moves the fence by one slice and changes all colours. |
| Practical part | The ticket has the slots, so here the picture moves: day, gate and last train in one window. |
| The finish | A photo finish is a picture taken through one slit. The film runs while you scroll, then the judge draws it back to the first nose. |
| Last screen | The gallop runs down to a horse that stands, and the slices say "Now you can stop." |
| Phone | Finer bars, one horse cut by the edge, the field stacked in depth, three pegs in a row, a film two horses wide. |

## How it works

| File | Job |
|---|---|
| `js/horse.js` | The rig: bones, contours, jockey, silks. `horse(phase)` gives the paths, `print()` draws them. |
| `js/fence.js` | `slice()` makes the path of one slice. `printHorse()` prints six drawings into one still canvas. `Rail` moves the bars. |
| `js/main.js` | One number, how far you have moved. Draws a scene when it is near and frees it when it is far. |
| `js/field.js` `stride.js` `going.js` `days.js` `ticket.js` `finish.js` `ending.js` | One scene each. |
| `js/data.js` | Reads days and runners from the HTML, so they are there without scripts. |

- **The gallop.** A transverse gallop on the right lead: far hind, near hind, far fore, near fore, then the flight. A foot on the ground is fixed by inverse kinematics, a foot in the air follows keyed splines. The jockey goes against the neck. [Leach 1987](https://doi.org/10.2460/ajvr.1987.48.05.880) gives 2.47 strides a second, and [this study](https://pmc.ncbi.nlm.nih.gov/articles/PMC8859998/) strides of more than seven metres.
- **The slices.** Period 24 px (15 on a phone), six slices, a lean of 6 degrees. Slices are counted from right to left, so a fence that passes to the left plays the stride forwards.
- **The gap** is 28 percent of a period, a little more than one slice. One slice alone is too pale. Two let two drawings through, and the legs go soft.
- **The rest position** is computed, so one whole slice of the first horse is in the middle of every gap.
- **The finish** is a real slit scan. Every column is drawn at its own moment, with the stride each horse had then. A hoof on the line smears, as it does in a real one.
- **The end** measures the way to the bottom of the page, so the fence lands on the standing horse and not near it.

## Thrown away

- A sprite horse behind decorative bars. It would run without the fence, so the fence would mean nothing.
- Smooth scrolling and a fence that drifts by itself. The horses would run when you do not.
- Four kinds of ground in the blind. At a quarter each the words could not be read. Three can.
- White jackets on most runners. White silk vanishes behind white bars.
- Odds and a bet slip. You may follow a horse, and the finish tells you how it ran.

## Mistakes worth knowing

- The last stop of the bar gradient went a hair past the period, and the bars drifted against the slices across the screen. End the gradient exactly on the period.
- The bars hang below a top rail and they lean, so every offset needs the height of that rail times the lean.
- Film columns of a fractional width left hairline seams. A column is now a whole number of screen dots.
- The finish was judged before the film was exposed when somebody jumped down the page. The places now wait for the last column.

## Limits and care

- Reduced motion: scrolling leaves the fence alone. Drag and arrow keys still move it.
- Scripts off: all text, all 44 runners, prices and travel stay. The scenes, the ticket and the result do not.
- About 115 KB with fonts, not packed (the opening picture for visitors without scripts adds 94 KB for them only), about 13 MB of canvas at most on a phone at 2x.
- The place, horses, people, prices and trains are invented. The ticket button says that nothing is sold or sent.
- Fonts, self-hosted and subset, both under the SIL Open Font License (texts in `fonts/`): Passion One Bold, renamed "Rail Numbers" because the name is reserved, and Familjen Grotesk.
