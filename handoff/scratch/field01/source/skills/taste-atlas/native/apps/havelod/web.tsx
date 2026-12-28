// The app in a web page. The address says what to show: ?me=aase&room=page&open=table&pour=1&top=12 (see Look in App.tsx).
// It tells the page around it how the garden is doing, and the page may ask it to start again.
import { registerRootComponent } from "expo";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaInsetsContext, SafeAreaProvider } from "react-native-safe-area-context";
import { Havelod, type Look, MemoryStack } from "./App";
import { dryBeds, onTable } from "./model";
import type { Place } from "./nav";
import { hour, useGarden } from "./store";

const ask = Object.fromEntries(new URLSearchParams(location.search)) as Look & { open?: string; bed?: string; pour?: string; top?: string };
const first = { name: ask.open ?? (ask.me ? "garden" : "join"), bed: ask.bed ?? "glass" } as Place;

addEventListener("message", ({ data, origin }) => { if (origin === location.origin && typeof data?.havelodHour === "string") hour.at = data.havelodHour; });

function Report() {
  const { garden, me } = useGarden();
  useEffect(() => {
    const last = garden.diary[0];
    parent.postMessage({ havelod: { me, dry: dryBeds(garden).length, things: onTable(garden).length, last: last && { id: last.id, by: last.by, text: last.text } } }, location.origin);
  }, [garden, me]);
  return null;
}

registerRootComponent(() => (
  <GestureHandlerRootView style={{ flex: 1 }}>
    <SafeAreaProvider>
      <SafeAreaInsetsContext.Provider value={{ top: Number(ask.top ?? 10), bottom: 10, left: 0, right: 0 }}>
        <Havelod look={ask}><Report /><MemoryStack first={first} pouring={!!ask.pour} trying={!!ask.try} /></Havelod>
      </SafeAreaInsetsContext.Provider>
    </SafeAreaProvider>
  </GestureHandlerRootView>
));
