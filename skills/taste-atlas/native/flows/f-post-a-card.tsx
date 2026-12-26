// Compose something, lose the connection, lose nothing. The card is one object from the first tap to the postmark: it turns over
// in place to be written on, goes through the slot of the box, waits in your bag when there is no signal, and comes back to be kept.
// Everything drawn comes off the same two-ink press (post-a-card/): red, blue, and the dark where they meet.
import { useFonts } from "expo-font";
import * as Haptics from "expo-haptics";
import { createContext, useContext, useEffect, useRef, useState, type ComponentRef, type ReactElement, type ReactNode, type Ref } from "react";
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions, type TextInputProps, type ViewStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { Easing, FadeIn, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming, type SharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path, Rect } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { HEM, SIZE, SLOT, bag, box, mark, stamp, table, van, wall, type Fonts, type PrintId } from "./post-a-card/plates";
import { Front as Picture, Printed, useInks } from "./post-a-card/Printed";
import { FlowHost, FlowStack, useNav } from "./stack";

export const meta = {
  id: "f-post-a-card",
  name: "A postcard, on paper",
  job: "Make something and send it",
  feel: "Pick a two-ink print, turn it over to write, push it through the slot, and if there is no signal watch it wait in your bag until it goes",
  when: "composing anything that is sent: a message, a listing, a report. It shows drafts, field errors, a send that fails safely and one you can still stop",
  deps: ["@shopify/react-native-skia", "react-native-reanimated", "react-native-gesture-handler", "react-native-worklets", "react-native-svg", "expo-haptics", "expo-font"],
  screens: [
    { id: "front", name: "Choose a front" },
    { id: "write", name: "Turn it over and write" },
    { id: "send", name: "Through the slot" },
    { id: "posted", name: "Postmarked" },
  ],
  states: [
    { id: "address", name: "An address that won't arrive", after: "write" },
    { id: "bag", name: "No signal, kept in the bag", after: "send" },
    { id: "box", name: "In the box, you can still stop it", after: "send" },
  ],
};

const paper = "#fcf7ed", red = "#c42a14", blue = "#2037cf", dark = "#1d1238", soft = "#4a4668";
const PRINTS: { id: PrintId; name: string; words: string }[] = [
  { id: "swim", name: "The early swim", words: "Water: 9°" },
  { id: "tram", name: "Last tram home", words: "Line 6" },
  { id: "lemon", name: "Market lemons", words: "3 for 1" },
  { id: "dog", name: "Somebody’s dog", words: "Good boy" },
];
type Person = { name: string; street: string; city: string };
const PEOPLE: Person[] = [
  { name: "Nonna Carla", street: "Via Orefici 14", city: "40124 Bologna, Italy" },
  { name: "Theo Lind", street: "Ringvägen", city: "118 60 Stockholm, Sweden" },
];
const NOBODY: Person = { name: "", street: "", city: "" };
const MAX = 220;
const missing = (p: Person): string => (!p.name.trim() ? "Who is it for?" : !p.street.trim() ? "Add a street and a number" : !/\d/.test(p.street) ? "The house number is missing" : !p.city.trim() ? "Add a postcode and a town" : "");

/** Where the card is: its middle, its width, its tilt, and the line below which something stands in front of it. */
type Pose = { x: number; y: number; w: number; tilt?: number; clip?: number };
type Place = "hand" | "bag" | "box" | "gone";
type Card = {
  inks: Fonts; full: number; print: number; setPrint: (n: number) => void; words: string; setWords: (s: string) => void; text: string; setText: (s: string) => void;
  to: Person; setTo: (p: Person) => void; online: boolean; setOnline: (b: boolean) => void; where: Place; setWhere: (p: Place) => void; clear: () => void;
  tried: boolean; setTried: (b: boolean) => void; stamped: boolean; setStamped: (b: boolean) => void;
  screen: string; shown: boolean; settle: (name: string, pose: Pose) => void; move: Move;
};
type Move = { x: SharedValue<number>; y: SharedValue<number>; w: SharedValue<number>; tilt: SharedValue<number>; turn: SharedValue<number>; clip: SharedValue<number>; lift: SharedValue<number>; hit: SharedValue<number>; give: SharedValue<number> };
const CardContext = createContext<Card>(null!);
const useCard = (): Card => useContext(CardContext);
const now = { duration: 0 }, over = { duration: 640, easing: Easing.bezier(0.5, 0, 0.15, 1) };

