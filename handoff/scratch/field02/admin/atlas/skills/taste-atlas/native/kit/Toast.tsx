// For something that happened away from the control: "Trip removed", with Undo. If the button can say it, let the button say it.
// Do the change at once, keep what you need to restore it, and tell the server in `onGone`, when undo is no longer possible.
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AccessibilityInfo, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { SlideInDown, SlideOutDown, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { Press } from "./Press";
import { floating, useTheme } from "./theme";
import { Txt } from "./Txt";

type Message = { text: string; undo?: () => void; onGone?: () => void };
const Context = createContext<(m: Message) => void>(() => {});
export const useToast = () => useContext(Context);

/** `lift` is the height of whatever is fixed to the bottom of the screen (a tab bar, a main button), so the message sits above it. */
export function ToastProvider({ children, lift = 0 }: { children: ReactNode; lift?: number }) {
  const [now, setNow] = useState<(Message & { id: number }) | null>(null);
  const live = useRef<Message | null>(null);
  const close = useCallback((undone: boolean) => {
    const m = live.current;
    live.current = null;
    setNow(null);
    if (undone) m?.undo?.(); else m?.onGone?.();
  }, []);
  const show = useCallback((m: Message) => {
    live.current?.onGone?.(); // a new message means the last one can no longer be undone
    live.current = m;
    setNow({ ...m, id: Date.now() });
    AccessibilityInfo.announceForAccessibility(m.undo ? `${m.text}. Undo available` : m.text);
  }, []);
  const value = useMemo(() => show, [show]);
  return (
    <Context.Provider value={value}>
      {children}
      {now && <Bar key={now.id} text={now.text} canUndo={!!now.undo} close={close} lift={lift} />}
    </Context.Provider>
  );
}

function Bar({ text, canUndo, close, lift }: { text: string; canUndo: boolean; close: (undone: boolean) => void; lift: number }) {
  const t = useTheme();
  const { bottom } = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const y = useSharedValue(0);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    // With a screen reader on, five seconds is not enough to reach Undo.
    void AccessibilityInfo.isScreenReaderEnabled().then((reading) => { timer = setTimeout(() => close(false), reading ? 15000 : 5000); });
    return () => clearTimeout(timer);
  }, [close]);
  const pan = usePanGesture({
    activeOffsetY: 6,
    onUpdate: (e) => { y.value = Math.max(0, e.translationY); },
    onDeactivate: (e) => {
      if (e.translationY > 24 || e.velocityY > 400) scheduleOnRN(close, false);
      else y.value = withSpring(0, t.motion.move);
    },
  });
  const drag = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return (
    <Animated.View
      entering={reduced ? FadeIn : SlideInDown.duration(t.motion.move.duration)}
      exiting={reduced ? FadeOut : SlideOutDown.duration(220)}
      style={{ position: "absolute", left: 12, right: 12, bottom: bottom + 12 + lift, zIndex: 10 }}
    >
      <GestureDetector gesture={pan}>
        <Animated.View style={[{ flexDirection: "row", alignItems: "center", minHeight: 56, paddingLeft: 18, paddingRight: 6, borderRadius: t.radius.control, borderCurve: "continuous", backgroundColor: t.colour.ink }, floating, drag]}>
          <Txt as="strong" tone="page" style={{ flex: 1, paddingVertical: 12 }}>{text}</Txt>
          {canUndo && (
            <Press kind="icon" onPress={() => close(true)} style={{ minHeight: 48, minWidth: 64, paddingHorizontal: 12, alignItems: "center", justifyContent: "center" }}>
              <View style={{ borderBottomWidth: 2, borderColor: t.colour.page }}><Txt as="strong" tone="page">Undo</Txt></View>
            </Press>
          )}
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}
