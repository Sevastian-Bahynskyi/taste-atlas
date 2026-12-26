// Where one demo or flow plays: waits for its code, says so if it cannot be loaded, and gives a flow its way back.
// Inside the website's player (an iframe) it also reports to the page: ready, failed, how deep into a flow you are, and on which screen.
import { Stack } from "expo-router";
import { Component, Suspense, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { SafeAreaInsetsContext, useSafeAreaInsets } from "react-native-safe-area-context";
import { FlowHost } from "../../skills/taste-atlas/native/flows/stack";
import { demos, flows } from "./demos";

const web = process.env.EXPO_OS === "web";
const tell = (type: string, more = {}): void => {
  if (web && window.parent !== window) window.parent.postMessage({ type: `lab:${type}`, ...more }, window.location.origin);
};

const showing = (screen: string): void => tell("screen", { screen });

type Props = { id: string; at?: string; top?: string; bottom?: string; bare?: boolean };
export function Stage({ id, at, top, bottom, bare }: Props) {
  const flow = flows.find((f) => f.meta.id === id);
  const found = flow ?? demos.find((d) => d.meta.id === id);
  const real = useSafeAreaInsets();
  const [depth, setDepth] = useState(0);
  const back = useRef<(() => boolean) | null>(null);
  useEffect(() => { if (!found) tell("failed"); }, [found]);
  useEffect(() => { tell("depth", { depth }); }, [depth]);
  useEffect(() => {
    if (!web) return;
    const hear = (e: MessageEvent): void => { if (e.origin === window.location.origin && e.data?.type === "lab:back") back.current?.(); };
    window.addEventListener("message", hear);
    return () => window.removeEventListener("message", hear);
  }, []);
  if (!found) return <Centre><Text>No demo {id}</Text></Centre>;
  const { Component: Demo } = found;
  const insets = top || bottom ? { ...real, top: Number(top) || 0, bottom: Number(bottom) || 0 } : real;
  return (
    <SafeAreaInsetsContext.Provider value={insets}>
      {/* Deep in a flow the flow's own back and swipe take over from the lab's. */}
      <Stack.Screen options={bare ? { headerShown: false } : { headerTitle: "", headerShown: depth === 0, gestureEnabled: depth === 0 }} />
      <FlowHost.Provider value={{ at, back, onDepth: setDepth, onScreen: showing }}>
        <Guard key={id}><Suspense fallback={<Centre><ActivityIndicator /></Centre>}><Demo /><Ready /></Suspense></Guard>
      </FlowHost.Provider>
    </SafeAreaInsetsContext.Provider>
  );
}

function Ready() {
  useEffect(() => { requestAnimationFrame(() => requestAnimationFrame(() => tell("ready"))); }, []);
  return null;
}

class Guard extends Component<{ children: ReactNode }, { error?: Error }> {
  state: { error?: Error } = {};
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidCatch(error: Error, info: ErrorInfo) { console.warn(error, info.componentStack); tell("failed"); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <Centre>
        <Text style={{ fontSize: 17 }}>This demo could not be loaded.</Text>
        {web ? <Pressable accessibilityRole="button" onPress={() => window.location.reload()} style={{ padding: 14 }}><Text style={{ fontSize: 17, fontWeight: "600" }}>Try again</Text></Pressable> : null}
      </Centre>
    );
  }
}

function Centre({ children }: { children: ReactNode }) {
  return <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#f2f2f7" }}>{children}</View>;
}
