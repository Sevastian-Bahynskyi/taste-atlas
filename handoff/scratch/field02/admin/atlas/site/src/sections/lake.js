// The shore is drawn once. The hour changes the light on the rock, the water and the windows.
const stops = [
  [5,    "525076", "ffbc94", "fff2c7", "765770", "332c49"],
  [8.2,  "6c9eb3", "ffebc8", "fff7d4", "63818c", "204750"],
  [12,   "246b94", "d2ebdf", "fffde4", "407990", "123d48"],
  [16,   "6096ad", "ffdab0", "fff8c7", "60787c", "223f44"],
  [18.4, "877295", "ffa66a", "ffe3a2", "6e5368", "282438"],
  [20.3, "302f60", "fc7953", "ffbd63", "49344e", "171629"],
  [21.4, "111937", "965977", "ffcbac", "2c294e", "0e1728"],
  [23,   "040d21", "345374", "c4deed", "1a3055", "06101d"],
];
const clamp = t => Math.max(0, Math.min(1, t));
const mix = (x, y, f) => x + (y - x) * f;
function light(hour) {
  const b = stops.findIndex(row => hour < row[0]);
  const i = b < 0 ? stops.length - 1 : Math.max(1, b);
  const a = stops[i - 1], z = stops[i], t = clamp((hour - a[0]) / (z[0] - a[0]));
  const rgb = hex => hex.match(/../g).map(c => parseInt(c, 16));
  return z.slice(1).map((hex, k) => {
    const from = rgb(a[k + 1]);
    return "rgb(" + rgb(hex).map((n, j) => Math.round(mix(from[j], n, t))).join(" ") + ")";
  });
}

