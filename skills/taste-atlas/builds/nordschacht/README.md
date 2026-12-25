# Nordschacht: a showpiece for a concert hall in a salt mine

Home, visit, booking and 404. Plain ES modules, no build. Serve the repository over HTTP and open `index.html`. New, not judged by the owner.

**Brief.** A 480-seat hall in a worked-out salt mine, 312 metres down, reached by the miners' lift. People must understand the place, feel it, choose a concert and book a lift time. **Level:** showpiece.

**Idea.** *The hall has no light of its own: every visitor carries a lamp down, and the wall of salt is as bright as the audience is large.*

One number carries it: 12 lifts of 40 people make 480 seats, so 24 × 20 = 480 blocks of salt. The same wall is hero, availability chart, seat plan, booking control and ending.

**Rejected.** A depth counter you scroll down (every mine and ocean site). A block of salt with the mine as holes in it (beautiful, explains nothing about the evening). The miners' brass tally board (a prop, not the hall). A lift ride you are forced to sit through (hostile). A page that lasts one 11.2 second note (clever, no booking).

## Decisions

| | Value | Why |
|---|---|---|
| Light | one point per lamp, in a 24 × 20 data texture behind baked salt | the picture is data: a booking changes it |
| Salt | milky white, honey, soft coral, thin parallel grey beds, square cleavage | an early version with red branching veins looked like raw meat at thumbnail size |
| Blue | only ever means *you*: your action, your lamp | rare natural blue salt is real, and it makes one rule |
| Type | Alike Angular (curves cut into facets) and Alegreya Sans | letters cleaved like the material |
| Sound | off by default; one note with the hall's own decay, made in Web Audio | the acoustics are why anyone comes |
| Physics | Sabine: 14,756 m³ empty rings 11.2 s; each coat adds 0.442 m²; full is 5.6 s | a half-empty night is an offer: "longest echo first" sorts the season |

## Storyboard as built (1440 × 900, about 18 screens)

| Beat | Screens | Job |
|---|---|---|
| The full wall and the name | 1.0 | what and where |
| Over the heads towards the stage | 1.5 | every light is a person |
| Two blocks, close | 1.3 | "this one could be yours" |
| The shutter closes | 1.1 | the rest: nearly black |
| **One note crosses the hall as light** (peak) | 2.1 | you see an echo |
| Strike a block, fill the seats | 1.5 | play with the acoustics |
| Season, then the lift as a paragraph that takes ninety seconds | 5 | plain pages on pale salt: choose and book |
| Before you come, the mine's story | 2.5 | coat, small spaces, wheelchair, last lift |
| The lamps go up, one stays | 2.0 | *Glück auf*: come back up |

## Parts used

`techniques/recipes/scenes/_stage.js` for the renderer, kit CSS for reset, forms and layout, the storyboard format, the concept tests. New here: [`hall.js`](js/hall.js) and [`salt.glsl.js`](js/salt.glsl.js) (the room), [`season.js`](js/season.js) (dates, prices and the acoustics as plain functions), [`wall.js`](js/wall.js) (the same wall in 2D for lists and booking), [`sound.js`](js/sound.js).

Without WebGL, and with reduced motion, each beat is a rendered still from the same scene.

## Hard, and how it was solved

- **Salt looked like marble, then like meat.** Parallel beds instead of veins, square cleavage, and light that reaches near white in the thinnest places.
- **Words over a bright wall.** Captions leave before the wall fills the frame, or stand on a plate of salt.
- **Spectacle against booking.** The page cuts hard from dark to pale at the season. From there it is type, rows and one button.

## Honest weaknesses

Seen only in software rendering: smoothness on a real phone is unknown. three.js comes from jsDelivr. The hall, performers and prices are invented and the booking is a labelled demonstration.
