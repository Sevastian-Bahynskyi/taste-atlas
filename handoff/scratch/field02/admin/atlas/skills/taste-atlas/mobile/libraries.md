# React Native libraries by job

Start with system components, then `@expo/ui`. For menus, try [Link.Menu and Link.Preview](https://docs.expo.dev/router/reference/link-preview/). For feedback, change the control first. For sheets, try a native detent. Keep the product’s tokens if you use a kit.

Checked 15 Dec 2026. **Go** means a compatible release or its native peers fit [Expo Go SDK 58](https://github.com/expo/expo/blob/sdk-58/apps/expo-go/package.json). **No** needs a development build. Dates link to the latest release seen in the survey, including next tags. Install with `npx expo install` and check [bundled versions](https://github.com/expo/expo/blob/sdk-58/packages/expo/bundledNativeModules.json) before pinning. See [motion](motion.md) for version pairs and [the lab](../native/README.md) for demos.

## Pick by job

| Package | Verdict | Go | Last release | When to reach for it |
|---|---|---|---|---|
| [react-native-reanimated](https://github.com/software-mansion/react-native-reanimated) | use | yes | [2026-12-04](https://www.npmjs.com/package/react-native-reanimated) | Gesture physics and layout. Go has 4.7.1. Shared transitions by default need 4.8. |
| [react-native-worklets](https://github.com/software-mansion/react-native-reanimated/tree/main/packages/react-native-worklets) | use | yes | [2026-12-01](https://www.npmjs.com/package/react-native-worklets) | Pair 0.13 with Reanimated 4.7 and 0.14 with 4.8. |
| [react-native-gesture-handler](https://github.com/software-mansion/react-native-gesture-handler) | use | yes | [2026-12-01](https://www.npmjs.com/package/react-native-gesture-handler) | Compose simultaneous pans, taps and pinches on the UI thread. |
| [@shopify/react-native-skia](https://github.com/wcandillon/react-native-skia) | use | yes | [2026-10-01](https://www.npmjs.com/package/@shopify/react-native-skia) | Use 2.14 for shaders, charts and particles in Go. |
| [react-native-skia](https://github.com/wcandillon/react-native-skia) | maybe | no | [2026-12-03](https://www.npmjs.com/package/react-native-skia) | Use v3 for a shared WebGPU device and Graphite. |
| [@rive-app/react-native](https://github.com/rive-app/rive-nitro-react-native) | use | no | [2026-11-26](https://www.npmjs.com/package/@rive-app/react-native) | Drive an illustrated character with a state machine. |
| [rive-react-native](https://github.com/rive-app/rive-react-native) | avoid | no | [2026-10-15](https://www.npmjs.com/package/rive-react-native) | Move new Rive work to the scoped package. |
| [lottie-react-native](https://github.com/lottie-react-native/lottie-react-native) | maybe | yes | [2026-12-08](https://www.npmjs.com/package/lottie-react-native) | Play a short designed sequence. Check the file licence. |
| [moti](https://github.com/nandorojo/moti) | avoid | yes | [2025-01-29](https://www.npmjs.com/package/moti) | Stale. Targets Reanimated 3. Use Reanimated CSS transitions. |
| [react-native-ease](https://github.com/appandflow/react-native-ease) | maybe | no | [2026-11-13](https://www.npmjs.com/package/react-native-ease) | Move, fade or scale on state change with platform animators. |
| [@legendapp/motion](https://github.com/LegendApp/legend-motion) | avoid | yes | [2025-10-17](https://www.npmjs.com/package/@legendapp/motion) | Older Animated API. Prefer Reanimated. |
| [react-native-animatable](https://github.com/oblador/react-native-animatable) | avoid | yes | [2023-10-26](https://www.npmjs.com/package/react-native-animatable) | Skip preset entrances. |
| [expo-haptics](https://docs.expo.dev/versions/v58.0.0/sdk/haptics/) | use | yes | [2026-12-09](https://www.npmjs.com/package/expo-haptics) | Use the [haptic vocabulary](motion.md#haptic-vocabulary). |
| [react-native-pulsar](https://github.com/software-mansion/pulsar) | use | no | [2026-08-11](https://www.npmjs.com/package/react-native-pulsar) | Compose custom haptics for an instrument or shutter. |
| [react-native-nitro-haptics](https://github.com/oblador/react-native-nitro-haptics) | maybe | no | [2026-03-15](https://www.npmjs.com/package/react-native-nitro-haptics) | Trigger haptics inside a worklet. |
| [react-native-haptic-feedback](https://github.com/mkuczera/react-native-haptic-feedback) | maybe | no | [2026-03-29](https://www.npmjs.com/package/react-native-haptic-feedback) | Consider for a bare app without Expo. |
| [expo-audio](https://docs.expo.dev/versions/v58.0.0/sdk/audio/) | use | yes | [2026-12-09](https://www.npmjs.com/package/expo-audio) | Preload interface sounds or play audio. |
| [react-native-audio-api](https://github.com/software-mansion/react-native-audio-api) | use | no | [2026-11-30](https://www.npmjs.com/package/react-native-audio-api) | Schedule precise clicks and tones. |
| [expo-av](https://docs.expo.dev/versions/latest/sdk/av/) | avoid | no | [2025-12-05](https://www.npmjs.com/package/expo-av) | Use expo-audio and expo-video. |
| [@shopify/flash-list](https://github.com/Shopify/flash-list) | use | yes | [2026-10-01](https://www.npmjs.com/package/@shopify/flash-list) | Recycle feed rows. Reset state on reuse. |
| [@legendapp/list](https://github.com/LegendApp/legend-list) | use | yes | [2026-12-08](https://www.npmjs.com/package/@legendapp/list) | Anchor chat to the end as answers grow. |
| [@gorhom/bottom-sheet](https://github.com/gorhom/react-native-bottom-sheet) | maybe | yes | [2026-05-09](https://www.npmjs.com/package/@gorhom/bottom-sheet) | Draw the sheet chrome yourself only when required. |
| [@lodev09/react-native-true-sheet](https://github.com/lodev09/react-native-true-sheet) | use | no | [2026-12-14](https://www.npmjs.com/package/@lodev09/react-native-true-sheet) | Native persistent sheets, side sheets and keyboard tracking. |
| [expo-router](https://docs.expo.dev/router/advanced/modals/) | use | yes | [2026-12-12](https://www.npmjs.com/package/expo-router) | Start with formSheet and sheetAllowedDetents. |
| [react-native-actions-sheet](https://github.com/ammarahm-ed/react-native-actions-sheet) | avoid | yes | [2026-10-18](https://www.npmjs.com/package/react-native-actions-sheet) | Prefer native sheets. |
| [expo-blur](https://docs.expo.dev/versions/v58.0.0/sdk/blur-view/) | maybe | yes | [2026-12-09](https://www.npmjs.com/package/expo-blur) | Frost a small header on iOS. |
| [@sbaiahmed1/react-native-blur](https://github.com/sbaiahmed1/react-native-blur) | maybe | no | [2026-12-10](https://www.npmjs.com/package/@sbaiahmed1/react-native-blur) | Try native progressive blur. |
| [@react-native-community/blur](https://github.com/react-native-community/react-native-blur) | avoid | no | [2024-08-29](https://www.npmjs.com/package/@react-native-community/blur) | Prefer expo-blur. |
| [expo-glass-effect](https://docs.expo.dev/versions/v58.0.0/sdk/glass-effect/) | use | yes | [2026-12-09](https://www.npmjs.com/package/expo-glass-effect) | Check isLiquidGlassAvailable() for iOS 26+ controls. Fall back to a plain surface. |
| [@callstack/liquid-glass](https://github.com/callstack/liquid-glass) | maybe | no | [2026-09-15](https://www.npmjs.com/package/@callstack/liquid-glass) | Use with bare React Native. |
| [@expo/ui](https://docs.expo.dev/versions/v58.0.0/sdk/ui/) | use | yes | [2026-12-12](https://www.npmjs.com/package/@expo/ui) | Use SwiftUI and Compose controls for menus, switches and pickers. |
| [number-flow-react-native](https://github.com/Rednegniw/number-flow-react-native) | use | yes | [2026-08-19](https://www.npmjs.com/package/number-flow-react-native) | Roll digits and slide separators. Format with Intl. |
| [react-native-animated-numbers](https://github.com/heyman333/react-native-animated-numbers) | avoid | yes | [2024-11-15](https://www.npmjs.com/package/react-native-animated-numbers) | Prefer number-flow-react-native. |
| [react-native-enriched](https://github.com/software-mansion/react-native-enriched-html) | maybe | no | [2026-06-16](https://www.npmjs.com/package/react-native-enriched) | Edit rich text. |
| [react-native-streamdown](https://github.com/software-mansion-labs/react-native-streamdown) | maybe | yes | [2026-09-04](https://www.npmjs.com/package/react-native-streamdown) | Stream markdown into chat. Check line stability. |
| [react-native-keyboard-controller](https://github.com/kirillzyusko/react-native-keyboard-controller) | use | yes | [2026-12-12](https://www.npmjs.com/package/react-native-keyboard-controller) | Move the composer with KeyboardStickyView. Use KeyboardAwareScrollView for forms. |
| [react-native-teleport](https://github.com/kirillzyusko/react-native-teleport) | maybe | no | [2026-11-25](https://www.npmjs.com/package/react-native-teleport) | Move a stateful player between containers. |
| [expo-image](https://docs.expo.dev/versions/v58.0.0/sdk/image/) | use | yes | [2026-12-09](https://www.npmjs.com/package/expo-image) | Use blurhash, recyclingKey and skipOnCacheHit. |
| [@nandorojo/galeria](https://github.com/nandorojo/galeria) | use | no | [2026-10-12](https://www.npmjs.com/package/@nandorojo/galeria) | Zoom a photo into a viewer. Pinch or pan to close. |
| [react-native-fast-image](https://github.com/DylanVann/react-native-fast-image) | avoid | no | [2026-11-02](https://www.npmjs.com/package/react-native-fast-image) | Use expo-image. |
| [victory-native](https://github.com/FormidableLabs/victory-native-xl) | use | yes | [2026-12-01](https://www.npmjs.com/package/victory-native) | Scrub and animate Skia charts. |
| [react-native-graph](https://github.com/margelo/react-native-graph) | use | yes | [2026-08-24](https://www.npmjs.com/package/react-native-graph) | Scrub a single price line. |
| [react-native-wagmi-charts](https://github.com/coinjar/react-native-wagmi-charts) | maybe | yes | [2026-09-04](https://www.npmjs.com/package/react-native-wagmi-charts) | Draw candles. Profile long SVG paths. |
| [@react-three/fiber](https://github.com/pmndrs/react-three-fiber) | maybe | yes | [2026-10-14](https://www.npmjs.com/package/@react-three/fiber) | Render a turntable or globe. |
| [expo-gl](https://docs.expo.dev/versions/v58.0.0/sdk/gl-view/) | maybe | yes | [2026-12-09](https://www.npmjs.com/package/expo-gl) | Support an existing OpenGL scene. |
| [expo-three](https://github.com/expo/expo-three) | avoid | yes | [2024-07-28](https://www.npmjs.com/package/expo-three) | Prefer React Three Fiber. |
| [react-native-filament](https://github.com/margelo/react-native-filament) | maybe | no | [2026-05-27](https://www.npmjs.com/package/react-native-filament) | Render native 3D scenes. |
| [react-native-wgpu](https://github.com/wcandillon/react-native-webgpu) | maybe | no | [2026-07-08](https://www.npmjs.com/package/react-native-wgpu) | Run GPU compute for cloth or fluids. |
| [typegpu](https://github.com/software-mansion/TypeGPU) | maybe | no | [2026-11-26](https://www.npmjs.com/package/typegpu) | Write typed WebGPU shaders. |
| [expo-mesh-gradient](https://docs.expo.dev/versions/v58.0.0/sdk/mesh-gradient/) | maybe | yes | [2026-12-09](https://www.npmjs.com/package/expo-mesh-gradient) | Draw a mesh. Move to Skia for animated fields. |
| [expo-linear-gradient](https://docs.expo.dev/versions/v58.0.0/sdk/linear-gradient/) | maybe | yes | [2026-12-09](https://www.npmjs.com/package/expo-linear-gradient) | Add a legibility scrim or a skeleton sheen. |
| [react-native-svg](https://github.com/software-mansion/react-native-svg) | use | yes | [2026-11-30](https://www.npmjs.com/package/react-native-svg) | Trace short paths, rings and checkmarks. |
| [pressto](https://github.com/enzomanuelmangano/pressto) | use | yes | [2026-11-04](https://www.npmjs.com/package/pressto) | Give buttons immediate pressed feedback. |
| [sonner-native](https://github.com/gunnartorfis/sonner-native) | maybe | yes | [2026-12-08](https://www.npmjs.com/package/sonner-native) | Stack dismissible toasts. Restyle to the app. |
| [burnt](https://github.com/nandorojo/burnt) | maybe | no | [2025-03-10](https://www.npmjs.com/package/burnt) | Stale. Reserve for an existing native HUD. |
| [zeego](https://github.com/nandorojo/zeego) | maybe | no | [2025-03-21](https://www.npmjs.com/package/zeego) | Stale. Try Link.Menu or @expo/ui first. |
| [react-native-ios-context-menu](https://github.com/dominicstop/react-native-ios-context-menu) | avoid | no | [2025-09-28](https://www.npmjs.com/package/react-native-ios-context-menu) | Use Link.Preview. |
| [expo-symbols](https://docs.expo.dev/versions/v58.0.0/sdk/symbols/) | use | yes | [2026-12-09](https://www.npmjs.com/package/expo-symbols) | Animate changes to system symbols. |
| [react-native-sortables](https://github.com/MatiPl01/react-native-sortables) | use | yes | [2026-09-26](https://www.npmjs.com/package/react-native-sortables) | Reorder a grid or list with a live gap. |
| [react-native-reorderable-list](https://github.com/omahili/react-native-reorderable-list) | maybe | yes | [2026-11-01](https://www.npmjs.com/package/react-native-reorderable-list) | Reorder a simple vertical list. |
| [react-native-draggable-flatlist](https://github.com/computerjazz/react-native-draggable-flatlist) | avoid | yes | [2025-05-06](https://www.npmjs.com/package/react-native-draggable-flatlist) | Use react-native-sortables. |
| [react-native-reanimated-carousel](https://github.com/dohooo/react-native-reanimated-carousel) | maybe | yes | [2026-11-10](https://www.npmjs.com/package/react-native-reanimated-carousel) | Customise a card stack beyond the presets. |
| [react-native-pager-view](https://github.com/callstack/react-native-pager-view) | use | yes | [2026-11-16](https://www.npmjs.com/package/react-native-pager-view) | Page through a sequence with native physics. |
| [react-native-fast-confetti](https://github.com/AlirezaHadjar/react-native-fast-confetti) | maybe | yes | [2026-07-17](https://www.npmjs.com/package/react-native-fast-confetti) | Reserve particles for rare milestones. |
| [react-native-confetti-cannon](https://github.com/VincentCATILLON/react-native-confetti-cannon) | avoid | yes | [2021-03-03](https://www.npmjs.com/package/react-native-confetti-cannon) | Skip the JS-thread effect. |
| [react-native-shimmer-placeholder](https://github.com/tomzaku/react-native-shimmer-placeholder) | avoid | yes | [2022-08-09](https://www.npmjs.com/package/react-native-shimmer-placeholder) | Use a Reanimated or Skia sheen. |
| [react-native-vision-camera](https://github.com/margelo/react-native-vision-camera) | use | no | [2026-11-25](https://www.npmjs.com/package/react-native-vision-camera) | Process camera frames live. |
| [expo-camera](https://docs.expo.dev/versions/v58.0.0/sdk/camera/) | use | yes | [2026-12-12](https://www.npmjs.com/package/expo-camera) | Capture a photo or scan a code. |
| [expo-video](https://docs.expo.dev/versions/v58.0.0/sdk/video/) | use | yes | [2026-12-09](https://www.npmjs.com/package/expo-video) | Play video. |
| [expo-sensors](https://docs.expo.dev/versions/v58.0.0/sdk/sensors/) | use | yes | [2026-12-09](https://www.npmjs.com/package/expo-sensors) | Follow tilt with a moving reflection. |
| [expo-widgets](https://docs.expo.dev/versions/v58.0.0/sdk/widgets/) | use | no | [2026-12-12](https://www.npmjs.com/package/expo-widgets) | Build widgets or iOS Live Activities with Expo UI. |
| [voltra](https://github.com/callstackincubator/voltra) | maybe | no | [2026-12-14](https://www.npmjs.com/package/voltra) | Write widget layouts with React Native style props. |
| [react-native-widget-extension](https://github.com/bndkt/react-native-widget-extension) | maybe | no | [2026-05-25](https://www.npmjs.com/package/react-native-widget-extension) | Keep for existing custom widget extensions. |
| [@bacons/apple-targets](https://github.com/EvanBacon/expo-apple-targets) | use | no | [2026-07-17](https://www.npmjs.com/package/@bacons/apple-targets) | Control WidgetKit directly with SwiftUI. |
| [expo-live-activity](https://github.com/software-mansion-labs/expo-live-activity) | avoid | no | [2025-11-18](https://www.npmjs.com/package/expo-live-activity) | Archived. Start with expo-widgets or Voltra. |
| [react-native-android-widget](https://github.com/sAleksovski/react-native-android-widget) | maybe | no | [2026-12-04](https://www.npmjs.com/package/react-native-android-widget) | Consider for Android-only widgets. |
| [react-native-tab-view](https://github.com/react-navigation/react-navigation/tree/main/packages/react-native-tab-view) | maybe | yes | [2026-11-15](https://www.npmjs.com/package/react-native-tab-view) | Customise top tabs. |
| [react-native-bottom-tabs](https://github.com/callstack/react-native-bottom-tabs) | maybe | no | [2026-11-25](https://www.npmjs.com/package/react-native-bottom-tabs) | Consider for React Navigation outside Expo Router. |
| [react-native-screens](https://github.com/software-mansion/react-native-screens) | use | yes | [2026-12-04](https://www.npmjs.com/package/react-native-screens) | Use native stacks. Test predictive back on the installed version. |
| [react-native-safe-area-context](https://github.com/AppAndFlow/react-native-safe-area-context) | use | yes | [2026-11-03](https://www.npmjs.com/package/react-native-safe-area-context) | Handle top, bottom and side insets. |
| [react-native-edge-to-edge](https://github.com/zoontek/react-native-edge-to-edge) | maybe | no | [2026-09-14](https://www.npmjs.com/package/react-native-edge-to-edge) | Only for extra edge-to-edge configuration. |
| [react-native-image-colors](https://github.com/osamaqarem/react-native-image-colors) | maybe | no | [2026-12-02](https://www.npmjs.com/package/react-native-image-colors) | Tint the player from its album art. |
| [@react-native-masked-view/masked-view](https://github.com/react-native-masked-view/masked-view) | maybe | yes | [2024-11-04](https://www.npmjs.com/package/@react-native-masked-view/masked-view) | Reveal text or mask a gradient. |
| [react-native-skia-gesture](https://github.com/enzomanuelmangano/react-native-skia-gesture) | maybe | yes | [2025-05-27](https://www.npmjs.com/package/react-native-skia-gesture) | Handle touches inside a Skia canvas. |
| [react-native-vector-image](https://github.com/oblador/react-native-vector-image) | maybe | no | [2026-03-24](https://www.npmjs.com/package/react-native-vector-image) | Render static vector icons. |
| [react-native-unistyles](https://github.com/jpudysz/react-native-unistyles) | maybe | no | [2026-12-08](https://www.npmjs.com/package/react-native-unistyles) | Consider for dynamic styles in a dev build. |
| [uniwind](https://github.com/uni-stack/uniwind) | maybe | yes | [2026-12-07](https://www.npmjs.com/package/uniwind) | Apply project tokens with utility classes. |
| [react-native-css](https://github.com/nativewind/react-native-css) | maybe | yes | [2026-04-09](https://www.npmjs.com/package/react-native-css) | Use with existing CSS-based styles. |
| [expo-speech-recognition](https://github.com/jamsch/expo-speech-recognition) | maybe | no | [2026-12-06](https://www.npmjs.com/package/expo-speech-recognition) | Drive an orb from speech volume. |
| [@react-native-ai/apple](https://github.com/callstackincubator/ai) | maybe | no | [2026-11-11](https://www.npmjs.com/package/@react-native-ai/apple) | Build an on-device Apple AI surface. |

## Recipe sources and what you may copy
| Source | What | Licence line |
|---|---|---|
| Enzo Manuel Mangano, Reactiive demos (https://github.com/enzomanuelmangano/demos, https://reactiive.io) | 110 animation demos. The React Native app lives in `.legacy/` | **Proprietary licence** despite the "open source" label. You may adapt a demo into an app you are building. **Never copy it into this skill**, never redistribute or port it for redistribution |
| Enzo's libraries (`pressto`, `react-native-skia-gesture`) | packages | MIT: install them |
| Animate React Native, Catalin Miron (https://www.animatereactnative.com) | 153 animations and 11 shared-element transitions | Free: previews of all and source for 13. Pro $79.99 one-time covers your own and client apps. Study the previews freely. Paste only what a licence you hold allows, and never into this skill |
| William Candillon, "Can it be done in React Native?" (https://github.com/wcandillon/can-it-be-done-in-react-native) | classic iOS interactions rebuilt | MIT, but the code uses old Reanimated APIs: take the mechanics, rewrite in Reanimated 4 |
| Beto Moedano (https://github.com/betomoedano/expo-ui-playground) | Expo and `@expo/ui` examples | No licence file: ideas only |
| Software Mansion docs and skills (https://github.com/software-mansion-labs/skills) | Reanimated 4, Gesture Handler 3, Skia patterns | Reanimated is MIT. Follow the skill for API use |

The general rules on licences are in [techniques/libraries.md](../techniques/libraries.md).
