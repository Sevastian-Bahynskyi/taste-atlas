# Native library (React Native)

Running React Native demos of the app ideas in the element pages, written for this skill. The web library is [`../library/`](../library/README.md); this is its app counterpart. The index is [INDEX.md](INDEX.md) (generated); the data is `index.json`.

## Find one (cheaply)

- `node scripts/find.mjs --app sheets` from the skill directory, or `grep -i "tray" native/INDEX.md`. One line per demo: what you see and feel, when it fits, the packages it needs.
- Don't read `demos/` to browse. Open the one file you are about to build.

## Use one

Each demo is **one self-contained screen**: `demos/<element>/<id>.tsx` exports `meta` and a default component, and imports only public packages (Reanimated 4, Gesture Handler 3, `expo-haptics`, `react-native-svg`, `expo-blur`, Skia). No shared kit, so one file is everything you need to port.

1. Keep the mechanism: the gesture, the spring options, the haptic on each state change, the accessibility actions. These are the parts that took tuning.
2. Replace everything else with the product: its content, palette, type and images. The demos use invented copy and Lorem Picsum photos (Unsplash licence) as stand-ins.
3. Fit the project: its theme tokens instead of the demo's constants, its navigation instead of the demo's own safe-area padding, `expo-image` instead of `Image` where the project has it.
4. Prefer the native control when it exists (see [mobile](../mobile.md)): a demo is for the brand moment, not for re-implementing a system sheet or tab bar.

APIs used (check against the project's versions): Reanimated 4 (`withSpring(v, { dampingRatio, duration })`, `scheduleOnRN` from `react-native-worklets` instead of `runOnJS`), Gesture Handler 3 hooks (`usePanGesture({ onActivate, onUpdate, onDeactivate })` with `<GestureDetector>`). Older projects: map `onActivate` → `onStart`, `onDeactivate` → `onEnd`, and use `Gesture.Pan()`.

## See them live

The lab app is `native-lab/` at the repository root (Expo SDK 58, runs in Expo Go):

```sh
cd native-lab && bun install && bun run ios      # or: bun run web
node scripts/open.mjs n-morph-tray               # the running lab jumps to that demo
```

The lab loads the demos straight from this folder (Metro watches it), so an edit here reloads on the phone. `bun run export:web` builds a static web version.

## Add one

Write `demos/<element>/<id>.tsx` (id starts with `n-`, element is an element page slug) with `export const meta = { id, name, element, feel, when, deps, credit? }` as a plain object literal, then run `node scripts/build-native.mjs` from the repository root. Check it on the simulator at the default and the largest text size, light and dark if it follows the system, and with Reduce Motion on.

## Verdicts

Same rules as the [web library](../library/README.md#verdict-rules): add `{ target, v, date, seen, where, note }` to `verdicts.json`, never delete one, and a "no" given unseen is not a ban. New demos start unjudged (·).
