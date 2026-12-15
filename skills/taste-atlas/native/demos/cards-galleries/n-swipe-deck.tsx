// Flashcard deck: tap to turn a card over, throw it right if you knew it, left to see it again. The card tilts with the drag,
// a word stamps in on the side you're heading, the throw keeps your speed, and the next card rises from the pile.
import * as Haptics from "expo-haptics";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { Extrapolation, interpolate, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

export const meta = {
  id: "n-swipe-deck",
  name: "Flashcards you turn over and throw",
  element: "cards-galleries",
  feel: "Tap and the card flips; drag and it tilts as Knew it or Again stamps in on that side; a throw carries your speed off screen and the next card rises from the pile",
  when: "one-at-a-time decisions with two answers: flashcards, triage, matching, review queues",
  deps: ["react-native-reanimated", "react-native-gesture-handler", "expo-haptics"],
  credit: "Tinder's card stack; Anki-style review",
};

const WORDS = [
  ["черешня", "cheréshnya", "sweet cherry", "Купили кілограм черешні на ринку."],
  ["затишно", "zatýshno", "cosy", "У цій кав'ярні дуже затишно."],
  ["хмарочос", "khmarochós", "skyscraper", "З хмарочоса видно все місто."],
  ["мрія", "mríya", "a dream", "Моя мрія: будинок біля моря."],
  ["невдовзі", "nevdóvzi", "soon, shortly", "Невдовзі почнеться дощ."],
];
const paper = "#fbf7ef", ink = "#232019", knew = "#2f7d4f", again = "#c0532f";

export default function SwipeDeck() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [top, setTop] = useState(0);
  const [score, setScore] = useState({ knew: 0, again: 0 });
  const x = useSharedValue(0), y = useSharedValue(0), flip = useSharedValue(0);
  const [flipped, setFlipped] = useState(false);
  const CARD_W = width - 48;

  const next = (side: 1 | -1) => {
    setScore((s) => (side > 0 ? { ...s, knew: s.knew + 1 } : { ...s, again: s.again + 1 }));
    setTop((t) => t + 1);
    setFlipped(false);
    x.value = 0; y.value = 0; flip.value = 0;
  };
  const turn = () => { Haptics.selectionAsync(); setFlipped((f) => !f); flip.value = withSpring(flip.value > 0.5 ? 0 : 1, { dampingRatio: 0.8, duration: 500 }); };

  const pan = usePanGesture({
    onUpdate: (e) => { x.value = e.translationX; y.value = e.translationY * 0.4; },
    onDeactivate: (e) => {
      const projected = x.value + e.velocityX * 0.18; // decide from where the throw would land, not where the finger let go
      if (Math.abs(projected) > width * 0.42) {
        const side = projected > 0 ? 1 : -1;
        scheduleOnRN(Haptics.impactAsync, Haptics.ImpactFeedbackStyle.Light);
        x.value = withSpring(side * width * 1.4, { velocity: e.velocityX, dampingRatio: 1, duration: 450 }, () => scheduleOnRN(next, side));
        y.value = withTiming(y.value + e.velocityY * 0.1, { duration: 300 });
      } else {
        x.value = withSpring(0, { dampingRatio: 0.7, duration: 500, velocity: e.velocityX });
        y.value = withSpring(0, { dampingRatio: 0.7, duration: 500 });
      }
    },
  });

  const card = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value }, { rotate: `${interpolate(x.value, [-width, width], [-14, 14])}deg` }] }));
  const front = useAnimatedStyle(() => ({ transform: [{ perspective: 900 }, { rotateY: `${flip.value * 180}deg` }], backfaceVisibility: "hidden" }));
  const back = useAnimatedStyle(() => ({ transform: [{ perspective: 900 }, { rotateY: `${flip.value * 180 + 180}deg` }], backfaceVisibility: "hidden" }));
  const yes = useAnimatedStyle(() => ({ opacity: interpolate(x.value, [20, 110], [0, 1], Extrapolation.CLAMP) }));
  const no = useAnimatedStyle(() => ({ opacity: interpolate(x.value, [-110, -20], [1, 0], Extrapolation.CLAMP) }));
  const under = useAnimatedStyle(() => {
    const k = Math.min(1, Math.abs(x.value) / (width * 0.5));
    return { transform: [{ scale: 0.94 + k * 0.06 }, { translateY: 14 - k * 14 }], opacity: 0.6 + k * 0.4 };
  });

  const left = WORDS.length - top;
  const w = WORDS[top], u = WORDS[top + 1];
  return (
    <View style={{ flex: 1, backgroundColor: "#ece5d8", paddingTop: insets.top + 56, alignItems: "center" }}>
      <Text style={s.head}>Ukrainian · Food & places</Text>
      <Text maxFontSizeMultiplier={1.35} style={s.count}>{left > 0 ? `${left} left · ${score.knew} known · ${score.again} again` : "Done for today"}</Text>
      <View style={{ width: CARD_W, height: CARD_W * 1.25, marginTop: 24 }}>
        {u && <Animated.View style={[s.card, StyleSheet.absoluteFill, under]}><Face word={u} /></Animated.View>}
        {w ? (
          <GestureDetector gesture={pan}>
            <Animated.View style={[StyleSheet.absoluteFill, card]}>
              <Pressable onPress={turn} style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel={flipped ? `${w[2]}. ${w[3]}` : `${w[0]}. Tap to see the meaning`}
                accessibilityActions={[{ name: "knew", label: "Knew it" }, { name: "again", label: "Again" }]}
                onAccessibilityAction={(e) => next(e.nativeEvent.actionName === "knew" ? 1 : -1)}>
                <Animated.View style={[s.card, StyleSheet.absoluteFill, front]}><Face word={w} /></Animated.View>
                <Animated.View style={[s.card, StyleSheet.absoluteFill, { backgroundColor: ink }, back]}>
                  <Text maxFontSizeMultiplier={1.15} style={[s.meaning, { color: paper }]}>{w[2]}</Text>
                  <Text style={[s.example, { color: "#fbf7efb3" }]}>{w[3]}</Text>
                </Animated.View>
                <Animated.Text maxFontSizeMultiplier={1.35} style={[s.stamp, { left: 22, color: knew, borderColor: knew, transform: [{ rotate: "-12deg" }] }, yes]}>KNEW IT</Animated.Text>
                <Animated.Text maxFontSizeMultiplier={1.35} style={[s.stamp, { right: 22, color: again, borderColor: again, transform: [{ rotate: "12deg" }] }, no]}>AGAIN</Animated.Text>
              </Pressable>
            </Animated.View>
          </GestureDetector>
        ) : (
          <View style={[s.card, StyleSheet.absoluteFill]}>
            <Text maxFontSizeMultiplier={1.15} style={s.meaning}>{score.knew} of {WORDS.length}</Text>
            <Text style={s.example}>The {score.again} you missed come back tomorrow morning.</Text>
            <Pressable onPress={() => { setTop(0); setScore({ knew: 0, again: 0 }); }} style={s.again}><Text maxFontSizeMultiplier={1.35} style={s.againText}>Go through them again</Text></Pressable>
          </View>
        )}
      </View>
      <Text maxFontSizeMultiplier={1.35} style={s.hint}>Tap to turn over · throw right if you knew it, left for again</Text>
    </View>
  );
}

