// The winter this page is made of, in centimetres measured down from the snow surface.
// The drawing, the ruler, the notes and the column test all read these numbers, so they cannot disagree.
export const SLOPE = 34;          // degrees
export const SLAB = 62;           // thickness of everything that lets go
export const HOAR = 0.3;          // the weak layer: 3 mm
export const DEPTH = 200;         // surface to grass

// top: where the layer starts. The words are what the last screen says when you touch it.
export const LAYERS = [
  { id: "new", top: 0, say: "New snow. Three days old, and soft as a fist." },
  { id: "slab", top: 14, say: "Wind slab, from 5 and 6 February. It holds together in one piece." },
  { id: "thaw", top: 33, say: "The crust from the day of rain." },
  { id: "settled", top: 39, say: "Settled snow from January. Nothing here looks wrong." },
  { id: "hoar", top: 62, say: "That is it. Three millimetres of frost, 62 cm down." },
  { id: "bed", top: 62.3, say: "Just below it. This is the hard layer the slab slid on." },
  { id: "firm", top: 70, say: "Old December snow. This is the part that holds." },
  { id: "cups", top: 166, say: "Depth hoar from November, coarse as sugar." },
  { id: "ground", top: 200, say: "Grass. Often 0 degrees here, even in January." },
];
export const TILES = ["new", "slab", "crust", "settled", "firm", "cups", "ground"];
