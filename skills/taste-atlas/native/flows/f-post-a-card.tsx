// Compose something, lose the connection, lose nothing. The card on screen is one object from the first tap to the postmark:
// it turns over to be written on, drops into the box, and if the post fails it waits in your bag and says so.
import { useFonts } from "expo-font";
import * as Haptics from "expo-haptics";
import { createContext, useContext, useEffect, useRef, useState, type ComponentRef, type ReactElement } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions, type TextInputProps } from "react-native";
import Animated, { Easing, FadeIn, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Defs, Ellipse, G, Path, Pattern, Rect, Text as SvgText } from "react-native-svg";
import { FlowHost, FlowStack, useNav } from "./stack";

export const meta = {
  id: "f-post-a-card",
  name: "A postcard, on paper",
  job: "Make something and send it",
  feel: "Pick a two-ink print, turn it over to write, post it with no signal and watch it wait in your bag until it goes",
  when: "composing anything that is sent: a message, a listing, a report. It shows drafts, field errors and a send that fails safely",
  deps: ["react-native-reanimated", "react-native-gesture-handler", "react-native-svg", "expo-haptics", "expo-font"],
  screens: [
    { id: "front", name: "Choose a front" },
    { id: "write", name: "Turn it over and write" },
    { id: "send", name: "Drop it in the box" },
    { id: "posted", name: "Postmarked" },
  ],
  states: [
    { id: "address", name: "An address that won't arrive" },
    { id: "bag", name: "No signal, kept in the bag" },
  ],
};

const paper = "#ffffff", red = "#ff4a36", blue = "#1c39d6", both = "#17145e", grey = "#eceef4", soft = "#565a78";
type PrintId = "swim" | "tram" | "lemon" | "dog";
const PRINTS: { id: PrintId; name: string; words: string }[] = [
  { id: "swim", name: "The early swim", words: "Water: 9°" },
  { id: "tram", name: "Last tram home", words: "Line 6" },
  { id: "lemon", name: "Market lemons", words: "3 for 1" },
  { id: "dog", name: "Somebody's dog", words: "Good boy" },
];
type Person = { name: string; street: string; city: string };
const PEOPLE: Person[] = [
  { name: "Nonna Carla", street: "Via Orefici 14", city: "40124 Bologna, Italy" },
  { name: "Theo Lind", street: "Ringvägen", city: "118 60 Stockholm, Sweden" },
];
const MAX = 220;

type Card = {
  print: number; setPrint: (n: number) => void; words: string; setWords: (s: string) => void; text: string; setText: (s: string) => void;
  to: Person; setTo: (p: Person) => void; online: boolean; setOnline: (b: boolean) => void; inBag: boolean; setInBag: (b: boolean) => void; clear: () => void;
};
const CardContext = createContext<Card>(null!);
const useCard = (): Card => useContext(CardContext);
const missing = (p: Person): string => (!p.name.trim() ? "Who is it for?" : !p.street.trim() ? "Add a street and a number" : !/\d/.test(p.street) ? "The house number is missing" : !p.city.trim() ? "Add a postcode and a town" : "");

export default function PostACard(): ReactElement {
  const { at } = useContext(FlowHost);
  const [ready] = useFonts({ Stamp: require("./fonts/BowlbyOne-Regular.ttf"), Hand: require("./fonts/PatrickHand-Regular.ttf") });
  const sample = at === "write" || at === "send" || at === "bag" || at === "posted";
  const [print, choose] = useState(0);
  const [words, setWords] = useState(PRINTS[0].words);
  const [text, setText] = useState(sample || at === "address" ? "Went in before breakfast. Nine degrees, two swans, one very surprised man with a kayak. You would have hated it. Come in June." : "");
  const [to, setTo] = useState<Person>(at === "address" ? PEOPLE[1] : sample ? PEOPLE[0] : { name: "", street: "", city: "" });
  const [online, setOnline] = useState(false); // the first post of the day meets a dead spot
  const [inBag, setInBag] = useState(at === "bag");
  if (!ready) return <View style={{ flex: 1, backgroundColor: paper }} />;
  const trail = !at || at === "front" ? ["front"] : at === "write" || at === "address" ? ["front", "write"] : at === "posted" ? ["posted"] : ["front", "write", "send"];
  return (
    <CardContext.Provider value={{
      print, words, setWords, text, setText, to, setTo, online, setOnline, inBag, setInBag,
      setPrint: (n) => { if (PRINTS.some((p) => p.words === words)) setWords(PRINTS[n].words); choose(n); },
      clear: () => { setText(""); setWords(PRINTS[print].words); setTo({ name: "", street: "", city: "" }); setInBag(false); },
    }}>
      <FlowStack background={paper} trail={trail} screens={{ front: Front, write: Write, send: Send, posted: Posted }} />
    </CardContext.Provider>
  );
}

