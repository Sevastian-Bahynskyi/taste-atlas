// The compartment behind every screen: the values that move it, and the one canvas that draws it.
import { Canvas, Fill, FilterMode, ImageShader, MipmapMode, Shader } from "@shopify/react-native-skia";
import { useMemo, useState, type ReactElement } from "react";
import { PixelRatio, StyleSheet, View, useWindowDimensions } from "react-native";
import { useDerivedValue, useFrameCallback, useReducedMotion, useSharedValue, type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { landscape } from "./drawings";
import { PLACE, scene } from "./scene";
import type { Sky } from "./trip";

export type Room = {
  /** The places in order, and where between them you are: 1.4 is most of the second and some of the third. */
  reel: SharedValue<Sky[]>; pos: SharedValue<number>;
  /** 1 upper bunk, 0 middle, -1 lower. */
  eye: SharedValue<number>;
  /** Where the folded sheet starts, from the top of the screen. */
  sheet: SharedValue<number>;
  lamp: SharedValue<number>; blind: SharedValue<number>; curtain: SharedValue<number>; hand: SharedValue<number>;
  coffee: SharedValue<number>; tea: SharedValue<number>;
  run: SharedValue<number>;
};
export function useRoom(first: { reel: Sky[]; pos: number; eye: number; sheet: number; lamp: number; blind: number; curtain: number; hand: number; coffee: number; tea: number }): Room {
  return {
    reel: useSharedValue(first.reel), pos: useSharedValue(first.pos), eye: useSharedValue(first.eye), sheet: useSharedValue(first.sheet), lamp: useSharedValue(first.lamp),
    blind: useSharedValue(first.blind), curtain: useSharedValue(first.curtain), hand: useSharedValue(first.hand), coffee: useSharedValue(first.coffee), tea: useSharedValue(first.tea),
    run: useSharedValue(2600),
  };
}

/** The glass, in points. It fills what the sheet leaves free and goes down when you lie higher up. */
export function glassOf(width: number, top: number, sheet: number, eye: number): { x: number; y: number; w: number; h: number; s: number } {
  "worklet";
  const w = Math.min(width * 0.4155, 215), s = w / 167;
  const a = top + 54 * s, b = sheet - 74 * s, h = Math.max(48, (b - a) / 2), give = Math.min(1, h / 140) * s;
  return { x: width / 2 + (width > 480 ? 0 : 2 * s), y: Math.max(a + 48, (a + b) / 2) + eye * (eye > 0 ? 22 : 36) * give, w, h, s };
}

const SHARP = 1.5; // pixels to a point: night is soft, and a phone draws four times less this way
export function Compartment({ room }: { room: Room }): ReactElement {
  const { width, height } = useWindowDimensions(), { top } = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const land = useMemo(landscape, []);
  const [sharp, setSharp] = useState(SHARP);
  const k = Math.max(1, PixelRatio.get() / sharp) * (sharp < 1 ? 1 / sharp / Math.max(1, 1 / PixelRatio.get()) : 1);
  const time = useSharedValue(3), slow = useSharedValue(0);
  useFrameCallback(({ timeSincePreviousFrame: gap, timeSinceFirstFrame: since }) => {
    const dt = Math.min(gap ?? 16, 50) / 1000;
    time.value += dt;
    const near = Math.round(room.pos.value), place = room.reel.value[near]?.[0];
    room.run.value += dt * 190 * (place === PLACE.station ? Math.min(1, Math.abs(room.pos.value - near) * 2) : 1);
    // A phone that cannot keep up gets fewer pixels, not fewer frames.
    if (since > 6000 && gap) {
      slow.value = gap > 30 ? slow.value + 1 : Math.max(0, slow.value - 0.5);
      if (slow.value > 45) { slow.value = 0; scheduleOnRN(setSharp, sharp > 1 ? 1 : 0.7); }
    }
  }, !reduced);
  const uniforms = useDerivedValue(() => {
    const { reel, pos, eye, sheet, lamp, blind, curtain, hand, coffee, tea, run } = room;
    const g = glassOf(width, top, sheet.value, eye.value), last = reel.value.length - 1;
    const p = Math.min(last, Math.max(0, pos.value)), i = Math.min(last, Math.floor(p + 0.0001)), part = Math.max(0, p - i);
    // Besides the hour a place is told how far away it still is, so that the station rolls in and stops.
    const spot = (n: number): number[] => {
      const [place, weather, moon, late] = reel.value[n];
      return [place, weather, moon, late * 10 + Math.max(-1, Math.min(1, p - n))];
    };
    return {
      size: [width, height], win: [g.x, g.y, g.w, g.h], hz: g.y + g.h * (0.2 - eye.value * (eye.value > 0 ? 0.4 : 0.46)), sheet: sheet.value, eye: eye.value, time: time.value, run: run.value, dot1: k,
      here: spot(i), next: spot(Math.min(last, i + 1)), wipe: part < 0.002 ? 0 : part, lamp: lamp.value, blind: blind.value, curtain: curtain.value, hand: hand.value,
      cup: [coffee.value, tea.value, 1, -112],
    };
  });
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden style={[StyleSheet.absoluteFill, { overflow: "hidden", backgroundColor: "#10151a" }]}>
      <View style={{ width: width / k, height: height / k, transform: [{ scale: k }], transformOrigin: "0 0" }}>
        <Canvas style={{ flex: 1 }}>
          <Fill>
            <Shader source={scene} uniforms={uniforms}>
              <ImageShader image={land} tx="repeat" ty="clamp" sampling={{ filter: FilterMode.Linear, mipmap: MipmapMode.None }} />
            </Shader>
          </Fill>
        </Canvas>
      </View>
    </View>
  );
}
