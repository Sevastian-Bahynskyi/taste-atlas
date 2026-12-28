# In Your Pocket All Along

The website of Tuck & Palm, an invented magic shop. The shop has lost a rabbit. It is somewhere on the page, and at the end you learn that you have looked at it all the time.

Open `index.html` over HTTP. There is no build step and no library.

## Brief
Twenty-four things with prices, three shelves, a basket. One trick, played on the visitor over the whole visit. It must work every time, be fair, and take no data.

## Idea
Everything in the shop is red lacquer on a red table under one lamp. The lamp is cut in the shape of a rabbit, and it hangs upside down. So every white shine on the page is the rabbit, but nobody reads a shine: the eye takes it for "glossy" and moves on. At the end the lamp turns the right way up.

That is how real conjuring works. The secret is in full view, and you are given something else to do: a hat to look into, three cups to lift, a shop.

It is fair because nothing changes but the lamp. Scroll back, and the rabbit is in each thing, in the place where the shine always was. It is also in the ball beside the word "Pocket", which never left the screen.

## Near pages found
Card tricks on a page that guess a card by arithmetic, and shops with glossy 3D goods. No shop that plays one trick from the first screen to the last.

## Ideas dropped
- Guessing the visitor's card. It works only if they follow the steps, and the clever ones know it.
- A rabbit hidden in one place. Then most people miss it, and the end is about them being slow.
- White type. White is kept for the lamp, and that is the only hint.

## Storyboard
1. **First screen.** "We have lost a rabbit." A still life. Eight rabbits in plain sight.
2. **For the pocket.** Eight things. The shine glides over each as you scroll, because the lamp hangs in the room and not on the page.
3. **The hat.** Look in. "No. Only hat."
4. **For the table.** Eight more.
5. **The cups.** Lift any one: a ball. It goes into your pocket. The other two are empty.
6. **For the stage.** The last eight.
7. **The shine.** One ball fills the screen. You scroll, the lamp turns, and there it is. The ball goes back to its place, and the rabbit is in all the others. The page says how often you have looked at it.
8. **Scroll back.** It is still there.

## How the shine is drawn
The goods are drawn once, offline (`make/`), without the lamp in them. With each picture comes a small second one, the map: for every pixel it says which point of the lamp that pixel mirrors. The page looks each pixel up in the outline of the lamp. So the lamp can turn, swing after the pointer and stay behind when you scroll, and every curved thing bends the rabbit in its own way, correctly. It costs plain arithmetic, no 3D on the visitor's device. A canvas that is far off the screen gives its memory back.

## Files
| File | Does |
|---|---|
| `js/lamp.js` | the lamp: its outline, reading the maps, drawing every shine |
| `js/main.js` | looks counted, hat, cups, the turn at the end |
| `js/purse.js` | the pocket: things fly in, list, sum |
| `make/things.mjs` | every thing as a formula, and the two still lifes |
| `make/lacquer.glsl.js` | the lacquer, the table, the shadows, the map |
| `make/bake.mjs`, `make/pack.py` | draw it all, about two minutes; pack pictures and font |

## Mistakes on the way
- Dice, padlocks, keys and rings mirrored only streaks. "It was in every one" would have been a lie, so most of them went, and rounder things came: a bowler, a pig, a bomb.
- First the end was a wall of 24 small pictures. True, but quiet. Now one ball fills the screen first.
- Thirteen pictures for each angle of the lamp would have filled a phone's memory. The map replaced them.

## Still weak
- On the die, the dove and the top the rabbit is small and bent. You need the others first to see it.
- Without scripts the goods have no shine, and so there is no rabbit.
- Not tried on a real phone yet.