function Front(): ReactElement {
  const { top, bottom } = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const nav = useNav();
  const card = useCard();
  const started = !!card.text.trim() || !!card.to.name;
  const w = Math.max(120, Math.min(width - 84, (height - top - bottom - (height < 720 ? 392 : 352)) * 0.75)); // in a low window it scrolls
  return (
    <View style={{ flex: 1 }}>
      <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ flexGrow: 1, paddingTop: top + 50, justifyContent: "space-between", gap: 14 }}>
        <Text accessibilityRole="header" maxFontSizeMultiplier={1.2} style={[s.title, { paddingHorizontal: 22 }]}>Pick a{"\n"}front.</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={w + 16} decelerationRate="fast" contentOffset={{ x: card.print * (w + 16), y: 0 }}
          onScroll={(e) => {
            const n = Math.min(PRINTS.length - 1, Math.max(0, Math.round(e.nativeEvent.contentOffset.x / (w + 16))));
            if (n !== card.print) { Haptics.selectionAsync(); card.setPrint(n); }
          }} scrollEventThrottle={32} style={{ flexGrow: 0 }} contentContainerStyle={{ paddingHorizontal: 22, paddingVertical: 10, gap: 16, paddingRight: width - w - 22 }}>
          {PRINTS.map((p, i) => (
            <View key={p.id} accessible accessibilityLabel={`${p.name}, print ${i + 1} of ${PRINTS.length}`}><Print id={p.id} width={w} words={i === card.print ? card.words : p.words} /></View>
          ))}
        </ScrollView>
        <View style={{ paddingHorizontal: 22 }}>
          <Text style={s.note}>The words on it are yours to change</Text>
          <TextInput accessibilityLabel="Words on the front" value={card.words} onChangeText={card.setWords} maxLength={12} autoCorrect={false} returnKeyType="done" selectTextOnFocus style={s.words} />
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 22, paddingTop: 10, paddingBottom: Math.max(bottom, 14) + 4 }}>
        <Button label={started ? "Back to what you wrote" : "Turn it over"} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); nav.push("write"); }} />
      </View>
    </View>
  );
}

