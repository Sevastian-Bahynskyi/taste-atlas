// On the web, React Native Skia needs CanvasKit (WebAssembly) loaded before any demo module runs, so the router starts after it.
import { LoadSkiaWeb } from "@shopify/react-native-skia/lib/module/web";

LoadSkiaWeb({ locateFile: (file: string) => `${process.env.EXPO_PUBLIC_LAB_BASE_URL ?? ""}/${file}` }).then(() => require("expo-router/entry"));
