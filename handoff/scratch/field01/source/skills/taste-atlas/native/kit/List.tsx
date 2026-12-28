// Section, Row and SwitchRow. The theme decides whether rows sit on the page between lines or each on its own tile.
// For a menu or preview on a row use expo-router's Link.Menu and Link.Preview; for swipe actions see demos/lists-sections.
import { Children, createContext, type ReactNode, useContext } from "react";
import { Platform, StyleSheet, Switch, View, type ViewProps, type ViewStyle } from "react-native";
import { feel } from "./haptics";
import { Icon } from "./Icon";
import { useLoading } from "./Loading";
import { Press } from "./Press";
import { useTheme } from "./theme";
import { Txt } from "./Txt";

const Place = createContext({ first: true, last: true });

type SectionProps = { title?: string; note?: string; action?: { label: string; onPress: () => void }; children: ReactNode };

export function Section({ title, note, action, children }: SectionProps) {
  const t = useTheme();
  const tiles = t.shape.list === "tiles";
  const rows = Children.toArray(children);
  return (
    <View style={{ marginTop: t.space.section, marginHorizontal: t.space.gutter }}>
      {title && (
        <View style={{ flexDirection: t.big ? "column" : "row", justifyContent: "space-between", alignItems: t.big ? "flex-start" : "center", marginBottom: t.space.gap, paddingHorizontal: tiles ? 6 : 0 }}>
          <Txt as="heading" style={{ flexShrink: 1 }}>{title}</Txt>
          {action && (
            <Press kind="icon" onPress={action.onPress} outer={{ marginVertical: -11 }} style={{ minHeight: 44, minWidth: 44, justifyContent: "center" }}>
              <Txt as="note" tone="actionText" style={{ fontWeight: "700" }}>{action.label}</Txt>
            </Press>
          )}
        </View>
      )}
      <View style={tiles ? { gap: 3 } : { borderTopWidth: t.shape.rule, borderColor: t.colour.ink }}>
        {rows.map((row, i) => (
          <Place.Provider key={i} value={{ first: i === 0, last: i === rows.length - 1 }}>{row}</Place.Provider>
        ))}
      </View>
      {note && <Txt as="note" tone="soft" style={{ marginTop: t.space.gap, paddingHorizontal: tiles ? 6 : 0 }}>{note}</Txt>}
    </View>
  );
}

type RowProps = {
  title: string;
  detail?: string;
  /** Right-hand fact: an amount, a time. Moves under the title at large text sizes. */
  value?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  /** Pushes a screen, so it gets a chevron. */
  onPress?: () => void;
  /** What a swipe or long press would do, so VoiceOver and TalkBack can do it too. */
  actions?: { label: string; run: () => void }[];
  a11y?: ViewProps;
};

export function Row({ title, detail, value, leading, trailing, onPress, actions, a11y }: RowProps) {
  const t = useTheme();
  const loading = useLoading();
  const { first, last } = useContext(Place);
  const tiles = t.shape.list === "tiles";
  const outer = t.radius.card, inner = 6;
  const box: ViewStyle = tiles
    ? { paddingHorizontal: 16, backgroundColor: t.colour.surface, borderTopLeftRadius: first ? outer : inner, borderTopRightRadius: first ? outer : inner, borderBottomLeftRadius: last ? outer : inner, borderBottomRightRadius: last ? outer : inner, borderCurve: "continuous", overflow: "hidden" }
    : { borderBottomWidth: last && t.shape.rule > 1 ? 0 : StyleSheet.hairlineWidth, borderColor: t.colour.line };
  const body = (
    <View style={{ minHeight: 44, paddingVertical: t.space.row, flexDirection: "row", alignItems: "center", gap: 14 }}>
      {leading}
      <View style={{ flex: 1, flexDirection: t.big ? "column" : "row", alignItems: t.big ? "flex-start" : "center", gap: t.big ? 2 : 14 }}>
        <View style={t.big ? null : { flex: 1 }}>
          <Txt as="strong">{title}</Txt>
          {detail && <Txt as="note" tone="soft" style={{ marginTop: 1 }}>{detail}</Txt>}
        </View>
        {value && <Txt as="strong" style={{ fontVariant: ["tabular-nums"] }}>{value}</Txt>}
      </View>
      {trailing}
      {onPress && !loading && !trailing && <Icon name="next" size={18} tone="soft" />}
    </View>
  );
  const label = [title, detail, value].filter(Boolean).join(", ");
  const extra: ViewProps = {
    accessibilityLabel: label,
    accessibilityActions: actions?.map((a) => ({ name: a.label, label: a.label })),
    onAccessibilityAction: (e) => actions?.find((a) => a.label === e.nativeEvent.actionName)?.run(),
    ...a11y,
  };
  if (!onPress) return <View style={box} {...(!trailing && { accessible: true, ...extra })}>{body}</View>;
  return <Press kind="row" onPress={onPress} style={box} {...extra}>{body}</Press>;
}

/** The whole row toggles. The system draws the switch, so on iOS 26 and later it is already glass. */
export function SwitchRow({ value, onChange, ...row }: Pick<RowProps, "title" | "detail" | "leading"> & { value: boolean; onChange: (on: boolean) => void }) {
  const t = useTheme();
  const flip = () => { feel.step(); onChange(!value); };
  return (
    <Row
      {...row}
      onPress={flip}
      a11y={{ accessibilityRole: "switch", accessibilityState: { checked: value } }}
      trailing={
        <View pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          {Platform.OS === "web" ? <WebSwitch on={value} /> : <Switch value={value} trackColor={{ true: t.colour.action }} />}
        </View>
      }
    />
  );
}

function WebSwitch({ on }: { on: boolean }) {
  const t = useTheme();
  return (
    <View style={{ width: 54, height: 32, borderRadius: 16, padding: 3, backgroundColor: on ? t.colour.action : t.colour.sunken, alignItems: on ? "flex-end" : "flex-start" }}>
      <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: on ? t.colour.onAction : "#ffffff" }} />
    </View>
  );
}
