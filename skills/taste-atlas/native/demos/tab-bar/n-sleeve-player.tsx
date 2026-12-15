import * as Haptics from "expo-haptics";
import { memo, useEffect, useState, type ReactElement } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";

export const meta = {
  id: "n-sleeve-player",
  name: "Record sleeve to Now Playing",
  element: "tab-bar",
  feel: "The sleeve stays in your hand as the small player leaves the tab bar. Drag down to file it away while the track keeps time.",
  when: "A persistent media accessory. Silent playback simulation. Use NativeTabs.BottomAccessory on supported iOS tabs.",
  deps: [
    "react-native-svg",
    "react-native-gesture-handler",
    "react-native-reanimated",
    "react-native-worklets",
    "expo-haptics",
  ],
  credit:
    "Mini player https://www.youtube.com/watch?v=LT__1hbRf74 and https://docs.expo.dev/router/advanced/native-tabs/",
};

const cuts = [
  { title: "After Rain", artist: "Haru Vale", length: 234, paper: "#ffc875", ink: "#bd3421", wash: "#4c241a" },
  { title: "Blue Hour", artist: "First Light", length: 268, paper: "#598bef", ink: "#c8f3fb", wash: "#122e55" },
  { title: "Night Ferry", artist: "Juno Quay", length: 318, paper: "#c3edc6", ink: "#135746", wash: "#123932" },
  { title: "Sideways", artist: "Studio Aki", length: 202, paper: "#452a63", ink: "#ff9867", wash: "#301c44" },
  { title: "Slow Drift", artist: "Anemone", length: 357, paper: "#f39fa4", ink: "#362142", wash: "#521933" },
  { title: "Copper Sun", artist: "Dawn Index", length: 247, paper: "#ec4829", ink: "#ffe08f", wash: "#5b231c" },
];
const Sleeve = memo(function Sleeve({ i }: { i: number }): ReactElement {
  const { paper, ink } = cuts[i];
  return (
    <Svg width="100%" height="100%" viewBox="0 0 240 240">
      <Rect width={240} height={240} fill={paper} />
      <G rotation={i * 47 - 24} origin="120,120">
        <Circle cx="120" cy="120" r="95" fill={ink} />
        {Array.from({ length: 22 }, (_, k) => {
          const offset = (k - 11) * 8;
          const span = Math.sqrt(95 * 95 - offset * offset);
          const bend = span * (i % 2 ? 0.34 : 0.53);
          return (
            <Path
              key={k}
              d={`M${120 - span} ${120 + offset}q${span * 0.35} ${bend} ${span} 0t${span} 0`}
              fill="none"
              stroke={paper}
              strokeWidth={2 + (k % 3)}
            />
          );
        })}
        <Circle cx={120} cy={120} r={25 + i * 2} fill={paper} />
        <Circle cx={120} cy={120} r={7} fill={ink} />
      </G>
      <Path d="M12 14H43M12 18H33M12 22H37M196 221H228M209 225H228" stroke={ink} strokeWidth={2} />
    </Svg>
  );
});
function stamp(n: number): string {
  return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
}
function Toggle({
  playing,
  onPress,
  big = false,
}: {
  playing: boolean;
  onPress: () => void;
  big?: boolean;
}): ReactElement {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={playing ? "Pause" : "Play"}
      style={[s.transport, big && { backgroundColor: "white", borderRadius: 38, width: 76, height: 76 }]}
    >
      <Svg width={big ? 32 : 22} height={big ? 32 : 22} viewBox="0 0 24 24">
        <Path fill={big ? "black" : "white"} d={playing ? "M5 3H10V21H5ZM14 3H19V21H14Z" : "M5 2L22 12L5 22Z"} />
      </Svg>
    </Pressable>
  );
}