export default function PostACard(): ReactElement {
  const { at } = useContext(FlowHost);
  const [ready] = useFonts({ Stamp: require("./fonts/BowlbyOne-Regular.ttf"), Hand: require("./fonts/PatrickHand-Regular.ttf") });
  const inks = useInks();
  const reduced = useReducedMotion(), { width, height } = useWindowDimensions(), { top, bottom } = useSafeAreaInsets();
  const first = !at || at === "front" ? "front" : at === "address" ? "write" : at === "bag" || at === "box" ? "send" : at;
  const sample = first !== "front";
  const [print, choose] = useState(0);
  const [words, setWords] = useState(PRINTS[0].words);
  const [text, setText] = useState(sample ? "Went in before breakfast. Nine degrees, two swans, one very surprised man with a kayak. You would have hated it. Come in June." : "");
  const [to, setTo] = useState<Person>(at === "address" ? PEOPLE[1] : sample ? PEOPLE[0] : NOBODY);
  const [online, setOnline] = useState(at === "box"); // the first post of the day meets a dead spot
  const [where, setWhere] = useState<Place>(at === "bag" ? "bag" : at === "box" ? "box" : at === "posted" ? "gone" : "hand");
  const [tried, setTried] = useState(at === "address");
  const [stamped, setStamped] = useState(first === "send" || first === "posted");
  const [screen, setScreen] = useState(first);
  const [shown, setShown] = useState(first !== "front"); // on the first screen the card is still one of four
  // The size it has under your pen. Everywhere else it is the same card, seen from further away.
  const full = Math.round(Math.min(width - 28, (height - top - bottom - 150) * 0.75, 420));
  const move: Move = {
    x: useSharedValue(width / 2), y: useSharedValue(height / 2), w: useSharedValue(full), tilt: useSharedValue(0), turn: useSharedValue(first === "write" || first === "posted" ? 1 : 0),
    clip: useSharedValue(height * 2), lift: useSharedValue(0), hit: useSharedValue(at === "posted" && reduced ? 1 : 0), give: useSharedValue(0),
  };
  const poses = useRef<Record<string, Pose>>({}), live = useRef(screen), placed = useRef(false);
  const go = (p: Pose, jump: boolean): void => {
    const how = jump || reduced ? now : over;
    move.x.value = withTiming(p.x, how); move.y.value = withTiming(p.y, how); move.w.value = withTiming(p.w, how); move.tilt.value = withTiming(p.tilt ?? 0, how);
    move.clip.value = p.clip ?? height * 2;
  };
  const settle = (name: string, pose: Pose): void => {
    const was = poses.current[name];
    poses.current[name] = pose;
    if (name === live.current && JSON.stringify(was) !== JSON.stringify(pose)) { go(pose, !placed.current || name === "front"); placed.current = true; }
  };
  const back = useRef<ReturnType<typeof setTimeout>>(undefined);
  const onScreen = (name: string): void => {
    if (name === live.current) return;
    live.current = name; setScreen(name); clearTimeout(back.current);
    if (name === "front") back.current = setTimeout(() => setShown(false), reduced ? 0 : 680); else setShown(true);
    if (name === "write") { setWhere("hand"); setStamped(false); }
    move.turn.value = withTiming(name === "write" || name === "posted" ? 1 : 0, reduced ? now : over);
    const pose = poses.current[name];
    if (pose) go(pose, false);
  };
  useEffect(() => () => clearTimeout(back.current), []);

  if (!ready || !inks) return <View style={{ flex: 1, backgroundColor: paper }} />;
  const trail = first === "front" || first === "posted" ? [first] : first === "write" ? ["front", "write"] : ["front", "write", "send"];
  return (
    <CardContext.Provider value={{
      inks, full, print, words, setWords, text, setText, to, setTo, online, setOnline, where, setWhere, tried, setTried, stamped, setStamped, screen, shown, settle, move,
      setPrint: (n) => { if (PRINTS.some((p) => p.words === words)) setWords(PRINTS[n].words); choose(n); },
      clear: () => { setText(""); setWords(PRINTS[print].words); setTo(NOBODY); setWhere("hand"); setTried(false); setStamped(false); move.hit.value = 0; },
    }}>
      <View style={{ flex: 1, backgroundColor: paper }}>
        <View style={StyleSheet.absoluteFill} aria-hidden pointerEvents="none"><Printed w={width} h={height} k={1} of={`table ${bottom}`} draw={(p) => table(p, width, height, height - bottom - 148)} /></View>
        <FlowStack fade background="transparent" trail={trail} onScreen={onScreen} screens={{ front: Front, write: Write, send: Send, posted: Posted }} />
        <TheCard />
      </View>
    </CardContext.Provider>
  );
}

