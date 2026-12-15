// Drag to reorder: press and hold a row and it lifts (a little larger, a soft shadow, a firm tick); drag it and the other rows
// part to open a gap where it will land, ticking at each slot; let go and it settles into the gap.
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedReaction, useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

export const meta = {
  id: "n-drag-reorder",
  name: "Hold, lift and drag to reorder",
  element: "lists-sections",
  feel: "Hold a row and it lifts off the page with a firm tick; as you drag, the other rows slide apart to show where it will land and tick at each slot; release and it drops into the gap",
  when: "short lists whose order means something: a route's stops, a playlist, priorities, a packing list",
  deps: ["react-native-reanimated", "react-native-gesture-handler", "expo-haptics"],
  credit: "Apple Reminders and Music up-next; William Candillon's reorderable list",
};

const H = 68; // fixed row height keeps the slot maths simple, so row text is capped at 1.3× (measure rows if it must grow)
const STOPS = [
  { id: "a", name: "Lychakiv Cemetery", note: "Opens 09:00 · 1 h" },
  { id: "b", name: "Lviv Coffee Mine", note: "Breakfast · 40 min" },
  { id: "c", name: "Armenian Cathedral", note: "Quiet before 11:00" },
  { id: "d", name: "Rynok Square", note: "Climb the town hall tower" },
  { id: "e", name: "Dzyga Gallery", note: "Concrete Lyric show" },
  { id: "f", name: "High Castle", note: "Sunset at 16:11" },
];
const ink = "#1e1b16", paper = "#f7f3ec", olive = "#55602f";

export default function DragReorder() {
  const insets = useSafeAreaInsets();
  const order = useSharedValue<Record<string, number>>(Object.fromEntries(STOPS.map((s, i) => [s.id, i])));
  const [list, setList] = useState(STOPS.map((s) => s.id));
  const settle = (o: Record<string, number>) => setList(Object.keys(o).sort((a, b) => o[a] - o[b]));

  return (
    <View style={{ flex: 1, backgroundColor: paper, paddingTop: insets.top + 56 }}>
      <Text maxFontSizeMultiplier={1.35} style={s.kicker}>SATURDAY IN LVIV</Text>
      <Text maxFontSizeMultiplier={1.15} style={s.h1}>Your route</Text>
      <Text maxFontSizeMultiplier={1.35} style={s.sub}>Hold a stop and drag it to change the order. Walking time updates.</Text>
      <View style={{ height: STOPS.length * H, marginTop: 16 }}>
        {STOPS.map((st, i) => <Row key={st.id} id={st.id} start={i} name={st.name} note={st.note} order={order} onDrop={settle} />)}
      </View>
      <Text style={s.total}>{list.map((id) => STOPS.find((s) => s.id === id)!.name.split(" ")[0]).join(" → ")}</Text>
      <Text style={s.walk}>About {(4.2 + list.reduce((acc, id, i) => acc + Math.abs(STOPS.findIndex((s) => s.id === id) - i) * 0.35, 0)).toFixed(1)} km on foot</Text>
    </View>
  );
}

