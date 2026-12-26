// Every picture in the app. They are rendered from models made for this garden (builds/havelod/making) and share one light.
import type { ImageSourcePropType } from "react-native";
import type { Produce } from "./plants";

/** The garden from above in its states. All have the same size and place, so one bed can be cut out of any of them. */
export const map = {
  dry: require("./pictures/map-dry.webp"), up: require("./pictures/map-up.webp"),
  dryPicked: require("./pictures/map-dry-picked.webp"), upPicked: require("./pictures/map-up-picked.webp"),
  dryYoung: require("./pictures/map-dry-young.webp"), upYoung: require("./pictures/map-up-young.webp"),
  empty: require("./pictures/map-empty.webp"),
  /** Only the thirsty plants, without soil: they lie over the wet patches. */
  plants: require("./pictures/map-plants.webp"), plantsPicked: require("./pictures/map-plants-picked.webp"),
} satisfies Record<string, ImageSourcePropType>;
/** Which piece of ground the pictures show, in map units. */
export const SHOWN = { x: 0, y: -150, w: 390, h: 790 };

/** A piece of lawn that repeats, and its size in map units. */
export const grass: ImageSourcePropType = require("./pictures/grass.webp"), LAWN = 192;

export const soaked: ImageSourcePropType[] = [require("./pictures/soaked-0.webp"), require("./pictures/soaked-1.webp"), require("./pictures/soaked-2.webp"), require("./pictures/soaked-3.webp")];

/** The can in nine steps from standing to pouring, three by three, and the shadow of each. `thumb` is the spot you hold it by: just under the can, so the hand hides nothing. */
export const can = { steps: require("./pictures/can.webp") as ImageSourcePropType, shadows: require("./pictures/can-shadow.webp") as ImageSourcePropType, across: 3, count: 9, w: 100, h: 92, thumb: { x: 0.6, y: 0.85 } };

const apple = [require("./pictures/apple-0.webp"), require("./pictures/apple-1.webp"), require("./pictures/apple-2.webp"), require("./pictures/apple-3.webp")];
export const things: Record<Produce, ImageSourcePropType[]> = {
  apple,
  jar: [require("./pictures/jar-0.webp"), require("./pictures/jar-1.webp")],
  lettuce: [require("./pictures/lettuce-0.webp"), require("./pictures/lettuce-1.webp")],
  tomato: [require("./pictures/tomato-0.webp"), require("./pictures/tomato-1.webp")],
  courgette: [require("./pictures/courgette-0.webp")],
  beetroot: [require("./pictures/beetroot-0.webp")],
  bean: [require("./pictures/bean-0.webp")],
  carrot: [require("./pictures/carrot-0.webp")],
  cabbage: [require("./pictures/cabbage-0.webp")],
  dahlia: [require("./pictures/dahlia-0.webp"), require("./pictures/dahlia-1.webp"), require("./pictures/dahlia-2.webp"), require("./pictures/dahlia-3.webp")],
  box: [require("./pictures/box-0.webp")],
};
/** A household's own plant, seen straight on. */
export const faces: Record<string, ImageSourcePropType> = {
  aase: require("./pictures/aase.webp"), oksana: require("./pictures/oksana.webp"), thilde: require("./pictures/thilde.webp"),
  emre: require("./pictures/tomatoes.webp"), ruth: things.cabbage[0]!, bent: things.beetroot[0]!,
};
