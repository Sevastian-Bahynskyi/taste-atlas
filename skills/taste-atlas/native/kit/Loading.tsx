// Skeletons without drawing skeletons: wrap the real layout, filled with sample rows, in <Loading on>. Text, avatars and photos
// inside turn into blocks of their own size, so nothing moves when the data lands. The fade in is the only motion on arrival.
import { createContext, type ReactNode, useContext, useEffect } from "react";
import Animated, { cancelAnimation, Easing, FadeIn, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { useTheme } from "./theme";

const Context = createContext(false);
export const useLoading = () => useContext(Context);

export function Loading({ on, label = "Loading", children }: { on: boolean; label?: string; children: ReactNode }) {
  const t = useTheme();
  const reduced = useReducedMotion();
  const breath = useSharedValue(1);
  useEffect(() => {
    if (on && !reduced) breath.value = withRepeat(withTiming(0.45, { duration: 900, easing: Easing.inOut(Easing.quad) }), -1, true);
    return () => { cancelAnimation(breath); breath.value = 1; };
  }, [on, reduced, breath]);
  const pulse = useAnimatedStyle(() => ({ opacity: breath.value }));

  if (!on) return <Animated.View entering={FadeIn.duration(t.motion.fade)}>{children}</Animated.View>;
  return (
    <Animated.View
      accessible
      accessibilityLabel={label}
      accessibilityState={{ busy: true }}
      pointerEvents="none"
      style={pulse}
    >
      <Context.Provider value={true}>{children}</Context.Provider>
    </Animated.View>
  );
}
