// First run without a sign-up: the first screen already knows the hour and what could be singing, the microphone is asked for
// when it is needed, and the first find opens the list. No microphone? The same list opens by looking.
import { useFonts } from "expo-font";
import * as Haptics from "expo-haptics";
import { createContext, useContext, useEffect, useRef, useState, type ComponentRef, type ReactElement } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import Animated, { Easing, FadeIn, SlideInDown, cancelAnimation, useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Ellipse, G, Path, Rect } from "react-native-svg";
import { FlowHost, FlowStack, useNav } from "./stack";

export const meta = {
  id: "f-dawn-list",
  name: "The first bird on your list",
  job: "First run to first result",
  feel: "Open at dawn, hold the phone to the window, watch the song draw itself and put your first bird on the wire",
  when: "a first run where one real input gives a real result in under a minute, and a permission stands in between",
  deps: ["react-native-reanimated", "react-native-gesture-handler", "react-native-svg", "expo-haptics", "expo-font"],
  screens: [
    { id: "now", name: "Who sings at this hour" },
    { id: "listen", name: "Ten seconds of song" },
    { id: "match", name: "Your recording and the blackbird's song" },
    { id: "list", name: "One bird on the wire" },
  ],
  states: [
    { id: "ask", name: "Asked when needed", after: "now" },
    { id: "looks", name: "No microphone", after: "now" },
    { id: "short", name: "Too little to tell", after: "listen" },
  ],
};

const ink = "#0d2b33", soft = "#33545c", sun = "#ffc93c", field = "#4fa38f", action = "#e2492f", white = "#ffffff";
const SKY = { now: "#ffdcae", listen: "#bfe4ea", match: "#d9ecc9", list: "#9fd3e6" };

/** Song: strokes on a sonogram, [start, end, low, high] in tenths; a real app draws the recording here. */
type Bird = { id: BirdId; name: string; say: string; from: string; song: [number, number, number, number][] };
type BirdId = "blackbird" | "robin" | "tit" | "wren" | "thrush";
const BIRDS: Bird[] = [
  { id: "blackbird", name: "Blackbird", say: "Slow and fluted, with a scratchy ending", from: "04:10", song: [[0.2, 1.3, 3, 4.4], [1.7, 2.6, 4.6, 3.4], [3, 4.4, 3.6, 5.2], [4.8, 5.6, 5, 4], [6, 6.3, 7, 9], [6.6, 6.9, 9, 6.6], [7.2, 7.5, 7, 9.2], [8.4, 9.6, 4, 3]] },
  { id: "robin", name: "Robin", say: "Thin and falling, like water", from: "03:50", song: [[0.2, 0.9, 8, 9], [1.1, 1.6, 9, 6], [1.8, 2.6, 6, 8.4], [2.9, 3.3, 9, 7], [3.5, 4.4, 7, 5], [5.4, 6, 9, 8], [6.2, 6.7, 8, 5.4], [7, 8, 6, 8.6], [8.2, 9.4, 8, 5]] },
  { id: "tit", name: "Great tit", say: "Two notes, over and over", from: "04:40", song: [[0.3, 0.8, 7.4, 7.6], [1.1, 1.8, 5, 5.2], [2.3, 2.8, 7.4, 7.6], [3.1, 3.8, 5, 5.2], [4.3, 4.8, 7.4, 7.6], [5.1, 5.8, 5, 5.2], [6.3, 6.8, 7.4, 7.6], [7.1, 7.8, 5, 5.2]] },
  { id: "wren", name: "Wren", say: "Tiny bird, enormous trill", from: "04:30", song: [[0.2, 0.7, 6, 8], ...Array.from({ length: 9 }, (_, i): [number, number, number, number] => [1.2 + i * 0.42, 1.36 + i * 0.42, 5, 9]), [5.4, 6.2, 8, 6], [6.6, 7.2, 7, 9], [7.6, 9, 6, 7]] },
  { id: "thrush", name: "Song thrush", say: "Says everything three times", from: "04:00", song: [[0.2, 0.7, 5, 7], [1, 1.5, 5, 7], [1.8, 2.3, 5, 7], [3.4, 3.8, 8, 6], [4.1, 4.5, 8, 6], [4.8, 5.2, 8, 6], [6.6, 7.3, 4, 5], [7.6, 8.3, 4, 5], [8.6, 9.3, 4, 5]] },
];
const AT_WINDOW: BirdId[] = ["blackbird", "robin", "thrush", "wren", "tit"];
const bird = (id: BirdId): Bird => BIRDS.find((b) => b.id === id) ?? BIRDS[0];

