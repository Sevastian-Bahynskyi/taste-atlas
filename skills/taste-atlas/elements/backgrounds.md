# Backgrounds and surfaces

**Job:** give a section depth and mood without fighting the content; colour and texture, not decoration.

**Owner's verdicts first:** [library block](../library/INDEX.md#backgrounds) (★ loved, ✓ good, ✗ rejected; run any id with `../library/view.html?id=<id>`).

## Ways to do it
Charles Liu, "22 backgrounds to make designs less flat": https://www.instagram.com/reel/DffEWqKhKWo/ (times from his on-screen timer)
| Way | At | Build |
|---|---|---|
| Felt texture: short soft fibres, no shine | 0:00 | photo texture or noise + normal-ish shading |
| Fluted glass ★: the picture behind breaks into upright ribs | 0:01 | Paper Shaders `FlutedGlass`, or repeating gradient + `backdrop-filter` |
| Thermal gradients ★: the colours of a heat camera, red to blue | 0:02 | Paper Shaders heatmap-style gradient / gradient map |
| Water ripples: light rings crossing a flat colour | 0:03 | Paper Shaders `Water`, or a displacement shader |
| Speckled graphite ★: dark grey with fine bright specks | 0:04 | noise + specks shader, or a texture |
| Single-hue landscapes: a photograph printed in one colour | 0:05 | duotone photograph |
| Blueprint grids: fine lines, measures and labels on blue | 0:07 | CSS grid lines + labels |
| Halftone: shade made of dots, as in old newspapers | 0:08 | Paper Shaders `Halftone` |
| Grainy gradients ★: a light with a soft edge and fine noise | 0:09 | [premium gradients](#premium-gradients): `grain-light/mesh/silk.frag`, or `grain-gradient.css`; Paper Shaders `GrainGradient` |
| Grass texture: a lawn seen from straight above | 0:10 | photo texture |
| Dithered images ★: a photo reduced to two or three colours of pixel | 0:11 | Paper Shaders `Dithering` / `ImageDithering` |
| Paper texture ★: fibres and faint shade, as if printed | 0:12 | Paper Shaders `PaperTexture` |
| Contour lines ★: map lines that follow invisible hills | 0:13 | marching squares on noise, or SVG |
| Cloud sky ★: slow, real clouds | 0:14 | photo, or a cloud shader (Originkit has one) |
| Pixel mosaics: the picture in large squares | 0:15 | pixelate shader / CSS `image-rendering` |
| Lens distortion: the middle of the picture swells as under a glass | 0:16 | refraction shader |
| Stippled gradients ★: light built from thousands of points | 0:18 | stipple/dot shader |
| Square-dot grids ★: small squares on a strict grid | 0:19 | `radial-gradient` dot grid |
| Blurred photos ★: a photo so soft that only its colours are left | 0:20 | photo + heavy blur, colour from the brand |
| Iridescent shapes ★: forms that change colour like a soap film | 0:20 | thin-film shader / Paper `LiquidMetal` tinted |
| Impressionist paintings ★: a detail of an old painting, very large | 0:22 | public-domain paintings (Met, Rijksmuseum open access) |
| ASCII and pixels: a picture made of letters and signs | 0:24 | ASCII shader (getlayers has a free tool) |

**From the repos reel** (Cindy, https://www.instagram.com/reel/DdrK2xeJY15/): moving gradients ★ (0:41), liquid metal logo ★ (0:48, Paper `LiquidMetal` / liquid.paper.design), 3D scenes ★ (0:27, React Three Fiber).

★ = the owner picked it. Owner's earlier gradient marks: grain, dither, halftone, fluted, thermal, aura, caustics, riso, ASCII, lens, iridescent = good; generic AI purple, sunset, candy, chrome-on-everything = bad. Those were bad gradients, not a ban on gradients: see [Premium gradients](#premium-gradients).

**2 + 1 here:** a background is one of the two main colours (or a texture of it); the third colour never fills a background.

## Rules of use
One living background per page; still elsewhere. Pause off-screen and after 2 s idle. Contrast over the texture in both themes. A still image fallback for reduced motion and no WebGL.

## Premium gradients

Gradients are not the problem; bad gradients are. The rules (light on a ground, the OKLCH light ramp, grain and dither, shapes, motion, type), 18 palettes, and the shader and CSS recipes, all measured from grainient.supply (★ loved): [`../gradients.md`](../gradients.md).

## Look for more
Originkit → Background (317) · React Bits backgrounds · Paper Shaders gallery (shaders.paper.design) · getlayers free tools · [`../techniques/catalog.md`](../techniques/catalog.md) (45 recipe shaders here).

**App demo:** `n-dusk-field`, drifting colour fields with grain as a Skia `RuntimeEffect` (`half4 main(float2 xy)`, time from `useClock`) ([native block](../native/INDEX.md#backgrounds)).

## Where it is live on iOS

| Way | What you see | Web | App |
|---|---|---|---|
| Light to dark | [Sunlitt](https://refero.design/apps/113) lets sunset colours fall to black behind a plan card. | End the gradient below the text. | Reserve a dark stop behind controls. |
| Lit horizon | [Lumy](https://refero.design/apps/197) puts a sun marker on a fine arc under a cone of light. | Layer an SVG arc over a radial gradient. | Draw arc and sun from one progress value. |
| Arch at the edge | [mymind](https://refero.design/apps/3) raises an orange and violet arch from the bottom of a cream page. | Clip an oversized gradient ellipse. | Anchor a masked gradient to the lower edge. |
| Grain in heat | [Any Distance](https://refero.design/apps/19) uses a grainy red-orange field behind a white offer. | Overlay subtle tiled noise. | Use a static grain layer under live text. |
| Voice object | [ChatGPT](https://refero.design/apps/29) centres a cloudy blue sphere on white near microphone controls. | Clip the effect to a circle. | Shade just the orb in Skia and freeze it for reduced motion. |
| Spotlight | [Duolingo](https://refero.design/apps/5) aims a cone at a holographic sticker above benefits. | Mask a radial highlight. | Keep the light behind the sticker and away from copy. |

**What ordinary looks like** [Shazam](https://refero.design/apps/23) uses a vertical blue gradient behind a single round control. Keep the field simple when the control is the whole task.

<!-- refs:start (generated from data/refs.json) -->
## References

- [Immersive Garden: plaster relief home](../references/qualities/q-real-scene.md#immersive-garden-plaster-relief-home): https://immersive-g.com/
- [Apple iMac: seven colours, one product](../references/qualities/q-colourway.md#apple-imac-seven-colours-one-product): https://www.apple.com/imac/
- [Daylight: a page lit by sunlight](../references/qualities/q-light-focus.md#daylight-a-page-lit-by-sunlight): https://daylightcomputer.com/
- [Pear: a classical-painting world for an SEO agency](../references/qualities/q-art-direction.md#pear-a-classical-painting-world-for-an-seo-agency): https://pear.no/
- [Shopify Editions Winter '26: The Renaissance Edition](../references/qualities/q-art-direction.md#shopify-editions-winter-26-the-renaissance-edition): https://www.shopify.com/editions/winter2026
- [Ridgeline: real terrain, built by Claude through the Webflow MCP](../references/qualities/q-scroll-playhead.md#ridgeline-real-terrain-built-by-claude-through-the-webflow-mcp): https://topography.webflow.io/
- [Sunseto: keep today's sun for tonight (Meng To, Claude-built)](../references/qualities/q-light-focus.md#sunseto-keep-todays-sun-for-tonight-meng-to-claude-built): https://sunset.mengto.here.now/
- ★ [Grainient: what premium gradients look like](../references/qualities/q-light-focus.md#grainient-what-premium-gradients-look-like): https://grainient.supply/
- (candidate) [Moonlitt: Liquid Glass over a real moon](../references/qualities/q-glass.md#moonlitt-liquid-glass-over-a-real-moon): https://apps.apple.com/us/app/moonlitt-moon-phase-tracker/id6444718902
- (candidate) [(Not Boring) Weather: skins that restyle the whole app](../references/qualities/q-colourway.md#not-boring-weather-skins-that-restyle-the-whole-app): https://apps.apple.com/us/app/not-boring-weather/id1531063436
- (candidate) [Partiful: the invite is a poster](../references/qualities/q-colourway.md#partiful-the-invite-is-a-poster): https://apps.apple.com/us/app/partiful-party-invite-maker/id1662982304
- ★ [Sunlitt · a time picker set in the sky](../references/qualities/q-light-focus.md#sunlitt--a-time-picker-set-in-the-sky): https://apps.apple.com/us/app/sunlitt-sun-tracker-seeker/id1628751457
- [Calm · a scene you can listen to](../references/qualities/q-real-scene.md#calm--a-scene-you-can-listen-to): https://apps.apple.com/us/app/calm/id571800810
- [Rooms · a tiny world inside native tabs](../references/qualities/q-real-scene.md#rooms--a-tiny-world-inside-native-tabs): https://apps.apple.com/us/app/rooms/id6443548715
- (candidate) [Son Daven: a valley engraved in vertical lines](../references/qualities/q-art-direction.md#son-daven-a-valley-engraved-in-vertical-lines): https://sondaven.com/en
- (candidate) [Teenage Engineering: a shop window moulded from one sheet](../references/qualities/q-sheet-material.md#teenage-engineering-a-shop-window-moulded-from-one-sheet): https://teenage.engineering/
- (candidate) [Sleep Well Creative: argument, then picture](../references/qualities/q-art-direction.md#sleep-well-creative-argument-then-picture): https://sleep-well-creatives.com/
<!-- refs:end -->
