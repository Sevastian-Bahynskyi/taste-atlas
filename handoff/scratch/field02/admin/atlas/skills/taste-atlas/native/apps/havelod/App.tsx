// The app without a router: providers, the list of screens, and a small stack in memory for the website.
// The lab wraps the same <Havelod> around expo-router instead (native-lab/src/app/havelod).
import { type ReactNode, useCallback, useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeIn, FadeOut, SlideInDown, SlideInRight, SlideOutDown, SlideOutRight, useReducedMotion } from "react-native-reanimated";
import { SafeAreaInsetsContext, useSafeAreaInsets } from "react-native-safe-area-context";
import { ThemeProvider, ToastProvider, useTheme } from "../../kit";
import { NavProvider, type Place } from "./nav";
import { Bed } from "./screens/Bed";
import { Diary } from "./screens/Diary";
import { Garden } from "./screens/Garden";
import { Join } from "./screens/Join";
import { Put } from "./screens/Put";
import { Ripe } from "./screens/Ripe";
import { Table } from "./screens/Table";
import { Turns } from "./screens/Turns";
import { You } from "./screens/You";
import { GardenProvider, type Phase, type Signal } from "./store";
import { voksdug } from "./theme";

/** Everything a script or a page may ask for in the address: ?me=aase&show=offline&appearance=dark&text=2 */
export type Look = { me?: string; show?: string; appearance?: string; text?: string; room?: string; /** Shows the switches for no signal and failed sending in the settings. */ try?: string };

export function Havelod({ look = {}, children }: { look?: Look; children: ReactNode }) {
  const { me, show, appearance, text, room } = look;
  const signal: Signal = show === "offline" ? "none" : show === "failing" ? "failing" : "good";
  const phase: Phase = show === "loading" ? "loading" : show === "error" ? "failed" : "ready";
  return (
    <ThemeProvider spec={voksdug} appearance={appearance === "dark" || appearance === "light" ? appearance : undefined} previewTextScale={text ? Number(text) : undefined}>
      <GardenProvider key={`${show}${me}`} me={me} empty={show === "empty"} signal={signal} phase={phase} room={room}>
        <Lifted>{children}</Lifted>
      </GardenProvider>
    </ThemeProvider>
  );
}

/** The kit's toast sits at the bottom edge. Here the bottom edge is where the red button is, so the toast gets a taller inset. */
function Lifted({ children }: { children: ReactNode }) {
  const real = useSafeAreaInsets();
  return (
    <SafeAreaInsetsContext.Provider value={{ ...real, bottom: Math.max(real.bottom, 12) + 74 }}>
      <ToastProvider><SafeAreaInsetsContext.Provider value={real}>{children}</SafeAreaInsetsContext.Provider></ToastProvider>
    </SafeAreaInsetsContext.Provider>
  );
}

export function screen(place: Place, pouring = false) {
  switch (place.name) {
    case "garden": return <Garden startPouring={pouring} />;
    case "join": return <Join />;
    case "ripe": return <Ripe />;
    case "bed": return <Bed id={place.bed} />;
    case "turns": return <Turns />;
    case "table": return <Table thing={place.thing} />;
    case "put": return <Put />;
    case "diary": return <Diary />;
    case "you": return <You />;
  }
}

export function MemoryStack({ first, pouring, trying }: { first: Place; pouring?: boolean; trying?: boolean }) {
  const t = useTheme();
  const reduced = useReducedMotion();
  const [stack, setStack] = useState<Place[]>(first.name === "garden" || first.name === "join" ? [first] : [{ name: "garden" }, first]);
  const go = useCallback((to: Place) => setStack((s) => (to.name === "garden" ? [to] : [...s, to])), []);
  const back = useCallback(() => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s)), []);
  const nav = useMemo(() => ({ go, back, trying }), [go, back, trying]);
  return (
    <NavProvider value={nav}>
      <View style={{ flex: 1, overflow: "hidden", backgroundColor: t.colour.page }}>
        {stack.map((place, i) => {
          const up = place.name === "put", covered = i < stack.length - 1;
          return (
            <Animated.View
              key={`${i}${place.name}`}
              entering={i === 0 ? undefined : reduced ? FadeIn.duration(120) : up ? SlideInDown.duration(320) : SlideInRight.duration(300)}
              exiting={reduced ? FadeOut.duration(100) : up ? SlideOutDown.duration(240) : SlideOutRight.duration(240)}
              aria-hidden={covered}
              style={[StyleSheet.absoluteFill, { backgroundColor: t.colour.page, pointerEvents: covered ? "none" : "auto" }]}
            >
              {screen(place, pouring && i === 0)}
            </Animated.View>
          );
        })}
      </View>
    </NavProvider>
  );
}
