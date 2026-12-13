# Mobile apps (Expo / React Native)

Use the app’s current stack and component library. The Expo skills below are optional. For other stacks, use their platform equivalents.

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

## When asked for working variants
Keep variants local behind a development switch. Compare them on the same content on the target device. Keep only the selected variant.

## Before shipping a flow
Check safe areas, accessible names, touch targets, keyboard avoidance, focus return and interrupted gestures. Inspect the rendered screen for decorative status dots and side bars including absolute views and coloured borders. Walk the back-gesture list in [`checks.md`](checks.md#back-gesture-bugs-mobile-arshan-adili), at the largest text size, in both themes, on one Android device too.