function Write(): ReactElement {
  const { at } = useContext(FlowHost);
  const { top, bottom } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const nav = useNav();
  const card = useCard();
  const reduced = useReducedMotion();
  const [tall, setTall] = useState(0);
  const [tried, setTried] = useState(at === "address");
  const street = useRef<ComponentRef<typeof TextInput>>(null), city = useRef<ComponentRef<typeof TextInput>>(null);
  // The card you chose turns over as the screen arrives.
  const turn = useSharedValue(reduced || (at && at !== "front") ? 1 : 0);
  useEffect(() => { turn.value = withDelay(180, withTiming(1, { duration: 620, easing: Easing.inOut(Easing.cubic) })); }, []);
  const face = useAnimatedStyle(() => ({ transform: [{ perspective: 1200 }, { rotateY: `${interpolate(turn.value, [0, 1], [180, 360])}deg` }], opacity: turn.value > 0.5 ? 1 : 0 }));
  const art = useAnimatedStyle(() => ({ transform: [{ perspective: 1200 }, { rotateY: `${interpolate(turn.value, [0, 1], [0, 180])}deg` }], opacity: turn.value > 0.5 ? 0 : 1 }));
  const error = missing(card.to), empty = !card.text.trim(), w = width - 32;
  const next = (): void => {
    if (error || empty) { setTried(true); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning); return; }
    nav.push("send");
  };
  const put = (more: Partial<Person>): void => card.setTo({ ...card.to, ...more });
  return (
    <View style={{ flex: 1, backgroundColor: grey }}>
      <Bar top={top} title="Saved as you write" />
      <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets keyboardDismissMode="interactive" contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}>
        <View>
          <Animated.View style={[s.back, face]}>
            <View style={{ flexDirection: "row", gap: 12 }}>
              <TextInput accessibilityLabel="Your message" placeholder="Write it as you would say it" placeholderTextColor="#6d7190" value={card.text} onChangeText={card.setText} multiline maxLength={MAX} scrollEnabled={false}
                onContentSizeChange={(e) => setTall(e.nativeEvent.contentSize.height)} style={[s.hand, { flex: 1, minHeight: Math.max(190, tall), textAlignVertical: "top" }]} />
              <Stamp />
            </View>
            <Text accessibilityLiveRegion="polite" style={[s.note, { textAlign: "right" }, tried && empty && { color: "#c4210f" }]}>{tried && empty ? "A word or two first" : card.text.length > MAX - 40 ? `${MAX - card.text.length} letters left` : " "}</Text>
            <View style={{ height: 2, backgroundColor: blue, marginVertical: 10 }} />
            <Line accessibilityLabel="Name" placeholder="Name" value={card.to.name} onChangeText={(name) => put({ name })} autoComplete="name" returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => street.current?.focus()} bad={tried && !card.to.name.trim()} />
            <Line input={street} accessibilityLabel="Street and number" placeholder="Street and number" value={card.to.street} onChangeText={(street) => put({ street })} autoComplete="street-address" returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => city.current?.focus()} bad={tried && !!card.to.name.trim() && !/\d/.test(card.to.street)} />
            <Line input={city} accessibilityLabel="Postcode, town and country" placeholder="Postcode, town, country" value={card.to.city} onChangeText={(city) => put({ city })} returnKeyType="done" bad={tried && /\d/.test(card.to.street) && !card.to.city.trim()} />
            {tried && error ? <Text accessibilityRole="alert" style={[s.strong, { color: "#c4210f", marginTop: 12 }]}>{error}</Text> : null}
          </Animated.View>
          <Animated.View pointerEvents="none" style={[{ position: "absolute", left: 0, right: 0, top: 0 }, art]}><Print id={PRINTS[card.print].id} width={w} words={card.words} /></Animated.View>
        </View>
        {card.to.name ? null : (
          <Animated.View entering={FadeIn.delay(500)} style={{ marginTop: 18, gap: 8 }}>
            <Text style={s.note}>You have written to</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {PEOPLE.map((p) => (
                <Pressable key={p.name} accessibilityRole="button" onPress={() => { Haptics.selectionAsync(); card.setTo(p); }} style={({ pressed }) => [s.person, pressed && { opacity: 0.6 }]}><Text style={s.strong}>{p.name}</Text></Pressable>
              ))}
            </View>
          </Animated.View>
        )}
      </ScrollView>
      <View style={{ paddingHorizontal: 22, paddingTop: 10, paddingBottom: Math.max(bottom, 14) + 4 }}><Button label="Stamp it" onPress={next} /></View>
    </View>
  );
}

/** One ruled line of the address. The rule thickens under the finger, and turns red when something is missing. */
function Line({ bad, input, ...rest }: TextInputProps & { bad: boolean; input?: React.Ref<ComponentRef<typeof TextInput>> }): ReactElement {
  const [on, setOn] = useState(false);
  return <TextInput ref={input} placeholderTextColor="#6d7190" {...rest} onFocus={() => setOn(true)} onBlur={() => setOn(false)} style={[s.line, (on || bad) && { borderBottomWidth: 3, borderColor: bad ? red : blue }]} />;
}

