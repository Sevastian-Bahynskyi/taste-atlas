import { Link, Stack, router, useLocalSearchParams } from "expo-router";
import { type ReactElement, useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View, useColorScheme } from "react-native";
import { demos, flows } from "../demos";
import { open } from "../open";
import { Stage } from "../stage";

const MARK: Record<string, string> = { loved: "★", good: "✓", bad: "✗" };

export default function Home(): ReactElement {
  // The website's player and the poster script: /?demo=f-night-berth&at=declined, with the safe areas of the phone around it (&top=59&bottom=34).
  const { demo, at, top, bottom } = useLocalSearchParams<{ demo?: string; at?: string; top?: string; bottom?: string }>();
  return process.env.EXPO_OS === "web" && demo ? <Stage bare id={demo} at={at} top={top} bottom={bottom} /> : <Catalogue />;
}

function Catalogue(): ReactElement {
  const dark = useColorScheme() === "dark";
  const c = dark
    ? { bg: "#000", card: "#1c1c1e", text: "#fff", sub: "#98989f", line: "#38383a", group: "#8d8d93" }
    : { bg: "#f2f2f7", card: "#fff", text: "#000", sub: "#6c6c70", line: "#c6c6c8", group: "#6d6d72" };
  const [q, setQ] = useState("");
  useEffect(() => {
    if (!open.id) return;
    router.dismissTo("/");
    router.push({ pathname: "/[id]", params: { id: open.id } });
  }, [open.at]);
  const groups = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const all = [...flows.map(({ meta }) => ({ ...meta, element: "flows" })), ...demos.map(({ meta }) => meta)];
    const hit = all.filter((meta) => {
      const text = [meta.id, meta.name, meta.feel, meta.when, meta.element].join(" ").toLowerCase();
      return words.every((w) => text.includes(w));
    });
    const by = new Map<string, typeof all>();
    for (const d of hit) by.set(d.element, [...(by.get(d.element) ?? []), d]);
    return [...by.entries()];
  }, [q]);

  return (
    <>
      <Stack.Screen options={{ headerSearchBarOptions: { placeholder: "Search demos", onChangeText: (e) => setQ(e.nativeEvent.text) } }} />
      <ScrollView contentInsetAdjustmentBehavior="automatic" style={{ backgroundColor: c.bg }} contentContainerStyle={{ paddingBottom: 48 }}>
        <Text style={{ color: c.sub, fontSize: 15, marginHorizontal: 20, marginTop: 8, marginBottom: 4 }}>
          {flows.length} flows and {demos.length} React Native demos from Taste Atlas. Tap one to try it with your thumb.
        </Text>
        <Link href="/kit" style={{ color: c.text, fontSize: 17, fontWeight: "600", marginHorizontal: 20, paddingVertical: 12 }}>Starter kit in three themes</Link>
        <Link href="/havelod" style={{ color: c.text, fontSize: 17, fontWeight: "600", marginHorizontal: 20, paddingVertical: 12 }}>Havelod, a whole app on the kit</Link>
        {groups.map(([element, items]) => (
          <View key={element} style={{ marginTop: 24 }}>
            <Text style={{ color: c.group, fontSize: 13, textTransform: "uppercase", marginHorizontal: 36, marginBottom: 6 }}>{element.replace(/-/g, " ")}</Text>
            <View style={{ backgroundColor: c.card, marginHorizontal: 16, borderRadius: 14, borderCurve: "continuous", overflow: "hidden" }}>
              {items.map((meta, i) => (
                <Link key={meta.id} href={{ pathname: "/[id]", params: { id: meta.id } }} asChild>
                  <Pressable style={({ pressed }) => ({ backgroundColor: pressed ? c.line + "66" : "transparent" })}>
                    <View style={{ paddingVertical: 12, paddingRight: 16, marginLeft: 16, borderTopWidth: i ? 0.5 : 0, borderColor: c.line, flexDirection: "row", gap: 12 }}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: c.text, fontSize: 17, fontWeight: "500" }}>{meta.name}</Text>
                        <Text style={{ color: c.sub, fontSize: 14, marginTop: 2, lineHeight: 19 }} numberOfLines={2}>{meta.feel}</Text>
                      </View>
                      <Text style={{ color: c.sub, fontSize: 15, alignSelf: "center" }}>{MARK[meta.status] ?? ""} ›</Text>
                    </View>
                  </Pressable>
                </Link>
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </>
  );
}
