// The one file the flows share: a small stack that stands in for your router, so a whole flow runs from one component.
// In an app use expo-router: a push is `router.push`, a sheet is `presentation: "formSheet"`, `finish` is
// `router.dismissAll()` then `router.replace()`, `home` is `router.dismissAll()`, `lock` is `gestureEnabled: false` plus `usePreventRemove`.
import { createContext, useContext, useEffect, useRef, useState, type ComponentRef, type ComponentType, type ReactElement } from "react";
import { BackHandler, Platform, StyleSheet, View, useWindowDimensions } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

export type Nav = {
  push: (name: string) => void;
  /** One step back. False when this is the first screen or the screen is locked. */
  back: () => boolean;
  /** All the way back to the first screen that still exists. */
  home: () => void;
  /** Go forward and forget what came before: nobody swipes back into a paid order. */
  finish: (name: string) => void;
  /** While true (a payment on its way) back and swipes do nothing. */
  lock: (on: boolean) => void;
};
/** What a host (the lab, a preview) can pass in: which screen or state to open on, and a way to step back from outside. */
export type Host = { at?: string; onDepth?: (depth: number) => void; onScreen?: (name: string) => void; back?: { current: (() => boolean) | null } };
export const FlowHost = createContext<Host>({});
const NavContext = createContext<Nav | null>(null);

export function useNav(): Nav {
  const nav = useContext(NavContext);
  if (!nav) throw new Error("useNav needs a FlowStack above it");
  return nav;
}

type Props = {
  screens: Record<string, ComponentType>;
  /** The screens under the one to open on, first to last. One name opens the flow at its start. */
  trail: string[];
  /** Screens that rise from the bottom and are dragged down by their grabber. */
  sheets?: string[];
  background: string;
  /** Screens change in place: one fades out, the next fades in. For a flow whose picture stays behind them all. */
  fade?: boolean;
  /** The name of the screen in front, each time it changes. */
  onScreen?: (name: string) => void;
};
const ease = { duration: 380, easing: Easing.bezier(0.22, 0.8, 0.2, 1) };

export function FlowStack({ screens, trail, sheets = [], background, fade = false, onScreen }: Props): ReactElement {
  const host = useContext(FlowHost);
  const [names, setNames] = useState(trail);
  const [floor, setFloor] = useState(0); // screens under it are finished with and gone
  const [top, setTop] = useState(trail.length - 1);
  const pos = useSharedValue(trail.length - 1); // where the stack is, in screens; halfway through a swipe it is 1.5
  const locked = useRef(false);
  const live = useRef({ names, floor, top });
  live.current = { names, floor, top };

  const land = (index: number): void => {
    if (live.current.top === index) setNames((all) => all.slice(0, index + 1));
  };
  const travel = (index: number, then: (index: number) => void): void => {
    pos.value = withTiming(index, ease, (done) => { if (done) scheduleOnRN(then, index); });
  };
  const forward = (name: string, then: (index: number) => void): void => {
    const next = live.current.top + 1;
    live.current.top = next;
    locked.current = false;
    setNames((all) => [...all.slice(0, next), name]);
    setTop(next);
    travel(next, then);
  };
  const back = (): boolean => {
    if (locked.current || live.current.top <= live.current.floor) return false;
    const next = live.current.top - 1;
    live.current.top = next;
    setTop(next);
    travel(next, land);
    return true;
  };
  const home = (): void => {
    const next = live.current.floor;
    live.current.top = next;
    locked.current = false;
    setTop(next);
    travel(next, land);
  };
  const nav = useRef<Nav>({ push: (name) => forward(name, land), back, home, finish: (name) => forward(name, setFloor), lock: (on) => { locked.current = on; } }).current;

  useEffect(() => { host.onDepth?.(top - floor); }, [top, floor]);
  useEffect(() => { const name = live.current.names[top] ?? ""; onScreen?.(name); host.onScreen?.(name); }, [top]);
  useEffect(() => {
    if (host.back) host.back.current = back;
    const hardware = BackHandler.addEventListener("hardwareBackPress", () => locked.current || back());
    const escape = (e: KeyboardEvent): void => { if (e.key === "Escape" && back()) e.stopPropagation(); };
    if (Platform.OS === "web") document.addEventListener("keydown", escape);
    return () => {
      hardware.remove();
      if (Platform.OS === "web") document.removeEventListener("keydown", escape);
    };
  }, []);

  return (
    <NavContext.Provider value={nav}>
      <View style={{ flex: 1, backgroundColor: sheets.includes(names[top] ?? "") ? "#000" : background, overflow: "hidden" }}>
        {names.map((name, i) => {
          const Screen = screens[name];
          return i < floor || !Screen ? null : (
            <Card key={`${i}-${name}`} index={i} top={top} pos={pos} sheet={sheets.includes(name)} under={sheets.includes(names[i + 1] ?? "")}
              first={i === floor} background={background} fade={fade} locked={locked} onBack={back}>
              <Screen />
            </Card>
          );
        })}
      </View>
    </NavContext.Provider>
  );
}

