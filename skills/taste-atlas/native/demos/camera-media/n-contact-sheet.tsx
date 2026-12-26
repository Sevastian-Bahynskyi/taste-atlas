import { memo, useRef, useState, type ComponentRef, type ReactElement } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { GestureDetector, usePanGesture, usePinchGesture, useSimultaneousGestures } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";

export const meta = {
  id: "n-contact-sheet",
  name: "Pinch a print back into its cell",
  element: "camera-media",
  feel: "An illustrated landscape leaves its exact slot. Swipe it up or pinch it smaller and it drops back into the same place.",
  when: "A photo viewer or print catalogue. Expo Go uses a measured overlay. Galeria or Reanimated 4.8 shared transitions need a development build on SDK 58.",
  deps: ["react-native-svg", "react-native-reanimated", "react-native-worklets", "react-native-gesture-handler"],
  credit: "Photo gestures https://www.youtube.com/watch?v=ShjXRDgg5tY and https://www.youtube.com/watch?v=vdQ1uYBqDbc",
};

const prints = [
  ["Red sun", "06:42", "#ffcda8", "#fff3c9", "#ce4b32", "#295560", "#082f3f"],
  ["Crossing", "08:10", "#7dacc8", "#f4e3c2", "#fff1bd", "#34617c", "#0f3547"],
  ["Salt flats", "11:55", "#eedfa9", "#fff1d2", "#e2a04f", "#a06141", "#38253d"],
  ["Cloud cover", "15:31", "#809d8d", "#eeeab8", "#fcede3", "#3b776d", "#1a3534"],
  ["Low water", "18:09", "#bc6681", "#ffb17a", "#fbde9c", "#623455", "#301d3c"],
  ["Night watch", "21:45", "#142744", "#616c9d", "#f6dfae", "#273557", "#151d30"],
];
const Print = memo(function Print({ i, big = false }: { i: number; big?: boolean }): ReactElement {
  const [, , sky, haze, sun, ridge, ink] = prints[i];
  const id = "sky" + i + (big ? "big" : "tile");
  const x = [182, 80, 170, 114, 195, 82][i];
  const y = [107, 108, 58, 136, 157, 72][i];
  const horizon = 236 - (i % 3) * 21;
  const strokes = Array.from({ length: 64 }, (_, k) => {
    const a = ((k * 117 + 19 * i) % 308) - 12;
    const b = horizon + 3 + ((k * 29) % (345 - horizon));
    return `M${a} ${b}h${((k * 71) % 57) + 6}`;
  }).join("");
  return (
    <Svg width="100%" height="100%" viewBox="0 0 280 350" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id={id} x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0" stopColor={sky} />
          <Stop offset="0.74" stopColor={haze} />
          <Stop offset="1" stopColor={sky} />
        </LinearGradient>
      </Defs>
      <Rect width={280} height={350} fill={`url(#${id})`} />
      <Circle cx={x} cy={y} r={i % 2 ? 28 : 55} fill={sun} />
      <G transform={i % 2 ? "translate(280 0) scale(-1 1)" : undefined}>
        <Path
          d="M-5 80 Q49 74 119 83 L78 85 L148 89 L22 89 L63 84 L-5 85 Z M180 130L252 126L316 134L150 136Z"
          fill={haze}
          opacity={0.5}
        />
        <G y={horizon - 225}>
          <Path
            d="M0 148L60 100L84 128L90 126L114 156L127 152L159 171L210 121L280 164V225H0Z"
            fill={ridge}
            opacity=".45"
          />
          <Path d="M0 148L60 100L84 128L65 115L66 130L54 114L37 133L45 118Z" fill={haze} opacity=".72" />
          <Path d="M0 190L32 168L70 159L107 173L114 171L159 193L209 175L280 155V225H0Z" fill={ridge} />
          <Path d="M0 169L41 182L64 201L102 208L133 225H0ZM280 188L240 197L215 215L176 225H280Z" fill={ink} />
          {Array.from({ length: 22 }, (_, j) => (
            <Path key={j} d={`M${j * 3} ${176 + j * 1.15}l4 -${(j % 7) * 2 + 9}l5 ${(j % 7) * 2 + 11}Z`} fill={ink} />
          ))}
          {i % 3 === 0 && (
            <G x={45} y={146}>
              <Path d="M3 0H10L14 49H-1ZM-2 0L6 -7L15 0Z" fill={ink} />
              <Rect x={4} y={2} width={5} height={5} fill={sun} />
            </G>
          )}
        </G>
      </G>
      <Path d={strokes} stroke={ridge} strokeWidth="1.6" opacity=".56" />
      <Path
        d={Array.from(
          { length: 15 },
          (_, j) => `M${x - 13 - (j % 3) * 6} ${horizon + 4 + j * 5}h${32 + (j % 4) * 5}`,
        ).join("")}
        stroke={sun}
        opacity=".8"
        strokeWidth="2"
      />
      <G x={i % 2 ? 179 : 76} y={horizon + 39}>
        <Path d="M-20 1H24L17 7H-12Z M-1 -48H1V3H-1Z" fill={ink} />
        <Path d="M-3 -43L-21 -3H-3ZM3 -33L18 -3H3Z" fill="#ffefc9" />
      </G>
      <Path d="M0 302L36 311L54 320L79 319L127 334L170 339L198 332L227 330L280 308V350H0Z" fill={ink} />
      <Path
        d={`M${280 - x} 58q7 -2 10 5q4 -7 11 -7m-6 -15q4 -1 7 3q3 -4 7 -4`}
        stroke={ink}
        strokeWidth={2}
        fill="none"
      />
    </Svg>
  );
});
type Frame = { i: number; x: number; y: number; side: number };
function Viewer({ item, done }: { item: Frame; done: () => void }): ReactElement {
  const { width, height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const max = Math.max(120, Math.min(width, (height - top - bottom - 140) * 0.8));
  const reduced = useReducedMotion();
  const open = useSharedValue(0);
  const drag = useSharedValue(0);
  const zoom = useSharedValue(1);
  const closing = useSharedValue(false);
  const spring = { duration: 400, dampingRatio: 0.9 };
  const dismiss = (): void => {
    "worklet";
    if (closing.value) return;
    closing.value = true;
    open.value = withSpring(0, spring, (finished) => {
      if (finished) scheduleOnRN(done);
    });
  };
  const pan = usePanGesture({
    maxPointers: 1,
    onUpdate: (e) => {
      if (!closing.value) drag.value = Math.min(0, e.translationY);
    },
    onDeactivate: (e) => {
      if (e.translationY + e.velocityY * 0.15 < -140) dismiss();
      else if (!closing.value) drag.value = withSpring(0, { ...spring, velocity: e.velocityY });
    },
  });
  const pinch = usePinchGesture({
    onUpdate: (e) => {
      if (!closing.value) zoom.value = Math.max(0.35, Math.min(1.18, e.scale));
    },
    onDeactivate: () => {
      if (zoom.value < 0.8) dismiss();
      else if (!closing.value) zoom.value = withSpring(1, spring);
    },
  });
  const gesture = useSimultaneousGestures(pan, pinch);
  const background = useAnimatedStyle(() => ({
    opacity: open.value * Math.max(0.2, 1 + drag.value / 400) * Math.min(1, zoom.value),
  }));
  const card = useAnimatedStyle(() => {
    const p = reduced ? 1 : open.value;
    const side = item.side + (max - item.side) * p;
    const scale = 1 + (zoom.value * (1 - Math.min(300, -drag.value) / 2000) - 1) * p;
    return {
      width: side,
      height: side * 1.25,
      top: item.y + (height / 2 - max * 0.625 - item.y + drag.value) * p,
      left: item.x + ((width - max) / 2 - item.x) * p,
      transform: [{ scale }],
    };
  });
  return (
    <View style={StyleSheet.absoluteFill} accessibilityViewIsModal onAccessibilityEscape={dismiss}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: "#131511" }, background]} />
      <GestureDetector gesture={gesture}>
        <Animated.View
          style={StyleSheet.absoluteFill}
          accessible
          accessibilityRole="image"
          accessibilityLabel={prints[item.i][0]}
          accessibilityActions={[{ name: "dismiss", label: "Return to prints" }]}
          onAccessibilityAction={dismiss}
          onLayout={() => {
            if (!closing.value) open.value = withSpring(1, spring);
          }}
        >
          <Animated.View style={[{ position: "absolute" }, card]}>
            <Print i={item.i} big />
          </Animated.View>
        </Animated.View>
      </GestureDetector>
      <Animated.View style={[s.viewerTop, { top: top + 7 }, background]}>
        <Pressable style={s.close} accessibilityRole="button" onPress={dismiss}>
          <Text style={s.closeLabel} maxFontSizeMultiplier={1.4}>
            Done
          </Text>
        </Pressable>
      </Animated.View>
      <Animated.View pointerEvents="none" style={[s.caption, { bottom: bottom + 15 }, background]}>
        <Text maxFontSizeMultiplier={1.3} style={s.captionText}>
          {prints[item.i][0]} / {prints[item.i][1]}
        </Text>
      </Animated.View>
    </View>
  );
}

