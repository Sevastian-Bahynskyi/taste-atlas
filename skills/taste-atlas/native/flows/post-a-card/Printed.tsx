// One printed thing on the screen: a plate, and the shader that prints it.
import { Canvas, Fill, FilterMode, ImageShader, MipmapMode, Shader, Skia, useTypeface } from "@shopify/react-native-skia";
import { useMemo, type ReactElement } from "react";
import { PixelRatio } from "react-native";
import { print, type Fonts, type PrintId } from "./plates";
import { plate, printed, type Press } from "./press";

export function useInks(): Fonts | null {
  const stamp = useTypeface(require("../fonts/BowlbyOne-Regular.ttf")), hand = useTypeface(require("../fonts/PatrickHand-Regular.ttf"));
  return useMemo(() => (stamp && hand ? { stamp: (n: number) => Skia.Font(stamp, n), hand: (n: number) => Skia.Font(hand, n) } : null), [stamp, hand]);
}

type Props = { w: number; h: number; k: number; draw: (p: Press) => void; of: string; bare?: boolean };
/** `of` names what is drawn: the plate is made again only when it changes. */
export function Printed({ w, h, k, draw, of, bare }: Props): ReactElement {
  const fine = Math.min(3, k * PixelRatio.get());
  const image = useMemo(() => plate(w, h, fine, draw), [of, w, h, fine]);
  return (
    <Canvas pointerEvents="none" style={{ width: w * k, height: h * k }}>
      {image ? (
        <Fill>
          <Shader source={printed} uniforms={{ k, fine, cell: 3.4, off: bare ? [0, 0] : [1.1, -0.8], bare: bare ? 1 : 0 }}>
            <ImageShader image={image} tx="clamp" ty="clamp" sampling={{ filter: FilterMode.Linear, mipmap: MipmapMode.None }} />
          </Shader>
        </Fill>
      ) : null}
    </Canvas>
  );
}
export function Front({ id, name, words, width, inks }: { id: PrintId; name: string; words: string; width: number; inks: Fonts }): ReactElement {
  return <Printed w={300} h={400} k={width / 300} of={`${id} ${words}`} draw={(p) => print(p, id, name, words, inks)} />;
}
