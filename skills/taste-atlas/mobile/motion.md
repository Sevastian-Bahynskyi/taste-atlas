# Motion and haptics on mobile

Motion here explains what changed and where things went. Physics and gesture code follow the routed skills: **expo-animation** for recipes, Software Mansion's `react-native-best-practices` skill for Reanimated 4 and Gesture Handler 3 (https://github.com/software-mansion-labs/skills), Emil's skill for timing on the web. This page is the contract a screen must meet.

Sources: Apple, "Designing Fluid Interfaces", WWDC18 session 803 (https://developer.apple.com/videos/play/wwdc2018/803/); Benji Taylor, "Family Values" (https://benji.org/family-values); Apple, "Animate with springs", WWDC23 session 10158 (https://developer.apple.com/videos/play/wwdc2023/10158/).

## The contract
1. **Respond at once.** Touch-down shows something within a frame: a press scale, a highlight, the sheet starting to follow the finger. No delay before the first change, even on taps.
2. **Everything is interruptible.** A sheet that is closing can be grabbed again; a card flying to its slot can be caught. Animate from the current value, never restart from the start.
3. **Hand the finger's velocity to the spring.** When a drag ends, the release velocity becomes the spring's starting velocity, so the motion continues the throw instead of stopping and starting again.
4. **Project the endpoint.** Choose the snap target from where the flick *would* land (position plus velocity times a deceleration), not from where the finger let go. A short fast flick dismisses; a slow long drag may not.
5. **Critically damped by default; bounce only with momentum.** Start at damping ratio 1 (no overshoot). Add a little bounce only when the gesture carried energy, such as a flung sheet or a thrown card.
6. **1:1 while touching.** Content stays under the finger during a drag. Past a boundary, rubber-band instead of stopping dead.
7. **Spatial consistency.** What came in from the right leaves to the right. Dismiss reverses the presentation. A tab to the left slides left (Family).
8. **Continuity, not remount.** An element that exists on both sides of a change travels to its new place (shared element, layout transition). It is never faded out and recreated. A pending spinner flies to where the task now lives (Family).
9. **Show the step.** In a multi-step sheet or tray, each step changes height so the move is visible; change the copy if needed (Family).
10. **Morph text and numbers.** A label that changes ("Continue" to "Confirm") morphs over shared letters; changing numbers roll per digit and keep their width (`fontVariant: ['tabular-nums']`).
11. **Delight inversely to frequency.** Rare moments (wallet created, backup done, first run) may be loud. Things done many times a day get only small, exact details, like the thousands separator sliding as you type (Family's delight-impact curve).
12. **Hint the outcome.** While a gesture is in progress, preview the result: the list opens a gap where the item will land, the destructive swipe turns red past its threshold.
13. **Reduced motion is a real mode.** With Reduce Motion on, travel and parallax become fades; gestures still work; nothing essential is carried by motion alone.

## Reanimated 4 and Gesture Handler 3 specifics
| Need | Use | Source |
|---|---|---|
| Spring with a readable feel | `withSpring(to, { dampingRatio: 1, duration: 350 })`. Duration is *perceptual* (the real one is about 1.5×). Defaults: `dampingRatio` 1, `duration` 550, `reduceMotion: ReduceMotion.System`. Don't mix with `stiffness`/`damping`; duration and damping ratio win | https://docs.swmansion.com/react-native-reanimated/docs/animations/withSpring/ |
| Velocity hand-off | pass `velocity: e.velocityY` into `withSpring`, or `withDecay({ velocity, clamp })` for a free throw | same page; SWM gestures skill |
| Call JS from a worklet | `scheduleOnRN(fn, ...args)` from `react-native-worklets`. **`runOnJS` is removed in Reanimated 4** | https://github.com/software-mansion-labs/skills |
| Gestures | GH 3 hooks: `usePanGesture`, `useTapGesture`, `useLongPressGesture`, `usePinchGesture`, `useFlingGesture` | https://docs.swmansion.com/react-native-gesture-handler/docs/gestures/use-pan-gesture |
| Gesture lifecycle | `onBegin` → `onActivate` → `onUpdate` → `onDeactivate(didSucceed)` → `onFinalize(didSucceed)`. The old builder names map: `onStart` → `onActivate`, `onEnd` → `onDeactivate`. Save the start offset in `onBegin`; `translationX` resets each drag | SWM gestures skill |
| Press states without React state | Reanimated 4 CSS pseudo-selectors (`:active`, `:focus`), from 4.5 | SWM animations skill |
| Shared elements | `sharedTransitionTag` is on by default from Reanimated 4.8 (experimental behind a flag in 4.2 to 4.7; Android needs react-native-screens 4.28+; no web). The lab runs 4.7.1, so use expo-router `Link.AppleZoom` or a layout transition there | https://docs.swmansion.com/react-native-reanimated/docs/shared-element-transitions/overview/ |
| Insert, remove, reorder | layout transitions (`LinearTransition.springify()`); entering animations only on first mount of the first few rows, never replayed in recycled cells | SWM animations skill; draftbit tells 40 |
| Reduced motion | `useReducedMotion()`, `ReducedMotionConfig`, or the `reduceMotion` option on each animation | SWM animations skill |

Recipes and libraries for each of these: [libraries.md](libraries.md). Runnable demos: [native/README.md](../native/README.md).

## Haptic vocabulary
One meaning per pattern, used the same way across the app. Haptics confirm what the eye already sees; they never replace a visible change.

| Moment | `expo-haptics` call | Examples |
|---|---|---|
| A value ticks past a step | `selectionAsync()` | picker wheel, segmented control, slider detents, toggling a switch, reordering past a slot |
| A small commit | `impactAsync(ImpactFeedbackStyle.Light)` | item added, pin dropped, sheet snapped to a detent after a fling |
| A heavier physical event | `impactAsync(ImpactFeedbackStyle.Medium)` | hold-to-confirm completes, drag picks up an object, a card lands in a stack |
| An async outcome | `notificationAsync(NotificationFeedbackType.Success / Warning / Error)` | payment sent, sync failed, wrong passcode (with a shake) |
| Navigation, scrolling, ordinary taps | **none** | tab switch, push, back, opening a row |

- **No haptic spam:** not on every press, not on every list row, not repeated during a continuous drag except at real detents.
- When haptics are part of the brand (a camera, an instrument, a game-like app), Software Mansion's Pulsar has presets and a composer (`react-native-pulsar`, MIT, dev build): https://docs.swmansion.com/pulsar/. (Not Boring) Camera is the benchmark for "custom haptics that evoke a real camera" (https://apps.apple.com/us/app/not-boring-camera/id6737783441).
- Test haptics on a device; the simulator plays none.

## Checks before shipping motion
- Grab every animating thing mid-flight: does it stop under the finger and continue from there?
- Flick fast and short, then drag slow and long: do they land where you meant?
- Turn on Reduce Motion and the largest text size: does the screen still explain itself?
- Scroll a long list quickly: no entrance animations replaying in reused cells, no dropped frames on a mid-range Android.
- Count the haptics in one ordinary minute of use. If you lose track, remove some.
