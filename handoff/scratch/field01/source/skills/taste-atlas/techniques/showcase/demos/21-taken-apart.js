/* guide-work/v2/demos-override: copy of taste-atlas 21-taken-apart; the playhead starts where it is set (no fly-in from
   the intro when a page starts it mid-story) and the chapter text swaps out (160 ms) before the new text fades in (220 ms).
   21 · Scroll is the playhead — a camera lens taken apart by the scroll.
   Reference: Meridian Calibre 01 ("Time, taken apart"), Apple AirPods Pro 3.
   What makes the references feel crafted:
   1. One object fills the frame and the scroll scrubs it part by part; every stage has a single line of copy
      and a big stage counter, so you always know where you are (Meridian 01/06 … 06/06).
   2. Thin leader lines and tiny labels pin names to parts in 3D space; the type stays small and calm so the
      render carries the page.
   3. The camera moves with purpose: hero three-quarter view, then a wide side view for the exploded line-up,
      then a close look at the one part that matters (Apple's macro moments), then back together.
   Our object: a 35 mm f/1.4 lens (made-up brand "Halde"), modelled from lathe profiles with crisp chamfers,
   knurled rubber, printed scales, iridescent coated glass and an 11-blade iris the scroll stops down. */
DEMOS.push({
  id: "taken-apart", group: "Web storytelling", title: "Scroll is the playhead",
  idea: "The scroll scrubs a real product apart and back together, one part per stage with one line of copy, while the camera moves to show each part where it matters.",
  contexts: ["product story", "how it works (onboarding)", "technical spec sheet", "repair guide", "annual report chapter"],
  refs: [{ name: "Meridian Calibre 01", url: "https://meridian-mu-brown.vercel.app/" }, { name: "Apple AirPods Pro 3", url: "https://www.apple.com/airpods-pro/" }],
  tech: "three.js lathe-modelled lens, MeshPhysicalMaterial (transmission, iridescence), RoomEnvironment; scroll progress scrubs part offsets and camera keys",
  libs: ["three"],
  async mount(stage, api) {
    const THREE = await api.three();
    const { RoomEnvironment } = await api.addon("environments/RoomEnvironment.js");
    try { await Promise.race([Promise.all(["500 40px Archivo", "600 40px Archivo", "500 40px 'Geist Mono'"].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 1500))]); } catch (e) {}
    const R = api.reduced;
    const ACC = "#e8571f";

    // ---------------- DOM ----------------
    stage.innerHTML = `
      <canvas class="gl" aria-hidden="true"></canvas>
      <svg class="leaders" aria-hidden="true"></svg>
      <div class="labels" aria-hidden="true"></div>
      <header class="brand"><span class="mark">Halde</span><span class="model">35 mm f/1.4</span></header>
      <section class="copy" aria-live="polite">
        <div class="count"><span class="n">00</span><span class="of">/06</span></div>
        <h2 class="title"></h2>
        <p class="line"></p>
        <a class="cta" href="#reserve" role="button">Reserve a Halde 35</a>
      </section>
      <table class="spec" aria-label="Parts list"><tbody></tbody></table>
      <div class="hint"><span class="track"><i></i></span><span class="t">Scroll to take it apart</span></div>`;
    const $ = (s) => stage.querySelector(s);
    const canvas = $(".gl"), svg = $(".leaders"), labelsEl = $(".labels");
    const copy = $(".copy"), elN = $(".count .n"), elTitle = $(".title"), elLine = $(".line"), elCta = $(".cta"), spec = $(".spec");
    $(".cta").addEventListener("click", (e) => e.preventDefault());
    const { el: scroller, content } = api.scroller("ta-scroll");
    content.style.height = "760%";

    // ---------------- copy per context ----------------
    const PARTS = ["Front group", "Focus ring", "Middle group", "Iris", "Rear group", "Bayonet mount"];
    const CTX = [
      { key: "story", label: "Product story",
        hero: ["Halde 35 f/1.4", "Nine elements in seven groups, assembled by hand. Scroll to take one apart."],
        stages: [
          ["Front group", "Two elements, ground and coated by hand. The coating is why the glass looks amber from one side and blue from the other."],
          ["Focus ring", "Rubber over brass, with 120° of throw from 0.3 m to infinity, so small turns stay small."],
          ["Middle group", "Three elements cemented together, so wide-open shots keep clean edges without purple fringes."],
          ["Iris", "Eleven curved blades keep the opening round. Keep scrolling to stop it down from f/1.4 to f/16."],
          ["Rear group", "Two aspherical elements flatten the image, so the corners are as sharp as the middle."],
          ["Bayonet mount", "Machined from one piece of steel, with four gold-plated contacts that tell the camera the aperture."]],
        end: ["Back in one piece", "412 g, 74 mm long, and every part you just saw can be serviced."], cta: "Reserve a Halde 35" },
      { key: "how", label: "How it works",
        hero: ["How a lens draws a picture", "Six steps from the light outside to the sensor. Scroll at your own pace."],
        stages: [
          ["Light comes in", "The front group gathers light from a 63° field of view and bends it toward the middle of the lens."],
          ["You set the distance", "Turning the focus ring slides the middle group forward or back by up to 4 mm."],
          ["Colours line up", "Red and blue light bend by different amounts. Cemented elements pull them back onto one point."],
          ["You set the light", "The iris narrows the opening. Each full stop halves the light and deepens what is in focus."],
          ["The image flattens", "Aspherical surfaces bend the edges of the image so straight lines stay straight."],
          ["The camera listens", "The contacts report focus distance and aperture so the camera can meter and stabilise."]],
        end: ["That's the whole path", "Light in, a flat sharp image out, in under 7.5 cm of glass and metal."], cta: "Try the lens in a shop" },
      { key: "spec", label: "Spec sheet",
        hero: ["Halde 35 f/1.4 · data", "Exploded parts with materials and tolerances. The row of the current part is highlighted."],
        stages: [
          ["Front group", "2 elements · ø58 mm · multi-layer coating · ±0.01 mm centring"],
          ["Focus ring", "Brass core, nitrile grip · 120° throw · 0.3 m to ∞"],
          ["Middle group", "3 elements, 1 cemented doublet · ED glass"],
          ["Iris", "11 blades · f/1.4 to f/16 · ⅓-stop clicks"],
          ["Rear group", "2 aspherical elements · ø32 mm"],
          ["Bayonet mount", "Stainless steel · 4 contacts, gold 0.8 µm"]],
        end: ["Assembled", "412 g · ø68 × 74 mm · filter ø62 mm · 9 elements in 7 groups"], cta: "Download the full data sheet" },
    ];
    const SPEC_ROWS = [["Front group", "2 el.", "ø58 mm", "38 g"], ["Focus ring", "brass", "120°", "71 g"], ["Middle group", "3 el.", "ED glass", "46 g"],
      ["Iris", "11 blades", "f/1.4–16", "12 g"], ["Rear group", "2 el.", "asph.", "29 g"], ["Bayonet mount", "steel", "4 pins", "64 g"]];
    spec.querySelector("tbody").innerHTML = `<tr class="h"><th>Part</th><th>Build</th><th>Key value</th><th>Mass</th></tr>` +
      SPEC_ROWS.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("");
    const specRows = [...spec.querySelectorAll("tr:not(.h)")];
    let ctx = 0;

    // context switcher
    const seg = document.createElement("div"); seg.className = "seg"; seg.setAttribute("role", "group"); seg.setAttribute("aria-label", "Context");
    CTX.forEach((c, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = c.label; b.setAttribute("aria-pressed", String(i === 0));
      b.addEventListener("click", () => { ctx = i; seg.querySelectorAll("button").forEach((x, j) => x.setAttribute("aria-pressed", String(j === i))); applyCtx(); }); seg.append(b); });
    stage.append(seg);

    // ---------------- renderer ----------------
    const renderer = api.gl(new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false }));
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
    const scene = new THREE.Scene();
    const BG = new THREE.Color("#e1e2e0"), BG_SPEC = new THREE.Color("#eceeef");
    scene.background = BG.clone();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.03);
    scene.environment = envRT.texture; scene.environmentIntensity = 1.0;
    const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 300);
    const key = new THREE.DirectionalLight("#ffffff", 1.6); key.position.set(4, 10, 6); scene.add(key);
    const rim = new THREE.DirectionalLight("#dfe8ff", 1.2); rim.position.set(-8, 3, -6); scene.add(rim);

    const disposables = [];
    const track = (x) => { disposables.push(x); return x; };

    // ---------------- textures ----------------
    function canvasTex(w, h, draw, opts = {}) {
      const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); draw(g, w, h);
      const t = track(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      if (opts.repeat) { t.wrapS = THREE.RepeatWrapping; } return t;
    }
    // ring of printed scale numbers (around the circumference)
    function bandTex(items, w = 4096, h = 128, arc = 0.34) {
      return canvasTex(w, h, (g) => {
        g.clearRect(0, 0, w, h);
        items.forEach(([txt, col, size = 64, dy = 0], i) => {
          const u = 0.02 + (i / (items.length - 1)) * arc;
          g.save(); g.translate(u * w, h / 2 + dy); g.fillStyle = col; g.font = `500 ${size}px Archivo, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
          g.scale(0.62, 1); g.fillText(txt, 0, 0); g.restore();
          g.fillStyle = col; g.fillRect(u * w - 2, h - 18 + dy * 0, 4, 14);
        });
      });
    }

    // ---------------- geometry helpers ----------------
    // crisp chamfered closed outline in (r, y), counter-clockwise; duplicates corners so normals stay sharp
    function outline(corners, ch = 0.03) {
      const out = []; const n = corners.length;
      for (let i = 0; i < n; i++) {
        const c = corners[i], p = corners[(i - 1 + n) % n], q = corners[(i + 1) % n];
        const d1 = Math.hypot(p[0] - c[0], p[1] - c[1]), d2 = Math.hypot(q[0] - c[0], q[1] - c[1]);
        const k = Math.min(ch, d1 * 0.4, d2 * 0.4);
        const a = [c[0] + (p[0] - c[0]) / d1 * k, c[1] + (p[1] - c[1]) / d1 * k], b = [c[0] + (q[0] - c[0]) / d2 * k, c[1] + (q[1] - c[1]) / d2 * k];
        out.push(a, a, b, b);
      }
      out.push(out[0]);
      return out;
    }
    function lathe(pts, segs = 160, phiStart = 0, phiLen = Math.PI * 2) {
      const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(0, r), y)), segs, phiStart, phiLen);
      g.computeVertexNormals(); return g;
    }
    // ring with rectangular chamfered section: inner r, outer r, y0..y1
    const ringGeo = (ri, ro, y0, y1, ch = 0.035, segs = 160) => lathe(outline([[ri, y0], [ro, y0], [ro, y1], [ri, y1]], ch), segs);
    // lens element: radius, centre thickness, front curvature (+ convex), back curvature (+ convex)
    function elementGeo(Rad, t, c1, c2) {
      const sag = (c, r) => c === 0 ? 0 : Math.sign(c) * (Math.abs(c) - Math.sqrt(Math.max(0, c * c - r * r)));
      const pts = [], N = 26;
      for (let i = 0; i <= N; i++) { const r = Rad * i / N; pts.push([r, -t / 2 + sag(c2, r)]); }
      const rimB = pts[pts.length - 1]; pts.push(rimB);
      const rimF = [Rad, t / 2 - sag(c1, Rad)]; pts.push(rimF, rimF);
      for (let i = N - 1; i >= 0; i--) { const r = Rad * i / N; pts.push([r, t / 2 - sag(c1, r)]); }
      return lathe(pts, 96);
    }
    const toAxis = (g) => { g.rotateZ(-Math.PI / 2); return track(g); }; // lathe Y → world +X (front of lens)
    const sagOf = (c, r) => c === 0 ? 0 : Math.sign(c) * (Math.abs(c) - Math.sqrt(Math.max(0, c * c - r * r)));
    // a glass element with a blackened edge (as real elements have), placed at x, with an extra spread when exploded
    function glassEl(Rad, t, c1, c2, x, spread = 0) {
      const g = new THREE.Group();
      g.add(new THREE.Mesh(toAxis(elementGeo(Rad, t, c1, c2)), M.glass));
      const yf = t / 2 - sagOf(c1, Rad), yb = -t / 2 + sagOf(c2, Rad), h = Math.max(0.04, yf - yb);
      const rimG = new THREE.CylinderGeometry(Rad + 0.006, Rad + 0.006, h, 96, 1, true); rimG.translate(0, (yf + yb) / 2, 0);
      g.add(new THREE.Mesh(toAxis(rimG), M.edge));
      g.position.x = x; g.userData.spread = spread; return g;
    }

    // ---------------- materials ----------------
    const M = {
      anod: track(new THREE.MeshPhysicalMaterial({ color: "#151517", metalness: 0.55, roughness: 0.36, clearcoat: 0.35, clearcoatRoughness: 0.35 })),
      edge: track(new THREE.MeshStandardMaterial({ color: "#0d0d0e", roughness: 0.9, metalness: 0, side: THREE.DoubleSide })),
    anodInner: track(new THREE.MeshPhysicalMaterial({ color: "#0b0b0c", metalness: 0.2, roughness: 0.75 })),
      rubber: track(new THREE.MeshPhysicalMaterial({ color: "#121213", metalness: 0, roughness: 0.82, sheen: 0.4, sheenRoughness: 0.8, sheenColor: new THREE.Color("#3a3a3c") })),
      steel: track(new THREE.MeshPhysicalMaterial({ color: "#d9dadc", metalness: 1, roughness: 0.2 })),
      gold: track(new THREE.MeshPhysicalMaterial({ color: "#e2b35b", metalness: 1, roughness: 0.22 })),
      glass: track(new THREE.MeshPhysicalMaterial({ color: "#ffffff", metalness: 0, roughness: 0.02, transmission: 1, thickness: 0.7, ior: 1.68,
        iridescence: 0.9, iridescenceIOR: 1.35, iridescenceThicknessRange: [180, 520], attenuationColor: new THREE.Color("#cfe6dc"), attenuationDistance: 2.2,
        specularIntensity: 1, envMapIntensity: 1.25 })),
    };
    const printMat = (tex) => track(new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.35, roughness: 0.5, metalness: 0, depthWrite: true }));

    // ---------------- the lens ----------------
    const lens = new THREE.Group(); scene.add(lens);
    const parts = [];
    function part(name, stageIdx, assembledX, explodedX, meshes, labelR) {
      const g = new THREE.Group();
      meshes.forEach((m) => { m.position.x -= assembledX; m.userData.bx = m.position.x; g.add(m); });
      g.position.x = assembledX; lens.add(g);
      const p = { name, stage: stageIdx, g, ax: assembledX, ex: explodedX, labelR, present: 0 };
      parts.push(p); return p;
    }
    const mesh = (geo, mat) => new THREE.Mesh(geo, mat);

    // front name ring (filter thread + engraved face)
    const nameRing = mesh(toAxis(ringGeo(2.62, 3.12, 3.0, 3.62, 0.04)), M.anod); nameRing.userData.spread = 1.2;
    const nameFaceTex = canvasTex(1024, 1024, (g, w) => {
      g.clearRect(0, 0, w, w); g.translate(w / 2, w / 2);
      const text = "HALDE  OPTIK   35 mm   1:1.4   ø62   No. 210447   ";
      g.font = "500 30px Archivo, sans-serif"; g.fillStyle = "#e9e9e6"; g.textAlign = "center"; g.textBaseline = "middle";
      const rad = w / 2 * (2.87 / 3.12); const step = (Math.PI * 2) / (text.length + 6);
      [...text].forEach((ch, i) => { g.save(); g.rotate(-Math.PI * 0.75 + i * step); g.translate(0, -rad); g.fillStyle = ch === "1" && text.slice(i, i + 5) === "1:1.4" ? ACC : "#e9e9e6"; g.fillText(ch, 0, 0); g.restore(); });
    });
    const nameFace = mesh(track(new THREE.RingGeometry(2.66, 3.08, 128)), printMat(nameFaceTex));
    nameFace.rotation.y = Math.PI / 2; nameFace.position.x = 3.625; nameFace.userData.spread = 1.2;
    // RingGeometry UVs are planar, which is what the polar-drawn texture expects
    const frontEl1 = glassEl(2.58, 0.62, 4.6, -9, 3.15, 0.2);
    const frontEl2 = glassEl(2.25, 0.34, -7.5, 3.2, 2.55, -1.1);
    const frontRetainer = mesh(toAxis(ringGeo(2.25, 2.62, 2.35, 3.0, 0.02)), M.anodInner);
    part("Front group", 0, 3.0, 10.2, [nameRing, nameFace, frontEl1, frontEl2, frontRetainer], 3.12);

    // focus ring: knurled rubber over a brass core
    const focusGeo = (() => {
      const g = lathe(outline([[2.62, 0.95], [3.08, 0.95], [3.08, 1.12], [3.2, 1.2], [3.2, 2.68], [3.08, 2.76], [3.08, 2.95], [2.62, 2.95]], 0.03), 480);
      const pos = g.attributes.position, v = new THREE.Vector3();
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i); const r = Math.hypot(v.x, v.z);
        if (r > 3.15 && v.y > 1.15 && v.y < 2.74) {
          const a = Math.atan2(v.z, v.x); const s = Math.cos(a * 72); const k = 1 - 0.03 * Math.max(0, Math.min(1, (s + 0.2) * 2.5));
          v.x *= k; v.z *= k; pos.setXYZ(i, v.x, v.y, v.z);
        }
      }
      g.computeVertexNormals(); return g;
    })();
    const focus = mesh(toAxis(focusGeo), M.rubber);
    const scaleRing = mesh(toAxis(ringGeo(2.62, 3.0, 0.32, 0.95, 0.03)), M.anod);
    const scaleBand = mesh(toAxis(new THREE.CylinderGeometry(3.006, 3.006, 0.5, 200, 1, true)), printMat(bandTex([
      ["∞", "#ecebe7", 78], ["10", "#ecebe7"], ["3", "#ecebe7"], ["1.5", "#ecebe7"], ["1", "#ecebe7"], ["0.7", "#ecebe7"], ["0.5", "#ecebe7"], ["0.4", "#ecebe7"], ["0.3 m", ACC]])));
    scaleBand.position.x = 0.62; scaleBand.rotation.x = -0.9;
    part("Focus ring", 1, 1.9, 6.3, [focus, scaleRing, scaleBand], 3.2);

    // middle group: cemented doublet + singlet in a thin sleeve
    const m1 = glassEl(1.85, 0.5, 3.4, 0, 1.55, 0.7);
    const m2 = glassEl(1.85, 0.28, 0, 3.4, 1.16, 0.7);
    const m3 = glassEl(1.7, 0.42, 5.2, 5.2, 0.55, -0.6);
        part("Middle group", 2, 1.05, 3.3, [m1, m2, m3], 2.05);

    // iris (shader disc) + housing + aperture ring
    const irisMat = track(new THREE.ShaderMaterial({
      uniforms: { uOpen: { value: 1 }, uLight: { value: new THREE.Vector3(0.4, 0.8, 0.5) } },
      side: THREE.DoubleSide,
      vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
      fragmentShader: `varying vec2 vP; uniform float uOpen;
        void main(){
          float N = 11.0; float r = length(vP); float a = atan(vP.y, vP.x);
          float seg = 6.2831853 / N; float lr = mix(0.22, 2.02, uOpen);
          // curved blades: polygon opening whose edges bow outward, so it stays round when open
          float aa = mod(a + 0.15, seg) - seg * 0.5;
          float edge = lr / cos(aa) * mix(1.0, cos(aa) * 1.0, 0.55 * uOpen + 0.25);
          if (r < edge) discard;
          // spiral seams between overlapping blades
          float sp = fract((a + 0.95 * log(max(r, 0.01))) / seg);
          float seam = smoothstep(0.0, 0.035, sp) * smoothstep(1.0, 0.94, sp);
          float sheen = 0.5 + 0.5 * cos(a * 1.0 - 0.6);
          vec3 base = vec3(0.03, 0.031, 0.034) + 0.035 * sheen * sp;
          base *= mix(0.55, 1.0, seam);
          base += vec3(0.2) * (1.0 - smoothstep(0.0, 0.05, r - edge));
          gl_FragColor = vec4(base, 1.0);
          #include <colorspace_fragment>
        }`,
    }));
    const irisDisc = mesh(track(new THREE.CircleGeometry(2.4, 96)), irisMat); irisDisc.rotation.y = Math.PI / 2; irisDisc.position.x = -0.12;
    const irisHousing = mesh(toAxis(ringGeo(2.25, 2.62, -0.28, 0.05, 0.02)), M.anodInner);
    part("Iris", 3, -0.12, 0.2, [irisDisc, irisHousing], 2.62);
    const apRingGeo = (() => {
      const g = lathe(outline([[2.62, -0.92], [3.05, -0.92], [3.05, 0.3], [2.62, 0.3]], 0.04), 360);
      const pos = g.attributes.position, v = new THREE.Vector3();
      for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); const r = Math.hypot(v.x, v.z);
        if (r > 2.98 && v.y > -0.42 && v.y < 0.2) { const a = Math.atan2(v.z, v.x); const k = 1 - 0.012 * (Math.cos(a * 120) > 0.2 ? 1 : 0); v.x *= k; v.z *= k; pos.setXYZ(i, v.x, v.y, v.z); } }
      g.computeVertexNormals(); return g; })();
    const apRing = mesh(toAxis(apRingGeo), M.anod);
    const apBand = mesh(toAxis(new THREE.CylinderGeometry(3.056, 3.056, 0.42, 200, 1, true)), printMat(bandTex([
      ["1.4", ACC], ["2", "#ecebe7"], ["2.8", "#ecebe7"], ["4", "#ecebe7"], ["5.6", "#ecebe7"], ["8", "#ecebe7"], ["11", "#ecebe7"], ["16", "#ecebe7"]], 4096, 128, 0.3)));
    apBand.position.x = -0.66; apBand.rotation.x = -0.9;
    const apPart = part("Aperture ring", 3, -0.3, -2.7, [apRing, apBand], 3.05);
    apPart.noLabel = true;

    // rear group
    const r1 = glassEl(1.7, 0.5, -6, 3.6, -1.15, 0.6);
    const r2 = glassEl(1.55, 0.44, 4.2, 2.8, -1.95, -0.6);
        part("Rear group", 4, -1.55, -5.0, [r1, r2], 1.92);

    // body + index dot
    const body = mesh(toAxis(lathe(outline([[2.62, -2.72], [2.78, -2.72], [2.9, -2.25], [2.9, -0.92], [2.62, -0.92]], 0.04), 200)), M.anod);
    const dot = mesh(toAxis(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 24)), track(new THREE.MeshStandardMaterial({ color: ACC, roughness: 0.4 })));
    dot.rotation.x = 0; dot.position.set(-1.25, 2.9, 0); dot.geometry.rotateZ(Math.PI / 2);
    const bodyPart = part("Body", 4, -1.8, -7.6, [body, dot], 2.9); bodyPart.noLabel = true;

    // bayonet mount: steel ring + three lugs + gold contacts
    const mountGroup = [];
    mountGroup.push(mesh(toAxis(ringGeo(2.15, 2.72, -3.18, -2.72, 0.03)), M.steel));
    mountGroup.push(mesh(toAxis(ringGeo(2.15, 2.42, -3.5, -3.18, 0.025)), M.steel));
    for (let i = 0; i < 3; i++) {
      const lug = new THREE.LatheGeometry(outline([[2.3, -3.52], [2.66, -3.52], [2.66, -3.38], [2.3, -3.38]], 0.02).map(([r, y]) => new THREE.Vector2(r, y)), 24, i * 2.094 + 0.3, 0.9);
      lug.computeVertexNormals(); mountGroup.push(mesh(toAxis(lug), M.steel));
    }
    for (let i = 0; i < 4; i++) {
      const pin = mesh(toAxis(new THREE.CylinderGeometry(0.07, 0.07, 0.08, 20)), M.gold);
      const a = -0.55 + i * 0.16; pin.position.set(-3.2, Math.cos(a) * 2.55, Math.sin(a) * 2.55); mountGroup.push(pin);
    }
    const mountInner = mesh(toAxis(ringGeo(1.95, 2.16, -3.42, -2.72, 0.02)), M.anodInner); mountGroup.push(mountInner);
    part("Bayonet mount", 5, -3.1, -10.2, mountGroup, 2.72);

    // soft contact shadow
    const shTex = canvasTex(256, 256, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, "rgba(0,0,0,0.42)"); gr.addColorStop(0.55, "rgba(0,0,0,0.14)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w); });
    const shadow = mesh(track(new THREE.PlaneGeometry(1, 1)), track(new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false })));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = -3.6; scene.add(shadow);

    // ---------------- labels ----------------
    const labelled = parts.filter((p) => !p.noLabel);
    labelled.forEach((p, i) => {
      p.lab = document.createElement("div"); p.lab.className = "lab"; labelsEl.append(p.lab);
      p.line = document.createElementNS("http://www.w3.org/2000/svg", "line"); svg.append(p.line);
      p.dotEl = document.createElementNS("http://www.w3.org/2000/svg", "circle"); p.dotEl.setAttribute("r", "2.5"); svg.append(p.dotEl);
      p.up = i % 2 === 0;
    });

    // ---------------- timeline ----------------
    // progress: 0–0.08 hero, six stages to 0.80, reassemble to 0.93, end
    const S0 = 0.08, SL = 0.12, RE0 = 0.80, RE1 = 0.93;
    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const ease = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
    // camera keys: azimuth from the side (+ toward the lens front), elevation, frame offset, focus on the iris (0..1), zoom
    const KEYS = [
      { p: 0.00, az: 58, el: 13, off: 0.16, offY: 0.02, foc: 0, zoom: 1.0 },
      { p: 0.07, az: 56, el: 14, off: 0.15, offY: 0.02, foc: 0, zoom: 1.0 },
      { p: 0.22, az: 34, el: 19, off: 0.07, offY: 0.06, foc: 0, zoom: 1.0 },
      { p: 0.455, az: 30, el: 19, off: 0.07, offY: 0.06, foc: 0, zoom: 1.0 },
      { p: 0.505, az: 22, el: 8, off: 0.13, offY: 0.0, foc: 1, zoom: 1.0 },   // close on the iris, lifted out of the line
      { p: 0.545, az: 26, el: 8, off: 0.13, offY: 0.0, foc: 1, zoom: 1.0 },
      { p: 0.60, az: 28, el: 19, off: 0.07, offY: 0.06, foc: 0, zoom: 1.0 },
      { p: 0.78, az: 16, el: 20, off: 0.07, offY: 0.06, foc: 0, zoom: 1.0 },
      { p: 0.90, az: -46, el: 13, off: 0.16, offY: 0.02, foc: 0, zoom: 1.0 },
      { p: 1.00, az: -54, el: 11, off: 0.16, offY: 0.02, foc: 0, zoom: 1.04 },
    ];
    function camAt(p) {
      let i = 0; while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
      const a = KEYS[i], b = KEYS[i + 1], t = ease((p - a.p) / (b.p - a.p)), o = {};
      for (const k of ["az", "el", "off", "offY", "foc", "zoom"]) o[k] = a[k] + (b[k] - a[k]) * t;
      return o;
    }
    function stageOf(p) { if (p < S0) return -1; if (p >= RE0) return p >= RE1 - 0.03 ? 7 : 6.5; return Math.min(5, Math.floor((p - S0) / SL)); }

    // ---------------- copy ----------------
    let shownKey = "";
    function setCopy(force) {
      const c = CTX[ctx]; const s = stageOf(pS);
      let n, t, l, showCta = false;
      if (s === -1) { n = "00"; [t, l] = c.hero; }
      else if (s >= 6) { n = "06"; [t, l] = c.end; showCta = s === 7; }
      else { n = "0" + (s + 1); [t, l] = c.stages[s]; }
      const keyStr = ctx + "|" + n + "|" + t + "|" + showCta;
      if (keyStr === shownKey && !force) return; shownKey = keyStr;
      copy.classList.add("swap");
      clearTimeout(setCopy.tm);
      setCopy.tm = setTimeout(() => {
        elN.textContent = n; elTitle.textContent = t; elLine.textContent = l; elCta.textContent = c.cta; elCta.classList.toggle("on", showCta);
        copy.classList.toggle("hero", s === -1);
        copy.classList.remove("swap");
      }, R ? 0 : 160);
      specRows.forEach((r, i) => r.classList.toggle("cur", i === s));
    }
    function applyCtx() {
      stage.dataset.ctx = CTX[ctx].key;
      labelled.forEach((p) => { const i = PARTS.indexOf(p.name);
        p.lab.innerHTML = ctx === 2 ? `<b>${String(i + 1).padStart(2, "0")}</b> ${p.name}<small>${SPEC_ROWS[i][2]} · ${SPEC_ROWS[i][3]}</small>` :
          ctx === 1 ? `<b>${i + 1}</b> ${CTX[1].stages[i][0]}` : `<b>${String(i + 1).padStart(2, "0")}</b> ${p.name}`; });
      setCopy(true);
    }

    // ---------------- input ----------------
    let pT = 0, pS = 0, mx = 0, my = 0, mxS = 0, myS = 0, firstFrame = true;
    const readScroll = () => { const max = scroller.scrollHeight - scroller.clientHeight; pT = max > 0 ? scroller.scrollTop / max : 0; };
    api.on(scroller, "scroll", readScroll, { passive: true });
    api.on(stage, "pointermove", (e) => { const r = stage.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1; });

    // ---------------- size ----------------
    let W = 1, H = 1;
    function resize({ w, h }) { W = w; H = h; renderer.setSize(w, h, false); camera.aspect = w / h; svg.setAttribute("viewBox", `0 0 ${w} ${h}`); }
    api.onResize(resize); resize(api.size());

    // ---------------- loop ----------------
    applyCtx();
    const v3 = new THREE.Vector3();
    const bgTarget = new THREE.Color();
    let last = performance.now() / 1000, t0 = last;
    api.loop((t) => {
      const dt = Math.min(0.05, t - last); last = t;
      readScroll();
      if (firstFrame) { firstFrame = false; pS = pT; } // start where the playhead is, not from the intro
      pS = R ? pT : pS + (pT - pS) * (1 - Math.exp(-dt * 7));
      mxS += (mx - mxS) * (1 - Math.exp(-dt * 3)); myS += (my - myS) * (1 - Math.exp(-dt * 3));
      const p = pS;
      const re = ease((p - RE0) / (RE1 - RE0)); // reassembly 0..1

      // parts
      let minX = 1e9, maxX = -1e9;
      parts.forEach((pt) => {
        const st = S0 + pt.stage * SL;
        const k = ease((p - st) / (SL * 0.62)) * (1 - re);
        pt.k = k;
        let x = pt.ax + (pt.ex - pt.ax) * k;
        // the active part lifts slightly while it is the subject
        const act = smooth((p - st) / (SL * 0.3)) * (1 - smooth((p - st - SL * 0.82) / (SL * 0.3))) * (1 - re);
        pt.act = act;
        pt.g.position.set(x, act * 0.35, 0);
        pt.g.rotation.set(0, 0, 0);
        pt.g.children.forEach((m) => { if (m.userData.spread) m.position.x = m.userData.bx + m.userData.spread * k; });
        minX = Math.min(minX, x - 1.8); maxX = Math.max(maxX, x + 1.8);
      });
      // iris presents itself to the camera and stops down with the scroll
      const irisP = parts.find((q) => q.name === "Iris");
      const ist = S0 + 3 * SL;
      const pres = smooth((p - ist - SL * 0.15) / (SL * 0.35)) * (1 - smooth((p - ist - SL * 0.92) / (SL * 0.2)));
      irisP.g.rotation.y = -pres * 1.12; irisP.g.position.y += pres * 5.4; irisP.g.position.z += pres * 1.5;
      const stopDown = smooth((p - ist - SL * 0.35) / (SL * 0.5)) * (1 - smooth((p - ist - SL * 1.05) / (SL * 0.4)));
      irisMat.uniforms.uOpen.value = 1 - stopDown * 0.92;
      const mountP = parts.find((q) => q.name === "Bayonet mount");
      const mst = S0 + 5 * SL; const mpres = smooth((p - mst - SL * 0.3) / (SL * 0.4)) * (1 - re);
      mountP.g.rotation.y = mpres * 0.9;

      // idle life: slow sway while assembled + pointer parallax
      const tt = t - t0;
      const idle = R ? 0 : 1;
      lens.rotation.y = idle * (Math.sin(tt * 0.5) * 0.10 + mxS * 0.10);
      lens.rotation.x = idle * (myS * 0.05);
      lens.rotation.z = idle * Math.sin(tt * 0.37) * 0.025;

      shadow.scale.set(Math.max(8, maxX - minX + 2), 7.5, 1);
      shadow.position.x = (minX + maxX) / 2;

      // camera: direction from keys, distance fitted to what is on stage
      const c = camAt(p);
      const irisC = irisP.g.position;
      const cx = (minX + maxX) / 2, halfX = (maxX - minX) / 2;
      const azr = c.az * Math.PI / 180, elr = c.el * Math.PI / 180;
      const fovR = camera.fov * Math.PI / 180, aspect = W / H;
      const hTan = Math.tan(fovR / 2) * aspect * (1 - Math.abs(c.off) * 1.6);
      const projHalf = Math.max(halfX * Math.cos(azr) + 3.3 * Math.abs(Math.sin(azr)), 3.4);
      const dWide = Math.max(projHalf / hTan, 3.9 / Math.tan(fovR / 2)) * 1.2 / c.zoom;
      const dIris = 5.0 / Math.tan(fovR / 2);
      const d = dWide + (dIris - dWide) * c.foc;
      const tx = cx + (irisC.x - cx) * c.foc, ty = -0.2 + (irisC.y - 0.6) * c.foc;
      camera.position.set(tx + d * Math.sin(azr) * Math.cos(elr), ty + d * Math.sin(elr), d * Math.cos(azr) * Math.cos(elr));
      camera.lookAt(tx, ty, 0);
      const narrow = W < 1100 ? 0.8 : 1;
      camera.setViewOffset(W, H, -c.off * W * narrow, -c.offY * H, W, H);
      camera.updateProjectionMatrix();

      bgTarget.copy(ctx === 2 ? BG_SPEC : BG);
      scene.background.lerp(bgTarget, 1 - Math.exp(-dt * 4));

      renderer.render(scene, camera);

      // leader labels
      labelled.forEach((pt) => {
        const vis = clamp(pt.k * 1.4 - 0.2) * (ctx === 0 && p < S0 ? 0 : 1);
        if (vis < 0.01) { pt.lab.style.opacity = "0"; pt.line.style.opacity = "0"; pt.dotEl.style.opacity = "0"; return; }
        pt.g.updateWorldMatrix(true, false);
        v3.set(0, pt.up ? pt.labelR : -pt.labelR, 0).applyMatrix4(pt.g.matrixWorld).project(camera);
        const x = (v3.x * 0.5 + 0.5) * W, y = (-v3.y * 0.5 + 0.5) * H;
        const len = 46 + (pt.up ? 18 : 12);
        const y2 = pt.up ? y - len : y + len;
        pt.line.setAttribute("x1", x); pt.line.setAttribute("y1", y); pt.line.setAttribute("x2", x); pt.line.setAttribute("y2", y2);
        pt.dotEl.setAttribute("cx", x); pt.dotEl.setAttribute("cy", y);
        const a = (0.45 + 0.55 * pt.act) * vis;
        pt.line.style.opacity = a; pt.dotEl.style.opacity = a;
        pt.lab.style.opacity = a; pt.lab.classList.toggle("on", pt.act > 0.5);
        pt.lab.style.transform = `translate(${Math.round(x - 1)}px, ${Math.round(pt.up ? y2 - 22 : y2 + 4)}px)`;
      });

      // hint progress
      $(".hint i").style.transform = `scaleX(${p.toFixed(4)})`;
      $(".hint").classList.toggle("done", p > 0.04);
      setCopy(false);
    });

    return () => { disposables.forEach((d) => d.dispose?.()); envRT.dispose(); pmrem.dispose(); scene.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); };
  },
});