/** The card itself, above every screen. */
function TheCard(): ReactElement {
  const card = useCard(), { move, full, screen, shown, inks, to, text, tried } = card;
  const { fontScale, height } = useWindowDimensions(), { top } = useSafeAreaInsets(), reduced = useReducedMotion();
  const u = full / 300, writing = screen === "write", kept = screen === "posted";
  const outer = useRef<ComponentRef<typeof View>>(null), message = useRef<ComponentRef<typeof TextInput>>(null), street = useRef<ComponentRef<typeof TextInput>>(null), city = useRef<ComponentRef<typeof TextInput>>(null);
  useEffect(() => {
    if (Platform.OS !== "web") return;
    (outer.current as unknown as HTMLElement | null)?.toggleAttribute("inert", !writing && !kept);
    // With a mouse and a keyboard you can start typing at once. On a phone the keyboard waits until you ask.
    if (writing && !text && window.matchMedia("(hover: hover)").matches) { const wait = setTimeout(() => (message.current as unknown as HTMLElement | null)?.focus({ preventScroll: true }), 700); return () => clearTimeout(wait); }
  }, [writing, kept]);
  // The keyboard covers the address, so the card moves up with it.
  const low = useRef(false);
  useEffect(() => {
    const up = (kb: number): void => {
      const end = move.y.value + full / 1.5;
      move.lift.value = withTiming(low.current && kb ? Math.min(0, height - kb - 10 - end) : 0, { duration: reduced ? 0 : 240 });
    };
    const on = Keyboard.addListener("keyboardDidShow", (e) => up(e.endCoordinates.height)), off = Keyboard.addListener("keyboardDidHide", () => up(0));
    return () => { on.remove(); off.remove(); };
  }, [height, top, full]);
  const clip = useAnimatedStyle(() => ({ height: move.clip.value }));
  const place = useAnimatedStyle(() => ({ transform: [{ translateX: move.x.value - full / 2 }, { translateY: move.y.value + move.lift.value - full / 1.5 }, { scale: (move.w.value / full) * (1 - move.give.value * 0.035) * (1 + 0.05 * Math.sin(move.turn.value * Math.PI)) }, { rotate: `${move.tilt.value - move.give.value * 0.8}deg` }] }));
  const face = useAnimatedStyle(() => ({ transform: [{ perspective: 1400 }, { rotateY: `${move.turn.value * 180}deg` }], opacity: move.turn.value > 0.5 ? 0 : 1 }));
  const reverse = useAnimatedStyle(() => ({ transform: [{ perspective: 1400 }, { rotateY: `${180 + move.turn.value * 180}deg` }], opacity: move.turn.value > 0.5 ? 1 : 0, zIndex: move.turn.value > 0.5 ? 1 : 0 }));
  const smack = useAnimatedStyle(() => ({ opacity: Math.min(1, move.hit.value * 1.6), transform: [{ scale: 2.1 - 1.1 * move.hit.value }, { rotate: "-13deg" }] }));
  const [turned, setTurned] = useState(true);
  useEffect(() => { if (kept) setTurned(true); }, [kept]);
  const flip = (): void => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); move.turn.value = withTiming(turned ? 0 : 1, reduced ? now : over); setTurned(!turned); };
  const [focus, ring] = useRing();
  // Handwriting gets smaller as the card fills up, the way it does.
  const letters = Math.max(1, text.length + (text.split("\n").length - 1) * 18), bigger = Math.min(fontScale, 1.3);
  const size = Math.min(23 * bigger, Math.max(16.4 * (writing ? bigger : 1), Math.sqrt(37500 / (letters * 0.6)))) * u;
  const put = (more: Partial<Person>): void => card.setTo({ ...to, ...more });
  const send = (): void => { if (missing(to) || !text.trim()) card.setTried(true); };
  const line = (n: number): ViewStyle => ({ position: "absolute", left: 18 * u, right: 18 * u, top: (240 + n * 41) * u, height: 41 * u });
  const { id, name } = PRINTS[card.print], left = MAX - text.length;
  return (
    <Animated.View ref={outer} pointerEvents={writing || kept ? "box-none" : "none"} accessibilityElementsHidden={!writing && !kept} importantForAccessibility={writing || kept ? "auto" : "no-hide-descendants"} style={[{ position: "absolute", left: 0, right: 0, top: 0, overflow: "hidden", opacity: shown ? 1 : 0 }, clip]}>
      <Animated.View pointerEvents="box-none" style={[{ position: "absolute", left: 0, top: 0, width: full, height: full / 0.75 }, place]}>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, s.shadow, face]}><Picture id={id} name={name} words={card.words} width={full} inks={inks} /></Animated.View>
        <Animated.View pointerEvents={writing ? "auto" : "none"} accessibilityElementsHidden={!writing} importantForAccessibility={writing ? "auto" : "no-hide-descendants"} style={[StyleSheet.absoluteFill, s.shadow, { backgroundColor: paper }, reverse]}>
          <TextInput ref={message} accessibilityLabel="Your message" placeholder="Write it as you would say it" placeholderTextColor="#625d80" value={text} onChangeText={card.setText} onFocus={() => { low.current = false; }} editable={writing} tabIndex={writing ? 0 : -1} multiline maxLength={MAX} scrollEnabled={bigger > 1}
            allowFontScaling={false} style={[s.hand, { position: "absolute", left: 18 * u, top: 15 * u, width: 204 * u, height: 198 * u, fontSize: size, lineHeight: size * 1.2, textAlignVertical: "top" }]} />
          <View style={{ position: "absolute", right: 15 * u, top: 15 * u, width: 62 * u, height: 76 * u, alignItems: "center", justifyContent: "center" }}>
            {card.stamped ? <Sticker /> : <><Svg width="100%" height="100%" viewBox="0 0 62 76" style={StyleSheet.absoluteFill}><Rect x={2} y={2} width={58} height={72} fill="none" stroke={blue} strokeWidth={1.4} strokeDasharray="5 4" /></Svg><Text allowFontScaling={false} style={{ fontFamily: "Hand", fontSize: 14 * u, lineHeight: 17 * u, color: blue, textAlign: "center" }}>Stamp{"\n"}here</Text></>}
          </View>
          {card.where === "gone" ? <Animated.View pointerEvents="none" style={[{ position: "absolute", right: 9 * u, top: 104 * u }, smack]}><Printed w={90} h={90} k={0.82 * u} bare of="mark" draw={(p) => mark(p, inks)} /></Animated.View> : null}
          <Text accessibilityLiveRegion="polite" maxFontSizeMultiplier={1.2} style={[s.note, { position: "absolute", right: 18 * u, top: 211 * u, fontSize: 14, lineHeight: 18 }, left === 0 && { color: red }]}>{!writing || left > 40 ? "" : `${left} ${left === 1 ? "letter" : "letters"} left`}</Text>
          <View style={{ position: "absolute", left: 18 * u, right: 18 * u, top: 233 * u, height: 2.5, backgroundColor: blue }} />
          <Line style={line(0)} size={19 * u * Math.min(bigger, 1.2)} accessibilityLabel="Name" placeholder="Name" value={to.name} editable={writing} tabIndex={writing ? 0 : -1} onChangeText={(v) => put({ name: v })} onFocus={() => { low.current = true; }} autoComplete="name" returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => street.current?.focus()} bad={tried && writing && !to.name.trim()} />
          <Line style={line(1)} size={19 * u * Math.min(bigger, 1.2)} input={street} accessibilityLabel="Street and number" placeholder="Street and number" value={to.street} editable={writing} tabIndex={writing ? 0 : -1} onChangeText={(v) => put({ street: v })} onFocus={() => { low.current = true; }} autoComplete="street-address" returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => city.current?.focus()} bad={tried && writing && !!to.name.trim() && !/\d/.test(to.street)} />
          <Line style={line(2)} size={19 * u * Math.min(bigger, 1.2)} input={city} accessibilityLabel="Postcode, town and country" placeholder="Postcode, town, country" value={to.city} editable={writing} tabIndex={writing ? 0 : -1} onChangeText={(v) => put({ city: v })} onFocus={() => { low.current = true; }} returnKeyType="done" onSubmitEditing={send} bad={tried && writing && /\d/.test(to.street) && !to.city.trim()} />
          <Text allowFontScaling={false} accessible={false} style={{ position: "absolute", left: 18 * u, bottom: 7 * u, fontFamily: "Hand", fontSize: 12 * u, lineHeight: 16 * u, color: blue }}>{name}, in two inks</Text>
        </Animated.View>
        {kept ? <Pressable {...focus} accessibilityRole="button" accessibilityLabel={turned ? `The back of the card. ${text} To ${to.name}, ${to.street}, ${to.city}. Turn it over` : `The front of the card, ${name}, ${card.words}. Turn it over`} onPress={flip} style={[StyleSheet.absoluteFill, { zIndex: 2 }, ring]} /> : null}
      </Animated.View>
    </Animated.View>
  );
}
/** It comes down once, hard, when you say so. */
function Sticker(): ReactElement {
  const { inks, full } = useCard(), reduced = useReducedMotion(), at = useSharedValue(reduced ? 1 : 0);
  useEffect(() => { at.value = withTiming(1, { duration: reduced ? 0 : 190, easing: Easing.in(Easing.quad) }); }, []);
  const land = useAnimatedStyle(() => ({ opacity: Math.min(1, at.value * 2), transform: [{ scale: 1.9 - 0.9 * at.value }, { rotate: `${-14 + 16 * at.value}deg` }] }));
  return <Animated.View style={land}><Printed w={SIZE.stamp[0]} h={SIZE.stamp[1]} k={full / 300} of="stamp" draw={(p) => stamp(p, inks)} /></Animated.View>;
}
/** One ruled line of the address. The rule thickens under your pen, and turns red when something is missing. */
function Line({ bad, input, size, style, onFocus, ...rest }: TextInputProps & { bad: boolean; size: number; input?: Ref<ComponentRef<typeof TextInput>> }): ReactElement {
  const [on, setOn] = useState(false);
  return <TextInput ref={input} placeholderTextColor="#625d80" allowFontScaling={false} {...rest} onFocus={(e) => { setOn(true); onFocus?.(e); }} onBlur={() => setOn(false)} style={[s.hand, { fontSize: size, borderBottomWidth: on || bad ? 3 : 1.5, borderColor: bad ? "#e0351d" : on ? blue : "#8d8cb0" }, style]} />;
}

