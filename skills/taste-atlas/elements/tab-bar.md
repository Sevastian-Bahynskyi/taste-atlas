# Tab bar and app navigation (mobile)

**Job:** move between the app's 3–5 main places with one thumb, and always show where you are.

**Owner's verdicts first:** [library block](../library/INDEX.md#tab-bar) (★ loved, ✓ good, ✗ rejected; run any id with `../library/view.html?id=<id>`).

## Ways to do it
| Way | What happens | Seen in |
|---|---|---|
| Native tabs (the default) | iOS 26 floating Liquid Glass tab bar / Material bottom navigation; free behaviours (minimise on scroll, search tab) | Apple, expo-router `NativeTabs` |
| Shrinks on scroll ★ | Bar collapses to icons or a pill while reading, comes back on scroll up | Arshan tab reel 0:04 |
| Floating pill ★ | A detached rounded bar above the content | Arshan 0:05 |
| Grows into a menu ★ | The bar expands upward into a sheet of more destinations | Arshan 0:07 |
| Swipe between tabs ★ | Pager: tabs follow the finger, indicator slides | Arshan 0:08 |
| Animated tab icons | Icon plays a short state change when selected | Arshan 0:10 |
| Search at the bottom ★ | Search field sits by the thumb, rises with the keyboard | Arshan 0:11 |
| Side drawer pushes screen | Drawer slides the whole screen over | Arshan 0:12 |
| Hold a tab for shortcuts ★ | Long-press opens quick actions (like a context menu) | Arshan 0:14 |
| Big title collapses ★ | Large title shrinks into the nav bar on scroll | Arshan 0:16 (native on iOS) |
| Swipe back anywhere ★ | Full-screen back gesture, not only the edge | Arshan 0:17 |
| Slides the way you tapped | The new tab enters from the side of the tab you tapped | Family (https://benji.org/family-values) |
| Glass bar over a rich picture | The system glass bar floats over full-bleed content | Moonlitt, ADA 2026 Interaction (https://apps.apple.com/us/app/moonlitt-moon-phase-tracker/id6444718902) |

★ = the owner picked it. Reel: https://www.instagram.com/reel/Dgtu1cRyLXi/

**Android:** Material 3 navigation bar (3–5 destinations, a pill indicator behind the active icon, labels always or on the active item only): https://m3.material.io/components/navigation-bar/overview. A navigation rail on tablets and foldables. NativeTabs renders the Material bar on Android; the iOS-only ways above (Liquid Glass pill, minimise on scroll) fall back to it. Check the predictive back gesture on Android 14+.

**2 + 1 here:** keep the system tint on the selected tab; the third colour belongs to the screen's main action, not the bar.

## Build (Expo / React Native)
- **Native first:** `expo-router` NativeTabs (stable in SDK 58; `role="search"` gives the iOS 26 separate search tab: https://docs.expo.dev/router/advanced/native-tabs/), native stack large titles, `headerSearchBarOptions` (route to the **expo-router** and **expo-native-ui** skills). On Android, `NativeTabs.Trigger.Icon` with `md` needs `expo-symbols`. Headers and search: [headers-search.md](headers-search.md).
- **Custom only for a brand moment:** Reanimated + Gesture Handler (pager: `react-native-pager-view` or `react-native-tab-view`), `expo-haptics` on selection, `useAnimatedScrollHandler` for shrink-on-scroll (route to **expo-animation**).
- **Web version:** bottom bar with `position: fixed` + `env(safe-area-inset-bottom)`; scroll direction via one passive listener.

## Pitfalls
Custom bar that loses the native minimise and accessibility; swipe-back that fights horizontal carousels; the back-gesture bugs in [`../checks.md`](../checks.md#back-gesture-bugs-mobile-arshan-adili).

**App demo:** `n-tab-shrink`, a floating bar that folds to the current tab while you read ([native block](../native/INDEX.md#tab-bar)). Use NativeTabs unless the bar is the brand moment.

## Where it is live on iOS

| Way | What you see | Web | App |
|---|---|---|---|
| Inset selection | [Orbit](https://refero.design/apps/255) has a light pill inside a floating three-tab capsule. | Set aria-current on the link. | Start with NativeTabs and keep the list inset. |
| Forecast type | [RAD Weather](https://refero.design/apps/306) uses the same amber and mono labels for the current tab and forecast. | Inherit the table font in nav. | Match tab label type to data where supported. |
| Action fan | [Stardust](https://refero.design/apps/192) places three actions around the central trigger above a dimmed chart. | Anchor a popover to a button. | Open a menu without changing routes. |
| Split bar | [Loóna](https://refero.design/apps/11) groups four places around a raised plus. | Give creation its own button. | Keep creation separate from selected tab state. |
| Drawn tabs | [Lungy](https://refero.design/apps/52) uses a mountain and branch among its icons with a bar above the selection. | Pair labelled SVGs with a top rule. | Use matching icon bounds and expose selection. |

**What ordinary looks like** [Airbnb](https://refero.design/apps/2) uses five labelled outlines with the current destination in red. A good stopping point for five equal places.

<!-- refs:start (generated from data/refs.json) -->
## References

- [Apple Liquid Glass (iOS 26 onward)](../references/qualities/q-glass.md#apple-liquid-glass-ios-26-onward): https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/
- [Family (iOS wallet): fly, don't teleport](../references/qualities/q-control-state.md#family-ios-wallet-fly-dont-teleport): https://benji.org/family-values
- (candidate) [Moonlitt: Liquid Glass over a real moon](../references/qualities/q-glass.md#moonlitt-liquid-glass-over-a-real-moon): https://apps.apple.com/us/app/moonlitt-moon-phase-tracker/id6444718902
- (candidate) [Shop · a save that lands in the tab](../references/qualities/q-continuity.md#shop--a-save-that-lands-in-the-tab): https://apps.apple.com/us/app/shop-track-pay-discover/id1223471316
- (candidate) [Headspace · a short list for this hour](../references/qualities/q-art-direction.md#headspace--a-short-list-for-this-hour): https://apps.apple.com/us/app/headspace-sleep-meditation/id493145008
- (candidate) [Rooms · a tiny world inside native tabs](../references/qualities/q-real-scene.md#rooms--a-tiny-world-inside-native-tabs): https://apps.apple.com/us/app/rooms/id6443548715
<!-- refs:end -->
