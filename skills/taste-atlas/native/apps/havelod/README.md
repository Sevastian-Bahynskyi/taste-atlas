# Havelod, the app

A shared garden seen from above. Start at `App.tsx`; the lab runs it at `/havelod` (`bun run ios` or `bun run web` in `native-lab`).

- `model.ts` plain data and events: the garden is what you get by playing the events. Undo, offline and two phones follow from that.
- `store.tsx` the only place that sends. Replace `send` with a backend; nothing is saved between launches yet.
- `art/` the plants and the map. The `.ts` files have no React, so the website uses them too.
- `screens/` nine screens on [the kit](../../kit/README.md); `theme.ts` is the theme.
- `web.tsx`, `export-web.mjs`, `export-art.ts` make the files for [the website](../../../builds/havelod/README.md).

States by address: `?me=aase&show=loading|empty|error|offline|failing&appearance=dark&text=2&phone=1`.
Checked in Chrome only. **Never run on a phone or simulator:** haptics, gestures, native sheet, VoiceOver and frame rate are unseen.