const early = (t: string): string => { const m = Number(t.slice(0, 2)) * 60 + Number(t.slice(3)) - 5; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };

type Find = { singing: BirdId; guess: BirdId; setGuess: (b: BirdId) => void; heard: boolean; setHeard: (b: boolean) => void; mic: "unasked" | "on" | "off"; setMic: (m: "on" | "off") => void; list: BirdId[]; add: (b: BirdId) => void };
const FindContext = createContext<Find>(null!);
const useFind = (): Find => useContext(FindContext);

export default function DawnList(): ReactElement {
  const { at } = useContext(FlowHost);
  const [ready] = useFonts({ Dawn: require("./fonts/Jost-Bold.ttf") });
  const [guess, setGuess] = useState<BirdId>("blackbird");
  const [heard, setHeard] = useState(true);
  const [mic, setMic] = useState<Find["mic"]>(at === "looks" ? "off" : at && at !== "now" && at !== "ask" ? "on" : "unasked");
  const [list, setList] = useState<BirdId[]>(at === "list" ? ["blackbird"] : []);
  const singing = AT_WINDOW.find((b) => !list.includes(b)) ?? "blackbird"; // stands in for what the microphone hears
  if (!ready) return <View style={{ flex: 1, backgroundColor: SKY.now }} />;
  const trail = !at || at === "now" || at === "ask" ? ["now"] : at === "looks" ? ["now", "looks"] : at === "list" ? ["list"] : at === "match" ? ["now", "listen", "match"] : ["now", "listen"];
  return (
    <FindContext.Provider value={{ singing, guess, setGuess, heard, setHeard, mic, setMic, list, add: (b) => setList((l) => (l.includes(b) ? l : [...l, b])) }}>
      <FlowStack background={SKY.now} trail={trail} screens={{ now: Now, listen: Listen, match: Match, looks: Looks, list: List }} />
    </FindContext.Provider>
  );
}

