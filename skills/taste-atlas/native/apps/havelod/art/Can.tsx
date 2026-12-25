// The red watering can from above. The handle is under your thumb and the rose a hand's width ahead, so you see where it rains.
import Svg, { Circle, G, Path } from "react-native-svg";
import { circle, pod } from "./shapes";
import { useInks } from "./Print";
import { REACH } from "./water";

export function Can({ shadow }: { shadow?: boolean }) {
  const c = useInks();
  const outline = `${circle(0, 0, 30)}M-7 -26L-4 ${-REACH + 14}h8L7 -26Z${pod(0, -REACH + 10, 0, 30, 14)}M-9 26V44a9 9 0 0 0 18 0V26Z`;
  if (shadow) return <Svg width={120} height={170} viewBox="-60 -115 120 170"><Path d={outline} fill={c.dark} opacity={0.22} /></Svg>;
  return (
    <Svg width={120} height={170} viewBox="-60 -115 120 170">
      <Path d={`M-7 -26L-4 ${-REACH + 14}h8L7 -26Z`} fill={c.red} />
      <Path d={`M-1.6 -26V${-REACH + 14}h3.2V-26Z`} fill={c.pink} />
      <Path d={pod(0, -REACH + 10, 0, 30, 14)} fill={c.sun} />
      <Path d={[-10, -5, 0, 5, 10].map((x) => circle(x, -REACH + 8, 1.4)).join("")} fill={c.dark} />
      <Circle r={30} fill={c.red} />
      <Path d="M-23 -8A24.5 24.5 0 0 1 -4 -24" stroke={c.pink} strokeWidth={4} strokeLinecap="round" fill="none" />
      <Circle r={19} fill={c.dark} />
      <Path d="M-17 5a17.5 17.5 0 0 0 34 0q-8.5 -7 -17 0t-17 0Z" fill={c.blue} />
      <G><Path d="M-9 27V46a9 9 0 0 0 18 0V27M-27 0H27" stroke={c.sun} strokeWidth={8} strokeLinecap="round" fill="none" /></G>
    </Svg>
  );
}
