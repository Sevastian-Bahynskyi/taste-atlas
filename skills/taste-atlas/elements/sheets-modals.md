# Sheets, drawers and modals

**Job:** show a focused task on top of the context, and let people leave the way they expect (swipe down, tap outside, Esc).

**Owner's verdicts first:** [library block](../library/INDEX.md#sheets-modals) (★ loved, ✓ good, ✗ rejected; run any id with `../library/view.html?id=<id>`).

## Ways to do it
| Way | What happens | Build |
|---|---|---|
| Bottom sheet with detents | Drag between heights; release speed decides | Web: Vaul (MIT). Native: expo-router `presentation: 'formSheet'` + `sheetAllowedDetents` + `sheetGrabberVisible` |
| Tray, one height per step | Each step of a short flow resizes the tray; the first closes, later ones go back (Family, https://benji.org/family-values) | Reanimated layout transition; app demo `n-morph-tray` |
| Sheet that stays over a map | A persistent sheet on the same route, detents over live content (Apple Maps style) | `@lodev09/react-native-true-sheet` (dev build) |
| Sheet push | The page behind scales back slightly | iOS default; web: scale the page wrapper |
| Side drawer that pushes | The page slides over (Kopp nav 0:24) | transform the page wrapper |
| Grows from its trigger | The modal opens out of the button | View Transitions / Motion `layoutId` |
| Glass window | A floating translucent panel over content | native material on iOS; `backdrop-filter` on web (check contrast) |
| Context menu | Long-press shows actions with a preview | `Link.Preview` + `Link.Menu` (https://docs.expo.dev/router/reference/link-preview/), `@expo/ui` `ContextMenu` |

App demos: [native block](../native/INDEX.md#sheets-modals). Library choice (formSheet, TrueSheet, gorhom): [mobile/libraries.md](../mobile/libraries.md).

**2 + 1 here:** the third colour on the sheet's confirm action.

## Pitfalls
Scroll that leaks behind the sheet; focus not returned on close; a modal for something that should be inline; a hand-rolled absolute `View` with a backdrop instead of a native sheet; glass on glass.

## Where it is live on iOS

| Way | What you see | Web | App |
|---|---|---|---|
| Choose a price | [Loóna](https://refero.design/apps/11) puts a price slider over home with a visible Decline. | Use a stepped range with a total. | Snap to store products and emphasise the billed total. |
| Explain a score | [Airbuds](https://refero.design/apps/150) leaves the compatibility number visible above a half sheet. | Limit dialog height to preserve context. | Choose a detent below the score. |
| Preview before share | [Any Distance](https://refero.design/apps/19) shows three poster formats before destinations. | Use scroll snap for previews. | Share the selected format from a paged list. |
| Capacity first | [Locket Widget](https://refero.design/apps/80) shows the friend count and limit above search. | Update the count on acceptance. | Keep the count visible as the keyboard opens. |
| Try this timeline | [Daylish](https://refero.design/apps/230) puts a timeline preview above three plans. | Bind a radio group to the purchase label. | Keep the plan and action in one scrollable sheet. |

**What ordinary looks like** [Revolut](https://refero.design/apps/74) pairs a safety paragraph with a card illustration and Got it. Keep a single dismissal for a single notice.

<!-- refs:start (generated from data/refs.json) -->
## References

- [Apple Liquid Glass (iOS 26 onward)](../references/qualities/q-glass.md#apple-liquid-glass-ios-26-onward): https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/
- [Family (iOS wallet): fly, don't teleport](../references/qualities/q-control-state.md#family-ios-wallet-fly-dont-teleport): https://benji.org/family-values
- [Vaul: a drawer that behaves like iOS](../references/qualities/q-continuity.md#vaul-a-drawer-that-behaves-like-ios): https://vaul.emilkowal.ski/
- [visionOS: glass windows in your room](../references/qualities/q-glass.md#visionos-glass-windows-in-your-room): https://www.apple.com/apple-vision-pro/
- (candidate) [Craft · open a page from inside its parent](../references/qualities/q-continuity.md#craft--open-a-page-from-inside-its-parent): https://apps.apple.com/us/app/craft-notes-docs-tasks/id1487937127
<!-- refs:end -->
