// One clock repair shop, made by hand in twelve styles: another layout, another type and another clock each time, never
// a recolour. A page is { key, fonts, name, html() } (fonts: Google Fonts families, "|" between them) and may have live(root) -> stop() when it needs a canvas.
// Every clock has its hands in .ck-h, .ck-m and .ck-s; the room (styles.js) turns the first two through --h and --m; seconds run by themselves.
// All sizes are in cq units of the page, so a page is the same drawing at any size; below 700px it has its own layout.
const NAME = "Ostrava Clock Repair", CTA = "Bring one in", NAV = ["Repairs", "For sale", "Find us"];
const SAY = "Bring it in, stopped or not. The first look is free, and most go home within twelve days.";
const PRICES = [["Mantel clock", "€85"], ["Wall clock", "€110"], ["Longcase, at your home", "€240"]];

const btn = (t = CTA) => `<button type="button" class="sp-go">${t}</button>`;
const nav = `<p class="sp-nav">${NAV.map((x) => `<span>${x}</span>`).join("")}</p>`;
const dl = `<dl class="sp-dl">${PRICES.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>`;
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const pol = (r, deg) => { const a = (deg - 90) * Math.PI / 180; return [+(r * Math.cos(a)).toFixed(2), +(r * Math.sin(a)).toFixed(2)]; };
const ray = (r0, r1, deg, extra = "") => { const [x, y] = pol(r0, deg), [u, v] = pol(r1, deg); return `<path d="M${x} ${y}L${u} ${v}" ${extra}/>`; };
/** A clock face around 0,0 with a radius of 100. */
const clock = (inside, cls = "") => `<div class="sp-clock ${cls}" data-clock><svg viewBox="-100 -100 200 200" aria-hidden="true">${inside}</svg></div>`;
const hands = (h, m, s = "") => `<g class="ck-h">${h}</g><g class="ck-m">${m}</g><g class="ck-s">${s}</g>`;
/** A gear outline: n teeth between radii r0 and r1. */
const gear = (n, r0, r1) => { let d = ""; for (let i = 0; i < n; i++) { const a = 360 / n; for (const [r, k] of [[r0, 0], [r1, 0.18], [r1, 0.5], [r0, 0.68]]) d += (d ? "L" : "M") + pol(r, (i + k) * a).join(" "); } return d + "Z"; };

