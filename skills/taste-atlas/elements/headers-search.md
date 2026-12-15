# Headers, search and toolbars (mobile)

**Job:** say where you are, keep the screen's few actions in reach, and get people to what they are looking for in one move.

**Owner's verdicts first:** [library block](../library/INDEX.md#headers-search) (★ loved, ✓ good, ✗ rejected). App demos: [native block](../native/INDEX.md#headers-search).

## Ways to do it
| Way | What happens | Seen in |
|---|---|---|
| Big title collapses ★ | A large title shrinks into the bar as you scroll; deeper screens use the small title | Arshan tab reel 0:16 (https://www.instagram.com/reel/Dgtu1cRyLXi/); native on iOS |
| Stretchy photo header | Pull down and the photo grows from its top edge; scroll up and it drifts slower, then a bar takes the title | Arshan 0:16; lab demo `n-stretchy-header` |
| Search at the bottom ★ | The field sits by the thumb and rises with the keyboard | Arshan 0:11; iOS 26 search tab in the tab bar |
| Opens straight into typing | The first thing you see is a focused field and the keyboard | Arc Search's "keyboard-ready start" (https://apps.apple.com/us/app/arc-search-find-it-faster/id6472513080) |
| Search is the first screen | Field and recent items are the whole home | 1Password, Wise (Pablooo screens; [references](../mobile/references.md)) |
| One field that understands sentences | Type "lunch with Ana Friday 1pm"; the parser fills the rest and suggests people and places | Fantastical (https://apps.apple.com/us/app/fantastical-calendar/id718043190) |
| Scope bar | A segmented control under the field narrows where to search | iOS search scopes (Mail: all mailboxes or the current one); check live |
| Toolbar of the screen's actions | Two to four actions in a bottom or top toolbar, glass on iOS 26+ | system apps (Mail, Notes); expo-router `Stack.Toolbar` |

★ = the owner picked it (on the [tab bar page](tab-bar.md)).

**2 + 1 here:** the header stays in the two main colours; the third colour, if any, on the one primary toolbar action.

## Build (Expo / React Native)
- **Native first:** native stack `headerLargeTitle: true` with `contentInsetAdjustmentBehavior="automatic"` on the first scroll view; `headerSearchBarOptions` for the search field; a separate search tab with `NativeTabs.Trigger role="search"` (https://docs.expo.dev/router/advanced/native-tabs/); `Stack.Toolbar` for actions, stable in SDK 58 (https://docs.expo.dev/router/advanced/stack-toolbar/). Route to **expo-router**.
- **Custom only for a brand moment:** stretchy or parallax header with `useAnimatedScrollHandler` and `interpolate` on translate and scale, `Extrapolation.CLAMP` above the top; the bar fades in with the small title as the big one slides under. Port `n-stretchy-header` from the [native library](../native/README.md).
- **Search behaviour:** keep the query when returning to the screen; show recent items before the first keystroke; `returnKeyType="search"`; results update without a spinner when local.
- **Web version:** sticky header that shrinks with a scroll-driven animation; search field in the header on desktop, at the bottom on phones.

## Pitfalls
A custom header that loses the native large-title collapse, the back gesture or the search bar's cancel; `headerShown: false` with a fake chevron; a toolbar of six icons; glass on the content below the bar; search that clears itself on back.

## Where it is live on iOS

| Way | What you see | Web | App |
|---|---|---|---|
| Scope under title | [Gentler Streak](https://refero.design/apps/128) pairs an Activities header with four ranges and a year picker. | Use a fieldset and select. | Keep the scope below the native header. |
| Launcher | [Raycast](https://refero.design/apps/257) puts four shortcuts and favourites right under search. | Keep links before query results. | Switch list sections on first input. |
| Prompt shelf | [Perplexity](https://refero.design/apps/73) sets example questions above one bottom input. | Let buttons fill the field. | Dock the composer above the keyboard. |
| Linked chart | [The Outsiders](https://refero.design/apps/259) puts range and filter controls above workouts with one metric highlighted in yellow. | Derive the chart from query parameters. | Share filter state between tiles and chart. |
| Compose from empty | [Bear](https://refero.design/apps/43) keeps a compose button under an empty notes search. | Link to a new note. | Clear search or open an editor without losing the query. |

**What ordinary looks like** [Airbnb](https://refero.design/apps/2) puts a plain search field and a no-results message in reviews. Enough when the only next action is another query.

<!-- refs:start (generated from data/refs.json) -->
## References

- (candidate) [Arc Search: opens straight into typing](../references/qualities/q-one-signature.md#arc-search-opens-straight-into-typing): https://apps.apple.com/us/app/arc-search-find-it-faster/id6472513080
- (candidate) [Fantastical: one field that understands sentences](../references/qualities/q-control-state.md#fantastical-one-field-that-understands-sentences): https://apps.apple.com/us/app/fantastical-calendar/id718043190
<!-- refs:end -->