function Send(): ReactElement {
  const { top, bottom } = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const nav = useNav();
  const card = useCard();
  const reduced = useReducedMotion();
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const drop = useSharedValue(card.inBag ? 0.42 : 0); // 0 above the slot, 1 swallowed
  const w = Math.min(width * 0.62, height * 0.255);
  const post = (): void => {
    setBusy(true); nav.lock(true); card.setInBag(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    drop.value = withTiming(card.online ? 1 : 0.62, { duration: reduced ? 0 : 900, easing: Easing.inOut(Easing.cubic) });
    timer.current = setTimeout(() => {
      nav.lock(false); setBusy(false);
      if (card.online) { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); nav.finish("posted"); return; }
      // Kept, not lost: the card is written to disk with its key and goes by itself when the phone is back online.
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      card.setInBag(true); card.setOnline(true);
      drop.value = reduced ? 0.42 : withSpring(0.42, { dampingRatio: 0.6, duration: 700 });
    }, 1700);
  };
  const fall = useAnimatedStyle(() => ({ transform: [{ translateY: interpolate(drop.value, [0, 1], [0, w * 1.7]) }, { rotate: `${interpolate(drop.value, [0, 0.3, 1], [-7, 0, 0], "clamp")}deg` }] }));
  return (
    <View style={{ flex: 1, backgroundColor: card.inBag ? grey : red }}>
      <Bar top={top} light={!card.inBag} />
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View accessibilityLiveRegion="polite" style={{ paddingHorizontal: 22 }}>
          <Text accessibilityRole="header" maxFontSizeMultiplier={1.2} style={[s.title, { color: card.inBag ? both : paper }]}>{card.inBag ? "It's in\nyour bag." : `To ${card.to.name.split(" ")[0] || "you"},\nby Tuesday`}</Text>
          <Text style={[s.body, { marginTop: 10, color: both, fontWeight: "500" }]}>{card.inBag ? "No signal here. The card is safe on this phone and posts itself when you are back online. You have not paid yet." : `${card.to.street}, ${card.to.city}`}</Text>
        </View>
        <View style={{ flex: 1, minHeight: w * 1.66 + 60, marginTop: card.inBag ? -w * 0.42 : 14, zIndex: -1, alignItems: "center" }}>
          <View style={{ height: w * 1.66, width, overflow: "hidden", alignItems: "center" }}>
            <Animated.View style={[{ marginTop: 20 }, fall]}><Print id={PRINTS[card.print].id} width={w} words={card.words} /></Animated.View>
          </View>
          <View style={{ height: 16, width: w + 56, borderRadius: 8, backgroundColor: both }} />
          <Text style={[s.note, { marginTop: 12, color: both, fontWeight: "500" }]}>{card.inBag ? "1 card waiting" : "Next collection today, 17:30"}</Text>
        </View>
      </ScrollView>
      <View style={{ paddingHorizontal: 22, paddingTop: 10, paddingBottom: Math.max(bottom, 14) + 4, gap: 4 }}>
        <Button busy={busy} dark label={busy ? "Posting" : card.inBag ? "Try again now" : "Post it, €2.90"} onPress={post} />
        {card.inBag ? <Pressable accessibilityRole="button" onPress={nav.back} style={({ pressed }) => [{ minHeight: 48, justifyContent: "center" }, pressed && { opacity: 0.5 }]}><Text style={[s.strong, { textAlign: "center" }]}>Change something first</Text></Pressable> : null}
      </View>
    </View>
  );
}

