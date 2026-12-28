# Atlas Lab

An Expo app that runs the React Native demos and flows in [`../skills/taste-atlas/native/`](../skills/taste-atlas/native/README.md) so you can judge them with your thumb. The demos live in the skill, not here: Metro watches that folder, and `scripts/registry.mjs` (run before every start) regenerates `src/demos.ts` from their `meta`.

```sh
bun install
bun run ios        # Expo Go on the iOS Simulator (or scan the QR code with Expo Go on a phone)
bun run web        # the same demos in a browser
bun run export:web # static web build in dist/ (LAB_BASE_URL=/taste-atlas/native for GitHub Pages)
```

On the web each demo is its own chunk, and CanvasKit loads only with a demo that uses Skia (`src/skia.web.ts`). `/?demo=<id>` shows one demo with nothing around it, `&at=<screen or state>` starts a flow there, and `&top=59&bottom=34` gives it an iPhone's safe areas; the website's player is built on that and on the messages in `src/stage.tsx`. `scripts/posters.mjs` takes the flow pictures for the website.

`node scripts/open.mjs <demo id>` makes the running lab jump to a demo, which is handy for scripted screenshots (`xcrun simctl io booted screenshot`). Everything runs in Expo Go (SDK 58): Reanimated 4, Gesture Handler 3, Skia 2, expo-haptics, expo-blur, expo-symbols, react-native-svg. Expo's rules for working in an Expo app: https://docs.expo.dev/llms.txt.