function Now(): ReactElement {
  const { at } = useContext(FlowHost);
  const { top, bottom } = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const nav = useNav();
  const find = useFind();
  const reduced = useReducedMotion();
  const [asking, setAsking] = useState(at === "ask");
  const rise = useSharedValue(reduced ? 0 : 90);
  useEffect(() => { rise.value = withTiming(0, { duration: 1800, easing: Easing.out(Easing.cubic) }); }, []);
  const up = useAnimatedStyle(() => ({ transform: [{ translateY: rise.value }] }));
  const listen = (): void => (find.mic === "on" ? nav.push("listen") : find.mic === "off" ? nav.push("looks") : setAsking(true));
  const answer = (mic: "on" | "off"): void => { setAsking(false); find.setMic(mic); nav.push(mic === "on" ? "listen" : "looks"); };
  const scene = Math.min(440, height * 0.46);
  return (
    <View style={{ flex: 1, backgroundColor: SKY.now }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: top + 54 }}>
        <View style={{ paddingHorizontal: 24 }}>
          <Text accessibilityRole="header" maxFontSizeMultiplier={1.3} style={s.title}>It is 05:12.{"\n"}Five birds{"\n"}could be singing.</Text>
        </View>
        <View style={{ flex: 1, minHeight: scene, marginTop: 8, overflow: "hidden", justifyContent: "flex-end" }}>
          <Animated.View style={[{ position: "absolute", right: 34, bottom: scene * 0.52 }, up]}><View style={{ width: 128, height: 128, borderRadius: 64, backgroundColor: sun }} /></Animated.View>
          <View style={{ zIndex: 1 }}><Svg width={width} height={scene} viewBox="0 0 402 330" preserveAspectRatio="xMidYMax slice">
            <Path d="M0 236C80 206 150 210 220 230C290 250 350 236 402 214V330H0Z" fill="#8cc3a4" />
            <Path d="M0 282C90 262 180 268 260 284C320 296 370 292 402 284V330H0Z" fill={field} />
            <Path d="M-6 172C60 150 120 176 190 160C250 146 300 118 372 124" stroke={ink} strokeWidth={9} strokeLinecap="round" fill="none" />
            <Path d="M96 163C112 130 142 116 168 112M250 146C262 168 284 182 306 184" stroke={ink} strokeWidth={6} strokeLinecap="round" fill="none" />
            {[[168, 112, -30], [146, 118, -70], [306, 184, 30], [282, 178, 80], [372, 124, 0], [352, 122, -60], [40, 158, -80], [330, 119, 70]].map(([x, y, a]) => <Ellipse key={`${x}`} cx={x} cy={y - 9} rx={6} ry={12} fill={field} transform={`rotate(${a} ${x} ${y})`} />)}
            <G transform="translate(40 71) scale(0.62)"><Draw id="robin" /></G>
            <G transform="translate(186 40) scale(0.8)"><Draw id="blackbird" /></G>
          </Svg></View>
        </View>
      </ScrollView>
      <View style={{ backgroundColor: field, paddingHorizontal: 24, paddingBottom: Math.max(bottom, 14) + 4, gap: 4 }}>
        <Button label="Listen for one" onPress={listen} />
        <Quiet label="I can see one instead" onPress={() => nav.push("looks")} />
      </View>
      {asking ? <Ask onAnswer={answer} bottom={bottom} /> : null}
    </View>
  );
}

/** Stands in for the system question, and says so: in an app this is requestPermissionsAsync() and iOS draws it. */
function Ask({ onAnswer, bottom }: { onAnswer: (mic: "on" | "off") => void; bottom: number }): ReactElement {
  const reduced = useReducedMotion();
  return (
    <View accessibilityViewIsModal style={[StyleSheet.absoluteFill, { justifyContent: "flex-end" }]}>
      <Animated.View entering={FadeIn.duration(180)} style={[StyleSheet.absoluteFill, { backgroundColor: "#0d2b3399" }]} />
      <Animated.View entering={reduced ? FadeIn : SlideInDown.duration(320).easing(Easing.out(Easing.cubic))} style={[s.ask, { paddingBottom: Math.max(bottom, 14) + 8 }]}>
        <Text accessibilityRole="header" maxFontSizeMultiplier={1.4} style={[s.heading, { fontSize: 30, lineHeight: 32 }]}>May we listen for ten seconds?</Text>
        <Text style={s.body}>The song is matched on this phone. Nothing is kept or sent.</Text>
        <View style={{ height: 6 }} />
        <Button label="Allow" onPress={() => onAnswer("on")} />
        <Quiet label="Don't allow" onPress={() => onAnswer("off")} />
        <Text style={[s.note, { textAlign: "center" }]}>In an app the system asks this. Try both answers.</Text>
      </Animated.View>
    </View>
  );
}

