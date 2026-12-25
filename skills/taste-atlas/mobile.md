# Mobile apps (Expo / React Native)

Use the app's current stack and component library. For other stacks use their platform equivalents. Checked against Expo SDK 58 (React Native 0.88, iOS 27): https://expo.dev/changelog/sdk-58.

Start with [the primary object and home](mobile/structure.md). Choose a [style and its layer](styles.md) before drawing the controls.

## Native first, in this order
1. **The system's own component.** Behaviour, accessibility and the iOS 26+ Liquid Glass look come free.
   - expo-router `NativeTabs` and `Stack.Toolbar` (stable in SDK 58); native stack with `headerLargeTitle` and `headerSearchBarOptions`.
   - `presentation: 'formSheet'` with `sheetAllowedDetents` and the grabber.
   - `Link.Preview` and `Link.Menu` on rows; `Link.AppleZoom` for a zoom from thumbnail to screen (iOS 18+, alpha, degrades to a push).
2. **`@expo/ui`**: SwiftUI and Jetpack Compose controls (pickers, menus, sliders, gauges, `NavigationSplitView`), in Expo Go.
3. **A library** when the system has nothing: [libraries.md](mobile/libraries.md).
4. **Reanimated 4 + Gesture Handler 3 + `expo-haptics`**: your own motion, held to [the motion contract](mobile/motion.md).
5. **Skia** for shaders and drawn surfaces. Port a web `.frag` to a `RuntimeEffect`: `half4 main(float2 xy)` replaces `gl_FragCoord`, y is flipped, time comes from `useClock`.

Glass (`expo-glass-effect`) goes on the control layer only: floating buttons, toolbars, tab accessories. Never on cards or rows, never glass on glass.

## The distinctive layer
Native chrome is the floor, not the design. On top of it:
- **One signature moment per screen.** One interaction, header or component the product is remembered for; everything else quiet and native. Rarer moments may be louder ([motion](mobile/motion.md)).
- **2 + 1 colour** ([checks](checks.md#colour-2--1-diego-aranda)): the system tint or brand pair does 90 %; the third colour only on what you want pressed.
- **A real type hierarchy.** SF Pro for UI, New York for reading moments (`fontFamily: "ui-serif"`), a brand face for display only. System text styles so Dynamic Type works.
- **Content first.** Open on something useful; real names, real numbers, real photos.

## Pages
| Need | Page |
|---|---|
| Starting an app: theme, primitives, states | [native/kit/README.md](native/kit/README.md) |
| What kind of app it is, its screens in order | [mobile/app-types.md](mobile/app-types.md) |
| A website on a phone | [mobile/mobile-web.md](mobile/mobile-web.md) |
| A task over several screens: steps, states, back | [mobile/flows.md](mobile/flows.md) |
| First screen, places and AI actions | [mobile/structure.md](mobile/structure.md) |
| Keyboard, type, persistence and recovery | [mobile/details.md](mobile/details.md) |
| Springs, gestures, continuity, haptic vocabulary | [mobile/motion.md](mobile/motion.md) |
| Real apps to study, by element | [mobile/apps.md](mobile/apps.md) |
| Which library for sheets, menus, toasts, lists, numbers | [mobile/libraries.md](mobile/libraries.md) |
| Tells, greps and craft markers | [mobile/slop.md](mobile/slop.md) |
| Looking at real app screens (free MCP, App Store API) | [mobile/references.md](mobile/references.md) |
| React Native flows and demos to run and port | [native/README.md](native/README.md) |

## Which skill for what
| Need | Skill |
|---|---|
| Not sure where to start | `expo-overview` |
| Tabs, stacks, sheets, headers, search, links | `expo-router` |
| Motion, gestures, press feedback, haptics | `expo-animation` |
| Native controls (pickers, menus, switches) | `expo-ui` |
| Materials, semantic colours, HIG styling | `expo-native-ui` |
| Tokens, consistency, the "looks AI-made, not native" check | `expo-design-system` |

**Not for app screens:** Emil's skill, Impeccable `live`, `scripts/verify.mjs` (all web only). Impeccable's `audit` and `adapt` have native references (`audit.native`, `ios`, `android`).

**Variants:** keep them behind a development switch, compare on the same content on the target device, keep only the chosen one.

## Before shipping a flow
- Run the [flow checklist](mobile/flows.md#before-you-call-it-done) and the [34 detail checks](mobile/details.md). Check safe areas, accessible names, 44 pt targets, keyboard avoidance, focus return, interrupted gestures.
- No decorative status dots or side bars, including absolute views and coloured borders ([slop](mobile/slop.md)).
- The [back-gesture list](checks.md#back-gesture-bugs-mobile-arshan-adili), at the largest text size, in both themes, on one Android device too.
- Simulator: `node scripts/verify-native.mjs shoot` captures light, dark and the largest text and lists targets under 44 pt ([tools](scripts/README.md#app-verification-ios-simulator)). By hand: `xcrun simctl ui <device> appearance dark`, `content_size accessibility-extra-extra-extra-large` (reset with `large`), `xcrun simctl io <device> screenshot shot.png`.
- At the largest text size rows stack, fixed screens scroll so the main button stays reachable, and only display numbers, fixed-size objects and chrome cap `maxFontSizeMultiplier`.
- To drive the app (tap, scroll, capture) use Callstack's `agent-device` skill: https://github.com/callstackincubator/agent-skills. Haptics, gestures and frame rate need a real phone; say which you used.
