// The fallback sheet, for a small choice made in place: pick a day, confirm a price. Anything with a text field or more than
// one step is a route with sheetOptions() from ./native, which gives you the system's sheet. (react-native-screens also has a
// declarative native FormSheet under /experimental; it may replace this file once it is stable.)
import { type ReactNode, useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { GestureDetector, GestureHandlerRootView, usePanGesture } from "react-native-gesture-handler";
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { IconButton } from "./Button";
import { floating, useTheme } from "./theme";
import { Txt } from "./Txt";

type Props = { open: boolean; onClose: () => void; title: string; children: ReactNode };

export function Sheet({ open, onClose, title, children }: Props) {
  const t = useTheme();
  const { bottom, top } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [mounted, setMounted] = useState(open);
  const [tall, setTall] = useState(0); // measured height of the sheet
  const y = useSharedValue(height); // distance from its resting place

  useEffect(() => { if (open) setMounted(true); }, [open]);
  useEffect(() => {
    if (!mounted || !tall) return;
    if (open) y.value = withSpring(0, t.motion.move);
    else y.value = withTiming(tall, { duration: 200 }, (done) => { if (done) scheduleOnRN(setMounted, false); });
  }, [open, mounted, tall, y, t.motion.move]);

  const pan = usePanGesture({
    activeOffsetY: [-8, 8],
    onUpdate: (e) => { y.value = e.translationY > 0 ? e.translationY : e.translationY * 0.12; }, // stiff upwards: there is no more
    onDeactivate: (e) => {
      // Where would the throw land? Past half its height means close.
      if (e.translationY + e.velocityY * 0.25 > tall / 2) scheduleOnRN(onClose);
      else y.value = withSpring(0, { ...t.motion.move, velocity: e.velocityY });
    },
  });
  const slide = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  const shade = useAnimatedStyle(() => ({ opacity: tall ? interpolate(y.value, [0, tall], [1, 0], "clamp") : 0 }));

  return (
    <Modal visible={mounted} transparent statusBarTranslucent onRequestClose={onClose}>
      <GestureHandlerRootView style={{ flex: 1, justifyContent: "flex-end" }}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(0,0,0,0.42)" }, shade]}>
          <Pressable accessibilityLabel="Close" style={{ flex: 1 }} onPress={onClose} />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          onAccessibilityEscape={onClose}
          onLayout={(e) => { const h = e.nativeEvent.layout.height; if (!tall) y.value = h; setTall(h); }}
          style={[{ maxHeight: height - top - 24, backgroundColor: t.colour.sheet, borderTopLeftRadius: t.radius.sheet, borderTopRightRadius: t.radius.sheet, borderCurve: "continuous" }, floating, slide]}
        >
          <GestureDetector gesture={pan}>
            <View style={{ paddingTop: 10 }}>
              <View style={{ alignSelf: "center", width: 40, height: 5, borderRadius: Math.min(3, t.radius.control), backgroundColor: t.colour.line }} />
              <View style={{ flexDirection: "row", alignItems: "center", paddingLeft: t.space.gutter, paddingRight: t.space.gutter - 10, paddingTop: 8, paddingBottom: 4 }}>
                <Txt as="heading" style={{ flex: 1 }}>{title}</Txt>
                <IconButton name="close" label="Close" onPress={onClose} />
              </View>
            </View>
          </GestureDetector>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: t.space.gutter, paddingBottom: bottom + 20, gap: 18 }}>{children}</ScrollView>
          {/* the colour under the sheet when it is pulled up past its rest */}
          <View style={{ position: "absolute", top: "100%", left: 0, right: 0, height: 200, backgroundColor: t.colour.sheet }} />
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
}