const SECONDS = 10, ENOUGH = 4;
function Listen(): ReactElement {
  const { at } = useContext(FlowHost);
  const { top, bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const nav = useNav();
  const find = useFind();
  const [secs, setSecs] = useState(at === "listen" || at === "match" ? 4 : at === "short" ? 2 : 0);
  const [on, setOn] = useState(at !== "short" && at !== "match");
  const short = !on && secs < ENOUGH;
  const live = useSharedValue(secs / SECONDS);
  useEffect(() => {
    if (!on) return;
    const began = Date.now() - secs * 1000;
    live.value = withTiming(1, { duration: (SECONDS - secs) * 1000, easing: Easing.linear });
    const t = setInterval(() => {
      const now = Math.floor((Date.now() - began) / 1000);
      setSecs(now);
      if (now >= SECONDS) { clearInterval(t); done(); }
    }, 200);
    return () => { clearInterval(t); cancelAnimation(live); };
  }, [on]);
  const done = (): void => {
    setOn(false);
    find.setHeard(true); find.setGuess(find.singing);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    nav.push("match");
  };
  const stop = (): void => {
    if (secs >= ENOUGH) { done(); return; }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setOn(false);
  };
  const again = (): void => { live.value = 0; setSecs(0); setOn(true); };
  return (
    <View style={{ flex: 1, backgroundColor: SKY.listen }}>
      <Bar top={top} />
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "space-between" }}>
        <View accessibilityLiveRegion="polite" style={{ paddingHorizontal: 24 }}>
          <Text accessibilityRole="header" maxFontSizeMultiplier={1.3} style={s.title}>{on ? (secs < 1 ? "Hold still." : secs < ENOUGH ? "There it is." : "Got a good\nstretch of it.") : short ? "Too short\nto tell." : "Heard it."}</Text>
          <Text style={[s.body, { marginTop: 10 }]}>{on ? "Point the bottom of the phone at the window." : short ? `${secs < 1 ? "Less than a second" : secs === 1 ? "One second" : `${secs} seconds`} came through. Four are enough, and an open window helps a lot.` : "The last recording is still here."}</Text>
        </View>
        <Paper song={bird(find.singing).song} live={live} height={height * 0.44} />
      </ScrollView>
      <View style={{ paddingHorizontal: 24, paddingTop: 14, paddingBottom: Math.max(bottom, 14) + 4, gap: 4 }}>
        {on ? <><Text style={[s.body, { textAlign: "center", fontVariant: ["tabular-nums"], marginBottom: 10 }]}>{SECONDS - secs === 1 ? "1 second left" : `${Math.max(0, SECONDS - secs)} seconds left`}</Text><Button dark label={secs >= ENOUGH ? "That's enough, name it" : "Stop"} onPress={stop} /></>
          : <><Button label="Listen again" onPress={again} /><Quiet label="Go by looks instead" onPress={() => nav.push("looks")} /></>}
      </View>
    </View>
  );
}

const Stroke = Animated.createAnimatedComponent(Path);
/** The song as marks on paper. `live` uncovers it from the left as it is heard. */
function Paper({ song, live, height, small }: { song: Bird["song"]; live?: ReturnType<typeof useSharedValue<number>>; height: number; small?: boolean }): ReactElement {
  const { width } = useWindowDimensions();
  const w = small ? width - 48 : width, x = (t: number): number => 14 + (t / 10) * (w - 28), y = (f: number): number => height - (f / 10) * (height - 16) - 4;
  return (
    <View accessible accessibilityLabel="A drawing of the song, low notes at the bottom" style={{ height, backgroundColor: small ? "transparent" : white }}>
      <Svg width={w} height={height}>
        {[2, 4, 6, 8].map((f) => <Path key={f} d={`M0 ${y(f)}H${w}`} stroke={ink} strokeOpacity={0.13} strokeWidth={1} />)}
        {song.map((n, i) => <Note key={i} n={n} x={x} y={y} live={live} width={small ? 7 : 13} />)}
      </Svg>
    </View>
  );
}
function Note({ n: [a, b, lo, hi], x, y, live, width }: { n: Bird["song"][number]; x: (t: number) => number; y: (f: number) => number; live?: ReturnType<typeof useSharedValue<number>>; width: number }): ReactElement {
  const x1 = x(a), x2 = x(b), y1 = y(lo), y2 = y(hi), long = Math.hypot(x2 - x1, y2 - y1) * 1.25 + 1;
  const props = useAnimatedProps(() => {
    const t = live ? Math.min(1, Math.max(0, (live.value * 10 - a) / (b - a))) : 1;
    return { strokeDashoffset: long * (1 - t), strokeOpacity: t > 0 ? 1 : 0 };
  });
  return <Stroke animatedProps={props} d={`M${x1} ${y1}C${x1 + (x2 - x1) * 0.5} ${y1} ${x1 + (x2 - x1) * 0.5} ${y2} ${x2} ${y2}`} stroke={ink} strokeWidth={width} strokeLinecap="round" strokeDasharray={[long, long]} fill="none" />;
}

