// Writes the programme into index.html as plain HTML, so it is there without JavaScript and for search.
// Run after editing season.js:  node js/render-rows.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { SEASON, echo, euro, fmt, SEATS } from "./season.js";
const file = new URL("../index.html", import.meta.url), html = readFileSync(file, "utf8");
const arrow = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M1 6h9M6.5 2 10.5 6l-4 4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
const row = (c) => {
  const left = SEATS - c.sold, full = left === 0;
  return `      <li class="show" id="c-${c.id}" data-id="${c.id}"${full ? " data-full" : ""}>
        <time datetime="${c.date}T${c.time}"><b>${+c.date.slice(8)}</b><span>${fmt(c.date, { month: "long" })}</span><span>${fmt(c.date, { weekday: "short" })} ${c.time}</span></time>
        <div class="who"><h3><a href="book.html?c=${c.id}">${c.who}</a></h3>${c.with ? `<p class="with">${c.with}</p>` : ""}</div>
        <div class="works"><p>${c.works.join("<br>")}</p><p class="with why">${c.why}</p></div>
        <div class="facts"><p class="rings" style="--echo:${echo(c.sold).toFixed(2)}"><i></i>rings ${echo(c.sold).toFixed(1)} s</p><p class="price">${euro(c.price)}, ${full ? "sold out" : `${left} left`}</p><p class="pick">${full ? "Ask for returns" : "Choose a lift"}${arrow}</p></div>
        <canvas class="wall" data-wall="${c.id}" width="24" height="20" role="img" aria-label="${full ? "All 480 lamps taken" : `${c.sold} of 480 lamps taken`}"></canvas>
      </li>`;
};
writeFileSync(file, html.replace(/(<!--season-->)[\s\S]*?(<!--\/season-->)/, `$1\n${SEASON.map(row).join("\n")}\n      $2`));
console.log(`${SEASON.length} rows written`);
