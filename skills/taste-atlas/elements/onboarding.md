# Onboarding and first run

**Job:** get someone to the first moment of value fast, and teach the one gesture or idea that matters.

**Owner's verdicts first:** [library block](../library/INDEX.md#onboarding) (★ loved, ✓ good, ✗ rejected; run any id with `../library/view.html?id=<id>`).

## Ways to do it
| Way | What happens | Live |
|---|---|---|
| A gesture that teaches the product | You draw a zero, and that is how you begin | Why Zero reference |
| Time of day as state | The first screen looks like the hour it is | Sunseto reference |
| Value first, account later | You use the thing before it asks who you are | let people try before signing up |
| One question per screen | One large question, and a line of progress that never goes back | |
| Live preview | The result changes with every answer | |
| Ask when it is needed | The permission comes with its reason, right before the feature | |
| Start from what they already have | Your own photos fill the first weeks, so it is never empty | Retro, https://apps.apple.com/us/app/retro-photos-with-friends/id6443709020 |
| A guide with a voice | Somebody with a character shows you round | grug's caveman voice, ADA 2026 Delight (https://apps.apple.com/us/app/grug/id6751649802); Kodi the Bear in Khan Academy Kids (https://apps.apple.com/us/app/khan-academy-kids/id1378467217) |
| Help them name it | It helps you find the right word for what you feel | How We Feel, ADA 2024 finalist, https://apps.apple.com/us/app/how-we-feel/id1562706384 |

**Not this:** a carousel of three slides with illustration, headline, dots and Skip. A paywall comes after the first value moment ([paywalls](paywalls.md)).

**2 + 1 here:** the third colour on the continue button; progress in a main colour.

## Native
App demos: [native block](../native/INDEX.md#onboarding).
expo-router stack with `gestureEnabled` thought through (see the back-gesture list in [`../checks.md`](../checks.md#back-gesture-bugs-mobile-arshan-adili)); haptics on each completed step. Onboarding as an `(onboarding)` route group swapped on completion, not conditional renders. Permission priming and other mobile tells: [mobile/slop.md](../mobile/slop.md).

## From store page to first use

- **First three frames.** Put the main outcome on the first real screen with a short benefit caption. Make the first three tell the story without a swipe. For landscape, lead with the single strongest frame ([Appfigures](https://appfigures.com/resources/videos/how-to-improve-app-store-screenshots)).
- **Same promise after install.** Match each ad to a [custom product page](https://developer.apple.com/app-store/custom-product-pages/). Carry its first task through the landing page and into the opening route. Test one change at a time with [Product Page Optimization](https://developer.apple.com/app-store/product-page-optimization/).
- **Real input, real result.** [Introspect](https://refero.design/apps/281) turns the thing you want and its price into a receipt with a wait time before the offer. Keep the draft in the route group. Render the result from that draft, then reuse it on home. On web, share the form data with a printable result.
- **Replies as buttons.** [FocusFlight](https://refero.design/apps/238) takes you from airport and map to boarding pass and window view. Label each button with what the user would say. Store the chosen reply and let Back edit it. A single form with fieldsets works on web.
- **One voice.** [222](https://refero.design/apps/248) keeps lowercase serif on green through its questions and ends with an invitation. Set type and colour on the shared layout. Cut any question that leaves the invitation unchanged.
- **Apply the choice now.** [Vocabulary](https://refero.design/apps/161) previews icon and theme. FocusFlight changes the map. Apply the selection to the current screen in the theme provider or CSS variables. Keep the next step in that theme.
- **Show the exact alert.** [Granola](https://refero.design/apps/313) previews the notification on a phone. [Phantom](https://refero.design/apps/160) waits until home. Use the same message template as delivery. Leave Allow to the system ([notifications](notifications.md)).
- **End in the task.** [Napper](https://refero.design/apps/239) ends in the first sleep log. Replace the setup route with the working log and carry the selected profile into it. Check a quit and restart halfway through.

## Where it is live on iOS

| Way | What you see | Web | App |
|---|---|---|---|
| Words as material | [Threads](https://refero.design/apps/42) knots printed ribbons above a single sign-in action. | Keep decorative lettering out of the accessible name. | Place the art above a separate sign-in button. |
| Window on place | [Lumy](https://refero.design/apps/197) shows a night horizon in an aircraft window with location selection on the sill. | Clip a scene to an oval. | Position a real location button below the view. |
| Task scatter | [Amie](https://refero.design/apps/78) fills the page with tilted sample tasks. | Rotate examples outside the heading. | Keep examples behind the usable area and clear the button. |
| Result before filing | [mymind](https://refero.design/apps/3) shows items and a search prompt beside a promise of less organising. | Use a sample search result. | Reuse the search card from the app. |
| Explain the scale | [Gentler Streak](https://refero.design/apps/128) labels the extremes of a condition bar with a heart in the middle. | Pair a labelled meter with text. | Reuse the same range and marker as the daily view. |
| Corner preview | [Halide Mark II](https://refero.design/apps/27) reveals the next manual focus page beneath a lifted corner with Skip below. | Clip the current page over the next. | Use a masked corner with explicit Next and Skip. |

**What ordinary looks like** [Crouton](https://refero.design/apps/120) puts an app icon and greeting over a short description and Get Started. Prefer a working example if the product can show one.

<!-- refs:start (generated from data/refs.json) -->
## References

- [Why Zero: draw a zero to begin](../references/qualities/q-pointer-purpose.md#why-zero-draw-a-zero-to-begin): https://why.zero.university/
- [Sunseto: keep today's sun for tonight (Meng To, Claude-built)](../references/qualities/q-light-focus.md#sunseto-keep-todays-sun-for-tonight-meng-to-claude-built): https://sunset.mengto.here.now/
- (candidate) [CapWords: a photo becomes a word sticker](../references/qualities/q-real-scene.md#capwords-a-photo-becomes-a-word-sticker): https://apps.apple.com/us/app/capwords-ai-visual-flashcards/id6738896465
- (candidate) [Retro: start from your camera roll](../references/qualities/q-one-signature.md#retro-start-from-your-camera-roll): https://apps.apple.com/us/app/retro-photos-with-friends/id6443709020
- (candidate) [grug: a caveman voice carries the app](../references/qualities/q-voice.md#grug-a-caveman-voice-carries-the-app): https://apps.apple.com/us/app/grug/id6751649802
- [Bears Gratitude · the first screen is a writing prompt](../references/qualities/q-art-direction.md#bears-gratitude--the-first-screen-is-a-writing-prompt): https://apps.apple.com/us/app/bears-gratitude/id6443609622
<!-- refs:end -->