function Front(): ReactElement {
  const { top } = useSafeAreaInsets(), { width, height } = useWindowDimensions();
  const nav = useNav(), card = useCard(), reduced = useReducedMotion(), { inks } = card;
  const started = !!card.text.trim() || !!card.to.name, low = height < 720;
  const [room, setRoom] = useState({ y: 0, h: 0 });
  const w = room.h ? Math.round(Math.min(width - 100, (room.h - 26) * 0.75, 420)) : 0, step = w + 18, last = PRINTS.length - 1;
  const at = useSharedValue(card.print), from = useSharedValue(0);
  useEffect(() => { if (w) card.settle("front", { x: width / 2, y: room.y + room.h / 2, w, tilt: 0 }); }, [w, room.y, room.h, width]);
  const go = (n: number): void => {
    const to = Math.min(last, Math.max(0, n));
    if (to !== card.print) { Haptics.selectionAsync(); card.setPrint(to); }
    at.value = reduced ? withTiming(to, now) : withSpring(to, { dampingRatio: 0.82, duration: 520 });
  };
  // Letting go of a mouse is also a click on the card under it: that one does not count.
  const loose = useRef(0);
  const drop = (n: number): void => { loose.current = Date.now(); go(n); };
  const pan = usePanGesture({
    activeOffsetX: [-6, 6], failOffsetY: [-22, 22],
    onActivate: () => { "worklet"; from.value = at.value; },
    onUpdate: (e) => { "worklet"; const to = from.value - e.translationX / step; at.value = to < 0 ? to * 0.35 : to > last ? last + (to - last) * 0.35 : to; },
    onDeactivate: (e) => { "worklet"; const by = -e.translationX / step - e.velocityX / 2600; scheduleOnRN(drop, Math.round(from.value) + (Math.abs(by) < 0.15 ? 0 : Math.sign(by) * Math.max(1, Math.round(Math.abs(by))))); },
  });
  const [focus, ring] = useRing();
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <Text accessibilityRole="header" maxFontSizeMultiplier={1.2} style={[s.title, { marginTop: top + (low ? 12 : 26), marginHorizontal: 22, color: paper }, low && { fontSize: 32, lineHeight: 36 }]}>Pick a front.</Text>
      <GestureDetector gesture={pan}>
        <View {...focus} {...keys({ ArrowRight: () => go(card.print + 1), ArrowLeft: () => go(card.print - 1) })} tabIndex={0} accessible accessibilityRole="adjustable" accessibilityLabel="Print on the front" accessibilityValue={{ text: `${PRINTS[card.print].name}, ${card.print + 1} of ${PRINTS.length}` }}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]} onAccessibilityAction={(e) => go(card.print + (e.nativeEvent.actionName === "increment" ? 1 : -1))}
          onLayout={(e) => setRoom({ y: e.nativeEvent.layout.y, h: e.nativeEvent.layout.height })} style={[{ flex: 1, minHeight: 150, overflow: "hidden" }, ring, { outlineOffset: -4 }]}>
          {w ? PRINTS.map((p, i) => <Choice key={p.id} at={at} i={i} step={step} w={w} left={(width - w) / 2} top={(room.h - w / 0.75) / 2} away={card.shown && i === card.print} onPress={() => { if (Date.now() - loose.current > 200) go(i); }}><Picture id={p.id} name={p.name} words={i === card.print ? card.words : p.words} width={w} inks={inks} /></Choice>) : null}
        </View>
      </GestureDetector>
      <View accessibilityRole="radiogroup" accessibilityLabel="Four prints" style={{ flexDirection: "row", justifyContent: "center" }}>
        {PRINTS.map((p, i) => <Dot key={p.id} on={i === card.print} name={p.name} onPress={() => go(i)} />)}
      </View>
      <Foot>
        <View><Text maxFontSizeMultiplier={1.6} style={s.note}>Your words on it</Text>
          <TextInput accessibilityLabel="Words on the front" value={card.words} onChangeText={card.setWords} maxLength={12} autoCorrect={false} returnKeyType="done" selectTextOnFocus maxFontSizeMultiplier={1.4} style={s.words} /></View>
        <Button label={started ? "Back to what you wrote" : "Turn it over"} onPress={() => { Keyboard.dismiss(); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); nav.push("write"); }} />
      </Foot>
    </KeyboardAvoidingView>
  );
}
function Choice({ at, i, step, w, left, top, away, onPress, children }: { at: SharedValue<number>; i: number; step: number; w: number; left: number; top: number; away: boolean; onPress: () => void; children: ReactNode }): ReactElement {
  const place = useAnimatedStyle(() => { const d = i - at.value, far = Math.min(1, Math.abs(d)); return { transform: [{ translateX: d * step }, { translateY: far * 12 }, { rotate: `${Math.max(-1, Math.min(1, d)) * 3.5}deg` }, { scale: 1 - far * 0.05 }] }; });
  return <Animated.View style={[{ position: "absolute", left, top, width: w, height: w / 0.75, opacity: away ? 0 : 1 }, s.shadow, place]}><Pressable tabIndex={-1} accessible={false} onPress={onPress}>{children}</Pressable></Animated.View>;
}
function Dot({ on, name, onPress }: { on: boolean; name: string; onPress: () => void }): ReactElement {
  const [focus, ring] = useRing();
  return (
    <Pressable {...focus} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={name} onPress={onPress} style={[{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }, ring]}>
      <View style={{ width: on ? 17 : 12, height: on ? 17 : 12, borderRadius: 9, backgroundColor: on ? paper : "transparent", borderWidth: 2.5, borderColor: paper }} />
    </Pressable>
  );
}