function Match(): ReactElement {
  const { top, bottom } = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const nav = useNav();
  const find = useFind();
  const b = bird(find.guess);
  const others = [find.singing, ...AT_WINDOW.filter((id) => id !== find.singing)].slice(0, 3).filter((id) => id !== find.guess);
  const sure = find.guess === find.singing;
  const page = useRef<ComponentRef<typeof ScrollView>>(null);
  useEffect(() => { page.current?.scrollTo({ y: 0, animated: true }); }, [find.guess]);
  const keep = (): void => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); find.add(find.guess); nav.finish("list"); };
  const size = Math.min(width * 0.74, height * 0.33);
  return (
    <View style={{ flex: 1, backgroundColor: SKY.match }}>
      <Bar top={top} />
      <ScrollView ref={page} contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 20 }}>
        <View accessibilityLiveRegion="polite">
          <Text accessibilityRole="header" maxFontSizeMultiplier={1.3} style={s.title}>{sure || !find.heard ? `${b.name},` : `A ${b.name.toLowerCase()},`}{"\n"}{!find.heard ? "by its looks." : sure ? "almost surely." : "then?"}</Text>
        </View>
        <Animated.View key={b.id} entering={FadeIn.duration(260)} style={{ alignItems: "center" }}>
          <Svg width={size} height={size * 0.9} viewBox="0 0 200 180"><Draw id={b.id} /></Svg>
        </Animated.View>
        {find.heard ? (
          <View style={{ backgroundColor: white, marginHorizontal: -24, paddingHorizontal: 24, paddingVertical: 14 }}>
            <Text style={s.note}>What you heard</Text>
            <Paper small song={bird(find.singing).song.slice(0, 6)} height={62} />
            <Text style={[s.note, { marginTop: 8 }]}>{b.name}</Text>
            <Paper small song={b.song} height={62} />
          </View>
        ) : null}
        <Text style={[s.body, { marginTop: 14 }]}>{b.say}. Starts around {b.from} this week.</Text>
        {find.heard ? <Text style={[s.strong, { marginTop: 20 }]}>Doesn't look right?</Text> : null}
        {find.heard ? <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 10 }}>
          {others.map((id) => (
            <Pressable key={id} accessibilityRole="button" accessibilityLabel={`Compare with ${bird(id).name}`} onPress={() => { Haptics.selectionAsync(); find.setGuess(id); }} style={({ pressed }) => [s.other, pressed && { opacity: 0.6 }]}>
              <Svg width={52} height={46} viewBox="0 0 200 180"><Draw id={id} /></Svg><Text style={s.strong}>{bird(id).name}</Text>
            </Pressable>
          ))}
        </View> : null}
      </ScrollView>
      <View style={{ paddingHorizontal: 24, paddingTop: 12, paddingBottom: Math.max(bottom, 14) + 8 }}><Button label="Yes, that's the one" onPress={keep} /></View>
    </View>
  );
}

