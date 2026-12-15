import { Stack, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import { demos } from "../demos";

// Each demo is a whole screen: it owns its background, safe areas and status bar. The lab only adds a transparent back button.
export default function Demo() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const demo = demos.find((d) => d.meta.id === id);
  if (!demo) return <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}><Text>No demo {id}</Text></View>;
  const { Component } = demo;
  return (
    <>
      <Stack.Screen options={{ headerTitle: "" }} />
      <Component />
    </>
  );
}
