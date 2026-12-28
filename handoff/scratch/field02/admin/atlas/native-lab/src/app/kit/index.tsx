import { router, useGlobalSearchParams } from "expo-router";
import { Home } from "../../../../skills/taste-atlas/native/kit/example/Home";

export default function KitHome() {
  const look = useGlobalSearchParams();
  const go = (pathname: "/kit/log" | "/kit/book" | "/kit/parts") => () => router.push({ pathname, params: look });
  return <Home onLog={go("/kit/log")} onBook={go("/kit/book")} onSettings={go("/kit/parts")} />;
}