function Write(): ReactElement {
  const { top } = useSafeAreaInsets(), { width } = useWindowDimensions();
  const nav = useNav(), card = useCard(), reduced = useReducedMotion(), { full, tried } = card;
  const [room, setRoom] = useState({ y: 0, h: 0 });
  useEffect(() => { if (room.h) card.settle("write", { x: width / 2, y: room.y + Math.min(room.h / 2, full / 1.5 + 4), w: Math.min(full, (room.h - 6) * 0.75) }); }, [room.y, room.h, width, full]);
  const error = missing(card.to), empty = !card.text.trim(), wrong = tried ? (empty ? "Write a word or two first" : error) : "";
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(wait.current), []);
  const next = (): void => {
    if (card.stamped) return;
    if (error || empty) { card.setTried(true); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); return; }
    Keyboard.dismiss(); card.setStamped(true);
    wait.current = setTimeout(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      card.move.give.value = reduced ? 0 : withSequence(withTiming(1, { duration: 60 }), withSpring(0, { dampingRatio: 0.5, duration: 420 }));
      wait.current = setTimeout(() => nav.push("send"), reduced ? 250 : 620);
    }, reduced ? 0 : 190);
  };
  return (
    <View style={{ flex: 1 }}>
      <Bar top={top} tone={paper} title="Saved as you write" />
      <View style={{ flex: 1 }} onLayout={(e) => setRoom({ y: e.nativeEvent.layout.y, h: e.nativeEvent.layout.height })} />
      {card.to.name || wrong ? null : (
        <Animated.View entering={FadeIn.delay(reduced ? 0 : 500)}>
          <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 14, paddingVertical: 8, gap: 8 }}>
            {PEOPLE.map((p) => <Slip key={p.name} label={`To ${p.name}`} onPress={() => { Haptics.selectionAsync(); card.setTo(p); }} />)}
          </ScrollView>
        </Animated.View>
      )}
      <Foot>
        {wrong ? <Text accessibilityRole="alert" style={[s.strong, { color: red }]}>{wrong}</Text> : null}
        <Button label="Stamp it" onPress={next} />
      </Foot>
    </View>
  );
}

