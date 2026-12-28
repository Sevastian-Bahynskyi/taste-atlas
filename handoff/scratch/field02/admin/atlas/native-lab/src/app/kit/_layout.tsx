// The starter kit (../skills/taste-atlas/native/kit) running as a small app. Open /kit. The look is in the address so a script
// can capture each one: /kit?theme=Buoy&appearance=Dark&text=Large, and on the web &phone=1 adds an iPhone's safe areas.
import { Stack, useGlobalSearchParams } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";
import { sheetOptions, ThemeProvider, ToastProvider, useTheme } from "../../../../skills/taste-atlas/native/kit";
import type { Look } from "../../../../skills/taste-atlas/native/kit/example/Parts";
import { buoy } from "../../../../skills/taste-atlas/native/kit/themes/buoy";
import { logbook } from "../../../../skills/taste-atlas/native/kit/themes/logbook";
import { regatta } from "../../../../skills/taste-atlas/native/kit/themes/regatta";

const specs = { Regatta: regatta, Buoy: buoy, Logbook: logbook };

export default function KitLayout() {
  const { theme = "Regatta", appearance, text, phone } = useGlobalSearchParams<Partial<Look> & { phone?: string }>();
  return (
    <PhoneInsets on={!!phone}>
      <Stack.Screen options={{ headerShown: false }} />
      <ThemeProvider
        key={theme}
        spec={specs[theme] ?? regatta}
        appearance={appearance && (appearance === "Dark" ? "dark" : "light")}
        previewTextScale={text === "Large" ? 2 : undefined}
      >
        <ToastProvider><Screens /></ToastProvider>
      </ThemeProvider>
    </PhoneInsets>
  );
}

function Screens() {
  const t = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.colour.page } }}>
      <Stack.Screen name="book" options={sheetOptions(t, [0.85, 1])} />
    </Stack>
  );
}

function PhoneInsets({ on, children }: { on: boolean; children: ReactNode }) {
  if (!on) return children;
  return <SafeAreaInsetsContext.Provider value={{ top: 59, bottom: 34, left: 0, right: 0 }}>{children}</SafeAreaInsetsContext.Provider>;
}
