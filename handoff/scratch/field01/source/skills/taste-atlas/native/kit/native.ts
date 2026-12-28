// Dress the system's own navigation in the theme. This is the first choice for sheets, headers and tabs; the drawn versions in
// this folder are for what the system cannot do.
//   <Stack.Screen name="book" options={sheetOptions(theme)} />
//   <Stack.Screen name="log" options={{ title: "Log", ...headerOptions(theme) }} />
import type { Theme } from "./theme";

/** The native form sheet: real detents, keyboard handling, swipe to close, stacked look and glass, none of it ours. */
export const sheetOptions = (t: Theme, detents: number[] | "fitToContents" = "fitToContents") => ({
  presentation: "formSheet" as const,
  sheetAllowedDetents: detents,
  sheetGrabberVisible: true,
  // On iOS 26 and later a floating sheet follows the corner of the phone. Only override that when the theme is square.
  ...(t.radius.sheet === 0 && { sheetCornerRadius: 0 }),
  headerShown: false,
  contentStyle: { backgroundColor: t.colour.sheet },
});

/** The native large title in the theme's face. Use <Screen title> when the title is part of the artwork. */
export const headerOptions = (t: Theme) => ({
  headerLargeTitle: true,
  headerLargeTitleStyle: { fontFamily: t.type.title.fontFamily, fontSize: Math.min(t.type.title.size, 40), color: t.colour.ink },
  headerTitleStyle: { fontFamily: t.type.heading.fontFamily, color: t.colour.ink },
  headerTintColor: t.colour.actionText,
  headerShadowVisible: false,
  contentStyle: { backgroundColor: t.colour.page },
});

/** For expo-router's NativeTabs. */
export const tabOptions = (t: Theme) => ({ tintColor: t.colour.actionText, labelStyle: { fontFamily: t.type.note.fontFamily } });