function Send(): ReactElement {
  const { at } = useContext(FlowHost);
  const { top } = useSafeAreaInsets(), { width, height } = useWindowDimensions();
  const nav = useNav(), card = useCard(), reduced = useReducedMotion(), { where, move, inks } = card;
  const [busy, setBusy] = useState(false), [heard, setHeard] = useState(false), [here, setHere] = useState(false);
  const [end, setEnd] = useState(0), [foot, setFoot] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]), waits = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (f: () => void, ms: number): void => { timers.current.push(setTimeout(f, ms)); };
  const wait = (f: () => void, ms: number): void => { waits.current.push(setTimeout(f, ms)); };
  const stop = (): void => { waits.current.forEach(clearTimeout); waits.current = []; };
  useEffect(() => () => { stop(); timers.current.forEach(clearTimeout); }, []);

  // The words take what they need, up to a point; the box gets the rest, and the card is as large as its slot.
  const line = foot ? height - foot : 0, words = Math.min(end, line - 236), free = line - words;
  const cardH = Math.min(214, Math.max(112, free * 0.44)), slot = words + cardH * 0.97, kb = Math.min(1.22, (line + 6 - slot) / (396 - SLOT)), cardW = Math.min(cardH * 0.75, 138 * kb);
  const bagH = Math.min(250, free * 0.62), hem = words + 8 + bagH * 0.7, kg = Math.min(1.24, (width - 24) / 300, Math.max(0.5, (line + 60 - hem) / (340 - HEM))), bagW = Math.min(bagH * 0.75, 190 * kg);
  const known = end > 0 && foot > 0;
  const above: Pose = { x: width / 2, y: slot - cardW / 1.5 - 4, w: cardW, tilt: -5, clip: slot + 14 * kb }, kept: Pose = { x: width / 2 - 8, y: hem - bagH * 0.7 + bagW / 1.5, w: bagW, tilt: 3, clip: hem }, inside: Pose = { ...above, y: slot + cardW / 1.5 + 40, tilt: 0 };
  useEffect(() => { if (known && !busy) card.settle("send", where === "bag" ? kept : where === "box" ? inside : above); }, [known, where, busy, words, line, width]);

  const rattle = useSharedValue(0), bagUp = useSharedValue(where === "bag" ? 0 : 1), drive = useSharedValue(0);
  useEffect(() => { bagUp.value = reduced ? withTiming(where === "bag" ? 0 : 1, now) : where === "bag" ? withSpring(0, { dampingRatio: 0.8, duration: 620 }) : withTiming(1, { duration: 380, easing: Easing.in(Easing.cubic) }); }, [where]);
  const post = (signal = card.online): void => {
    if (busy) return;
    stop();
    const waited = where === "bag"; // out of the bag first, then over the slot
    setBusy(true); nav.lock(true); setHeard(false); card.setWhere("hand");
    const lead = waited ? (reduced ? 0 : 560) : 0, fall = reduced ? 0 : 1;
    if (waited) { move.clip.value = height * 2; const t = reduced ? now : { duration: 500, easing: Easing.inOut(Easing.cubic) }; move.x.value = withTiming(above.x, t); move.y.value = withTiming(above.y - 10, t); move.w.value = withTiming(above.w, t); }
    later(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      move.clip.value = above.clip!; move.tilt.value = withTiming(0, { duration: 260 * fall });
      move.y.value = withDelay(180 * fall, withTiming(signal ? inside.y : above.y + cardW * 0.5, { duration: (signal ? 620 : 700) * fall, easing: signal ? Easing.in(Easing.quad) : Easing.out(Easing.cubic) }));
      if (signal) later(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        if (!reduced) rattle.value = withSequence(withTiming(1, { duration: 50 }), withRepeat(withTiming(-1, { duration: 70 }), 3, true), withSpring(0, { dampingRatio: 0.4, duration: 420 }));
        setBusy(false); nav.lock(false); card.setWhere("box");
      }, 830 * fall);
      else later(() => {
        // Kept, not lost: the card is written to disk with its key and goes by itself when the phone is back online.
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        move.y.value = withTiming(above.y, { duration: 260 * fall, easing: Easing.out(Easing.quad) });
        later(() => { setBusy(false); nav.lock(false); card.setWhere("bag"); }, 280 * fall);
      }, 1500);
    }, lead);
  };
  // In the bag it listens for a signal. In the box it waits for the van, and until then it is still yours.
  useEffect(() => {
    if (card.screen !== "send" || busy) return;
    if (where === "bag") { wait(() => { setHeard(true); card.setOnline(true); }, at === "bag" ? 9000 : 5200); }
    if (where === "box") wait(() => {
      setHere(true); nav.lock(true);
      drive.value = reduced ? withTiming(1, now) : withTiming(1, { duration: 1500, easing: Easing.out(Easing.cubic) });
      wait(() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); drive.value = withTiming(2, { duration: reduced ? 0 : 1000, easing: Easing.in(Easing.cubic) }); }, 2500);
      wait(() => { nav.lock(false); card.setWhere("gone"); nav.finish("posted"); }, reduced ? 2600 : 3350);
    }, at === "box" ? 12000 : 7000);
    return stop;
  }, [where, busy, card.screen]);
  useEffect(() => { if (heard && where === "bag") { const go = setTimeout(() => post(true), 1700); return () => clearTimeout(go); } }, [heard]);
  const takeBack = (): void => { stop(); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); card.setWhere("hand"); };

  const shake = useAnimatedStyle(() => ({ transform: [{ translateX: rattle.value * 2.5 }, { rotate: `${rattle.value * 1.1}deg` }] }));
  const carry = useAnimatedStyle(() => ({ transform: [{ translateY: bagUp.value * (height - hem + HEM * kg + 20) }] }));
  const roll = useAnimatedStyle(() => ({ transform: [{ translateX: drive.value <= 1 ? -240 * kb * 1.25 + drive.value * (width / 2 + 100 * kb) : width / 2 - 140 * kb * 1.25 + 40 * kb + (drive.value - 1) * (width + 60) }] }));
 
  const inBag = where === "bag", first = card.to.name.split(" ")[0] || "them";
  const [head, body] = inBag ? (heard ? ["Signal again.", "Off it goes, by itself."] : ["It’s in your bag.", "No signal here. The card is safe on this phone and posts itself when you are back online. You have not paid yet."])
    : where === "box" ? (here ? ["There’s the van.", "17:30, on time for once."] : ["It’s in the box.", "The van comes at 17:30. Until then you can take it back, and nothing is charged."])
      : [`To ${first}.`, `${card.to.street}, ${card.to.city}. There by Tuesday 5 January.`];
  return (
    <View style={{ flex: 1, backgroundColor: paper }}>
      {known ? (
        <View style={StyleSheet.absoluteFill} pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Printed w={width} h={height} k={1} of={`wall ${words} ${line}`} draw={(p) => wall(p, width, height, words - 10, line - 14)} />
          <Animated.View style={[{ position: "absolute", left: width / 2 - 120 * kb, top: slot - SLOT * kb, transformOrigin: "50% 100%" }, shake]}><Printed w={SIZE.box[0]} h={SIZE.box[1]} k={kb} of="box" draw={box} /></Animated.View>
          <Animated.View style={[{ position: "absolute", left: 0, top: line - 128 * kb * 1.25 + 8 }, roll]}><Printed w={SIZE.van[0]} h={SIZE.van[1]} k={kb * 1.25} of="van" draw={van} /></Animated.View>
          <Animated.View style={[{ position: "absolute", left: width / 2 - 150 * kg, top: hem - HEM * kg }, carry]}><Printed w={SIZE.bag[0]} h={SIZE.bag[1]} k={kg} of="bag" draw={bag} /></Animated.View>
        </View>
      ) : null}
      <Bar top={top} hide={busy || where === "box"} />
      <ScrollView style={{ flexGrow: 0, maxHeight: line ? Math.max(90, line - 236 - top - 52) : undefined }} onContentSizeChange={(_, h) => setEnd(top + 52 + h)}>
        <View accessibilityLiveRegion="polite" style={{ paddingHorizontal: 22, minHeight: height < 720 ? 104 : 152 }}>
          <Text accessibilityRole="header" maxFontSizeMultiplier={1.2} style={[s.title, height < 720 && { fontSize: 30, lineHeight: 34 }]}>{head}</Text>
          <Text style={[s.body, { marginTop: 6 }]}>{body}</Text>
        </View>
      </ScrollView>
      <View style={{ flex: 1 }} pointerEvents="none" />
      <View onLayout={(e) => setFoot(e.nativeEvent.layout.height)}>
        <Foot>
          {where === "box" ? <Button quiet busy={here} label={here ? "Collected" : "Take it back"} onPress={takeBack} />
            : <Button busy={busy || heard} label={busy || heard ? "Posting" : inBag ? "Try again now" : "Post it, €2.90"} onPress={() => post()} />}
          {inBag ? <Pressable accessibilityRole="button" disabled={heard} onPress={() => { stop(); nav.back(); }} style={({ pressed }) => [{ minHeight: 44, justifyContent: "center" }, pressed && { opacity: 0.5 }]}><Text style={[s.strong, { textAlign: "center", textDecorationLine: "underline" }]}>Change something first</Text></Pressable>
            : <Text style={[s.note, { textAlign: "center", minHeight: 44 }]}>This is an example. Nothing is sent or paid.</Text>}
        </Foot>
      </View>
    </View>
  );
}

