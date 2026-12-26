// The one garden behind every screen: what moves it, where the birds sit on each screen, and the two canvases that draw it.
// The garden and the breath are soft, so they get few pixels; the birds and the wires are sharp and lie in a canvas of their own.
import { Canvas, Fill, FilterMode, ImageShader, MipmapMode, Picture, Shader, Skia, TileMode, type SkImage } from "@shopify/react-native-skia";
import { useEffect, useMemo, useRef, useState, type ReactElement } from "react";
import { PixelRatio, StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, { Easing, ReduceMotion, cancelAnimation, useAnimatedStyle, useDerivedValue, useFrameCallback, useReducedMotion, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { paint, type BirdId, type Plate } from "./birds";
import type { Shaders } from "./flock";
import { SCENE, garden, sunAt, type Ground } from "./garden";
import { bird, fits, heardIn, type Note } from "./songs";
import { ORDER, beakOf, breath, drawStage, placeNow, share, type Frame, type Place, type Song } from "./stage";

const scene = Skia.RuntimeEffect.Make(SCENE)!;
// Painted once for as long as the app runs.
const kept: { ground: Ground | null; plates: (Plate | null)[]; lights: (Shaders | null)[] } = { ground: null, plates: [null, null, null, null, null], lights: [null, null, null, null, null] };
const sheet = (image: SkImage) => image.makeShaderOptions(TileMode.Decal, TileMode.Decal, FilterMode.Linear, MipmapMode.None);

/** The part of the screen between the title and the hedge, measured by the page in front. `perches` are rows the birds sit in. */
export type Air = { from: number; to: number; perches?: number[] };
export type Scene =
  | { shot: "now"; list: BirdId[]; watch: boolean }
  | { shot: "listen"; singing: BirdId; seconds: number; on: boolean; list: BirdId[] }
  | { shot: "match"; guess: BirdId; singing: BirdId; heard: number; others: BirdId[] }
  | { shot: "looks" }
  | { shot: "list"; list: BirdId[] };

const HOUR = { now: 0.1, listen: 0.3, match: 0.66, looks: 0.42, list: 1 }, ZOOM = { now: 1, listen: 1.5, match: 1.36, looks: 1.2, list: 1 }, BLUR = { now: 0, listen: 0.85, match: 0.55, looks: 0.7, list: 0.12 };
const at = (id: BirdId): number => ORDER.indexOf(id);

/** Where everybody sits. All lengths are measured from the free part of the screen, so it fits any phone. */
export function arrange(s: Scene, air: Air, W: number, S: number): Place[] {
  const tall = air.to - air.from, y = (t: number): number => air.from + tall * t, off = (i: number): Place => [i % 2 ? W + 220 * S : -220 * S, 0.5 * S, 1, 0, 1, 0, y(-0.4), y(-0.5), 0];
  if (s.shot === "now") {
    const k = Math.min(S, tall / 400) * 0.6, high: [number, number] = [y(0.4), y(0.3)], low: [number, number] = [y(0.72), y(0.79)];
    const seats: Record<BirdId, Place> = {
      tit: [W * 0.3, k * 0.9, 1, 0, 1, 0, ...high, 2.6], thrush: [W * 0.74, k, -1, 0, 1, 0, ...high, 2.6],
      blackbird: [W * 0.235, k * 1.08, 1, 0, 1, 0, ...low, 3.4], robin: [W * 0.55, k * 0.94, -1, 0, 1, 0, ...low, 3.4], wren: [W * 0.82, k * 0.86, -1, 0, 1, 0, ...low, 3.4],
    };
    return ORDER.map((id): Place => { const p = seats[id]; p[3] = s.list.includes(id) ? 1 : 0; return p; });
  }
  if (s.shot === "listen" || s.shot === "match") {
    const main = s.shot === "listen" ? s.singing : s.guess, heard = s.shot === "listen" || s.heard > 0, k = Math.min(S * 1.12, tall / 262) * (heard ? 1 : 1.12);
    const small = main === "wren" ? 0.95 : main === "blackbird" || main === "thrush" ? 0.94 : 1;
    return ORDER.map((id, i): Place => {
      if (id === main) return [heard ? W - 74 * S * Math.min(1, k) : W * 0.55, k * small, heard ? -1 : 1, s.shot === "match" ? 1 : s.list.includes(id) ? 0.6 : 0.05, 1, 0, y(heard ? 0.93 : 0.9), y(heard ? 0.9 : 0.94), 4.4];
      if (s.shot === "match" && air.perches) {
        const n = s.others.indexOf(id), row = air.perches[0];
        if (n >= 0 && row) { const w = (W - 40 * S) / s.others.length; return [20 * S + w * (n + 0.5) + 6 * S, 0.36 * S, n % 2 ? -1 : 1, 0.85, 1, 0, row, row, 2.6]; }
      }
      return off(i);
    });
  }
  if (s.shot === "looks") return ORDER.map((id, i): Place => { const row = air.perches?.[i], gap = air.perches && air.perches.length > 1 ? air.perches[1] - air.perches[0] : 100; return row === undefined ? off(i) : [82 * S, Math.min(0.56 * S, (gap - 6) / 184) * (id === "wren" ? 1.12 : 1), 1, 0.62, 1, i + 1.97, row, row + (i % 2 ? -3 : 3), 2.8]; });
  // the list: the last three you found sit in front, as large as their number allows; the rest share the wire behind
  const front = s.list.slice(-3), back = behind(s.list), n = front.length, all = s.list.length === ORDER.length, near = Math.min(0.82 * S, W / (n * 212 + 40), tall / 350), far = Math.min((all ? 0.56 : 0.36) * S, tall / (all ? 560 : 720)), hang = all ? 0.42 : FAR;
  return ORDER.map((id): Place => {
    const i = front.indexOf(id), m = back.indexOf(id), known = s.list.includes(id);
    return i >= 0 ? [(W * (i + 0.5)) / n + near * 14, near, 1, 1, 1, 0, y(0.84), y(0.8), 4] : [(W * (m + 0.5)) / back.length + far * 14, far, m % 2 ? -1 : 1, known ? 1 : 0, known ? 1 : 0.4, 0, y(hang), y(hang - 0.05), 2.2];
  });
}
/** Who sits on the wire behind, from left to right. */
export const behind = (list: BirdId[]): BirdId[] => [...list.slice(0, -3), ...ORDER.filter((id) => !list.includes(id))];
/** How far down the free part of the screen the wire behind hangs. */
export const FAR = 0.29;

export type World = { roll: SharedValue<number>; scroll: (y: number) => void; set: (scene: Scene, air: Air) => void; /** Somebody is on the wire. */ ready: boolean; view: ReactElement };
type Voice = { singer: number; /** Whose beak the song hangs in front of. */ from: number; notes: Note[]; known: Note[]; hits: number[]; mode: "none" | "hum" | "live" | "still" | "short" };
const pace = { duration: 1150, easing: Easing.bezier(0.45, 0, 0.15, 1) };

export function useWorld(first: Scene): World {
  const { width: W, height: H } = useWindowDimensions(), S = Math.min(1.25, W / 402), reduced = useReducedMotion();
  const [ground, setGround] = useState(kept.ground), [birds, setBirds] = useState(kept.plates.filter(Boolean).length);
  const [start] = useState(() => Date.now());
  // The garden first, then one bird after another, each in a moment of its own so that nothing hangs.
  useEffect(() => {
    let gone = false;
    const next = (): void => {
      if (gone) return;
      if (!kept.ground) { kept.ground = garden(); setGround(kept.ground); }
      else {
        const i = kept.plates.findIndex((p) => !p);
        if (i < 0) return;
        const plate = paint(ORDER[i]); kept.plates[i] = plate; kept.lights[i] = { art: sheet(plate.image), form: sheet(plate.form) }; born.value = born.value.map((b, n) => (n === i ? (reduced ? -9 : clock.value) : b)); setBirds(i + 1);
      }
      setTimeout(next, 16);
    };
    const t = setTimeout(next, 0);
    return () => { gone = true; clearTimeout(t); };
  }, []);

  const clock = useSharedValue(4), hour = useSharedValue(HOUR[first.shot]), zoom = useSharedValue(ZOOM[first.shot]), blur = useSharedValue(BLUR[first.shot]), top = useSharedValue(H * 0.72), roll = useSharedValue(0);
  const nobody = useMemo(() => arrange(first, { from: H * 0.24, to: H * 0.72 }, W, S), []);
  const from = useSharedValue<Place[]>(nobody), to = useSharedValue<Place[]>(nobody), go = useSharedValue(1), fly = useSharedValue(0), watch = useSharedValue(0), born = useSharedValue<number[]>(kept.plates.map((p) => (p ? -9 : 999)));
  const lander = useSharedValue(-1), land = useSharedValue(99), live = useSharedValue(0), line = useSharedValue(0), mist = useSharedValue(0);
  const voice = useSharedValue<Voice>({ singer: -1, from: -1, notes: [], known: [], hits: [], mode: "none" }), box = useSharedValue<[number, number]>([H * 0.24, H * 0.72]);
  // A phone that cannot keep up gets a softer background after five seconds, once.
  const [rough, setRough] = useState(false), slow = useSharedValue(16), run = useSharedValue(0);
  useFrameCallback(({ timeSincePreviousFrame: gap }) => {
    clock.value += Math.min(gap ?? 16, 60) / 1000; slow.value += (Math.min(gap ?? 16, 100) - slow.value) * 0.03; run.value += gap ?? 16;
    if (run.value > 5000 && run.value < 1e8 && slow.value > 27) { run.value = 1e9; scheduleOnRN(setRough, true); }
  }, !reduced);

  const was = useRef<{ key: string; air: string } | null>(null);
  const set = (s: Scene, air: Air): void => {
    const key = JSON.stringify(s), where = JSON.stringify([air, W, H]), old = was.current;
    if (old && old.key === key && old.air === where) return;
    const fresh = !old, moved = old && old.key === key, before = old ? (JSON.parse(old.key) as Scene) : null;
    was.current = { key, air: where };
    const quick = reduced || fresh, still = { duration: 0 }, soft = quick ? still : pace;
    box.value = [air.from, air.to];
    top.value = fresh || moved ? air.to : withTiming(air.to, soft);
    const places = arrange(s, air, W, S);
    if (moved) { to.value = places; if (go.value > 0.98) from.value = places; return; } // only the layout changed
    if (before?.shot !== s.shot || fresh) {
      const h = s.shot === "now" ? HOUR.now + 0.035 * s.list.length : HOUR[s.shot];
      hour.value = withTiming(h, quick ? still : { duration: s.shot === "match" || s.shot === "list" ? 2600 : 1400, easing: Easing.inOut(Easing.quad) });
      zoom.value = withTiming(ZOOM[s.shot], soft); blur.value = withTiming(BLUR[s.shot], soft);
    }
    // Going closer is the camera's move. Changing places is the birds'.
    const flying = !fresh && !reduced && (s.shot === "looks" || before?.shot === "looks" || (s.shot === "match" && before?.shot === "match"));
    from.value = fresh ? places : from.value.map((p, i) => placeNow(p, to.value[i], share(go.value, i, fly.value)));
    to.value = places; fly.value = flying ? 1 : 0; go.value = quick ? 1 : 0;
    if (!quick) go.value = withTiming(1, { duration: flying ? 1300 : 1150, easing: Easing.bezier(0.4, 0, 0.2, 1) });
    watch.value = withTiming(s.shot === "now" && s.watch ? 1 : 0, reduced ? still : { duration: 160 });

    const singer = s.shot === "listen" || s.shot === "match" ? at(s.singing) : s.shot === "list" ? at(s.list[s.list.length - 1] ?? "blackbird") : s.shot === "now" && !s.watch ? at(ORDER.find((b) => !s.list.includes(b)) ?? "blackbird") : -1;
    const whole = singer < 0 ? [] : bird(ORDER[singer]).song, known = s.shot === "match" && s.heard ? bird(s.guess).song : [];
    const notes = s.shot === "match" ? heardIn(whole, s.heard) : s.shot === "listen" ? heardIn(whole, s.on ? 99 : s.seconds) : s.shot === "list" ? whole.slice(0, 3) : whole;
    const hits = known.map((n) => (fits([n], notes.length ? notes : []).some(Boolean) ? 1 : 0));
    voice.value = { singer: s.shot === "match" ? -1 : singer, from: s.shot === "match" ? at(s.guess) : singer, notes, known, hits, mode: s.shot === "now" ? (s.watch ? "none" : "hum") : s.shot === "listen" ? (s.on ? "live" : "still") : s.shot === "match" ? (s.heard ? "still" : "none") : s.shot === "list" ? "short" : "none" };
    mist.value = withTiming(voice.value.mode === "none" ? 0 : 1, reduced ? still : { duration: 500 });
    if (s.shot === "listen") { cancelAnimation(live); live.value = s.seconds; if (s.on) live.value = withTiming(10, { duration: Math.max(0, 10 - s.seconds) * 1000, easing: Easing.linear, reduceMotion: ReduceMotion.Never }); } // the song keeps pace with the seconds, also with reduced motion
    if (s.shot === "match") live.value = before?.shot === "match" ? 10 : withTiming(10, reduced ? still : { duration: 900, easing: Easing.out(Easing.cubic) });
    line.value = 0;
    if (s.shot === "match" && s.heard) line.value = quick ? 1 : withTiming(1, { duration: 1900, easing: Easing.inOut(Easing.quad) });
    lander.value = s.shot === "list" ? singer : -1;
    if (s.shot === "list") { land.value = reduced ? 99 : -0.35; if (!reduced) land.value = withTiming(12, { duration: 12350, easing: Easing.linear }); }
  };

  const frame = useDerivedValue((): Frame => {
    const now = clock.value, v = voice.value, i = v.from, [a, b] = box.value, shift = -roll.value, order = [0, 1, 2, 3, 4];
    const move = (ps: Place[]): Place[] => { "worklet"; return ps.map((p, n) => { const q = [...p] as Place; q[6] += shift; q[7] += shift; q[4] *= Math.min(1, Math.max(0, (now - born.value[n]) / 0.5)); return q; }); };
    const f: Frame = { size: [W, H], S, hour: hour.value, time: now, horizon: Math.max(top.value + shift - 120 * S, 60 * S), from: move(from.value), to: move(to.value), go: go.value, fly: fly.value, watch: watch.value, plates: kept.plates, lights: kept.lights, order, lander: lander.value, land: land.value, singer: v.singer, notes: v.notes, voice: -1, known: v.known, hits: v.hits, line: line.value, song: null };
    const plate = i >= 0 ? kept.plates[i] : null;
    if (i < 0 || !plate || v.mode === "none") return f;
    const p = placeNow(f.from[i], f.to[i], share(go.value, i, fly.value)), u = p[0] / W, y = p[6] + (p[7] - p[6]) * u + 26 * S * u * (1 - u), beak = beakOf(p, plate, y), dir = p[2] < 0 ? -1 : 1;
    if (v.mode === "hum") { const t = (now % 12.5) - 0.8; f.voice = t; f.song = { x: beak.x, y: beak.y, dir, speed: 17 * S, low: beak.y + 16 * S, step: 5.4 * S, now: t, life: 3.4, solid: 0.85 * mist.value }; return f; }
    if (v.mode === "short") { const t = land.value > 90 ? -1 : land.value - 2.5; f.voice = t; f.song = { x: beak.x, y: beak.y, dir, speed: 17 * S, low: beak.y + 16 * S, step: 5 * S, now: t, life: 3.6, solid: mist.value }; return f; }
    const full = b - a, room = dir < 0 ? beak.x - 22 * S : W - 22 * S - beak.x;
    f.voice = v.mode === "live" ? live.value : -1;
    f.song = { x: beak.x, y: beak.y, dir, speed: room / 10, low: a + full * 0.98 + shift, step: full * 0.092, now: live.value, life: 40, solid: mist.value };
    return f;
  }, [birds, W, H]);

  const k = Math.max(1, PixelRatio.get() / 1.5) * (rough ? 1.4 : 1), dot = StyleSheet.flatten({ width: W / k, height: H / k, transform: [{ scale: k }], transformOrigin: "0 0" as const });
  const ground2 = useDerivedValue(() => {
    const f = frame.value, sun = sunAt(hour.value, W, f.horizon, S);
    return { dot1: k, size: [W, H], S, hz: f.horizon, top: top.value - roll.value, hour: hour.value, time: clock.value, sun: [sun.x, sun.y], eye: [0, 0], zoom: zoom.value, blur: blur.value };
  });
  const air2 = useDerivedValue(() => {
    const f = frame.value, s = f.song, sun = sunAt(hour.value, W, f.horizon, S), notes: number[] = [];
    for (let i = 0; i < 14; i++) notes.push(...(f.notes[i] ?? [0, 0, 0, 0]));
    return { dot1: k, notes, many: Math.min(14, f.notes.length), beak: s ? [s.x, s.y] : [0, 0], dir: s ? s.dir : 1, speed: s ? Math.max(1, s.speed) : 1, low: s ? s.low : 0, pitch: s ? s.step : 1, now: s ? s.now : 0, life: s ? s.life : 1, solid: s && s.now > 0 ? s.solid : 0, S, time: clock.value, sun: [sun.x, sun.y], hour: hour.value };
  });
  const pen = useMemo(() => Skia.Paint(), []), pictures = useMemo(() => Skia.PictureRecorder(), []);
  const flock = useDerivedValue(() => {
    const canvas = pictures.beginRecording(Skia.XYWHRect(0, 0, W, H));
    drawStage(canvas, pen, frame.value);
    return pictures.finishRecordingAsPicture();
  }, [birds, W, H]);
  const shown = useSharedValue(kept.ground ? 1 : 0);
  useEffect(() => { if (ground) shown.value = withTiming(1, { duration: Date.now() - start < 400 ? 0 : 500 }); }, [ground]);
  const appear = useAnimatedStyle(() => ({ opacity: shown.value }));

  const view = (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden style={[StyleSheet.absoluteFill, { overflow: "hidden", backgroundColor: "#131c38" }]}>
      {ground ? (
        <Animated.View style={[StyleSheet.absoluteFill, appear]}>
          <View style={dot}>
            <Canvas style={{ flex: 1 }}>
              <Fill>
                <Shader source={scene} uniforms={ground2}>
                  <ImageShader image={ground.sharp} tx="clamp" ty="clamp" sampling={{ filter: FilterMode.Linear, mipmap: MipmapMode.None }} />
                  <ImageShader image={ground.soft} tx="clamp" ty="clamp" sampling={{ filter: FilterMode.Linear, mipmap: MipmapMode.None }} />
                </Shader>
              </Fill>
              <Fill><Shader source={breath} uniforms={air2} /></Fill>
            </Canvas>
          </View>
        </Animated.View>
      ) : null}
      <Canvas style={StyleSheet.absoluteFill}><Picture picture={flock} /></Canvas>
    </View>
  );
  /** Another page may be scrolled further than the last one. */
  const scroll = (y: number): void => { if (Math.abs(roll.value - y) > 1) roll.value = withTiming(y, { duration: reduced ? 0 : 400 }); };
  return { roll, scroll, set, ready: birds > 0, view };
}