function Posted(): ReactElement {
  const { top, bottom } = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const nav = useNav();
  const card = useCard();
  const reduced = useReducedMotion();
  const w = Math.min(width - 44, height * 0.44);
  // The postmark comes down once, hard, and the card gives a little.
  const hit = useSharedValue(reduced ? 1 : 0), give = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    hit.value = withDelay(520, withTiming(1, { duration: 170, easing: Easing.in(Easing.quad) }));
    give.value = withDelay(690, withSequence(withTiming(1, { duration: 70 }), withSpring(0, { dampingRatio: 0.45, duration: 500 })));
    const t = setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), 690);
    return () => clearTimeout(t);
  }, []);
  const mark = useAnimatedStyle(() => ({ opacity: hit.value, transform: [{ scale: interpolate(hit.value, [0, 1], [2.1, 1]) }, { rotate: "-12deg" }] }));
  const body = useAnimatedStyle(() => ({ transform: [{ scale: 1 - give.value * 0.03 }] }));
  const first = card.to.name.split(" ")[0] || "They";
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: top + 28, paddingHorizontal: 22, paddingBottom: 12, justifyContent: "space-between", gap: 18 }}>
        <View>
          <Text accessibilityRole="header" maxFontSizeMultiplier={1.2} style={s.title}>On its{"\n"}way.</Text>
          <Text style={[s.body, { marginTop: 10 }]}>{first} should have it on Tuesday 5 January. €2.90 paid, receipt in your mail.</Text>
        </View>
        <View accessible accessibilityLabel={`The card to ${card.to.name}, postmarked today`} style={{ width: w, alignSelf: "center" }}>
          <View style={{ transform: [{ rotate: "-5deg" }], marginLeft: 6, marginBottom: -w * 0.44 }}><Print id={PRINTS[card.print].id} width={w * 0.56} words={card.words} /></View>
          <Animated.View style={[s.back, { width: w * 0.9, alignSelf: "flex-end" }, body]}>
            <View style={{ flexDirection: "row", gap: 58 }}>
              <Text maxFontSizeMultiplier={1} numberOfLines={5} style={[s.hand, { flex: 1, fontSize: 15, lineHeight: 18 }]}>{card.text}</Text>
              <Stamp />
            </View>
            <View style={{ height: 2, backgroundColor: blue, marginTop: 14, marginBottom: 10 }} />
            {[card.to.name, card.to.street, card.to.city].map((l, i) => <Text key={i} maxFontSizeMultiplier={1} numberOfLines={1} style={[s.hand, { fontSize: 19, lineHeight: 26 }]}>{l}</Text>)}
            <Animated.View style={[{ position: "absolute", right: 6, top: 20 }, mark]}>
              <Svg width={128} height={76} viewBox="0 0 150 90">
                <Circle cx={45} cy={45} r={42} stroke={both} strokeWidth={4} fill="none" /><Circle cx={45} cy={45} r={30} stroke={both} strokeWidth={2} fill="none" />
                {[26, 39, 52, 65].map((y) => <Path key={y} d={`M88 ${y}c10 -7 18 7 28 0s18 7 30 0`} stroke={both} strokeWidth={3.6} fill="none" />)}
                <SvgText x={45} y={44} textAnchor="middle" fontFamily="Stamp" fontSize={15} fill={both}>29.12</SvgText><SvgText x={45} y={60} textAnchor="middle" fontFamily="Stamp" fontSize={12} fill={both}>17:30</SvgText>
              </Svg>
            </Animated.View>
          </Animated.View>
        </View>
        <Text style={s.note}>You can still stop it until the van comes at 17:30.</Text>
      </ScrollView>
      <View style={{ paddingHorizontal: 22, paddingTop: 10, paddingBottom: Math.max(bottom, 14) + 4 }}>
        <Button label="Write another" onPress={() => { card.clear(); nav.finish("front"); }} />
      </View>
    </View>
  );
}

function Stamp(): ReactElement {
  return (
    <Svg width={62} height={76} viewBox="0 0 62 76">
      <Path d="M0 0H62V76H0Z" fill={red} />
      {Array.from({ length: 8 }, (_, i) => <G key={i}><Circle cx={0} cy={5 + i * 9.4} r={3} fill={paper} /><Circle cx={62} cy={5 + i * 9.4} r={3} fill={paper} />{i < 7 ? <><Circle cx={4 + i * 9} cy={0} r={3} fill={paper} /><Circle cx={4 + i * 9} cy={76} r={3} fill={paper} /></> : null}</G>)}
      <Path d="M14 50C20 30 34 24 48 28C40 34 40 44 46 52Z" fill={both} /><Circle cx={24} cy={26} r={7} fill={paper} />
      <SvgText x={31} y={66} textAnchor="middle" fontFamily="Stamp" fontSize={11} fill={paper}>2.90</SvgText>
    </Svg>
  );
}

