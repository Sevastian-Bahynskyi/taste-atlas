# Havelod: an app and its one-page site

New, not judged by the owner. Site: `index.html`. App source: [native/apps/havelod](../../native/apps/havelod/README.md).

**Brief.** The app a shared allotment garden uses to decide who waters, what is ripe and what is free to take. A neighbour of 71 and a father of two use it standing in wet grass with one hand. The site must make one member send the link to the others.

**App idea.** The garden from above, printed like the oilcloth on the shed table. You pick up a red watering can and pour over the pale beds.
**Site idea.** Two neighbours' phones on one garden: pour on Emre's and Aase's turns wet.
**Rejected.** Seed packets as cards (a list with pictures, no place). A chat with the garden (typing with wet hands). For the site: scroll waters the page (the app's own move, but weaker).

**Level.** Distinctive. One signature, everything else flat and quiet.

| Decision | Value | Why |
|---|---|---|
| Red `#c9181a` | ripe things and the one button | "press this" and "pick this" are the same signal |
| Blue | water only | wet, rain, the can |
| Grounds | grass `#74cc5c`, pink `#ffe3e8`, white, gingham, plum | each section is a place in the garden |
| Type | Shrikhand + the system face (app), Albert Sans (site) | co-op packaging of the seventies; nothing under 16 pt |
| Edge | scallops between all fields | the oilcloth's own edge |
| Motion | patches 520 ms, plants 700 ms with damping 0.5 | leaves swing once and are still |

**Signature.** The rose is 92 units ahead of the thumb, so the hand never covers what it waters and the far beds are in reach. A tick per patch of soil, a thump per bed, a rainbow when all are wet. One press (`All 5 are done`) does the same without dragging.

**Storyboard, phone (about 10 screens).** Opening 1.2, the can pours once by itself · two live phones 1.5, the peak · turns 1.3 · the table, take something 1.3 · ripe 0.9, sideways · questions 2.2 · send 1.4 with a message already written, a QR code and a printable page for the shed door · farewell 0.5.

**How it is made.** Plants are lists of paths, one per ink ([plants.ts](../../native/apps/havelod/art/plants.ts)). The app runs here as an export in two frames that share a room through `BroadcastChannel`. Rebuild with `node export-web.mjs` and `bun export-art.ts` in the app folder.

**Skill parts used.** Native kit with a fourth theme; web kit tokens, reset, base, buttons, forms; concept, storyboard, SVG rules.

**What was hard.** Reanimated does not see shared values read inside a helper worklet, so the can stood still while the water moved: pass numbers. The garden changed size when buttons came and went: remember the tallest bar.

**Honest weaknesses.** Never run on a real phone. The app bundle is about 465 KB gzip and loads when the phones come near. No backend: sharing works between frames and tabs of one browser. `og:image` needs an absolute address. The garden, people and price are invented.
