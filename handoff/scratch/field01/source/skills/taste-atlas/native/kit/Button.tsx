// The button is its own status line. Return a promise from onPress and it goes busy, then says how it ended: a drawn tick and
// `done`, or a shake and `failed`, and pressing it again retries. No alert, no toast, and it cannot be pressed twice.
import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, type StyleProp, View, type ViewStyle } from "react-native";
import Animated, { cancelAnimation, Easing, FadeIn, useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { feel } from "./haptics";
import { Icon, type IconName } from "./Icon";
import { Press } from "./Press";
import { mix, useTheme } from "./theme";
import { Txt } from "./Txt";

type State = "idle" | "busy" | "done" | "failed";
type Props = {
  label: string;
  onPress: () => unknown | Promise<unknown>;
  /** `main` once per screen. `quiet` for everything beside it. `danger` for loss that cannot be undone. */
  look?: "main" | "quiet" | "danger";
  busy?: string;
  done?: string;
  failed?: string;
  /** Keep the done state, for example when the screen is about to close. */
  stays?: boolean;
  icon?: IconName;
  disabled?: boolean;
  /** Shows a state without running it, for previews. */
  state?: State;
  style?: StyleProp<ViewStyle>;
};

export function Button({ label, onPress, look = "main", busy = "One moment", done = "Done", failed = "Didn’t work. Try again", stays, icon, disabled, state: shown, style }: Props) {
  const t = useTheme();
  const reduced = useReducedMotion();
  const [own, setState] = useState<State>("idle");
  const state = shown ?? own;
  const shake = useSharedValue(0);
  const alive = useRef(true);
  useEffect(() => () => { alive.current = false; }, []);
  useEffect(() => {
    if (own !== "done" || stays) return;
    const id = setTimeout(() => setState("idle"), 1800);
    return () => clearTimeout(id);
  }, [own, stays]);

  async function press() {
    if (state === "busy" || (state === "done" && stays)) return;
    const work = onPress();
    if (!(work instanceof Promise)) return;
    setState("busy");
    const ok = await work.then(() => true, () => false);
    if (!alive.current) return;
    setState(ok ? "done" : "failed");
    AccessibilityInfo.announceForAccessibility(ok ? done : failed);
    if (ok) return feel.done();
    feel.wrong();
    if (!reduced) shake.value = withSequence(...[-9, 8, -5, 3, 0].map((x) => withTiming(x, { duration: 55 })));
  }

  const c = t.colour;
  const quiet = { fill: c.sunken, text: "ink" } as const;
  const { fill, text } = state === "failed" ? ({ fill: c.bad, text: "onBad" } as const)
    : state === "done" ? ({ fill: c.good, text: "onGood" } as const)
    : look === "danger" ? ({ fill: c.sunken, text: "badText" } as const)
    : look === "quiet" ? quiet : ({ fill: c.action, text: "onAction" } as const);
  const words = { idle: label, busy, done, failed }[state];
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));

  return (
    <Animated.View style={[move, style]}>
      <Press
        onPress={press}
        disabled={disabled}
        accessibilityLabel={words}
        accessibilityState={{ busy: state === "busy", disabled: !!disabled }}
        edge={mix(fill, "#000000", 0.34)}
        style={{ minHeight: 56, paddingHorizontal: 20, paddingVertical: 13, borderRadius: t.radius.control, backgroundColor: fill, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10 }}
      >
        {state === "busy" ? <Spinner colour={c[text]} still={reduced} /> : state === "done" ? <Tick colour={c[text]} /> : icon && state === "idle" ? <Icon name={icon} tone={text} /> : null}
        <Animated.View key={state} entering={FadeIn.duration(t.motion.fade)} style={{ flexShrink: 1 }}>
          <Txt as="button" tone={text} style={{ textAlign: "center" }}>{words}</Txt>
        </Animated.View>
      </Press>
    </Animated.View>
  );
}

const Stroke = Animated.createAnimatedComponent(Path);

function Tick({ colour }: { colour: string }) {
  const drawn = useSharedValue(0);
  useEffect(() => { drawn.value = withTiming(1, { duration: 320, easing: Easing.out(Easing.cubic) }); }, [drawn]);
  const props = useAnimatedProps(() => ({ strokeDashoffset: 24 * (1 - drawn.value) }));
  return <Svg width={22} height={22}><Stroke d="M4 11.5l5 5L18.5 6" stroke={colour} strokeWidth={3} fill="none" strokeDasharray={24} animatedProps={props} /></Svg>;
}

function Spinner({ colour, still }: { colour: string; still: boolean }) {
  const turn = useSharedValue(0);
  useEffect(() => {
    if (!still) turn.value = withRepeat(withTiming(360, { duration: 800, easing: Easing.linear }), -1);
    return () => cancelAnimation(turn);
  }, [still, turn]);
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));
  return (
    <Animated.View style={[{ width: 22, height: 22 }, spin]}>
      <Svg width={22} height={22}><Circle cx={11} cy={11} r={8.5} stroke={colour} strokeWidth={3} fill="none" strokeDasharray="34 60" /></Svg>
    </Animated.View>
  );
}

/** Bar and corner actions. 44 pt whatever the icon size; the label is not optional because nobody can see a name here. */
export function IconButton({ name, label, onPress, filled, disabled }: { name: IconName; label: string; onPress: () => void; filled?: boolean; disabled?: boolean }) {
  const t = useTheme();
  return (
    <Press
      kind={filled ? "button" : "icon"}
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      edge={filled ? mix(t.colour.action, "#000000", 0.34) : undefined}
      style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center", borderRadius: t.radius.control, backgroundColor: filled ? t.colour.action : undefined }}
    >
      <View><Icon name={name} tone={filled ? "onAction" : undefined} /></View>
    </Press>
  );
}
