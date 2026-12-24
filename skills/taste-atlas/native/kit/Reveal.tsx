// An entrance that plays once per app run, for the one thing a screen is about. Coming back, scrolling or re-rendering never
// replays it. With Reduce Motion on it is simply there. Do not wrap list rows in it.
import { type ReactNode, useState } from "react";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring, withTiming } from "react-native-reanimated";
import { useEffect } from "react";
import { useTheme } from "./theme";

const seen = new Set<string>();

type Props = { /** Unique in the app, for example "boat-hero". */ id: string; from?: "below" | "left" | "right"; distance?: number; delay?: number; children: ReactNode };

export function Reveal({ id, from = "below", distance = 28, delay = 0, children }: Props) {
  const t = useTheme();
  const reduced = useReducedMotion();
  const [play] = useState(() => !reduced && !seen.has(id));
  const x = useSharedValue(play ? 1 : 0);
  const fade = useSharedValue(play ? 0 : 1);
  useEffect(() => {
    seen.add(id);
    if (!play) return;
    x.value = withDelay(delay, withSpring(0, t.motion.land));
    fade.value = withDelay(delay, withTiming(1, { duration: t.motion.fade }));
  }, [delay, fade, id, play, t.motion.fade, t.motion.land, x]);
  const style = useAnimatedStyle(() => {
    const d = x.value * distance;
    return { opacity: fade.value, transform: [{ translateX: from === "left" ? -d : from === "right" ? d : 0 }, { translateY: from === "below" ? d : 0 }] };
  });
  return <Animated.View style={style}>{children}</Animated.View>;
}
