/* 23 · Type set like an object — giant type that a moving glass ribbon really refracts.
   Reference: Active Theory (the glass ring bending "CREATIVE DIGITAL EXPERIENCES"), The Line (screen-wide
   wordmark as a physical layer), Obys Grids (type as structure), Era Residence (tall condensed display type).
   What makes the references feel crafted:
   1. The headline is huge and set edge to edge, so it reads as a surface the scene sits on, not a caption.
   2. The glass is real lensing: letters behind it bend, magnify and split into colour at the edges; it is
      the only living thing on the screen and everything else (nav, captions) stays tiny and still.
   3. The glass moves on its own slow path and the scroll pushes it through the lines like a mechanism, so
      you read the headline twice: once flat, once through the glass.
   Build: the headline is drawn to a canvas texture on a plane that fills the frustum; a twisted elliptical
   glass ribbon (MeshPhysicalMaterial transmission + dispersion, twisted in the vertex shader) sits in front
   and samples it. */
DEMOS.push({
  id: "type-object", group: "Web storytelling", title: "Type set like an object",
  idea: "A headline set edge to edge becomes a surface, and a glass ribbon really refracts it as the scroll pushes the glass through the lines.",
  contexts: ["studio homepage", "editorial chapter opener", "event poster", "album or film title card", "brand launch wordmark"],
  refs: [{ name: "Active Theory", url: "https://activetheory.net/" }, { name: "The Line", url: "https://thelinestudio.com/" }, { name: "Obys Grids S03", url: "https://grids03.obys.agency/" }, { name: "ERA Residence", url: "https://www.era-residence.com/" }],
  tech: "three.js MeshPhysicalMaterial transmission + dispersion on a vertex-twisted ribbon over a canvas-texture headline; RoomEnvironment reflections",
  libs: ["three"],
  async mount(stage, api) {
    const THREE = await api.three();
    const { RoomEnvironment } = await api.addon("environments/RoomEnvironment.js");
    try { await Promise.race([Promise.all(["700 100px Archivo", "600 100px 'Playfair Display'", "700 100px 'Bricolage Grotesque'", "500 14px 'Inter Tight'"].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 1500))]); } catch (e) {}
    const R = api.reduced;

    const CTX = [
      { key: "studio", label: "Studio homepage", bg: "#111214", ink: "#efeee9", sub: "#9a9993", tint: "#dfe7ff",
        top: ["Hollis", "Work   Studio   Contact"], foot: ["Films and motion for things you can hold.", "Reel 2026 · 2:14"],
        draw: (g, w, h) => {
          const lines = ["Films for", "things you", "can hold."];
          fitLines(g, lines, w, h, { font: (s) => `700 ${s}px Archivo`, stretch: "112%", lead: 0.9, track: -0.035, padX: 0.045, top: 0.17, bottom: 0.83, align: "left" });
        } },
      { key: "editorial", label: "Chapter opener", bg: "#dfe3e1", ink: "#16211c", sub: "#4c5a53", tint: "#e9fff4",
        top: ["The Coastline Review", "Issue 14 · Winter"], foot: ["Chapter three. Eleven days walking the old salt route from Læsø to the mainland.", "Reading time 22 min"],
        draw: (g, w, h) => {
          g.fillStyle = "#16211c"; g.font = `500 ${Math.round(h * 0.03)}px 'Inter Tight'`; g.textBaseline = "alphabetic";
          g.fillText("Chapter 3", w * 0.05, h * 0.2);
          fitLines(g, ["The salt", "road home"], w, h, { font: (s) => `600 ${s}px 'Playfair Display'`, lead: 0.95, track: -0.03, padX: 0.05, top: 0.26, bottom: 0.84, align: "left" });
        } },
      { key: "poster", label: "Event poster", bg: "#c33127", ink: "#f7efe4", sub: "#f7d2c6", tint: "#fff0e8",
        top: ["Nordlys Sound Week", "Tickets"], foot: ["Bergen, 12–14 March 2027. Forty-one acts on four stages by the harbour.", "Day passes from NOK 690"],
        draw: (g, w, h) => {
          fitLines(g, ["NORDLYS", "12—14.03", "BERGEN"], w, h, { font: (s) => `700 ${s}px 'Bricolage Grotesque'`, stretch: "75%", lead: 0.86, track: -0.02, padX: 0.04, top: 0.15, bottom: 0.88, align: "justify" });
        } },
    ];
    // set each line as large as the width allows, then scale the block to the height
    function fitLines(g, lines, w, h, o) {
      try { g.fontStretch = o.stretch ? (o.stretch === "112%" ? "semi-expanded" : o.stretch === "75%" ? "condensed" : "normal") : "normal"; } catch (e) {}
      const avail = w * (1 - o.padX * 2), blockH = h * (o.bottom - o.top);
      g.font = o.font(100); g.letterSpacing = (o.track * 100) + "px";
      const widths = lines.map((l) => g.measureText(l).width);
      let size = Math.min(...widths.map((wd) => 100 * avail / wd));
      if (o.align !== "justify") size = Math.min(size, blockH / (lines.length * o.lead)) ;
      const lead = Math.min(size * o.lead, blockH / lines.length);
      g.fillStyle = g.__ink; g.textBaseline = "alphabetic";
      lines.forEach((l, i) => {
        let s = size;
        if (o.align === "justify") { s = Math.min(100 * avail / widths[i], blockH / lines.length / o.lead); }
        g.font = o.font(Math.round(s)); g.letterSpacing = (o.track * s) + "px";
        const y = h * o.top + lead * (i + 1) - lead * 0.12;
        g.fillText(l, w * o.padX, y);
      });
    }

    // ---------------- DOM ----------------
    stage.innerHTML = `
      <canvas class="gl" aria-hidden="true"></canvas>
      <h1 class="vh"></h1>
      <header class="top"><span class="a"></span><span class="b"></span></header>
      <footer class="foot"><p class="a"></p><span class="b"></span></footer>`;
    const $ = (s) => stage.querySelector(s);
    const { el: scroller, content } = api.scroller("to-scroll");
    content.style.height = "320%";
    const seg = document.createElement("div"); seg.className = "seg"; seg.setAttribute("role", "group"); seg.setAttribute("aria-label", "Context");
    let ctx = 0;
    CTX.forEach((c, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = c.label; b.setAttribute("aria-pressed", String(i === 0));
      b.addEventListener("click", () => { ctx = i; seg.querySelectorAll("button").forEach((x, j) => x.setAttribute("aria-pressed", String(j === i))); applyCtx(); }); seg.append(b); });
    stage.append(seg);

    // ---------------- three ----------------
    const canvas = $(".gl");
    const renderer = api.gl(new THREE.WebGLRenderer({ canvas, antialias: true }));
    const DPR = Math.min(devicePixelRatio, 1.75);
    renderer.setPixelRatio(DPR);
    renderer.toneMapping = THREE.NeutralToneMapping;
    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.02);
    scene.environment = envRT.texture;
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    const D = 14; camera.position.set(0, 0, D);

    // headline surface
    const tc = document.createElement("canvas"); const tg = tc.getContext("2d");
    const tex = new THREE.CanvasTexture(tc); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    scene.add(plane);

    // glass ribbon: elliptical tube along x, twisted and bent in the vertex shader
    const ribbonGeo = new THREE.CylinderGeometry(1, 1, 30, 96, 360, true);
    ribbonGeo.rotateZ(Math.PI / 2); // axis → x
    ribbonGeo.scale(1, 1.2, 0.62); // flat ellipse cross-section (y wide, z thin)
    const U = { uTwist: { value: 0.22 }, uPhase: { value: 0 }, uBend: { value: 0.8 }, uBendPhase: { value: 0 } };
    const glass = new THREE.MeshPhysicalMaterial({ color: "#ffffff", metalness: 0, roughness: 0.0, transmission: 1, thickness: 2.6, ior: 1.52,
      dispersion: 3.2, specularIntensity: 1, envMapIntensity: 1.5, attenuationColor: new THREE.Color("#dfe7ff"), attenuationDistance: 6, side: THREE.FrontSide });
    glass.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace("#include <common>", `#include <common>
        uniform float uTwist; uniform float uPhase; uniform float uBend; uniform float uBendPhase;
        vec2 rot2(vec2 v, float a){ float c = cos(a), s = sin(a); return vec2(c*v.x - s*v.y, s*v.x + c*v.y); }`)
        .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>
        { float a = position.x * uTwist + uPhase; objectNormal.yz = rot2(objectNormal.yz, a); }`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>
        { float a = position.x * uTwist + uPhase; transformed.yz = rot2(transformed.yz, a);
          transformed.y += uBend * sin(position.x * 0.23 + uBendPhase);
          transformed.z += 0.9 * cos(position.x * 0.19 + uBendPhase * 0.7); }`);
    };
    const ribbon = new THREE.Mesh(ribbonGeo, glass);
    ribbon.position.z = 3.2; scene.add(ribbon);

    // ---------------- layout ----------------
    let W = 1, H = 1, visW = 1, visH = 1;
    function drawHeadline() {
      const c = CTX[ctx];
      tc.width = Math.round(W * DPR); tc.height = Math.round(H * DPR);
      tg.fillStyle = c.bg; tg.fillRect(0, 0, tc.width, tc.height);
      tg.__ink = c.ink; tg.fillStyle = c.ink;
      c.draw(tg, tc.width, tc.height);
      tex.needsUpdate = true;
    }
    function resize({ w, h }) {
      W = w; H = h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
      visH = 2 * D * Math.tan((camera.fov * Math.PI / 180) / 2); visW = visH * camera.aspect;
      plane.scale.set(visW, visH, 1); drawHeadline();
    }
    function applyCtx() {
      const c = CTX[ctx]; stage.dataset.ctx = c.key;
      stage.style.setProperty("--ink", c.ink); stage.style.setProperty("--sub", c.sub); stage.style.setProperty("--bg", c.bg);
      $(".top .a").textContent = c.top[0]; $(".top .b").textContent = c.top[1];
      $(".foot .a").textContent = c.foot[0]; $(".foot .b").textContent = c.foot[1];
      $(".vh").textContent = c.key === "poster" ? "Nordlys, 12–14 March, Bergen" : c.key === "editorial" ? "Chapter 3: The salt road home" : "Films for things you can hold.";
      glass.attenuationColor.set(c.tint);
      drawHeadline();
    }
    api.onResize(resize); resize(api.size()); applyCtx();

    // ---------------- input + loop ----------------
    let pT = 0, pS = 0, mx = 0, my = 0, mxS = 0, myS = 0, vel = 0, lastP = 0;
    api.on(stage, "pointermove", (e) => { const r = stage.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1; });
    let last = 0, t0 = -1;
    api.loop((t) => {
      if (t0 < 0) t0 = t; const dt = Math.min(0.05, t - (last || t)); last = t; const tt = t - t0;
      const max = scroller.scrollHeight - scroller.clientHeight; pT = max > 0 ? scroller.scrollTop / max : 0;
      pS = R ? pT : pS + (pT - pS) * (1 - Math.exp(-dt * 5));
      const v = (pS - lastP) / Math.max(dt, 1e-3); lastP = pS; vel += (v - vel) * (1 - Math.exp(-dt * 8));
      mxS += (mx - mxS) * (1 - Math.exp(-dt * 2.5)); myS += (my - myS) * (1 - Math.exp(-dt * 2.5));
      const idle = R ? 0 : 1;
      // the scroll pushes the ribbon down through the lines; it idles on a slow path of its own
      const yTop = visH * 0.3, yBot = -visH * 0.32;
      const y = yTop + (yBot - yTop) * pS + idle * Math.sin(tt * 0.35) * visH * 0.035 - myS * visH * 0.05;
      ribbon.position.set(mxS * visW * 0.04, y, 3.2);
      ribbon.rotation.z = -0.16 + idle * Math.sin(tt * 0.21) * 0.05 + mxS * 0.06;
      U.uPhase.value = tt * 0.25 * idle + pS * 5.0;
      U.uBendPhase.value = tt * 0.18 * idle + pS * 2.2;
      U.uTwist.value = 0.2 + Math.min(0.25, Math.abs(vel) * 0.25);
      renderer.render(scene, camera);
    });
    return () => { ribbonGeo.dispose(); glass.dispose(); tex.dispose(); plane.geometry.dispose(); plane.material.dispose(); envRT.dispose(); pmrem.dispose(); };
  },
});
