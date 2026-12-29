import fs from 'fs';import {createRequire} from 'module';
const {chromium}=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
const d='f/node_modules/@fontsource';
const F=[['ysabeau-office',500,560],['gantari',480,560],['schibsted-grotesk',480,560],['albert-sans',480,560],['reddit-sans',480,560],['mona-sans',480,560]];
let css='',h='';
for(const [n,w,b] of F){const dir=`${d}-variable/${n}/files/`;const f=fs.readdirSync(dir).find(x=>/-latin-(wght|full|standard)-normal\.woff2/.test(x));css+=`@font-face{font-family:'${n}';src:url(data:font/woff2;base64,${fs.readFileSync(dir+f).toString('base64')});font-weight:100 900}`;
h+=`<div style="font-family:'${n}'"><h1 style="font-weight:${w}">Show me where<br>it hurts.</h1><p>I’m Judith Penhale, a physiotherapist in Carrow Bridge. The first appointment is 50 minutes and costs £68. ${n}</p><b style="font-weight:${b}">Shoulder 85° £276 — 4 to 6 visits</b></div>`}
{const n='alegreya-sans';css+=`@font-face{font-family:'${n}';src:url(data:font/woff2;base64,${fs.readFileSync(`${d}/${n}/files/alegreya-sans-latin-500-normal.woff2`).toString('base64')})}`;h+=`<div style="font-family:'${n}'"><h1 style="font-weight:500">Show me where<br>it hurts.</h1><p>I’m Judith Penhale, a physiotherapist in Carrow Bridge. The first appointment is 50 minutes and costs £68. ${n}</p><b style="font-weight:500">Shoulder 85° £276 — 4 to 6 visits</b></div>`}
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1500,height:1100}});
await p.setContent(`<style>${css}body{background:#C8D5DC;color:#12234A;display:grid;grid-template-columns:repeat(3,1fr);gap:40px;margin:30px}h1{font-size:68px;line-height:1;letter-spacing:-.015em;margin:0 0 14px}p{font-size:18px;line-height:1.45;margin:0 0 10px}b{font-size:22px}</style>${h}`);await p.waitForTimeout(400);await p.screenshot({path:'spec.png'});await b.close();