export function mountLake(root) {
  const canvas = document.createElement("canvas"), land = document.createElement("canvas");
  const mirror = document.createElement("canvas"), reflection = mirror.getContext("2d");
  const ctx = canvas.getContext("2d", { alpha: false }), rock = land.getContext("2d");
  let w, h, line, scale, last, seed;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const rect = (c, fill, x, y, a, b) => { c.fillStyle = fill; c.fillRect(x, y, a, b); };
  const path = (c, fill, points) => {
    c.fillStyle = fill; c.beginPath();
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath(); c.fill();
  };
  const wash = (c, y, end, ...colors) => {
    const g = c.createLinearGradient(0, y, 0, end);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  };
  const glow = (x, y, r, color, alpha) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, color.startsWith("#") ? color + "00" : color.replace(")", " / 0)"));
    ctx.globalAlpha = alpha; rect(ctx, g, x - r, y - r, 2 * r, 2 * r); ctx.globalAlpha = 1;
  };
  function pine(c, x, y, size, ink) {
    const top = y - size, outline = [x, top];
    for (const side of [1, -1]) {
      for (let j = 0; j < 17; j++) {
        const t = (side === 1 ? j + 1 : 17 - j) / 19;
        const r = size * (.015 + .16 * t) * (.5 + random() * .6) * side;
        outline.push(x + r * .4, top + size * (t - side * .06), x + r, top + size * t);
      }
      if (side > 0) outline.push(x + size * .012, y, x - size * .012, y);
    }
    path(c, ink, outline);
  }

  function landscape() {
    // Recursively split each ridge. Fine vertical marks follow the fall of the scree.
    function ridge(points, shade, chalk, cut) {
      const profile = [];
      function split(x, y, u, v) {
        if (u - x < 2) { profile.push([x, y]); return; }
        const mid = (y + v) / 2 + (random() - .5) * Math.pow(u - x, .82) * .75;
        split(x, y, (x + u) / 2, mid); split((x + u) / 2, mid, u, v);
      }
      for (let i = 2; i < points.length; i += 2)
        split(points[i-2] * w, points[i-1] * h, points[i] * w, points[i+1] * h);
      path(rock, shade, [-1,line, ...profile.flat(), w+1,line]);
      for (let i = 1; i < profile.length; i++) {
        const [x,y] = profile[i], rise = profile[i-1][1] - y;
        const len = Math.min(line - y, Math.max(0, cut * h - y) * (.35 + random() * .65));
        if (rise < -.8 || len < 2) continue;
        const offset = len * (.23 + random() * .24);
        rock.globalAlpha = (.22 + random() * .7) * clamp(rise + .8);
        path(rock, chalk, [x-2,y+2, x+1,y, x-offset*.23,y+len*.5, x-offset,y+len, x-offset*.63,y+len*.52]);
      }
      rock.globalAlpha = 1;
    }
    ridge([-.01,.39, .16,.47, .28,.39, .33,.41, .5,.28, .53,.31, .62,.255, .76,.38, .92,.19, 1.01,.22], "#83a4b8","#fff6d8",.4);
    ridge([-.01,.5, .28,.49, .43,.43, .52,.37, .59,.39, .72,.17, .755,.205, .79,.195, .81,.24, 1.01,.42], "#416981","#fff6df",.415);
    ridge([-.01,.32, .11,.4, .18,.39, .36,.51, .5,.53, .75,.4, .94,.25, 1.01,.22], "#27495c","#8fabb0",.53);
    rect(rock, wash(rock, .3*h, line, "#cde1d600","#cae3d455","#f4e3bfbb"), 0,.3*h,w,line-.3*h);
    for (let j = 0; j < 3; j++) {
      const ink = ["#577478","#2d5255","#132f34"][j];
      for (let x = 0; x <= w + 3; x += 2) {
        const r = x / w, border = Math.pow(Math.abs(r - .46) * 2, 2);
        const y = line - h * ((.14 - .034*j) * border + (.02 - .004*j) * (1 + Math.cos(r * 15 + j*2)));
        rect(rock, ink, x, y, 3, line - y);
        pine(rock, x, y + 3, (4 + 9 * random()) * (1+j*.4) * (.4+border*2), ink);
      }
    }
    // A little tooth in the print, made once and reused for every hour.
    const grain = document.createElement("canvas");
    grain.width = grain.height = 192;
    const texture = grain.getContext("2d");
    for (let i = 0; i < 3200; i++) {
      rect(texture, random() > .5 ? "#ffeed421" : "#090c2426", random()*192, random()*192, random()*1.6, random()*1.6);
    }
    rock.globalCompositeOperation = "source-atop";
    rect(rock, rock.createPattern(grain, "repeat"), 0, 0, w, line);
    rock.globalCompositeOperation = "source-over";
  }

  function house(x, y, size, lamp, dark, sauna = false) {
    ctx.save(); ctx.translate(x,y); ctx.scale(size,size);
    const timber = sauna ? "#914327" : "#9b5039";
    rect(ctx, "#091a22", -4, -2, 88, 5);
    rect(ctx, timber, 1, -33, 72, 32);
    path(ctx, "#582d27", [0,0,0,-34,19,-55,39,-34,39,0]);
    path(ctx, "#15242c",[16,-59,57,-59,80,-30,37,-30]);
    for (let i = 1; i < 74; i += 3) rect(ctx, "#180e164f", i,-30,.9,28);
    path(ctx, "#e1c4a4", [-5,-29,17,-59,41,-29,37,-29,17,-53,-1,-29]);
    rect(ctx, "#1a1e22", 55,-69,5,21);
    rect(ctx, "#131d20", 54,-70,7,3);
    rect(ctx, "#161c21", 6,-27,25,26);
    rect(ctx, "#161c21", 44,-26,24,17);
    for (const n of [8,16,24,46,54,62]) rect(ctx, lamp ? "#ffce75" : "#90b2ab", n,-24,5.7,n < 40 ? 20 : 13);
    if (dark) {
      ctx.globalAlpha = dark;
      path(ctx,"#081529",[-5,-29,16,-59,57,-59,80,-30,74,-30,74,0,0,0,0,-29]);
      ctx.globalAlpha = 1;
    }
    if (lamp) {
      rect(ctx, "#ffcb62",8,-24,20,20);
      for (const n of [15,22]) rect(ctx,"#9f4f28",n,-24,1.3,20);
      glow(18,-13,48,"#ff9b28",.68);
    }
    ctx.restore();
  }

  function draw(hour) {
    if (!w || Math.abs(hour - last) < .008) return;
    last = hour; seed = 193;
    const [sky, mist, sun, steel, fir] = light(hour);
    const night = clamp((hour - 18.5) / 3), dawn = clamp((9-hour)/4);
    const radius = Math.min(w * .073, h * .069);
    const x = w * (.44 + .24 * Math.sin((hour-5)/16*Math.PI));
    const y = h * (.36 - .26 * Math.sin(clamp((hour - 4.9) / 16) * Math.PI));
    rect(ctx, wash(ctx, 0, line, sky, mist), 0,0,w,h);
    if (night) {
      for (let i = 0; i < 520; i++) {
        ctx.globalAlpha = random() * night;
        const r = random() ** 3 * 1.9 + .4;
        rect(ctx, "#fffada", random() * w, random() * line, r, r);
      }
      ctx.globalAlpha = 1;
      const mx = .84*w, my = (.38 - .27 * night) * h;
      glow(mx,my,radius * 3,"#dff4ff",.3 * night);
      ctx.beginPath(); ctx.arc(mx,my,radius * .44,0,Math.PI*2); ctx.fillStyle = "#fff2cc"; ctx.fill();
    }
    if (hour < 20.7) {
      glow(x,y,radius * 4,sun,.48);
      ctx.beginPath(); ctx.arc(x,y,radius,0,Math.PI*2); ctx.fillStyle = sun; ctx.fill();
    }
    ctx.drawImage(land, 0, 0, w, line);
    const tint = Math.max(night * .65, dawn * .47, clamp((hour-15)/5)*.54);
    ctx.globalAlpha = tint * .86;
    rect(ctx, wash(ctx, .12*h,line,"#07102b00",steel,fir),0,0,w,line); ctx.globalAlpha = 1;
    if (night) {
      ctx.globalAlpha = night*.88;
      rect(ctx,wash(ctx,.13*h,.3*h,"#07112a00","#101c36"),0,0,w,line);
      ctx.globalAlpha = 1;
    }
    const sunset = clamp(1 - Math.abs(hour - 19.8) / 2);
    if (sunset) {
      ctx.globalAlpha = .68 * sunset;
      rect(ctx, wash(ctx, .15*h,line,"#fd875100","#f4844c99","#ff914b00"),0,.15*h,w,line-.15*h);
      ctx.globalAlpha = 1;
    }
    if (dawn > .05) {
      ctx.globalAlpha = dawn*.65;
      rect(ctx,wash(ctx,.4*h,line,"#ffe7bf00","#ffe7bf88","#fff0de"),0,.4*h,w,line-.4*h);
      ctx.globalAlpha = 1;
    }

    // Nine lamps along the far bank, in order from the last jetty to the first.
    seed = 152;
    for (let i = 0; i < 9; i++) {
      const u = [.03,.099,.228,.319,.436,.49,.62,.739,.81][i] * w;
      const lit = hour > 19.3 + i * .109 && hour < 22.7 + i*.03;
      house(u, line - 2, Math.min(.61,w / 1130) * (.62 + .37 * random()), lit, night * .86);
      if (lit) glow(u+5,line-6,13,"#ffb156",.78);
    }
    const horizon = Math.round(line * scale);
    reflection.drawImage(canvas,0,0);
    // Each water band sees a different part of the reflected bank.
    for (let d = 0; d < h - line;) {
      const t = d / (h-line), dy = .85 + t * (2 + 5*random());
      const dx = (random()-.5) * (1 + t * 38) + Math.sin(d + hour * 3) * t * 7;
      const row = Math.max(1, horizon - Math.round((d + dy)*scale*1.14));
      ctx.drawImage(mirror,0,row,canvas.width,Math.ceil(dy*scale*1.14), dx-14,line+d,w+28,dy+1);
      d += dy;
    }
    ctx.globalAlpha = .64;
    rect(ctx,wash(ctx,line,h,steel,fir,"#081825"),0,line,w,h-line); ctx.globalAlpha = 1;
    seed = 67;
    for (let i = 0; i < 500; i++) {
      const t = random(), u = (random() * w + Math.sin(hour + i) * 6);
      ctx.globalAlpha = random() * (Math.abs(u-x) < t * radius ? .8 : .3) * (1-night*.7);
      rect(ctx, sun, u,line+t*(h-line),1+random()*t*28,.55+random()*t*1.5);
    }
    ctx.globalAlpha = 1;
    const unit = Math.min(w / 640, h / 650), shore = line + 132 * unit;
    ctx.save(); ctx.translate(w*.78,shore); ctx.scale(unit,unit);
    for (let i = 0; i < 29; i++) {
      const size = i * 7 + random() * 105;
      pine(ctx, 57 + 6*i, 1, size, i < 12 ? "#173137" : "#0d2429");
    }
    path(ctx, "#0b2024",[-54,0,35,-13,100,-45,430,-30,420,104,181,31,53,10]);
    for (let j = 0; j < 4; j++) rect(ctx, "#101d21", -100+j*29, -1, 3, 13);
    rect(ctx,"#291f21",-105,-3,152,5);
    rect(ctx,"#d1a16d",-105,-4,150,1.8);
    for (let i = 0; i < 4; i++) rect(ctx,"#554332",-105-i*3,i*2,15,2);
    house(-31, -3, 1.18, hour >= 14 && hour < 21.3, night*.84, true);
    for (let i = 0; i < 45; i++) {
      ctx.globalAlpha = .42 * (1-i/45);
      rect(ctx, hour >= 14 && hour < 21.3 ? "#ffab39" : "#192b31", -26+random()*21, 8+i*1.9, 8+random()*20,1.2);
    }
    ctx.globalAlpha = 1;
    if (hour > 13 && hour < 21) for (let i = 0; i < 10; i++) {
      const t = i/10;
      glow(37+30*t*t + Math.sin(hour + t*8)*3,-87-t*55,8+14*t,"#fff9e3",.39*(1-t));
    }
    ctx.restore();

    const u = clamp((hour - 5.3) / 3), v = clamp((hour - 17.45) / 2.45);
    const boat = mix(-.1*w, .78*w - 142*unit, u*(1-v));
    ctx.save(); ctx.translate(boat, shore+unit*10); ctx.scale(unit * (v > 0 ? -1 : 1),unit);
    rect(ctx,"#f6edd09c",-72,1,92,1.4);
    path(ctx,"#101a23",[-34,-10,32,-10,19,0,-29,0]);
    path(ctx,"#ba4730",[-35,-12,34,-12,31,-9,-33,-9]);
    rect(ctx,"#f1cc99",-22,-25,32,12);
    rect(ctx,"#17242b",-25,-27,37,3);
    for (let i = 0; i < 3; i++) rect(ctx,"#1b303a", -20+10*i,-23,8,7);
    rect(ctx,"#19262d",-9,-40,1.6,16);
    path(ctx,"#ed5838",[-10,-40,-24,-37,-10,-34]);
    ctx.restore();
    // The camera is on a timber landing. Each plank widens towards the viewer.
    const tip = .24*w, board = Math.min(.15*w,112);
    for (let i = 0; i < 16; i++) {
      const t = i/15, f = (i+1)/15;
      const a = tip-(.038+t*.23)*w, b = tip + board*(.42+.85*t);
      const yp = h*(.826+.18*t*t), yq = h*(.826+.18*f*f);
      path(ctx, i%3 ? "#312e30" : "#403630",[a,yp,b,yp,b+board*.06,yq,a-w*.016,yq]);
      rect(ctx,"#b0927055",a,yp,b-a,1);
      if ([0,8,14].includes(i)) for (const x of [a,b]) {
        rect(ctx,"#0b1720",x-5-t*6,yp-25-t*18,10+t*12,32+t*22);
        rect(ctx,"#c18f63",x-5-t*6,yp-25-t*18,10+t*12,3);
      }
    }
    rect(ctx, wash(ctx,.68*h,h,"#030b1700","#030b1799","#030b17df"),0,.68*h,w,.32*h);
  }

  const size = () => {
    const width = root.clientWidth, height = root.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio, 1800 / width, 1380 / height);
    if (w && canvas.width === Math.round(width * ratio) && canvas.height === Math.round(height * ratio)) return;
    canvas.width = mirror.width = land.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    scale = Math.min(canvas.width / 900, canvas.height / 760);
    w = canvas.width / scale; h = canvas.height / scale;
    mirror.height = land.height = Math.round(canvas.height * (w < h ? .55 : .57));
    line = land.height / scale; seed = 325;
    ctx.setTransform(scale,0,0,scale,0,0); rock.setTransform(scale,0,0,scale,0,0);
    landscape();
    const previous = last; last = NaN; draw(previous || 13);
  };
  canvas.style.cssText = "width:100%;height:100%;display:block";
  root.replaceChildren(canvas);
  const observer = new ResizeObserver(size);
  observer.observe(root); size();
  return {
    seek: draw,
    destroy() {
      observer.disconnect();
      canvas.remove();
      canvas.width = mirror.width = land.width = 0;
    },
  };
}
