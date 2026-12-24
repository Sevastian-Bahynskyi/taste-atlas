import { router, useGlobalSearchParams } from "expo-router";
import { type Look, Parts } from "../../../../skills/taste-atlas/native/kit/example/Parts";

export default function KitParts() {
  const { theme = "Regatta", appearance = "Light", text = "Normal" } = useGlobalSearchParams<Partial<Look>>();
  return <Parts look={{ theme, appearance, text }} onLook={(look) => router.setParams(look)} onBack={() => router.back()} photo="https://picsum.photos/id/211/900/506" />;
}
