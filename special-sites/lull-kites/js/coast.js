const { sin, cos } = Math;

export function coast(canvas) {
  const ctx = canvas.getContext("2d");
  const sky = canvas.parentElement;
  let width, height, time = 0, last = -1;
  function resize() {
    const ratio = Math.min(1.5, devicePixelRatio);
    width = sky.clientWidth;
    height = sky.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    last = -1;
  }
  new ResizeObserver(resize).observe(sky);
  resize();

  function gull(x, y, scale, phase) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.rotate(.18 * sin(phase * .43));
    const flap = -3 + 4 * sin(phase) * Math.max(0, sin(phase * .28));
    ctx.beginPath();
    for (const side of [-1, 1]) {
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(4 * side, -5, 12 * side, flap);
      ctx.quadraticCurveTo(5 * side, -3, 0, 2);
    }
    ctx.fill();
    ctx.restore();
  }

  return (t, wind, p) => {
    if (p > .35) { canvas.hidden = true; return; }
    canvas.hidden = false;
    if (t - last < .032 && last >= 0) return;
    time += Math.max(0, Math.min(.09, t - last)) * (.25 + wind * .15);
    last = t;
    ctx.clearRect(0, 0, width, height);
    ctx.globalAlpha = Math.max(0, 1 - p * 3);
    const tall = width < .9 * height;
    const horizon = height * (tall ? .747 : .76);
    ctx.fillStyle = "#1f3a5bbd";
    for (let i = 0; i < 3; i++) {
      const x = width * ((.53 + time * .018 + i * .036) % 1.24 - .12);
      gull(x, height * (.646 - i * .014 + .014 * sin(time * .57 + i)), (tall ? .36 : .53) + .09 * i, time * 4 + 2 * i);
    }
    ctx.fillStyle = "#ffffffcf";
    for (let i = 0; i < 60; i++) {
      const sparkle = sin(i * 35 + time * 4);
      if (sparkle > .45) ctx.fillRect(width * (.43 + .19 * sin(8 * i + .018 * time)), horizon + height * .013 * cos(i * 7), sparkle * (2 + i % 9), 1);
    }
    for (let i = 0; i < 70; i++) {
      const x = (i % 2 ? width : 0) + (i % 2 ? -1 : 1) * width * .09 * Math.abs(sin(i * 57));
      const y = horizon + height * (.036 + .032 * sin(i * 61));
      const h = height * (.028 + .049 * Math.abs(sin(i * 21)));
      const lean = h * (.14 * sin(i) + wind * (.049 + .023 * sin(time * 4 - x * .02 + i * .1)));
      ctx.fillStyle = i % 3 ? "#69732980" : "#b39243a8";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + lean * .18, y - h * .72, x + lean, y - h);
      ctx.quadraticCurveTo(x + lean * .24 + 2, y - h * .7, x + 1, y);
      ctx.fill();
    }
  };
}
