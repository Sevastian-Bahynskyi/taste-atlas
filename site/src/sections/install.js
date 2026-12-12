// Install (Builder E): I03 agent session replay in a terminal slab (types itself when in view, pausable,
// replayable), I01 the real install lines with a lime Copy that scrambles to "Copied" and draws a tick,
// I04 a quiet caustics floor under the slab (one shader tile, greyed and dimmed by a scrim).
import "./install.css";
import { gsap, reduced } from "../lib/motion.js";
import { tile } from "../lib/stage.js";
import thinks from "../data/thinks.json";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const REPO = "https://github.com/Sevastian-Bahynskyi/taste-atlas";
const CLONE = "git clone https://github.com/Sevastian-Bahynskyi/taste-atlas.git ~/.taste-atlas";
const TARGETS = [
  { id: "claude", label: "Claude Code", link: "ln -s ~/.taste-atlas/skills/taste-atlas ~/.claude/skills/taste-atlas" },
  { id: "codex", label: "Codex", link: "ln -s ~/.taste-atlas/skills/taste-atlas ~/.codex/skills/taste-atlas" },
];
const WDTH = { adopt: 50, adapt: 100, invent: 150 };
const PAUSE_AFTER = new Set([6, 13]); // beats 7 and 14: let the reader catch up