const COLOURS: [string, string, BirdId][] = [["Black all over", "#15191c", "blackbird"], ["Orange chest", "#ee6a2c", "robin"], ["Yellow belly", "#f4cf3a", "tit"], ["Brown, tail up", "#8f5a34", "wren"], ["Spotted front", "#c9a272", "thrush"]];
function Looks(): ReactElement {
  const { top, bottom } = useSafeAreaInsets();
  const nav = useNav();
  const find = useFind();
  return (
    <View style={{ flex: 1, backgroundColor: SKY.listen }}>
      <Bar top={top} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: bottom + 24 }}>
        <Text accessibilityRole="header" maxFontSizeMultiplier={1.3} style={s.title}>What did{"\n"}you notice{"\n"}first?</Text>
        <Text style={[s.body, { marginTop: 10, marginBottom: 14 }]}>{find.mic === "off" ? "The microphone is off, so go by looks. You can turn it on in Settings whenever you like." : "One thing is enough. These five are the ones about at this hour."}</Text>
        {COLOURS.map(([say, colour, id]) => (
          <Pressable key={id} accessibilityRole="button" accessibilityLabel={say} onPress={() => { Haptics.selectionAsync(); find.setHeard(false); find.setGuess(id); nav.push("match"); }} style={({ pressed }) => [s.look, pressed && { backgroundColor: white }]}>
            <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: colour }} />
            <Text style={[s.heading, { flex: 1 }]}>{say}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

function List(): ReactElement {
  const { top, bottom } = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const nav = useNav();
  const find = useFind();
  const reduced = useReducedMotion();
  const [remind, setRemind] = useState(false);
  const next = (["wren", ...AT_WINDOW] as BirdId[]).map(bird).find((b) => !find.list.includes(b.id));
  const n = find.list.length, last = bird(find.list[n - 1] ?? "blackbird");
  // The bird lands and the wire gives.
  const drop = useSharedValue(reduced ? 0 : -260), sag = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    drop.value = withDelay(260, withTiming(0, { duration: 420, easing: Easing.in(Easing.quad) }));
    sag.value = withDelay(660, withSequence(withTiming(16, { duration: 110 }), withSpring(0, { dampingRatio: 0.32, duration: 900 })));
  }, []);
  const hop = useAnimatedStyle(() => ({ transform: [{ translateY: drop.value + sag.value }] }));
  const wireProps = useAnimatedProps(() => ({ d: `M-10 60Q${width / 2} ${84 + sag.value * 2} ${width + 10} 60` }));
  const wire = height * 0.4;
  // Found birds stand large at the front of the wire; the ones still to hear are shadows behind them.
  const row = [...find.list, ...BIRDS.map((b) => b.id).filter((id) => !find.list.includes(id))];
  const big = width * [0.56, 0.56, 0.4, 0.3, 0.25, 0.22][n], small = n < 5 ? (width - 24 - big * 0.92 * n) / (5 - n) : 0;
  return (
    <View style={{ flex: 1, backgroundColor: SKY.list }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: top + 28 }}>
        <View style={{ paddingHorizontal: 24 }}>
          <Text accessibilityRole="header" maxFontSizeMultiplier={1.3} style={s.title}>{n < 2 ? "Your list\nhas a bird on it." : `${["", "One", "Two", "Three", "Four", "Five"][n]} birds\non your list.`}</Text>
          <Text style={[s.body, { marginTop: 10 }]}>{last.name}, today at 05:14, from your window.</Text>
        </View>
        <View style={{ height: wire, marginTop: "auto", justifyContent: "flex-end" }}>
          <Svg width={width} height={120} style={{ position: "absolute", bottom: 0 }}>
            <Stroke animatedProps={wireProps} stroke={ink} strokeWidth={4} fill="none" />
            <Path d={`M-10 100Q${width / 2} 118 ${width + 10} 100`} stroke={ink} strokeWidth={2.5} fill="none" />
          </Svg>
          <View accessible accessibilityLabel={`${n} of 5 birds about at this hour`} style={{ flexDirection: "row", paddingHorizontal: 12, position: "absolute", bottom: 42, alignItems: "flex-end" }}>
            {row.map((id, i) => {
              const have = i < n, w = have ? big : Math.max(small, 58);
              return (
                <Animated.View key={id} style={[{ width: have ? big * 0.92 : small, zIndex: have ? 2 : 1, marginBottom: have ? 0 : 6 }, id === last.id && have && hop]}>
                  <Svg width={w} height={w * 0.9} viewBox="0 0 200 180"><Draw id={id} shadow={!have} /></Svg>
                </Animated.View>
              );
            })}
          </View>
        </View>
      </ScrollView>
      <View style={{ backgroundColor: white, paddingHorizontal: 24, paddingTop: 6, paddingBottom: Math.max(bottom, 14) + 4 }}>
        {next ? <Pressable accessibilityRole="switch" accessibilityState={{ checked: remind }} onPress={() => { Haptics.selectionAsync(); setRemind(!remind); }} style={s.remind}>
          <View style={{ flex: 1 }}><Text style={s.strong}>{remind ? `Tomorrow at ${early(next.from)}` : `Wake me for the ${next.name.toLowerCase()}`}</Text><Text style={s.note}>{remind ? "Five minutes before it starts" : `It sings from ${next.from} until about six`}</Text></View>
          <View style={[s.track, remind && { backgroundColor: field }]}><View style={[s.thumb, remind && { marginLeft: 20 }]} /></View>
        </Pressable> : <Text style={[s.strong, { paddingVertical: 20 }]}>All five. The rest arrive in April.</Text>}
        <Button label="Listen for another" onPress={() => nav.finish("now")} />
      </View>
    </View>
  );
}

