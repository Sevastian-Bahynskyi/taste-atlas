import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import * as A from "./art.mjs"; import { CLASSES, PRICE, DAYS } from "./data.mjs";
const here=path.dirname(fileURLToPath(import.meta.url)), W=path.join(here,"..");
const MAIL="hello@circus.example";
const fontf=(p)=>fs.readFileSync(path.join(W,"node_modules/@fontsource",p)).toString("base64");
const face=(fam,w,p)=>`@font-face{font-family:"${fam}";font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${fontf(p)}) format("woff2")}`;
const fonts=[face("Londrina Solid",400,"londrina-solid/files/londrina-solid-latin-400-normal.woff2"),face("Londrina Solid",900,"londrina-solid/files/londrina-solid-latin-900-normal.woff2"),face("Alegreya Sans",500,"alegreya-sans/files/alegreya-sans-latin-500-normal.woff2"),face("Alegreya Sans",700,"alegreya-sans/files/alegreya-sans-latin-700-normal.woff2")].join("");
let css=fs.readFileSync(path.join(here,"style.css"),"utf8"), js=fs.readFileSync(path.join(here,"app.js"),"utf8");
css=css.replace(/\/\*[\s\S]*?\*\//g,"").replace(/\n\s*/g,"\n"); js=js.replace(/^\s*\/\*.*?\*\/\s*$/gm,"").replace(/^\s+/gm,"").replace(/\n+/g,"\n");
const fix=s=>s.replace(/--l:-?([.\d]+)/g,(_,n)=>`--l:-${n}`);
const pic=(inner,cls="")=>`<svg class="pic ${cls}" viewBox="-500 -500 1000 1000" aria-hidden="true" focusable="false">${fix(inner)}</svg>`;
const l=A.letter, w=A.wire();
const art={
 man: pic(A.man(l("N","a","#6f8594","#2b62e3",{w:340,h:600})+l("O","z","#6f8594","#2b62e3",{w:350,h:620}))),
 mom: pic(A.mom(`<path fill-rule="evenodd" d="${A.L.O(900,980,.125)}" class="m" style="--a:#ffc50f;--b:#ffc50f"/>`,l("M","a","#ffc50f","#ffc50f",{w:400,h:640})+l("M","z","#ffc50f","#ffc50f",{w:400,h:640}))),
 wire: pic(w.ground+l("M","a","#fffdf8","#fffdf8",{w:460,h:640})+l("O","c","#fffdf8","#fffdf8",{w:420,h:660})+l("N","z","#fffdf8","#fffdf8",{w:410,h:640})+`<rect x="-900" y="0" width="1800" height="440" fill="#12a5b8" style="opacity:calc((1 - var(--p))*.62)"/><rect x="-900" y="-440" width="1800" height="440" fill="#12a5b8" style="opacity:calc(var(--p)*.62)"/>`+w.waves+w.line+w.adult+w.kid),
 flyer: pic(A.flyer(l("N","a","#ffb0cf","#ffb0cf",{w:270,h:600})+l("O","b","#ffb0cf","#ffb0cf",{w:290,h:620})+l("O","y","#ffb0cf","#ffb0cf",{w:290,h:620})+l("N","z","#ffb0cf","#ffb0cf",{w:270,h:600}))),
};
const logo=(gap=22)=>{ const o=A.L.O(360,560), h=A.L.H(330,540), g=(x,d)=>`<g transform="translate(${x} 280)"><path fill-rule="evenodd" d="${d}"/></g>`; return g(180,o)+g(360+gap+165,h)+g(360+gap*2+330+180,o); };
const LW=360*2+330+44;
const who=(c)=>`<div class="who" data-class="${c}" role="group" aria-label="${CLASSES[c].name}: who is coming?">${["adult","kid"].map(k=>{const q=CLASSES[c][k];return `<button type="button" data-who="${k}" aria-pressed="${k==="adult"}"><b>${k==="kid"?"Kids":"Grown-ups"}</b><span class="t">${DAYS[q.day].slice(0,3)} ${q.h}</span><small>${q.age}</small><small class="d">$${PRICE[k]} a class</small></button>`}).join("")}</div>`;
const tryit=c=>`<a class="btn" href="#trial" data-try="${c}">Try ${DAYS[CLASSES[c].adult.day]} ${c}, $${PRICE.trial}</a>`;
const hsort=h=>{const m=h.match(/(\d+)(?::(\d+))?\s*(am|pm|noon)/);let H=+m[1]%12;if(m[3]!=="am")H+=12;if(m[3]==="noon")H=12;return H*60+ +(m[2]||0)};
const slots=[1,2,3,6,0].map(d=>{ const s=[]; for(const c in CLASSES) for(const k of ["kid","adult"]) if(CLASSES[c][k].day===d) s.push({c,k,...CLASSES[c][k]}); s.sort((a,b)=>hsort(a.h)-hsort(b.h)); return `<li class="day" data-day="${d}"><b>${DAYS[d].slice(0,3)}</b><div>${s.map(q=>`<button class="slot" type="button" data-class="${q.c}" data-who="${q.k}" style="--c:${CLASSES[q.c].color}"><span>${q.h}</span><span>${CLASSES[q.c].name}</span><small>${q.k==="kid"?"kids ":""}${q.age}</small></button>`).join("")}</div></li>`; }).join("");
const after={iron:"The iron, letting off steam",cactus:"The cactus, in love",safe:"The safe, wide open",fish:"The fish, giggling",boot:"The boot, being rude"};
const things=A.things.map(([id,n,s])=>`<li class="thing-li"><button type="button" class="thing" aria-pressed="false" data-before="${n}" data-after="${after[id]}"><svg viewBox="14 0 292 272" aria-hidden="true"><g>${s}</g></svg><span>${n}</span></button></li>`).join("");
const grounds={juggling:["#ff9ac2","#2b62e3"],tightrope:["#b9b2e6","#ff9ac2"],trapeze:["#ee3423","#ee3423"],clowning:["#a9b9c2","#ff9ac2"]};
const opts=Object.keys(CLASSES).map(c=>`<label class="opt"><input type="radio" name="cls" value="${c}"${c==="juggling"?" checked":""}><span><span class="mini${c==="tightrope"?" horizon":""}" data-mini="#${c==="clowning"?"top":c}" style="--ga:${grounds[c][0]};--gb:${grounds[c][1]}"></span><b>${CLASSES[c].name}</b><small id="o-${c}"></small></span></label>`).join("");
const icon="data:image/svg+xml,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#ffc50f"/><circle cx="32" cy="33" r="23" fill="#c4200f"/><circle cx="31" cy="32" r="22" fill="#ee3423"/><path d="M18 27A15 15 0 0 1 27 18" fill="none" stroke="#ffd8cf" stroke-width="5" stroke-linecap="round"/></svg>`);
const share=fs.existsSync(path.join(W,"share.jpg"))?"data:image/jpeg;base64,"+fs.readFileSync(path.join(W,"share.jpg")).toString("base64"):icon;
const desc="Trapeze, juggling, tightrope and clowning for kids and grown-ups in the old city pool in Lower Tarrow, Ohio. A trial class is $8.";
const html=`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>OHO Circus School, Lower Tarrow</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#1c1633">
<meta property="og:title" content="OHO Circus School">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:image" content="${share}">
<link rel="icon" href="${icon}">
<style>${fonts}${css}</style>
</head>
<body>
<header>
 <a class="logo" href="#top" aria-label="OHO Circus School, back to the top"><svg viewBox="0 0 ${LW} 560" aria-hidden="true">${logo()}</svg></a>
 <nav aria-label="Main"><div class="links"><a href="#juggling">Juggling</a><a href="#tightrope">Tightrope</a><a href="#trapeze">Trapeze</a><a href="#clowning">Clowning</a><a href="#week">Week and prices</a></div><a class="btn ink" href="#trial">Trial class, $${PRICE.trial}</a><button type="button" class="btn paper menu" aria-expanded="false">Menu</button></nav>
</header>
<div id="page">
<main>
<section class="act on" id="top" aria-labelledby="h-top">
 <div class="stage sweep">${art.man}<button type="button" class="nosebtn" aria-label="Press the nose: turn him upside down"></button></div>
 <div class="side l cut"><h1 id="h-top">OHO Circus School</h1><p>Trapeze, juggling, tightrope and clowning for kids and grown-ups, in the old city pool in Lower Tarrow, Ohio.</p></div>
 <div class="side r cut"><p class="say" aria-live="polite"><span class="no">Monday, and he says no.</span><span class="on" hidden>Tuesday, 7 pm. You’re on.</span></p><button type="button" class="btn" id="turn">Turn him over</button></div>
</section>
<section class="act" id="juggling" aria-labelledby="h-j">
 <div class="stage sweep">${art.mom}</div>
 <div class="side l cut"><h2 id="h-j">Juggling</h2><p>You start with scarves, because they fall slowly. Then beanbags, because they don’t roll. Balls come last, and those you chase under the bleachers.</p></div>
 <div class="side r cut">${who("juggling")}${tryit("juggling")}</div>
</section>
<section class="act" id="tightrope" aria-labelledby="h-t">
 <div class="stage horizon">${art.wire}</div>
 <div class="side l cut"><h2 id="h-t">Tightrope</h2><p>The first wire is ten inches off the floor and somebody holds your hand. The last one crosses the shallow end, which still has water in it.</p></div>
 <div class="side r cut">${who("tightrope")}${tryit("tightrope")}</div>
</section>
<section class="act" id="trapeze" aria-labelledby="h-z">
 <div class="stage still">${art.flyer}</div>
 <div class="side l cut"><h2 id="h-z">Trapeze</h2><p>Your first trick is to hang by your knees and let go with your hands. You wear a belt on a rope, and the deep end under you is full of foam.</p><button type="button" class="btn ink" id="hang">Hang by your knees</button></div>
 <div class="side r cut">${who("trapeze")}${tryit("trapeze")}</div>
</section>
<section id="clowning" aria-labelledby="h-c">
 <h2 id="h-c">The nose is the smallest mask in the world</h2>
 <ul class="things">${things}</ul>
 <div class="clownrow"><div class="cut"><p id="nosesay" aria-live="polite" style="font:900 1.7rem/1.1 var(--head)">Put a nose on something.</p><p style="margin-top:.3rem">Clowning class works the same way. You put it on, you walk in, and you find out what is funny about you.</p></div><div class="cut">${who("clowning")}</div><div>${tryit("clowning")}</div></div>
</section>
<section id="week" aria-labelledby="h-w">
 <div class="poolwrap" tabindex="0" role="region" aria-label="Drawing of the old city pool, cut open"><div class="poolbox"><svg viewBox="0 0 1400 640" role="img" aria-label="The pool cut open: juggling by the bleachers, the wire over the shallow end, the trapeze over the deep end filled with foam, clowning in the changing room">${A.pool()}</svg>
 <span class="tag cut" style="left:12%;top:58.5%">Juggling, by the bleachers</span><span class="tag cut" style="left:33%;top:76%">Shallow end, 3 feet of water</span><span class="tag cut" style="left:67%;top:90%">Deep end, 9 feet of foam</span><span class="tag cut" style="left:85.5%;top:58.5%">Clowns, cabin 6</span></div></div>
 <div class="wk"><div><h2 id="h-w">The week</h2><ol>${slots}</ol><p style="margin-top:.9rem">Press a class to try it. Thursdays and Fridays we fix ropes.</p></div>
 <div class="facts"><div><h3>What it costs</h3><div class="price"><span class="hd">&nbsp;</span><span class="hd">Kids</span><span class="hd">Grown-ups</span><span class="first">Trial class</span><span class="first">$${PRICE.trial}</span><span class="first">$${PRICE.trial}</span><span>One class</span><span>$${PRICE.kid}</span><span>$${PRICE.adult}</span><span>Ten classes</span><span>$${PRICE.kid10}</span><span>$${PRICE.adult10}</span></div></div>
 <div><h3>What to wear</h3><p>Leggings that cover the backs of your knees, long sleeves, socks. No zippers, no belts, no rings. Tie your hair up.</p></div>
 <div><h3>For parents</h3><p>A class is 75 minutes, with ten kids and two teachers. You can stay and watch from the bleachers.</p></div>
 <div><h3>If you are scared</h3><p>Say so at the door. You can hold the bar with both feet on the floor for as long as you like.</p></div></div></div>
</section>
<section id="trial" aria-labelledby="h-b">
 <div class="trial"><h2 id="h-b">Come once for $${PRICE.trial}</h2>
 <div class="card">
  <form id="form" class="front" novalidate autocomplete="on">
   <fieldset><legend>Who is coming?</legend><div class="twob"><label class="opt"><input type="radio" name="who" value="adult" checked><span>A grown-up<small>14 and up</small></span></label><label class="opt"><input type="radio" name="who" value="kid"><span>A kid<small>6 to 13</small></span></label></div></fieldset>
   <fieldset class="four"><legend class="vh">Which class?</legend>${opts}</fieldset>
   <div class="row2"><fieldset><legend id="dayhead">Which day?</legend><div class="days" id="days"></div><p style="margin-top:.8rem">75 minutes. Come 15 minutes early, the changing rooms are a maze.</p><p class="lab" style="margin:1.9rem 0 .2rem">What to wear</p><p id="bring"></p></fieldset>
   <div><div class="pair kidonly" hidden><div class="field"><label for="kid">Kid’s name</label><input id="kid" name="kid" placeholder="Ada" autocomplete="off" aria-describedby="e-kid"><p class="err" id="e-kid" role="alert"></p></div><div class="field"><label for="age">Age</label><input id="age" name="age" inputmode="numeric" placeholder="8" autocomplete="off" aria-describedby="e-age"><p class="err" id="e-age" role="alert"></p></div></div>
   <div class="field"><label for="name">Your name</label><input id="name" name="name" placeholder="Rosa Lind" autocomplete="name" aria-describedby="e-name"><p class="err" id="e-name" role="alert"></p></div>
   <div class="field"><label for="more">Anything we should know? (you can skip this)</label><textarea id="more" name="note" rows="2" placeholder="A bad shoulder, a fear of heights"></textarea></div></div></div>
   <div class="send"><button class="btn" id="send" type="submit">Write the letter</button><p>This writes an email for you to read and send. You pay $${PRICE.trial} at the door.</p></div>
  </form>
  <div class="back" hidden><h3 id="backhead" tabindex="-1" style="outline:0;box-shadow:none">Your letter is ready. You send it.</h3>
   <dl class="letter"><dt>To</dt><dd>${MAIL}</dd><dt>Subject</dt><dd id="subj"></dd><dt class="vh">Letter</dt><dd style="grid-column:1/-1"><textarea id="body" aria-label="The letter, you can change it" spellcheck="false"></textarea></dd></dl>
   <div class="acts"><a class="btn" id="mail" href="mailto:${MAIL}">Open it in my email</a><button type="button" class="btn ink" id="copy">Copy the letter</button><button type="button" class="link" id="change" style="min-height:2.75rem">Turn back and change it</button></div>
   <p class="note" id="note2" hidden></p><p class="note" id="note" role="status"></p></div>
 </div></div>
</section>
</main>
<footer>
 <button type="button" class="oho" aria-label="OHO. Press for a somersault"><svg viewBox="0 0 ${LW} 560" aria-hidden="true">${logo()}</svg></button>
 <div class="foot"><div><h3>Write to us</h3><button type="button" class="copy">${MAIL}</button><p id="copied" role="status">Press to copy.</p></div>
 <div><h3>Find us</h3><p>The Old City Pool, 8 Noon Street, Lower Tarrow, Ohio. The door under the diving clock.</p></div>
 <div><h3>Upside down</h3><p>Our name reads the same if you are hanging by your knees. So does 8 NOON, which is where we are.</p><button type="button" class="link" id="sound" style="margin-top:.5rem;min-height:2.75rem">Turn the honk off</button></div></div>
</footer>
</div>
<button type="button" class="floor cut">You are upside down. Scroll or press to come down.</button>
<script>
"use strict";
const CLASSES=${JSON.stringify(CLASSES)},PRICE=${JSON.stringify(PRICE)},DAYS=${JSON.stringify(DAYS)},MAIL=${JSON.stringify(MAIL)};
${js}
</script>
</body>
</html>`;
fs.writeFileSync(path.join(W,"../site/index.html"),html.replace('<p class="note" id="note2" hidden></p>',""));
console.log((html.length/1024).toFixed(0)+" KB");
