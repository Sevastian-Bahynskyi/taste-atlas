import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { fonts } from "../fonts";

fonts();

export default function Layout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack screenOptions={{ headerBackButtonDisplayMode: "minimal" }}>
        <Stack.Screen name="index" options={{ title: "Atlas Lab", headerLargeTitle: true, headerTransparent: process.env.EXPO_OS === "ios" }} />
        <Stack.Screen name="[id]" options={{ headerTransparent: true, headerTitle: "" }} />
      </Stack>
    </GestureHandlerRootView>
  );
}
