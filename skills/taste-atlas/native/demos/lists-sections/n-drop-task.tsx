import { type ReactElement, Fragment, useState, useRef } from "react";
import {
  View,
  Text,
  Pressable,
  TextInput,
  ScrollView,
  useWindowDimensions,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  useReducedMotion,
  LinearTransition,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import * as Haptics from "expo-haptics";

export const meta = {
  id: "n-drop-task",
  element: "lists-sections",
  name: "Drop a task into the day",
  feel: "Pull the plus into the running order. A gap follows your hand, then becomes an editor at the exact drop point.",
  when: "creating in a sequence where position matters",
  deps: [
    "react-native-gesture-handler",
    "react-native-reanimated",
    "react-native-worklets",
    "react-native-svg",
    "expo-haptics",
  ],
  credit: "Things Magic Plus · https://culturedcode.com/things/support/articles/2803582/",
};
const blue = "#0070e8",
  ink = "#1f252e",
  spring = { duration: 370, dampingRatio: 0.85 };
const tick = () => {
  void Haptics.selectionAsync();
};
function Task({
  title,
  i,
  gap,
  record,
}: {
  title: string;
  i: number;
  gap: SharedValue<number>;
  record: (i: number, v: number) => void;
}): ReactElement {
  const [checked, check] = useState(false);
  const move = useAnimatedStyle(() => ({
    transform: [{ translateY: withSpring(gap.value >= 0 && gap.value <= i ? 64 : 0, spring) }],
  }));
  return (
    <Animated.View onLayout={({ nativeEvent: { layout } }) => record(i, layout.y + layout.height / 2)} style={move}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        onPress={() => {
          tick();
          check(!checked);
        }}
        style={({ pressed }) => ({
          borderRadius: 13,
          borderCurve: "continuous",
          backgroundColor: pressed ? "#eff3f9" : "white",
          flexDirection: "row",
          alignItems: "center",
          gap: 15,
          minHeight: 65,
          paddingVertical: 13,
        })}
      >
        <View
          style={{
            borderRadius: 7,
            borderWidth: 2,
            borderColor: checked ? blue : "#b3bdc6",
            width: 24,
            height: 24,
            backgroundColor: checked ? blue : "white",
          }}
        >
          {checked && (
            <Svg width={20} height={20}>
              <Path d="M4 10L8 14L16 5" stroke="white" fill="none" strokeWidth={2.6} />
            </Svg>
          )}
        </View>
        <Text
          style={{
            fontSize: 19,
            flex: 1,
            color: checked ? "#707782" : ink,
            textDecorationLine: checked ? "line-through" : "none",
          }}
        >
          {title}
        </Text>
      </Pressable>
    </Animated.View>
  );
}
const initial = [
  "Pick up film at Foto C",
  "Meet Ida at the ferry",
  "Shoot the harbour baths",
  "Return the light meter",
  "Scan the negatives",
];
export default function Order(): ReactElement {
  const [rows, update] = useState(() => initial.map((title, id) => ({ title, id }))),
    [draft, write] = useState(""),
    [editor, edit] = useState(-1),
    [slot, select] = useState(-1);
  const safe = useSafeAreaInsets(),
    { fontScale } = useWindowDimensions(),
    reduce = useReducedMotion();
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const dy = useSharedValue(0),
    dx = useSharedValue(0),
    gap = useSharedValue(-1),
    centres = useSharedValue<number[]>([]),
    listY = useSharedValue(0),
    offset = useSharedValue(0);
  const margin = safe.top + 52;
  const measured = useRef<number[]>([]);
  const record = (i: number, y: number) => {
    measured.current[i] = y;
    centres.value = measured.current.slice();
  };
  function insert(i: number) {
    edit(i);
    write("");
    select(-1);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    scroll.current?.scrollTo({ y: Math.max(0, listY.value + (centres.value[i - 1] ?? 0) - 80), animated: !reduce });
  }
  function save() {
    const title = draft.trim();
    if (title) update([...rows.slice(0, editor), { title, id: rows.length }, ...rows.slice(editor)]);
    edit(-1);
  }
  const pan = usePanGesture({
    minDistance: 6,
    onActivate: () => {
      gap.value = rows.length;
      scheduleOnRN(tick);
    },
    onUpdate: (e) => {
      dx.value = e.translationX;
      dy.value = e.translationY;
      const y = e.absoluteY - margin - listY.value + offset.value;
      let to = 0;
      while (to < rows.length && (centres.value[to] ?? (to + 0.5) * 65) < y) to++;
      if (gap.value !== to) {
        gap.value = to;
        scheduleOnRN(tick);
      }
    },
    onDeactivate: (e) => {
      if (!e.canceled && gap.value >= 0) scheduleOnRN(insert, gap.value);
    },
    onFinalize: () => {
      gap.value = -1;
      dx.value = withSpring(0, spring);
      dy.value = withSpring(0, spring);
    },
  });
  const drag = useAnimatedStyle(() => ({
    transform: [
      { translateX: dx.value },
      { translateY: dy.value },
      { scale: gap.value >= 0 && !reduce ? 1.13 : 1 },
      { rotate: gap.value >= 0 && !reduce ? "12deg" : "0deg" },
    ],
  }));
  const mark = useAnimatedStyle(() => ({
    opacity: gap.value < 0 ? 0 : 1,
    transform: [
      {
        translateY: withSpring(
          gap.value === 0 ? 0 : (centres.value[gap.value - 1] ?? (gap.value - 0.5) * 65) + 32,
          spring,
        ),
      },
    ],
  }));
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, paddingTop: margin, backgroundColor: "white" }}
    >
      <ScrollView
        style={{ marginBottom: editor < 0 ? safe.bottom + 104 : 0 }}
        ref={scroll}
        keyboardShouldPersistTaps="handled"
        onScroll={(e) => {
          offset.value = e.nativeEvent.contentOffset.y;
        }}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 105 }}
      >
        <View style={{ flexDirection: "row", gap: 12, alignItems: "center", marginBottom: 15 }}>
          <Svg width={36} height={36}>
            <Path d="M18 1L23 12L35 13L26 22L28 34L18 28L7 34L9 22L1 13L13 12Z" fill="#ffbe08" />
          </Svg>
          <Text style={{ fontSize: fontScale > 1.5 ? 22 : 35, fontWeight: "700", color: ink, letterSpacing: -1 }}>
            Today
          </Text>
        </View>
        <View
          style={{
            backgroundColor: "#edf5ff",
            padding: 18,
            borderRadius: 17,
            borderCurve: "continuous",
            gap: 4,
            marginBottom: 15,
          }}
        >
          <Text style={{ color: "#1255a4", fontSize: 15, fontWeight: "600" }}>11:30, Refshaleøen</Text>
          <Text style={{ color: "#16395d", fontSize: 19, fontWeight: "600" }}>Location shoot</Text>
        </View>
        <View
          onLayout={(e) => {
            listY.value = e.nativeEvent.layout.y;
          }}
        >
          <Animated.View
            style={[
              {
                position: "absolute",
                width: "100%",
                height: 60,
                backgroundColor: "#eaf4ff",
                borderRadius: 14,
                justifyContent: "center",
                paddingLeft: 16,
              },
              mark,
            ]}
          >
            <Text maxFontSizeMultiplier={1.4} style={{ fontSize: 17, fontWeight: "600", color: blue }}>
              New task
            </Text>
          </Animated.View>
          {Array.from({ length: rows.length + 1 }, (_, i) => (
            <Fragment key={rows[i]?.id ?? "end"}>
              {i === editor && (
                <Animated.View
                  layout={LinearTransition}
                  style={{ padding: 14, backgroundColor: "#edf5ff", borderRadius: 16, gap: 8 }}
                >
                  <TextInput
                    accessibilityLabel="New task"
                    placeholder="Task name"
                    placeholderTextColor="#596774"
                    maxLength={96}
                    style={{ minHeight: 50, paddingHorizontal: 14, borderRadius: 12, backgroundColor: "#fff", borderWidth: 2, borderColor: "#1777e8", color: ink, fontSize: 19, outlineColor: "transparent" }}
                    autoFocus
                    value={draft}
                    onChangeText={write}
                    returnKeyType="done"
                    onSubmitEditing={save}
                  />
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 24 }}>
                    {["Cancel", "Add"].map((n, j) => (
                      <Pressable
                        key={n}
                        accessibilityRole="button"
                        onPress={j ? save : () => edit(-1)}
                        disabled={j === 1 && !draft.trim()}
                        style={{ minWidth: 44, minHeight: 44, justifyContent: "center" }}
                      >
                        <Text style={{ fontSize: 17, fontWeight: "600", color: j && !draft.trim() ? "#647388" : blue }}>
                          {n}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </Animated.View>
              )}
              {i < rows.length && <Task i={i} title={rows[i].title} record={record} gap={gap} />}
            </Fragment>
          ))}
        </View>
      </ScrollView>
      {editor === -1 && (
        <View
          style={{
            position: "absolute",
            bottom: safe.bottom + 20,
            right: 22,
            left: 22,
            flexDirection: "row",
            alignItems: "center",
            gap: 18,
            backgroundColor: "white",
            paddingVertical: 6,
          }}
        >
          <Text style={{ flex: 1, color: "#566170", fontSize: 15 }}>
            {slot < 0 ? (fontScale > 1.5 ? "Add task" : "Drag the plus between tasks.") : `Position ${slot + 1}`}
          </Text>
          <GestureDetector gesture={pan}>
            <Animated.View style={drag}>
              <Pressable
                accessibilityRole="adjustable"
                accessibilityLabel="Insert task"
                accessibilityHint="Adjust position, then activate to type"
                accessibilityValue={{ text: `Position ${(slot < 0 ? rows.length : slot) + 1}` }}
                accessibilityActions={[{ name: "increment" }, { name: "decrement" }, { name: "activate" }]}
                onAccessibilityAction={(e) => {
                  const a = e.nativeEvent.actionName,
                    current = slot < 0 ? rows.length : slot;
                  if (a === "activate") insert(current);
                  else select(Math.max(0, Math.min(rows.length, current + (a === "increment" ? 1 : -1))));
                }}
                onPress={() => insert(slot < 0 ? rows.length : slot)}
                style={{
                  width: 64,
                  height: 64,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: blue,
                  borderRadius: 32,
                  shadowColor: blue,
                  shadowRadius: 10,
                  shadowOpacity: 0.3,
                  shadowOffset: { width: 0, height: 5 },
                }}
              >
                <Svg width={32} height={32}>
                  <Path d="M16 3V29M3 16H29" stroke="white" strokeWidth={3.5} strokeLinecap="round" />
                </Svg>
              </Pressable>
            </Animated.View>
          </GestureDetector>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