type CardProps = {
  index: number; top: number; pos: SharedValue<number>; sheet: boolean; under: boolean; first: boolean; background: string; fade: boolean;
  locked: { current: boolean }; onBack: () => boolean; children: ReactElement;
};
function Card({ index, top, pos, sheet, under, first, background, fade, locked, onBack, children }: CardProps): ReactElement {
  const { width, height } = useWindowDimensions();
  const reduced = useReducedMotion();
  const box = useRef<ComponentRef<typeof View>>(null);
  const active = index === top;
  // The covered screen leaves the reading and tab order; the new one takes the focus.
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const el = box.current as unknown as HTMLElement | null;
    if (!el) return;
    el.style.outline = "none"; // it takes the focus for the reading order; a ring round the whole screen says nothing
    el.inert = !active;
    if (active && index) el.focus({ preventScroll: true });
  }, [active]);

  const place = useAnimatedStyle(() => {
    const ahead = Math.min(1, Math.max(0, index - pos.value)), behind = Math.min(1, Math.max(0, pos.value - index));
    if (fade) return { opacity: Math.max(0, 1 - Math.max(ahead, behind) * 2), transform: [] };
    if (reduced) return { opacity: 1 - ahead, transform: [] };
    if (sheet) return { opacity: 1, transform: [{ translateY: ahead * height }] };
    return { opacity: 1, transform: [{ translateX: ahead * width - (under ? 0 : behind * width * 0.28) }, { scale: under ? 1 - behind * 0.05 : 1 }] };
  });
  const shade = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, pos.value - index)) * (under ? 0.45 : 0.22) }));

  const settle = (away: number, speed: number): void => {
    if (away + speed * 0.18 > 0.38 && !locked.current && onBack()) return;
    pos.value = withTiming(index, ease);
  };
  const pan = usePanGesture({
    activeOffsetX: sheet ? undefined : 6,
    activeOffsetY: sheet ? 6 : undefined,
    enabled: active && !first,
    onUpdate: (e) => {
      "worklet";
      pos.value = index - Math.min(1, Math.max(0, sheet ? e.translationY / height : e.translationX / width));
    },
    onDeactivate: (e) => {
      "worklet";
      scheduleOnRN(settle, sheet ? e.translationY / height : e.translationX / width, sheet ? e.velocityY / height : e.velocityX / width);
    },
  });
  return (
    <Animated.View ref={box} testID="screen" tabIndex={-1} accessibilityElementsHidden={!active} importantForAccessibility={active ? "auto" : "no-hide-descendants"}
      style={[StyleSheet.absoluteFill, { backgroundColor: background }, sheet && s.sheet, index < top - 1 && { display: "none" }, place]}>
      {children}
      {active || fade ? null : <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: "#000" }, shade]} />}
      {first ? null : (
        <GestureDetector gesture={pan}>
          <View style={sheet ? s.grabArea : s.edge}>{sheet ? <View style={s.grabber} /> : null}</View>
        </GestureDetector>
      )}
    </Animated.View>
  );
}

const s = StyleSheet.create({
  sheet: { top: 54, borderTopLeftRadius: 30, borderTopRightRadius: 30, borderCurve: "continuous", overflow: "hidden" },
  edge: { position: "absolute", left: 0, top: 0, bottom: 0, width: 18 },
  grabArea: { position: "absolute", left: 0, right: 0, top: 0, height: 30, alignItems: "center", paddingTop: 8 },
  grabber: { width: 38, height: 5, borderRadius: 3, backgroundColor: "#8886" },
});
