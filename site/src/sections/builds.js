// Whole builds: complete sites made with the skill, each behind its own door.
//
// One dark wall. You come in far enough back to see every door ajar, each throwing the light of its build across the floor.
// Scrolling walks you up to the first door, then along the wall from door to door. In front of one, its leaves are wide open
// and the floor you read the words on is its light. Walking in is the same camera going on through the opening: the frame
// grows faster than what is behind it (two planes at two depths, see paint()) until it has passed you and you stand in the site.
//
// The room is one 2D canvas, drawn only when the camera moves: no layer per door, so it costs a phone one picture the size
// of the screen. Behind the current door runs the real site in an iframe. A phone can't hold a second site inside this one:
// it shows the still, and walking in opens the build itself.
//
// Everything comes from src/data/builds.json (index.js leaves the section out while the file is empty):
//   { "slug": "leaven", "name": "Leaven", "for": "Software that plans a bakery's night", "idea": "One sentence.", "ground": "#a9d2ee", "light": "#86ccff", "kind": "site", "brief": "Build …" }
//   ground is the build's own page colour, light what falls through its door; kind "app" puts the page in a phone-wide window;
//   brief is what the agent was asked, ready to copy; `page` replaces index.html when the way in is another file. Stills: public/doors/<slug>.webp (640 x 1210) and <slug>-wide.webp.
// ?build=<slug> shows any one folder of skills/taste-atlas/builds/ without an entry, for looking at a build while it is made.
// #door-<slug> stands you in front of that door: it is also how Back from a build finds its way home (see leave()).
import "./builds.css";
import { gsap, onFrame, view, reduced, opening, lenis } from "../lib/motion.js";
import entries from "../data/builds.json";
import { copyFrom } from "../lib/copy.js";

