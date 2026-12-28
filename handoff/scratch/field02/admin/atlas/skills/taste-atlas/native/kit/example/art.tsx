// Sølvi, a 1971 wooden motorboat, drawn three ways: cut-out, toy and engraving. Artwork is part of a theme's character, so it
// switches with it; the boat's lines are the same path every time.
import { useEffect } from "react";
import { View } from "react-native";
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import Svg, { Circle, Defs, G, Line, Path, Pattern, Rect } from "react-native-svg";
import { mix, useTheme } from "../theme";

const HULL = "M22 96C70 128 252 132 340 74C334 112 318 150 292 168C220 184 118 184 66 170C42 152 28 124 22 96Z";
const SHEER = "M22 96C70 128 252 132 340 74";
const HOUSE = "M112 116L120 58Q121 50 129 50L204 47Q212 47 214 55L226 117Q168 124 112 116Z";
const ROOF = "M108 52Q110 42 121 42L212 38Q224 38 226 48Z";
const PLANKS = ["M25 112C78 144 246 148 335 96", "M31 130C86 160 238 163 326 121", "M42 149C96 174 230 177 312 145"];

export function Boat({ width }: { width: number }) {
  const t = useTheme();
  const c = t.colour;
  const height = (width * 200) / 360;
  const box = { width, height, viewBox: "0 0 360 200" } as const;

  if (t.name === "Buoy") {
    const red = "#ff5a43", deep = mix(red, "#10224d", 0.3), cream = "#fff6df", glass = "#8fd3ee", mast = t.isDark ? cream : "#10224d";
    return (
      <Bob>
        <Svg {...box}>
          <Path d="M246 118V14" stroke={mast} strokeWidth={8} strokeLinecap="round" />
          <Path d="M250 16C272 10 284 28 312 20C304 34 306 40 312 50C284 58 272 40 250 46Z" fill={c.brand} />
          <Path d={HOUSE} fill={cream} />
          <Path d="M196 48L204 47Q212 47 214 55L226 117Q214 119 204 119Z" fill={mix(cream, "#10224d", 0.14)} />
          <Path d={ROOF} fill={c.action} stroke={c.action} strokeWidth={6} strokeLinejoin="round" />
          <Rect x={130} y={64} width={30} height={28} rx={9} fill={glass} /><Rect x={168} y={63} width={28} height={28} rx={9} fill={glass} />
          <Path d="M136 84L150 68" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
          <Path d={HULL} fill={red} />
          <Path d={PLANKS[2] + "C318 150 306 162 292 168C220 184 118 184 66 170C56 164 48 156 42 149Z"} fill={deep} />
          <Path d={SHEER} stroke={cream} strokeWidth={11} fill="none" strokeLinecap="round" />
          <Circle cx={86} cy={140} r={15} fill={c.brand} /><Circle cx={86} cy={140} r={6} fill={red} />
        </Svg>
      </Bob>
    );
  }

  if (t.name === "Logbook") {
    const ink = c.ink, red = c.action;
    return (
      <Svg {...box}>
        <Defs>
          <Pattern id="hatch" width={4} height={4} patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><Line x1={0} y1={0} x2={0} y2={4} stroke={ink} strokeWidth={0.9} /></Pattern>
        </Defs>
        <G fill="none" stroke={ink} strokeWidth={1.3} strokeLinejoin="round" strokeLinecap="round">
          <Path d="M246 114V12M246 12L340 74M246 12L112 60" strokeWidth={0.9} />
          <Path d={HOUSE} fill={c.page} /><Path d="M196 47L204 47Q212 47 214 55L226 117Q214 119 206 119Z" fill="url(#hatch)" />
          <Path d={ROOF} fill={c.page} />
          <Path d="M130 66H160V92H128ZM168 65H194L196 91H168Z" fill="url(#hatch)" />
          <Path d={HULL} fill={c.page} />
          {PLANKS.map((d) => <Path key={d} d={d} strokeWidth={0.9} />)}
          <Path d={PLANKS[2] + "C318 150 306 162 292 168C220 184 118 184 66 170C56 164 48 156 42 149Z"} fill="url(#hatch)" />
          <Path d={SHEER} strokeWidth={2.6} />
          <Path d="M0 158H34M322 158H360" strokeWidth={0.9} />
        </G>
        <Path d="M246 14C262 9 272 20 288 14V32C272 38 262 27 246 32Z" fill={red} />
        {/* the red pencil: overall length, measured */}
        <Path d="M22 190H340M22 185V195M340 185V195" stroke={red} strokeWidth={1.2} />
      </Svg>
    );
  }

  // Three planes: black type at the back, the boat cut out of white paper over it, black water in front.
  const paper = t.isDark ? c.ink : c.surface, black = t.isDark ? c.page : c.ink;
  return (
    <Svg {...box}>
      <Path d="M243 118V4H249V118Z" fill={paper} /><Path d="M249 4L318 20L249 38Z" fill={paper} />
      <Path d={HOUSE} fill={paper} /><Path d={ROOF} fill={paper} /><Path d={HULL} fill={paper} />
      <Path d="M130 64H160V92H128ZM168 63H194L197 91H168Z" fill={black} />
      <Path d={SHEER} stroke={black} strokeWidth={4} fill="none" transform="translate(0 9)" />
    </Svg>
  );
}

/** Four seconds up and down, like a boat at its mooring. Still when Reduce Motion is on. */
function Bob({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const wave = useSharedValue(0);
  useEffect(() => {
    if (!reduced) wave.value = withRepeat(withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.sin) }), -1, true);
    return () => cancelAnimation(wave);
  }, [reduced, wave]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: -5 * wave.value }, { rotate: `${-1.2 + 2.4 * wave.value}deg` }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

/** What the boat sits in. */
export function Water({ width, height }: { width: number; height: number }) {
  const t = useTheme();
  if (t.name === "Buoy") {
    const n = Math.ceil(width / 60);
    const wave = (y: number) => `M0 ${y}` + Array.from({ length: n + 1 }, () => "q15 -14 30 0t30 0").join("") + `V${height}H0Z`;
    return (
      <Svg width={width} height={height} style={{ position: "absolute", bottom: 0 }}>
        <Path d={wave(14)} fill={mix(t.colour.action, t.colour.page, 0.35)} />
        <Path d={wave(34)} fill={t.colour.action} transform="translate(-24 0)" />
      </Svg>
    );
  }
  if (t.name === "Logbook") return null;
  return <View style={{ position: "absolute", bottom: -1, width, height, backgroundColor: t.isDark ? t.colour.page : t.colour.ink }} />;
}