export const PAGES = [
  { key: "swiss", fonts: "Inter+Tight:wght@500;800", name: "Swiss Style", html: () => `
    ${clock(`<circle r="99" fill="#fff"/>${range(60, (i) => ray(i % 5 ? 90 : 72, 97, i * 6, `stroke="#111" stroke-width="${i % 5 ? 2.4 : 6.4}"`))}${hands('<path d="M-4.4 20H4.4L3.4 -58H-3.4Z" fill="#111"/>', '<path d="M-3.4 22H3.4L2.4 -90H-2.4Z" fill="#111"/>', '<path d="M0 28V-62" stroke="#e30613" stroke-width="2"/><circle cy="-62" r="8.4" fill="#e30613"/>')}`)}
    <h3>We open<br>the clocks<br>other shops<br>won’t.</h3>
    <div class="sp-cols"><p><b>${NAME}</b></p><p>${SAY}</p>${dl}${btn()}</div>` },

  { key: "deco", fonts: "Limelight|Josefin+Sans:wght@400;600", name: "Art Deco", html: () => `
    <svg class="sp-art" viewBox="-800 -340 1600 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="dg" x2="0" y2="1"><stop stop-color="#f6e3a8"/><stop offset=".5" stop-color="#c8973c"/><stop offset="1" stop-color="#8d6220"/></linearGradient></defs>
      <g stroke="url(#dg)" fill="none">${range(72, (i) => ray(i % 3 ? 250 : 215, i % 3 ? (i % 2 ? 520 : 640) : 1100, i * 5, `stroke-width="${i % 3 ? 1.2 : 3}" opacity="${i % 3 ? .55 : .95}"`))}</g>
      ${[[330, 0], [270, 26], [214, 52]].map(([w, k]) => `<path d="M${-w} 470V${90 + k}H${-w + 34}V${20 + k}H${-w + 68}V${-50 + k}A${w - 68} ${w - 68} 0 0 1 ${w - 68} ${-50 + k}V${20 + k}H${w - 34}V${90 + k}H${w}V470Z" fill="#0e0d0b" stroke="#d9ae58" stroke-width="3"/>`).join("")}
    </svg>
    ${clock(`<circle r="98" fill="#0e0d0b" stroke="#d9ae58" stroke-width="3"/><circle r="66" fill="none" stroke="#d9ae58" stroke-width="1.2"/>${range(12, (i) => `<path transform="rotate(${i * 30})" d="M0 -92L${i % 3 ? 5 : 9} -80L0 -${i % 3 ? 70 : 64}L${i % 3 ? -5 : -9} -80Z" fill="#e8c67a"/>`)}${range(24, (i) => ray(16, i % 2 ? 44 : 58, i * 15, 'stroke="#d9ae58" stroke-width=".9"'))}${hands('<path d="M0 8L6 -14L0 -50L-6 -14Z" fill="#f6e3a8"/>', '<path d="M0 8L4 -20L0 -82L-4 -20Z" fill="#f6e3a8"/>')}<circle r="5" fill="#0e0d0b" stroke="#f6e3a8" stroke-width="2"/>`)}
    <p class="sp-brand">${NAME}</p><div class="sp-plinth"></div>
    <h3><span>We open the clocks</span> <span>other shops won’t</span></h3>
    <div class="sp-l">${dl}</div><div class="sp-r"><p>${SAY}</p>${btn()}</div>` },

  { key: "seventies", fonts: "Shrikhand|DM+Sans:wght@500;700", name: "70s Retro", html: () => {
    const C = ["#4b1f12", "#b5371c", "#ec6a1c", "#f7a823", "#fbdc8f"], b = 42, r0 = 262, X = 1130, Y = 400;
    return `<svg class="sp-art" viewBox="0 0 1600 800" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">${C.map((c, i) => { const r = r0 + (4 - i) * b + b / 2; return `<path d="M-1200 ${Y + r}H${X}A${r} ${r} 0 0 0 ${X} ${Y - r}H-1200" fill="none" stroke="${c}" stroke-width="${b + 1}"/>`; }).join("")}</svg>
    ${clock(`<circle r="98" fill="#4b1f12"/><circle r="84" fill="#fbdc8f"/><circle r="50" fill="#f7a823"/><circle r="26" fill="#ec6a1c"/>${range(12, (i) => { const [x, y] = pol(68, i * 30); return `<circle cx="${x}" cy="${y}" r="${i % 3 ? 5 : 9}" fill="${i % 3 ? "#ec6a1c" : "#b5371c"}"/>`; })}${hands('<path d="M0 10V-42" stroke="#4b1f12" stroke-width="13" stroke-linecap="round"/>', '<path d="M0 12V-72" stroke="#4b1f12" stroke-width="8" stroke-linecap="round"/>')}<circle r="8" fill="#fbdc8f"/>`)}
    <h3>We open the clocks other shops won’t</h3>
    <p class="sp-b sp-b1">${NAME}</p><p class="sp-b sp-b2">${NAV.join("<i></i>")}</p>
    ${PRICES.map(([a, p], i) => `<p class="sp-b sp-p${i}"><span>${a}</span> <b>${p}</b></p>`).join("")}
    <div class="sp-foot"><p>${SAY}</p>${btn()}</div>`; } },

  { key: "paper", fonts: "Playfair+Display:wght@900|Old+Standard+TT:ital,wght@0,400;0,700;1,400|UnifrakturCook:wght@700", name: "Newspaper / Broadsheet", html: () => `
    <header><p>Open Tuesday to Saturday,<br>nine to five</p><h4>The Ostrava Clock</h4><p>First look free.<br>Stopped or not</p></header>
    <p class="sp-date"><span>No. 71</span><span>Repairs, sales and house calls</span><span>Twelve days, most of them</span></p>
    <div class="sp-body"><div class="sp-lead"><h3>We open the clocks other shops won’t</h3><div class="sp-text"><p><span class="sp-cap">B</span>ring it in, stopped or not. The first look is free, and most go home within twelve days.</p><p>The longcase stays where it stands. We come to the house, take the movement away and leave the case with you.</p><p>If a part can no longer be bought it is cut here, on a lathe older than most of the clocks.</p></div></div>
      <figure>${clock(`<defs><pattern id="hat" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 0H3" stroke="#17130e" stroke-width=".9"/></pattern><pattern id="hat2" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><path d="M0 0H3" stroke="#17130e" stroke-width=".8"/></pattern></defs>
        <circle r="98" fill="#f3ecdc" stroke="#17130e" stroke-width="2"/><path d="M98 0A98 98 0 0 1 -69 69L-60 60A85 85 0 0 0 85 0Z" fill="url(#hat)"/><path d="M69 69A98 98 0 0 1 -69 69L-60 60A85 85 0 0 0 60 60Z" fill="url(#hat2)"/><circle r="85" fill="none" stroke="#17130e" stroke-width="1.4"/><circle r="60" fill="none" stroke="#17130e" stroke-width=".8"/>${range(60, (i) => ray(80, 85, i * 6, 'stroke="#17130e" stroke-width=".7"'))}${["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"].map((n, i) => `<text transform="rotate(${i * 30})" y="-64" text-anchor="middle" font-size="14" font-weight="700" fill="#17130e">${n}</text>`).join("")}<circle r="30" fill="url(#hat)" opacity=".5"/>${hands('<path d="M-2 8L-2 -26C-9 -32 -7 -42 0 -52C7 -42 9 -32 2 -26L2 8Z" fill="#17130e"/>', '<path d="M-1.6 10L-1.6 -50C-6 -55 -5 -62 0 -78C5 -62 6 -55 1.6 -50L1.6 10Z" fill="#17130e"/>')}<circle r="4" fill="#17130e"/>`)}<figcaption>The dial of a wall clock, open for cleaning.</figcaption></figure>
      <aside><h5>Prices</h5>${dl}<div class="sp-coupon"><p>Cut this out and</p>${btn("bring one in")}</div></aside></div>` },

  { key: "blueprint", fonts: "Saira+Condensed:wght@600|Share+Tech+Mono", name: "Blueprint / Technical", html: () => {
    const Y = 380, part = (x, r, inner) => `<g transform="translate(${x} ${Y}) scale(.36 1)">${inner}</g>`, ln = 'fill="none" stroke="#dcebff"';
    const lead = (x, y, n) => `<path d="M${x} ${y}V118" stroke="#dcebff" stroke-width="1" opacity=".7"/><circle cx="${x}" cy="100" r="18" ${ln} stroke-width="1.6"/><text x="${x}" y="107" text-anchor="middle">${n}</text>`;
    return `<svg class="sp-art" viewBox="0 0 1600 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path d="M560 ${Y}H1560" stroke="#dcebff" stroke-width="1.4" stroke-dasharray="22 6 4 6"/>
      ${part(1450, 0, `<circle r="158" ${ln} stroke-width="3"/><circle r="142" ${ln} stroke-width="1.4"/><circle r="20" ${ln} stroke-width="2"/>`)}
      ${part(1330, 0, `<path d="${gear(48, 118, 134)}" ${ln} stroke-width="2"/><circle r="92" ${ln} stroke-width="1.4"/>${range(5, (i) => ray(20, 92, i * 72, 'stroke="#dcebff" stroke-width="3"'))}<circle r="20" ${ln} stroke-width="2"/>`)}
      ${part(1220, 0, `<path d="${gear(30, 74, 90)}" ${ln} stroke-width="2"/><circle r="54" ${ln} stroke-width="1.4"/><circle r="14" ${ln} stroke-width="2"/>`)}
      ${part(1110, 0, `<circle r="150" ${ln} stroke-width="3"/>${[45, 135, 225, 315].map((a) => { const [x, y] = pol(118, a); return `<circle cx="${x}" cy="${y}" r="12" ${ln} stroke-width="2"/>`; }).join("")}<path d="${gear(18, 36, 48)}" ${ln} stroke-width="2"/>`)}
      <g font-size="20" fill="#fff" stroke="none">${lead(1110, Y - 150, "2")}${lead(1220, Y - 90, "3")}${lead(1330, Y - 134, "4")}${lead(1450, Y - 158, "5")}</g>
      <g stroke="#dcebff" stroke-width="1.2"><path d="M560 640V700M1000 640V700M560 690H1000M560 690l14 -5v10zM1000 690l-14 -5v10z" fill="#dcebff"/></g><text x="780" y="678" text-anchor="middle" font-size="20" fill="#fff">Ø 330</text></svg>
    ${clock(`<circle r="99" fill="#123f8a" stroke="#fff" stroke-width="1.4"/><circle r="92" fill="none" stroke="#dcebff" stroke-width=".5"/>${range(60, (i) => ray(i % 5 ? 88 : 80, 92, i * 6, `stroke="#fff" stroke-width="${i % 5 ? .5 : 1.4}"`))}<path d="M-112 0H112M0 -112V112" stroke="#dcebff" stroke-width=".4" stroke-dasharray="7 2 1.4 2"/><path d="${gear(32, 34, 40)}" fill="none" stroke="#dcebff" stroke-width=".5" opacity=".7"/><path d="${gear(20, 17, 22)}" transform="translate(42 -28)" fill="none" stroke="#dcebff" stroke-width=".5" opacity=".7"/>${hands('<path d="M-3 12V-40L0 -56L3 -40V12Z" fill="#123f8a" stroke="#fff" stroke-width="1.2"/>', '<path d="M-2.2 14V-66L0 -84L2.2 -66V14Z" fill="#123f8a" stroke="#fff" stroke-width="1.2"/>', '<path d="M0 20V-86" stroke="#ffd23f" stroke-width="1"/>')}<circle r="3.4" fill="#123f8a" stroke="#fff"/>`)}
    <h3>We open the clocks other shops won’t</h3><p class="sp-say">${SAY}</p>${btn()}
    <table><tbody>${PRICES.map(([a, p], i) => `<tr><td>${i + 1}</td><td>${a}</td><td>${p}</td></tr>`).join("")}<tr><td colspan="2">${NAME}</td><td>1 : 2</td></tr></tbody></table>`; } },

  { key: "neo", fonts: "Dela+Gothic+One|Familjen+Grotesk:wght@500;700", name: "Neo-brutalism", html: () => `
    <div class="sp-t sp-t1"><p>${NAME}</p><h3>We open the clocks other shops won’t.</h3></div>
    <div class="sp-t sp-t2">${clock(`<circle r="97" fill="#fff" stroke="#000" stroke-width="6"/>${range(12, (i) => `<rect x="-5" y="-88" width="10" height="${i % 3 ? 10 : 22}" transform="rotate(${i * 30})"/>`)}${hands('<rect x="-7" y="-50" width="14" height="62"/>', '<rect x="-5" y="-78" width="10" height="92"/>', '<rect x="-2.5" y="-82" width="5" height="100" fill="#ff5c39"/>')}<circle r="10" fill="#ff5c39" stroke="#000" stroke-width="5"/>`)}</div>
    ${PRICES.map(([a, p], i) => `<div class="sp-t sp-q sp-q${i}"><b>${p}</b><span>${a}</span></div>`).join("")}
    <div class="sp-t sp-t3"><p>The first look is free.</p>${btn()}</div>
    <div class="sp-run" aria-hidden="true"><p>${range(2, () => `<span>${range(6, () => "Stopped? Good. Bring it. ✱ ")}</span>`)}</p></div>` },

  { key: "skeuo", fonts: "Libre+Caslon+Display|Libre+Caslon+Text", name: "Skeuomorphism", html: () => `
    ${clock(`<defs><radialGradient id="bz" cx=".35" cy=".28" r=".85"><stop stop-color="#fff3c4"/><stop offset=".3" stop-color="#d9a94a"/><stop offset=".62" stop-color="#8a5a18"/><stop offset=".82" stop-color="#e6bd62"/><stop offset="1" stop-color="#5a3608"/></radialGradient><linearGradient id="bz2" x2="1" y2="1"><stop stop-color="#5a3608"/><stop offset=".5" stop-color="#e9c67a"/><stop offset="1" stop-color="#fff0bf"/></linearGradient><radialGradient id="en" cx=".42" cy=".36" r=".8"><stop stop-color="#fffdf5"/><stop offset=".7" stop-color="#efe6d0"/><stop offset="1" stop-color="#bba981"/></radialGradient><linearGradient id="gl" x1=".2" x2=".75" y2="1"><stop stop-color="#fff" stop-opacity=".75"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient><filter id="hs" x="-1" y="-.2" width="3" height="1.6"><feDropShadow dx="2.4" dy="3.4" stdDeviation="1.3" flood-color="#3a2408" flood-opacity=".55"/></filter></defs>
      <circle r="99" fill="url(#bz)"/><circle r="88" fill="url(#bz2)"/><circle r="82" fill="url(#en)"/>${range(60, (i) => ray(i % 5 ? 75 : 72, 77, i * 6, `stroke="#2a1c0c" stroke-width="${i % 5 ? .7 : 2}"`))}${range(12, (i) => { const [x, y] = pol(62, (i || 12) * 30); return `<text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" fill="#2a1c0c">${i || 12}</text>`; })}
      <g filter="url(#hs)">${hands('<path d="M-2.4 8L-3 -30L0 -46L3 -30L2.4 8Z" fill="#1d2a4d"/>', '<path d="M-1.8 10L-2.4 -54L0 -72L2.4 -54L1.8 10Z" fill="#1d2a4d"/>', '<path d="M0 18V-70" stroke="#a3261c" stroke-width="1"/>')}</g><circle r="4.4" fill="url(#bz)"/><path d="M-62 -52A82 82 0 0 1 70 -42C40 -20 -20 -6 -78 -26A82 82 0 0 1 -62 -52Z" fill="url(#gl)" opacity=".6"/>`)}
    <div class="sp-plate"><i></i><i></i><i></i><i></i><p>${NAME}</p><h3>We open the clocks other shops won’t</h3></div>
    <div class="sp-tags">${PRICES.map(([a, p]) => `<div><b>${p}</b><span>${a}</span></div>`).join("")}</div>
    <div class="sp-note"><p>${SAY}</p>${btn()}</div>` },

  { key: "riso", fonts: "Bowlby+One|Work+Sans:wght@500;600;700", name: "Risograph", html: () => `
    <div class="sp-sun"></div><div class="sp-dots"></div>
    ${clock(`<circle r="92" fill="none" stroke="#1f4fd8" stroke-width="5"/>${range(12, (i) => { const [x, y] = pol(76, i * 30); return i % 3 ? `<circle cx="${x}" cy="${y}" r="4.6" fill="#1f4fd8"/>` : `<rect x="-5" y="-86" width="10" height="22" transform="rotate(${i * 30})" fill="#1f4fd8"/>`; })}${hands('<path d="M-6 14H6V-46H-6Z" fill="#1f4fd8"/>', '<path d="M-4 16H4V-74H-4Z" fill="#1f4fd8"/>')}<circle r="10" fill="#1f4fd8"/>`)}
    <h3 data-t="We open the clocks other shops won’t"><span>We open the clocks other shops won’t</span></h3>
    <p class="sp-brand">${NAME}</p><div class="sp-low"><p>${SAY}</p>${dl}${btn()}</div>` },

  { key: "pixel", fonts: "Press+Start+2P", name: "Pixel Art", live: pixelTown, html: () => `
    <canvas class="sp-town" aria-hidden="true"></canvas><div class="sp-clock sp-hit" data-clock></div>
    <ul class="sp-menu">${PRICES.map(([a, p]) => `<li><span>${a.replace(", at your home", "")}</span><b>${p}</b></li>`).join("")}</ul>
    <div class="sp-box"><p>${NAME}</p><h3>We open the clocks other shops won’t.</h3>${btn()}</div>` },

  { key: "constr", fonts: "Big+Shoulders+Display:wght@800;900|Oswald:wght@600", name: "Constructivism", html: () => `
    <svg class="sp-art" viewBox="0 0 1600 760" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M-200 760V-200H760Z" fill="#141210"/><path d="M1600 760L690 760L1600 300Z" fill="#141210"/></svg>
    ${clock(`<circle r="98" fill="#efe4cf"/><circle r="80" fill="none" stroke="#141210" stroke-width="8"/>${range(12, (i) => `<rect x="${i % 3 ? -3 : -6}" y="-70" width="${i % 3 ? 6 : 12}" height="${i % 3 ? 10 : 20}" transform="rotate(${i * 30})" fill="#141210"/>`)}${hands('<path d="M-11 18H11L4 -46H-4Z" fill="#cc1f17"/>', '<path d="M-8 22H8L2.4 -72H-2.4Z" fill="#141210"/>')}<circle r="8" fill="#efe4cf"/>`)}
    <div class="sp-tilt"><h3><span>We open</span><span>the clocks</span></h3><p>other shops won’t</p></div>
    <p class="sp-brand">Ostrava<br>Clock<br>Repair</p><div class="sp-low"><p>${SAY}</p>${dl}${btn()}</div>` },

  { key: "web1", fonts: "Comic+Neue:wght@700", name: "Lo-fi Web 1.0", html: () => `
    <div class="sp-win"><p class="sp-title"><span>${NAME} - Netscape</span><i>_</i><i>□</i><i>×</i></p><p class="sp-bar">${["Back", "Forward", "Reload", "Home", "Print"].map((x) => `<span>${x}</span>`).join("")}</p><p class="sp-url"><span>Location:</span><b>http://www.ostrava-clocks.example/~pavel/index.html</b></p>
      <div class="sp-doc"><h3>~ We open the clocks other shops won’t! ~</h3><hr>
        <div class="sp-tb"><div>${clock(`<rect x="-98" y="-98" width="196" height="196" fill="#c0c0c0"/><path d="M-98 98V-98H98" fill="none" stroke="#fff" stroke-width="7"/><path d="M98 -98V98H-98" fill="none" stroke="#606060" stroke-width="7"/><circle r="80" fill="#fff" stroke="#000" stroke-width="3"/>${range(12, (i) => { const [x, y] = pol(64, (i || 12) * 30); return `<text x="${x}" y="${y + 6}" text-anchor="middle" font-size="18" font-weight="700" fill="#00c">${i || 12}</text>`; })}${hands('<path d="M0 6V-36" stroke="#000" stroke-width="7"/>', '<path d="M0 6V-54" stroke="#000" stroke-width="4"/>', '<path d="M0 10V-56" stroke="red" stroke-width="2"/>')}<circle r="4"/>`)}</div>
        <div><p class="sp-new"><b>NEW!!</b> ${SAY}</p><table>${PRICES.map(([a, p]) => `<tr><td>${a}</td><td>${p}</td></tr>`).join("")}</table>${btn()}</div></div>
        <p class="sp-links">[ ${NAV.map((x) => `<u>${x}</u>`).join(" | ")} | <u>Guestbook</u> ]</p><p class="sp-count">You are visitor <span>0</span><span>0</span><span>1</span><span>9</span><span>9</span><span>6</span></p><p class="sp-dig">Under construction since 1996</p></div></div>` },

  { key: "cut", fonts: "Londrina+Solid:wght@900|Nunito:wght@700", name: "Cut-paper", html: () => {
    const L = [["#0f4c46", 1.13], ["#157062", 1], ["#2f9a7d", .86], ["#8cc9a1", .73], ["#f3dfb4", .6], ["#f6a96c", .49], ["#ee6a4d", .385]];
    // a wobbly ring: the same hand cuts every layer, a little differently
    const blob = (r, k) => { const n = 11, p = Array.from({ length: n }, (_, i) => pol(r * (1 + 0.055 * Math.sin(i * 2.3 + k * 1.7) + 0.035 * Math.sin(i * 4.1 + k)), (i / n) * 360 + k * 9)); let d = ""; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], z = p[(i + n - 1) % n], y = p[(i + 2) % n]; if (!i) d += `M${a.join(" ")}`; d += `C${[a[0] + (b[0] - z[0]) / 6, a[1] + (b[1] - z[1]) / 6, b[0] - (y[0] - a[0]) / 6, b[1] - (y[1] - a[1]) / 6, ...b].map((v) => v.toFixed(1)).join(" ")}`; } return d + "Z"; };
    const leaf = (x, y, s, a, c) => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${s})" d="M0 0C24 -30 30 -86 0 -132C-30 -86 -24 -30 0 0ZM0 -14V-104M0 -40L13 -58M0 -40L-13 -58M0 -66L11 -82M0 -66L-11 -82" fill="${c}" stroke="#0003" stroke-width="2"/>`;
    return `<svg class="sp-art" viewBox="-800 -400 1600 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><filter id="cp" x="-.1" y="-.1" width="1.2" height="1.25"><feDropShadow dx="0" dy="9" stdDeviation="8" flood-color="#03211e" flood-opacity=".5"/></filter></defs><g class="sp-lay">${L.map(([c, r], k) => `<path d="M-1700 -1100H1700V1100H-1700Z${blob(r * 460, k)}" fill="${c}" fill-rule="evenodd" filter="url(#cp)"/>`).reverse().join("")}</g>
      <g class="sp-leaves" filter="url(#cp)">${leaf(-760, 420, 1.9, 24, "#2f9a7d")}${leaf(-650, 430, 1.5, 48, "#8cc9a1")}${leaf(-790, 330, 1.2, 62, "#ee6a4d")}${leaf(770, 420, 2, -26, "#157062")}${leaf(660, 440, 1.5, -50, "#f6a96c")}${leaf(800, 300, 1.3, -66, "#8cc9a1")}${leaf(720, -420, 1.6, 200, "#2f9a7d")}${leaf(-730, -420, 1.5, 158, "#157062")}</g></svg>
    ${clock(`<g>${range(12, (i) => `<path transform="rotate(${i * 30 + (i % 2 ? 3 : -3)})" d="M-6 -88L7 -90L5 -${i % 3 ? 76 : 66}L-5 -${i % 3 ? 75 : 67}Z" fill="#fff6e0"/>`)}</g><g class="sp-hd">${hands('<path d="M-7 12L8 13L5 -48L-4 -50Z" fill="#fff6e0"/>', '<path d="M-5 14L6 13L3 -77L-3 -75Z" fill="#fff6e0"/>')}<circle r="10" fill="#f3dfb4"/></g>`)}
    <h3 aria-label="We open the clocks other shops won’t">${["We", "open", "the", "clocks", "other", "shops", "won’t"].map((w, i) => `<span aria-hidden="true" style="--r:${[-4, 3, -2, 2, -3, 3, -2][i]}deg">${w}</span>`).join(" ")}</h3>
    <p class="sp-brand">${NAME}</p><div class="sp-low"><p>${SAY}</p>${btn()}</div><div class="sp-pr">${PRICES.map(([a, p], i) => `<p style="--r:${[-3, 2, -1.5][i]}deg"><b>${p}</b>${a}</p>`).join("")}</div>`; } },
];

