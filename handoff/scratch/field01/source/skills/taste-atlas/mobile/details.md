# Mobile finish checks

Use the rows that apply to the flow. Run [review.mjs](../scripts/README.md) first for source hints. Check the behaviour on screen.

## Data and recovery

| Detail | Build | Check |
|---|---|---|
| 1. Optimistic changes | In [useMutation](https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates), snapshot and update in `onMutate`, roll back in `onError`, invalidate in `onSettled`. | Like an item. Fail the request. The heart fills immediately, then clears with an explanation. |
| 2. Cached first frame | [Persist](https://tanstack.com/query/latest/docs/framework/react/plugins/persistQueryClient) safe, account-scoped data and set `staleTime` per query. | Relaunch offline. Old content appears and stays put through a refresh. |
| 3. Next screen ready | [prefetchQuery](https://tanstack.com/query/latest/docs/framework/react/guides/prefetching) and [Image.prefetch](https://docs.expo.dev/versions/latest/sdk/image/) on row visibility or press-in. | Open a detail on a slow link. Its heading and hero are ready. |
| 4. One charge | Create a key per operation with `expo-crypto`’s `randomUUID()`. Disable Pay while pending. Reuse the [Idempotency-Key](https://docs.stripe.com/api/idempotent_requests) on retries. Enforce it on the server. | Double tap Pay and retry after a timeout in a test account. Count one charge. |
| 5. Undo | [Hold a recoverable deletion](https://www.instagram.com/reel/DfQczY4FE9Z/) in state for about 5 s with an Undo action. Reserve `Alert` for irreversible loss. | Archive a row. Undo restores its place. |
| 6. Stable skeleton | Share row dimensions and corners with [placeholders](https://www.instagram.com/reel/DfQczY4FE9Z/). Fade in the real content. | Throttle the network. The first visible row stays put. |
| 7. Image preview | Store a blurhash with each image. Pass `placeholder={{ blurhash }}` and `transition={200}` to [expo-image](https://docs.expo.dev/versions/latest/sdk/image/). | Scroll on a slow link. Each image starts as its own preview. |
| 8. Offline | Use NetInfo for a small offline notice and [paused mutations](https://tanstack.com/query/latest/docs/framework/react/guides/mutations#persisting-offline-mutations) for queueable work. | Go offline, browse cached data and queue a change. Reconnect and verify delivery. |
| 9. Missing data | Give [queries](https://tanstack.com/query/latest/docs/framework/react/guides/queries) distinct `isPending`, empty, offline and `isError` states with `refetch` for retry. | Force each state. Check the next action works. |

## Shape, text and access

| Detail | Build | Check |
|---|---|---|
| 10. Continuous corners | Pair a large radius with [borderCurve](https://reactnative.dev/docs/view-style-props#bordercurve-ios) set to `continuous` on iOS. | Compare the curve to the shoulder of an app icon. |
| 11. Steady numbers | Set [fontVariant](https://reactnative.dev/docs/text-style-props#fontvariant) to `['tabular-nums']` for changing digits. | Watch 11:11 turn to 11:12. Nothing beside it moves. |
| 12. Balanced headings | Use [Text](https://cdn.jsdelivr.net/npm/react-native@0.85.1/Libraries/Text/Text.d.ts) with `textBreakStrategy="balanced"` on Android and `lineBreakStrategyIOS="push-out"` on iOS. | At normal and largest sizes, check for one word stranded on a line. |
| 13. Tap area | Size the parent first. Extend small controls with `hitSlop` within it. Aim for [44 pt on iOS](https://developer.apple.com/design/human-interface-guidelines/accessibility) and [48 dp on Android](https://m3.material.io/foundations/designing/structure) on both axes. | Inspect exposed bounds, then tap each corner and the gap between neighbours. |
| 14. Insets | Let the background bleed. Use [useSafeAreaInsets](https://docs.expo.dev/develop/user-interface/safe-areas/) for content or `contentInsetAdjustmentBehavior="automatic"` under a native header. | Check both ends of a scroll on a phone with an island and a small Android. |
| 15. Dynamic Type | Stack rows with `useWindowDimensions().fontScale`. Leave `allowFontScaling` enabled on [content](https://developer.apple.com/design/human-interface-guidelines/typography). | Set the largest text size. Read every label and reach the main button. |
| 16. Reduced motion | Use [useReducedMotion()](https://docs.swmansion.com/react-native-reanimated/docs/device/useReducedMotion/) to remove travel and loops. | Relaunch with Reduce Motion on. Follow every state, including loading. |
| 17. VoiceOver | Name icon buttons with `accessibilityLabel` and `accessibilityRole`. Pair [accessibilityActions](https://reactnative.dev/docs/accessibility) with `onAccessibilityAction` for custom gestures. | Complete a drag or swipe action with a screen reader. |
| 18. Appearance | Set [userInterfaceStyle](https://docs.expo.dev/develop/user-interface/color-themes/) to `automatic`. Use `useColorScheme` or `PlatformColor` with lighter raised surfaces in dark mode. | Change appearance with a sheet open. Check both layers. |

[Format by task](https://github.com/NerdBaba/Design-MCP/blob/main/skills/mobile-app-design/SKILL.md) with `Intl.NumberFormat` and `Intl.DateTimeFormat`. Shorten large counts (1.4M), trim trailing zeros on measurements and keep the exact local price at checkout.

## Input and intent

| Detail | Build | Check |
|---|---|---|
| 19. Code autofill | On [TextInput](https://reactnative.dev/docs/textinput#textcontenttype-ios), set `textContentType="oneTimeCode"` on iOS and `autoComplete="sms-otp"` on Android. Use `number-pad` for digits. | Send a test SMS to a phone. Accept the keyboard suggestion. |
| 20. Field semantics | Match [keyboardType and autoComplete](https://reactnative.dev/docs/textinput) to the value. Wire `returnKeyType="next"`, `submitBehavior` and the next ref’s `focus()`. | Complete a form without tapping between fields. |
| 21. Keyboard | Use [KeyboardAwareScrollView and KeyboardStickyView](https://kirillzyusko.github.io/react-native-keyboard-controller/) with interactive dismissal. | Focus the last field on a small phone. Drag the keyboard down. Keep the field and button visible. |
| 22. Permission | Explain the [benefit](https://developer.apple.com/design/human-interface-guidelines/privacy) at the feature’s `onPress`. Offer `Linking.openSettings()` after denial. | Start clean. Decline the first request. The rest of the app still works. |
| 23. Copy | Enable `selectable` on addresses and messages or offer [expo-clipboard](https://docs.expo.dev/versions/latest/sdk/clipboard/) with inline feedback. | Copy a code and paste it elsewhere. Check for extra spaces. |
| 24. Immediate press | Start feedback in [Pressable](https://reactnative.dev/docs/pressable) on press-in. Use `android_ripple` or a pressed style. | Hold each control. Look for an immediate change, then cancel. |
| 25. Distinct haptics | Map [expo-haptics](motion.md#haptic-vocabulary) to [meaning](https://developer.apple.com/design/human-interface-guidelines/playing-haptics). | Count one minute of taps on a phone. Navigation stays quiet. |

## Navigation and lists

| Detail | Build | Check |
|---|---|---|
| 26. Cold start | Hold [expo-splash-screen](https://docs.expo.dev/versions/latest/sdk/splash-screen/) with `preventAutoHideAsync()` through session, font and cache restoration. Match backgrounds. | Relaunch signed in and in dark mode. No white or login frame. |
| 27. Interruptions | Start [springs](https://developer.apple.com/videos/play/wwdc2018/803/) from current shared values with release velocity. | Catch a closing sheet midway. It tracks the finger. |
| 28. Dismissal | Use [formSheet](https://docs.expo.dev/router/advanced/modals/) with `sheetAllowedDetents` or a pan on full-screen media. | Swipe out of each modal. Check the close button too. |
| 29. Predictive back | Use native stack. Check [Android back](https://developer.android.com/guide/navigation/predictive-back-gesture) configuration and avoid swallowing `BackHandler`. | Begin, cancel and finish a back gesture on Android. Verify in-app preview on the installed stack version separately. |
| 30. Continuity | Use [Link.AppleZoom](https://docs.expo.dev/router/advanced/zoom-transition/) on iOS 18+ or a [layout transition](motion.md). | Open a card and go back. The detail returns to that card. |
| 31. Long lists | Memoise [FlashList](https://shopify.github.io/flash-list/) rows. Reset [recyclingKey](https://docs.expo.dev/versions/latest/sdk/image/) when identity changes. | Fling 1,000 rows on mid-range Android. Watch for blanks, stale photos and replayed entrances. |
| 32. Refresh | Add a tinted [RefreshControl](https://reactnative.dev/docs/refreshcontrol) only to lists with changing data. | Pull and release. The spinner tracks the request. |
| 33. Row actions | Pair [Link.Menu and Link.Preview](https://docs.expo.dev/router/reference/link-preview/) on supported rows. | Long press. Check the preview and destructive styling. |
| 34. Sharing | Share a [universal link](https://docs.expo.dev/linking/overview/) with `Share`. Validate route parameters and check access on open. | Open the link on another device. Verify the same object and the denied state. |

How back, interruptions and finished steps behave across a whole flow: [flows](flows.md#5-back-and-interruptions).

## Back-gesture bugs

Test these before shipping a flow: back mid-payment pays twice · back closes the whole app · back after send sends again · swipe back wipes the form · back from a deep link leaves the app · back skips screens · back restarts onboarding · back does nothing · back shows login while signed in · back opens a deleted page · back cancels an upload silently · an accidental edge swipe.