function Posted(): ReactElement {
  const { top } = useSafeAreaInsets(), { width, height } = useWindowDimensions();
  const nav = useNav(), card = useCard(), reduced = useReducedMotion(), { move } = card;
  const [room, setRoom] = useState({ y: 0, h: 0 });
  useEffect(() => { if (room.h) card.settle("posted", { x: width / 2, y: room.y + room.h / 2, w: Math.min(card.full, width - 44, (room.h - 30) * 0.75), tilt: -2.5 }); }, [room.y, room.h, width]);
  // The postmark comes down once, hard, and the card gives a little.
  useEffect(() => {
    if (reduced) { move.hit.value = 1; return; }
    move.hit.value = 0; move.hit.value = withDelay(1050, withTiming(1, { duration: 170, easing: Easing.in(Easing.quad) }));
    move.give.value = withDelay(1215, withSequence(withTiming(1, { duration: 70 }), withSpring(0, { dampingRatio: 0.45, duration: 500 })));
    const t = setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), 1215);
    return () => clearTimeout(t);
  }, []);
  const first = card.to.name.split(" ")[0] || "They";
  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingTop: top + (height < 720 ? 14 : 28), paddingHorizontal: 22 }}>
        <Text accessibilityRole="header" maxFontSizeMultiplier={1.2} style={[s.title, { color: paper }, height < 720 && { fontSize: 32, lineHeight: 36 }]}>On its way.</Text>
      </View>
      <View style={{ flex: 1 }} onLayout={(e) => setRoom({ y: e.nativeEvent.layout.y, h: e.nativeEvent.layout.height })} />
      <Foot>
        <Text maxFontSizeMultiplier={1.7} style={s.body}>{first} should have it on Tuesday 5 January. €2.90 paid. Tap the card to turn it over.</Text>
        <Button label="Write another" onPress={() => { card.clear(); nav.finish("front"); }} />
      </Foot>
    </View>
  );
}

