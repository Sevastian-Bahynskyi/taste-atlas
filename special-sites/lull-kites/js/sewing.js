// A tear in the cloth with the sky behind it. The needle closes it.
export function sewing(canvas, input, words, still) {
  const g = canvas.getContext("2d"); let W = 0, H = 0, D = 1, at = 0, goal = 0, open = 1, live = false, sky = null, raf = 0, told = 0, sway = 0;
  const img = new Image(); img.src = "img/sky/mol-s.webp"; img.onload = () => { sky = img; kick(); };
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const N = 90, jag = Array.from({ length: N + 1 }, () => [rnd() - .5, rnd() - .5, rnd()]);
  const X = u => W * (.08 + .84 * u), mid = u => H * (.47 + .10 * Math.sin(u * 4.4 + .4) - .07 * u) + (jag[Math.round(u * N)][0]) * H * .035;
  const gap = u => { const e = Math.sin(Math.PI * Math.min(1, Math.max(0, u))) ** .6, d = (u - at) / .13, k = d <= 0 ? 0 : d >= 1 ? 1 : d * d * (3 - 2 * d); return e * k * H * .20 * (1 + .12 * Math.sin(u * 13 + sway * 1.4)); };
  function edge(s) { const p = []; for (let i = 0; i <= N; i++) { const u = i / N, h = gap(u); p.push([X(u), mid(u) + s * h * (s > 0 ? 1.15 : .85) + s * Math.min(1, h / 12) * jag[i][1] * H * .022]); } return p; }
  const trace = (p, first = true) => p.forEach((q, i) => i || !first ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]));
  function draw() {
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); const a = edge(-1), b = edge(1), back = b.slice().reverse();
    // hem of light and dark around the hole
    g.save(); g.beginPath(); trace(a); trace(back, false); g.closePath(); g.lineJoin = "round"; g.strokeStyle = "rgba(110,8,0,.35)"; g.lineWidth = H * .045; g.filter = "blur(8px)"; g.stroke(); g.filter = "none"; g.clip();
    g.fillStyle = "#2a86cf"; g.fillRect(0, 0, W, H); if (sky) { const s = Math.max(W / sky.width, H * 1.2 / sky.height); g.drawImage(sky, -sway * 6 - 20, -H * .1, sky.width * s * 1.06, sky.height * s * 1.06); }
    g.lineWidth = H * .05; g.strokeStyle = "rgba(6,20,60,.55)"; g.filter = "blur(7px)"; g.beginPath(); trace(a.map(q => [q[0] + 4, q[1] + 6])); g.stroke(); g.filter = "none"; g.restore();
    // turned edges and loose threads
    for (const [p, c, o] of [[a, "#ff7a62", -1], [b, "#ffb09c", 1]]) { g.beginPath(); trace(p); g.strokeStyle = c; g.lineWidth = 2.2; g.stroke(); g.lineWidth = 1; g.strokeStyle = "rgba(255,190,175,.9)"; g.beginPath(); for (let i = 3; i < N - 2; i++) { const h = gap(i / N); if (h < 8 || jag[i][2] < .45) continue; const [x, y] = p[i], l = Math.min(h * .5, 6 + jag[i][2] * 20), s = Math.sin(sway * 2 + i) * 3; g.moveTo(x, y); g.quadraticCurveTo(x + jag[i][0] * 12, y - o * l * .6, x + jag[i][1] * 18 + s, y - o * l); } g.stroke(); }
    // the seam so far
    if (at > .005) {
      const step = 15 / (W * .84), n = Math.floor(at / step), w = Math.max(11, H * .032); g.lineCap = "round"; g.lineJoin = "round";
      const seam = []; for (let i = 0; i <= 60; i++) { const u = at * i / 60; seam.push([X(u), mid(u)]); }
      g.strokeStyle = "rgba(100,6,0,.45)"; g.lineWidth = 3; g.beginPath(); trace(seam); g.stroke();
      const z = []; for (let i = 0; i <= n; i++) { const u = i * step; z.push([X(u), mid(u) + (i % 2 ? w : -w)]); }
      if (z.length > 1) { g.strokeStyle = "rgba(90,4,0,.5)"; g.lineWidth = 4.5; g.beginPath(); trace(z.map(q => [q[0] + 1.5, q[1] + 3])); g.stroke(); g.strokeStyle = "#fffaf0"; g.lineWidth = 3.4; g.beginPath(); trace(z); g.stroke(); g.strokeStyle = "rgba(160,140,120,.55)"; g.lineWidth = .8; g.beginPath(); trace(z.map(q => [q[0], q[1] + 1.1])); g.stroke(); }
    }
    // needle and thread
    const L = Math.min(190, W * .3), nx = X(at), ny = mid(at), dy = Math.sin(at * 90) * 5 * (goal > at + .002 ? 1 : .15), ang = -.42 + dy * .01; g.save(); g.translate(nx + 6, ny - 6 + dy); g.rotate(ang);
    g.strokeStyle = "#fffaf0"; g.lineWidth = 2.6; g.beginPath(); g.moveTo(L * .93, 0); g.bezierCurveTo(L * 1.25, -30 + Math.sin(sway) * 8, L * 1.05, -100, L * .55, -74 + Math.sin(sway * .8) * 10); g.bezierCurveTo(L * .1, -56, -20, -64, -8, 6); g.stroke();
    g.shadowColor = "rgba(80,0,0,.55)"; g.shadowBlur = 8 * D; g.shadowOffsetY = 9 * D; const s = g.createLinearGradient(0, -5, 0, 5); s.addColorStop(0, "#ffffff"); s.addColorStop(.45, "#c9d2da"); s.addColorStop(1, "#6d7985"); g.fillStyle = s; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * .2, -5, L * .9, -4.6); g.quadraticCurveTo(L, -4.4, L, 0); g.quadraticCurveTo(L, 4.4, L * .9, 4.6); g.quadraticCurveTo(L * .2, 5, 0, 0); g.fill(); g.shadowColor = "transparent"; g.fillStyle = "#7d150a"; g.beginPath(); g.ellipse(L * .93, 0, 7.5, 1.9, 0, 0, 7); g.fill(); g.restore();
  }
  function tick() { raf = 0; const d = goal - at; if (Math.abs(d) > .0004) at += Math.sign(d) * Math.min(Math.abs(d), Math.max(.0022, Math.abs(d) * .16)); if (!still.matches) sway += .02; draw();
    if (at > .985 && told < 2) { told = 2; words.textContent = "Good as new, and it cost you nothing. If yours tears, write to me."; } else if (at < .5 && told === 2) { told = 0; words.textContent = "Fences, thorns, dogs. Go on, sew this one up: pull the needle along the tear."; }
    if (live && (!still.matches || Math.abs(goal - at) > .0004)) kick(); }
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const size = () => { const r = canvas.getBoundingClientRect(); W = r.width; H = r.height; D = Math.min(2, devicePixelRatio); canvas.width = W * D; canvas.height = H * D; draw(); };
  new ResizeObserver(size).observe(canvas); new IntersectionObserver(([e]) => { live = e.isIntersecting; if (live) kick(); }).observe(canvas);
  input.addEventListener("input", () => { goal = input.value / 100; kick(); });
}