const asked = new URLSearchParams(location.search).get("build");
export const list = asked && /^[a-z0-9-]+$/.test(asked)
  ? [entries.find((b) => b.slug === asked) ?? { slug: asked, name: asked.replace(/-/g, " "), for: "Not listed yet", idea: "Opened by its folder name.", ground: "#d9e2ea", light: "#d9e2ea", kind: "site" }]
  : entries;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const NUM = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const urlOf = (b) => new URL(`gallery/skills/taste-atlas/builds/${b.slug}/${b.page ?? ""}`, document.baseURI).href;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${clamp(a).toFixed(3)})`;
const mix = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t)));
const DARK = [15, 15, 17];

const still = matchMedia("(pointer: coarse)").matches || !!window.__lite; // stills behind the doors, no second site in this one

export default {
  id: "builds",
  mount(el) {
    const N = list.length;
    list.forEach((b) => { b.rgb = rgb(b.light ?? b.ground); });
    el.style.setProperty("--n", N);
    el.style.setProperty("--lights", list.length > 1 ? list.map((b) => b.light ?? b.ground).join(",") : `${list[0].light ?? list[0].ground},${list[0].light ?? list[0].ground}`);
    el.innerHTML = `
      <div class="bd-track"><div class="bd-stage">
        <canvas class="bd-room" aria-hidden="true"></canvas>
        <div class="bd-site" hidden><div class="bd-page"></div></div>
        <header class="open wrapx">
          <h2 class="open-h"><span class="open-l"><span>${NUM[N] ?? N} ${N === 1 ? "door." : "doors."}</span></span> <span class="open-l"><span>Walk in.</span></span></h2>
          <div class="open-foot"><p class="open-lede">Whole sites an agent made from a brief and this skill.</p></div>
        </header>
        ${list.map((b, i) => `<a class="bd-hit" href="${esc(urlOf(b))}" data-i="${i}" draggable="false"><b>${esc(b.name)}</b><span class="sr">. ${esc(b.for)}</span></a>`).join("")}
        <div class="bd-say"><div><h3 class="bd-name"></h3><p class="bd-for"></p><p class="bd-idea"></p></div>
          <p class="bd-acts"><a class="btn bd-in">Walk in</a><span class="bd-more"><button type="button" class="bd-brief">Copy the brief</button><a class="bd-tab" target="_blank" rel="noopener">Open in a tab</a></span></p></div>
        <i class="bd-svh"></i>
        <button type="button" class="btn go bd-out" hidden>Back to the atlas</button>
      </div></div>`;
    const $ = (q) => el.querySelector(q);
    opening($(".open"));
    const track = $(".bd-track"), stage = $(".bd-stage"), room = $(".bd-room"), site = $(".bd-site"), page = $(".bd-page"), head = $(".open"), say = $(".bd-say"), enter = $(".bd-in"), out = $(".bd-out"), tab = $(".bd-tab"), svh = $(".bd-svh"), hits = [...el.querySelectorAll(".bd-hit")];
    const g = room.getContext("2d", { alpha: false });
    // i: the door you face; u: 0 across the room, 1 in front of a door; cam: where along the wall, in doors; e: 0 on the wall, 1 inside
    const S = { i: -1, u: 0, cam: 0, e: 0, rest: 1, near: false, on: false, inside: false, dirty: true, W: 0, H: 0, L: 1, top: 0, fly: null };
    let pics = [], G = null;

    // ---------- the plan of the room, in stage px. H is the height that is always visible; the canvas runs on below it ----------
    function plan() {
      const { W, H } = S, tall = W < H * 0.95, low = !tall && H < 520, top = 84;
      const far = head.offsetTop + head.offsetHeight + (low ? 30 : tall ? 40 : 78), F0 = H * (low ? 0.8 : tall ? 0.72 : 0.76), gap = (W - 2 * (tall ? 14 : 40)) / Math.max(N, tall ? 1 : 3);
      const h0 = Math.max(90, F0 - far), w0 = Math.min(gap * 0.7, h0 * 0.62);
      const F1 = low ? H * 0.9 : H - Math.max(tall ? 204 : 190, H * (tall ? 0.265 : 0.24)), h1 = low ? F1 - 18 : Math.min(F1 - top, W * 1.35);
      const w1 = tall ? Math.min(W * 0.8, h1 * 0.76) : low ? Math.min(h1 * 1.2, W * 0.42) : h1 * (W / H), cx = low ? W * 0.72 : W / 2;
      // on a desktop the opening has the shape of the screen, so the site behind it shows whole
      G = { tall, low, F0, F1, h0, w0, h1, w1, cx, step: tall || low ? W * 1.1 : W / 2 + w1 / 2 - 36, x0: (i) => W / 2 + (i - (N - 1) / 2) * gap };
      stage.classList.toggle("is-low", low); stage.classList.toggle("is-tall", tall);
      stage.style.setProperty("--dw", w1.toFixed(0) + "px"); stage.style.setProperty("--floor", F1.toFixed(0) + "px"); stage.style.setProperty("--dx", (cx - w1 / 2).toFixed(0) + "px");
    }
    /** Where door i stands on the screen now: centre, foot, size, how far open. */
    function rect(i) {
      const { u, cam, W, H } = S, h = G.h0 * (G.h1 / G.h0) ** u, w = G.w0 * (G.w1 / G.w0) ** u, t = G.h1 === G.h0 ? u : (h - G.h0) / (G.h1 - G.h0);
      let x = lerp(G.x0(i), G.cx + (i - cam) * G.step, t), y = lerp(G.F0, G.F1, t) - h / 2, k = 1;
      if (S.e) {
        const e = ease(clamp(S.e)), K = Math.max(W / G.w1, S.Hc / G.h1) * 1.04; k = 1 / lerp(1, 1 / K, e); // steady steps: distance, not size, falls evenly
        x = lerp(G.cx, W / 2, e) + (x - G.cx) * k; y = lerp(y, S.Hc / 2, e);
      }
      return { x, y, w: w * k, h: h * k, k, near: clamp(1 - Math.abs(i - cam)), open: lerp(0.5, lerp(0.35, 1, clamp(1.4 - Math.abs(i - cam) * 1.4)), t), t };
    }
    /** The page behind door d, W x Hc at scale s. It stands further back than the frame, starts at its own top and always fills the opening. */
    function behind(d) {
      const { W, Hc } = S, e = ease(clamp(S.e)), K = Math.max(W / G.w1, Hc / G.h1) * 1.04;
      const s0 = Math.max(G.h1 / Hc, G.w1 / W) * 1.02, far = (s0 - 1 / K) / (1 - s0);
      const s = S.e ? Math.max((s0 * (1 + far)) / (1 / d.k + far), Math.min(1, d.h / Hc), Math.min(1, d.w / W)) : Math.max(d.h / Hc, d.w / W) * 1.02;
      const top = d.y - d.h / 2;
      return { s, x: d.x, y: Math.min(lerp(top, (Hc - Hc * s) / 2, e), Math.max(0, top)) };
    }

    // ---------- the painter ----------
    const quad = (p, fill) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = fill; g.fill(); };
    function paint() {
      const { W, Hc } = S; if (!W || !room.width) return;
      const k = room.width / W, doors = list.map((b, i) => ({ b, i, ...rect(i) })).filter((d) => d.x + d.w * 1.2 > 0 && d.x - d.w * 1.2 < W).sort((a, b) => a.near - b.near);
      const cur = rect(clamp(Math.round(S.cam), 0, N - 1)), F = cur.y + cur.h / 2;
      g.setTransform(k, 0, 0, k, 0, 0); g.globalCompositeOperation = "source-over";
      g.fillStyle = "#0e0e10"; g.fillRect(0, 0, W, Hc);
      // light on the wall round every door
      g.globalCompositeOperation = "lighter";
      for (const d of doors) {
        const r = d.h * lerp(0.75, 1.05, d.t), gl = g.createRadialGradient(d.x, d.y, d.w * 0.3, d.x, d.y, r + d.w * 0.4), a = d.open * lerp(0.3, 0.42, d.t);
        gl.addColorStop(0, rgba(d.b.rgb, a)); gl.addColorStop(0.5, rgba(d.b.rgb, a * 0.32)); gl.addColorStop(1, rgba(d.b.rgb, 0));
        g.fillStyle = gl; g.fillRect(0, 0, W, F);
      }
      // the floor, and the light lying on it: a clear shape with a soft edge, spreading towards you
      g.globalCompositeOperation = "source-over"; g.fillStyle = "#09090a"; g.fillRect(0, F, W, Hc - F + 1);
      g.globalCompositeOperation = "lighter";
      const D = Math.max(1, Hc - F);
      for (const d of doors) {
        const slope = lerp(G.tall ? 0.16 : 0.34, G.tall ? 1.2 : 1.5, d.t) * d.open, gap = lerp(0.5, 1, clamp(d.open * 2 - 1)); // ajar leaves let less through
        for (const [soft, a] of [[0, 0.62], [0.05, 0.2], [0.11, 0.14]]) {
          const half = (d.w / 2) * gap + d.w * soft * 0.5, far = half + D * (slope + soft * 2), gr = g.createLinearGradient(0, F, 0, Hc);
          gr.addColorStop(0, rgba(d.b.rgb, a)); gr.addColorStop(0.55, rgba(d.b.rgb, a * lerp(0.42, 0.9, d.t))); gr.addColorStop(1, rgba(d.b.rgb, a * lerp(0, 0.72, d.t)));
          quad([[d.x - half, F], [d.x + half, F], [d.x + far, Hc], [d.x - far, Hc]], gr);
        }
      }
      g.globalCompositeOperation = "source-over";
      for (const d of doors) door(d);
    }
    function door(d) {
      const { x, y, w, h, b } = d, l = x - w / 2, t = y - h / 2, j = Math.max(3, h * 0.018);
      g.fillStyle = "#1b1b1e"; g.fillRect(l - j * 1.6, t - j * 1.6, w + j * 3.2, h + j * 1.6); // the frame
      g.fillStyle = rgba(b.rgb, 1); g.fillRect(l - j * 0.35, t - j * 0.35, w + j * 0.7, h + j * 0.35); // its lit inner edge
      const im = pics[d.i]; g.save(); g.beginPath(); g.rect(l, t, w, h); g.clip();
      g.fillStyle = b.ground; g.fillRect(l, t, w, h);
      if (im?.ok) { // cover, from the top, in the plane of the page behind
        const p = behind(d), pw = S.W * p.s, ph = S.Hc * p.s, c = Math.max(pw / im.width, ph / im.height);
        g.drawImage(im, p.x - (im.width * c) / 2, p.y, im.width * c, im.height * c);
      }
      if (d.t < 1) { const gr = g.createLinearGradient(0, t, 0, t + h); gr.addColorStop(0, rgba(b.rgb, 0.35 * (1 - d.t))); gr.addColorStop(1, rgba(b.rgb, 0.85 * (1 - d.t))); g.fillStyle = gr; g.fillRect(l, t, w, h); } // from far away it is light first, a page second
      g.restore();
      // two leaves, hinged at the sides, swinging towards you
      const a = lerp(0.32, 1.86, d.open), lw = w / 2, P = Math.max(h * 2.6, lw * 5.4), ex = S.W / 2, ey = y + h * 0.05, c = Math.cos(a), z = Math.sin(a) * lw, f = P / (P - z);
      const lit = clamp((a - 1.45) / 0.3); // past a right angle you see the side the light falls on
      for (const s of [-1, 1]) {
        const hx = x + s * lw, fx = ex + (hx - s * lw * c - ex) * f, tp = ey + (t - ey) * f, bt = ey + (t + h - ey) * f, gr = g.createLinearGradient(hx, 0, fx === hx ? fx + 1 : fx, 0);
        gr.addColorStop(0, rgba(mix([24, 24, 27], mix(b.rgb, DARK, 0.18), lit), 1)); gr.addColorStop(1, rgba(mix([34, 34, 38], mix(b.rgb, DARK, 0.66), lit), 1));
        quad([[hx, t], [fx, tp], [fx, bt], [hx, t + h]], gr);
        g.strokeStyle = rgba(b.rgb, lerp(0.95, 0.5, lit)); g.lineWidth = Math.max(1, j * 0.3); g.beginPath(); g.moveTo(fx, tp); g.lineTo(fx, bt); g.stroke(); // the edge that catches the light
        const hw = lerp(fx, hx, 0.14), hy = lerp(tp, bt, 0.52), hh = (bt - tp) * 0.05; g.strokeStyle = lit > 0.5 ? rgba(DARK, 0.7) : "#8d8a83"; g.lineWidth = Math.max(1.5, j * 0.5); g.beginPath(); g.moveTo(hw, hy - hh); g.lineTo(hw, hy + hh); g.stroke();
      }
    }

    /** Everything that follows the camera. */
    function show() {
      S.dirty = false; paint();
      const { u } = S, off = Math.abs(S.cam - Math.round(S.cam)), inFront = clamp(u * 5 - 4) * clamp(1 - off * 5), words = inFront * clamp(1 - S.e * 4);
      head.style.opacity = clamp(1 - u * 2.6).toFixed(3); head.style.transform = `translateY(${(-60 * u).toFixed(1)}px)`; head.style.visibility = u > 0.4 ? "hidden" : "";
      say.style.opacity = words.toFixed(3); say.style.visibility = words < 0.02 ? "hidden" : ""; say.style.transform = `translateX(${((Math.round(S.cam) - S.cam) * S.W * 0.5).toFixed(1)}px)`;
      hits.forEach((a, i) => {
        const d = rect(i), seen = !S.e && d.x + d.w / 2 > 8 && d.x - d.w / 2 < S.W - 8;
        a.style.visibility = seen ? "" : "hidden"; if (!seen) return;
        a.style.cssText = `left:${(d.x - d.w / 2).toFixed(1)}px;top:${(d.y - d.h / 2).toFixed(1)}px;width:${d.w.toFixed(1)}px;height:${d.h.toFixed(1)}px;--name:${clamp(1 - u * 4).toFixed(2)};--light:${list[i].light ?? list[i].ground}`;
      });
      const live = !!page.firstElementChild?.ready && inFront > 0.98; site.classList.toggle("is-on", live);
      if (live || S.e) {
        const d = rect(S.i), p = behind(d), x = d.x - d.w / 2, y = d.y - d.h / 2;
        site.style.clipPath = S.e >= 1 ? "none" : `inset(${Math.max(0, y).toFixed(1)}px ${Math.max(0, S.W - x - d.w).toFixed(1)}px ${Math.max(0, S.Hc - y - d.h).toFixed(1)}px ${Math.max(0, x).toFixed(1)}px)`;
        page.style.transform = `translate(${(p.x - (S.W * p.s) / 2).toFixed(1)}px,${p.y.toFixed(1)}px) scale(${p.s.toFixed(4)})`;
      }
    }
    function put(i) { // face door i
      if (i === S.i) return; S.i = i; const b = list[i];
      el.style.setProperty("--ground", b.ground); el.style.setProperty("--light", b.light ?? b.ground);
      const name = $(".bd-name"); name.textContent = b.name; name.style.setProperty("--len", b.name.length);
      $(".bd-for").textContent = b.for; $(".bd-idea").textContent = b.idea; enter.href = tab.href = urlOf(b); $(".bd-brief").hidden = !b.brief; enter.setAttribute("aria-label", `Walk into ${b.name}`);
      load();
    }
    function load() { // the running site behind the door you face; nothing while the section is away
      page.replaceChildren(); site.classList.remove("is-on"); site.hidden = still && !asked;
      if (!S.near || S.i < 0 || site.hidden) return;
      const b = list[S.i], f = document.createElement("iframe");
      f.title = b.name; f.src = urlOf(b); f.tabIndex = -1; f.inert = true; f.className = b.kind === "app" ? "is-app" : "";
      f.addEventListener("load", () => setTimeout(() => { f.ready = true; S.dirty = true; }, 500)); // the still stands in until it has drawn itself
      page.append(f);
    }
    function pictures() { // stills only while the section is near: four decoded pictures are 12 MB
      if (!S.near) { pics = []; room.width = room.height = 0; return; }
      const wide = !G.tall ? "-wide" : ""; if (pics.wide === wide) return;
      pics = list.map((b) => { const im = new Image(); im.decoding = "async"; im.onload = () => { im.ok = true; S.dirty = true; }; im.src = `doors/${b.slug}${wide}.webp`; return im; }); pics.wide = wide;
    }

    function measure() {
      const W = stage.clientWidth, Hc = stage.clientHeight; if (!W) return;
      S.W = W; S.Hc = Hc; S.H = svh.offsetHeight; S.top = track.getBoundingClientRect().top + scrollY; S.L = (track.offsetHeight - Hc) / (N + 0.3);
      plan(); if (S.near) { pictures(); const k = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5e6 / (W * Hc))), w = Math.round(W * k), h = Math.round(Hc * k); if (room.width !== w || room.height !== h) { room.width = w; room.height = h; } }
      S.dirty = true;
    }
    new ResizeObserver(measure).observe(stage);
    document.fonts?.ready.then(measure);
    new IntersectionObserver(([e]) => { if (e.isIntersecting === S.near) return; S.near = e.isIntersecting; if (S.i < 0) put(0); else load(); if (S.near) measure(); else pictures(); }, { rootMargin: "60% 0px" }).observe(el);
    new IntersectionObserver(([e]) => { S.on = e.isIntersecting; if (S.on) measure(); }).observe(track);

    // Scroll position in stops: 0 across the room, 1 in front of the first door, 2 the second … Each stop holds for a while
    // before the camera leaves it, and when you stop between two the nearer one comes to you.
    const hold = (x) => { const f = Math.floor(x); return f + ease(clamp((x - f - 0.22) / 0.56)); };
    onFrame(() => {
      if (!S.on || S.inside) return;
      const raw = clamp((view.y - S.top) / S.L, 0, N);
      S.rest = reduced ? 1 : clamp(S.rest + (view.y === S.y ? 0.035 : -0.12)); S.y = view.y;
      const x = lerp(hold(raw), Math.round(raw), ease(S.rest)); let u = clamp(x), cam = clamp(x - 1, 0, N - 1);
      if (S.fly) { const m = S.fly.m; if (S.fly.u > 0.2) cam = lerp(S.fly.cam, cam, m); u = lerp(S.fly.u, u, m); }
      const i = Math.round(cam); if (i !== S.i) put(i);
      if (u !== S.u || cam !== S.cam) { S.u = u; S.cam = cam; S.dirty = true; }
      if (S.dirty) show();
    });
    /** Go to a door from wherever you stand: the page scrolls there at once, the camera takes its time. */
    function stand(i, fast) {
      lenis.resize(); measure(); S.fly = fast || reduced ? null : { u: S.u, cam: S.cam, m: 0 };
      lenis.scrollTo(S.top + (i + 1) * S.L, { immediate: true, force: true }); S.rest = 1; S.y = view.y;
      if (S.fly) gsap.to(S.fly, { m: 1, duration: 0.9, ease: "inOut", onComplete: () => { S.fly = null; } });
    }

    const root = document.documentElement;
    function go(inside) {
      if (inside === S.inside) return;
      const f = page.querySelector("iframe");
      if (inside) { stand(S.i, true); S.u = 1; S.cam = S.i; S.inside = true; lenis.stop(); root.classList.add("is-inside"); site.classList.toggle("is-on", !!f); }
      else { out.hidden = true; if (f) { f.inert = true; f.tabIndex = -1; } }
      gsap.to(S, { e: inside ? 1 : 0, duration: reduced ? 0 : inside ? (f ? 1.3 : 0.9) : 0.8, ease: "inOut", overwrite: true, onUpdate: show, onComplete: () => {
        show();
        if (inside && !f) return leave();
        if (inside) { f.inert = false; f.tabIndex = 0; out.hidden = false; out.focus({ preventScroll: true }); }
        else home(true);
      } });
    }
    /** Back on the wall, as if you had never gone. */
    function home(focus) { gsap.killTweensOf(S); S.e = 0; S.inside = false; root.classList.remove("is-inside"); lenis.start(); S.dirty = true; if (focus) enter.focus({ preventScroll: true }); }
    /** A phone leaves for the build itself. The address keeps the door, so Back stands you in front of it again even when the
        browser had to load this page anew; when it kept the page (pageshow), only the camera has to step back out. */
    let late = 0;
    function leave() {
      try { history.scrollRestoration = "manual"; history.replaceState(history.state, "", "#door-" + list[S.i].slug); } catch {}
      late = setTimeout(home, 8000); location.href = urlOf(list[S.i]);
    }
    const clean = () => { if (/^#door-/.test(location.hash)) history.replaceState(history.state, "", location.pathname + location.search); };
    addEventListener("pageshow", (e) => { if (!e.persisted) return; clearTimeout(late); clean(); history.scrollRestoration = "auto"; if (S.inside) { home(); measure(); } });

    const plain = (e) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.button);
    enter.addEventListener("click", (e) => { if (plain(e)) { e.preventDefault(); go(true); } }); out.addEventListener("click", () => go(false));
    const brief = $(".bd-brief"); brief.addEventListener("click", () => copyFrom(brief, list[S.i].brief));
    site.addEventListener("click", () => go(true));
    hits.forEach((a, i) => a.addEventListener("click", (e) => { if (!plain(e)) return; e.preventDefault(); if (S.u > 0.8 && i === S.i) go(true); else stand(i); }));
    addEventListener("keydown", (e) => { if (e.key === "Escape" && S.inside && !out.hidden) go(false); });

    // #door-<slug>: the page above may still be growing (fonts, sections), so the place is taken again until it holds or someone scrolls
    const to = list.findIndex((b) => location.hash === "#door-" + b.slug);
    if (to >= 0) {
      history.scrollRestoration = "manual";
      let n = 0; const done = () => { clearInterval(again); clean(); history.scrollRestoration = "auto"; };
      const again = setInterval(() => { measure(); if (Math.abs(scrollY - S.top - (to + 1) * S.L) > 2) stand(to, true); if (++n > 14 && document.readyState === "complete") done(); }, 200);
      for (const ev of ["wheel", "touchstart", "keydown"]) addEventListener(ev, done, { once: true, passive: true });
    }
  },
};
