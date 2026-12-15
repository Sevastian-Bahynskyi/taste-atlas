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
| Compact confirmation | A document and a check above a short copy confirmation | [Apple Invites](https://refero.design/apps/163) |
| Notification per event | Every payment in or out arrives at once | Monzo (https://apps.apple.com/us/app/monzo-bank-mobile-banking/id1052238659) |
| Widget as feedback | Friends' photos or listening land on the home screen | Locket (https://apps.apple.com/us/app/locket-widget/id1600525061) |
| Human-checked alert | An alert says who verified it and shows it on a map | Watch Duty, ADA 2025 (https://apps.apple.com/us/app/watch-duty-wildfire-floods/id1574452924) |

★ = the owner picked it (on the [buttons page](buttons-controls.md)).

**2 + 1 here:** feedback uses the system's success, warning and error meanings; the third colour stays on the main action, not on every toast.

## Choosing
- On the control when the result belongs to it (copy, save, like). A toast only when the result happened elsewhere or off-screen.
- Undo for reversible actions instead of a confirmation dialog. Wait for the server before announcing payments or destructive actions.
- Use a [Live Activity](live-activities-widgets.md) for a task with a clock and an end. Use a [notification](notifications.md) when a change needs attention.
- [Haptics and sound](haptics-sound.md) confirm what the eye sees.

## Build (Expo / React Native)
- **Toasts:** `sonner-native` for stacked and promise toasts. Check [library status](../mobile/libraries.md) before adding a wrapper.
- **Island-style toast:** Reanimated spring from the island's frame; flick up to dismiss with `usePanGesture`; port `n-island-toast` from the [native library](../native/README.md).
- **Live Activities and widgets:** need native extensions (ActivityKit, WidgetKit), a dev build and an Expo config plugin; check what the project already uses.
- **Haptics:** `expo-haptics` `notificationAsync` for async outcomes, `selectionAsync` for ticks.
- **Accessibility:** announce with `AccessibilityInfo.announceForAccessibility`; keep toasts long enough to read and pause them while touched.
- **Web version:** Sonner; `aria-live="polite"`; never cover the main action.

## Pitfalls
`Alert.alert` for success; a toast for every tap; a toast that hides the button that caused it; a coloured dot or side stripe as the "status" (see [checks](../checks.md#no-status-dots-owner-rule-1112-dec-2026)); haptic on every toast; "Oops! Something went wrong" with no next step.

## Where it is live on iOS

| Way | What you see | Web | App |
|---|---|---|---|
| Explain a block | [Atoms.](https://refero.design/apps/99) explains why a completed habit cannot be snoozed over the open sheet. | Keep an inline description with the choices. | Keep the selection and explain the blocked action in place. |
| Copy receipt | [Apple Invites](https://refero.design/apps/163) places a document check above the guest list. | Use a brief live region. | Announce success after the clipboard write. |
| Finished maintenance | [Tide Guide](https://refero.design/apps/94) puts a compact cache confirmation below the status bar. | Use one status line. | Place the notice within the top inset. |
| Saved profile | [Phantom](https://refero.design/apps/160) positions a dismissible confirmation under profile settings. | Place the status after the form. | Keep it above the keyboard and preserve focus. |
| Answer tray | [Duolingo](https://refero.design/apps/5) pairs a correct result with Continue while the question remains visible. | Keep feedback beside the next action. | Reserve a bottom tray for the result. |

**What ordinary looks like** [Endel](https://refero.design/apps/12) puts a closable success banner across the top of a help page. Move a brief confirmation nearer the changed object.

## Milestones

| Way | What you see | Web | App |
|---|---|---|---|
| Keepsake | [Any Distance](https://refero.design/apps/19) shows a collectible on the completed walk summary. | Add the item to the result page. | Save the unlock against the activity ID. |
| One smile | [Headspace](https://refero.design/apps/4) marks membership with an orange smiling half-disc and a sentence. | Crop an illustration at the edge. | Keep Continue reachable above the inset. |
| Trophy row | [Duolingo](https://refero.design/apps/5) summarises four badges with a link to the rest. | Use a short list and disclosure. | Show a bounded preview and push the full list. |
| Next milestone | [CARROT Weather](https://refero.design/apps/56) pairs every badge with its criterion and progress. | Use labelled progress elements. | Expose the current fraction as an accessibility value. |
| Thanks with context | [Arc Search](https://refero.design/apps/121) says what the feedback will improve over the blurred page. | Keep the acknowledgement on the same route. | Dismiss back to the exact reading position. |

**What ordinary looks like** [Opal](https://refero.design/apps/76) uses a standard OK alert after a password reset email. A routine confirmation needs no celebration.

<!-- refs:start (generated from data/refs.json) -->
## References

- [Flighty: flight state you read at a glance](../references/qualities/q-control-state.md#flighty-flight-state-you-read-at-a-glance): https://flighty.com/
- [Dynamic Island and Live Activities](../references/qualities/q-control-state.md#dynamic-island-and-live-activities): https://developer.apple.com/design/human-interface-guidelines/live-activities
- (candidate) [(Not Boring) Camera: a camera you can feel](../references/qualities/q-felt.md#not-boring-camera-a-camera-you-can-feel): https://apps.apple.com/us/app/not-boring-camera/id6737783441
- (candidate) [Monzo: a notification for every payment](../references/qualities/q-control-state.md#monzo-a-notification-for-every-payment): https://apps.apple.com/us/app/monzo-bank-mobile-banking/id1052238659
- (candidate) [Watch Duty: alerts checked by people](../references/qualities/q-control-state.md#watch-duty-alerts-checked-by-people): https://apps.apple.com/us/app/watch-duty-wildfire-floods/id1574452924
- (candidate) [Locket: friends' photos on your home screen](../references/qualities/q-one-signature.md#locket-friends-photos-on-your-home-screen): https://apps.apple.com/us/app/locket-widget/id1600525061
- (candidate) [Duolingo · a mouth that follows the words](../references/qualities/q-voice.md#duolingo--a-mouth-that-follows-the-words): https://apps.apple.com/us/app/duolingo-learn-languages/id570060128
- (candidate) [Waterllama · a drink fills the character](../references/qualities/q-colourway.md#waterllama--a-drink-fills-the-character): https://apps.apple.com/us/app/water-tracker-waterllama/id1454778585
<!-- refs:end -->
