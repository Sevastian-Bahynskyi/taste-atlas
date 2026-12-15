# Buttons and controls

**Job:** say what will happen, react the instant you touch it, and show what it is doing, did, or why it can't.

**Owner's verdicts first:** [library block](../library/INDEX.md#buttons-controls) (★ loved, ✓ good, ✗ rejected; run any id with `../library/view.html?id=<id>`).

## Ways to do it
**State on the control (app and web)**: reel https://www.instagram.com/reel/Dgp_nxgSOdu/ (Arshan)
| Way | What happens | At |
|---|---|---|
| Spinner, then check ★ | The label becomes a spinner, then a drawn tick, then the label returns | 0:03 |
| Hold to confirm ★ | Fills while held; release early cancels (destructive or paid actions) | 0:04 |
| Slide to confirm ★ | A thumb you drag to the end | 0:06 |
| Shake on wrong input ★ | A short horizontal shake + haptic | 0:07 |
| Heart pops with a buzz | Scale pop + particles + light haptic | 0:08 |
| Grows into the next screen ★ | The button expands into the screen it opens (shared element) | 0:09 |
| "Copied" for a second ★ | Label swaps, then returns | 0:11 |
| Disabled says why ★ | Tapping a grey button explains what's missing | 0:12 |
| Plus opens three actions ★ | FAB fans out into actions | 0:14 |
| Switch with a bounce | Thumb overshoots slightly | 0:16 |
| Liquid glass ★ | System glass button (iOS 26) | 0:18 |

**Hover craft (web)**: reel https://www.instagram.com/reel/Dgi0rGOIn31/ (Kopp)
| Way | At |
|---|---|
| Liquid arrow ★ (arrow stretches like liquid toward the click) | 0:06 |
| Bouncy · Fast forward · Side swap · Arrow shift | 0:07–0:12 |
| Pixel dissolve · Arrow reveal ★ · Viewfinder (corner brackets) · Duck · Rollover (text rolls to a copy) | 0:14–0:21 |
| Liquid glass ★ | 0:22 |

★ = the owner picked it.

**2 + 1 here:** the third colour on the primary action only; secondary buttons stay in the two main colours.

## Build
- **Feel:** press scale ~0.97 on `:active`/pressIn, 100–160 ms ease-out; exits faster than entrances; never animate from `scale(0)` (Emil's skill has the full list: route to **emil-design-eng**).
- **Web:** Motion or CSS; rollover text = two stacked copies in an `overflow: clip` box; liquid arrow = SVG path morph or `clip-path`; tick = `stroke-dashoffset`.
- **Native:** `pressto` `PressableScale` or Reanimated 4 `:active` for press; `withSpring` with `dampingRatio` 1; haptics from the [vocabulary](../mobile/motion.md#haptic-vocabulary) (none on plain taps, `notificationAsync` on success or error); hold and drag with Gesture Handler 3 `usePanGesture` / `useLongPressGesture`; route to **expo-animation**. App demo: [native block](../native/INDEX.md#buttons-controls) (`n-hold-to-send`).
- **In apps:** Things 3 Magic Plus, drag the + into the list (https://apps.apple.com/us/app/things-3/id904237743) · Family, labels morph over shared letters (https://benji.org/family-values) · Halide, focus peaking and a loupe for manual focus (https://apps.apple.com/us/app/halide-mark-iii-pro-camera/id885697368) · (Not Boring) Calculator, a 3D keypad with sound (https://apps.apple.com/us/app/not-boring-calculator/id1533591596).

## Look for more
Details → Button filter · Originkit → Button (30) and Interactive (149) · Magic UI / Motion Primitives buttons · KAWAI text effects for labels.

## Where it is live on iOS

| Way | What you see | Web | App |
|---|---|---|---|
| Mood quadrants | [How We Feel](https://refero.design/apps/14) turns four overlapping watercolours into labelled energy and mood choices. | Layer artwork behind four buttons. | Keep Pressable targets separate even where paint overlaps. |
| Adjust by feel | [Any Distance](https://refero.design/apps/19) frames red segment digits with minus and plus alongside slide guidance. | Pair a range with step buttons. | Snap a pan to minutes and expose increment and decrement. |
| Hold target | [Calm](https://refero.design/apps/17) sets a sphere inside a ticked ring above the word hold. | Drive stroke length with elapsed time. | Bind the ring to hold progress and support cancellation. |
| Hardware panel | [(Not Boring) Camera](https://refero.design/apps/222) pairs a ribbed blue slider and wooden knob with a gold lock. | Skin real inputs with textures. | Use a pan for the slider and a labelled Pressable for lock. |
| Fill the animal | [Waterllama](https://refero.design/apps/274) shows drink buttons under a silhouette filling with colour. | Clip a fill to an SVG shape. | Translate a fill inside a Skia mask from logged volume. |

**What ordinary looks like** [Coinbase](https://refero.design/apps/93) uses a three-column keypad for PIN confirmation. Familiar geometry earns its place on a frequent task.

<!-- refs:start (generated from data/refs.json) -->
## References

- [Apple Liquid Glass (iOS 26 onward)](../references/qualities/q-glass.md#apple-liquid-glass-ios-26-onward): https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/
- [Family (iOS wallet): fly, don't teleport](../references/qualities/q-control-state.md#family-ios-wallet-fly-dont-teleport): https://benji.org/family-values
- [Things 3: the Magic Plus button](../references/qualities/q-control-state.md#things-3-the-magic-plus-button): https://culturedcode.com/things/
- [Dynamic Island and Live Activities](../references/qualities/q-control-state.md#dynamic-island-and-live-activities): https://developer.apple.com/design/human-interface-guidelines/live-activities
- (candidate) [Halide: manual focus with peaking and a loupe](../references/qualities/q-control-state.md#halide-manual-focus-with-peaking-and-a-loupe): https://apps.apple.com/us/app/halide-mark-iii-pro-camera/id885697368
- (candidate) [(Not Boring) Camera: a camera you can feel](../references/qualities/q-felt.md#not-boring-camera-a-camera-you-can-feel): https://apps.apple.com/us/app/not-boring-camera/id6737783441
- (candidate) [Shop · a save that lands in the tab](../references/qualities/q-continuity.md#shop--a-save-that-lands-in-the-tab): https://apps.apple.com/us/app/shop-track-pay-discover/id1223471316
- (candidate) [Slopes · one press to start in gloves](../references/qualities/q-control-state.md#slopes--one-press-to-start-in-gloves): https://apps.apple.com/us/app/slopes-ski-snowboard/id643351983
- (candidate) [How We Feel · find the word for a feeling](../references/qualities/q-space.md#how-we-feel--find-the-word-for-a-feeling): https://apps.apple.com/us/app/how-we-feel/id1562706384
- (candidate) [Pok Pok · each toy has its own sound](../references/qualities/q-felt.md#pok-pok--each-toy-has-its-own-sound): https://apps.apple.com/us/app/pok-pok-montessori-preschool/id1550204730
<!-- refs:end -->