/** One construction for all five: a body, a head, a beak, a tail, cut from flat paper. 200 by 180, feet on the bottom edge. */
function Draw({ id, shadow }: { id: BirdId; shadow?: boolean }): ReactElement {
  if (shadow) return <G opacity={0.22}><Path d={BODY[id].tail} fill={ink} /><Path d={BODY[id].body} fill={ink} /><Circle cx={BODY[id].head[0]} cy={BODY[id].head[1]} r={BODY[id].head[2]} fill={ink} /></G>;
  const b = BODY[id], [hx, hy, hr] = b.head;
  return (
    <G>
      <Path d="M98 150V178M116 150V178" stroke={b.leg} strokeWidth={5} strokeLinecap="round" />
      <Path d={b.tail} fill={b.wing} />
      <Path d={b.body} fill={b.coat} />
      {b.front ? <Path d={b.front} fill={b.chest} /> : null}
      <Circle cx={hx} cy={hy} r={hr} fill={b.crown} />
      {b.face ? <Path d={b.face} fill={b.cheek} /> : null}
      <Path d={`M${hx + hr - 5} ${hy - 7}L${hx + hr + 21} ${hy + 1}L${hx + hr - 5} ${hy + 8}Z`} fill={b.beak} />
      <Circle cx={hx + 9} cy={hy - 5} r={id === "blackbird" ? 7.5 : 6} fill={id === "blackbird" ? "#ffb51f" : white} /><Circle cx={hx + 10} cy={hy - 5} r={4} fill="#101417" />
      <Path d={b.fold} fill={b.wing} />
      {id === "thrush" ? [[128, 92], [140, 108], [122, 112], [134, 128], [114, 132], [146, 90]].map(([x, y]) => <Ellipse key={x} cx={x} cy={y} rx={4} ry={5.5} fill="#5b3a22" />) : null}
      {id === "tit" ? <Path d="M124 82C128 104 124 128 110 146L120 142C134 126 136 102 132 82Z" fill="#15191c" /> : null}
      {id === "wren" ? <Path d={`M${hx - 12} ${hy - 15}Q${hx + 6} ${hy - 20} ${hx + 20} ${hy - 11}`} stroke="#ecd3a8" strokeWidth={5} strokeLinecap="round" fill="none" /> : null}
    </G>
  );
}
type Shape = { body: string; tail: string; fold: string; head: [number, number, number]; front?: string; face?: string; coat: string; wing: string; crown: string; chest?: string; cheek?: string; beak: string; leg: string };
const body = "M36 104C40 70 78 54 116 56C146 58 160 78 154 106C148 138 122 156 92 154C62 152 40 134 36 104Z";
const fold = "M38 98C64 82 96 82 114 96C104 126 74 136 44 124C34 118 32 108 38 98Z";
const BODY: Record<BirdId, Shape> = {
  blackbird: { body, fold, tail: "M50 96L2 132L16 144L66 128Z", head: [138, 50, 29], coat: "#1c2226", wing: "#2f3a40", crown: "#1c2226", beak: "#ff9d1e", leg: "#ff9d1e" },
  robin: { body, fold, tail: "M50 104L10 128L20 140L64 130Z", head: [136, 52, 30], front: "M112 58C146 54 164 76 156 104C150 128 132 140 112 142C126 118 126 84 112 58Z", face: "M132 34C158 28 170 46 166 62C160 80 134 84 116 78C122 62 122 46 132 34Z", coat: "#d8d3c2", wing: "#7a6244", crown: "#7a6244", chest: "#ee6a2c", cheek: "#ee6a2c", beak: "#3a2d22", leg: "#5d4632" },
  tit: { body, fold, tail: "M50 100L4 122L14 136L64 128Z", head: [136, 52, 28], face: "M122 52C130 42 148 44 152 54C152 68 136 74 124 68C118 64 118 58 122 52Z", coat: "#f4cf3a", wing: "#5f8c8a", crown: "#15191c", cheek: white, beak: "#15191c", leg: "#48565a" },
  wren: { body: "M40 108C44 78 80 64 114 68C142 70 154 88 148 112C142 140 118 154 92 152C64 150 44 134 40 108Z", fold, tail: "M58 100L26 44L44 38L78 88Z", head: [132, 66, 26], coat: "#b98452", wing: "#8f5a34", crown: "#8f5a34", beak: "#4b3220", leg: "#6d4a2e" },
  thrush: { body, fold, tail: "M50 98L4 126L16 138L64 128Z", head: [138, 50, 27], front: "M112 58C146 56 162 78 154 106C148 134 126 150 100 152C124 126 126 88 112 58Z", coat: "#d9bd8f", wing: "#8f6a43", crown: "#8f6a43", chest: "#f6ead0", beak: "#5b3a22", leg: "#c08a5a" },
};

