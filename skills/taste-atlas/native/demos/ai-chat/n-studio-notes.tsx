import { useEffect, useRef, useState, type ComponentRef, type ReactElement } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";

export const meta = {
  id: "n-studio-notes",
  name: "Ask the studio notebook",
  element: "ai-chat",
  feel: "Your words lift from the composer into the conversation. A reading label opens into a reply whose lines stay put as the words arrive.",
  when: "Ask about a document or meeting. The sample answers run locally without a service.",
  deps: ["react-native-reanimated", "react-native-svg"],
  credit: "Granola https://refero.design/apps/313 and composer motion https://www.youtube.com/watch?v=oethb4xWhY8",
};

const prompts = ["Who’s doing what?", "When is the proof due?", "How many copies?"];
function answer(q: string): string {
  if (/cop(y|ies)|many|edition|number|run|how much/i.test(q))
    return "**First edition**\nWe’re printing 120 copies on oat paper. The signed proof comes before the full run.";
  if (/when|time|due|deadline|friday/i.test(q))
    return "**Friday at noon**\nAda needs the folded proof by 12:00. Leave time to check the red ink before sending it.";
  if (/who|action|task|doing|summari|next|todo|work/i.test(q))
    return "**Before Friday**\nMira will test the red ink on oat paper.\nJon will fold the proof and send it to Ada by noon on Friday.\n**After sign-off**\nPrint the first 120 copies.";
  return "**No match in this note**\nTry asking about the print run, who owns each task or when the proof is due.";
}

