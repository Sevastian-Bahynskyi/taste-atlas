// Wallet stack: passes overlap so each shows its top strip; tap one and it rises to the top while the rest tuck into a pile at
// the bottom. Drag the open pass down, or tap the pile, to put it back. Apple Wallet's model, for any set of cards.
import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Rect } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";

export const meta = {
  id: "n-wallet-stack",
  name: "Wallet stack: a pass rises, the rest tuck away",
  element: "cards-galleries",
  feel: "Each pass shows its top strip; tap one and it lifts to the top as the others sink into a pile, drag it down and it settles back into the stack",
  when: "a handful of cards someone switches between: passes, tickets, accounts, loyalty cards, saved places",
  deps: ["react-native-reanimated", "react-native-gesture-handler", "react-native-svg", "expo-haptics"],
  credit: "Apple Wallet",
};

type Pass = { key: string; bg: string; fg: string; title: string; kicker: string; big: string; lines: [string, string][]; note: string };
const PASSES: Pass[] = [
  { key: "metro", bg: "#2346d6", fg: "#fff", title: "Kyiv Metro", kicker: "MONTHLY · ZONES A–C", big: "M", lines: [["Valid until", "31 Jan"], ["Rides", "Unlimited"]], note: "Hold near the barrier reader" },
  { key: "flight", bg: "#f2ede3", fg: "#16130f", title: "KBP → LIS", kicker: "BOARDING PASS · TP 1272", big: "14A", lines: [["Gate", "B12"], ["Boards", "06:40"]], note: "Show at security and the gate" },
  { key: "coffee", bg: "#5b3423", fg: "#f6e7d4", title: "Klub Kawy", kicker: "STAMP CARD", big: "5/8", lines: [["Next", "8th cup free"], ["Since", "Oct 2026"]], note: "Scan at the till before you pay" },
  { key: "library", bg: "#244f3c", fg: "#eaf2e6", title: "City Library", kicker: "READER CARD · 0042 7719", big: "3", lines: [["Books due", "Fri 19 Dec"], ["Branch", "Podil"]], note: "Scan at the self-service desk" },
  { key: "studio", bg: "#e7c1b3", fg: "#2a1712", title: "Studio Forma", kicker: "CLASS PASS", big: "6", lines: [["Classes left", "6 of 10"], ["Expires", "Mar 2027"]], note: "Check in at the front desk" },
];

const spring = { dampingRatio: 0.86, duration: 520 };
// passes are fixed-size objects (as in Wallet), so their text does not grow with Dynamic Type; the screen text does

export default function WalletStack() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(-1);
  const drag = useSharedValue(0);
  const W = width - 32, CARD = Math.round(W / 1.586);
  const TOP = insets.top + 132, STEP = 64;
  const PILE = height - insets.bottom - 64;

  const select = (i: number) => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setOpen(i); };
  const close = () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft); setOpen(-1); };

  const pan = usePanGesture({
    enabled: open >= 0,
    activeOffsetY: [-8, 8],
    onUpdate: (e) => { drag.value = e.translationY > 0 ? e.translationY : e.translationY / 6; }, // rubber band upward
    onDeactivate: (e) => {
      if (e.translationY > 120 || e.velocityY > 900) scheduleOnRN(close);
      drag.value = withSpring(0, spring);
    },
  });

  const detail = useAnimatedStyle(() => ({ opacity: withTiming(open >= 0 ? 1 - Math.min(drag.value / 160, 1) : 0, { duration: open >= 0 ? 260 : 120 }) }));

  return (
    <View style={{ flex: 1, backgroundColor: "#0f0f11" }}>
      <View style={{ paddingTop: insets.top + 56, paddingHorizontal: 20 }}>
        <Text maxFontSizeMultiplier={1.15} style={s.h1}>Passes</Text>
        <Text maxFontSizeMultiplier={1.35} style={s.sub}>{open < 0 ? "5 passes · tap one to open it" : "Drag down or tap the pile to close"}</Text>
      </View>

      {open >= 0 && (
        <Animated.View style={[{ position: "absolute", top: TOP + CARD + 28, left: 16, right: 16, alignItems: "center" }, detail]}>
          <QR seed={open} size={Math.min(176, PILE - (TOP + CARD + 28) - 120)} />
          <Text style={s.note}>{PASSES[open].note}</Text>
        </Animated.View>
      )}

      {PASSES.map((p, i) => {
        const others = PASSES.map((_, j) => j).filter((j) => j !== open);
        const target = open < 0 ? TOP + i * STEP : i === open ? TOP : PILE + others.indexOf(i) * 7;
        return (
          <PassCard key={p.key} pass={p} i={i} W={W} H={CARD} target={target} isOpen={i === open} anyOpen={open >= 0}
            pileIndex={others.indexOf(i)} drag={drag} pan={pan} reduced={!!reduced}
            onPress={() => (open < 0 ? select(i) : i === open ? undefined : close())} />
        );
      })}
    </View>
  );
}

