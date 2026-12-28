/* release-velocity: the speed of a drag at the moment the finger lets go, shared by every gallery that flings.
   What it is: a small sample buffer. Only samples from the last ~80 ms before the release count, and a finger that
   stopped before lifting gives zero, so a drag held still and then released never flings. If the last move is a bit
   older than a frame or two, the speed fades out linearly over the window instead of jumping to zero.
   Inputs: const vt = TG.releaseVelocity({ window: 80 })
     vt.reset()             at pointerdown
     vt.add(value, t)       at every move: value is the tracked position (px, deg, cards ...), t = e.timeStamp
     vt.release(t)          at pointerup: returns units per second (0 when the finger was still)
   Returns { reset, add, release }. Built before the other gallery modules; they read it from TG. */
(() => {
  const TG = (window.TG = window.TG || {});
  TG.releaseVelocity = function ({ window: win = 80 } = {}) {
    let s = [];
    const now = () => performance.now();
    return {
      reset() { s = []; },
      add(v, t = now()) { s.push([t, v]); while (s.length > 2 && t - s[0][0] > win * 2.5) s.shift(); },
      release(t = now()) {
        const w = s.filter((x) => t - x[0] <= win);
        if (w.length < 2) return 0;
        const a = w[0], b = w[w.length - 1], dt = (b[0] - a[0]) / 1000;
        if (dt <= 0.004) return 0;
        // least squares over the window: one noisy last event can't spike it
        let n = 0, mt = 0, mv = 0; for (const [ti, vi] of w) { n++; mt += ti; mv += vi; } mt /= n; mv /= n;
        let num = 0, den = 0; for (const [ti, vi] of w) { num += (ti - mt) * (vi - mv); den += (ti - mt) ** 2; }
        const v = den > 0 ? (num / den) * 1000 : (b[1] - a[1]) / dt;
        const gap = t - b[0]; // the finger stopped before it lifted: fade the speed out
        const k = Math.max(0, Math.min(1, 1 - (gap - 34) / (win - 34)));
        return v * k;
      },
    };
  };
})();