/** Four prints from two inks. Where red meets blue the ink goes dark, as it does on a real two-colour press. 300 by 400. */
function Print({ id, width, words }: { id: PrintId; width: number; words: string }): ReactElement {
  const size = Math.min(54, 360 / Math.max(6, words.length));
  return (
    <View style={[s.print, { width, height: width / 0.75 }]}>
      <Svg width={width} height={width / 0.75} viewBox="0 0 300 400">
        <Defs><Pattern id={`dots-${id}`} width={9} height={9} patternUnits="userSpaceOnUse"><Circle cx={4.5} cy={4.5} r={2.4} fill={blue} /></Pattern></Defs>
        {id === "swim" ? (
          <G>
            <Rect width={300} height={400} fill={paper} /><Circle cx={206} cy={112} r={74} fill={red} />
            <Path d="M0 158C50 146 90 170 150 158S250 146 300 158V400H0Z" fill={blue} />
            <Path d="M136 158.500C160 160 240 146 279 154C266 176 242 186 206 186C174 186 148 174 136 158.500Z" fill={both} />
            <Circle cx={104} cy={196} r={27} fill={red} /><Path d="M77 192A27 27 0 0 1 131 192Z" fill={paper} />
            <Path d="M126 226C150 196 186 190 220 216C206 214 196 220 190 232Z" fill={red} />
            {[236, 268, 300, 332].map((y, i) => <Path key={y} d={`M${-20 + i * 14} ${y}q24 -14 48 0t48 0t48 0t48 0t48 0t48 0t48 0`} stroke={paper} strokeWidth={6} fill="none" />)}
          </G>
        ) : id === "tram" ? (
          <G>
            <Rect width={300} height={400} fill={blue} /><Path d="M0 250L300 210V400H0Z" fill={both} />
            <Path d="M150 0V74M60 0L150 74L240 0" stroke={paper} strokeWidth={3} fill="none" />
            <Rect x={62} y={78} width={176} height={222} rx={34} fill={red} /><Rect x={82} y={132} width={136} height={76} rx={10} fill={paper} />
            <Path d="M150 132V208" stroke={red} strokeWidth={6} /><Rect x={104} y={94} width={92} height={24} rx={5} fill={both} />
            <Circle cx={96} cy={256} r={14} fill={paper} /><Circle cx={204} cy={256} r={14} fill={paper} />
            <Path d="M102 172a14 14 0 1 1 28 0v36h-28zM174 178a13 13 0 1 1 26 0v30h-26z" fill={both} />
            <Path d="M108 300L64 330M192 300L236 330" stroke={paper} strokeWidth={5} />
          </G>
        ) : id === "lemon" ? (
          <G>
            <Rect width={300} height={400} fill={red} /><Rect width={300} height={400} fill={`url(#dots-${id})`} opacity={0.9} />
            {[[104, 118, -24], [198, 176, 18], [102, 246, 8]].map(([x, y, a]) => (
              <G key={x + y} transform={`translate(${x} ${y}) rotate(${a})`}>
                <Path d="M-74 0C-60 -8 -54 -44 0 -46C50 -46 60 -14 76 -4C62 10 52 44 0 46C-50 46 -60 12 -74 0Z" fill={paper} />
                <Path d="M-40 -14C-26 -32 -6 -34 14 -32" stroke={red} strokeWidth={7} strokeLinecap="round" fill="none" /><Path d="M-72 0C-92 -30 -76 -52 -54 -58C-50 -36 -58 -14 -72 0Z" fill={blue} />
              </G>
            ))}
          </G>
        ) : (
          <G>
            <Rect width={300} height={400} fill={paper} /><Rect y={250} width={300} height={150} fill={red} />
            <Path d="M70 330C64 250 90 206 150 206S236 250 230 330Z" fill={blue} />
            <Path d="M84 96C92 56 208 56 216 96L222 170C222 214 184 232 150 232S78 214 78 170Z" fill={blue} />
            <Path d="M86 92C50 84 30 124 44 172C60 186 84 172 90 140Z" fill={both} /><Path d="M214 92C250 84 270 124 256 172C240 186 216 172 210 140Z" fill={both} />
            <Ellipse cx={150} cy={184} rx={42} ry={34} fill={paper} /><Path d="M130 168H170C170 184 160 192 150 192S130 184 130 168Z" fill={both} />
            <Path d="M138 204H162V222C162 238 138 238 138 222Z" fill={red} /><Circle cx={118} cy={130} r={9} fill={paper} /><Circle cx={182} cy={130} r={9} fill={paper} />
          </G>
        )}
        <SvgText x={18} y={378} fontFamily="Stamp" fontSize={size} fill={id === "lemon" ? paper : id === "dog" ? both : paper}>{words}</SvgText>
      </Svg>
    </View>
  );
}

