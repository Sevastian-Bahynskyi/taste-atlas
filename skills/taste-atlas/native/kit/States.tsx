// What a screen says when it has nothing to show. Same voice as the rest of the app, set in its big type, aligned to the
// content it replaces, with the one thing to do next. If you still have cached data, show that with <OfflineNote> instead.
import type { ReactNode } from "react";
import { View } from "react-native";
import { Button } from "./Button";
import { useTheme } from "./theme";
import { Txt } from "./Txt";

type Props = {
  /** Say what is going on: "No trips yet", "The log didn’t load", "You’re offline". */
  title: string;
  /** Why, or what happens next, in one or two sentences. */
  text: string;
  action?: { label: string; onPress: () => unknown | Promise<unknown>; busy?: string };
  /** A drawing of the missing thing, not a generic icon. */
  art?: ReactNode;
};

export function Notice({ title, text, action, art }: Props) {
  const t = useTheme();
  return (
    <View style={{ marginTop: t.space.section, marginHorizontal: t.space.gutter, gap: 12 }}>
      {art}
      <Txt as="title">{title}</Txt>
      <Txt tone="soft" style={{ maxWidth: 420 }}>{text}</Txt>
      {action && <Button look="quiet" label={action.label} busy={action.busy} onPress={action.onPress} style={{ alignSelf: "flex-start", marginTop: 6 }} />}
    </View>
  );
}

/** Cached data, no network: one quiet line above the content, which stays readable and usable. */
export function OfflineNote({ text }: { text: string }) {
  const t = useTheme();
  return (
    <View accessibilityLiveRegion="polite" style={{ paddingHorizontal: t.space.gutter, paddingVertical: 10, backgroundColor: t.colour.sunken }}>
      <Txt as="note" style={{ fontWeight: "700" }}>{text}</Txt>
    </View>
  );
}