type Turn = { q: string; reply: string; from: { x: number; y: number } };
function Exchange({ turn, remaining, finish }: { turn: Turn; remaining?: number; finish: () => void }): ReactElement {
  const reduced = useReducedMotion();
  const bubble = useRef<ComponentRef<typeof View>>(null);
  const x = useSharedValue(0),
    y = useSharedValue(0);
  const ready = useRef(false);
  const [shown, setShown] = useState(0);
  const [reading, setReading] = useState(true);
  const lines = turn.reply.split("\n");
  const count = turn.reply.split(/\s+/).length;
  useEffect(() => {
    const id = setTimeout(
      () => {
        setReading(false);
        setShown(1);
      },
      reduced ? 320 : 1120,
    );
    return () => clearTimeout(id);
  }, [reduced]);
  useEffect(() => {
    if (remaining !== undefined || reading) return;
    if (shown >= count) {
      finish();
      return;
    }
    const id = setTimeout(() => setShown((n) => n + 1), 95);
    return () => clearTimeout(id);
  }, [count, shown, reading, remaining, finish]);
  const travel = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value }] }));
  const pose = (): void => {
    if (ready.current || reduced) return;
    ready.current = true;
    bubble.current?.measureInWindow((left, top) => {
      x.value = turn.from.x - left;
      y.value = turn.from.y - top;
      const spring = { duration: 380, dampingRatio: 0.9 };
      x.value = withSpring(0, spring);
      y.value = withSpring(0, spring);
    });
  };
  let position = 0;
  const visible = remaining === 0 ? count : shown;
  return (
    <View style={{ gap: 20, marginVertical: 16 }}>
      <Animated.View ref={bubble} onLayout={pose} style={[s.bubble, travel]}>
        <Text style={s.body}>{turn.q}</Text>
      </Animated.View>
      <Animated.View
        style={s.reply}
        layout={reduced ? undefined : LinearTransition.springify().dampingRatio(1).duration(370)}
      >
        {reading && remaining !== 0 ? (
          <Animated.Text
            exiting={reduced ? undefined : FadeOut.duration(120)}
            style={s.reading}
            accessibilityLiveRegion="polite"
          >
            {remaining === 1 ? "Stopped" : "Reading the notes…"}
          </Animated.Text>
        ) : (
          lines.map((line, i) => {
            const heading = line.startsWith("**");
            const words = line.replaceAll("**", "").split(" ");
            if (position >= visible) return null;
            const spoken = words.slice(0, visible - position).join(" ");
            return (
              <View key={i} style={s.words} accessible accessibilityLabel={spoken}>
                {words.map((word, j) => {
                  const seen = position++ < visible;
                  return (
                    <Animated.Text
                      key={seen ? "w" + j : "p" + j}
                      entering={seen && !reduced && remaining === undefined ? FadeIn.duration(150) : undefined}
                      style={[heading ? s.heading : s.body, !seen && { opacity: 0 }]}
                    >
                      {word + " "}
                    </Animated.Text>
                  );
                })}
              </View>
            );
          })
        )}
      </Animated.View>
    </View>
  );
}
function Proof(): ReactElement {
  return (
    <Svg width="100%" height={108} viewBox="0 0 310 108">
      <Path
        d="M66 31L124 11L175 23L240 14L252 84L178 98L131 81L58 94Z"
        fill="#ecebd7"
        stroke="#52532b"
        strokeWidth="1.5"
      />
      <Path
        d="M124 12L131 81M175 23L178 98M64 87L130 75L177 92L250 78M68 35L123 17L175 29L238 19"
        fill="none"
        stroke="#757a44"
      />
      <Path d="M72 72L101 33L121 61L101 53ZM135 28L167 36L161 80L139 72Z" fill="#c65336" />
      <Path d="M144 34L149 73M157 39L154 76M135 54L164 60" fill="none" stroke="#ecebd7" strokeWidth="1.5" />
      <Path
        d="M183 41L231 32M184 47L232 38M185 54L217 48M186 70L233 62M187 76L230 69M77 79L118 70"
        fill="none"
        stroke="#423f2e"
        strokeWidth="2"
      />
      <Path
        d="M45 89Q18 47 50 54Q59 63 36 61M256 33Q295 59 264 90L266 75M264 90L284 82"
        fill="none"
        stroke="#788c15"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </Svg>
  );
}
export default function StudioNotes(): ReactElement {
  const { top, bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [draft, setDraft] = useState(prompts[0]);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const [stopped, setStopped] = useState<number[]>([]);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const follow = useRef(true);
  const ask = (): void => {
    if (busy) {
      setStopped((ids) => [...ids, turns.length - 1]);
      setBusy(false);
      return;
    }
    const q = draft.trim();
    if (!q) return;
    input.current?.measureInWindow((x, y) => {
      follow.current = true;
      Keyboard.dismiss();
      setBusy(true);
      setTurns((t) => [...t, { q, reply: answer(q), from: { x: x - 14, y: y - 10 } }]);
      setDraft("");
    });
  };
  const last = turns.length - 1;
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#f7f7f2" }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        ref={scroller}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 22, paddingTop: top + 58, paddingBottom: 16 }}
        onScrollBeginDrag={() => {
          follow.current = false;
        }}
        onScrollEndDrag={(e) => {
          const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
          follow.current = contentOffset.y + layoutMeasurement.height >= contentSize.height - 30;
        }}
        onContentSizeChange={() => {
          if (turns.length && follow.current) scroller.current?.scrollToEnd({ animated: false });
        }}
      >
        <Text style={s.eyebrow}>PRESS NOTES / 15 DEC</Text>
        <Text style={s.title} maxFontSizeMultiplier={1.4}>
          Winter edition
        </Text>
        <Proof />
        <Text style={s.note}>
          Mira to test red ink on oat paper. Jon to fold a proof for Ada by Friday, noon. Print 120 copies once she
          signs off.
        </Text>
        {turns.map((turn, i) => (
          <Exchange
            key={i}
            turn={turn}
            remaining={stopped.includes(i) ? 1 : i === last && busy ? undefined : 0}
            finish={() => setBusy(false)}
          />
        ))}
      </ScrollView>
      <View style={{ paddingHorizontal: 16, paddingBottom: Math.max(bottom, 12), backgroundColor: "#f7f7f2" }}>
        {!busy && (
          <ScrollView
            horizontal
            keyboardShouldPersistTaps="handled"
            showsHorizontalScrollIndicator={false}
            style={{ flexGrow: 0 }}
            contentContainerStyle={{ gap: 10, paddingVertical: 10 }}
          >
            {prompts
              .filter((q) => q !== draft)
              .map((q) => (
                <Pressable key={q} accessibilityRole="button" onPress={() => setDraft(q)} style={s.chip}>
                  <Text style={s.suggestion} maxFontSizeMultiplier={1.35}>
                    {q}
                  </Text>
                </Pressable>
              ))}
          </ScrollView>
        )}
        <View style={s.composer}>
          <TextInput
            ref={input}
            style={[s.input, { maxHeight: height * 0.2 }]}
            value={draft}
            onChangeText={setDraft}
            maxLength={160}
            multiline
            accessibilityLabel="Question about this note"
            placeholder="Ask the notebook"
            placeholderTextColor="#66695f"
          />
          <Pressable
            onPress={ask}
            disabled={!busy && !draft.trim()}
            accessibilityRole="button"
            accessibilityLabel={busy ? "Stop" : "Send"}
            style={[s.send, !busy && !draft.trim() && { backgroundColor: "#bfc3ad" }]}
          >
            <Svg width={24} height={24} viewBox="0 0 24 24">
              {busy ? (
                <Path d="M5 5H19V19H5Z" fill="#fff" />
              ) : (
                <Path d="M12 21V4M4 12L12 4L20 12" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" />
              )}
            </Svg>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
const s = StyleSheet.create({
  eyebrow: { color: "#5b6f00", fontSize: 12, fontWeight: "700", letterSpacing: 1.6 },
  title: { fontFamily: "Georgia", fontSize: 39, letterSpacing: -1.3, marginTop: 8, color: "#0e0f0c" },
  note: {
    fontSize: 18,
    color: "#454745",
    paddingBottom: 18,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: "#bcbeaf",
  },
  body: { fontSize: 18, color: "#0e0f0c" },
  heading: { fontSize: 23, fontFamily: "Georgia", color: "#414c12" },
  words: { flexDirection: "row", flexWrap: "wrap", rowGap: 3 },
  bubble: {
    backgroundColor: "#e4e9c9",
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 22,
    borderBottomRightRadius: 6,
    alignSelf: "flex-end",
    maxWidth: "90%",
  },
  reply: { alignSelf: "flex-start", gap: 12 },
  reading: { fontSize: 18, fontFamily: "Georgia", color: "#5b6f00" },
  chip: {
    borderWidth: 1,
    borderColor: "#d5d5d2",
    minHeight: 44,
    borderRadius: 22,
    paddingHorizontal: 14,
    justifyContent: "center",
  },
  suggestion: { fontSize: 15, color: "#454745" },
  composer: {
    padding: 8,
    flexDirection: "row",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d5d5d2",
    borderRadius: 30,
    alignItems: "center",
  },
  input: { flex: 1, fontSize: 18, color: "#0e0f0c", paddingHorizontal: 11, paddingVertical: 6, minHeight: 44 },
  send: {
    width: 46,
    height: 46,
    backgroundColor: "#5b6f00",
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
  },
});
