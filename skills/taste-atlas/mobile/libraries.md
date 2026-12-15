# React Native libraries: when to use which

Native first: the system component, then `@expo/ui`, then a library, then your own Reanimated code. Install with `npx expo install <package>` so the version matches the SDK. Versions, licences and dates were read from npm and GitHub on 14 Dec 2026; check again before pinning.

**This repo's lab** ([native/README.md](../native/README.md), `native-lab/`) runs Expo SDK 58 (React Native 0.88) in **Expo Go** with `react-native-reanimated` 4.7.1, `react-native-gesture-handler` 3.3, `@shopify/react-native-skia` 2.14 and `expo-haptics`. Anything marked "dev build" below cannot run there.

**Expo Go** means the native code ships inside Expo Go for the SDK (https://github.com/expo/expo/blob/main/apps/expo-go/package.json). Pure JavaScript libraries also run in Expo Go when their native peers are present.

## Pick by job
| Job | First choice | When you need more | Avoid |
|---|---|---|---|
| **Sheets** | expo-router `presentation: 'formSheet'` with `sheetAllowedDetents` and the grabber (Expo Go) | `@lodev09/react-native-true-sheet` 4.x (MIT, dev build): fully native, detents, keyboard, side sheets on iPad, glass backgrounds, a persistent Maps-style sheet on the same route, Expo Router `Sheet` layout (https://github.com/lodev09/react-native-true-sheet) | `@gorhom/bottom-sheet` 5.x (MIT, JS) only when the design needs JS-drawn chrome; last release May 2026 (https://github.com/gorhom/react-native-bottom-sheet). Never an absolute View with a backdrop |
| **Menus and peeks** | expo-router `Link.Menu` / `Link.MenuAction` and `Link.Preview` on rows (https://docs.expo.dev/router/reference/link-preview/); `@expo/ui` `ContextMenu` / `Menu` (Expo Go) | `zeego` 3.x (MIT, dev build) when web needs the same menu (Radix on web); last release Mar 2025 (https://github.com/nandorojo/zeego) | a custom long-press popover |
| **Toasts and HUDs** | inline confirmation on the control itself | `sonner-native` (MIT, JS): Emil's Sonner for RN, stacked, promise toasts, swipe to dismiss (https://github.com/gunnartorfis/sonner-native-toasts). `burnt` (MIT, dev build) for the system "Added" HUD; slow upkeep (https://github.com/nandorojo/burnt) | `Alert.alert` for success or errors |
| **Lists** | `@shopify/flash-list` 2.x (MIT): feeds; no `estimatedItemSize` in v2 (https://github.com/Shopify/flash-list) | `@legendapp/list` 3.x (MIT, JS): chat, start at the end, dynamic heights (https://github.com/LegendApp/legend-list) | `ScrollView` + `.map` for unbounded data |
| **Press feedback** | `pressto` (MIT, JS on GH + Reanimated): `PressableScale` on the UI thread (https://github.com/enzomanuelmangano/pressto); or Reanimated 4 `:active` | `react-native-ease` (MIT, dev build): simple declarative animations on Core Animation / Android Animator (https://github.com/appandflow/react-native-ease) | default `TouchableOpacity` fade everywhere |
| **Rolling numbers** | `number-flow-react-native` (MIT, JS; optional Skia renderer): per-digit roll, `Intl.NumberFormat`, `TimeFlow`, reduced motion (https://github.com/Rednegniw/number-flow-react-native). There is no `@number-flow/react-native` | your own digit wheels in Reanimated | a counter that ticks up from zero on every view |
| **Haptics** | `expo-haptics` (Expo Go), with the vocabulary in [motion.md](motion.md#haptic-vocabulary) | `react-native-pulsar` (MIT, dev build): presets, composer, Figma-bound haptics (https://github.com/software-mansion/pulsar) | impact on every tap |
| **Images** | `expo-image` with `placeholder={{ blurhash }}`, `transition`, `recyclingKey` in lists | `@nandorojo/galeria` (MIT, New Architecture): open with a shared element, pinch and double-tap zoom, pan to close (https://github.com/nandorojo/galeria) | RN `Image` for remote photos |
| **Keyboard** | `react-native-keyboard-controller` 1.25 (MIT, Expo Go): `KeyboardAwareScrollView`, `KeyboardStickyView`, interactive dismiss (https://github.com/kirillzyusko/react-native-keyboard-controller) | | `KeyboardAvoidingView` guesswork |
| **Glass** | `expo-glass-effect` (Expo Go): `GlassView` (`glassEffectStyle`, `isInteractive`, `tintColor`), `GlassContainer`, `isLiquidGlassAvailable()`; iOS 26+, plain View elsewhere (https://docs.expo.dev/versions/latest/sdk/glass-effect/). Only on the control layer | `@callstack/liquid-glass` (MIT, not Expo Go) for bare React Native (https://github.com/callstack/liquid-glass) | `expo-blur` or glass on cards and list rows |
| **Native controls** | `@expo/ui` (Expo Go, production-ready since SDK 56): SwiftUI and Jetpack Compose pickers, menus, sliders, gauges, `NavigationSplitView`, Material 3 components (https://docs.expo.dev/versions/latest/sdk/ui/) | | re-drawn switches and pickers |
| **Motion and gestures** | `react-native-reanimated` 4.x + `react-native-gesture-handler` 3.x (MIT, Expo Go) | `moti` is still on Reanimated 3 and last released Jan 2025: prefer Reanimated 4 CSS transitions (https://github.com/nandorojo/moti) | `Animated` with `useNativeDriver: false` |
| **Vector animation** | `lottie-react-native` 7.x (Apache-2.0, Expo Go) for After Effects files; each file has its own licence | Rive `@rive-app/react-native` (MIT, dev build) for state machines that react to input (https://github.com/rive-app/rive-nitro-react-native) | a Lottie for something a spring can do |

## Skia: v2 or v3
- `@shopify/react-native-skia` **2.14** is in Expo Go and in the lab. Use it for shaders (`RuntimeEffect`), drawn charts, blurs and text on paths.
- **v3** moved to the unscoped `react-native-skia` package (3.14, Dec 2026, repo `wcandillon/react-native-skia`). It renders with Graphite on WebGPU (Metal, Vulkan) and shares a GPU device with React Native WebGPU. It is not in Expo Go's SDK 58 list, so plan a dev build (https://github.com/wcandillon/react-native-skia).

## Component kits: a warning
React Native Reusables (https://github.com/founded-labs/react-native-reusables, MIT), HeroUI Native (Apache-2.0), gluestack-ui and Tamagui ship a web-shaped look: shadcn cards, `rounded-xl` borders, Inter-like type. Untouched, that look is the second most common source of generic AI apps after the Expo template. Use a kit for primitives (accessibility, focus, portals), restyle to the product, and prefer native controls for pickers, menus, switches and sheets. Styling engines (Uniwind for Tailwind 4, NativeWind 4, Unistyles 3) are neutral; the look is your tokens.

## Recipe sources and what you may copy
| Source | What | Licence line |
|---|---|---|
| Enzo Manuel Mangano, Reactiive demos (https://github.com/enzomanuelmangano/demos, https://reactiive.io) | 110 animation demos; the React Native app lives in `.legacy/` | **Proprietary licence** despite the "open source" label. You may adapt a demo into an app you are building. **Never copy it into this skill**, never redistribute or port it for redistribution |
| Enzo's libraries (`pressto`, `react-native-skia-gesture`) | packages | MIT: install them |
| Animate React Native, Catalin Miron (https://www.animatereactnative.com) | 153 animations and 11 shared-element transitions | Free: previews of all and source for 13; Pro $79.99 one-time covers your own and client apps. Study the previews freely; paste only what a licence you hold allows, and never into this skill |
| William Candillon, "Can it be done in React Native?" (https://github.com/wcandillon/can-it-be-done-in-react-native) | classic iOS interactions rebuilt | MIT, but the code uses old Reanimated APIs: take the mechanics, rewrite in Reanimated 4 |
| Beto Moedano (https://github.com/betomoedano/expo-ui-playground) | Expo and `@expo/ui` examples | No licence file: ideas only |
| Software Mansion docs and skills (https://github.com/software-mansion-labs/skills) | Reanimated 4, Gesture Handler 3, Skia patterns | Reanimated is MIT; follow the skill for API use |

The general rules on licences are in [techniques/libraries.md](../techniques/libraries.md).