export default function ContactSheet(): ReactElement {
  const { top, bottom } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const side = (width - 50) / 2;
  const [item, setItem] = useState<Frame | null>(null);
  const cells = useRef<(ComponentRef<typeof View> | null)[]>([]);
  return (
    <View style={{ flex: 1, backgroundColor: "#f8f3e7" }}>
      <ScrollView
        scrollEnabled={!item}
        accessibilityElementsHidden={!!item}
        importantForAccessibility={item ? "no-hide-descendants" : "auto"}
        contentContainerStyle={{ paddingHorizontal: 21, paddingTop: top + 53, paddingBottom: bottom + 24 }}
      >
        <Text style={s.tag}>Six prints</Text>
        <Text maxFontSizeMultiplier={1.4} numberOfLines={1} adjustsFontSizeToFit style={s.head}>
          Inland Sea
        </Text>
        <View style={s.grid}>
          {prints.map(([name, time], i) => (
            <Pressable
              ref={(ref) => {
                cells.current[i] = ref;
              }}
              key={name}
              accessibilityLabel={name + ", " + time}
              accessibilityHint="Open print. Swipe up or pinch to close."
              accessibilityRole="button"
              style={{ width: side, height: side * 1.25, opacity: item?.i === i ? 0 : 1 }}
              onPress={() => cells.current[i]?.measureInWindow((x, y, w) => setItem({ i, x, y, side: w }))}
            >
              <Print i={i} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
      {item && <Viewer item={item} done={() => setItem(null)} />}
    </View>
  );
}
const s = StyleSheet.create({
  head: { fontFamily: "Georgia", fontSize: 47, letterSpacing: -1.6, color: "#22271e", marginTop: 8, marginBottom: 22 },
  tag: { fontFamily: "Georgia", fontStyle: "italic", fontSize: 18, color: "#83522e" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  viewerTop: { position: "absolute", right: 20 },
  close: {
    paddingHorizontal: 15,
    minHeight: 44,
    backgroundColor: "#ffffff22",
    justifyContent: "center",
    borderRadius: 22,
  },
  closeLabel: { color: "white", fontSize: 16, fontWeight: "600" },
  caption: { position: "absolute", left: 16, right: 16, alignItems: "center" },
  captionText: { fontFamily: "Georgia", color: "#f8f3e7", fontSize: 20 },
});