function PassCard({ pass, i, W, H, target, isOpen, anyOpen, pileIndex, drag, pan, reduced, onPress }: {
  pass: Pass; i: number; W: number; H: number; target: number; isOpen: boolean; anyOpen: boolean; pileIndex: number;
  drag: { value: number }; pan: ReturnType<typeof usePanGesture>; reduced: boolean; onPress: () => void;
}) {
  const y = useSharedValue(target);
  const scale = useSharedValue(1);
  useEffect(() => {
    const delay = anyOpen && !isOpen ? pileIndex * 30 : isOpen ? 0 : i * 25; // the pile and the restack ripple, the chosen one leads
    y.value = reduced ? withTiming(target, { duration: 1 }) : withDelay(delay, withSpring(target, spring));
    scale.value = withSpring(anyOpen && !isOpen ? 0.92 - pileIndex * 0.015 : 1, spring);
  }, [target, anyOpen, isOpen]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value + (isOpen ? drag.value : 0) }, { scale: scale.value * (isOpen ? interpolate(drag.value, [0, 300], [1, 0.96], "clamp") : 1) }],
    zIndex: isOpen ? 100 : anyOpen ? 50 - pileIndex : i,
  }));

  const card = (
    <Animated.View style={[s.card, { width: W, height: H, backgroundColor: pass.bg }, style]}>
      <Pressable onPress={onPress} style={{ flex: 1, padding: 18 }} accessibilityRole="button" accessibilityLabel={`${pass.title}, ${pass.kicker.toLowerCase()}`}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
          <View>
            <Text maxFontSizeMultiplier={1} style={[s.title, { color: pass.fg }]}>{pass.title}</Text>
            <Text maxFontSizeMultiplier={1} style={[s.kicker, { color: pass.fg }]}>{pass.kicker}</Text>
          </View>
          <Text maxFontSizeMultiplier={1} style={[s.big, { color: pass.fg }]}>{pass.big}</Text>
        </View>
        <View style={{ flex: 1 }} />
        {pass.key === "coffee" && (
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
            {Array.from({ length: 8 }, (_, k) => (
              <View key={k} style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderColor: pass.fg, backgroundColor: k < 5 ? pass.fg : "transparent", opacity: k < 5 ? 0.9 : 0.5 }} />
            ))}
          </View>
        )}
        <View style={{ flexDirection: "row", gap: 28 }}>
          {pass.lines.map(([k, v]) => (
            <View key={k}>
              <Text maxFontSizeMultiplier={1} style={[s.lineKey, { color: pass.fg }]}>{k}</Text>
              <Text maxFontSizeMultiplier={1} style={[s.lineVal, { color: pass.fg }]}>{v}</Text>
            </View>
          ))}
        </View>
      </Pressable>
    </Animated.View>
  );
  return isOpen ? <GestureDetector gesture={pan}>{card}</GestureDetector> : card;
}

// A stand-in code: a seeded grid with the three finder squares, drawn so the detail view reads as a scannable pass
function QR({ seed, size }: { seed: number; size: number }) {
  const n = 25, c = size / n;
  let r = seed * 9301 + 49297;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  const finder = (x: number, y: number) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
  const cells: [number, number][] = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!finder(x, y) && rnd() > 0.52) cells.push([x, y]);
  const eye = (x: number, y: number) => [
    <Rect key={`a${x}${y}`} x={x * c} y={y * c} width={7 * c} height={7 * c} fill="#111" />,
    <Rect key={`b${x}${y}`} x={(x + 1) * c} y={(y + 1) * c} width={5 * c} height={5 * c} fill="#fff" />,
    <Rect key={`c${x}${y}`} x={(x + 2) * c} y={(y + 2) * c} width={3 * c} height={3 * c} fill="#111" />,
  ];
  return (
    <View style={{ backgroundColor: "#fff", padding: 14, borderRadius: 16, borderCurve: "continuous" }}>
      <Svg width={size} height={size}>
        {cells.map(([x, y]) => <Rect key={`${x}-${y}`} x={x * c} y={y * c} width={c + 0.3} height={c + 0.3} fill="#111" />)}
        {eye(0, 0)}{eye(n - 7, 0)}{eye(0, n - 7)}
      </Svg>
    </View>
  );
}

const s = StyleSheet.create({
  h1: { color: "#fff", fontSize: 34, fontWeight: "700", letterSpacing: -0.5 },
  sub: { color: "#8e8e93", fontSize: 15, marginTop: 4 },
  card: { position: "absolute", left: 16, top: 0, borderRadius: 18, borderCurve: "continuous", overflow: "hidden", boxShadow: "0 -1px 0 rgba(255,255,255,0.08) inset, 0 10px 30px rgba(0,0,0,0.45)" },
  title: { fontSize: 20, fontWeight: "700", letterSpacing: -0.3 },
  kicker: { fontSize: 11, fontWeight: "600", letterSpacing: 0.8, opacity: 0.75, marginTop: 3 },
  big: { fontSize: 30, fontWeight: "700", letterSpacing: -0.5, fontVariant: ["tabular-nums"] },
  lineKey: { fontSize: 11, opacity: 0.7, textTransform: "uppercase", letterSpacing: 0.6 },
  lineVal: { fontSize: 17, fontWeight: "600", marginTop: 2 },
  note: { color: "#c7c7cc", fontSize: 15, marginTop: 14 },
});
