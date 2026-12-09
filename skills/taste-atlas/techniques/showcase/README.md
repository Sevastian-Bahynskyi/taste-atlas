# Showcase: worked examples

Nine original demos, each rebuilding one quality from `references/` at the level of the real reference. The owner rated all nine Good on 9 Dec 2026; a tenth (ice that breaks into dust) was rated "idea good, implementation bad" and is not included.

They are **worked examples, not references**: read them to see how a quality is built (springs, shared elements, lensing, scroll-scrubbed 3D, live re-tinting), then build your own from the reference and your product's real assets. Every image here is generated in code; a real build needs real photography, renders or models (see each demo's `assets_needed` note in its reference).

| Demo | Quality | Reference it rebuilds |
|---|---|---|
| `11-control-state` | A control explains its state | Family wallet, Things 3 |
| `12-glass` | Material that behaves like glass | Apple Liquid Glass |
| `13-continuity` | Nothing teleports | Things 3, Vaul |
| `14-live-status` | A control explains its state | Flighty, Live Activities |
| `15-sheets` | Nothing teleports / sheets | Vaul, iOS sheets |
| `21-taken-apart` | Scroll is the playhead | Meridian, AirPods Pro |
| `22-many-moods` | One product, many moods | Apple iMac, Oryzo |
| `23-type-object` | Type set like an object | Active Theory, The Line |
| `24-work-in-orbit` | Content moves through space | 6G Studio, Phantom Land |

Run: `python3 -I build.py` writes `showcase.html` (one page, a rail of demos, one live at a time). Each demo shows its quality in two or three contexts through the switch in the stage's top-right corner. Libraries load from jsDelivr at exact versions (GSAP 3.13.0, three.js 0.170.0).
