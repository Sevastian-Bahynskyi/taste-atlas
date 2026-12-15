# Mobile slop and craft markers

Judge the defaults inside a style. A soft palette can map moods. A gradient can show the time of day. Remove the effect and ask what the person loses.

Run `node scripts/review.mjs --counts <files>` from the skill. Files importing from `react-native` get native hints. Inspect each hit in context. For a full pass use the [34 checks](details.md) and [simulator](../scripts/README.md#app-verification-ios-simulator).

## Two hard bans

- [Status dots](../checks.md#no-status-dots-owner-rule-1112-dec-2026) include a pulse or coloured circle beside a label. Say “Saved” and change the control itself.
- [Side stripes](../checks.md#no-side-accent-bars-owner-rule-11-dec-2026) include coloured borders or narrow absolute views on rows, quotes and cards. Group with space, a heading or the whole surface. Keep meaningful chart, map and swatch marks.

## Look for the repeated default

| Tell | Inspect | Change |
|---|---|---|
| Indigo by reflex | `#6366F1`, `#7C3AED`, `#8B5CF6` on headings, icons and buttons | Give one signal colour a job. Leave the rest to the product. |
| Centred stack on every screen | Illustration, title, caption and full-width button, even for search or a list | Align to what people scan. Put the first action or their data in view. |
| Glow without a cause | Halo in a resting state with no input or change | Tie it to a real state such as active capture. Remove it when idle. |
| Pastel cards everywhere | One shade per row, each with its own icon tile and shadow | Group related values on one surface. Keep colour where it encodes a category. |
| Materials as decoration | `BlurView` or `GlassView` in a card or repeated cell | Keep [glass on floating controls](https://developer.apple.com/videos/play/wwdc2025/219/). |
| One radius for every role | A field, sheet and button all use 24 | Set a scale by role. For example, use 8 for fields, 16 for cards and pills for primary actions. |
| Mixed greys | Blue captions on warm stone dividers | Pick one neutral family. Check both themes. |
| One serif word in a sans headline | A word changes family just for emphasis | Use weight or italic within the face. |
| Artwork from several sets | Shifting light, palette, stroke or backdrop | Keep one illustration style and light source. Match the surface or export transparent. Downsample from a larger original. |
| Emoji as chrome | An emoji in a tab, button or empty state | Use the platform symbol or one consistent icon set. |
| Placeholder voice | Generic greetings, sample names, “Oops”, three ways to start | Give one intent one label. Check a content screen for three specifics such as a place, a distance and a departure time. |

[Visual and copy checks](https://github.com/NerdBaba/Design-MCP/blob/main/skills/mobile-app-design/SKILL.md) · [Reference questions](https://github.com/NerdBaba/Design-MCP/blob/main/skills/design-research/references/anti-ai-slop.md)

## Check the behaviour too

| Source hint or tell | Verify on the phone |
|---|---|
| `ParallaxScrollView`, `HelloWave`, `ThemedText`, `ThemedView` | Remove any visible starter content. |
| Drawer as primary navigation, hand-drawn tabs or a modal made of absolute views | Try native tabs, a system header and a sheet with detents. [Structure](structure.md) |
| `gestureEnabled: false`, `BackHandler`, custom chevron | Every expected back path works. A finished purchase stays finished. |
| Fixed top padding, `StatusBar.currentHeight`, core `SafeAreaView` | Check all four edges. Use safe-area insets. |
| `allowFontScaling={false}`, fixed row height or a bare icon as a target | Check large type, focus order and hit areas. Enlarge the tappable parent. |
| A long `ScrollView` with `.map` or `entering` in a recycled cell | Fling a [virtual list](libraries.md). No repeated entrances or flashes of stale content. |
| `Alert.alert` on success, permission at mount or a page of spinner | Give inline feedback, ask at the feature, load in the final layout. |
| `TouchableOpacity` everywhere | Highlight rows in place, scale buttons and dim bar actions. Check [motion](motion.md). |
| `useNativeDriver: false`, scroll-driven React state or `runOnJS` each frame | Keep gesture values on the UI thread. Call JS at a state change. |
| Haptics on every row | Count a minute. Navigation and routine presses stay quiet. |
| Dead settings and leftover state | Change a setting and relaunch. Check that deleting a test account clears local credentials, caches and scheduled notifications. |
| Two branches for data | Force empty, offline, refresh, error and retry. Preserve usable content. |

The scanner also flags possible missing `borderCurve`, `tabular-nums`, OTP autofill, payment idempotency, gesture accessibility actions and reduced-motion handling for repeats. These checks see source text. Inspect shared styles, request helpers and default animation settings before changing anything.

[Draftbit](https://github.com/draftbit/mobile-taste-skill) · [unslop-anything](https://github.com/erkamyaman/unslop-anything) · [Impeccable](https://github.com/pbakaus/impeccable) · [Vmobify](https://vmobify.com/blog/mobile-ui-ux-rules-ai-agents-get-wrong)

## Where persuasion crosses the line

| Pattern | Honest alternative |
|---|---|
| [Yazio’s discount wheel](https://www.instagram.com/reel/DgLexLkymn1/) after a decline | Show the real price, eligibility and duration before the decision. Close on decline. |
| [Confirmshaming](https://www.deceptive.design/types/confirmshaming) with someone’s name as in [MyFitnessPal](https://www.instagram.com/reel/DgLexLkymn1/) | Use a neutral “No thanks” and honour it on the first tap. |
| [Cal AI’s imitation system alert](https://www.instagram.com/reel/DgLexLkymn1/) pointing to Allow | Show the benefit in the app’s own voice. Trigger the [real permission prompt](https://developer.apple.com/design/human-interface-guidelines/privacy) at intent. Support denial. |
| A large “Free” or monthly equivalent above a tiny annual charge | Lead with the [amount billed and period](https://developer.apple.com/forums/thread/768364). Show [trial, reminder and charge dates](https://www.revenuecat.com/blog/growth/sosa-2025-launch-sub-club). Check [cancellation](../elements/paywalls.md) too. |
| A long quiz whose answers change nothing | Keep the questions that visibly build a [personal plan](https://revenuecat.com/state-of-subscription-apps-2025). Let the person inspect it. |

## Count before shipping

Aim for one accent hue, every radius on the stated scale, zero emoji in chrome, zero unexplained gradients and zero competing labels for the same action. The optional counts cover literal tint values, numeric radii, gradient components, likely emoji and variants of “Get started”. Check tokens, translations and intent by eye.

Point to the reference behind the spacing and the one behind the type scale. Where does colour direct attention? Which single move would still identify this app with its logo hidden?
