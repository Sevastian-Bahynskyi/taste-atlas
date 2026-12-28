// A picture that holds its place: the frame has its ratio and a colour before the file arrives, then the picture fades in.
// If it fails the frame stays and says so in words. In your app swap Image for expo-image: it adds a disk cache and a blurhash
// placeholder (`placeholder={{ blurhash }} transition={200}`); store the hash next to the file when you upload it.
import { useState } from "react";
import { type ImageSourcePropType, StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useLoading } from "./Loading";
import { useTheme } from "./theme";
import { Txt } from "./Txt";

type Props = { source?: ImageSourcePropType; /** Say what is in it, or pass "" if it only decorates. */ alt: string; ratio?: number; /** The picture's average colour. */ colour?: string; radius?: number };

export function Photo({ source, alt, ratio = 4 / 3, colour, radius }: Props) {
  const t = useTheme();
  const loading = useLoading();
  const [failed, setFailed] = useState(!source);
  const seen = useSharedValue(0);
  const fade = useAnimatedStyle(() => ({ opacity: seen.value }));
  return (
    <View style={{ aspectRatio: ratio, borderRadius: radius ?? t.radius.photo, borderCurve: "continuous", overflow: "hidden", backgroundColor: loading || !colour ? t.colour.sunken : colour, justifyContent: "flex-end" }}>
      {!loading && !failed && (
        <Animated.Image
          source={source}
          accessible={!!alt}
          accessibilityLabel={alt}
          onLoad={() => { seen.value = withTiming(1, { duration: t.motion.fade }); }}
          onError={() => setFailed(true)}
          style={[StyleSheet.absoluteFill, { width: "100%", height: "100%" }, fade]}
        />
      )}
      {!loading && failed && <Txt as="note" tone="soft" style={{ padding: 14 }}>{alt ? `Photo not loaded: ${alt}` : "Photo not loaded"}</Txt>}
    </View>
  );
}
