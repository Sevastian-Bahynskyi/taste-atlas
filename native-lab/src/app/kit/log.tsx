import { router, useGlobalSearchParams } from "expo-router";
import { Log } from "../../../../skills/taste-atlas/native/kit/example/Log";

export default function KitLog() {
  const { show, ...look } = useGlobalSearchParams<{ show?: "loading" | "error" | "offline" | "empty" }>();
  return <Log show={show} onBack={() => router.back()} onBook={() => router.push({ pathname: "/kit/book", params: look })} />;
}
