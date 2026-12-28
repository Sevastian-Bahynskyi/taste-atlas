// A screen: safe areas, scrolling, keyboard, pull to refresh, a large title that hands over to a small one in the bar, and a
// footer that stays above the keyboard. If your title is ordinary use the native header (headerOptions in ./native) and leave
// `title` out. For forms longer than the screen, react-native-keyboard-controller follows the keyboard better than this does.
import { type ReactNode, useState } from "react";
import { KeyboardAvoidingView, Platform, RefreshControl, StyleSheet, View } from "react-native";
import Animated, { interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IconButton } from "./Button";
import { OfflineNote } from "./States";
import { Ink, useTheme } from "./theme";
import { Txt } from "./Txt";

type Props = {
  title?: string;
  /** Omit on the first screen of a stack and when the native header is showing. */
  onBack?: () => void;
  /** One or two IconButtons. */
  actions?: ReactNode;
  /** Artwork and facts under the title, on the same field of colour. */
  hero?: ReactNode;
  /** The main button. It stays in reach of the thumb; at large text sizes it scrolls with the content instead of covering it. */
  footer?: ReactNode;
  offline?: string;
  onRefresh?: () => Promise<unknown>;
  children?: ReactNode;
};

const BAR = 48;

export function Screen({ title, onBack, actions, hero, footer, offline, onRefresh, children }: Props) {
  const t = useTheme();
  const safe = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const [titleEnd, setTitleEnd] = useState(90);
  const scroll = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => { scroll.value = e.contentOffset.y; });
  const fielded = t.shape.header === "brand" && !!title;
  const field = fielded ? t.colour.brand : t.colour.page;
  const ink = fielded ? "onBrand" : "ink";

  const small = useAnimatedStyle(() => ({ opacity: interpolate(scroll.value, [titleEnd - 26, titleEnd - 6], [0, 1], "clamp") }));
  const large = useAnimatedStyle(() => ({ transform: [{ translateY: scroll.value < 0 ? -scroll.value * 0.15 : 0 }] }));

  async function refresh() {
    setRefreshing(true);
    try { await onRefresh?.(); } finally { setRefreshing(false); }
  }
  const pinned = footer && !t.big;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: t.colour.page }}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        refreshControl={onRefresh && <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={t.colour[ink]} colors={[t.colour.actionText]} progressViewOffset={safe.top + BAR} />}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: pinned ? 24 : safe.bottom + 32 }}
      >
        {title ? (
          <View style={{ backgroundColor: field, paddingTop: safe.top + BAR, overflow: "hidden" }}>
            {/* keeps the field's colour above the content when it is pulled down */}
            <View style={{ position: "absolute", bottom: "100%", left: 0, right: 0, height: 600, backgroundColor: field }} />
            <Animated.View onLayout={(e) => setTitleEnd(e.nativeEvent.layout.height)} style={[{ paddingHorizontal: t.space.gutter, paddingTop: 4, paddingBottom: 12 }, large]}>
              <Txt as="title" tone={ink}>{title}</Txt>
            </Animated.View>
            <Ink value={ink}>{hero}</Ink>
          </View>
        ) : <View style={{ height: onBack || actions ? safe.top + BAR : safe.top }} />}
        {offline && <OfflineNote text={offline} />}
        {children}
        {footer && t.big && <View style={{ margin: t.space.gutter }}>{footer}</View>}
      </Animated.ScrollView>

      {pinned && (
        <View style={{ paddingHorizontal: t.space.gutter, paddingTop: 10, paddingBottom: Math.max(safe.bottom, 14), backgroundColor: t.colour.page, borderTopWidth: StyleSheet.hairlineWidth, borderColor: t.colour.line }}>{footer}</View>
      )}

      <View style={{ position: "absolute", top: 0, left: 0, right: 0, height: safe.top + BAR, paddingTop: safe.top, pointerEvents: "box-none" }}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: field, borderBottomWidth: t.shape.rule > 1 ? t.shape.rule : StyleSheet.hairlineWidth, borderColor: t.shape.rule > 1 ? t.colour.ink : t.colour.line, pointerEvents: "none" }, small]} />
        <View style={{ flex: 1, flexDirection: "row", alignItems: "center", paddingHorizontal: t.space.gutter - 11, pointerEvents: "box-none" }}>
          <View style={{ width: 88, alignItems: "flex-start" }}>{onBack && <Ink value={ink}><IconButton name="back" label="Back" onPress={onBack} /></Ink>}</View>
          <Animated.View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[{ flex: 1, alignItems: "center" }, small]}>
            {title && <Txt as="heading" tone={ink} numberOfLines={1} maxFontSizeMultiplier={1.3}>{title}</Txt>}
          </Animated.View>
          <View style={{ width: 88, flexDirection: "row", justifyContent: "flex-end" }}><Ink value={ink}>{actions}</Ink></View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
