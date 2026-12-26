# Havelod, the app

A shared garden seen from above. Start at `App.tsx`; the lab runs it at `/havelod` (`bun run ios` or `bun run web` in `native-lab`).

- `model.ts` plain data and events: the garden is what you get by playing the events. Undo, offline and two phones follow from that.
- `store.tsx` the only place that sends. Replace `send` with a backend; nothing is saved between launches yet.
- `seed.ts` the invented garden: Svaleager, six households, one evening in August. The website reads the same file.
- `art/` the map, the can and the water. The garden is one photograph-like picture in several states (dry, risen, picked, young, empty), rendered from models in [builds/havelod/making](../../../builds/havelod/making). A wet patch is a piece of soaked soil with a ragged edge; the thirsty plants lie over it until the bed is done, then the risen ones fade in.
- `screens/` nine screens on [the kit](../../kit/README.md); `theme.ts` is the theme. Numbers are never set in Shrikhand: its 4 reads as a 2.
- `web.tsx`, `export-web.mjs` make the files for [the website](../../../builds/havelod/README.md): the app itself, and `js/model.js` with the rules.

States by address: `?me=aase&show=loading|empty|error|offline|failing&appearance=dark&text=2&phone=1`. `try=1` adds the switches for "No signal" and "Sending fails" to the You screen (web export only).

New pictures: `python scenes.py app <state> 975 13 <folder>` for each state, then `python cut.py <folder> app`.

Checked in Chrome only. **Never run on a phone or simulator:** haptics, gestures, native sheet, VoiceOver and frame rate are unseen.
