// In a browser Skia is CanvasKit, 8 MB of WebAssembly: loaded once, and only for a demo that draws with it.
import { LoadSkiaWeb } from "@shopify/react-native-skia/lib/module/web";

let ready: Promise<void> | undefined;
export const skia = (): Promise<void> =>
  (ready ??= LoadSkiaWeb({ locateFile: (file: string) => `${process.env.EXPO_PUBLIC_LAB_BASE_URL ?? ""}/${file}` }));
