// The oilcloth itself: the scalloped edge that ends every green field, and the checked cloth on the table by the gate.
import { useState } from "react";
import { View } from "react-native";
import Svg, { Path, Rect } from "react-native-svg";
import { mix } from "../../../kit";
import { useInks } from "./Print";
import { scallops } from "./shapes";

export function Edge({ colour, height = 16, size = 26, down }: { colour: string; height?: number; size?: number; /** Hang the waves downwards. */ down?: boolean }) {
  const [width, setWidth] = useState(0);
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height, marginBottom: down ? 0 : -1, marginTop: down ? -1 : 0, transform: down ? [{ scaleY: -1 }] : [], pointerEvents: "none" }}>
      {width > 0 && <Svg width={width} height={height}><Path d={scallops(width, size, height)} fill={colour} /></Svg>}
    </View>
  );
}

export function Checks({ width, height, size = 22 }: { width: number; height: number; size?: number }) {
  const c = useInks();
  const across = Math.ceil(width / size / 2), down = Math.ceil(height / size / 2);
  let v = "", h = "", both = "";
  for (let i = 0; i < across; i++) v += `M${i * size * 2} 0h${size}v${height}h${-size}Z`;
  for (let j = 0; j < down; j++) h += `M0 ${j * size * 2}h${width}v${size}h${-width}Z`;
  for (let j = 0; j < down; j++) for (let i = 0; i < across; i++) both += `M${i * size * 2} ${j * size * 2}h${size}v${size}h${-size}Z`;
  const half = mix(c.white, c.sun, 0.42);
  return <><Rect width={width} height={height} fill={c.white} /><Path d={v + h} fill={half} /><Path d={both} fill={c.sun} /></>;
}