function Face({ word }: { word: string[] }) {
  return (
    <>
      <Text maxFontSizeMultiplier={1.15} style={s.word}>{word[0]}</Text>
      <Text style={s.say}>{word[1]}</Text>
    </>
  );
}

const s = StyleSheet.create({
  head: { color: ink, fontSize: 17, fontWeight: "600" },
  count: { color: "#23201999", fontSize: 14, marginTop: 4, fontVariant: ["tabular-nums"] },
  card: { backgroundColor: paper, borderRadius: 28, alignItems: "center", justifyContent: "center", padding: 28, borderCurve: "continuous", boxShadow: "0 18px 40px rgba(35,32,25,0.16)" },
  word: { color: ink, fontSize: 46, fontFamily: "ui-serif", fontWeight: "600", textAlign: "center" },
  say: { color: "#23201980", fontSize: 18, marginTop: 10, fontStyle: "italic" },
  meaning: { color: ink, fontSize: 36, fontFamily: "ui-serif", fontWeight: "600", textAlign: "center" },
  example: { color: "#232019b3", fontSize: 17, marginTop: 14, textAlign: "center", lineHeight: 24 },
  stamp: { position: "absolute", top: 26, fontSize: 22, fontWeight: "800", letterSpacing: 2, borderWidth: 3, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  hint: { color: "#23201980", fontSize: 13, marginTop: 24 },
  again: { marginTop: 24, paddingHorizontal: 20, height: 46, borderRadius: 23, backgroundColor: ink, justifyContent: "center" },
  againText: { color: paper, fontSize: 16, fontWeight: "600" },
});
