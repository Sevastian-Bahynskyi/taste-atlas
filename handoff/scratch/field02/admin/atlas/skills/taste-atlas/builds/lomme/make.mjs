// node make.mjs: writes everything that repeats from js/parts.js into the pages, between <!-- name --> markers,
// so the shop reads the same with JavaScript off and can never disagree with the model. Run it after changing parts.js or papercut.js.
import { readFileSync, writeFileSync } from "node:fs";
import { PARTS, COLOURS } from "./js/parts.js";
import { picture, section, shape, dims, extent, hatch } from "./js/drawing.js";
import { sheetSvg } from "./js/papercut.js";
const here = new URL("./", import.meta.url), save = (name, text) => writeFileSync(new URL(name, here), text);
const fill = (html, name, text) => { const re = new RegExp(`<!-- ${name} -->[\\s\\S]*?<!-- /${name} -->`); if (!re.test(html)) throw new Error(`no place for ${name}`); return html.replace(re, () => `<!-- ${name} -->${text}<!-- /${name} -->`); };
const list = (steps) => `<ol>${steps.map((s) => `<li>${s}</li>`).join("")}</ol>`, mins = (n) => `${n} minute${n > 1 ? "s" : ""}`, how = (p) => `${mins(p.job.minutes)}, ${p.job.tool.toLowerCase()}`;

let page = readFileSync(new URL("index.html", here), "utf8");
page = fill(page, "colours", Object.entries(COLOURS).map(([id, c], i) => `<label><input type="radio" name="colour" value="${id}"${i ? "" : " checked"}><span style="--a:${c.a};--b:${c.b}"></span><span class="sr-only">${c.name}</span></label>`).join(""));
page = fill(page, "labels", PARTS.map((p) => `<li data-part="${p.id}"><a href="#part-${p.id}"><b>${p.name}</b> <span>€${p.price}</span></a></li>`).join(""));
page = fill(page, "rail", PARTS.map((p) => `<li><a href="#part-${p.id}" data-go="${p.id}">${p.name}</a></li>`).join(""));
page = fill(page, "section", section(3));
// one article per part: a price tag on a string beside its shadow, or, without 3D, a plain list with the drawing in place of the shadow
page = fill(page, "tags", PARTS.map((p) => `
          <article class="tag" id="part-${p.id}" data-part="${p.id}">
            <div class="tag-pic cast">${picture(p.id, 1.6)}</div>
            <div class="tag-in"><h3><span>${p.name}</span><span>€${p.price}</span></h3><p>${p.does}</p><p class="small">${p.made}. ${p.grams} g. ${p.stock} on the shelf.</p>
            <button class="btn" type="button" data-add="${p.id}"><span>Add ${p.name.toLowerCase()} to basket</span></button>
            <details><summary>Change it: ${how(p)}</summary>${list(p.job.steps)}</details><button type="button" class="linkish" data-true="${p.id}"><span class="wide">Compare at true size</span><span class="short">True size</span></button></div>
          </article>`).join("") + "\n        ");
// all nine at one scale, each a shadow with its lines, a price and a button
page = fill(page, "plan", PARTS.map((p) => `
        <li data-part="${p.id}"><a class="cast" href="#part-${p.id}" aria-label="${p.name}, see it large">${picture(p.id, 1)}</a><p><b>${p.name}</b> <span>€${p.price}</span></p><button class="btn" data-size="s" type="button" data-add="${p.id}"><span>Add<span class="sr-only"> ${p.name.toLowerCase()}</span></span></button></li>`).join("") + "\n      ");
page = fill(page, "symptoms", PARTS.flatMap((p) => p.broken.map((b) => `<li><button type="button" data-broke="${p.id}"><span>${b}</span><span>${p.name}, €${p.price}</span></button></li>`)).join(""));
save("index.html", page);

// the cut paper as two flat pictures for a page without 3D; CSS uses them as masks, so they take the room's colours
const cut = sheetSvg(); save("img/paper.svg", cut.paper); save("img/paper-far.svg", cut.far);

const plate = (p) => { const k = p.id === "handle" ? 1.7 : p.id === "globe" ? 2.6 : 2.4, [w, u, d] = extent(p.id).map((v) => v * k), W = w * 2 + 130, H = u + d + 100; return `<svg class="drawn plate" viewBox="${-W / 2} ${-u - 48} ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${p.name}, drawn with its dimensions in millimetres"><defs>${hatch("h-" + p.id, 6)}</defs>${shape(p.id, k, { hatch: "h-" + p.id })}${dims(p.id, k)}</svg>`; };
const coins = PARTS.filter((p) => p.job.tool === "A coin").length, word = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"][coins];
save("repairs.html", `<!doctype html>
<html lang="en" data-colour="tomato">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>Nine Lomme repairs, one page to print</title><meta name="description" content="How to change every part of a Lomme lantern: the time, the tool, the steps and the dimensions."><link rel="icon" href="img/icon.svg" type="image/svg+xml"><link rel="preload" href="css/gabarito.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="css/site.css"></head>
<body class="manual">
<header class="top" data-band><a class="mark" href="index.html" aria-label="Lomme, back to the lantern">Lomme</a><nav aria-label="Page"><a href="index.html#parts">Buy a part</a></nav></header>
<main><header class="manual-head"><h1>Nine repairs</h1><p class="lede">You need your hands, and for ${word} of them a coin. Dimensions are in millimetres. The battery comes out first whenever you touch the light.</p><p class="screen-only"><button class="btn" type="button" id="print" hidden><span>Print them on one page</span></button></p></header>
<div class="plates">
${PARTS.map((p) => `<section id="${p.id}"><div class="cast">${plate(p)}</div><div class="steps"><h2>${p.name}</h2><p class="need">${mins(p.job.minutes)}. ${p.job.tool}. <a href="index.html#part-${p.id}">New ${p.name.toLowerCase()}, €${p.price}</a></p>${list(p.job.steps)}</div></section>`).join("\n")}
</div>
</main><footer class="foot"><p><b>This is a demo shop.</b> Lomme is an invented product.</p><nav aria-label="Footer"><a href="index.html">Back to the lantern</a></nav></footer>
<script>{ const b = document.getElementById("print"); b.hidden = false; b.onclick = () => print(); }</script><script src="../way-back.js" defer></script>
</body></html>
`);
console.log("index.html, repairs.html and the paper pictures written");
