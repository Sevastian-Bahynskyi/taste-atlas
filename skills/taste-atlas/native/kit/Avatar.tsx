// A person: their photo, or initials on a colour that is always the same for that name.
import { Image, View } from "react-native";
import { useLoading } from "./Loading";
import { textOn, useTheme } from "./theme";
import { Txt } from "./Txt";

export function Avatar({ name, photo, size = 44, ring }: { name: string; photo?: string; size?: number; ring?: string }) {
  const t = useTheme();
  const loading = useLoading();
  const c = t.colour;
  const fill = t.tints[[...name].reduce((sum, ch) => sum * 3 + ch.charCodeAt(0), 0) % t.tints.length];
  const initials = name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <View
      accessible accessibilityRole="image" accessibilityLabel={name}
      style={{ width: size, height: size, borderRadius: Math.min(size / 2, t.radius.avatar), overflow: "hidden", alignItems: "center", justifyContent: "center", backgroundColor: loading ? c.sunken : fill, borderWidth: ring ? 2 : 0, borderColor: ring }}
    >
      {loading ? null : photo ? (
        <Image source={{ uri: photo }} style={{ width: size, height: size }} />
      ) : (
        <Txt as="strong" maxFontSizeMultiplier={1} style={{ fontSize: size * 0.36, lineHeight: size * 0.5, color: textOn(fill, "#ffffff", t.isDark ? c.page : c.ink) }}>{initials}</Txt>
      )}
    </View>
  );
}

/** Overlapping faces, read out as one list of names. */
export function Faces({ names, size = 36, on }: { names: string[]; size?: number; on?: string }) {
  const t = useTheme();
  return (
    <View accessible accessibilityLabel={names.join(", ")} style={{ flexDirection: "row" }}>
      {names.map((n, i) => <View key={n} style={{ marginLeft: i ? -size * 0.24 : 0 }}><Avatar name={n} size={size} ring={on ?? t.colour.page} /></View>)}
    </View>
  );
}
