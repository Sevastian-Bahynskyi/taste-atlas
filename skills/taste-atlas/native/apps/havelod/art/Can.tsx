// The red watering can: nine pictures from standing to pouring, of which one shows. The rose hangs a hand's width to the
// side of your thumb, so you see where it rains.
import { Image, StyleSheet, View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { can } from "./pictures";

/** Width of the can's own box in map units: a little larger than life, so that it fits a hand. */
export const BOX = 172;
const TALL = (BOX * can.h) / can.w;
const HOLD = { x: (can.thumb.x - 0.5) * BOX, y: (can.thumb.y - 0.5) * TALL };
/** Where the rose is when it pours, seen from the thumb: so far to the side, so far down. */
export const ROSE = { x: 80, y: 13 };

type Props = { k: number; x: SharedValue<number>; y: SharedValue<number>; held: SharedValue<number>; out: SharedValue<number>; side: SharedValue<number> };
export function Can({ k, x, y, held, out, side }: Props) {
  const w = BOX * k, h = TALL * k;
  const place = useAnimatedStyle(() => ({
    opacity: out.value > 0.02 ? 1 : 0,
    transform: [{ translateX: x.value * k - w / 2 - side.value * HOLD.x * k }, { translateY: (y.value - 10 * held.value) * k - h / 2 - HOLD.y * k }, { scaleX: side.value * out.value }, { scaleY: out.value }],
  }));
  const shade = useAnimatedStyle(() => ({
    opacity: out.value > 0.02 ? 0.9 - 0.35 * held.value : 0,
    transform: [{ translateX: (x.value + 6 + 12 * held.value) * k - w / 2 - side.value * HOLD.x * k }, { translateY: (y.value + 3 + 20 * held.value) * k - h / 2 - HOLD.y * k }, { scaleX: side.value * out.value }, { scaleY: out.value }],
  }));
  const step = useAnimatedStyle(() => {
    const n = Math.max(0, Math.min(can.count - 1, Math.round(held.value * (can.count - 1))));
    return { transform: [{ translateX: -(n % can.across) * w }, { translateY: -Math.floor(n / can.across) * h }] };
  });
  const sheet = { width: w * can.across, height: h * (can.count / can.across) };
  return (
    <>
      {([["shadows", shade], ["steps", place]] as const).map(([which, style]) => (
        <Animated.View key={which} style={[styles.box, { width: w, height: h }, style]}>
          <Animated.View style={step}><Image source={can[which]} style={sheet} accessible={false} /></Animated.View>
        </Animated.View>
      ))}
    </>
  );
}
const styles = StyleSheet.create({ box: { position: "absolute", left: 0, top: 0, overflow: "hidden", pointerEvents: "none" } });