function Row({ id, start, name, note, order, onDrop }: { id: string; start: number; name: string; note: string; order: SharedValue<Record<string, number>>; onDrop: (o: Record<string, number>) => void }) {
  const lifted = useSharedValue(0);
  const y = useSharedValue(start * H);
  const startY = useSharedValue(0);
  const active = useSharedValue(false);
  const spring = { dampingRatio: 0.85, duration: 380 };

  // rows that aren't held follow their slot in the shared order
  useAnimatedReaction(() => order.value[id], (slot, prev) => {
    if (slot !== prev && !active.value) y.value = withSpring(slot * H, spring);
  });
  const firm = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  const tick = () => Haptics.selectionAsync();
  const drop = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

  const pan = usePanGesture({
    activateAfterLongPress: 260,
    onActivate: () => { active.value = true; startY.value = y.value; lifted.value = withSpring(1, spring); scheduleOnRN(firm); },
    onUpdate: (e) => {
      const n = Object.keys(order.value).length;
      y.value = Math.max(-H * 0.3, Math.min((n - 1) * H + H * 0.3, startY.value + e.translationY));
      const to = Math.max(0, Math.min(n - 1, Math.round(y.value / H)));
      const from = order.value[id];
      if (to !== from) {
        const next = { ...order.value };
        for (const k in next) {
          if (k === id) next[k] = to;
          else if (from < to && next[k] > from && next[k] <= to) next[k] -= 1;
          else if (from > to && next[k] < from && next[k] >= to) next[k] += 1;
        }
        order.value = next;
        scheduleOnRN(tick);
      }
    },
    onFinalize: () => {
      if (!active.value) return;
      active.value = false;
      lifted.value = withSpring(0, spring);
      y.value = withSpring(order.value[id] * H, spring);
      scheduleOnRN(drop);
      scheduleOnRN(onDrop, order.value);
    },
  });

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }, { scale: 1 + lifted.value * 0.03 }],
    zIndex: active.value ? 10 : 0,
    boxShadow: `0 ${lifted.value * 12}px ${lifted.value * 28}px rgba(30,27,22,${lifted.value * 0.18})`,
    backgroundColor: lifted.value > 0.01 ? "#fffdf9" : paper,
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[s.row, style]} accessible accessibilityLabel={`${name}, ${note}`} accessibilityHint="Hold and drag to reorder"
        accessibilityActions={[{ name: "up", label: "Move up" }, { name: "down", label: "Move down" }]}
        onAccessibilityAction={(e) => {
          const o = { ...order.value }, from = o[id], to = from + (e.nativeEvent.actionName === "up" ? -1 : 1);
          const other = Object.keys(o).find((k) => o[k] === to);
          if (!other) return;
          o[other] = from; o[id] = to; order.value = o; y.value = withSpring(to * H); onDrop(o);
        }}>
        <Text maxFontSizeMultiplier={1.35} style={s.num}><Slot id={id} start={start} order={order} /></Text>
        <View style={{ flex: 1 }}>
          <Text maxFontSizeMultiplier={1.3} numberOfLines={1} style={s.name}>{name}</Text>
          <Text maxFontSizeMultiplier={1.3} numberOfLines={1} style={s.note}>{note}</Text>
        </View>
        <Text style={s.grip} accessibilityElementsHidden>≡</Text>
      </Animated.View>
    </GestureDetector>
  );
}

// the stop number follows the live order, so the list reads correctly mid-drag
function Slot({ id, start, order }: { id: string; start: number; order: SharedValue<Record<string, number>> }) {
  const [n, setN] = useState(start + 1);
  useAnimatedReaction(() => order.value[id], (v, p) => { if (v !== p) scheduleOnRN(setN, v + 1); });
  return <>{n}</>;
}

const s = StyleSheet.create({
  kicker: { color: olive, fontSize: 13, fontWeight: "700", letterSpacing: 1, marginHorizontal: 20 },
  h1: { color: ink, fontSize: 34, fontWeight: "700", letterSpacing: -0.6, marginHorizontal: 20 },
  sub: { color: "#1e1b1699", fontSize: 15, marginHorizontal: 20, marginTop: 4 },
  row: { position: "absolute", left: 12, right: 12, height: H - 6, borderRadius: 16, flexDirection: "row", alignItems: "center", paddingHorizontal: 14, gap: 14, borderCurve: "continuous" },
  num: { width: 26, color: olive, fontSize: 20, fontWeight: "700", fontVariant: ["tabular-nums"], fontFamily: "ui-serif" },
  name: { color: ink, fontSize: 17, fontWeight: "600" },
  note: { color: "#1e1b1699", fontSize: 14, marginTop: 1 },
  grip: { color: "#1e1b1655", fontSize: 22 },
  total: { color: ink, fontSize: 14, marginHorizontal: 20, marginTop: 18, lineHeight: 20 },
  walk: { color: olive, fontSize: 15, fontWeight: "600", marginHorizontal: 20, marginTop: 6, fontVariant: ["tabular-nums"] },
});
