# Native kit: the floor for a new Expo app

A theme in one file, about twenty small parts and an example app. No UI library: Reanimated 4, Gesture Handler 3, `react-native-svg`, `expo-symbols`, `expo-haptics`, `expo-font`. You own the code after copying; delete what you don't use. New, not judged by the owner yet.

The kit makes screens correct and coherent. It does not make them memorable: that comes from [the object that opens the app](../../mobile/app-types.md) and one signature, often from [the demos](../README.md).

## Copy it in

```sh
node "<skill>/scripts/start-app.mjs" path/to/app --theme regatta   # or buoy, logbook; leave out to get all three
```

It copies to `src/kit` (or `kit`), never overwrites, and prints the packages to install. By hand: copy this folder without `README.md` and `example/`. Then in the root layout:

```tsx
<GestureHandlerRootView style={{ flex: 1 }}>
  <ThemeProvider spec={regatta}><ToastProvider><Stack /></ToastProvider></ThemeProvider>
</GestureHandlerRootView>
```

Add `--example` for a small boat-share app (home, log, booking sheet) in all three themes. `example/Parts.tsx` shows every part in every state: keep it behind a development flag and re-read it after each change to the theme.

## Three themes, three characters

| Theme | Character | What carries it | Suits |
|---|---|---|---|
| [regatta](themes/regatta.ts) | Printed race poster | vermilion field, black condensed capitals, square corners, 4 pt rules, no bounce | events, sport, culture, one big fact per screen |
| [buoy](themes/buoy.ts) | Bath toy with a job | wide round letters, keys with a solid edge that sinks, tiles, springs that overshoot | habits, learning, families |
| [logbook](themes/logbook.ts) | Ship's ledger | ruled green paper, bookish serif, hairlines, red only on what you press, slow fades | money, reading, journals, records |

They differ in type, corners, rows, fields, depth, pressing and tempo. Changing only the hue of one gives you a tint of someone else's app.

## Make it yours

1. Copy the theme closest in behaviour to `themes/<app>.ts`. Write one line at the top: what physical thing is this app like? Every value answers to it.
2. **Colour:** six inputs per appearance (`page`, `ink`, `brand`, `action`, `good`, `bad`). `theme.tsx` mixes the rest and moves secondary text, link and error colours until they hold 4.5:1. `brand` is for fields and artwork, `action` only for what you want pressed. Text on a fill picks the better of ink and page: check that it reaches 4.5:1 with `contrast()`, and keep `bad` clearly apart from `action`.
3. **Type:** one display face with real character for `display`, `title`, `heading`, `button` and `number`; the system face for `strong`, `body` and `note`. Check the face covers your languages (all three here have Latin and Cyrillic).
4. **Shape:** `radius` by role, `shape.list` (ruled or tiles), `rule`, `edge`, `field`, `header`. Pick one idea and be consistent: square corners with a bouncy spring contradict each other.
5. **Motion:** `press` for touch, `move` for things that travel, `land` for things that arrive, `fade` in ms. 160 to 520 ms; damping below 0.6 looks broken.
6. Draw the app's own object in the theme's hand (`example/art.tsx` draws the same boat as cut-out, toy and engraving). It does more for character than any token.

## Parts

| Part | Notes |
|---|---|
| `Screen` | Safe areas, scroll, keyboard, refresh, large title handing over to a small one, `hero`, sticky `footer`, `offline` line |
| `Txt` | `as` a type role, `tone` a colour role; headings are announced as headings |
| `Button`, `IconButton` | Return a promise from `onPress`: busy, then `done` with a tick or `failed` with a shake, on the button. One `main` a screen |
| `Section`, `Row`, `SwitchRow` | Rows stack at large text; `actions` gives VoiceOver what a swipe does |
| `Field` | Label above, helper or error below, `unit`; passes every `TextInput` prop through |
| `Loading` | Wrap the real layout with sample data: text, avatars and photos turn into blocks of their own size |
| `Notice`, `OfflineNote` | Empty, failed and offline, left-aligned in the app's big type with one next step |
| `Sheet` | Drawn fallback for a small choice in place |
| `ToastProvider`, `useToast` | `toast({ text, undo, onGone })`; stays 15 s when a screen reader is on |
| `NumberRoll`, `Progress` | Pass formatted text; both are read out as one value |
| `Chip`, `Segmented`, `Avatar`, `Faces`, `Photo`, `Card`, `Reveal`, `Icon`, `Press` | One line at the top of each file says when |
| `feel` | Haptics by meaning: `step`, `land`, `hold`, `done`, `wrong` |

## Prefer the system for

| Need | Use | Why |
|---|---|---|
| Sheets with a field, detents or steps | A route with `sheetOptions(theme, [0.5, 1])` | Real detents, keyboard, swipe to close, stacking. `Sheet` has none of the depth |
| Ordinary titles | Native header with `headerOptions(theme)` | Large title, search field and glass come free. `Screen title` is for titles that are part of the artwork |
| Tabs | expo-router `NativeTabs` with `tabOptions(theme)` | The kit has no tab bar on purpose |
| Row menus and previews | `Link.Menu`, `Link.Preview` | System gesture, haptic and blur |
| Date, time, menu, slider, plain segmented | `@expo/ui` | Accessibility and locale are solved |
| Photos | `expo-image` instead of `Image` in `Photo` | Disk cache, blurhash |
| Long lists | FlashList with `Row` inside | `Section` renders all its children |
| Forms taller than the screen | `react-native-keyboard-controller` | Follows the keyboard frame by frame |
| Fonts | `expo-font` config plugin | Text is right on the first frame; `useFonts` waits |

## Rules the parts already keep

- Everything you press is at least 44 pt (chips 40 plus slop) and answers on touch down.
- Above 1.35× text size `theme.big` is true: rows stack, three-way segments go vertical, the footer scrolls with the page. `display` and `number` cap early, `body` never does.
- iOS scales each role along its own text style (`dynamicTypeRamp`); Android uses `max`.
- Reduce Motion: springs snap, the spinner, shake, bob and pulse stop, entrances are skipped. State still reads from words.
- Haptics mark outcomes and steps, never navigation. Give people `setHaptics(false)` in settings.

## What was checked

Typecheck with the lab. In Chrome at 390 × 844 through react-native-web: three themes, light and dark, normal and doubled text, no overflow, targets measured, button states, undo, sheet drag and Escape, field errors, all again with reduced motion. Text and fill pairs hold 4.5:1 in all six palettes.

**Not checked:** a phone or simulator. Haptics, the native form sheet and headers, Dynamic Type ramps, SF Rounded and New York, VoiceOver and TalkBack order, keyboard behaviour and frame rate are written to the documented APIs but unseen. Look at them first when you run it.

See it: `cd native-lab && bun install && bun run web`, then open `/kit` (`?theme=Buoy&appearance=Dark&text=Large`). Fonts are under the [SIL Open Font License](fonts/OFL.txt).