export default {
  id: "install",
  mount(el) {
    const session = thinks.session;
    el.innerHTML = `
      <div class="install-head wrapx">
        <h2 class="install-title kick">Install it.<br>Then ask.</h2>
        <p class="install-lede">Clone once. Link into Claude Code or Codex. Ask your agent for a screen or a fix.</p>
      </div>
      <div class="install-grid wrapx">
        <div class="install-left">
          <div class="install-floor" aria-hidden="true"><div class="install-scrim"></div></div>
          <section class="install-term" aria-label="A real session, replayed">
            <header class="install-bar">
              <span class="install-bar-t">~/studio/landing <b>claude</b></span>
              <span class="install-ctl">
                <button type="button" class="install-btn install-pause" aria-pressed="false" data-cursor="Pause">Pause</button>
                <button type="button" class="install-btn install-replay" data-cursor="Replay">Replay</button>
              </span>
            </header>
            <ol class="install-lines" aria-hidden="true"></ol>
            <ol class="sr">${session.map((l) => `<li>${l.who === "user" ? "You" : l.who === "tool" ? "Agent opens" : "Agent"}: ${esc(l.text)}</li>`).join("")}</ol>
          </section>
        </div>
        <div class="install-right">
          <div class="install-tabs" role="tablist" aria-label="Where to install">
            ${TARGETS.map((t, i) => `<button type="button" role="tab" class="install-tab" id="install-tab-${t.id}" aria-controls="install-p-${t.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${t.label}</button>`).join("")}
            <span class="install-tab-ink" aria-hidden="true"></span>
          </div>
          ${TARGETS.map((t, i) => `
            <div class="install-panel" role="tabpanel" id="install-p-${t.id}" aria-labelledby="install-tab-${t.id}"${i ? " hidden" : ""}>
              <pre class="install-cmd"><code><span class="install-ln"><span class="install-ps">$ </span>${esc(CLONE)}</span><span class="install-ln"><span class="install-ps">$ </span>${esc(t.link)}</span></code></pre>
              <button type="button" class="install-copy" data-copy="${esc(CLONE + "\n" + t.link)}" data-cursor="Copy">
                <span class="install-copy-t">Copy</span><span class="install-copy-k">${TICK}</span>
              </button>
            </div>`).join("")}
          <ul class="install-notes">
            <li>Also install what it hands off to: Impeccable, emil-design-eng, apple-design, frontend-design, Expo.</li>
            <li>MIT. <a href="${REPO}" target="_blank" rel="noopener" data-cursor="Open">Read the source</a>.</li>
          </ul>
        </div>
      </div>`;

    mountTabs(el);
    mountCopy(el);
    mountReplay(el, session);
    mountFloor(el);
  },
};

/* ------------------------------------------------------------ tabs */
function mountTabs(el) {
  const tabs = [...el.querySelectorAll(".install-tab")], ink = el.querySelector(".install-tab-ink");
  const panels = [...el.querySelectorAll(".install-panel")];
  const place = (t, anim) => gsap.to(ink, { x: t.offsetLeft, width: t.offsetWidth, duration: anim && !reduced ? 0.3 : 0, ease: "out" });
  const set = (i, focus) => {
    tabs.forEach((t, j) => { t.setAttribute("aria-selected", String(i === j)); t.tabIndex = i === j ? 0 : -1; });
    panels.forEach((p, j) => { p.hidden = i !== j; });
    place(tabs[i], true);
    if (focus) tabs[i].focus();
    if (!reduced) gsap.fromTo(panels[i].querySelector(".install-cmd"), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3, ease: "out" });
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => set(i));
    t.addEventListener("keydown", (e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); set((i + 1) % tabs.length, true); } });
  });
  document.fonts?.ready.then(() => place(tabs[0], false));
  requestAnimationFrame(() => place(tabs[0], false));
  addEventListener("resize", () => place(tabs.find((t) => t.getAttribute("aria-selected") === "true"), false));
}

/* ------------------------------------------------------------ I01 copy */
async function write(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;opacity:0;left:-9999px";
    document.body.append(ta); ta.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch { ok = false; }
    ta.remove(); return ok;
  }
}
function mountCopy(el) {
  el.querySelectorAll(".install-copy").forEach((b) => {
    const t = b.querySelector(".install-copy-t"), tick = b.querySelector(".install-copy-k path");
    gsap.set(tick, { strokeDashoffset: 1 });
    let timer = 0;
    b.addEventListener("click", async () => {
      const ok = await write(b.dataset.copy);
      clearTimeout(timer);
      b.classList.add("is-copied");
      const label = ok ? "Copied" : "Select it";
      if (reduced) t.textContent = label;
      else gsap.to(t, { duration: 0.35, scrambleText: { text: label, chars: "upperAndLowerCase", speed: 1 }, overwrite: true });
      gsap.fromTo(tick, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: reduced ? 0 : 0.32, ease: "out", delay: 0.08 });
      timer = setTimeout(() => {
        b.classList.remove("is-copied");
        if (reduced) t.textContent = "Copy";
        else gsap.to(t, { duration: 0.3, scrambleText: { text: "Copy", chars: "upperAndLowerCase", speed: 1 }, overwrite: true });
        gsap.to(tick, { strokeDashoffset: 1, duration: 0.2 });
      }, 1000);
    });
  });
}

/* ------------------------------------------------------------ I03 session replay */
function mountReplay(el, session) {
  const list = el.querySelector(".install-lines"), term = el.querySelector(".install-term");
  const pauseBtn = el.querySelector(".install-pause"), replayBtn = el.querySelector(".install-replay");
  let token = 0, userPause = false, offscreen = true, running = false, done = false;
  const paused = () => userPause || offscreen;

  const sleep = (ms, my) => new Promise((res, rej) => {
    let left = ms, last = performance.now();
    const step = () => {
      if (my !== token) return rej(new Error("stale"));
      const now = performance.now();
      if (!paused()) left -= now - last;
      last = now;
      if (left <= 0) res(); else setTimeout(step, Math.min(left, 30));
    };
    setTimeout(step, Math.min(ms, 30));
  });

  const caret = document.createElement("span");
  caret.className = "install-caret";

  function render(line, i) {
    const li = document.createElement("li");
    li.className = "install-l is-" + line.who;
    const opt = /^([ABC])\s+(adopt|adapt|invent)\s+(.*)$/.exec(line.text);
    if (opt) {
      li.classList.add("is-opt");
      li.dataset.opt = opt[1];
      li.innerHTML = `<span class="install-p">${opt[1]}</span><span class="install-kind" style="font-variation-settings:'wdth' ${WDTH[opt[2]]},'wght' 800">${opt[2]}</span><span class="install-x"></span>`;
      return { li, target: li.querySelector(".install-x"), text: opt[3] };
    }
    const p = line.who === "user" ? ">" : line.who === "tool" ? "~" : "";
    li.innerHTML = `${p ? `<span class="install-p">${p}</span>` : ""}<span class="install-x"></span>${line.who === "tool" ? '<span class="install-st"><i class="install-spin"></i></span>' : ""}`;
    if (i === session.length - 1) li.classList.add("is-last");
    return { li, target: li.querySelector(".install-x"), text: line.text };
  }

  async function play() {
    const my = ++token;
    running = true; done = false;
    list.innerHTML = "";
    term.classList.remove("is-done");
    try {
      for (let i = 0; i < session.length; i++) {
        const line = session[i];
        const { li, target, text } = render(line, i);
        list.append(li);
        target.after(caret);
        if (reduced) { target.textContent = text; }
        else if (line.who === "user") {
          await sleep(i ? 500 : 250, my);
          for (let k = 1; k <= text.length; k++) { target.textContent = text.slice(0, k); await sleep(34 + Math.random() * 46, my); }
          await sleep(260, my);
        } else if (line.who === "tool") {
          await sleep(160, my);
          target.textContent = text;
          await sleep(520 + Math.random() * 300, my);
          li.classList.add("is-ok");
          const st = li.querySelector(".install-st"); st.innerHTML = TICK;
          gsap.fromTo(st.querySelector("path"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.25, ease: "out" });
        } else {
          await sleep(140, my);
          for (let k = 0; k < text.length; k += 3) { target.textContent = text.slice(0, k + 3); await sleep(14, my); }
          target.textContent = text;
        }
        if (line.who === "user" && /^[ABC]$/.test(line.text.trim())) {
          const pick = list.querySelector(`.install-l.is-opt[data-opt="${line.text.trim()}"]`);
          pick?.classList.add("is-pick");
          list.querySelectorAll(".install-l.is-opt").forEach((o) => { if (o !== pick) o.classList.add("is-drop"); });
        }
        list.scrollTop = list.scrollHeight;
        if (PAUSE_AFTER.has(i)) await sleep(1300, my);
      }
      list.lastElementChild?.querySelector(".install-x")?.after(caret);
      term.classList.add("is-done");
      running = false; done = true;
    } catch { /* replaced by a newer run */ }
  }

  pauseBtn.addEventListener("click", () => {
    if (done) { play(); return; }
    userPause = !userPause;
    pauseBtn.setAttribute("aria-pressed", String(userPause));
    pauseBtn.textContent = userPause ? "Play" : "Pause";
    pauseBtn.dataset.cursor = userPause ? "Play" : "Pause";
    term.classList.toggle("is-paused", userPause);
  });
  replayBtn.addEventListener("click", () => {
    userPause = false; pauseBtn.setAttribute("aria-pressed", "false"); pauseBtn.textContent = "Pause"; term.classList.remove("is-paused");
    play();
  });
  new IntersectionObserver(([e]) => {
    offscreen = !e.isIntersecting;
    if (e.isIntersecting && !running && !done) play();
  }, { threshold: 0.35 }).observe(term);

  // The window is as tall as the finished session (measured from a hidden copy of its final lines), so it never
  // ends on a block of empty panel; a session taller than the cap scrolls inside it as it types.
  const ghost = document.createElement("ol");
  ghost.className = "install-lines install-ghost";
  ghost.setAttribute("aria-hidden", "true");
  session.forEach((line, i) => {
    const { li, target, text } = render(line, i);
    target.textContent = text;
    li.querySelector(".install-st")?.replaceChildren();
    if (li.dataset.opt === "B") li.classList.add("is-pick");
    ghost.append(li);
  });
  ghost.lastElementChild?.querySelector(".install-x")?.after(caret.cloneNode());
  term.append(ghost);
  let lastW = 0;
  const fit = () => {
    if (!term.offsetWidth) return;
    lastW = term.offsetWidth;
    const cap = Math.max(520, Math.round(innerHeight * 0.72));
    list.style.height = Math.min(cap, ghost.offsetHeight) + "px";
    if (running || done) list.scrollTop = list.scrollHeight;
  };
  new ResizeObserver(() => { if (term.offsetWidth !== lastW) fit(); }).observe(term);
  document.fonts?.ready.then(fit);
  fit();
}

/* ------------------------------------------------------------ I04 caustics floor */
function mountFloor(el) {
  const floor = el.querySelector(".install-floor");
  tile(floor, "caustics", { speed: 0.45, grey: 1, contrast: 1.25 });
}
