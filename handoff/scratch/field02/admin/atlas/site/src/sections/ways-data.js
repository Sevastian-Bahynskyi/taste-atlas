// The six galleries of "Show work": the room each stands in and the words for it. The shapes are in the recipe forms.js.
// view: how much height you see at the front card, on a wide screen and (as a width) on an upright one; tilt, yaw: how the
// room is turned; step: cards per second while nobody touches it; drag: how far one card is, in card heights.
export const WAYS = [
  { form: "ring", name: "Ring", line: "A drum you spin. The far side shows over the near one.", ground: "#f2b8c6", ink: "dark", view: [2.05, 1.12], tilt: 0.3, yaw: 0, up: -0.27, fog: 0.055, step: [0.5, 0], drag: 0.86,
    ask: "a ring: one row of cards on a cylinder that people spin by dragging, seen from slightly above so the far side shows over the near one", way: "3D carousel on a cylinder" },
  { form: "globe", name: "Globe", line: "Everything at once. Turn it like a globe in a classroom.", ground: "#101114", ink: "light", view: [5.9, 4.3], tilt: 0.22, yaw: 0, up: 0, fog: 0.07, step: [0.55, 0], drag: 1.02, turn: true,
    ask: "a globe: every card sits on a ball that people turn in any direction", way: "Globe / sphere of items" },
  { form: "wall", name: "Wall", line: "It never ends. Drag it any way.", ground: "#0b0b0c", ink: "light", view: [2.7, 1.7], tilt: 0, yaw: 0, up: 0, fog: 0, step: [0.22, 0.07], drag: 0.9,
    ask: "a wall without an end: a grid of cards bent round the viewer that people drag in any direction", way: "Infinite drag wall" },
  { form: "spiral", name: "Spiral", line: "One line of work that climbs. Good when the order matters.", ground: "#d9e36b", ink: "dark", view: [3.5, 2.75], tilt: 0.12, yaw: 0, up: 0, fog: 0.075, step: [0.75, 0], drag: 0.9,
    ask: "a spiral: one line of cards that climbs round a column as people drag or scroll", way: "Helix of work" },
  { form: "crate", name: "Crate", line: "Flip through it like records. Each one gets a full look.", ground: "#2f49e0", ink: "light", view: [2.3, 1.45], tilt: 0.36, yaw: 0.5, up: -0.12, fog: 0.05, step: [0.9, 0], drag: 0.7, clicks: true,
    ask: "a record crate: cards stand one behind the other and tip over towards the viewer as people flip through", way: "Record crate" },
  { form: "flight", name: "Flight", line: "You go through the middle and the work comes past.", ground: "#0c0a1a", ink: "light", view: [3, 1.9], tilt: 0, yaw: 0, up: 0, fog: 0.085, step: [2.2, 0], drag: 0.5,
    ask: "a flight: cards hang round the viewer's path and come past out of the dark as people move forward", way: "Flight" },
];
/** The 24 pieces, in the order of public/work/01.webp to 24.webp. */
export const WORK = ["Balconies", "Blue on orange", "Poppies", "Lantern", "Rain", "Whale", "Tulips", "Flower", "Stairwell", "Heron", "Red shoe", "Low water",
  "A laugh", "Pears", "Night train", "Dunes", "Pink court", "Studio light", "Letterbox", "Coffee pot", "Headphones", "Salt hall", "Tree", "Clear water"];
