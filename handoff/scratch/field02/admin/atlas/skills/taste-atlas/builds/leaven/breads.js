// The five breads as pictures (img/breads, drawn by oven/bake.mjs). Each has four: as it should be, and three stages of having waited too long.
export const breadImg = (id, attrs = "") => `<img src="img/breads/${id}-0-s.webp" width="200" height="147" alt="" ${attrs}>`;
export const breadBig = (id, stage = 0, attrs = "") => `<img src="img/breads/${id}-${stage}.webp" width="600" height="440" alt="" ${attrs}>`;
/** How far a bread has fallen, 0 to 3, when it stood this many minutes past its window. */
export const fallen = (late) => (late <= 0 ? 0 : late < 16 ? 1 : late < 34 ? 2 : 3);
