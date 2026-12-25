// node make.mjs: writes everything that repeats from js/parts.js into the pages, between <!-- name --> markers,
// so the shop reads the same with JavaScript off and can never disagree with the model. Run it after changing parts.js.
import { readFileSync, writeFileSync } from "node:fs";
import { PARTS, COLOURS } from "./js/parts.js";
import { picture, section, shape, dims, extent, hatch } from "./js/drawing.js";
const here = new URL("./", import.meta.url), fill = (html, name, text) => html.replace(new RegExp(`<!-- ${name} -->[\\s\\S]*?<!-- /${name} -->`), () => `<!-- ${name} -->${text}<!-- /${name} -->`);
const list = (steps) => `<ol>${steps.map((s) => `<li>${s}</li>`).join("")}</ol>`, mins = (n) => `${n} minute${n > 1 ? "s" : ""}`;

let page = readFileSync(new URL("index.html", here), "utf8");
page = fill(page, "colours", Object.entries(COLOURS).map(([id, c], i) => `<label><input type="radio" name="colour" value="${id}"${i ? "" : " checked"}><span style="--a:${c.a};--b:${c.b}"></span><span class="sr-only">${c.name}</span></label>`).join(""));
const topDown = ["handle", "cap", "globe", "seals", "light", "dial", "body", "battery", "base"];
page = fill(page, "labels", topDown.map((id) => PARTS.find((p) => p.id === id)).map((p) => `<li data-part="${p.id}"><a href="#part-${p.id}"><b>${p.name}</b> <span>€${p.price}</span></a></li>`).join(""));
page = fill(page, "rail", PARTS.map((p) => `<li><a href="#part-${p.id}" data-go="${p.id}">${p.name}</a></li>`).join(""));
page = fill(page, "section", section(3));
page = fill(page, "rows", PARTS.map((p) => `
    <article class="row" id="part-${p.id}" data-part="${p.id}">
      <div class="row-pic">${picture(p.id, 1)}</div>
      <div class="row-what"><h3>${p.name}</h3><p>${p.does}</p><p class="row-made">${p.made}. ${p.grams} g. ${p.stock} on the shelf.</p></div>
      <div class="row-buy"><b>€${p.price}</b><button class="btn" type="button" data-add="${p.id}"><span>Add<span class="sr-only"> ${p.name.toLowerCase()}</span></span></button></div>
      <details><summary>How to change it: ${mins(p.job.minutes)}, ${p.job.tool.toLowerCase()}</summary>${list(p.job.steps)}<button type="button" class="linkish" data-true="${p.id}">Compare at true size</button></details>
    </article>`).join("") + "\n    ");
page = fill(page, "symptoms", PARTS.flatMap((p) => p.broken.map((b) => `<li><button type="button" data-broke="${p.id}"><span>${b}</span><span>${p.name}, €${p.price}</span></button></li>`)).join(""));
writeFileSync(new URL("index.html", here), page);

const plate = (p) => { const k = p.id === "handle" ? 1.7 : p.id === "globe" ? 2.6 : 2.4, [w, u, d] = extent(p.id).map((v) => v * k), W = w * 2 + 130, H = u + d + 100; return `<svg class="drawn plate" viewBox="${-W / 2} ${-u - 48} ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${p.name}, drawn with its dimensions in millimetres"><defs>${hatch("h-" + p.id, 6)}</defs>${shape(p.id, k, { hatch: "h-" + p.id })}${dims(p.id, k)}</svg>`; };
writeFileSync(new URL("repairs.html", here), `<!doctype html>
<html lang="en" data-colour="tomato">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Nine Lomme repairs, one page to print</title><meta name="description" content="How to change every part of a Lomme lantern: the time, the tool, the steps and the dimensions."><link rel="icon" href="img/icon.svg" type="image/svg+xml"><link rel="stylesheet" href="css/site.css"></head>
<body class="manual">
<header class="top over"><a class="mark" href="index.html">Lomme</a><nav aria-label="Page"><a href="index.html#parts">Buy a part</a></nav></header>
<main><h1>Nine repairs</h1><p class="lede">You need your hands, and for four of them a coin. Dimensions are in millimetres. The battery comes out first whenever you touch the light.</p>
${PARTS.map((p) => `<section id="${p.id}"><div>${plate(p)}</div><div><h2>${p.name}</h2><p class="need">${mins(p.job.minutes)}. ${p.job.tool}. New part €${p.price}.</p>${list(p.job.steps)}</div></section>`).join("\n")}
</main><footer class="foot"><p><b>This is a demo shop.</b> Lomme is an invented product.</p><nav aria-label="Footer"><a href="index.html">Back to the lantern</a></nav></footer><script src="../way-back.js" defer></script>
</body></html>
`);
console.log("index.html and repairs.html written from parts.js");
