// Swipe actions with a commit point: drag a row left and Archive grows out of the edge; past the line it takes the whole row with
// a firm tick, and letting go archives it (the rows below close the gap). Drag right to pin. An undo bar waits for four seconds.
import * as Haptics from "expo-haptics";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { GestureDetector, ScrollView, usePanGesture } from "react-native-gesture-handler";
import Animated, { Extrapolation, FadeOut, LinearTransition, SlideInDown, SlideOutDown, interpolate, useAnimatedReaction, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

export const meta = {
  id: "n-swipe-actions",
  name: "Swipe to archive with a commit point and undo",
  element: "lists-sections",
  feel: "The action grows out of the edge as you drag; past the line it fills the row with a firm tick, release and the row slides away while the list closes the gap",
  when: "inboxes, tasks and feeds where one action is done to many rows (archive, done, pin)",
  deps: ["react-native-reanimated", "react-native-gesture-handler", "expo-haptics"],
  credit: "Apple Mail; Superhuman",
};

type Mail = { id: number; from: string; subject: string; preview: string; time: string; unread?: boolean };
const MAIL: Mail[] = [
  { id: 1, from: "Olena from Nova Poshta", subject: "Your parcel is at branch 14", preview: "Pick it up by Friday with code 5521. The branch is open until 21:00.", time: "09:41", unread: true },
  { id: 2, from: "Marta Shevchuk", subject: "Re: kitchen tiles", preview: "The terracotta ones arrived. I'm keeping two boxes back in case we crack one.", time: "08:15", unread: true },
  { id: 3, from: "Monobank", subject: "December statement", preview: "Spent €1,284 across 61 payments. Groceries were your biggest category.", time: "Yesterday" },
  { id: 4, from: "Andrii Bondar", subject: "Saturday climb", preview: "Forecast looks clear after ten. Meet at the gym at 9:30 and drive together?", time: "Yesterday" },
  { id: 5, from: "Lviv Coffee Manufacture", subject: "Beans for January", preview: "A washed Ethiopian and a Colombian decaf that doesn't taste like one.", time: "Mon" },
  { id: 6, from: "Dr. Iryna Koval", subject: "Appointment moved to 16:20", preview: "Same room, second floor. Bring the previous scan if you have it.", time: "Mon" },
  { id: 7, from: "GitHub", subject: "[atlas] 3 new comments", preview: "sevastian commented on #212: the shader picks look right on a phone now.", time: "Sun" },
  { id: 8, from: "Taras Melnyk", subject: "Photos from the wedding", preview: "Finally sorted them. The link expires in a week, download what you like.", time: "Sat" },
];

const ink = "#141414", sub = "#6e6e73", page = "#ffffff", line = "#e5e5ea", archive = "#1f7a55", pin = "#e0a21b";

export default function SwipeActions() {
  const insets = useSafeAreaInsets();
  const [mail, setMail] = useState(MAIL);
  const [pinned, setPinned] = useState<number[]>([]);
  const [undo, setUndo] = useState<{ m: Mail; at: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const archiveRow = (m: Mail) => {
    setMail((xs) => xs.filter((x) => x.id !== m.id));
    setUndo({ m, at: MAIL.findIndex((x) => x.id === m.id) });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setUndo(null), 4000);
  };
  const restore = () => {
    if (!undo) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setMail((xs) => [...xs, undo.m].sort((a, b) => MAIL.indexOf(MAIL.find((x) => x.id === a.id)!) - MAIL.indexOf(MAIL.find((x) => x.id === b.id)!)));
    setUndo(null);
  };
  const togglePin = (id: number) => setPinned((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <View style={{ flex: 1, backgroundColor: page }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 56, paddingBottom: insets.bottom + 90 }}>
        <Text maxFontSizeMultiplier={1.15} style={s.h1}>Inbox</Text>
        <Text maxFontSizeMultiplier={1.35} style={s.hint}>Swipe left to archive, right to pin</Text>
        {mail.map((m) => (
          <Animated.View key={m.id} layout={LinearTransition.springify().dampingRatio(0.9).duration(380)} exiting={FadeOut.duration(120)}>
            <Row m={m} pinned={pinned.includes(m.id)} onArchive={() => archiveRow(m)} onPin={() => togglePin(m.id)} />
          </Animated.View>
        ))}
      </ScrollView>
      {undo && (
        <Animated.View entering={SlideInDown.springify().dampingRatio(0.85)} exiting={SlideOutDown.duration(180)} style={[s.undo, { bottom: insets.bottom + 12 }]}>
          <Text style={s.undoText} numberOfLines={1}>Archived “{undo.m.subject}”</Text>
          <Pressable onPress={restore} hitSlop={12} accessibilityRole="button"><Text maxFontSizeMultiplier={1.35} style={s.undoBtn}>Undo</Text></Pressable>
        </Animated.View>
      )}
    </View>
  );
}

function Row({ m, pinned, onArchive, onPin }: { m: Mail; pinned: boolean; onArchive: () => void; onPin: () => void }) {
  const { width } = useWindowDimensions();
  const x = useSharedValue(0);
  const COMMIT = width * 0.5, PIN = 88;

  const firm = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  const soft = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  const pinDone = () => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); onPin(); };
  // one tick each time the drag crosses a commit line, in either direction
  useAnimatedReaction(() => (x.value < -COMMIT ? -1 : x.value > PIN ? 1 : 0), (now, before) => {
    if (before !== null && now !== before) scheduleOnRN(now === 0 ? soft : firm);
  });

  const pan = usePanGesture({
    activeOffsetX: [-14, 14],
    failOffsetY: [-10, 10],
    onUpdate: (e) => { x.value = e.translationX > 0 ? Math.min(e.translationX, PIN + (e.translationX - PIN) * 0.25) : e.translationX; },
    onDeactivate: (e) => {
      if (x.value < -COMMIT || (e.velocityX < -1400 && x.value < -60)) {
        x.value = withTiming(-width, { duration: 200 }, () => scheduleOnRN(onArchive));
      } else {
        if (x.value > PIN) scheduleOnRN(pinDone);
        x.value = withSpring(0, { dampingRatio: 0.8, duration: 420 });
      }
    },
  });

  const row = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const leftBg = useAnimatedStyle(() => ({ opacity: x.value < 0 ? 1 : 0 }));
  const rightBg = useAnimatedStyle(() => ({ opacity: x.value > 0 ? 1 : 0 }));
  const archLabel = useAnimatedStyle(() => ({
    // the label rides the row's trailing edge; past the commit line it grows a little to say "the whole row goes"
    transform: [{ translateX: Math.min(0, x.value + 96) }, { scale: withSpring(x.value < -COMMIT ? 1.12 : 1, { dampingRatio: 0.6, duration: 260 }) }],
    opacity: interpolate(-x.value, [16, 60], [0, 1], Extrapolation.CLAMP),
  }));
  const pinLabel = useAnimatedStyle(() => ({
    opacity: interpolate(x.value, [16, 60], [0, 1], Extrapolation.CLAMP),
    transform: [{ scale: x.value > PIN ? withSpring(1.12) : withSpring(1) }],
  }));

  return (
    <View>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: archive, alignItems: "flex-end", justifyContent: "center", paddingRight: 24 }, leftBg]}>
        <Animated.Text maxFontSizeMultiplier={1.35} style={[s.action, archLabel]}>Archive</Animated.Text>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: pin, justifyContent: "center", paddingLeft: 24 }, rightBg]}>
        <Animated.Text maxFontSizeMultiplier={1.35} style={[s.action, { color: ink }, pinLabel]}>{pinned ? "Unpin" : "Pin"}</Animated.Text>
      </Animated.View>
      <GestureDetector gesture={pan}>
        <Animated.View style={[s.row, row]} accessible accessibilityLabel={`${m.from}. ${m.subject}. ${m.preview}`}
          accessibilityActions={[{ name: "archive", label: "Archive" }, { name: "pin", label: pinned ? "Unpin" : "Pin" }]}
          onAccessibilityAction={(e) => (e.nativeEvent.actionName === "archive" ? onArchive() : onPin())}>
          <View style={{ flexDirection: "row", alignItems: "baseline", gap: 8 }}>
            <Text style={[s.from, m.unread && { fontWeight: "700" }]} numberOfLines={1}>{m.from}</Text>
            {pinned && <Text maxFontSizeMultiplier={1.35} style={s.pinned}>PINNED</Text>}
            <Text maxFontSizeMultiplier={1.35} style={s.time}>{m.time}</Text>
          </View>
          <Text style={[s.subject, m.unread && { fontWeight: "600" }]} numberOfLines={1}>{m.subject}</Text>
          <Text style={s.preview} numberOfLines={2}>{m.preview}</Text>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const s = StyleSheet.create({
  h1: { fontSize: 34, fontWeight: "700", color: ink, marginHorizontal: 20, letterSpacing: -0.5 },
  hint: { fontSize: 15, color: sub, marginHorizontal: 20, marginTop: 2, marginBottom: 12 },
  row: { backgroundColor: page, paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: line },
  from: { flex: 1, fontSize: 16, color: ink, fontWeight: "500" },
  pinned: { fontSize: 11, fontWeight: "700", letterSpacing: 0.8, color: "#a3700a" },
  time: { fontSize: 14, color: sub, fontVariant: ["tabular-nums"] },
  subject: { fontSize: 15, color: ink, marginTop: 2 },
  preview: { fontSize: 15, color: sub, marginTop: 2, lineHeight: 20 },
  action: { color: "#fff", fontSize: 16, fontWeight: "700" },
  undo: { position: "absolute", left: 12, right: 12, height: 52, borderRadius: 16, borderCurve: "continuous", backgroundColor: "#1c1c1e", flexDirection: "row", alignItems: "center", paddingHorizontal: 18, gap: 12 },
  undoText: { flex: 1, color: "#fff", fontSize: 15 },
  undoBtn: { color: "#7fd4ad", fontSize: 16, fontWeight: "700" },
});
