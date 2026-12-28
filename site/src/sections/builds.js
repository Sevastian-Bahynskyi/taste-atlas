// Whole builds: complete sites made with the skill, each behind its own door in one dark corridor.
//
// You stand in front of a shut door with light under it. Scrolling opens it; behind it runs the real site. Scroll on and you
// turn round while walking, so the next door comes from the other side of the corridor and is already opening when the last
// one leaves. The walk passes the entries marked "walk" (five at most, see DOORS in corridor.frag). At the end you look
// back at all the light, and every build stands in one row to pick from.
//
// The room is one ray-traced picture on the page's shared canvas (shaders-site/corridor.frag). A phone never holds a second
// site inside this one: it shows the still, and walking in opens the build itself.
//
// Everything comes from src/data/builds.json (index.js leaves the section out while the file is empty):
//   { "slug": "leaven", "name": "Leaven", "for": "Software that plans a bakery's night", "idea": "One sentence.", "ground": "#a9d2ee", "light": "#86ccff",
//     "walk": true, "brief": "Build …", "made": [["Turned down", "…"], …] }
//   ground is the build's own page colour, light what falls through its door; brief is what the agent was asked, made how it
//   went; `page` replaces index.html when the way in is another file. Stills: public/doors/<slug>.webp (640 x 1480) and <slug>-wide.webp (1200 x 750), made by scripts/doors.mjs.
// ?build=<slug> shows any one folder of skills/taste-atlas/builds/ without an entry, for looking at a build while it is made.
import "./builds.css";
import { gsap, onFrame, view, reduced, lenis, D } from "../lib/motion.js";
import { tile, upload, release } from "../lib/stage.js";
import { note, leaving } from "../lib/place.js";
import entries from "../data/builds.json";
import { copyFrom } from "../lib/copy.js";

const asked = new URLSearchParams(location.search).get("build");
export const list = asked && /^[a-z0-9-]+$/.test(asked)
  ? [{ ...(entries.find((b) => b.slug === asked) ?? { slug: asked, name: asked.replace(/-/g, " "), for: "Not listed yet", idea: "Opened by its folder name.", ground: "#d9e2ea" }), walk: true }]
  : entries;
const walk = list.filter((b) => b.walk).slice(0, 5), N = walk.length;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const NUM = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
export const urlOf = (b) => new URL(`gallery/skills/taste-atlas/builds/${b.slug}/${b.page ?? ""}`, document.baseURI).href;
const codeOf = (b) => `https://github.com/sevastian-bahynskyi/taste-atlas/tree/main/skills/taste-atlas/builds/${b.slug}`;
const linear = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2);
const lightOf = (b) => b.light ?? b.ground;

const still = matchMedia("(pointer: coarse)").matches || !!window.__lite; // stills behind the doors, no second site in this one

// The corridor, in metres: half its width, from door to door, how far you stand from a wall, your eye, the page behind the wall.
const A = 2.7, GAP = 6.2, FAR = 5, EYE = 1.36, BACK = 1.1, OPEN = 1.8;
const side = (i) => (i % 2 ? -1 : 1);

