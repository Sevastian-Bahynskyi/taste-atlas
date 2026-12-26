# Three Seconds Behind

A finished example: the site of an invented team of simultaneous interpreters. One voice speaks German, the other says it in English three seconds later, and both are printed over each other. Type only: no picture, no canvas, no library. Open `index.html` over HTTP. There is no build step and no outside request.

**The brief.** Build Three Seconds Behind, a team of conference interpreters. Visitors want to know what the team does, which languages, what a day costs, how to brief them and how to ask for a date. A site of type only that is still a showpiece. Use the taste-atlas skill.

## From idea to page

1. **What is only true here?** An interpreter listens to one sentence while saying another. Both are in one head at the same time.
2. **So not two columns.** Both voices stand in the same place, in two inks that overprint. Where they overlap, the letters turn navy.
3. **One rule: a line is a second.** The English starts three lines lower. You can measure the delay with your eyes, in a still picture too.
4. **Your scrolling is the speaker.** The interpreter follows the clock. Stop in the middle, and green still finishes what it has heard.
5. **Each section shows another thing that happens in the delay**, told by how the late type behaves.
6. **Search.** Live translators show two texts side by side. One published style prompt for an interpreter's site is close: two tracks with a seam, joined by curves, and a slider for the delay. We used none of those four things.

## Storyboard

| Frame | What you see and do |
|---|---|
| First screen | Three pink lines of German fill the width. The speech goes on, one line a second, and green English lands on top of it. |
| First touch | You scroll and the speaker talks. New words push into the line and squeeze the others. You stop, green goes on for three lines. |
| Big moment | German keeps its verb for the end. "The board" hangs in the window, pulled wide and thin, while six lines pass under it. Then "rejected" lands, three lines high. |
| Number, joke | Blue. 27 is heard as seven-and-twenty, so the 7 lands first and leaves a hole. A pun dies, a carrot is found, the page turns orange and the room laughs twice. |
| Quiet part | Seven lines of filler. The ground takes the speaker's ink, and everything empty sinks into it. Three words stay. |
| Your turn | Night blue, eight empty seconds in hairlines and one very large button. Press it and the German fills them. Start early and you guess wrong, start late and you lose the number. |
| Practical part | Now you are the speaker. You order in one large sentence with holes in it. The price comes at once in English and three seconds later in German. The day is a wall of half hours in two alternating voices. The form is the English letter itself; the German one follows on green. |
| Last screen | The speaker has gone. On the interpreter's own green: "These three seconds are mine." It takes three seconds. |
| Phone | The same lines, narrow letters, sixteen seconds on one screen. Speaker above, interpreter half a line below. |

## How it works

| File | Job |
|---|---|
| `index.html` | Every score is written once as two whole paragraphs, one `<span>` per second. Screen readers get these. |
| `js/fit.js` | Measures each word at ten widths of the font, then finds the width that fills the line. |
| `js/row.js` | One line of speech, word by word. |
| `js/score.js` | Speaker by scroll, interpreter by clock. `data-need` and `data-lag` say which line a late one waits for. |
| `js/scene.js` | Holds a scene in the window, puts its text in the pocket beside the lines, and runs steps by clock and by scroll. |
| `js/number.js` `words.js` | Any number up to 999,999 in German and English, and the order in which its digits are heard. |
| `js/turn.js` `relay.js` `plan.js` `mine.js` | The game, five languages, prices and letter, the last screen. |

- **Width is speed.** Every line has the same height and fills the page. Few words in a second are wide, many are narrow. The font does it (Science Gothic, width 50 to 200), nothing is stretched.
- **The delay is real.** Each green word waits 3,000 ms after the pink word it comes from. It hurries only when its line is about to leave the window, so nobody scrolls past silence.
- **A scene waits for the late voice.** It is `position: sticky` in a taller section, so the page scrolls as always and you can pass. The speech runs on where the scroll would have been. At a steady 640 px a second every scene from the verb on ends while it is still held, on a phone too.
- **The text has a pocket.** On wide pages two or three big lines are cut shorter (`data-at`) and the explanation stands in the gap, each time somewhere else. If it does not fit, it moves above the lines.
- **The ground is an ink.** Green, blue, pink, night blue, and one orange for the joke. A scene turns its ground at the moment of its punchline, in one hard cut. A fade makes both inks unreadable halfway.
- **The overprint** is `mix-blend-mode: darken` inside a group without a background, `lighten` on dark grounds. With the ground in the group, the yellow would dull both inks.
- **The channel** floods the ground with one ink, and that voice is gone. It is the knob on a conference seat, and the easy way to read one language.
- **The second interpreter** is the same font with its contrast axis turned up, in blue.
- **Facts with sources:** the [average delay of 3.03 seconds](https://doi.org/10.1080/0907676X.2018.1553199), [half of the content words lost](https://aclanthology.org/L18-1676.pdf) beyond ten seconds (English to Japanese lectures), [turns of 20 to 30 minutes](https://aiic.ch/faq), [booths](https://aiic.org/document/4395/Checklist%20for%20simultaneous%20interpretation%20equipment%20-%20ENG.pdf).

## Thrown away

- Two columns. It was a text page with an effect.
- A slider for the delay. Pressing a button at the right moment teaches the same thing in your own nerves.
- A German joke explained in English. "Orange" lives in both languages, so the interpreter can keep the first line.
- A letter that appears after a button. It is better when it follows your typing.

## Mistakes worth knowing

- "ganz herzlich widersprechen" sounds like a joke in German. "Ausdrücklich" goes with thanking and with disagreeing, so the wrong guess is fair.
- The verb first landed under the last German line, below the window. It now lands on it.
- Short lines did not reach the edge even at the widest setting. They may grow up to 30 percent, and keep their place.
- The first version scrolled past its own point. The green line came three seconds late, and by then its section had left. Half the window was empty in 15 of 27 frames; with held scenes it is 3 or fewer.
- Explanations above the lines made six sections in a row look alike.
- The answer in the game is longer than the question. Its room is reserved, or the button jumps.

## Limits and care

- If you jump or flick, a scene finishes early or in a hurry. The page is long: about 26 windows at 1440.
- Reduced motion and scripts off: both texts stand side by side, the English three lines lower. Without scripts the planner, the letter and the channel do not work; prices stay.
- About 165 KB with the font, not packed. No canvas, no frames at rest.
- Tests: `node js/words.test.mjs`, `node js/plan.test.mjs`.
- Team and prices are invented, and the page says that nothing is sent. No native speaker has read the German, French, Spanish and Italian yet.
- Font, self-hosted and subset: Science Gothic, SIL Open Font License (text in `fonts/`).
