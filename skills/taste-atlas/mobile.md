# Mobile apps (Expo / React Native)

The atlas gives the ideas; the Expo skills give the how. The project's own design skill (CoupleGoAI: `mobile-ui-ux`) wins over both.

## Order of preference
1. **The system's own component**, which comes with behaviour, accessibility and the iOS 26 Liquid Glass look built in. Examples: expo-router `NativeTabs`, native stack with large titles, form sheets, the header search bar, Link previews and context menus.
2. **`@expo/ui`** (SwiftUI and Jetpack Compose controls from React Native).
3. **Reanimated + Gesture Handler + `expo-haptics`**: custom motion with springs, interruptible gestures and a haptic on each meaningful state.
4. **Skia** for shaders and drawn backgrounds. Port a web `.frag` to a Skia `RuntimeEffect`: `half4 main(float2 xy)` replaces `gl_FragCoord`, y is flipped, and time comes from `useClock`.

## Which skill for what
| Need | Skill |
|---|---|
| Not sure where to start | `expo-overview` |
| Tabs, stacks, sheets, headers, search, links | `expo-router` |
| Motion, gestures, press feedback, haptics | `expo-animation` |
| Native controls (pickers, menus, switches) | `expo-ui` |
| Materials, semantic colours, HIG styling | `expo-native-ui` |
| Tokens, consistency, the "looks AI-made, not native" check | `expo-design-system` |

**Not for app screens:** Emil's skill, Impeccable `live`, `scripts/verify.mjs` (all web only). Impeccable's `audit` and `adapt` have native references (`audit.native`, `ios`, `android`) and can be used on app screens.

## Showing options in the app
Put the 2–3 options behind a dev-menu switch (CoupleGoAI did this for Lists in #1217), show them on the iOS simulator, and send a short screen recording of each. The owner picks; then remove the losers.

## Before shipping a flow
Walk the back-gesture list in [`checks.md`](checks.md#back-gesture-bugs-mobile-arshan-adili), at the largest text size, in both themes, on one Android device too.