/* ---------- Pixel Art: a night street at a quarter of an old screen, drawn pixel by pixel ---------- */
function pixelTown(root) {
  const cv = root.querySelector(".sp-town"), g = cv.getContext("2d"), hit = root.querySelector(".sp-hit"), stage = root.parentElement;
  let W = 0, H = 0, raf = 0, last = 0, wall = null;
  const P = { sky: ["#10143a", "#171c4d", "#222a66", "#343b82", "#524a96"], far: "#1c1f4a", mid: "#2b2558", brick: "#8a3f4c", brickD: "#6c2d40", brickL: "#a9545a", roof: "#3a2350", win: "#ffd36b", winD: "#e08c3c", stone: "#4a4a78", stoneL: "#5e5e92", white: "#fff4d6", ink: "#1a1230" };
  const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
  const rnd = (i) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
  /** Everything that never moves is painted once and copied back each frame. */
  function paint() {
    const r = root.getBoundingClientRect(), px = Math.max(2, Math.round(Math.min(r.height / 150, r.width / 110)));
    W = Math.ceil(root.clientWidth / px); H = Math.ceil(root.clientHeight / px); if (!W || !H) return false;
    cv.width = W; cv.height = H; g.imageSmoothingEnabled = false;
    const ground = Math.round(H * (W < H ? 0.6 : 0.68)), tall = W < H, tx = Math.round(tall ? W * 0.5 : W * 0.34), tw = 44;
    P.sky.forEach((c, i) => { const h = Math.ceil(ground / 5); R(c, 0, i * h, W, h); if (i) for (let x = i % 2; x < W; x += 2) R(P.sky[i - 1], x, i * h, 1, 1); });
    for (let i = 0; i < 60; i++) R(i % 7 ? "#8d92d6" : "#fff4d6", rnd(i) * W, rnd(i + 99) * ground * 0.7, 1, 1);
    const mx = tall ? W - 20 : W * 0.82, my = Math.round(H * 0.2); for (let y = -9; y <= 9; y++) { const w = Math.round(Math.sqrt(90 - y * y)); R("#fff4d6", mx - w, my + y, w * 2, 1); } R("#e8d9a8", mx - 4, my - 3, 3, 2); R("#e8d9a8", mx + 2, my + 3, 4, 2);
    for (const [c, a, b, base] of [[P.far, 17, 26, 34], [P.mid, 23, 20, 20]]) for (let x = -5, i = 0; x < W; i++) { const w = a + rnd(i + a) * 12 | 0, h = base + rnd(i + b) * b | 0; R(c, x, ground - h, w, h); for (let k = 0; k < 5; k++) R(c, x + k, ground - h - 5 + k, w - k * 2, 1); for (let wy = 5; wy < h - 6; wy += 8) for (let wx = 3; wx < w - 3; wx += 6) if (rnd(i * 31 + wx * 7 + wy) > 0.72) R("#c98a4a", x + wx, ground - h + wy, 2, 3); x += w + 1; }
    // the shop with its clock tower
    const top = ground - 88, x0 = tx - tw / 2, shop = (x, y, w, h) => { R(P.brick, x, y, w, h); for (let yy = 0; yy < h; yy += 4) { R(P.brickD, x, y + yy + 3, w, 1); for (let xx = (yy / 4) % 2 ? 0 : 4; xx < w; xx += 8) R(P.brickD, x + xx, y + yy, 1, 3); } R(P.brickL, x, y, 1, h); };
    shop(x0 - 26, ground - 40, tw + 52, 40); shop(x0, top, tw, 88); R(P.roof, x0 - 28, ground - 44, tw + 56, 5); R("#573a72", x0 - 28, ground - 44, tw + 56, 1);
    for (let k = 0; k < 22; k++) { R(P.roof, tx - 1 - k * 1.2, top - 22 + k, 2 + k * 2.4, 1); if (k % 4 === 0) R("#573a72", tx - 1 - k * 1.2, top - 22 + k, 2 + k * 2.4, 1); } R("#ffd36b", tx - 1, top - 30, 2, 8); R(P.stoneL, x0 - 2, top, tw + 4, 3);
    for (let y = -17; y <= 17; y++) { const w = Math.round(Math.sqrt(306 - y * y)); R(P.ink, tx - w, top + 25 + y, w * 2, 1); } for (let y = -15; y <= 15; y++) { const w = Math.round(Math.sqrt(238 - y * y)); R(P.white, tx - w, top + 25 + y, w * 2, 1); }
    for (let i = 0; i < 12; i++) { const [x, y] = pol(12.6, i * 30); R(P.ink, Math.round(tx + x) - 1, Math.round(top + 25 + y) - 1, i % 3 ? 1 : 2, i % 3 ? 1 : 2); }
    for (const x of [x0 - 21, x0 + tw + 6]) { R(P.ink, x - 1, ground - 32, 17, 22); R(P.win, x, ground - 31, 15, 20); R(P.winD, x, ground - 15, 15, 4); R(P.ink, x + 7, ground - 31, 1, 20); R(P.ink, x + 3, ground - 21, 4, 6); R(P.ink, x + 10, ground - 24, 3, 9); }
    R(P.ink, tx - 8, ground - 26, 16, 26); R("#2f6d62", tx - 7, ground - 25, 14, 25); R(P.win, tx - 5, ground - 22, 10, 9); R("#ffd36b", tx + 4, ground - 9, 1, 2); R("#c43b4e", x0 - 2, ground - 37, tw + 4, 7); for (let i = 0; i < tw + 4; i += 6) R("#fff4d6", x0 - 2 + i, ground - 37, 3, 7);
    R(P.stoneL, 0, ground, W, 2); R(P.stone, 0, ground + 2, W, H); for (let y = ground + 6, i = 0; y < H; y += 6, i++) for (let x = (i % 2) * 6; x < W; x += 12) { R("#3c3c66", x, y, 1, 5); R("#3c3c66", x, y + 5, 12, 1); }
    for (const x of tall ? [6] : [W * 0.56, W * 0.94]) { const q = Math.round(x); R(P.ink, q, ground - 38, 2, 40); R(P.ink, q - 3, ground - 44, 8, 7); R(P.win, q - 2, ground - 43, 6, 5); for (let y = 0; y < 8; y++) R("#ffd36b22", q - 12 + y, ground + 2 + y, 26 - y * 2, 1); }
    wall = document.createElement("canvas"); wall.width = W; wall.height = H; wall.getContext("2d").drawImage(cv, 0, 0); wall.at = { tx, cy: top + 25, ground, W };
    const s = root.clientWidth / W; Object.assign(hit.style, { left: `${(tx - 20) * s}px`, top: `${(top + 5) * s}px`, width: `${40 * s}px`, height: `${40 * s}px` });
    return true;
  }
  const hand = (deg, len, c, w) => { for (let r = 0; r <= len; r++) { const [x, y] = pol(r, deg); R(c, Math.round(wall.at.tx + x - w / 2), Math.round(wall.at.cy + y - w / 2), w, w); } };
  const CAT = ["..X...X....", "..XXXXX....", "..XOXOX....", "..XXXXX...X", "...XXXXX..X", "...XXXXXX.X", "...XXXXXXX.", "...X.XX.X.."];
  function frame(now) {
    raf = requestAnimationFrame(frame); if (now - last < 80) return; last = now; if (!wall && !paint()) return;
    g.drawImage(wall, 0, 0); const cs = getComputedStyle(stage), h = parseFloat(cs.getPropertyValue("--h")) || 0, m = parseFloat(cs.getPropertyValue("--m")) || 0;
    hand(m, 11, P.ink, 1); hand(h, 7, P.ink, 2); R("#c43b4e", wall.at.tx - 1, wall.at.cy - 1, 2, 2);
    const cx = Math.round(wall.at.tx + 46), blink = (now % 3400) < 160; CAT.forEach((row, y) => [...row].forEach((c, x) => c !== "." && R(c === "O" && !blink ? "#9dff6b" : "#141026", cx + x, wall.at.ground - 8 + y, 1, 1)));
    for (let i = 0; i < 7; i++) { const k = (now / 2600 + i / 7) % 1; R(`rgba(200,200,240,${0.5 * (1 - k)})`, wall.at.tx + 30 + Math.sin(k * 6 + i) * 3 + k * 8, wall.at.ground - 46 - k * 26, 2 + k * 2, 2); }
  }
  const ro = new ResizeObserver(() => { wall = null; }); ro.observe(root); paint(); raf = requestAnimationFrame(frame);
  return () => { cancelAnimationFrame(raf); ro.disconnect(); };
}