function Bar({ top, title, hide, tone = dark }: { top: number; title?: string; hide?: boolean; tone?: string }): ReactElement {
  const nav = useNav(), [focus, ring] = useRing();
  return (
    <View style={{ paddingTop: top + 2, paddingHorizontal: 10, minHeight: top + 52, flexDirection: "row", alignItems: "center" }}>
      {hide ? null : <Pressable {...focus} accessibilityRole="button" accessibilityLabel="Back" onPress={nav.back} style={({ pressed }) => [{ width: 48, height: 48, alignItems: "center", justifyContent: "center" }, pressed && { opacity: 0.5 }, ring]}>
        <Svg width={18} height={22}><Path d="M15 2L4 11L15 20" stroke={tone} strokeWidth={4.5} fill="none" /></Svg>
      </Pressable>}
      {title ? <Text maxFontSizeMultiplier={1.5} style={[s.note, { flex: 1, textAlign: "center", marginRight: 48, color: tone }]}>{title}</Text> : null}
    </View>
  );
}
/** The strip of plain paper every screen ends on. */
function Foot({ children }: { children: ReactNode }): ReactElement {
  const { bottom } = useSafeAreaInsets(), { width } = useWindowDimensions();
  return <View style={{ backgroundColor: paper, borderTopWidth: 2.5, borderColor: dark, paddingHorizontal: Math.max(20, (width - 460) / 2), paddingTop: 12, paddingBottom: Math.max(bottom, 12) + 2, gap: 10 }}>{children}</View>;
}
function Slip({ label, onPress }: { label: string; onPress: () => void }): ReactElement {
  const [focus, ring] = useRing();
  return <Pressable {...focus} accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.slip, pressed && { transform: [{ translateY: 2 }] }, ring]}><Text style={s.strong}>{label}</Text></Pressable>;
}
function Button({ label, onPress, busy, quiet }: { label: string; onPress: () => void; busy?: boolean; quiet?: boolean }): ReactElement {
  const [focus, ring] = useRing();
  return (
    <Pressable {...focus} accessibilityRole="button" accessibilityState={{ busy: !!busy, disabled: !!busy }} disabled={busy} onPress={onPress} style={({ pressed }) => [s.button, quiet && s.quiet, pressed && { transform: [{ translateY: 2 }] }, ring]}>
      <Text maxFontSizeMultiplier={1.5} style={[s.buttonText, quiet && { color: dark }]}>{label}</Text>
    </Pressable>
  );
}

/** Keys a visitor with a keyboard expects. React Native has no type for them; a phone ignores the prop. */
const keys = (on: Record<string, () => void>): object => Platform.OS === "web" ? { onKeyDown: (e: { key: string; preventDefault: () => void }) => { const go = on[e.key]; if (go) { e.preventDefault(); go(); } } } : {};
function useRing(): [object, ViewStyle | null] {
  const [on, setOn] = useState(false);
  if (Platform.OS !== "web") return [{}, null];
  const seen = (e: { target: unknown }): void => setOn((e.target as HTMLElement).matches?.(":focus-visible") ?? false);
  return [{ onFocus: seen, onBlur: () => setOn(false) }, { outlineStyle: "solid", outlineWidth: on ? 3 : 0, outlineColor: "#ff7a5c", outlineOffset: 2 }];
}

const plain = Platform.OS === "web" ? { outlineStyle: "none" as "solid" } : null; // the ruled line shows the focus instead
const s = StyleSheet.create({
  title: { fontFamily: "Stamp", fontSize: 40, lineHeight: 44, color: dark },
  body: { fontSize: 17, lineHeight: 24, color: dark, fontWeight: "500" },
  strong: { fontSize: 17, lineHeight: 23, fontWeight: "600", color: dark },
  note: { fontSize: 15, lineHeight: 20, color: soft },
  hand: { fontFamily: "Hand", color: dark, padding: 0, ...plain },
  words: { fontFamily: "Stamp", fontSize: 23, color: dark, borderBottomWidth: 3, borderColor: blue, minHeight: 44, padding: 0, ...plain },
  shadow: { shadowColor: dark, shadowOpacity: 0.32, shadowRadius: 9, shadowOffset: { width: 0, height: 5 }, elevation: 6, backgroundColor: paper },
  slip: { minHeight: 46, paddingHorizontal: 16, justifyContent: "center", backgroundColor: paper, borderWidth: 2, borderColor: dark },
  button: { minHeight: 56, backgroundColor: blue, alignItems: "center", justifyContent: "center", paddingHorizontal: 18, paddingVertical: 11 },
  quiet: { backgroundColor: paper, borderWidth: 2.5, borderColor: dark },
  buttonText: { fontFamily: "Stamp", fontSize: 19, lineHeight: 25, color: paper, textAlign: "center" },
});
