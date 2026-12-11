# Sheets, drawers and modals

**Job:** show a focused task on top of the context, and let people leave the way they expect (swipe down, tap outside, Esc).

**Owner's verdicts first:** [library block](../library/INDEX.md#sheets-modals) (★ loved, ✓ good, ✗ rejected; run any id with `../library/view.html?id=<id>`).

## Ways to do it
| Way | What happens | Build |
|---|---|---|
| Bottom sheet with detents | Drag between heights; release speed decides | Web: Vaul (MIT). Native: expo-router form sheet / `@gorhom/bottom-sheet` |
| Sheet push | The page behind scales back slightly | iOS default; web: scale the page wrapper |
| Side drawer that pushes | The page slides over (Kopp nav 0:24) | transform the page wrapper |
| Grows from its trigger | The modal opens out of the button | View Transitions / Motion `layoutId` |
| Glass window | A floating translucent panel over content | native material on iOS; `backdrop-filter` on web (check contrast) |
| Context menu | Long-press shows actions with a preview | native menu (`@expo/ui`, expo-router Link preview) |

**2 + 1 here:** the third colour on the sheet's confirm action.

## Pitfalls
Scroll that leaks behind the sheet; focus not returned on close; a modal for something that should be inline.

<!-- refs:start (generated from data/refs.json) -->
## References

- [Apple Liquid Glass (iOS 26 onward)](../references/qualities/q-glass.md#apple-liquid-glass-ios-26-onward): https://www.apple.com/newsroom/2025/06/apple-introduces-a-delightful-and-elegant-new-software-design/
- [Vaul: a drawer that behaves like iOS](../references/qualities/q-continuity.md#vaul-a-drawer-that-behaves-like-ios): https://vaul.emilkowal.ski/
- [visionOS: glass windows in your room](../references/qualities/q-glass.md#visionos-glass-windows-in-your-room): https://www.apple.com/apple-vision-pro/
<!-- refs:end -->
