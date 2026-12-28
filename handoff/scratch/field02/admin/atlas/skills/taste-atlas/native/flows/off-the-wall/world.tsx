// The one wall behind every screen, and what moves it. The wall itself is soft and gets few pixels; what hangs on it is sharp and lies
// in a canvas of its own.
import { Canvas, Fill, Picture, Shader, Skia, useTypeface, type SkShader } from "@shopify/react-native-skia";
import { useEffect, useMemo, useRef, useState, type ReactElement } from "react";
import { PixelRatio, StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, { Easing, useAnimatedStyle, useDerivedValue, useFrameCallback, useReducedMotion, useSharedValue, withDelay, withTiming, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { frost } from "./frost";
import { KINDS, relief, shape, type Relief } from "./holds";
import { ALL, ROUTE, SLOTS, drawRig, placeNow, type Place, type Rig } from "./rig";
import { WALL } from "./wall";

const wall = Skia.RuntimeEffect.Make(WALL)!;
const kept: { stuff: { relief: Relief; frost: SkShader } | null; shapes: number } = { stuff: null, shapes: 0 };

/** The part of the wall you can see: from under the title or the clock to the mat, or to the sheet of ice. */
export type Air = { from: number; to: number; /** Where the back arrow ends. */ clear: number };
export type Scene =
  | { shot: "route"; /** The eleven holds are on. */ on: boolean; key: boolean; book: boolean; months: number; note: string; ice: boolean }
  | { shot: "slots"; count: number; /** The ten holds of a card, not the picker. */ card?: boolean };
const COVER = [0, 0.4, 0.68, 1.12]; // how far the cold gets in one, two and three months

function arrange(s: Scene, air: Air, W: number, S: number): Place[] {
  const tall = air.to - air.from, k = Math.min(1.08, tall / 370) * S;
  const route = ROUTE.map((h): Place => [h.x * W, air.from + 8 * S + h.y * (tall - 26 * S), 46 * h.size * Math.max(0.52, k)]);
  const columns = s.shot !== "slots" ? 7 : s.count > 0 && s.card ? 5 : across(tall, W), cell = (W - 28 * S) / columns, rows = Math.ceil((s.shot === "slots" && s.card ? 10 : SLOTS) / columns), row = Math.min(cell * 1.08, tall / rows);
  const slots = Array.from({ length: SLOTS }, (_, i): Place => [W + 14 * S + cell * ((i % columns) + 0.5), (air.from + air.to) / 2 + (Math.floor(i / columns) - (rows - 1) / 2) * row, Math.min(cell, row) * 0.52]);
  return [...route, ...slots];
}
/** How many slots stand side by side: three rows where there is room for them. */
const across = (tall: number, W: number): number => (tall > W * 0.5 ? 5 : 7);
/** The slot under a finger, 1 to 14, for the picker. */
export function slotAt(x: number, y: number, W: number, tall: number): number {
  const S = Math.min(1.25, W / 402), columns = across(tall, W), rows = Math.ceil(SLOTS / columns), cell = (W - 28 * S) / columns, row = Math.min(cell * 1.08, tall / rows);
  const i = Math.min(columns - 1, Math.max(0, Math.floor((x - 14 * S) / cell))), j = Math.min(rows - 1, Math.max(0, Math.floor((y - tall / 2) / row + rows / 2)));
  return Math.min(SLOTS, i + j * columns + 1);
}

export type World = { roll: SharedValue<number>; scroll: (y: number) => void; /** How far a finger has drawn the sheet of ice down. */ pull: SharedValue<number>; set: (scene: Scene, air: Air) => void; view: ReactElement };
const pace = { duration: 900, easing: Easing.bezier(0.45, 0, 0.15, 1) };

export function useWorld(): World {
  const { width: W, height: H } = useWindowDimensions(), S = Math.min(1.25, W / 402), reduced = useReducedMotion();
  const [stuff, setStuff] = useState(kept.stuff), face = useTypeface(require("../fonts/PatrickHand-Regular.ttf"));
  const hand = useMemo(() => (face ? Skia.Font(face, 16 * S) : null), [face, S]), big = useMemo(() => (face ? Skia.Font(face, 23 * S) : null), [face, S]);
  useEffect(() => { // one shape at a time, so that nothing hangs
    let gone = false;
    const next = (): void => {
      if (gone || kept.stuff) return;
      if (kept.shapes < KINDS) shape(kept.shapes++); else { kept.stuff = { relief: relief(), frost: frost() }; setStuff(kept.stuff); return; }
      setTimeout(next, 8);
    };
    const t = setTimeout(next, 0);
    return () => { gone = true; clearTimeout(t); };
  }, []);

  const clock = useSharedValue(3), roll = useSharedValue(0), pull = useSharedValue(0), pan = useSharedValue(0), top = useSharedValue(H * 0.46), slab = useSharedValue(H + 60), clear = useSharedValue(60), high = useSharedValue(60);
  const nowhere = useMemo(() => arrange({ shot: "slots", count: 0 }, { from: 60, to: H * 0.46, clear: 60 }, W, S), []);
  const from = useSharedValue<Place[]>(nowhere), to = useSharedValue<Place[]>(nowhere), go = useSharedValue(1);
  const hang = useSharedValue<{ on: boolean[]; since: number[] }>({ on: Array(ALL).fill(false), since: Array(ALL).fill(-99) }), key = useSharedValue({ on: true, since: -99 });
  const grow = useSharedValue(0), gone = useSharedValue(0), book = useSharedValue(0), cold = useSharedValue(0), bright = useSharedValue(1), kick = useSharedValue(-99), note = useSharedValue(""), noted = useSharedValue(0);
  // A phone that cannot keep up gets a softer background after five seconds, once.
  const [rough, setRough] = useState(false), slow = useSharedValue(16), run = useSharedValue(0);
  useFrameCallback(({ timeSincePreviousFrame: gap }) => {
    clock.value += Math.min(gap ?? 16, 60) / 1000; slow.value += (Math.min(gap ?? 16, 100) - slow.value) * 0.03; run.value += gap ?? 16;
    if (run.value > 5000 && run.value < 1e8 && slow.value > 27) { run.value = 1e9; scheduleOnRN(setRough, true); }
  }, !reduced);

  const was = useRef<{ key: string; air: string; on: boolean[] } | null>(null);
  const set = (s: Scene, air: Air): void => {
    const name = JSON.stringify(s), where = JSON.stringify([air, W, H]), old = was.current;
    if (old && old.key === name && old.air === where) return;
    const fresh = !old, moved = old?.key === name, before = old ? (JSON.parse(old.key) as Scene) : null, now = clock.value, quick = reduced || fresh, soft = quick ? { duration: 0 } : pace, ice = s.shot === "route" && s.ice;
    const mat = ice ? Math.min(H - 40, air.to + 90 * S) : air.to, places = arrange(s, air, W, S);
    top.value = moved ? mat : withTiming(mat, soft); clear.value = moved ? air.clear : withTiming(air.clear, soft); high.value = moved ? air.from : withTiming(air.from, soft);
    slab.value = moved && ice ? air.to : withTiming(ice ? air.to : H + 60, soft);
    if (moved) { to.value = places; if (go.value > 0.98) from.value = places; was.current = { ...old!, air: where }; return; }
    from.value = fresh ? places : from.value.map((p, i) => placeNow(p, to.value[i], go.value)); to.value = places; go.value = 1; if (!quick) { go.value = 0; go.value = withTiming(1, { duration: 900, easing: Easing.linear }); }
    pan.value = withTiming(s.shot === "slots" ? 1 : 0, quick ? soft : { duration: 1000, easing: Easing.bezier(0.5, 0, 0.12, 1) });
    if (!quick && before?.shot !== s.shot) kick.value = now;

    // Who is on the wall now. Falling, they go from the top; coming back, from the ground up, one after the other.
    const count = s.shot === "slots" ? s.count : 0, want = Array.from({ length: ALL }, (_, i) => (i < ROUTE.length ? (s.shot === "route" ? s.on : old?.on[i] ?? true) : s.shot === "slots" ? i - ROUTE.length < count : old?.on[i] ?? false));
    const change = want.map((v, i) => v !== (old?.on[i] ?? !v)), order = change.map((c, i) => (c ? i : -1)).filter((i) => i >= 0);
    hang.value = { on: want, since: hang.value.since.map((t, i) => { if (!change[i]) return t; if (quick) return -99; const n = order.indexOf(i); return now + (want[i] ? n * (order.length > 5 ? 0.13 : 0.06) : (order.length - 1 - n) * 0.05 + (order.length > 5 ? ((i * 7) % 5) * 0.03 : 0)); }) };
    if (s.shot === "route") { if (key.value.on !== s.key || fresh) key.value = { on: s.key, since: quick ? -99 : now }; book.value = withTiming(s.book ? 1 : 0, soft); bright.value = withTiming(s.book ? 0.55 : 1, soft); if (s.note) note.value = s.note; }
    noted.value = s.shot === "route" && s.note ? withDelay(quick ? 0 : 700, withTiming(1, { duration: quick ? 0 : 260 })) : withTiming(0, { duration: quick ? 0 : 160 });

    // The cold comes from the corner and goes in pieces.
    const months = s.shot === "route" ? s.months : 0, had = before?.shot === "route" ? before.months : 0;
    cold.value = withTiming(months ? 0.35 + months * 0.2 : 0, quick ? soft : { duration: 1400 });
    if (months) { gone.value = 0; grow.value = withTiming(COVER[months], quick ? soft : { duration: had ? 1100 : 2000, easing: Easing.out(Easing.quad) }); }
    else if (had && !quick) { gone.value = 0; gone.value = withTiming(1, { duration: 1700, easing: Easing.linear }, (done) => { "worklet"; if (done) { grow.value = 0; gone.value = 0; } }); }
    else { grow.value = 0; gone.value = 0; }
    was.current = { key: name, air: where, on: want };
  };

  // The sheet scrolls with its page. While it waits below the screen it stays there, however far the words are scrolled.
  const sheet = useDerivedValue(() => slab.value + pull.value - roll.value * Math.min(1, Math.max(0, (H + 60 - slab.value) / 60)));
  const k = Math.max(1, PixelRatio.get() / 1.5) * (rough ? 1.4 : 1);
  const uniforms = useDerivedValue(() => {
    const t = clock.value - kick.value, r = roll.value;
    return { dot1: k, size: [W, H], S, top: top.value - r, pan: pan.value, slab: sheet.value, cold: cold.value, dim: 1 - 0.35 * book.value, time: clock.value, swing: 0.1 * Math.sin(clock.value * 0.7) + (t < 9 ? 0.9 * Math.exp(-t * 0.75) * Math.sin(t * 2.6) : 0) };
  });
  const pen = useMemo(() => Skia.Paint(), []), pictures = useMemo(() => Skia.PictureRecorder(), []);
  const hung = useDerivedValue(() => {
    const c = pictures.beginRecording(Skia.XYWHRect(0, 0, W, H));
    if (stuff) {
      const r = roll.value, up = (ps: Place[]): Place[] => { "worklet"; return r ? ps.map((p): Place => [p[0], p[1] - r, p[2]]) : ps; };
      const f: Rig = { size: [W, H], S, time: clock.value, pan: pan.value, floor: Math.min(top.value - r, sheet.value + 4 * S), from: up(from.value), to: up(to.value), go: go.value, on: hang.value.on, since: hang.value.since, key: key.value.on, keySince: key.value.since, book: book.value, tags: 1 - pan.value, clear: clear.value - r, high: high.value - r, grow: grow.value, gone: gone.value, bright: bright.value, note: note.value, noted: noted.value };
      const under = sheet.value < H; // the sheet of ice stands in front of the wall
      if (under) { c.save(); c.clipRect(Skia.XYWHRect(0, 0, W, sheet.value + 2 * S), 1, true); }
      drawRig(c, pen, f, { relief: stuff.relief, frost: stuff.frost, hand, big });
      if (under) c.restore();
    }
    return pictures.finishRecordingAsPicture();
  }, [stuff, hand, big, W, H]);
  const shown = useSharedValue(kept.stuff ? 1 : 0);
  useEffect(() => { if (stuff) shown.value = withTiming(1, { duration: 300 }); }, [stuff]);
  const appear = useAnimatedStyle(() => ({ opacity: shown.value }));

  const view = (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden style={[StyleSheet.absoluteFill, { overflow: "hidden", backgroundColor: "#0a3a2b" }]}>
      <View style={{ width: W / k, height: H / k, transform: [{ scale: k }], transformOrigin: "0 0" }}><Canvas style={{ flex: 1 }}><Fill><Shader source={wall} uniforms={uniforms} /></Fill></Canvas></View>
      <Animated.View style={[StyleSheet.absoluteFill, appear]}><Canvas style={{ flex: 1 }}><Picture picture={hung} /></Canvas></Animated.View>
    </View>
  );
  /** Another page may be scrolled further than the last one. */
  const scroll = (y: number): void => { if (Math.abs(roll.value - y) > 1) roll.value = withTiming(y, { duration: reduced ? 0 : 400 }); };
  return { roll, scroll, pull, set, view };
}