export default {
  id: "builds",
  mount(el) {
    el.style.setProperty("--stops", N + 1);
    el.innerHTML = `
      <div class="bd-track"><div class="bd-stage" data-stop="shut">
        <div class="bd-gl" aria-hidden="true"></div>
        <div class="bd-site"><div class="bd-page"></div></div>
        <a class="bd-hit" draggable="false" tabindex="-1" aria-hidden="true" data-cursor="Walk in"></a>
        <div class="bd-say">
          <div class="bd-at" data-at="shut"><h2 class="bd-name">Whole sites.</h2><p>There is one behind every door. An agent made each of them from one brief and this skill.</p></div>
          <div class="bd-at" data-at="door"><p class="bd-n"></p><h3 class="bd-name"></h3><p><b class="bd-for"></b> <span class="bd-idea"></span></p></div>
          <div class="bd-at" data-at="end"><p class="bd-n">The way you came</p><h3 class="bd-name">Any door.</h3><p>${list.length > N ? `<span class="bd-every">All ${NUM[list.length]?.toLowerCase() ?? list.length} stand below.</span><span class="bd-more">The other ${NUM[list.length - N]?.toLowerCase() ?? list.length - N} stand below.</span>` : "They stand below."}</p></div>
          <p class="bd-acts"><a class="btn go bd-in">Walk in</a><button type="button" class="btn bd-how">How it was made</button></p>
        </div>
        <i class="bd-svh"></i>
        <button type="button" class="bd-out" hidden><span aria-hidden="true">←</span> Taste Atlas</button>
      </div></div>
      <div class="bd-all wrapx"><h3 class="sr">All the doors</h3><ul>${list.map((b, i) => `
        <li${b.walk ? ' class="is-walked"' : ""} style="--ground:${b.ground};--light:${lightOf(b)}"><a class="bd-card" href="${esc(urlOf(b))}" data-i="${i}" data-cursor="Walk in"><span class="bd-door" aria-hidden="true"><img src="doors/${b.slug}.webp" alt="" loading="lazy" decoding="async" width="640" height="1480"><i></i><i></i></span><b>${esc(b.name)}</b></a>
          <p>${esc(b.for)}</p><button type="button" class="bd-link" data-how="${i}">How it was made<span class="sr">: ${esc(b.name)}</span></button></li>`).join("")}</ul></div>
      <dialog class="bd-sheet" data-lenis-prevent aria-labelledby="bd-sheet-t"></dialog>`;
    const $ = (q) => el.querySelector(q);
    const track = $(".bd-track"), stage = $(".bd-stage"), room = $(".bd-gl"), site = $(".bd-site"), page = $(".bd-page"), say = $(".bd-say"), acts = $(".bd-acts"), enter = $(".bd-in"), hit = $(".bd-hit"), out = $(".bd-out"), sheet = $(".bd-sheet"), svh = $(".bd-svh"), at = Object.fromEntries([...el.querySelectorAll(".bd-at")].map((n) => [n.dataset.at, n]));
    // x: where you are on the walk. -0.7 in front of the first door, shut; 0, 1, 2 … facing an open door; N looking back.
    // i: the door you face; e: 0 in the corridor, 1 inside a build; mx, my: a step aside, with the pointer
    const S = { i: -1, x: -0.7, e: 0, rest: 1, near: false, on: false, inside: false, dirty: true, W: 0, H: 0, Hc: 1, L: 1, top: 0, mx: 0, my: 0, fly: null };
    let G = null;

    // ---------- the plan: sizes in metres, chosen so the door stands well in this window ----------
    function plan() {
      const { W, H, Hc } = S, tall = W < H * 0.95, low = !tall && H < 520;
      // Leave space for a two-line title, the description and both buttons on short phones.
      const floor = tall ? clamp(H - 264, H * .53, H * .665) : H * (low ? .9 : .73);
      const top = low ? 16 : tall ? 82 : Math.max(84, H * 0.13), h = tall ? 2.9 : 2.75;
      const px = (floor - top) / h, V = Hc / px, lens = (FAR * 2) / V; // px per metre at the wall
      const PH = EYE + ((h - EYE) * (FAR + BACK)) / FAR, PW = (PH * W) / Hc, cx = low ? 0.2 * W : 0; // low: the door stands right, the words left
      const w = Math.min(tall ? 1.75 : (W / px) * 0.56, (PW * FAR) / (FAR + BACK));
      G = { tall, low, h, w, px, lens, PH, PW, cx: cx / px, shift: 1 - (2 * floor) / Hc + (EYE * lens) / FAR };
      stage.classList.toggle("is-low", low); stage.style.setProperty("--floor", floor.toFixed(0) + "px");
    }

    /** Where you stand and look at x on the walk. */
    function pose(x) {
      const i = clamp(Math.floor(x), 0, N - 1), t = clamp(x - i), end = i === N - 1, a = side(i);
      const turn = ease(t), k = ease(clamp(t * 1.12 - 0.06)), face = (s) => s * (FAR - A) * -1; // your back is near the other wall
      const yaw = end ? a * lerp(90, 186, turn) : a * lerp(90, -90, turn);
      const px = end ? lerp(face(a), a * -1.1, k) : lerp(face(a), face(-a), k), z = i * GAP + (end ? lerp(0, 7.4, k) : lerp(0, GAP, k));
      return { x: px, z, yaw: (yaw * Math.PI) / 180 };
    }
    const angle = (i) => OPEN * ease(clamp((S.x - (i - 0.66)) / 0.58)); // a door is wide open just before you face it
    /** The camera, with the step aside and, inside, the last metres up to the page. */
    function camera() {
      const p = pose(S.x), s = side(S.i), e = ease(clamp(S.e)), near = (G.PH * G.lens) / 2; // from here the page fills the window
      let fx = Math.sin(p.yaw), fz = Math.cos(p.yaw), x = p.x, y = EYE, z = p.z, shift = G.shift, cx = G.cx;
      const aside = 1 - e; x += -fz * (S.mx * 0.22 - cx) * aside; z += fx * (S.mx * 0.22 - cx) * aside; y += S.my * 0.1 * aside;
      if (e) { const d = lerp(FAR + BACK, near, e); x = s * (A + BACK - d); y = lerp(y, G.PH / 2, e); shift = lerp(shift, 0, e); }
      return { x, y, z, fx, fz, shift };
    }
    /** On the flat of the wall (or d behind it) in front of you, in stage px: x, y of a point u to the right and v up. */
    function screen(c, u, v, d) {
      const s = side(S.i), dist = A + d - c.x * s, k = (S.Hc / 2) * (G.lens / dist), uc = (c.z - S.i * GAP) * s;
      return { x: S.W / 2 + (u - uc) * k, y: S.Hc / 2 - ((v - c.y) * k + (c.shift * S.Hc) / 2), k };
    }

    // ---------- the picture ----------
    const doorsU = new Float32Array(20), tint = new Float32Array(20), crop = new Float32Array(4), pics = {}; // pics: slug -> image, only near ones
    let numbers = null;
    /** The numbers on the leaves, one square each. */
    function numerals() {
      const c = numbers ?? document.createElement("canvas"), q = 512; c.width = q * 5; c.height = q; const g = c.getContext("2d");
      g.fillStyle = "#fff"; g.font = `900 ${q * 1.02}px Anybody`; g.textAlign = "center"; g.textBaseline = "alphabetic"; try { g.fontVariationSettings = '"wdth" 100, "wght" 900'; } catch {}
      for (let i = 0; i < N; i++) g.fillText(String(i + 1), q * (i + 0.5), q * 0.88);
      return c;
    }
    const wide = () => (G.tall ? "" : "-wide");
    /** Pictures of the door you face and the one that comes: never more than two in memory. */
    function pictures() {
      const want = S.near ? [clamp(Math.floor(S.x), 0, N - 1), clamp(Math.floor(S.x) + 1, 0, N - 1)] : [];
      for (const k of Object.keys(pics)) if (!want.some((i) => walk[i].slug + wide() === k)) { release(pics[k]); delete pics[k]; }
      for (const i of want) {
        const k = walk[i].slug + wide(); if (pics[k]) continue;
        const im = pics[k] = new Image(); im.decoding = "async"; im.onload = () => { im.ok = true; S.dirty = true; }; im.src = `doors/${k}.webp`;
      }
    }
    const blank = document.createElement("canvas"); blank.width = blank.height = 1;
    const slot = (i) => i % 2; // neighbours never share one
    function textures() {
      const t = { PA: upload(blank), PB: upload(blank), NUM: upload(numbers, { mipmap: true }) };
      walk.forEach((b, i) => { const im = pics[b.slug + wide()]; if (im?.ok && Math.abs(S.x - i) < 1.02) t[slot(i) ? "PB" : "PA"] = upload(im, { mipmap: true }); });
      return t;
    }
    const gl = tile(room, "corridor", {
      fps: still ? 1 : 24, scale: 0.999, textures: () => textures(),
      uniforms: () => {
        const c = camera();
        walk.forEach((b, i) => {
          const im = pics[b.slug + wide()], has = im?.ok && Math.abs(S.x - i) < 1.02;
          if (has) { const a = G.PW / G.PH / (im.width / im.height); crop.set([Math.min(1, a), Math.min(1, 1 / a)], slot(i) * 2); }
          doorsU.set([side(i), i * GAP, angle(i), 0], i * 4); tint.set([...b.lin, has ? 1 + slot(i) : 0], i * 4);
        });
        return { DOOR: doorsU, TINT: tint, CROP: crop, DIM: [A, G.h, G.w, BACK], PAGE: [G.PW, G.PH, N, still ? 5 : 9], EYE: [c.x, c.y, c.z, G.lens], LOOK: [c.fx, c.fz, c.shift, 0] };
      },
    });
    walk.forEach((b) => { b.lin = linear(lightOf(b)); });
    if (room.classList.contains("no-gl")) el.classList.add("is-flat"); // no 3D here: the row of doors is the section
    numbers = numerals();
    // A slow machine gets a coarser picture, not a slower one.
    let slow = 0, fine = 0.999;
    const pace = (dt) => { slow = clamp(slow + (dt > 30 ? 1 : -0.5), 0, 40); if (slow >= 24 && fine > 0.5) { fine = Math.max(0.5, fine * 0.75); gl.scale(fine); slow = 0; } };

    /** Everything that follows you. */
    function show() {
      S.dirty = false; gl.touch();
      const stop = S.x < -0.3 ? "shut" : S.x > N - 0.5 ? "end" : "door", off = stop === "shut" ? clamp((S.x + 0.7) / 0.35) : stop === "end" ? N - S.x : Math.abs(S.x - S.i);
      const words = ease(clamp(1.25 - off * 5)) * clamp(1 - S.e * 5);
      stage.dataset.stop = stop; say.style.opacity = words.toFixed(3); say.style.visibility = words < 0.02 ? "hidden" : ""; stage.style.setProperty("--say", words.toFixed(3));
      const facing = stop !== "end" && Math.abs(S.x - S.i) < 0.02;
      hit.style.visibility = facing && !S.e ? "" : "hidden";
      if (!facing && !S.e) { site.classList.remove("is-on"); return; }
      const c = camera(), a = screen(c, -G.w / 2, G.h, 0), b = screen(c, G.w / 2, 0, 0), p = screen(c, 0, G.PH / 2, BACK), s = (G.PH * p.k) / S.Hc;
      hit.style.cssText += `;left:${a.x.toFixed(1)}px;top:${a.y.toFixed(1)}px;width:${(b.x - a.x).toFixed(1)}px;height:${(b.y - a.y).toFixed(1)}px`;
      site.classList.toggle("is-on", !!page.firstElementChild?.ready);
      site.style.clipPath = S.e >= 1 ? "none" : `inset(${Math.max(0, a.y).toFixed(1)}px ${Math.max(0, S.W - b.x).toFixed(1)}px ${Math.max(0, S.Hc - Math.min(b.y, p.y + (G.PH * p.k) / 2)).toFixed(1)}px ${Math.max(0, a.x).toFixed(1)}px)`;
      page.style.transform = `translate(${(p.x - (S.W * s) / 2).toFixed(1)}px,${(p.y - (S.Hc * s) / 2).toFixed(1)}px) scale(${s.toFixed(4)})`;
    }
    function put(i) { // face door i
      if (i === S.i) return; S.i = i; const b = walk[i];
      el.style.setProperty("--ground", b.ground); el.style.setProperty("--light", lightOf(b));
      const d = at.door; d.querySelector(".bd-n").textContent = N > 1 ? `Door ${i + 1} of ${N}` : ""; d.querySelector(".bd-name").textContent = b.name; d.querySelector(".bd-for").textContent = b.for + "."; d.querySelector(".bd-idea").textContent = b.idea;
      enter.href = hit.href = urlOf(b); enter.setAttribute("aria-label", `Walk into ${b.name}`);
      load();
    }
    function load() {
      page.replaceChildren(); site.classList.remove("is-on");
      if (!S.near || S.i < 0 || !still || asked) return;
      const b = walk[S.i];
      const im = new Image(); im.alt = ""; im.onload = () => { im.ready = true; S.dirty = true; }; im.src = `doors/${b.slug}${wide()}.webp`; page.append(im);
    }
    // The door already has a picture. Start a second site only when someone stops here or walks in.
    function preview() {
      if (page.firstElementChild || S.i < 0 || (still && !asked)) return;
      const b = walk[S.i];
      const f = document.createElement("iframe");
      f.title = b.name; f.src = urlOf(b); f.tabIndex = -1; f.inert = true;
      f.addEventListener("load", () => {
        try { f.contentWindow.addEventListener("keydown", (e) => { if (e.key === "Escape" && !e.defaultPrevented) step(); }); } catch { /* another origin */ }
        const ready = f.contentDocument?.fonts.ready ?? Promise.resolve();
        ready.then(() => requestAnimationFrame(() => {
          if (f.isConnected) { f.ready = true; S.dirty = true; }
        }));
      });
      page.append(f);
    }

    function measure() {
      const W = stage.clientWidth, Hc = stage.clientHeight; if (!W) return;
      S.W = W; S.Hc = Hc; S.H = svh.offsetHeight; S.top = track.getBoundingClientRect().top + scrollY; S.L = (track.offsetHeight - Hc) / (N + 1.15);
      plan(); pictures(); S.dirty = true;
    }
    new ResizeObserver(measure).observe(stage);
    document.fonts?.load("900 100px Anybody").then(() => { numerals(); release(numbers); S.dirty = true; measure(); });
    new IntersectionObserver(([e]) => { if (e.isIntersecting === S.near) return; S.near = e.isIntersecting; measure(); if (S.i < 0) put(0); else load(); }, { rootMargin: "60% 0px" }).observe(track);
    new IntersectionObserver(([e]) => { S.on = e.isIntersecting; if (S.on) measure(); }).observe(track);

    // Scroll in stops: 0 shut, 1 the first door open, 2 the second … N + 1 looking back. Each holds for a while, and when you
    // rest between two the nearer one comes to you.
    const hold = (x) => { const f = Math.floor(x); return f + ease(clamp((x - f - 0.09) / 0.82)); }, along = (h) => (h < 1 ? -0.7 + 0.7 * h : h - 1);
    onFrame((now, dt) => {
      if (!S.on) return;
      const mx = pointer.on ? pointer.x : 0, my = pointer.on ? pointer.y : 0;
      if (!still && !reduced && !S.inside && Math.abs(mx - S.mx) + Math.abs(my - S.my) > 0.002) { const k = 1 - Math.exp(-dt / 180); S.mx += (mx - S.mx) * k; S.my += (my - S.my) * k; S.dirty = true; }
      if (!S.inside) {
        const raw = clamp((view.y - S.top) / S.L, 0, N + 1);
        S.rest = clamp(S.rest + (view.y === S.y ? dt / 320 : -dt / 90)); S.y = view.y;
        let x = along(reduced ? Math.round(raw) : lerp(hold(raw), Math.round(raw), ease(S.rest)));
        if (S.fly) x = lerp(S.fly.x, x, S.fly.m);
        const i = clamp(Math.round(x), 0, N - 1); if (i !== S.i) put(i);
        if (x !== S.x) { S.x = x; pictures(); S.dirty = true; pace(dt); }
        if (S.near && !S.fly && S.rest === 1 && x === i) preview();
      }
      if (S.dirty) show();
    });
    const pointer = { on: false, x: 0, y: 0 };
    stage.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { pointer.on = true; pointer.x = (e.clientX / S.W) * 2 - 1; pointer.y = 1 - (e.clientY / S.Hc) * 2; } });
    stage.addEventListener("pointerleave", () => { pointer.on = false; });
    /** Stand in front of door i, open. The page scrolls there at once; you take your time. */
    function stand(i, fast, done) {
      if (S.fly) gsap.killTweensOf(S.fly);
      lenis.resize(); measure(); S.fly = fast || reduced ? null : { x: S.x, m: 0 };
      lenis.scrollTo(S.top + (i + 1) * S.L, { immediate: true, force: true }); view.y = lenis.scroll; S.rest = 1; S.y = view.y;
      if (S.fly) gsap.to(S.fly, { m: 1, duration: D.move, ease: "inOut", onComplete: () => {
        S.fly = null;
        if (S.on && S.i === i) done?.();
      } });
      else done?.();
    }

    // ---------- inside ----------
    const root = document.documentElement;
    /** While you are inside, nothing else on the page can be reached: Tab stays between the way back and the site. */
    function alone(on) {
      for (const n of [...document.body.children, ...el.parentElement.children, ...el.children, say, hit]) if (!n.contains(site) && n.tagName !== "SCRIPT") n.inert = on;
    }
    function go(inside, push = true) {
      if (inside === S.inside) return;
      if (inside) preview();
      const f = page.querySelector("iframe");
      if (inside) {
        stand(S.i, true); S.x = S.i; note(); S.inside = true; lenis.stop(); root.classList.add("is-inside"); site.classList.add("is-on"); alone(true);
        if (f && push) history.pushState({ ...history.state, inside: walk[S.i].slug }, "");
      } else { out.hidden = true; if (f) { f.inert = true; f.tabIndex = -1; } }
      gsap.to(S, { e: inside ? 1 : 0, mx: 0, my: 0, duration: reduced ? 0 : inside ? D.scene : D.move, ease: "inOut", overwrite: true, onUpdate: show, onComplete: () => {
        show();
        if (inside && !f) return leave(walk[S.i]);
        if (inside) { f.inert = false; f.tabIndex = 0; out.hidden = false; out.focus({ preventScroll: true }); }
        else { stand(S.i, true); home(true); }
      } });
    }
    /** Back in the corridor, as if you had never gone. */
    function home(focus) { gsap.killTweensOf(S); S.e = 0; S.inside = false; root.classList.remove("is-inside"); alone(false); lenis.start(); S.dirty = true; if (focus) enter.focus({ preventScroll: true }); }
    /** Out through the browser's own Back, so the button, Escape and Back are one thing. */
    const step = () => { if (S.inside && !out.hidden) { if (history.state?.inside) history.back(); else go(false); } };
    addEventListener("popstate", (e) => { if (S.inside && !e.state?.inside) go(false); });
    let late = 0;
    /** Open the build itself. It shows a small way back (builds/way-back.js), and place.js knows where you stood. */
    function leave(b) { leaving(); late = setTimeout(home, 8000); location.href = urlOf(b); }
    addEventListener("pageshow", (e) => { if (e.persisted) { clearTimeout(late); if (S.inside) { home(); measure(); } } });

    // ---------- how it was made ----------
    function how(b, from) {
      sheet.style.setProperty("--light", lightOf(b));
      sheet.innerHTML = `<div class="bd-sheet-in"><header><h3 id="bd-sheet-t">${esc(b.name)}</h3><button type="button" class="x bd-shut" autofocus>Close</button></header>
        <section><h4>What the agent was asked</h4><p class="bd-brief">${esc(b.brief ?? "Not written down yet.")}</p><p class="bd-row"><button type="button" class="btn go bd-copy">Copy the brief</button></p></section>
        ${(b.made ?? []).map(([t, d]) => `<section><h4>${esc(t)}</h4><p>${esc(d)}</p></section>`).join("")}
        <p class="bd-row"><a class="btn" href="${codeOf(b)}" target="_blank" rel="noopener">Read the code</a><a class="btn" href="${esc(urlOf(b))}" target="_blank" rel="noopener">Open in a tab</a></p></div>`;
      const copy = sheet.querySelector(".bd-copy"); copy.addEventListener("click", () => copyFrom(copy, b.brief));
      sheet.querySelector(".bd-shut").addEventListener("click", () => sheet.close());
      sheet.onclose = () => { lenis.start(); from.focus({ preventScroll: true }); };
      lenis.stop(); sheet.showModal(); sheet.scrollTop = 0;
    }
    sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close(); });
    $(".bd-how").addEventListener("click", (e) => how(walk[S.i], e.currentTarget));
    el.querySelectorAll("[data-how]").forEach((n) => n.addEventListener("click", () => how(list[n.dataset.how], n)));

    const plain = (e) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.button);
    const walkIn = (e) => { if (!plain(e)) return; e.preventDefault(); if (S.x < S.i - 0.05) stand(S.i, false, () => go(true)); else go(true); };
    enter.addEventListener("click", walkIn); hit.addEventListener("click", walkIn); out.addEventListener("click", step);
    acts.addEventListener("keydown", (e) => e.stopPropagation());
    el.querySelectorAll(".bd-card").forEach((a) => a.addEventListener("click", (e) => { if (plain(e)) leaving(); }));
    addEventListener("keydown", (e) => { if (e.key === "Escape" && S.inside) step(); });
  },
};
