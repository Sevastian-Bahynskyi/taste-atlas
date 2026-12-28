/* 22 · One product, many moods — one steel bottle restaged in a world per colourway.
   Reference: the weblove Crocs concept (reel R5-4), Apple iMac, Oryzo.
   What makes the references feel crafted:
   1. Each colourway is a full-bleed, tonal world: the field, the product and the type all share one hue, so the
      colour is the art direction rather than a swatch (Crocs "classic", "sky high", "after dark").
   2. Giant lowercase display words sit behind and through the product, and the product passes through them as
      you scroll; the words move with the page while the product stays pinned and turns.
   3. A macro material moment between the wide shots (Crocs' close-up of the clog surface, Oryzo's cork grain)
      and a picker at the end that retints the object live (iMac).
   Our object: "Tarn 600", a powder-coated steel bottle modelled from a lathe profile with a brushed neck band and
   a strap loop; powder-coat grain is a generated normal map. */
DEMOS.push({
  id: "many-moods", group: "Web storytelling", title: "One product, many moods",
  idea: "One object, a full-bleed world per colourway: the field, the product and giant words share a hue, the product turns through the words as you scroll, and a picker retints it live.",
  contexts: ["product launch", "variant picker", "seasonal campaign", "theme or skin chooser", "merch drop"],
  refs: [{ name: "weblove Crocs concept (reel)", url: "https://www.instagram.com/reel/DfdKSAZO5hf/" }, { name: "Apple iMac", url: "https://www.apple.com/imac/" }, { name: "Oryzo", url: "https://oryzo.ai/" }],
  tech: "three.js lathe-modelled bottle, MeshPhysicalMaterial with a generated powder-coat normal map, RoomEnvironment; scroll drives colour, pose and two masked word layers",
  libs: ["three"],
  async mount(stage, api) {
    const THREE = await api.three();
    const { RoomEnvironment } = await api.addon("environments/RoomEnvironment.js");
    try { await Promise.race([Promise.all(["700 100px 'Bricolage Grotesque'", "500 16px 'Bricolage Grotesque'", "500 16px 'Inter Tight'"].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 1500))]); } catch (e) {}
    const R = api.reduced;

    // ---------------- worlds ----------------
    // field, bottle, display ink, small ink
    const WORLDS = [
      { id: "ember", field: "#e2542a", body: "#ee5a2a", word: "#fff3ea", ink: "#fff8f2", sub: "#ffe1d2" },
      { id: "macro", field: "#c9461f", body: "#ee5a2a", word: "#c9461f", ink: "#fff8f2", sub: "#ffd9c7", macro: true },
      { id: "tide", field: "#2d5fd3", body: "#346cf0", word: "#e8f0ff", ink: "#f4f8ff", sub: "#d6e3ff" },
      { id: "moss", field: "#b9c28c", body: "#66753a", word: "#4a5526", ink: "#21260d", sub: "#3a4220" },
      { id: "night", field: "#141414", body: "#1d1d1e", word: "#2c2c2b", ink: "#f1efe9", sub: "#a9a7a1" },
      { id: "pick", field: "#e7e6e2", body: "#ee5a2a", word: "#d5d3cd", ink: "#1b1b1a", sub: "#55544f", pick: true },
    ];
    const SWATCHES = [
      { name: "ember", body: "#ee5a2a", field: "#e2542a" }, { name: "high tide", body: "#346cf0", field: "#2d5fd3" },
      { name: "moss", body: "#66753a", field: "#b9c28c" }, { name: "after hours", body: "#1d1d1e", field: "#141414" }, { name: "chalk", body: "#e9e6df", field: "#d9d6cf" }];
    const SWATCH_SECTION = [0, 2, 3, 4, -1];
    const CTX = [
      { key: "launch", label: "Product launch",
        words: ["ember", "", "high tide", "moss", "after hours", "yours"],
        copy: [["Tarn 600 in ember", "Our first colour, and still the one we reach for. 600 ml, coffee stays hot for 12 hours."],
          ["Up close", "Powder coat over 18/8 steel. It grips a wet hand and shrugs off a drop onto stone."],
          ["Tarn 600 in high tide", "Mixed to match the North Sea in March. Cold water stays cold for 24 hours."],
          ["Tarn 600 in moss", "A soft green that hides trail scuffs and looks better for them."],
          ["Tarn 600 in after hours", "Matte black with a brushed steel neck. The quiet one."],
          ["Pick yours", "Five colours, one bottle. Ships from 3 March."]] },
      { key: "picker", label: "Variant picker",
        words: ["ember", "", "high tide", "moss", "after hours", "yours"],
        copy: [["Ember", "In stock · ships tomorrow"], ["Powder coat", "Same finish on every colour"], ["High tide", "In stock · ships tomorrow"],
          ["Moss", "Low stock · 14 left"], ["After hours", "Back in stock 20 March"], ["Your colour", "Tap a swatch to see it here"]] },
      { key: "season", label: "Seasonal campaign",
        words: ["hearth", "", "cold snap", "pine", "long night", "yours"],
        copy: [["Winter run, colour 1 of 4", "Hearth: the orange of a stove door at 6 am."], ["Up close", "Every winter colour gets the same grippy powder coat."],
          ["Winter run, colour 2 of 4", "Cold snap: the blue hour on a frozen lake."], ["Winter run, colour 3 of 4", "Pine: needles under frost."],
          ["Winter run, colour 4 of 4", "Long night: for the shortest days of the year."], ["Only until 28 February", "Then these four go back in the archive."]] },
    ];
    let ctx = 0, chosen = 0, pickLock = -1; // chosen swatch; section we are travelling to after a pick

    // ---------------- DOM ----------------
    stage.innerHTML = `
      <div class="field"></div>
      <div class="words back" aria-hidden="true"></div>
      <canvas class="gl" aria-hidden="true"></canvas>
      <div class="info"></div>
      <div class="ui">
        <div class="brand">tarn</div>
        <div class="dock" role="group" aria-label="Colour">
          <div class="sw"></div>
          <button type="button" class="buy">Pre-order in ember · €38</button>
        </div>
        <div class="pager" aria-hidden="true"></div>
      </div>`;
    const $ = (s) => stage.querySelector(s);
    const field = $(".field"), back = $(".words.back"), info = $(".info"), ui = $(".ui"), dock = $(".dock"), swWrap = $(".sw"), buy = $(".buy"), pager = $(".pager");
    const { el: scroller, content } = api.scroller("mm-scroll");
    content.style.height = (WORLDS.length * 100) + "%";
    stage.append(ui);

    const N = WORLDS.length;
    const wordEls = [], infoEls = [];
    for (let i = 0; i < N; i++) {
      const b = document.createElement("div"); b.className = "w"; b.innerHTML = "<span></span>"; back.append(b); wordEls.push(b);
      const c = document.createElement("section"); c.className = "card" + (WORLDS[i].macro ? " macro" : "") + (WORLDS[i].pick ? " pick" : ""); c.innerHTML = `<h3></h3><p></p>`; info.append(c); infoEls.push(c);
    }
    SWATCHES.forEach((s, i) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "s"; b.setAttribute("aria-label", s.name); b.setAttribute("aria-pressed", String(i === 0));
      b.innerHTML = `<i style="background:${s.body}"></i><span>${s.name}</span>`;
      b.addEventListener("click", () => pick(i)); swWrap.append(b);
    });
    for (let i = 0; i < N; i++) { const d = document.createElement("i"); pager.append(d); }
    buy.addEventListener("click", () => { buy.classList.add("done"); buy.textContent = "Added · " + SWATCHES[chosen].name; setTimeout(() => { buy.classList.remove("done"); setBuy(); }, 1600); });

    function setBuy() { const s = SWATCHES[chosen]; buy.textContent = (ctx === 1 ? "Add " + s.name + " to bag" : "Pre-order in " + s.name) + " · €38"; }
    function pick(i) {
      chosen = i; swWrap.querySelectorAll(".s").forEach((b, j) => b.setAttribute("aria-pressed", String(j === i))); setBuy();
      // in the launch story, picking only retints in place; in the picker context it also travels to that colour's world
      if (ctx === 1) { const target = SWATCH_SECTION[i] >= 0 ? SWATCH_SECTION[i] : N - 1; pickLock = target; scrollToSection(target); }
    }
    function scrollToSection(i) { const max = scroller.scrollHeight - scroller.clientHeight; scroller.scrollTo({ top: max * i / (N - 1), behavior: R ? "auto" : "smooth" }); }

    function fitWords() {
      const { w, h } = api.size();
      wordEls.forEach((b, i) => {
        b.style.fontSize = "100px"; const mw = b.firstChild.offsetWidth || 1;
        const size = Math.min(h * 0.46, 100 * (w * 0.92) / mw);
        b.style.fontSize = size + "px";
      });
    }
    function applyCtx() {
      const c = CTX[ctx]; stage.dataset.ctx = c.key;
      wordEls.forEach((b, i) => { b.firstChild.textContent = c.words[i]; });
      infoEls.forEach((el, i) => { el.querySelector("h3").textContent = c.copy[i][0]; el.querySelector("p").textContent = c.copy[i][1]; });
      setBuy(); fitWords();
    }
    const seg = document.createElement("div"); seg.className = "seg"; seg.setAttribute("role", "group"); seg.setAttribute("aria-label", "Context");
    CTX.forEach((c, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = c.label; b.setAttribute("aria-pressed", String(i === 0));
      b.addEventListener("click", () => { ctx = i; seg.querySelectorAll("button").forEach((x, j) => x.setAttribute("aria-pressed", String(j === i))); applyCtx(); }); seg.append(b); });
    ui.append(seg);

    // ---------------- renderer ----------------
    const canvas = $(".gl");
    const renderer = api.gl(new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }));
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture; scene.environmentIntensity = 0.42;
    const camera = new THREE.PerspectiveCamera(28, 1, 0.05, 100);
    const key = new THREE.DirectionalLight("#fff4ea", 3.2); key.position.set(-6, 7, 6); scene.add(key);
    const bounce = new THREE.DirectionalLight("#ffffff", 0.9); bounce.position.set(5, -4, 3); scene.add(bounce);
    const rimL = new THREE.DirectionalLight("#ffffff", 3.0); rimL.position.set(7, 2, -5); scene.add(rimL);
    const dispose = [];
    const T = (x) => { dispose.push(x); return x; };

    // powder-coat grain: value noise height → normal map
    function grainNormal(size = 512) {
      const h = new Float32Array(size * size);
      const rnd = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
      const vnoise = (x, y, f) => { const xi = Math.floor(x * f), yi = Math.floor(y * f), xf = x * f - xi, yf = y * f - yi; const m = f;
        const a = rnd(xi % m, yi % m), b = rnd((xi + 1) % m, yi % m), c = rnd(xi % m, (yi + 1) % m), d = rnd((xi + 1) % m, (yi + 1) % m);
        const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const u = x / size, v = y / size;
        h[y * size + x] = vnoise(u, v, 32) * 0.5 + vnoise(u, v, 96) * 0.35 + rnd(x, y) * 0.25; }
      const c = document.createElement("canvas"); c.width = c.height = size; const g = c.getContext("2d"); const img = g.createImageData(size, size);
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const l = h[y * size + ((x - 1 + size) % size)], r = h[y * size + ((x + 1) % size)], t = h[((y - 1 + size) % size) * size + x], b = h[((y + 1) % size) * size + x];
        let nx = (l - r) * 1.6, ny = (t - b) * 1.6, nz = 1; const L = Math.hypot(nx, ny, nz); nx /= L; ny /= L; nz /= L;
        const k = (y * size + x) * 4; img.data[k] = (nx * 0.5 + 0.5) * 255; img.data[k + 1] = (ny * 0.5 + 0.5) * 255; img.data[k + 2] = (nz * 0.5 + 0.5) * 255; img.data[k + 3] = 255; }
      g.putImageData(img, 0, 0);
      const t = T(new THREE.CanvasTexture(c)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7, 5); t.anisotropy = 8; return t;
    }
    // printed wordmark: glossier ink on the satin coat (roughness map) + a faint tone
    function printTex() {
      const c = document.createElement("canvas"); c.width = 2048; c.height = 1024; const g = c.getContext("2d");
      g.fillStyle = "#fff"; g.fillRect(0, 0, 2048, 1024);
      g.save(); g.translate(512, 540); g.rotate(-Math.PI / 2); g.fillStyle = "#c9c9c9"; g.font = "700 150px 'Bricolage Grotesque', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("tarn", 0, 0); g.restore();
      const t = T(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; return t;
    }
    const grain = grainNormal();
    const coat = T(new THREE.MeshPhysicalMaterial({ color: "#f2683a", roughness: 0.58, metalness: 0.0, normalMap: grain, normalScale: new THREE.Vector2(0.55, 0.55),
      clearcoat: 0.25, clearcoatRoughness: 0.55, sheen: 0.25, sheenRoughness: 0.6, sheenColor: new THREE.Color("#ffffff"), map: printTex() }));
    const steel = T(new THREE.MeshPhysicalMaterial({ color: "#c2c5c9", metalness: 1, roughness: 0.24 }));
    const inner = T(new THREE.MeshStandardMaterial({ color: "#2a2a2a", roughness: 0.6 }));

    // ---------------- the bottle ----------------
    const bottle = new THREE.Group(); scene.add(bottle);
    const V2 = (r, y) => new THREE.Vector2(r, y);
    // body profile, bottom centre → shoulder → neck (y up, height ~4.9)
    const bodyPts = [];
    const Rb = 1.0;
    bodyPts.push(V2(0, 0.02), V2(0.6, 0.02), V2(0.82, 0.03));
    for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI / 2; bodyPts.push(V2(Rb - 0.16 + Math.sin(a) * 0.16, 0.16 - Math.cos(a) * 0.14)); }
    for (let i = 1; i <= 24; i++) bodyPts.push(V2(Rb, 0.16 + i * (3.1 / 24)));
    for (let i = 1; i <= 14; i++) { const a = (i / 14) * Math.PI / 2; bodyPts.push(V2(Rb - (1 - Math.cos(a)) * 0.2, 3.26 + Math.sin(a) * 0.42)); }
    bodyPts.push(V2(0.8, 3.72), V2(0.8, 3.74));
    const bodyGeo = T(new THREE.LatheGeometry(bodyPts, 220)); bodyGeo.computeVertexNormals();
    // UVs of lathe run u around, v along profile; map printed mark to the body face
    const body = new THREE.Mesh(bodyGeo, coat); bottle.add(body);
    // brushed steel neck band
    const bandPts = [V2(0.78, 3.72), V2(0.805, 3.73), V2(0.81, 3.76), V2(0.81, 4.02), V2(0.8, 4.05), V2(0.76, 4.06)];
    const band = new THREE.Mesh(T(new THREE.LatheGeometry(bandPts, 200)), steel); bottle.add(band);
    // cap
    const capPts = [V2(0.0, 4.07), V2(0.80, 4.07), V2(0.84, 4.09), V2(0.85, 4.14)];
    for (let i = 1; i <= 10; i++) capPts.push(V2(0.85, 4.14 + i * 0.07));
    for (let i = 1; i <= 8; i++) { const a = (i / 8) * Math.PI / 2; capPts.push(V2(0.85 - (1 - Math.cos(a)) * 0.12, 4.84 + Math.sin(a) * 0.12)); }
    capPts.push(V2(0.5, 4.97), V2(0.0, 4.975));
    const capGeo = T(new THREE.LatheGeometry(capPts, 200)); capGeo.computeVertexNormals();
    const capMat = T(coat.clone()); capMat.map = null; capMat.normalMap = grain;
    const cap = new THREE.Mesh(capGeo, capMat); bottle.add(cap);
    // strap loop
    const loopGeo = T(new THREE.TorusGeometry(0.36, 0.085, 24, 64, Math.PI * 1.15)); loopGeo.rotateZ(-Math.PI * 0.075);
    const loop = new THREE.Mesh(loopGeo, capMat); loop.scale.set(1, 1.05, 0.7); loop.position.y = 4.93; bottle.add(loop);
    const pinGeo = T(new THREE.CylinderGeometry(0.11, 0.13, 0.12, 32));
    [-0.34, 0.34].forEach((x) => { const pn = new THREE.Mesh(pinGeo, capMat); pn.position.set(x, 4.97, 0); bottle.add(pn); });
    bottle.children.forEach((m) => { m.position.y -= 2.5; });

    // ---------------- poses per world ----------------
    // bottle tilt (z), pitch (x), extra yaw, camera target y, distance, screen offset x (fraction)
    const POSE = [
      { tz: -0.36, tx: 0.12, yaw: 0.0, ty: 0.05, d: 15.5, ox: 0.0 },
      { tz: -0.62, tx: 0.30, yaw: 0.9, ty: 1.35, d: 4.6, ox: 0.1 },     // macro: neck band, cap and coat
      { tz: 0.42, tx: 0.08, yaw: 2.2, ty: 0.05, d: 15.5, ox: 0.0 },
      { tz: -0.14, tx: -0.1, yaw: 3.6, ty: 0.05, d: 15.0, ox: 0.0 },
      { tz: 0.3, tx: 0.16, yaw: 5.0, ty: 0.05, d: 15.5, ox: 0.0 },
      { tz: -0.08, tx: 0.06, yaw: 6.3, ty: 0.55, d: 16.5, ox: 0.0 },
    ];

    // ---------------- state ----------------
    let pT = 0, pS = 0, mx = 0, my = 0, mxS = 0, myS = 0, W = 1, H = 1;
    api.on(stage, "pointermove", (e) => { const r = stage.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1; });
    const readScroll = () => { const max = scroller.scrollHeight - scroller.clientHeight; pT = max > 0 ? scroller.scrollTop / max : 0; };
    function resize({ w, h }) { W = w; H = h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); fitWords(); }
    api.onResize(resize); resize(api.size()); applyCtx();

    const cA = new THREE.Color(), cB = new THREE.Color(), cBody = new THREE.Color(), cField = new THREE.Color();
    const mixHex = (a, b, t, out) => out.set(a).lerp(cB.set(b), t);
    const ease = (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    let last = 0, t0 = -1, cur = -1;

    api.loop((t) => {
      if (t0 < 0) t0 = t; const dt = Math.min(0.05, t - (last || t)); last = t;
      readScroll();
      pS = R ? pT : pS + (pT - pS) * (1 - Math.exp(-dt * 6));
      mxS += (mx - mxS) * (1 - Math.exp(-dt * 3)); myS += (my - myS) * (1 - Math.exp(-dt * 3));
      const f = pS * (N - 1);
      const i0 = Math.min(N - 2, Math.floor(f)), fr = f - i0;
      // colour switches over the middle 50% of each scroll step
      const k = ease(clamp((fr - 0.25) / 0.5));
      const A = WORLDS[i0], B = WORLDS[i0 + 1];
      const pickW = clamp((f - (N - 2)) * 1.0); // weight of the final picker world
      const sw = SWATCHES[chosen];
      const bodyB = B.pick ? sw.body : B.body, bodyA = A.pick ? sw.body : A.body;
      mixHex(bodyA, bodyB, k, cBody);
      // after-hours body is near-black; tone mapping lifts it, so keep it honest
      coat.color.copy(cBody); capMat.color.copy(cBody);
      mixHex(A.field, B.pick ? "#e7e6e2" : B.field, k, cField);
      field.style.backgroundColor = "#" + cField.getHexString();
      bounce.color.copy(cField).lerp(cA.set("#ffffff"), 0.35);
      const near = Math.round(f);
      if (near !== cur) { cur = near; stage.dataset.world = WORLDS[near].id; pager.querySelectorAll("i").forEach((d, j) => d.classList.toggle("on", j === near));
        if (pickLock === near) pickLock = -1;
        if (pickLock < 0) { const si = SWATCH_SECTION.indexOf(near); if (si >= 0 && near !== N - 1) { chosen = si; swWrap.querySelectorAll(".s").forEach((b, j) => b.setAttribute("aria-pressed", String(j === si))); setBuy(); } } }
      // ink colours for words and copy
      wordEls.forEach((el, i) => { const w = WORLDS[i]; el.style.color = w.word;
        const y = (i - f) * H; const tr = `translate3d(0, ${y.toFixed(1)}px, 0)`; el.style.transform = tr;
        const vis = Math.abs(i - f) < 1.2; el.style.visibility = vis ? "visible" : "hidden"; });
      infoEls.forEach((el, i) => { const w = WORLDS[i]; el.style.color = w.ink; el.style.setProperty("--sub", w.sub);
        const dd = Math.abs(i - f); el.style.opacity = Math.max(0, 1 - dd * 2.6).toFixed(3);
        el.style.transform = `translate3d(0, ${((i - f) * H * 0.5).toFixed(1)}px, 0)`; el.style.visibility = dd < 0.45 ? "visible" : "hidden"; });
      ui.style.setProperty("--ui-ink", near === 3 || near === 5 ? "#1b1b1a" : "#fbf9f6");
      ui.dataset.dark = String(!(near === 3 || near === 5));
      dock.classList.toggle("show", ctx === 1 || f > N - 1.6);

      // pose: blend between worlds, plus a turn per step (the product turns through the words)
      const P = POSE[i0], Q = POSE[i0 + 1]; const kk = ease(fr);
      const L = (a, b) => a + (b - a) * kk;
      const tt = t - t0;
      const idleYaw = R ? 0 : tt * 0.25;
      bottle.rotation.set(L(P.tx, Q.tx) + myS * 0.08, L(P.yaw, Q.yaw) + idleYaw + mxS * 0.25, L(P.tz, Q.tz));
      bottle.position.y = R ? 0 : Math.sin(tt * 0.9) * 0.06;
      const d = L(P.d, Q.d), ty = L(P.ty, Q.ty), ox = L(P.ox, Q.ox);
      camera.position.set(0, ty + 0.4, d); camera.lookAt(0, ty, 0);
      camera.setViewOffset(W, H, -ox * W, 0, W, H); camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    });

    return () => { dispose.forEach((d) => d.dispose?.()); envRT.dispose(); pmrem.dispose(); };
  },
});