function Bar({ top, title, light }: { top: number; title?: string; light?: boolean }): ReactElement {
  const nav = useNav();
  return (
    <View style={{ paddingTop: top + 4, paddingHorizontal: 10, minHeight: top + 56, flexDirection: "row", alignItems: "center" }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={nav.back} style={({ pressed }) => [{ width: 48, height: 48, alignItems: "center", justifyContent: "center" }, pressed && { opacity: 0.5 }]}>
        <Svg width={18} height={22}><Path d="M15 2L4 11L15 20" stroke={light ? paper : both} strokeWidth={4.5} fill="none" /></Svg>
      </Pressable>
      {title ? <Text style={[s.note, { flex: 1, textAlign: "center", marginRight: 48 }]}>{title}</Text> : null}
    </View>
  );
}
function Button({ label, onPress, busy, dark }: { label: string; onPress: () => void; busy?: boolean; dark?: boolean }): ReactElement {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ busy: !!busy, disabled: !!busy }} disabled={busy} onPress={onPress} style={({ pressed }) => [s.button, dark && { backgroundColor: both }, pressed && { transform: [{ translateY: 2 }] }]}>
      <Text maxFontSizeMultiplier={1.5} style={s.buttonText}>{label}</Text>
    </Pressable>
  );
}

const plain = Platform.OS === "web" ? { outlineStyle: "none" as "solid" } : null; // the ruled line shows the focus instead
const s = StyleSheet.create({
  title: { fontFamily: "Stamp", fontSize: 44, lineHeight: 46, color: both },
  body: { fontSize: 17, lineHeight: 24, color: both },
  strong: { fontSize: 17, lineHeight: 23, fontWeight: "600", color: both },
  note: { fontSize: 15, lineHeight: 21, color: soft },
  hand: { fontFamily: "Hand", fontSize: 22, lineHeight: 27, color: both, padding: 0, ...plain },
  words: { fontFamily: "Stamp", fontSize: 24, color: both, borderBottomWidth: 3, borderColor: both, minHeight: 52, padding: 0, ...plain },
  line: { fontFamily: "Hand", fontSize: 22, color: both, minHeight: 46, padding: 0, ...plain, borderBottomWidth: 1, borderColor: "#8e93b5" },
  print: { backgroundColor: paper, borderWidth: 8, borderColor: paper, boxSizing: "content-box", shadowColor: both, shadowOpacity: 0.24, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 5 },
  back: { backgroundColor: paper, padding: 18, shadowColor: both, shadowOpacity: 0.2, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 5 },
  person: { minHeight: 46, paddingHorizontal: 16, justifyContent: "center", backgroundColor: paper },
  button: { minHeight: 58, backgroundColor: blue, alignItems: "center", justifyContent: "center", paddingHorizontal: 18, paddingVertical: 12 },
  buttonText: { fontFamily: "Stamp", fontSize: 19, color: paper, textAlign: "center" },
});
