# Native library (React Native)

React Native demos of the app ideas in the element pages, and whole flows over several screens, written for this skill. The web library is [`../library/`](../library/README.md); this is its app counterpart. The index is [INDEX.md](INDEX.md) (generated); the data is `index.json`.

## Find one (cheaply)

- `node scripts/find.mjs --app sheets` from the skill directory, or `grep -i "tray" native/INDEX.md`. One line per demo: what you see and feel, when it fits, the packages it needs.
- `node scripts/find.mjs --app flows` lists the flows; words such as `card refused` find them too.
- Don't read `demos/` or `flows/` to browse. Open the one file you are about to build.

## Use one

### A demo

Each demo is **one self-contained screen**: `demos/<element>/<id>.tsx` exports `meta` and a default component, and imports only public packages (Reanimated 4, Gesture Handler 3, `expo-haptics`, `react-native-svg`, `expo-blur`, Skia). No shared kit, so one file is everything you need to port.

1. Keep the mechanism: the gesture, the spring options, the haptic on each state change, the accessibility actions. These are the parts that took tuning.
2. Replace everything else with the product: its content, palette, type and images. The demos use invented copy and Lorem Picsum photos (Unsplash licence) as stand-ins.
3. Fit the project: its theme tokens instead of the demo's constants, its navigation instead of the demo's own safe-area padding, `expo-image` instead of `Image` where the project has it.
4. Prefer the native control when it exists (see [mobile](../mobile.md)): a demo is for the brand moment, not for re-implementing a system sheet or tab bar.

### A flow

`flows/f-*.tsx` holds one task each: 3 to 5 full screens, shared state, and the states where it goes wrong. How to compose your own: [mobile/flows.md](../mobile/flows.md).

- `flows/stack.tsx` stands in for the router so a flow runs from one component. In a project use expo-router; the top of that file says what each call becomes.
- Every screen and state opens directly: `at` takes any id in `meta.screens` or `meta.states`.
- `ui-serif`, `Georgia`, `Menlo` and `ui-monospace` in the demos are fonts every iPhone has. Android has none of them: there, load Source Serif 4, Gelasio and DejaVu Sans Mono with `expo-font` under your own names (the web lab does the same, `native-lab/src/fonts.web.ts`).
- Fonts are in `flows/fonts/` and `kit/fonts/` (all OFL, licences beside them).

APIs used (check against the project's versions): Reanimated 4 (`withSpring(v, { dampingRatio, duration })`, `scheduleOnRN` from `react-native-worklets` instead of `runOnJS`), Gesture Handler 3 hooks (`usePanGesture({ onActivate, onUpdate, onDeactivate })` with `<GestureDetector>`). Older projects: map `onActivate` → `onStart`, `onDeactivate` → `onEnd`, and use `Gesture.Pan()`.

## See them live

The lab app is `native-lab/` at the repository root (Expo SDK 58, runs in Expo Go):

```sh
cd native-lab && bun install && bun run ios      # or: bun run web
node scripts/open.mjs n-morph-tray               # the running lab jumps to that demo
# in the browser: http://localhost:8081/?demo=f-night-berth&at=declined
```

The lab loads the demos straight from this folder (Metro watches it), so an edit here reloads on the phone. `bun run export:web` builds a static web version.

## Add one

Write `demos/<element>/<id>.tsx` (id starts with `n-`, element is an element page slug) with `export const meta = { id, name, element, feel, when, deps, credit? }` as a plain object literal, then run `node scripts/build-native.mjs` from the repository root. Check it on the simulator at the default and the largest text size, light and dark if it follows the system, and with Reduce Motion on.

A flow is `flows/f-<name>.tsx` with `meta = { id, name, job, feel, when, deps, screens: [{ id, name }], states: [{ id, name, after }] }` (`after` is the screen where it goes wrong), the file named after the id. Walk it forwards and backwards. The website needs a picture of every screen and state: with the lab running, `node native-lab/scripts/posters.mjs http://localhost:8081 f-<name>`. They are taken in Chromium, not on a phone.

## Verdicts

Same rules as the [web library](../library/README.md#verdict-rules): add `{ target, v, date, seen, where, note }` to `verdicts.json`, never delete one, and a "no" given unseen is not a ban. New demos start unjudged (·).
