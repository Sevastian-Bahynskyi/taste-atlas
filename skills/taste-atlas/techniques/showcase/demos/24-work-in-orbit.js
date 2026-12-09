/* 24 · Content moves through space — a portfolio index on a helix you scroll and drag through.
   Reference: 6G Studio (work orbiting a falling figure in a helix), Phantom (an infinite wall of work you drag
   with inertia), Outpace (cards bent on a curved wall), Mont-Fort (one continuous move through space).
   What makes the references feel crafted:
   1. The index itself is the place: every project is a real cover on a 3D path, near ones large and sharp,
      far ones receding and fading, and input maps 1:1 to travel with inertia when you let go.
   2. Covers are real work in many media (posters, product renders, interface shots) at their own ratios,
      never uniform colour boxes; captions and nav stay tiny so the work carries the page.
   3. Speed is visible: cards lean and stretch with velocity and settle when you stop (the owner's "velocity
      gallery"), and focus snaps to one card that opens to detail without a cut.
   Build: one three.js renderer; product covers are rendered with physical materials into render targets,
   posters and interface shots are drawn on canvas; cards are cylinder patches with a shader for rounded
   corners, depth fade, velocity shear and flattening when a card opens. */
DEMOS.push({
  id: "work-in-orbit", group: "Web storytelling", title: "Content moves through space",
  idea: "The index is a place: projects orbit on a helix you scroll or drag with inertia, cards lean with speed, focus snaps to one and it opens to detail without a cut.",
  contexts: ["portfolio", "product catalogue", "event lineup", "team or speakers", "app or template gallery"],
  refs: [{ name: "6G Studio", url: "https://6g-studio.com/" }, { name: "Phantom", url: "https://phantom.land/" }, { name: "Outpace Studios", url: "https://outpacestudios.com/" }, { name: "Montfort", url: "https://mont-fort.com/" }],
  tech: "three.js helix of curved card meshes (custom shader), covers from render targets (physical materials) and canvas; drag + wheel with inertia and snap",
  libs: ["three"],
  async mount(stage, api) {
    const THREE = await api.three();
    const { RoomEnvironment } = await api.addon("environments/RoomEnvironment.js");
    const { RoundedBoxGeometry } = await api.addon("geometries/RoundedBoxGeometry.js");
    try { await Promise.race([Promise.all(["700 100px Archivo", "600 100px 'Playfair Display'", "700 100px 'Bricolage Grotesque'", "500 14px 'Inter Tight'", "600 14px 'Inter Tight'", "500 14px 'Geist Mono'"].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 1500))]); } catch (e) {}
    const R = api.reduced;
    const BG = "#f1f1ef";

    // ---------------- content ----------------
    // kind: render:<object>:<bg>:<body> | poster:<layout>:... | ui:<layout>
    const CTX = [
      { key: "portfolio", label: "Portfolio", head: ["Field Office", "Selected work 2023–2026"], cta: "Open case study", items: [
        { t: "Tarn 600 launch", s: "Tarn · Launch film", y: "2026", r: "p", cover: { k: "render", o: "bottle", bg: "#e2542a", c: "#ee5a2a" }, d: "A colour story for a steel bottle: five worlds, one object, shot entirely in CG." },
        { t: "Halde 35 product site", s: "Halde Optik · Web", y: "2026", r: "l", cover: { k: "ui", l: "web", acc: "#e8571f", bg: "#e1e2e0", ink: "#151517", h: "Halde 35 f/1.4", sub: "Nine elements in seven groups." }, d: "A scroll-built product page where the lens comes apart part by part." },
        { t: "Nordlys identity", s: "Nordlys Sound Week · Brand", y: "2025", r: "p", cover: { k: "poster", l: "stack", bg: "#c33127", ink: "#f7efe4", words: ["NORD", "LYS"], meta: ["12—14.03.27", "Bergen"] }, d: "A condensed wordmark that stretches across posters, wristbands and stage screens." },
        { t: "Mora ceramics catalogue", s: "Mora · Art direction", y: "2025", r: "p", cover: { k: "render", o: "vase", bg: "#d9cfc0", c: "#3c5a4a" }, d: "Forty glazes photographed on one grey and one clay backdrop." },
        { t: "Kvist onboarding", s: "Kvist · Product design", y: "2025", r: "l", cover: { k: "ui", l: "app", acc: "#2f7d4f", bg: "#e7efe6", ink: "#14241a", h: "Plant care, by the week" }, d: "Three screens that get a new plant owner to their first watering reminder." },
        { t: "The Salt Road", s: "Coastline Press · Book cover", y: "2024", r: "p", cover: { k: "poster", l: "book", bg: "#1f3b33", ink: "#e9efe9", words: ["The Salt", "Road"], meta: ["Ingrid Holm", "Coastline Press"] }, d: "A cover set in one serif, with the route drawn as a single line." },
        { t: "Lumen lamp", s: "Lumen · Launch stills", y: "2024", r: "p", cover: { k: "render", o: "lamp", bg: "#1d2230", c: "#e9e4da" }, d: "A dusk-to-night sequence for a mushroom lamp, lit only by itself." },
        { t: "Ostra radio", s: "Ostra · Industrial design", y: "2024", r: "l", cover: { k: "render", o: "radio", bg: "#b9c4c9", c: "#f2efe8" }, d: "A kitchen radio with one dial and a fabric front." },
        { t: "Periphery LP", s: "Periphery Records · Sleeve", y: "2023", r: "p", cover: { k: "render", o: "record", bg: "#e9e2d2", c: "#d43f2e" }, d: "A sleeve and label system for a small ambient label." },
        { t: "Atlas Bank dashboard", s: "Atlas · Product design", y: "2023", r: "l", cover: { k: "ui", l: "dash", acc: "#7fd1a8", bg: "#101413", ink: "#e9f1ec", h: "Cash flow" }, d: "A weekly view of cash in and out for small shops." },
        { t: "Fjell 26", s: "Fjell Festival · Poster", y: "2023", r: "p", cover: { k: "poster", l: "num", bg: "#e9e54f", ink: "#161616", words: ["26"], meta: ["Fjell", "Folk and fiddle", "Voss, 4–6 July"] }, d: "One number, three weights, printed on every surface of a mountain town." },
        { t: "Brus cola", s: "Brus · Packaging", y: "2023", r: "p", cover: { k: "render", o: "can", bg: "#2b4fd6", c: "#f3f0e6" }, d: "A cola can with a hand-cut label and no added gloss." },
      ] },
      { key: "catalogue", label: "Product catalogue", head: ["Hus & Ting", "Spring catalogue · 12 pieces"], cta: "Add to bag", items: [
        { t: "Mora vase, tall", s: "Stoneware · moss glaze", y: "€84", r: "p", cover: { k: "render", o: "vase", bg: "#d9cfc0", c: "#3c5a4a" }, d: "Thrown by hand, 31 cm tall. Every glaze pools a little differently." },
        { t: "Tarn 600 bottle", s: "Steel · ember", y: "€38", r: "p", cover: { k: "render", o: "bottle", bg: "#e2542a", c: "#ee5a2a" }, d: "Keeps coffee hot for 12 hours and water cold for 24." },
        { t: "Lumen table lamp", s: "Opal glass · oak", y: "€210", r: "p", cover: { k: "render", o: "lamp", bg: "#1d2230", c: "#e9e4da" }, d: "Dimmable, 2700 K, with a cloth cord." },
        { t: "Ostra radio", s: "DAB+ · linen front", y: "€169", r: "l", cover: { k: "render", o: "radio", bg: "#b9c4c9", c: "#f2efe8" }, d: "One dial for stations, one for volume. That is all." },
        { t: "Cup and saucer", s: "Porcelain · set of 2", y: "€46", r: "l", cover: { k: "render", o: "cup", bg: "#c9d6e6", c: "#f4f2ec" }, d: "A 200 ml cup with a saucer that fits a biscuit." },
        { t: "Salt Road print", s: "Giclée · 50 × 70 cm", y: "€60", r: "p", cover: { k: "poster", l: "book", bg: "#1f3b33", ink: "#e9efe9", words: ["The Salt", "Road"], meta: ["Ingrid Holm", "Signed print"] }, d: "Printed on 310 g cotton rag, signed by the illustrator." },
        { t: "Periphery LP", s: "180 g vinyl", y: "€28", r: "p", cover: { k: "render", o: "record", bg: "#e9e2d2", c: "#d43f2e" }, d: "Eight ambient pieces recorded in a boathouse." },
        { t: "Brus cola, 12-pack", s: "330 ml cans", y: "€18", r: "p", cover: { k: "render", o: "can", bg: "#2b4fd6", c: "#f3f0e6" }, d: "Less sugar, more lime. Brewed in Aarhus." },
        { t: "Nordlys poster", s: "Screen print · 3 colours", y: "€45", r: "p", cover: { k: "poster", l: "stack", bg: "#c33127", ink: "#f7efe4", words: ["NORD", "LYS"], meta: ["Limited run", "200 copies"] }, d: "Pulled by hand in an edition of 200." },
        { t: "Kvist plant app", s: "Yearly plan", y: "€24", r: "l", cover: { k: "ui", l: "app", acc: "#2f7d4f", bg: "#e7efe6", ink: "#14241a", h: "Plant care, by the week" }, d: "Watering and repotting reminders for up to 40 plants." },
        { t: "Mora vase, low", s: "Stoneware · clay glaze", y: "€62", r: "p", cover: { k: "render", o: "vase2", bg: "#cfd3cc", c: "#b8643c" }, d: "A wide, low form for short stems." },
        { t: "Fjell 26 print", s: "Riso · A2", y: "€35", r: "p", cover: { k: "poster", l: "num", bg: "#e9e54f", ink: "#161616", words: ["26"], meta: ["Fjell", "Folk and fiddle", "Voss, 4–6 July"] }, d: "Two-colour riso on recycled stock." },
      ] },
      { key: "lineup", label: "Event lineup", head: ["Nordlys Sound Week", "Bergen · 12–14 March 2027"], cta: "Add to my schedule", items: [
        { t: "Saga Lind", s: "Main stage · Fri 21:30", y: "Fri", r: "p", cover: { k: "poster", l: "stack", bg: "#c33127", ink: "#f7efe4", words: ["SAGA", "LIND"], meta: ["Fri 12.03", "Main stage 21:30"] }, d: "Slow-building synth pop, first show with a full string section." },
        { t: "Ostrova", s: "Harbour hall · Fri 19:00", y: "Fri", r: "p", cover: { k: "render", o: "record", bg: "#e9e2d2", c: "#2b4fd6" }, d: "New album, played start to finish." },
        { t: "Northern Static", s: "Boathouse · Fri 23:00", y: "Fri", r: "p", cover: { k: "poster", l: "num", bg: "#16181d", ink: "#e9e54f", words: ["23:00"], meta: ["Northern", "Static", "Boathouse"] }, d: "Modular synths and field recordings from the coast." },
        { t: "Kaja & the Low Tides", s: "Main stage · Sat 20:00", y: "Sat", r: "l", cover: { k: "poster", l: "wide", bg: "#2b4fd6", ink: "#f3f0e6", words: ["Kaja &", "the Low Tides"], meta: ["Sat 13.03", "Main stage 20:00"] }, d: "Six-piece folk band with two fiddles and a pump organ." },
        { t: "Ivo Malek Trio", s: "Church · Sat 17:00", y: "Sat", r: "p", cover: { k: "poster", l: "book", bg: "#1f3b33", ink: "#e9efe9", words: ["Ivo Malek", "Trio"], meta: ["Sat 13.03", "Johanneskirken 17:00"] }, d: "Piano trio, unamplified, in a 19th-century church." },
        { t: "Tørr", s: "Boathouse · Sat 23:30", y: "Sat", r: "p", cover: { k: "poster", l: "stack", bg: "#e9e54f", ink: "#161616", words: ["TØRR"], meta: ["Sat 13.03", "Boathouse 23:30"] }, d: "Dry, fast, loud. Bring earplugs." },
        { t: "Blue Fjord Choir", s: "Church · Sun 12:00", y: "Sun", r: "l", cover: { k: "poster", l: "wide", bg: "#d9cfc0", ink: "#1c2a3a", words: ["Blue Fjord", "Choir"], meta: ["Sun 14.03", "Johanneskirken 12:00"] }, d: "Forty voices, sea shanties rearranged for choir." },
        { t: "Mirelle", s: "Harbour hall · Sun 18:00", y: "Sun", r: "p", cover: { k: "render", o: "record", bg: "#1d2230", c: "#e9e54f" }, d: "Late-night soul from Marseille, first Nordic date." },
        { t: "Halvdan", s: "Main stage · Sun 20:30", y: "Sun", r: "p", cover: { k: "poster", l: "stack", bg: "#ee5a2a", ink: "#fff3ea", words: ["HALV", "DAN"], meta: ["Sun 14.03", "Main stage 20:30"] }, d: "Closing night. Arena-size songs about small towns." },
        { t: "Hvit Støy", s: "Boathouse · Sun 22:00", y: "Sun", r: "p", cover: { k: "poster", l: "num", bg: "#f2efe8", ink: "#c33127", words: ["22:00"], meta: ["Hvit", "Støy", "Boathouse"] }, d: "Noise rock trio, last show before a long break." },
        { t: "Festival app", s: "Plan your three days", y: "App", r: "l", cover: { k: "ui", l: "app", acc: "#c33127", bg: "#f3e9e4", ink: "#2a1410", h: "Your Nordlys schedule" }, d: "Save acts, get a nudge 15 minutes before they start." },
        { t: "Day passes", s: "From NOK 690", y: "Tickets", r: "l", cover: { k: "ui", l: "web", acc: "#c33127", bg: "#f2efe8", ink: "#1a1a1a", h: "Nordlys 2027", sub: "Day passes from NOK 690." }, d: "Day and three-day passes, with harbour ferry included." },
      ] },
    ];
    let ctx = 0;
    const N = 12;

    // ---------------- DOM ----------------
    stage.innerHTML = `
      <canvas class="gl" aria-hidden="true"></canvas>
      <header class="head"><b class="h1"></b><span class="h2"></span></header>
      <nav class="index" aria-label="Index"><ol></ol></nav>
      <div class="count" aria-hidden="true"><span class="n">01</span><span class="of">/12</span></div>
      <div class="hint">Scroll or drag · click a card to open</div>
      <aside class="detail" aria-hidden="true">
        <p class="meta"></p><h2 class="title"></h2><p class="desc"></p>
        <div class="acts"><button type="button" class="primary"></button><button type="button" class="close">Close</button></div>
      </aside>`;
    const $ = (s) => stage.querySelector(s);
    const ol = $(".index ol"), detail = $(".detail");
    const { el: scroller, content } = api.scroller("wo-scroll");
    content.style.height = "900%";
    const seg = document.createElement("div"); seg.className = "seg"; seg.setAttribute("role", "group"); seg.setAttribute("aria-label", "Context");
    CTX.forEach((c, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = c.label; b.setAttribute("aria-pressed", String(i === 0));
      b.addEventListener("click", () => { if (ctx === i) return; ctx = i; seg.querySelectorAll("button").forEach((x, j) => x.setAttribute("aria-pressed", String(j === i))); closeDetail(); applyCtx(); }); seg.append(b); });
    stage.append(seg);

    // ---------------- renderer ----------------
    const canvas = $(".gl");
    const renderer = api.gl(new THREE.WebGLRenderer({ canvas, antialias: true }));
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.toneMapping = THREE.NeutralToneMapping;
    const scene = new THREE.Scene(); scene.background = new THREE.Color(BG);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    const own = []; const T = (x) => { own.push(x); return x; };

    // ---------------- product renders into textures ----------------
    const studio = new THREE.Scene(); studio.environment = envRT.texture; studio.environmentIntensity = 0.7;
    const sKey = new THREE.DirectionalLight("#fff5ea", 2.4); sKey.position.set(-3, 5, 4); studio.add(sKey);
    const sRim = new THREE.DirectionalLight("#ffffff", 2.0); sRim.position.set(4, 2, -3); studio.add(sRim);
    const sCam = new THREE.PerspectiveCamera(28, 4 / 5, 0.1, 50);
    const V2 = (r, y) => new THREE.Vector2(r, y);
    const shadowTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(0,0,0,.45)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return T(new THREE.CanvasTexture(c)); })();
    function lathe(pts, segs = 128) { const g = T(new THREE.LatheGeometry(pts, segs)); g.computeVertexNormals(); return g; }
    const phys = (o) => T(new THREE.MeshPhysicalMaterial(o));
    function buildObject(kind, col) {
      const g = new THREE.Group(); const m = (geo, mat) => { const x = new THREE.Mesh(geo, mat); g.add(x); return x; };
      if (kind === "bottle") {
        const pts = [V2(0, 0), V2(0.86, 0), V2(1, 0.15)]; for (let i = 1; i <= 12; i++) pts.push(V2(1, 0.15 + i * 0.26)); for (let i = 1; i <= 8; i++) { const a = i / 8 * Math.PI / 2; pts.push(V2(1 - (1 - Math.cos(a)) * 0.2, 3.27 + Math.sin(a) * 0.4)); } pts.push(V2(0.8, 3.72));
        const coat = phys({ color: col, roughness: 0.55, clearcoat: 0.2, clearcoatRoughness: 0.5 });
        m(lathe(pts), coat); m(lathe([V2(0.8, 3.72), V2(0.81, 3.76), V2(0.81, 4.02), V2(0.76, 4.06)]), phys({ color: "#c2c5c9", metalness: 1, roughness: 0.24 }));
        const cp = [V2(0, 4.06), V2(0.84, 4.07), V2(0.85, 4.84), V2(0.8, 4.95), V2(0, 4.97)]; m(lathe(cp), coat);
        g.rotation.z = -0.35; g.position.y = -2.4; return { g, h: 5.4 };
      }
      if (kind === "vase" || kind === "vase2") {
        const pts = []; const tall = kind === "vase";
        for (let i = 0; i <= 30; i++) { const t = i / 30; const y = t * (tall ? 4.2 : 2.4); const r = tall ? 0.55 + 0.75 * Math.sin(Math.PI * Math.min(1, t * 1.25)) * (1 - t * 0.35) + (t > 0.82 ? (t - 0.82) * 1.4 : 0) : 1.2 + 0.5 * Math.sin(Math.PI * t * 0.9) - t * 0.7; pts.push(V2(Math.max(0.2, r), y)); }
        const top = pts[pts.length - 1]; pts.push(V2(top.x - 0.08, top.y), V2(top.x - 0.1, top.y - 0.6));
        m(lathe(pts, 160), phys({ color: col, roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.15 }));
        g.position.y = tall ? -2.1 : -1.2; return { g, h: tall ? 4.8 : 3.2 };
      }
      if (kind === "lamp") {
        const shade = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI / 2; shade.push(V2(Math.sin(a) * 1.5 + 0.001, 2.6 + Math.cos(a) * 1.15)); } shade.push(V2(1.48, 2.55), V2(0.2, 2.6));
        m(lathe(shade), phys({ color: col, roughness: 0.35, transmission: 0.0, emissive: new THREE.Color("#ffcf8a"), emissiveIntensity: 0.55 }));
        m(lathe([V2(0.12, 0.2), V2(0.12, 2.6)]), phys({ color: "#c79a62", roughness: 0.5 }));
        m(lathe([V2(0, 0), V2(0.85, 0), V2(0.9, 0.08), V2(0.85, 0.22), V2(0, 0.24)]), phys({ color: col, roughness: 0.35 }));
        const glow = new THREE.PointLight("#ffcf8a", 12, 8); glow.position.set(0, 2.2, 0); g.add(glow);
        g.position.y = -1.9; return { g, h: 4.4 };
      }
      if (kind === "radio") {
        const body = m(T(new RoundedBoxGeometry(3.4, 2.2, 1.4, 6, 0.28)), phys({ color: col, roughness: 0.45, clearcoat: 0.3 }));
        const grille = m(T(new RoundedBoxGeometry(1.9, 1.6, 0.1, 4, 0.08)), phys({ color: "#8e8a82", roughness: 1, sheen: 1, sheenColor: new THREE.Color("#cfcac0"), sheenRoughness: 0.9 }));
        grille.position.set(-0.55, 0, 0.68);
        const knob = m(T(new THREE.CylinderGeometry(0.36, 0.38, 0.28, 64)), phys({ color: "#2b2b2b", roughness: 0.4, metalness: 0.2 })); knob.rotation.x = Math.PI / 2; knob.position.set(1.05, 0.2, 0.78);
        const knob2 = m(T(new THREE.CylinderGeometry(0.2, 0.22, 0.2, 48)), phys({ color: "#e8571f", roughness: 0.45 })); knob2.rotation.x = Math.PI / 2; knob2.position.set(1.05, -0.55, 0.74);
        g.rotation.y = -0.45; g.rotation.x = 0.08; return { g, h: 3.2, land: true };
      }
      if (kind === "record") {
        const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d");
        x.fillStyle = "#111"; x.fillRect(0, 0, 512, 512); for (let r = 250; r > 90; r -= 2.2) { x.strokeStyle = `rgba(255,255,255,${0.02 + Math.random() * 0.05})`; x.beginPath(); x.arc(256, 256, r, 0, 7); x.stroke(); }
        x.fillStyle = col; x.beginPath(); x.arc(256, 256, 86, 0, 7); x.fill(); x.fillStyle = "#111"; x.beginPath(); x.arc(256, 256, 7, 0, 7); x.fill();
        x.fillStyle = "rgba(0,0,0,.75)"; x.font = "600 18px 'Inter Tight'"; x.textAlign = "center"; x.fillText("PERIPHERY", 256, 236); x.font = "500 12px 'Inter Tight'"; x.fillText("SIDE A · 33⅓", 256, 290);
        const tex = T(new THREE.CanvasTexture(c)); tex.colorSpace = THREE.SRGBColorSpace;
        const disc = m(T(new THREE.CylinderGeometry(2.1, 2.1, 0.05, 128)), [phys({ color: "#111", roughness: 0.35 }), phys({ map: tex, roughness: 0.28, clearcoat: 0.6 }), phys({ map: tex, roughness: 0.3 })]);
        disc.rotation.x = 1.05; disc.rotation.z = 0.25;
        const sleeve = m(T(new RoundedBoxGeometry(4.3, 4.3, 0.06, 2, 0.02)), phys({ color: col, roughness: 0.8 })); sleeve.position.set(-0.9, 0.4, -1.4); sleeve.rotation.set(-0.12, 0.25, 0.05);
        return { g, h: 5.6 };
      }
      if (kind === "can") {
        const c = document.createElement("canvas"); c.width = 1024; c.height = 512; const x = c.getContext("2d");
        x.fillStyle = col; x.fillRect(0, 0, 1024, 512); x.fillStyle = "#2b4fd6"; x.font = "700 170px 'Bricolage Grotesque'"; x.textAlign = "center"; x.fillText("brus", 256, 300);
        x.font = "600 30px 'Inter Tight'"; x.fillText("COLA · 330 ml", 256, 360); x.fillStyle = "#e8571f"; x.fillRect(0, 430, 1024, 26);
        const tex = T(new THREE.CanvasTexture(c)); tex.colorSpace = THREE.SRGBColorSpace;
        const alu = phys({ color: "#d9dbde", metalness: 1, roughness: 0.25 });
        m(T(new THREE.CylinderGeometry(1, 1, 3.2, 96, 1, true)), phys({ map: tex, roughness: 0.3, clearcoat: 0.8, metalness: 0.1 }));
        const top = m(lathe([V2(0, 1.72), V2(0.82, 1.72), V2(0.9, 1.78), V2(0.94, 1.7), V2(1, 1.6)]), alu);
        const bot = m(lathe([V2(1, -1.6), V2(0.9, -1.72), V2(0, -1.66)]), alu);
        g.rotation.z = 0.18; g.rotation.y = -1.3; return { g, h: 4.6 };
      }
      if (kind === "cup") {
        const pts = [V2(0, 0.06), V2(0.55, 0.06), V2(0.6, 0)]; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(V2(0.62 + t * 0.48 + Math.sin(t * 3) * 0.04, t * 1.25)); } pts.push(V2(1.06, 1.28), V2(1.0, 1.2), V2(0.6, 0.2), V2(0, 0.2));
        const porc = phys({ color: col, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08 });
        const cup = m(lathe(pts, 128), porc); cup.position.y = 0.12;
        const handle = m(T(new THREE.TorusGeometry(0.36, 0.08, 20, 48, Math.PI * 1.3)), porc); handle.position.set(1.12, 0.78, 0); handle.rotation.z = -Math.PI * 0.65;
        m(lathe([V2(0, 0), V2(1.7, 0), V2(1.85, 0.12), V2(1.8, 0.16), V2(0.7, 0.1), V2(0, 0.12)], 128), porc);
        const tea = m(T(new THREE.CircleGeometry(0.98, 64)), phys({ color: "#6b3a1c", roughness: 0.05 })); tea.rotation.x = -Math.PI / 2; tea.position.y = 1.2;
        g.rotation.x = 0.35; g.position.y = -0.5; return { g, h: 3.0, land: true };
      }
      return { g, h: 4 };
    }
    const renderCache = new Map();
    function renderCover(spec, land) {
      const key = spec.o + spec.bg + spec.c + land; if (renderCache.has(key)) return renderCache.get(key);
      const w = land ? 800 : 560, h = land ? 500 : 700;
      const rt = T(new THREE.WebGLRenderTarget(w, h, { samples: 4, colorSpace: THREE.SRGBColorSpace }));
      studio.background = new THREE.Color(spec.bg);
      const { g, h: oh } = buildObject(spec.o, spec.c);
      studio.add(g);
      const sh = new THREE.Mesh(T(new THREE.PlaneGeometry(6, 3)), T(new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: spec.o === "lamp" ? 0.2 : 0.6 })));
      sh.rotation.x = -Math.PI / 2; sh.position.y = spec.o === "can" ? -1.9 : spec.o === "radio" ? -1.15 : spec.o === "cup" ? -0.55 : spec.o === "record" ? -2.3 : -2.25; studio.add(sh);
      sCam.aspect = w / h; sCam.updateProjectionMatrix();
      const dist = (oh * 0.5) / Math.tan(14 * Math.PI / 180) * (land ? 1.0 : 1.12);
      sCam.position.set(0, 0.6, dist); sCam.lookAt(0, 0, 0);
      renderer.setRenderTarget(rt); renderer.render(studio, sCam); renderer.setRenderTarget(null);
      studio.remove(g); studio.remove(sh);
      g.traverse((o) => { if (o.isLight) o.dispose?.(); });
      renderCache.set(key, rt.texture); return rt.texture;
    }

    // ---------------- canvas covers ----------------
    function canvasCover(spec, land) {
      const w = land ? 800 : 560, h = land ? 500 : 700;
      const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d");
      g.fillStyle = spec.bg; g.fillRect(0, 0, w, h);
      const ink = spec.ink;
      const fit = (txt, font, maxW, maxS) => { g.font = font(100); const mw = g.measureText(txt).width; return Math.min(maxS, 100 * maxW / mw); };
      if (spec.k === "poster") {
        g.fillStyle = ink; g.textBaseline = "alphabetic";
        if (spec.l === "stack") {
          const f = (s) => `700 ${s}px 'Bricolage Grotesque'`; let y = h * 0.1;
          spec.words.forEach((wd) => { const s = fit(wd, f, w * 0.88, h * 0.42); g.font = f(s); g.letterSpacing = (-0.03 * s) + "px"; y += s * 0.86; g.fillText(wd, w * 0.06, y); });
          g.letterSpacing = "0px"; g.font = "500 22px 'Inter Tight'"; g.fillRect(w * 0.06, h * 0.86, w * 0.88, 2);
          g.fillText(spec.meta[0], w * 0.06, h * 0.92); g.textAlign = "right"; g.fillText(spec.meta[1], w * 0.94, h * 0.92); g.textAlign = "left";
        } else if (spec.l === "book") {
          g.font = "500 20px 'Inter Tight'"; g.fillText(spec.meta[0], w * 0.08, h * 0.1);
          const f = (s) => `600 ${s}px 'Playfair Display'`; const s = Math.min(...spec.words.map((wd) => fit(wd, f, w * 0.84, 140)));
          g.font = f(s); spec.words.forEach((wd, i) => g.fillText(wd, w * 0.08, h * 0.62 + i * s * 1.0));
          g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.moveTo(w * 0.08, h * 0.34); g.bezierCurveTo(w * 0.35, h * 0.18, w * 0.55, h * 0.48, w * 0.92, h * 0.26); g.stroke();
          g.beginPath(); g.arc(w * 0.92, h * 0.26, 6, 0, 7); g.fill(); g.font = "500 18px 'Inter Tight'"; g.fillText(spec.meta[1], w * 0.08, h * 0.93);
        } else if (spec.l === "num") {
          const f = (s) => `700 ${s}px Archivo`; const s = fit(spec.words[0], f, w * 0.9, h * 0.62); g.font = f(s); g.letterSpacing = (-0.04 * s) + "px";
          g.fillText(spec.words[0], w * 0.04, h * 0.66); g.letterSpacing = "0px";
          g.font = "600 30px 'Inter Tight'"; g.fillText(spec.meta[0], w * 0.06, h * 0.8); g.font = "500 22px 'Inter Tight'"; g.fillText(spec.meta[1], w * 0.06, h * 0.85); g.fillText(spec.meta[2], w * 0.06, h * 0.9);
          g.fillRect(w * 0.06, h * 0.08, 40, 40);
        } else if (spec.l === "wide") {
          const f = (s) => `700 ${s}px 'Bricolage Grotesque'`; const s = Math.min(...spec.words.map((wd) => fit(wd, f, w * 0.88, h * 0.3)));
          g.font = f(s); g.letterSpacing = (-0.03 * s) + "px"; spec.words.forEach((wd, i) => g.fillText(wd, w * 0.05, h * 0.42 + i * s * 0.95)); g.letterSpacing = "0px";
          g.font = "500 20px 'Inter Tight'"; g.fillText(spec.meta[0], w * 0.05, h * 0.12); g.textAlign = "right"; g.fillText(spec.meta[1], w * 0.95, h * 0.12); g.textAlign = "left";
        }
      } else if (spec.k === "ui") {
        const acc = spec.acc, R2 = (x, y, ww, hh, r, col) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, ww, hh, r); g.fill(); };
        if (spec.l === "web") {
          g.fillStyle = ink; g.font = "600 16px 'Inter Tight'"; g.fillText(spec.h.split(" ")[0], 40, 44);
          g.font = "500 13px 'Inter Tight'"; g.globalAlpha = 0.6; ["Lens", "Craft", "Service"].forEach((t, i) => g.fillText(t, w - 230 + i * 64, 44)); g.globalAlpha = 1;
          g.font = "500 54px Archivo"; g.fillText(spec.h, 40, 210); g.font = "400 18px 'Inter Tight'"; g.globalAlpha = 0.7; g.fillText(spec.sub, 40, 246); g.globalAlpha = 1;
          R2(40, 280, 170, 44, 22, ink); g.fillStyle = spec.bg; g.font = "600 14px 'Inter Tight'"; g.fillText("Reserve", 96, 307);
          // product silhouette block: a lens seen from the front
          const cx = w * 0.74, cy = h * 0.58; [150, 132, 104, 80].forEach((r, i) => { g.fillStyle = ["#141416", "#2a2b2e", "#1b2b2a", "#30515a"][i]; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); });
          const gr = g.createRadialGradient(cx - 30, cy - 30, 4, cx, cy, 80); gr.addColorStop(0, "rgba(255,255,255,.55)"); gr.addColorStop(0.3, "rgba(160,120,220,.18)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 80, 0, 7); g.fill();
          g.fillStyle = acc; g.beginPath(); g.arc(cx + 112, cy - 100, 5, 0, 7); g.fill();
          g.fillStyle = ink; g.globalAlpha = 0.5; g.font = "500 12px 'Geist Mono'"; g.fillText("01/06", 40, h - 36); g.globalAlpha = 1;
        } else if (spec.l === "app") {
          const sw = 200, sh = 400, gap = 34, x0 = (w - (sw * 3 + gap * 2)) / 2, y0 = (h - sh) / 2 + 10;
          for (let i = 0; i < 3; i++) {
            const x = x0 + i * (sw + gap); g.save(); g.shadowColor = "rgba(0,0,0,.12)"; g.shadowBlur = 24; g.shadowOffsetY = 8; R2(x, y0, sw, sh, 22, "#fbfbf8"); g.restore();
            g.fillStyle = ink; g.font = "600 11px 'Inter Tight'"; g.fillText("9:41", x + 16, y0 + 22);
            if (i === 0) { g.font = "600 22px 'Inter Tight'"; wrap(spec.h, x + 16, y0 + 80, sw - 32, 26); R2(x + 16, y0 + 150, sw - 32, 120, 14, acc + "22"); g.fillStyle = acc; g.beginPath(); g.ellipse(x + sw / 2, y0 + 220, 26, 40, 0.3, 0, 7); g.fill(); R2(x + 16, y0 + sh - 60, sw - 32, 40, 20, acc); g.fillStyle = "#fff"; g.font = "600 13px 'Inter Tight'"; g.fillText("Add a plant", x + 58, y0 + sh - 35); }
            if (i === 1) { g.font = "600 16px 'Inter Tight'"; g.fillText("This week", x + 16, y0 + 60); ["Monstera", "Fiddle fig", "Pilea", "Snake plant"].forEach((t, k) => { R2(x + 16, y0 + 80 + k * 64, sw - 32, 54, 12, "#f0f2ee"); g.fillStyle = acc; g.beginPath(); g.arc(x + 40, y0 + 107 + k * 64, 12, 0, 7); g.fill(); g.fillStyle = ink; g.font = "500 13px 'Inter Tight'"; g.fillText(t, x + 62, y0 + 104 + k * 64); g.globalAlpha = 0.55; g.font = "400 11px 'Inter Tight'"; g.fillText(["Water today", "In 2 days", "Repot in May", "Every 3 weeks"][k], x + 62, y0 + 120 + k * 64); g.globalAlpha = 1; }); }
            if (i === 2) { g.font = "600 16px 'Inter Tight'"; g.fillText("Done", x + 16, y0 + 60); g.strokeStyle = acc; g.lineWidth = 8; g.lineCap = "round"; g.beginPath(); g.arc(x + sw / 2, y0 + 170, 56, -Math.PI / 2, Math.PI * 1.1); g.stroke(); g.fillStyle = ink; g.font = "700 30px 'Inter Tight'"; g.textAlign = "center"; g.fillText("4/5", x + sw / 2, y0 + 181); g.font = "400 12px 'Inter Tight'"; g.fillText("plants watered", x + sw / 2, y0 + 260); g.textAlign = "left"; }
          }
        } else if (spec.l === "dash") {
          g.fillStyle = ink; g.font = "600 16px 'Inter Tight'"; g.fillText("Atlas", 36, 44); g.globalAlpha = 0.5; g.font = "500 13px 'Inter Tight'"; g.fillText("Week 9 · Bakeriet Nord", 110, 44); g.globalAlpha = 1;
          g.font = "500 15px 'Inter Tight'"; g.fillText(spec.h, 36, 104); g.font = "600 46px 'Inter Tight'"; g.fillText("+ kr 18 240", 36, 156);
          g.globalAlpha = 0.5; g.font = "500 13px 'Inter Tight'"; g.fillText("vs kr 14 900 last week", 36, 182); g.globalAlpha = 1;
          const cx0 = 36, cy0 = 230, cw = w - 72, ch = 200; g.strokeStyle = "rgba(255,255,255,.08)"; g.lineWidth = 1; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(cx0, cy0 + i * 50); g.lineTo(cx0 + cw, cy0 + i * 50); g.stroke(); }
          const pts = [0.62, 0.55, 0.58, 0.42, 0.47, 0.33, 0.36, 0.22, 0.27, 0.18]; g.strokeStyle = acc; g.lineWidth = 3; g.beginPath(); pts.forEach((p, i) => { const x = cx0 + i * cw / (pts.length - 1), y = cy0 + p * ch; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
          const gr = g.createLinearGradient(0, cy0, 0, cy0 + ch); gr.addColorStop(0, acc + "44"); gr.addColorStop(1, acc + "00"); g.lineTo(cx0 + cw, cy0 + ch); g.lineTo(cx0, cy0 + ch); g.fillStyle = gr; g.fill();
          g.fillStyle = ink; g.globalAlpha = 0.45; g.font = "500 11px 'Geist Mono'"; ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].forEach((d, i) => g.fillText(d, cx0 + i * cw / 6 - 8, cy0 + ch + 24)); g.globalAlpha = 1;
        }
      }
      function wrap(text, x, y, maxW, lh) { const ws = text.split(" "); let line = ""; for (const wd of ws) { const t = line ? line + " " + wd : wd; if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y); y += lh; line = wd; } else line = t; } g.fillText(line, x, y); }
      const tex = T(new THREE.CanvasTexture(c)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
    }

    // ---------------- cards on a helix ----------------
    const RAD = 6.6, STEP = (Math.PI * 2) / 7, PITCH = 0.9;
    const helix = new THREE.Group(); scene.add(helix);
    const cardVert = `
      uniform float uFlat, uVel, uR; varying vec2 vUv; varying float vD;
      void main(){
        vec3 p = position; float th = atan(p.x, p.z);
        p = mix(p, vec3(uR * th, p.y, uR), uFlat);
        p.y += uVel * (p.x) * 0.12;         // lean with speed
        p.y *= 1.0 + abs(uVel) * 0.06;      // and stretch a little
        vUv = uv; vec4 mv = modelViewMatrix * vec4(p, 1.0); vD = -mv.z; gl_Position = projectionMatrix * mv; }`;
    const cardFrag = `
      uniform sampler2D map; uniform float uAspect, uFade, uDim; uniform vec3 uBg, uBack; varying vec2 vUv; varying float vD;
      void main(){
        vec2 q = (vUv - 0.5) * vec2(uAspect, 1.0); vec2 b = vec2(uAspect, 1.0) * 0.5 - 0.035; float r = 0.035;
        vec2 k = abs(q) - b; float d = length(max(k, 0.0)) + min(max(k.x, k.y), 0.0) - r; float aa = max(fwidth(d), 1e-4); float a = 1.0 - smoothstep(-aa, aa, d);
        if (a < 0.01) discard;
        vec3 col = gl_FrontFacing ? texture2D(map, vUv).rgb : mix(texture2D(map, vec2(1.0 - vUv.x, vUv.y)).rgb, uBack, 0.35);
        col = mix(col, uBg, uFade); col = mix(col, uBg, uDim);
        gl_FragColor = vec4(col, a);
        #include <colorspace_fragment>
      }`;
    const bgLin = new THREE.Color(BG); // colour uniforms are linear in three's pipeline
    const cards = [];
    for (let i = 0; i < N; i++) {
      const mat = T(new THREE.ShaderMaterial({ vertexShader: cardVert, fragmentShader: cardFrag, transparent: true, side: THREE.DoubleSide,
        uniforms: { map: { value: null }, uAspect: { value: 0.8 }, uFade: { value: 0 }, uDim: { value: 0 }, uFlat: { value: 0 }, uVel: { value: 0 }, uR: { value: RAD },
          uBg: { value: bgLin }, uBack: { value: new THREE.Color("#dedcd6") } } }));
      const mesh = new THREE.Mesh(undefined, mat); mesh.userData.i = i; helix.add(mesh); cards.push({ mesh, mat, geoKey: "" });
    }
    const geoCache = {}, coverCache = new Map();
    function cardGeo(land) {
      const k = land ? "l" : "p"; if (geoCache[k]) return geoCache[k];
      const w = land ? 5.0 : 3.3, h = land ? 3.12 : 4.12;
      const th = w / RAD; const g = T(new THREE.CylinderGeometry(RAD, RAD, h, 48, 1, true, -th / 2, th));
      return (geoCache[k] = g);
    }

    // ---------------- index + detail ----------------
    function applyCtx() {
      const c = CTX[ctx]; stage.dataset.ctx = c.key;
      $(".h1").textContent = c.head[0]; $(".h2").textContent = c.head[1];
      ol.innerHTML = c.items.map((it, i) => `<li><button type="button" data-i="${i}"><span class="t">${it.t}</span><span class="y">${it.y}</span></button></li>`).join("");
      ol.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { const i = +b.dataset.i; if (Math.round(s) === i && !open) openDetail(); else goTo(i); }));
      c.items.forEach((it, i) => {
        const land = it.r === "l"; const card = cards[i];
        card.mesh.geometry = cardGeo(land);
        card.mat.uniforms.uAspect.value = land ? 5.0 / 3.12 : 3.3 / 4.12;
        const ck = ctx + ":" + i;
        card.mat.uniforms.map.value = it.cover.k === "render" ? renderCover(it.cover, land) : (coverCache.get(ck) || coverCache.set(ck, canvasCover(it.cover, land)).get(ck));
      });
      $(".detail .primary").textContent = c.cta;
      cur = -1;
    }

    // ---------------- motion state ----------------
    let s = 0, sT = 0, vDrag = 0, vel = 0, dragging = false, lastInput = -10, open = 0, openT = 0, cur = -1, suppress = false, focusIdx = 0;
    const maxS = N - 1;
    const setScrollFromS = () => { const max = scroller.scrollHeight - scroller.clientHeight; suppress = true; scroller.scrollTop = (sT / maxS) * max; };
    api.on(scroller, "scroll", () => { if (suppress) { suppress = false; return; } const max = scroller.scrollHeight - scroller.clientHeight; sT = (scroller.scrollTop / max) * maxS; lastInput = performance.now() / 1000; if (openT) closeDetail(); }, { passive: true });
    function goTo(i) { sT = Math.max(0, Math.min(maxS, i)); lastInput = -10; setScrollFromS(); }
    // drag (pointer on the scroller layer); horizontal and vertical both travel
    let px = 0, py = 0, downAt = 0, moved = 0;
    api.on(scroller, "pointerdown", (e) => { if (e.button !== 0) return; dragging = true; moved = 0; px = e.clientX; py = e.clientY; downAt = performance.now(); vDrag = 0; scroller.setPointerCapture(e.pointerId); });
    api.on(scroller, "pointermove", (e) => {
      const r = stage.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1;
      if (!dragging) return; const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      const ds = -(dx * 0.0062 + dy * 0.005); sT = Math.max(-0.4, Math.min(maxS + 0.4, sT + ds)); vDrag = vDrag * 0.6 + (ds / 0.016) * 0.4; lastInput = performance.now() / 1000; setScrollFromS();
      if (openT && moved > 6) closeDetail();
    });
    const endDrag = (e) => { if (!dragging) return; dragging = false; lastInput = performance.now() / 1000;
      if (moved < 6 && performance.now() - downAt < 400) clickAt(e.clientX, e.clientY); };
    api.on(scroller, "pointerup", endDrag); api.on(scroller, "pointercancel", () => { dragging = false; });
    api.on(window, "keydown", (e) => { if (e.key === "Escape" && openT) closeDetail(); if (e.key === "ArrowRight" || e.key === "ArrowDown") { if (!e.target.closest?.("textarea,input")) goTo(Math.round(sT) + 1); } if (e.key === "ArrowLeft" || e.key === "ArrowUp") { if (!e.target.closest?.("textarea,input")) goTo(Math.round(sT) - 1); } });
    let mx = 0, my = 0, mxS = 0, myS = 0;
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    function clickAt(cx, cy) {
      const r = stage.getBoundingClientRect(); ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height * 2 - 1));
      ray.setFromCamera(ndc, camera); const hit = ray.intersectObjects(cards.map((c) => c.mesh), false)[0];
      if (!hit) { if (openT) closeDetail(); return; }
      const i = hit.object.userData.i; if (i === Math.round(s) && Math.abs(s - i) < 0.15) { openT ? closeDetail() : openDetail(); } else goTo(i);
    }
    function openDetail() { const it = CTX[ctx].items[Math.round(sT)]; focusIdx = Math.round(sT); sT = focusIdx;
      $(".detail .meta").textContent = it.s + " · " + it.y; $(".detail .title").textContent = it.t; $(".detail .desc").textContent = it.d;
      openT = 1; detail.classList.add("on"); detail.setAttribute("aria-hidden", "false"); stage.classList.add("is-open"); }
    function closeDetail() { openT = 0; detail.classList.remove("on"); detail.setAttribute("aria-hidden", "true"); stage.classList.remove("is-open"); }
    $(".detail .close").addEventListener("click", closeDetail);
    $(".detail .primary").addEventListener("click", (e) => { const b = e.currentTarget; const t0 = b.textContent; b.textContent = ctx === 1 ? "Added to bag" : ctx === 2 ? "Saved to your schedule" : "Opening case study…"; setTimeout(() => { b.textContent = t0; }, 1500); });

    // ---------------- layout ----------------
    let W = 1, H = 1;
    function resize({ w, h }) { W = w; H = h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    api.onResize(resize); resize(api.size()); applyCtx();

    // ---------------- loop ----------------
    const tmpV = new THREE.Vector3();
    let last = 0, t0 = -1, autoplayDone = false;
    api.loop((t) => {
      if (t0 < 0) t0 = t; const dt = Math.min(0.05, t - (last || t)); last = t; const tt = t - t0;
      const now = performance.now() / 1000;
      // a short autoplay at start shows the travel once, then hands over to the person
      if (!R && !autoplayDone && tt > 0.6 && lastInput < 0) { if (tt < 2.6) { sT = Math.min(1, (tt - 0.6) / 2) * 1.0; } else { autoplayDone = true; goTo(1); } }
      // inertia after a drag, then snap to the nearest card
      if (!dragging && Math.abs(vDrag) > 0.01) { sT += vDrag * dt; vDrag *= Math.exp(-dt * 4.6); sT = Math.max(-0.2, Math.min(maxS + 0.2, sT)); setScrollFromS(); }
      if (!dragging && now - lastInput > 0.16 && Math.abs(vDrag) < 0.6) { const tgt = Math.max(0, Math.min(maxS, Math.round(sT))); sT += (tgt - sT) * (1 - Math.exp(-dt * 7)); }
      const prev = s; s = R ? sT : s + (sT - s) * (1 - Math.exp(-dt * 9));
      const v = (s - prev) / Math.max(dt, 1e-3); vel += (v - vel) * (1 - Math.exp(-dt * 10));
      open += (openT - open) * (1 - Math.exp(-dt * (R ? 60 : 7)));
      mxS += (mx - mxS) * (1 - Math.exp(-dt * 2.5)); myS += (my - myS) * (1 - Math.exp(-dt * 2.5));

      // helix pose: card i sits at angle i*STEP, height -i*PITCH; travel turns and lifts the whole helix
      helix.rotation.y = -s * STEP + (R ? 0 : Math.sin(tt * 0.3) * 0.02) * (1 - open);
      helix.position.y = s * PITCH;
      const vv = Math.max(-2.2, Math.min(2.2, vel));
      const near = Math.round(s);
      cards.forEach((c, i) => {
        const a = i * STEP, y = -i * PITCH;
        c.mesh.position.set(0, y, 0); c.mesh.rotation.set(0, a, 0);
        const rel = i - s; // 0 = in focus
        const ang = rel * STEP; const facing = Math.cos(ang); // 1 front, -1 back
        const back = Math.min(1, Math.max(0, (0.15 - facing) / 0.75)); // 0 in front half, 1 behind the axis
        c.mat.uniforms.uFade.value = Math.min(0.9, (1 - facing) * 0.1 + back * back * (3 - 2 * back) * 0.58 + Math.max(0, Math.abs(rel) - 3) * 0.08);
        c.mat.uniforms.uVel.value = vv * (1 - open);
        const isOpen = i === focusIdx ? open : 0;
        c.mat.uniforms.uDim.value = open * (i === focusIdx ? 0 : 0.82);
        c.mat.uniforms.uFlat.value = isOpen;
        c.mesh.renderOrder = Math.round(facing * 10);
      });
      // open: the focused card flies toward the camera, flat and square to it, left of the detail text
      if (open > 0.001) {
        const c = cards[focusIdx];
        const landOpen = CTX[ctx].items[focusIdx].r === "l";
        tmpV.set(landOpen ? -3.4 : -2.9, 0.4, landOpen ? 0.2 : 1.6).applyAxisAngle(new THREE.Vector3(0, 1, 0), focusIdx * STEP).multiplyScalar(open);
        c.mesh.position.set(tmpV.x, -focusIdx * PITCH + tmpV.y, tmpV.z);
        c.mesh.renderOrder = 20;
      }
      if (near !== cur && near >= 0 && near < N) {
        cur = near; const it = CTX[ctx].items[near];
        ol.querySelectorAll("button").forEach((b, j) => b.toggleAttribute("aria-current", j === near));
        $(".count .n").textContent = String(near + 1).padStart(2, "0");
      }
      camera.position.set(mxS * 0.8 * (1 - open), 3.4 - myS * 0.6 * (1 - open) - open * 2.2, 21.5 - open * 2.5);
      camera.lookAt(0, 0.2, 0);
      camera.setViewOffset(W, H, -W * 0.16, 0, W, H); camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    });

    return () => { own.forEach((o) => o.dispose?.()); envRT.dispose(); pmrem.dispose(); };
  },
});
