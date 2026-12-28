// The one loaf and its leaven as frames (img/loaf, img/leaven, drawn by oven/bake.mjs). Frame 0 is baked, the last one is flour and water.
// Phones get smaller frames and every second one; two neighbours are laid over each other, so the change stays smooth.
const small = matchMedia("(width < 52rem)").matches, step = small ? 2 : 1, two = (n) => String(n).padStart(2, "0");
export const SHAPE = 8 / 11;                                  // height to width of every frame

function film(folder, count) {
  const list = Array.from({ length: Math.ceil((count - 1) / step) + 1 }, (_, i) => Math.min(count - 1, i * step)), frames = []; const asked = new Set(); let ready = () => {};
  const fetchOne = (i) => new Promise((done) => { const img = new Image(); img.onload = img.onerror = () => { if (img.naturalWidth) { frames[i] = img; ready(i); } done(); }; img.src = `img/${folder}/${two(list[i])}${small ? "-s" : ""}.webp`; });
  const nearest = (i) => { for (let d = 0; d < list.length; d++) { if (frames[i - d]) return frames[i - d]; if (frames[i + d]) return frames[i + d]; } return null; };
  return {
    last: count - 1,
    /** The ends first, then ever finer steps between them: a fast scroller always has something to see. until: the last frame needed for now. */
    async load(onFrame, until = count) {
      if (onFrame) { const before = ready; ready = (i) => { before(i); onFrame(i); }; }
      const order = [], want = (i) => { if (!asked.has(i) && list[i] <= until) { asked.add(i); order.push(i); } };
      want(0); want(list.length - 1); for (let s = 16; s >= 1; s /= 2) for (let i = 0; i < list.length; i += s) want(i);
      const next = async () => { while (order.length) await fetchOne(order.shift()); }; await Promise.all([next(), next(), next(), next()]);
    },
    draw(ctx, frame, x, y, w, alpha = 1) {
      const at = Math.min(list.length - 1, Math.max(0, frame / step)), a = Math.floor(at), t = at - a, one = nearest(a), other = frames[a + 1]; if (!one || alpha <= 0) return false;
      ctx.globalAlpha = alpha; ctx.drawImage(one, x, y, w, w * SHAPE);
      if (t > 0.02 && other && other !== one) { ctx.globalAlpha = alpha * t; ctx.drawImage(other, x, y, w, w * SHAPE); }
      ctx.globalAlpha = 1; return true;
    },
  };
}
export const loaf = film("loaf", 54), leaven = film("leaven", 16);
