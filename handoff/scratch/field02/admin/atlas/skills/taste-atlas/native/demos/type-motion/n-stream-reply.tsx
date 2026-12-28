// Streaming reply: an assistant's answer arrives word by word; each new word fades up from faint instead of popping, the
// paragraph stays one selectable text that wraps normally, the bubble grows smoothly, and Stop turns into the reply's actions.
import * as Haptics from "expo-haptics";
import { type ComponentRef, useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, LinearTransition } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export const meta = {
  id: "n-stream-reply",
  name: "Streaming reply where words fade up",
  element: "type-motion",
  feel: "The answer types itself in, each fresh word rising from faint to full ink over a quarter second, the bubble easing taller as lines arrive; Stop becomes Copy and Retry when it ends",
  when: "AI chat, live transcripts, anything that writes text in front of you; a fade per word reads calmer than a hard pop",
  deps: ["react-native-reanimated", "expo-haptics"],
  credit: "Claude and ChatGPT apps",
};

const REPLY = "For Lviv in January, plan for −5 to 0 °C, wet snow and icy cobbles.\n\nBoots with real grip matter more than a heavy coat: the old town is steep and the stones ice over by evening. Layer a thin wool base under a sweater, and bring a hat that covers your ears.\n\nCafés are warm, so a coat you can take off easily beats a long padded one. Pack a small umbrella for the sleet.";
const TOKENS = REPLY.match(/\S+\s*|\n+/g) ?? [];
const FADE = 260;
const page = "#f5f4ef", ink = "#1f1e1b", clay = "#c96442";

export default function StreamReply() {
  const insets = useSafeAreaInsets();
  const [arrived, setArrived] = useState<number[]>([]); // arrival time of each token
  const [now, setNow] = useState(Date.now());
  const [state, setState] = useState<"streaming" | "stopped" | "done">("streaming");
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);

  const start = () => {
    setArrived([]); setState("streaming");
    clearInterval(timer.current);
    timer.current = setInterval(() => {
      const t = Date.now();
      setNow(t);
      setArrived((a) => {
        if (a.length >= TOKENS.length) { clearInterval(timer.current); setState("done"); return a; }
        return Math.random() < 0.8 ? [...a, t] : a; // uneven pace, like a real stream
      });
    }, 45);
  };
  useEffect(() => { start(); return () => clearInterval(timer.current); }, []);
  useEffect(() => {
    // keep the clock running while words are still fading, including the last ones after the stream ends
    const id = setInterval(() => setNow(Date.now()), 32);
    const end = state === "streaming" ? undefined : setTimeout(() => clearInterval(id), FADE + 50);
    return () => { clearInterval(id); clearTimeout(end); };
  }, [state]);

  const stop = () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); clearInterval(timer.current); setState("stopped"); };

  return (
    <View style={{ flex: 1, backgroundColor: page }}>
      <ScrollView ref={scroll} onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })} contentContainerStyle={{ paddingTop: insets.top + 64, paddingHorizontal: 18, paddingBottom: 120 + insets.bottom }}>
        <View style={s.user}><Text style={s.userText}>What should I pack for Lviv in January? Three days, mostly walking.</Text></View>
        <Animated.View layout={LinearTransition.duration(180)} style={s.reply}>
          <Text style={s.replyText} selectable>
            {TOKENS.slice(0, arrived.length).map((tok, i) => {
              const k = Math.min(1, (now - arrived[i]) / FADE);
              return <Text key={i} style={{ opacity: 0.15 + 0.85 * k }}>{tok}</Text>;
            })}
            {state === "streaming" && <Text style={{ color: clay }}>▍</Text>}
          </Text>
        </Animated.View>
        {state !== "streaming" && (
          <Animated.View entering={FadeIn.duration(250)} style={s.actions}>
            {state === "stopped" && <Text style={s.stoppedNote}>Stopped</Text>}
            {["Copy", "Retry"].map((a) => (
              <Pressable key={a} onPress={() => { Haptics.selectionAsync(); if (a === "Retry") start(); }} style={s.action} accessibilityRole="button"><Text maxFontSizeMultiplier={1.35} style={s.actionText}>{a}</Text></Pressable>
            ))}
          </Animated.View>
        )}
      </ScrollView>
      <View style={[s.composer, { paddingBottom: insets.bottom + 8 }]}>
        <View style={s.field}><Text style={s.placeholder}>Reply…</Text></View>
        {state === "streaming" && (
          <Animated.View entering={FadeIn}>
            <Pressable onPress={stop} style={s.stop} accessibilityRole="button" accessibilityLabel="Stop the reply"><View style={s.square} /></Pressable>
          </Animated.View>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  user: { alignSelf: "flex-end", maxWidth: "82%", backgroundColor: "#e8e4da", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10, borderCurve: "continuous" },
  userText: { color: ink, fontSize: 16, lineHeight: 22 },
  reply: { marginTop: 22, paddingHorizontal: 2 },
  replyText: { color: ink, fontSize: 17, lineHeight: 26, fontFamily: "ui-serif" },
  actions: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 14 },
  stoppedNote: { color: "#1f1e1b80", fontSize: 13, marginRight: 4 },
  action: { paddingHorizontal: 14, height: 34, borderRadius: 17, borderWidth: StyleSheet.hairlineWidth, borderColor: "#1f1e1b40", justifyContent: "center" },
  actionText: { color: ink, fontSize: 14, fontWeight: "500" },
  composer: { position: "absolute", left: 0, right: 0, bottom: 0, flexDirection: "row", gap: 10, alignItems: "center", paddingHorizontal: 14, paddingTop: 10, backgroundColor: page },
  field: { flex: 1, height: 46, borderRadius: 23, backgroundColor: "#fff", justifyContent: "center", paddingHorizontal: 16, borderWidth: StyleSheet.hairlineWidth, borderColor: "#1f1e1b26" },
  placeholder: { color: "#1f1e1b66", fontSize: 16 },
  stop: { width: 46, height: 46, borderRadius: 23, backgroundColor: ink, alignItems: "center", justifyContent: "center" },
  square: { width: 14, height: 14, borderRadius: 3, backgroundColor: page },
});
