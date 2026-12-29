import { createRequire } from "node:module"; import fs from "node:fs";
import { man, mom, wire, flyer, letter, C } from "./art.mjs";
const { chromium } = createRequire("/Users/seva/Developer/personal/Anna/it-takes-2/package.json")("playwright");
const css = `.m{fill:color-mix(in oklab,var(--a),var(--b) calc(var(--p)*100%))}.ms{stroke:color-mix(in oklab,var(--a),var(--b) calc(var(--p)*100%))}body{margin:0;display:grid;grid-template-columns:1fr 1fr;width:1600px}svg{width:800px;height:800px;overflow:hidden}`;
const w = wire();
const arts = { man:["#a9b9c2","#ffc50f",man()], mom:["#ff9ac2","#2b62e3",mom()], wire:["#fff","#fff",w.ground+w.waves+w.line+w.adult+w.kid], flyer:["#ee3423","#ee3423",flyer()] };
const which = process.argv[2] ? process.argv[2].split(",") : Object.keys(arts);
const b = await chromium.launch(); const p = await b.newPage({viewport:{width:1600,height:800}});
for (const k of which){ const [A,B,s]=arts[k];
 const S=(q,bg)=>`<svg viewBox="-520 -520 1040 1040" style="--p:${q};background:${bg}"><g transform="rotate(${q*180})">${s}</g></svg>`;
 await p.setContent(`<style>${css}</style>${S(0,A)}${S(1,B)}`);
 await p.evaluate(()=>{ document.querySelectorAll("svg").forEach(s=>{const q=+s.style.getPropertyValue("--p"); s.querySelectorAll("[data-slide]").forEach(e=>e.setAttribute("transform",`translate(0 ${(q*2-1)*e.dataset.slide})`)); s.querySelectorAll(".balls").forEach(g=>{const n=g.children.length;[...g.children].forEach((c,i)=>{const u=i/(n-1),a=Math.PI*u; const x0=-Math.cos(a)*112,y0=232+Math.sin(a)*170; const x1=-Math.cos(a)*330,y1=-90+Math.sin(a)*540; c.setAttribute("transform",`translate(${x0+(x1-x0)*q} ${y0+(y1-y0)*q}) scale(${.75+.45*q})`)})}); s.querySelectorAll(".puff").forEach(e=>e.setAttribute("transform",`scale(${.55+.75*q})`)); })});
 await p.screenshot({path:`shots/${k}.png`}); }
await b.close();
