# Mobile slop and craft markers

What makes a generated React Native app look generic, how to find it in code, and what premium apps do instead. A grep hit is a lead, not a verdict: open the screen and judge it. `node scripts/review.mjs <files>` prints the React Native hints below for files that import from `react-native` ([tools](../scripts/README.md)).

Sources: draftbit's 42 numbered tells with a grep block (https://github.com/draftbit/mobile-taste-skill, MIT), unslop-anything's React Native tells and detector (https://github.com/erkamyaman/unslop-anything, MIT; `npx unslop-anything detect --platform mobile src/`), Impeccable's iOS and Android references (https://github.com/pbakaus/impeccable), and vmobify's list of rules agents get wrong (https://vmobify.com/blog/mobile-ui-ux-rules-ai-agents-get-wrong).

## The two hard bans apply on mobile too
No [status dots](../checks.md#no-status-dots-owner-rule-1112-dec-2026) before labels (a green "● Live", a pulsing ring, an emoji circle) and no [side stripes](../checks.md#no-side-accent-bars-owner-rule-11-dec-2026) (`borderLeftWidth: 3` + a colour on a card, quote or row). In React Native they also hide as a tiny absolute `View` with `borderRadius` and a fill, or as an `Animated.View` that loops opacity. Show state in words, weight and the element itself.

## Tells
| Kind | Tell | Find it |
|---|---|---|
| Visual | Indigo-violet accent with a gradient header or button | `grep -rniE "#(6366F1\|7C3AED\|8B5CF6)"`; more than one `LinearGradient` in the app |
| Visual | Icon chip row: a 36 to 44 px tinted rounded square before every row | `grep -rnE "(width\|height): ?(36\|40\|44)"` near `borderRadius` and `backgroundColor` |
| Visual | Card stack: grey screen, white rounded shadowed cards for everything | more than 3 card wrappers on a non-feed screen; `shadowColor` without `elevation` |
| Visual | Emoji as icons in tabs, buttons and empty states | emoji inside `<Text>` next to a label |
| Visual | Glass or blur on cards and rows "for premium feel" | `BlurView` / `GlassView` inside `renderItem` or a card; glass on glass |
| Visual | Radius 20 to 24 on everything, inputs included | one radius value repeated on unrelated roles |
| Visual | Poppins or Nunito as the "safe custom" font; every screen opens with 32/700 + grey subtitle | `fontFamily: 'Poppins`; identical title style on every screen |
| Structural | Expo starter leftovers | `grep -rnE "ParallaxScrollView\|HelloWave\|ThemedText\|ThemedView"` |
| Structural | Web navigation in a phone: hamburger, drawer as primary nav, fake tab bar | `openDrawer`, `Hamburger`; a tab bar built from `View`s |
| Structural | Hijacked back | `gestureEnabled: false`; `headerShown: false` with a custom chevron; `BackHandler` |
| Structural | Magic insets instead of safe areas | `paddingTop: 4x-6x`, `paddingBottom: 34`, `StatusBar.currentHeight`; `SafeAreaView` imported from `react-native` |
| Structural | Unbounded `ScrollView` + `.map` | `grep -rl "<ScrollView" \| xargs grep -l "\.map("` |
| Structural | Hand-rolled modal or sheet | absolute `View` + backdrop + `useState(visible)` |
| Structural | Text that cannot grow | `allowFontScaling={false}`; fixed `height` on text containers (body text runs 17 to 53 pt across Dynamic Type sizes, per vmobify) |
| Structural | Targets under 44 pt (iOS) / 48 dp (Android) | bare 24 px icon `Pressable` with no `hitSlop` |
| Copy | "Welcome back, Alex! 👋", "Let's get started!", "Oops! Something went wrong", em dashes, Jane Doe, 99.99 % | `grep -rnE "Welcome back\|Oops\|Let's get started\|—"` |
| Copy | Three-slide onboarding of illustration + headline + dots + Skip | three near-identical onboarding screens |
| Copy | `Alert.alert` for success, errors and info | `grep -rn "Alert.alert"` outside destructive confirmations |
| Motion | Default `TouchableOpacity` fade everywhere, or no press state at all | `grep -rn "TouchableOpacity"` |
| Motion | JavaScript-thread animation | `useNativeDriver: false`; `onScroll` + `setState`; `runOnJS` in Reanimated 4 code (removed) |
| Motion | Entrance on every element, replaying in recycled cells | `entering={FadeInDown...}` inside `renderItem` |
| Motion | Haptic spam | `Haptics.impactAsync` in navigation `onPress` handlers or on every row |
| Motion | Spinner-only loading over the whole screen | `ActivityIndicator` as the only loading state of a content screen |
| Behaviour | Permission asked at launch | `request*PermissionsAsync` in the root `_layout` or a mount `useEffect` |
| Behaviour | Dead setting: a toggle that saves nowhere | each settings key must be read somewhere else |
| Behaviour | Destructive residue: "delete account" leaves notifications, keychain items, caches | the delete handler clears every subsystem the app set up |
| Behaviour | Only loading and success: no empty, error with retry, offline, refresh | per data screen, look for each branch |
| Behaviour | In-app light/dark toggle instead of following the system | a theme switch in Settings |

## Craft markers
| Marker | What it looks like in code or on screen |
|---|---|
| Springs, critically damped by default | `withSpring(v, { dampingRatio: 1, duration: 350 })`; bounce only after a fling. [motion.md](motion.md) |
| Interruptible gestures with velocity | GH 3 `usePanGesture`; `onDeactivate` passes `velocityY` into the spring; target from the projected position |
| Press feedback on every touchable | `PressableScale` or Reanimated 4 `:active`; scale about 0.97; ripple on Android |
| A haptic vocabulary | `selectionAsync` for pickers and toggles, light impact for commits, notification for async outcomes, nothing on navigation |
| Native chrome | `NativeTabs`, `headerLargeTitle`, `headerSearchBarOptions`, `Stack.Toolbar`, `contentInsetAdjustmentBehavior="automatic"` |
| Native sheets | `presentation: 'formSheet'`, `sheetAllowedDetents`, `sheetGrabberVisible` |
| Peek and menus | `Link.Preview`, `Link.Menu` with SF Symbol icons and a `destructive` action |
| Continuity | `Link.AppleZoom` / `Link.AppleZoomTarget`; layout transitions instead of remounts; Galeria for photos |
| Numbers that hold still | `fontVariant: ['tabular-nums']`; `number-flow-react-native` for changing values |
| System colour and type | `PlatformColor('label')`, `PlatformColor('secondaryLabel')`; SF Pro for UI; New York via `fontFamily: "ui-serif"`; a brand face for display only |
| Materials only on controls | `GlassView` on floating buttons and toolbars with an `isLiquidGlassAvailable()` fallback |
| Skeletons in the final layout | placeholders at the real row height and radius; `expo-image` blurhash + `transition`; spinners only inside buttons |
| The keyboard handled | `KeyboardAwareScrollView`; `textContentType`, `autoComplete`, `keyboardType`, `returnKeyType` on every field |
| Permission priming | an in-app explanation at the moment of intent, then the system prompt |
| One signature moment per screen | everything else quiet and native; delight scaled to how rarely the moment happens |
| Evidence from a device | simulator for layout, a phone for haptics, gestures and 120 fps; both themes and the largest text size |

Library choices for each marker: [libraries.md](libraries.md). Apps that show them: [apps.md](apps.md).