export default function SleevePlayer(): ReactElement {
  const { width, height, fontScale } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [seconds, setSeconds] = useState(69);
  const [playing, setPlaying] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [side, setSide] = useState(0);
  const track = cuts[index];
  const p = useSharedValue(0);
  const start = useSharedValue(0);
  const travel = Math.max(150, height - top - bottom - 156);
  const cover = Math.min(width - 56, Math.max(92, travel - 182));
  const topEdge = top + 62;
  const bottomEdge = bottom + 74;
  const compactY = height - bottomEdge - 70;
  const choose = (i: number): void => {
    setIndex((i + cuts.length) % cuts.length);
    setSeconds(0);
    setPlaying(true);
  };
  useEffect(() => {
    if (!playing) return;
    if (seconds >= track.length) {
      setPlaying(false);
      return;
    }
    const tick = setTimeout(() => setSeconds((n) => n + 1), 1000);
    return () => clearTimeout(tick);
  }, [playing, seconds, track.length]);
  const toggle = (): void => {
    if (seconds >= track.length) setSeconds(0);
    setPlaying(!playing);
  };
  const commit = (next: boolean): void => {
    if (next !== expanded) void Haptics.selectionAsync();
    setExpanded(next);
  };
  const settle = (next: boolean, velocity = 0): void => {
    "worklet";
    p.value = withSpring(next ? 1 : 0, { duration: 450, dampingRatio: 0.9, velocity, overshootClamping: true });
    scheduleOnRN(commit, next);
  };
  const pan = usePanGesture({
    activeOffsetY: [-7, 7],
    onActivate: () => {
      start.value = p.value;
    },
    onUpdate: (e) => {
      if (!reduced) p.value = Math.min(1, Math.max(0, start.value - e.translationY / travel));
    },
    onDeactivate: (e) => {
      const v = -e.velocityY / travel;
      settle(
        e.canceled ? start.value > 0.5 : start.value - e.translationY / travel + v * 0.499 > 0.5,
        e.canceled ? 0 : v,
      );
    },
  });
  const shell = useAnimatedStyle(() => ({
    top: compactY * (1 - p.value),
    left: 14 * (1 - p.value),
    width: width - 28 * (1 - p.value),
    height: 70 + (height - 70) * p.value,
    borderRadius: 22 * (1 - p.value),
  }));
  const art = useAnimatedStyle(() => ({
    left: 10 + ((width - cover) / 2 - 10) * p.value,
    top: 10 + (topEdge - 10) * p.value,
    width: 50 + (cover - 50) * p.value,
    height: 50 + (cover - 50) * p.value,
    borderRadius: 6 + 6 * p.value,
  }));
  const title = useAnimatedStyle(() => ({
    top: 13 + (topEdge + cover + 18 - 13) * p.value + Math.sin(Math.PI * p.value) * 36,
    left: 72 - 44 * p.value,
    right: 60 - 32 * p.value,
    transform: [{ scale: 1 + 0.45 * p.value }],
  }));
  const small = useAnimatedStyle(() => ({ opacity: Math.max(0, 1 - p.value * 4) }));
  const full = useAnimatedStyle(() => ({ opacity: interpolate(p.value, [0.6, 1], [0, 1], "clamp") }));
  return (
    <View style={{ flex: 1, backgroundColor: "#080808" }}>
      <ScrollView
        style={{ marginBottom: bottomEdge + 82 }}
        accessibilityElementsHidden={expanded}
        importantForAccessibility={expanded ? "no-hide-descendants" : "auto"}
        contentContainerStyle={{ paddingTop: top + 58, paddingBottom: 22, paddingHorizontal: 22 }}
      >
        <Text style={s.kicker}>PRIVATE PRESS / VOL. 06</Text>
        <Text numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.5} style={s.heading}>
          Late shifts
        </Text>
        <View
          style={{
            flexDirection: "row",
            height: Math.min(203, width * 0.48),
            marginBottom: 26,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {[2, 1, 0].map((n) => (
            <View
              key={n}
              style={[
                s.jacket,
                { width: width * 0.4, left: width * (0.03 + n * 0.21), transform: [{ rotate: (n - 1) * 11 + "deg" }] },
              ]}
            >
              <Sleeve i={n + side * 3} />
            </View>
          ))}
        </View>
        {cuts.map(
          (song, i) =>
            Math.floor(i / 3) === side && (
              <Pressable
                key={song.title}
                onPress={() => choose(i)}
                accessibilityRole="button"
                accessibilityState={{ selected: i === index }}
                style={[s.row, fontScale > 1.55 && { flexDirection: "column", alignItems: "flex-start" }]}
              >
                <Text style={s.sub}>0{i + 1}</Text>
                <View style={fontScale > 1.55 ? {} : { flex: 1 }}>
                  <Text style={[s.name, index === i && { color: "#51e690" }]}>{song.title}</Text>
                  <Text style={s.sub}>{song.artist}</Text>
                </View>
                <Text style={s.sub}>{stamp(song.length)}</Text>
              </Pressable>
            ),
        )}
      </ScrollView>
      <View
        style={[s.tabs, { bottom: bottom + 9 }]}
        accessibilityElementsHidden={expanded}
        importantForAccessibility={expanded ? "no-hide-descendants" : "auto"}
      >
        {["Side A", "Side B"].map((item, i) => (
          <Pressable
            key={item}
            onPress={() => setSide(i)}
            accessibilityRole="tab"
            accessibilityState={{ selected: i === side }}
            style={[s.tab, side === i && { backgroundColor: "#343434" }]}
          >
            <Text style={s.name} maxFontSizeMultiplier={1.3}>
              {item}
            </Text>
          </Pressable>
        ))}
      </View>
      <GestureDetector gesture={pan}>
        <Animated.View
          style={[s.player, shell, { backgroundColor: track.wash }]}
          accessibilityViewIsModal={expanded}
          onAccessibilityEscape={() => settle(false)}
        >
          <Animated.View style={[s.cover, art]}>
            <Sleeve i={index} />
          </Animated.View>
          <Animated.View style={[s.label, title]} pointerEvents="none">
            <Text maxFontSizeMultiplier={1.12} numberOfLines={1} adjustsFontSizeToFit style={s.name}>
              {track.title}
            </Text>
            <Text maxFontSizeMultiplier={1.12} numberOfLines={1} adjustsFontSizeToFit style={s.sub}>
              {track.artist}
            </Text>
          </Animated.View>
          <Animated.View
            style={[s.mini, small]}
            pointerEvents={expanded ? "none" : "auto"}
            accessibilityElementsHidden={expanded}
          >
            <Pressable
              style={{ flex: 1 }}
              accessibilityRole="button"
              accessibilityActions={[{ name: "activate", label: "Expand player" }]}
              onAccessibilityAction={() => settle(true)}
              accessibilityLabel={"Expand " + track.title}
              onPress={() => settle(true)}
            />
            <Toggle playing={playing} onPress={toggle} />
          </Animated.View>
          <Animated.View
            style={[StyleSheet.absoluteFill, full]}
            pointerEvents={expanded ? "auto" : "none"}
            accessibilityElementsHidden={!expanded}
          >
            <Pressable
              onPress={() => settle(false)}
              accessibilityRole="button"
              accessibilityActions={[{ name: "activate", label: "Collapse player" }]}
              onAccessibilityAction={() => settle(false)}
              accessibilityLabel="Collapse player"
              style={[s.handle, { top: top + 6 }]}
            >
              <View style={{ width: 44, height: 5, borderRadius: 4, backgroundColor: "#ffffff88" }} />
            </Pressable>
            <View style={[s.controls, { top: topEdge + cover + 86 }]}>
              <View style={s.progress}>
                <View
                  style={{
                    width: ((seconds / track.length) * 100 + "%") as `${number}%`,
                    backgroundColor: "white",
                    height: 4,
                  }}
                />
              </View>
              <View style={{ flexDirection: "row", justifyContent: "space-between", marginVertical: 6 }}>
                <Text style={s.sub} maxFontSizeMultiplier={1.2}>
                  {stamp(seconds)}
                </Text>
                <Text style={s.sub} maxFontSizeMultiplier={1.2}>
                  {stamp(track.length)}
                </Text>
              </View>
              <View style={s.buttons}>
                <Pressable
                  style={s.transport}
                  accessibilityRole="button"
                  accessibilityLabel="Previous"
                  onPress={() => choose(index - 1)}
                >
                  <Svg width={28} height={28} viewBox="0 0 24 24">
                    <Path fill="white" d="M3 3H6V21H3ZM6 12L21 3V21Z" />
                  </Svg>
                </Pressable>
                <Toggle playing={playing} onPress={toggle} big />
                <Pressable
                  style={s.transport}
                  accessibilityRole="button"
                  accessibilityLabel="Next"
                  onPress={() => choose(index + 1)}
                >
                  <Svg width={28} height={28} viewBox="0 0 24 24">
                    <Path fill="white" d="M21 3H18V21H21ZM18 12L3 3V21Z" />
                  </Svg>
                </Pressable>
              </View>
            </View>
          </Animated.View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}
const s = StyleSheet.create({
  heading: { fontSize: 43, fontWeight: "800", letterSpacing: -1.6, color: "white", marginTop: 8, marginBottom: 22 },
  kicker: { fontSize: 12, letterSpacing: 2, color: "#b3b3b3", fontWeight: "600" },
  jacket: {
    position: "absolute",
    aspectRatio: 1,
    borderRadius: 5,
    overflow: "hidden",
    boxShadow: "0px 4px 20px #00000066",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: "#353535",
    paddingVertical: 12,
  },
  name: { fontSize: 18, fontWeight: "700", color: "white" },
  sub: { fontSize: 15, color: "#d1d1d1", marginTop: 3, fontVariant: ["tabular-nums"] },
  tabs: {
    position: "absolute",
    alignSelf: "center",
    flexDirection: "row",
    padding: 4,
    borderRadius: 30,
    backgroundColor: "#171717",
  },
  tab: { minHeight: 46, paddingHorizontal: 25, alignItems: "center", justifyContent: "center", borderRadius: 25 },
  player: { position: "absolute", overflow: "hidden" },
  cover: { position: "absolute", overflow: "hidden" },
  label: { position: "absolute", transformOrigin: "top left" },
  mini: { position: "absolute", left: 0, right: 9, top: 0, height: 70, flexDirection: "row", alignItems: "center" },
  transport: { width: 50, height: 50, alignItems: "center", justifyContent: "center" },
  handle: { position: "absolute", height: 44, width: "100%", alignItems: "center", justifyContent: "center" },
  controls: { position: "absolute", left: 28, right: 28 },
  progress: { height: 4, backgroundColor: "#fff3", borderRadius: 4, overflow: "hidden" },
  buttons: { flexDirection: "row", marginTop: 16, alignItems: "center", justifyContent: "space-evenly" },
});
