// Havelod (../skills/taste-atlas/native/apps/havelod), a finished app on the kit. Open /havelod. For a script or a quick look:
// /havelod?me=aase&show=offline&appearance=dark&text=2 (show: loading, empty, error, offline, failing). &phone=1 adds an iPhone's safe areas.
import { router, Stack, useGlobalSearchParams } from "expo-router";
import { type ReactNode, useMemo } from "react";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";
import { sheetOptions, useTheme } from "../../../../skills/taste-atlas/native/kit";
import { Havelod, type Look } from "../../../../skills/taste-atlas/native/apps/havelod/App";
import { NavProvider, type Place } from "../../../../skills/taste-atlas/native/apps/havelod/nav";

export default function HavelodLayout() {
  const { phone, ...look } = useGlobalSearchParams<Look & { phone?: string }>();
  return (
    <PhoneInsets on={!!phone}>
      <Stack.Screen options={{ headerShown: false }} />
      <Havelod look={look}><Screens /></Havelod>
    </PhoneInsets>
  );
}

function Screens() {
  const t = useTheme();
  const { me, show, appearance, text, phone } = useGlobalSearchParams<Look & { phone?: string }>();
  const nav = useMemo(() => {
    const look = Object.fromEntries(Object.entries({ me, show, appearance, text, phone }).filter(([, v]) => v));
    return {
      go: (to: Place) => (to.name === "garden" ? router.dismissTo({ pathname: "/havelod", params: look }) : router.push({ pathname: "/havelod/[place]", params: { ...look, place: to.name, ...("bed" in to && { bed: to.bed }) } })),
      back: () => router.back(),
    };
  }, [me, show, appearance, text, phone]);
  return (
    <NavProvider value={nav}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.colour.page } }}>
        <Stack.Screen name="[place]" options={({ route }) => ((route.params as { place?: string })?.place === "put" ? sheetOptions(t, [0.9, 1]) : {})} />
      </Stack>
    </NavProvider>
  );
}

function PhoneInsets({ on, children }: { on: boolean; children: ReactNode }) {
  if (!on) return children;
  return <SafeAreaInsetsContext.Provider value={{ top: 59, bottom: 34, left: 0, right: 0 }}>{children}</SafeAreaInsetsContext.Provider>;
}
