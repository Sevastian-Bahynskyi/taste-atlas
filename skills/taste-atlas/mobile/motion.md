# Motion and haptics on mobile

Use **expo-animation** for recipes and [Software Mansion’s skills](https://github.com/software-mansion-labs/skills) for the installed gesture and animation APIs. Start from the system control. Give the product’s own object one recognisable move.

## Choose what moves

- **Count uses first.** At 100 or more a day, leave the system response alone. For dozens, stay under 150 ms. Occasional actions can take a full transition. Reserve a burst, shader or ceremony for a first or rare event. [Frequency and press rules](https://github.com/NerdBaba/Design-MCP/blob/main/skills/mobile-app-design/SKILL.md)
- **Start on the touch frame.** Land the pressed style in 100 to 150 ms. Scale buttons to 0.97, large cards more gently (try 0.985). Highlight the row background, leaving its text still. Dim a bar button. Try [Reanimated :active](https://docs.swmansion.com/react-native-reanimated/docs/css-transitions/pseudo-selectors/) or [Pressable](https://reactnative.dev/docs/pressable) with an Android ripple.
- **Preserve the object.** Dismiss back to the source. Open a gap under a dragged row. Keep the shared letters of Continue and Confirm still. Give each tray step its own height. Fly the pending indicator to its tab. Use the platform tab switch by default. [Family](https://benji.org/family-values) uses a directional slide to teach the order.
- **Keep layout steady.** Translate and fade header layers in a fixed frame. Never animate header height on scroll. Track the keyboard with [keyboard-controller](https://github.com/kirillzyusko/react-native-keyboard-controller), avoiding a timer started from a keyboard event.

## Drag, project, settle

1. On [usePanGesture](https://docs.swmansion.com/react-native-gesture-handler/docs/gestures/use-pan-gesture) activation, interrupt the old animation. Save the current offset. Add translation 1:1 while held. Show the outcome as a threshold is crossed.
2. Beyond either edge, take the positive overshoot `x` and visible span `L` on that axis. Show only `L * (1 - 1 / (1 + 0.55 * x / L))` past the edge. Mirror the sign at the low end. Tick once on entry. [Rubber band](https://developer.apple.com/videos/play/wwdc2018/803/)
3. On a successful release, choose the legal detent nearest `position + velocity / 1000 * d / (1 - d)`, with `d = 0.998` and signed velocity in points per second. Project each axis separately. On cancellation, restore the previous state. [Landing projection](https://developer.apple.com/videos/play/wwdc2018/803/)
4. Pass release velocity into [withSpring](https://docs.swmansion.com/react-native-reanimated/docs/animations/withSpring/). Keep a moving object grabbable. For free travel use [withDecay](https://docs.swmansion.com/react-native-reanimated/docs/animations/withDecay/) with velocity and bounds.

## Spring numbers

[Apple’s bounce scale](https://developer.apple.com/videos/play/wwdc2023/10158/) maps to `dampingRatio = 1 - bounce` for these positive or zero values. Start at 0 (ratio 1). A fling can take 0.15 (0.85, brisk) or 0.3 (0.7, visible rebound). Stop at 0.4. Try 300 to 450 ms perceptual duration. [Reanimated](https://docs.swmansion.com/react-native-reanimated/docs/animations/withSpring/) settles in about 1.5 times that. Use one configuration family at a time.

```ts
withSpring(target, { duration: 450, dampingRatio: 0.85, velocity: event.velocityY })
```

[Material 3 Expressive](https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ExpressiveMotionTokens.kt) uses these damping ratio / stiffness pairs. Keep colour and opacity within bounds.

| Spring | Fast | Default | Slow |
|---|---|---|---|
| Spatial (position, size) | 0.6 / 800 | 0.8 / 380 | 0.8 / 200 |
| Effects (colour, opacity) | 1 / 3800 | 1 / 1600 | 1 / 800 |

For mass 1 use `damping = 2 * ratio * Math.sqrt(stiffness)`. Default spatial becomes `withSpring(target, { mass: 1, stiffness: 380, damping: 31.2 })`.

For a [touch wave through an image](https://developer.apple.com/videos/play/wwdc2024/10151/), start at the tap. Use amplitude 12 pt, frequency 15, decay 8 and speed 1,200 pt/s. Delay each sample by its distance from the tap divided by speed. Leave the image still ahead of the wave. Use this once where the surface itself responds.

## Expo Go vs dev build

[SDK 58 native modules](https://github.com/expo/expo/blob/sdk-58/apps/expo-go/package.json) and [package versions](https://github.com/expo/expo/blob/sdk-58/packages/expo/bundledNativeModules.json) set the ceiling for the [lab](../native/README.md).

| Need | Expo Go SDK 58 | Dev build |
|---|---|---|
| Gestures and travel | Gesture Handler 3.3, Reanimated 4.7.1, Worklets 0.13. Use layout transitions or [Link.AppleZoom](https://docs.expo.dev/router/advanced/zoom-transition/) on iOS 18+. | [Reanimated 4.8](https://github.com/software-mansion/react-native-reanimated/releases/tag/4.8.0) with Worklets 0.14 for shared transitions on by default and shared values in Animated.Text. |
| Drawn surfaces | [Skia 2.14](https://wcandillon.github.io/react-native-skia/docs/shaders/overview/) for a RuntimeEffect. [GlassView](https://docs.expo.dev/versions/v58.0.0/sdk/glass-effect/) on supported iOS controls. | [Skia 3](https://github.com/wcandillon/react-native-skia) for Graphite on WebGPU. |
| Sheets and photos | [formSheet](https://docs.expo.dev/router/advanced/modals/) with detents. Pan a viewer in the same scene. | [TrueSheet](https://github.com/lodev09/react-native-true-sheet) or [Galeria](https://github.com/nandorojo/galeria). |
| Feedback and loops | [expo-haptics](https://docs.expo.dev/versions/v58.0.0/sdk/haptics/), [Lottie](https://github.com/lottie-react-native/lottie-react-native). | [Pulsar](https://github.com/software-mansion/pulsar), [Rive](https://github.com/rive-app/rive-nitro-react-native) or [Ease](https://github.com/appandflow/react-native-ease). |
| Live Activity | Preview the state layouts in the app. | [expo-widgets](https://docs.expo.dev/versions/v58.0.0/sdk/widgets/) or [Apple targets](https://github.com/EvanBacon/expo-apple-targets) for WidgetKit. |

## Haptic vocabulary

Request the tick on the same frame as the visible change. Keep [one meaning per pattern](https://developer.apple.com/design/human-interface-guidelines/playing-haptics). Let people turn feedback off. [Expo Haptics](https://docs.expo.dev/versions/v58.0.0/sdk/haptics/) also exposes Android feedback via `performAndroidHapticsAsync`.

| Event | Call |
|---|---|
| A picker, slider or dragged row crosses a step | `selectionAsync()` |
| A pin drops or a sheet lands after a fling | `impactAsync(ImpactFeedbackStyle.Light)` |
| A hold completes or a heavy object lands | `impactAsync(ImpactFeedbackStyle.Medium)` |
| An async outcome arrives | `notificationAsync(NotificationFeedbackType.Success)` or Warning or Error |
| Navigation, scrolling, ordinary taps | None |

Compare rounded step indices in a worklet, skip the initial sample and use [scheduleOnRN](https://github.com/software-mansion/react-native-reanimated/tree/main/packages/react-native-worklets) to call JS. Keep ticks below 20 per second. For an instrument, consider [direct worklet haptics](https://github.com/oblador/react-native-nitro-haptics). Leave sound off by default. For repeated clicks, try [8 to 12 variations](https://notbor.ing/words/the-sound-of-software).

## Frame budget

- Budget 16.7 ms at 60 Hz, 11.1 at 90 and 8.3 at [120 Hz](https://developer.apple.com/documentation/quartzcore/optimizing-promotion-refresh-rates-for-iphone-13-pro-and-ipad-pro). Measure release builds on a phone. Check `CADisableMinimumFrameDurationOnPhone` on iOS.
- Start below 50 moving views on mid-range Android. In [App&Flow’s Moto G8 Plus test](https://expo.dev/blog/the-real-cost-of-react-native-animations-benchmarking-every-approach) with SDK 55 and Reanimated 4.3, 50 cost 28.6 ms per frame in debug and 11.9 in release. Ease cost 3.1. Measure your build separately.
- Use one [Skia](https://wcandillon.github.io/react-native-skia/docs/shaders/overview/) canvas for many marks. Compile shaders once at module scope. Try half resolution and a 30 Hz clock for soft fields on Android. Limit [backdrop effects](https://github.com/wcandillon/react-native-skia/tree/main/apps/example/src/Examples/LiquidGlass) to small controls. Stop callbacks when settled, hidden or backgrounded. Stop heavy full-screen effects after 3 s idle.
- Animate user inserts and moves once. Never replay entrances on recycled cells. Reset image identity and skip cached fades. See [lists](details.md#navigation-and-lists).

## Checks before shipping motion

- With [Reduce Motion](https://docs.swmansion.com/react-native-reanimated/docs/guides/accessibility/) on, springs can snap and repeats may never start. Give loaders a static state. Replace travel with a short fade or an immediate change. Keep every gesture usable and expose an alternate action.
- [Record a test flow](https://github.com/NerdBaba/Design-MCP/blob/main/skills/mobile-app-design/SKILL.md) with safe sample content. Scrub frame by frame through all back paths, fast taps, a sheet caught mid-dismissal, a short flick, a long drag and both keyboard directions. Fix even a single wrong-theme frame. Delete the recording after review.
- Pass numbers, not shared values, into a helper worklet. A style does not notice a shared value that is read only inside the helper, so the thing stands still.
- Check [largest text](details.md), both themes, a long list on Android and a minute of haptic use on a real phone. More [libraries](libraries.md).
