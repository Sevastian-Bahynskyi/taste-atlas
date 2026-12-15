# Feedback: toasts, haptics, banners, live activities

**Job:** confirm that something happened, close to where it happened, for as long as it matters, and offer the way back when it can be undone.

**Owner's verdicts first:** [library block](../library/INDEX.md#feedback-toasts) (★ loved, ✓ good, ✗ rejected). App demos: [native block](../native/INDEX.md#feedback-toasts).

## Ways to do it
| Way | What happens | Seen in |
|---|---|---|
| Confirmation on the control ★ | The button itself says "Copied" or draws a tick, then returns | Arshan state reel 0:11 and 0:03 (https://www.instagram.com/reel/Dgp_nxgSOdu/) |
| Shake on wrong input ★ | A short horizontal shake plus an error haptic | Arshan 0:07 |
| Toast from the Dynamic Island | A black pill grows out of the island with the message and Undo, then sinks back | lab demo `n-island-toast`; iOS Live Activities |
| Live Activity | A task in progress lives on the lock screen and the island until it ends | Flighty, flight in progress (https://apps.apple.com/us/app/flighty-live-flight-tracker/id1358823008); Moonlitt, moonrise |
| Undo bar | After a reversible delete or send, a bar offers Undo for a few seconds; the action commits when it goes | Mail's Undo Send on iOS (check live); lab demo `n-swipe-actions` |
| Stacked toasts | Several confirmations stack and expand on touch; a promise toast turns loading into done or failed | Sonner by Emil Kowalski (https://sonner.emilkowal.ski/) |
| System HUD | A centred "Added" badge with a symbol, gone in a second | iOS system HUD (wrapped by `burnt`) |
| Notification per event | Every payment in or out arrives at once | Monzo (https://apps.apple.com/us/app/monzo-bank-mobile-banking/id1052238659) |
| Widget as feedback | Friends' photos or listening land on the home screen | Locket (https://apps.apple.com/us/app/locket-widget/id1600525061) |
| Human-checked alert | An alert says who verified it and shows it on a map | Watch Duty, ADA 2025 (https://apps.apple.com/us/app/watch-duty-wildfire-floods/id1574452924) |

★ = the owner picked it (on the [buttons page](buttons-controls.md)).

**2 + 1 here:** feedback uses the system's success, warning and error meanings; the third colour stays on the main action, not on every toast.

## Choosing
- On the control when the result belongs to it (copy, save, like). A toast only when the result happened elsewhere or off-screen.
- Undo for reversible actions instead of a confirmation dialog. Wait for the server before announcing payments or destructive actions.
- A Live Activity for anything with a clock and an end: a delivery, a flight, a timer, a match.
- Haptics confirm what the eye sees; the [haptic vocabulary](../mobile/motion.md#haptic-vocabulary) says which one.

## Build (Expo / React Native)
- **Toasts:** `sonner-native` for stacked and promise toasts; `burnt` for the system HUD (dev build). See [libraries](../mobile/libraries.md).
- **Island-style toast:** Reanimated spring from the island's frame; flick up to dismiss with `usePanGesture`; port `n-island-toast` from the [native library](../native/README.md).
- **Live Activities and widgets:** need native extensions (ActivityKit, WidgetKit), a dev build and an Expo config plugin; check what the project already uses.
- **Haptics:** `expo-haptics` `notificationAsync` for async outcomes, `selectionAsync` for ticks.
- **Accessibility:** announce with `AccessibilityInfo.announceForAccessibility`; keep toasts long enough to read and pause them while touched.
- **Web version:** Sonner; `aria-live="polite"`; never cover the main action.

## Pitfalls
`Alert.alert` for success; a toast for every tap; a toast that hides the button that caused it; a coloured dot or side stripe as the "status" (see [checks](../checks.md#no-status-dots-owner-rule-1112-dec-2026)); haptic on every toast; "Oops! Something went wrong" with no next step.

<!-- refs:start (generated from data/refs.json) -->
## References

- [Flighty: flight state you read at a glance](../references/qualities/q-control-state.md#flighty-flight-state-you-read-at-a-glance): https://flighty.com/
- [Dynamic Island and Live Activities](../references/qualities/q-control-state.md#dynamic-island-and-live-activities): https://developer.apple.com/design/human-interface-guidelines/live-activities
- (candidate) [(Not Boring) Camera: a camera you can feel](../references/qualities/q-felt.md#not-boring-camera-a-camera-you-can-feel): https://apps.apple.com/us/app/not-boring-camera/id6737783441
- (candidate) [Monzo: a notification for every payment](../references/qualities/q-control-state.md#monzo-a-notification-for-every-payment): https://apps.apple.com/us/app/monzo-bank-mobile-banking/id1052238659
- (candidate) [Watch Duty: alerts checked by people](../references/qualities/q-control-state.md#watch-duty-alerts-checked-by-people): https://apps.apple.com/us/app/watch-duty-wildfire-floods/id1574452924
- (candidate) [Locket: friends' photos on your home screen](../references/qualities/q-one-signature.md#locket-friends-photos-on-your-home-screen): https://apps.apple.com/us/app/locket-widget/id1600525061
<!-- refs:end -->
