// A labelled text field. The label stays above the text, the line below it is helper or error, never both, and the error says
// how to fix it. Set keyboardType, autoComplete, textContentType and returnKeyType for every field: they pass straight through.
import { type ComponentRef, type Ref, useEffect, useState } from "react";
import { AccessibilityInfo, TextInput, type TextInputProps, View } from "react-native";
import { feel } from "./haptics";
import { textStyle, useTheme } from "./theme";
import { Txt } from "./Txt";

type Props = Omit<TextInputProps, "ref"> & { label: string; helper?: string; error?: string; unit?: string; ref?: Ref<ComponentRef<typeof TextInput>> };

export function Field({ label, helper, error, unit, ref, onFocus, onBlur, ...input }: Props) {
  const t = useTheme();
  const [focused, setFocused] = useState(false);
  const boxed = t.shape.field === "box";
  useEffect(() => {
    if (!error) return;
    feel.wrong();
    AccessibilityInfo.announceForAccessibility(`${label}: ${error}`);
  }, [error, label]);
  const edge = error ? t.colour.badText : focused ? t.colour.ink : boxed ? "transparent" : t.colour.line;

  return (
    <View style={{ gap: 6 }}>
      <Txt as="note" style={{ fontWeight: "700" }} accessibilityElementsHidden importantForAccessibility="no">{label}</Txt>
      <View
        style={[
          { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 52, borderColor: edge },
          boxed
            ? { backgroundColor: t.colour.sunken, borderRadius: t.radius.field, borderCurve: "continuous", borderWidth: 2, paddingHorizontal: 14 }
            : { borderBottomWidth: focused || error ? 2 : 1, marginBottom: focused || error ? 0 : 1 },
        ]}
      >
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          accessibilityHint={error ?? helper}
          placeholderTextColor={t.colour.soft}
          selectionColor={t.colour.action}
          cursorColor={t.colour.action}
          {...input}
          onFocus={(e) => { setFocused(true); onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); onBlur?.(e); }}
          // No lineHeight here: iOS clips descenders in single-line inputs when it is set.
          style={[textStyle(t, "body"), { lineHeight: undefined, flex: 1, minWidth: 0, minHeight: 48, color: t.colour.ink, paddingVertical: 10, outlineStyle: "none" as never }]}
        />
        {unit && <Txt tone="soft">{unit}</Txt>}
      </View>
      {(error ?? helper) && <Txt as="note" tone={error ? "badText" : "soft"}>{error ?? helper}</Txt>}
    </View>
  );
}