function Bar({ top }: { top: number }): ReactElement {
  const nav = useNav();
  return (
    <View style={{ paddingTop: top + 4, paddingHorizontal: 12, minHeight: top + 56 }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={nav.back} style={({ pressed }) => [{ width: 48, height: 48, alignItems: "center", justifyContent: "center" }, pressed && { opacity: 0.5 }]}>
        <Svg width={24} height={20}><Path d="M10 2L2 10L10 18M2 10H22" stroke={ink} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>
      </Pressable>
    </View>
  );
}
function Button({ label, onPress, dark }: { label: string; onPress: () => void; dark?: boolean }): ReactElement {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.button, dark && { backgroundColor: ink }, pressed && { transform: [{ scale: 0.98 }] }]}>
      <Text maxFontSizeMultiplier={1.6} style={s.buttonText}>{label}</Text>
    </Pressable>
  );
}
function Quiet({ label, onPress }: { label: string; onPress: () => void }): ReactElement {
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [{ minHeight: 48, justifyContent: "center" }, pressed && { opacity: 0.5 }]}><Text style={[s.strong, { textAlign: "center" }]}>{label}</Text></Pressable>;
}

const s = StyleSheet.create({
  title: { fontFamily: "Dawn", fontSize: 40, lineHeight: 41, letterSpacing: -0.8, color: ink },
  heading: { fontFamily: "Dawn", fontSize: 24, lineHeight: 29, color: ink },
  body: { fontSize: 17, lineHeight: 24, color: ink },
  strong: { fontSize: 17, lineHeight: 23, fontWeight: "600", color: ink },
  note: { fontSize: 15, lineHeight: 20, color: soft },
  ask: { backgroundColor: white, borderTopLeftRadius: 28, borderTopRightRadius: 28, borderCurve: "continuous", padding: 24, gap: 6 },
  look: { flexDirection: "row", alignItems: "center", gap: 16, minHeight: 76, marginHorizontal: -24, paddingHorizontal: 24 },
  other: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 60, paddingLeft: 8, paddingRight: 16, borderRadius: 30, backgroundColor: white },
  remind: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 76 },
  track: { width: 52, height: 32, borderRadius: 16, backgroundColor: "#7f979c", padding: 3 },
  thumb: { width: 26, height: 26, borderRadius: 13, backgroundColor: white },
  button: { minHeight: 58, borderRadius: 29, backgroundColor: action, alignItems: "center", justifyContent: "center", paddingHorizontal: 20, paddingVertical: 12 },
  buttonText: { fontFamily: "Dawn", fontSize: 21, color: white, textAlign: "center" },
});
