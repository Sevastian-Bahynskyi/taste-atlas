# The small parts

People touch buttons, links and fields more than anything else on the page. Left plain, they say a template starts here. Finished, they are what makes someone call a site thoughtful.

Build each one plain and working first. Then list every control in `brief.md` and ask of each: **what could this do for the visitor here, and what would it be in this world?** Write one of three answers beside it.

- **Plain.** It works, and more would get in the way.
- **Dressed.** The site's own material, shape and movement in every state: rest, hover, press, focus, chosen, empty, wrong, busy, done.
- **Part of the picture.** Carry the idea into the main action, the choice people make or the dullest field where it tells them something. On a site about tape, opening hours are lengths of tape and an appointment is the piece you cut from it.

## What finished means

The left column is what a template gives you. Each part needs what's on the right, in your site's look.

| Part | Finished |
|---|---|
| **Main button** | Says the result, and changes with the choices: "Book Tuesday 14:10, £38". Gives under the finger at once. Never grey and silent: pressed too early, it takes people to what is missing. Busy and done have their own words, and done leaves something to keep. |
| **Link** | An underline somebody drew. Shows on hover where it goes: further down, another page, a phone call. An email address or number copies in one press, says so, and can still be selected by hand. |
| **Field** | Label always in sight, a real example inside. Right keyboard, `autocomplete`, spaces and formats forgiven and tidied. Speaks after you leave it, says how to fix it, keeps what you typed. Shows when it is right. |
| **Choice** | Up to eight options are shown as the things themselves with the difference and the price, not hidden in a native select. More than that: type to find. The chosen one is clear without colour. Arrow keys work. |
| **Day and time** | Free ones only, closed ones say why, the next free one is offered first. You can see how long it takes. |
| **Amount** | Hold to repeat, type it straight in, the limit explains itself, the total rolls to the new sum in digits of equal width. |
| **Slider, switch, tick** | Named stops, the value where you look, the whole row pressable, a mark that is drawn and not popped in. |
| **Menu** | Knows where you are. Gets out of the way and comes back. On a phone it sits near the thumb, closes with Escape or a press outside, and hands focus back. |
| **Price, hours, address** | What's included, opened in place. "Open now, until 17:30", worked out from the clock, with today marked. Address copies and opens a map. |
| **Things in a row** | The whole card presses. Drag with weight, arrows, keys, and a sign of how many there are. What you open grows from where it was and goes back there. |
| **Summary, message, receipt** | Every line in it can be pressed to change it. Undo instead of "are you sure?". |
| **Window over the page** | Opens from what was pressed. Escape, outside press, drag down on a phone. The page behind stays put. |
| **The page itself** | Selected text, focus ring, page title, icon and share picture belong to the world. A cursor only where it tells you what a press will do. Pictures arrive in their own colour, not from white. |

See how the best ones behave before you draw yours: [elements](elements/README.md), React Bits, 21st.dev. Take the states they thought of, not the look.

## Then use them badly

Film each important one with `verify.mjs film <url> --press "<css>"` and look at every frame. Grab where the picture tells you to grab, not where the handle is. Drag it, double-click it, let go halfway, press it again while it moves, tab through, type nonsense, come back after a mistake. Pictures must not come loose under the pointer (`draggable="false"`, `user-select: none` on what is dragged).
