// All drawings live in one space: -500..500 both ways, and turn about 0,0.
export const C = { ink:"#1c1633", red:"#ee3423", yellow:"#ffc50f", pink:"#ff9ac2", pool:"#12a5b8", blue:"#2b62e3", white:"#fffdf8" };
const f = (a,b=a) => `class="m" style="--a:${a};--b:${b}"`;
const st = (a,b=a,w=6,x="") => `class="ms" style="--a:${a};--b:${b}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}`;
const both = s => s + `<g transform="scale(-1 1)" style="--m:-1">${s}</g>`;
const r1 = n => Math.round(n*10)/10;

// Cut letters. M is W turned over, by construction.
export const L = {
  N: (w=340,h=560) => { const x=w/2,y=h/2,s=w*.33; return `M${-x},${-y}L${r1(-x+s*1.08)},${-y}L${r1(x-s)},${r1(y*.22)}L${r1(x-s)},${-y}L${x},${-y}L${x},${y}L${r1(x-s*1.08)},${y}L${r1(-x+s)},${r1(-y*.22)}L${r1(-x+s)},${y}L${-x},${y}Z`; },
  M: (w=400,h=560) => { const x=w/2,y=h/2; return `M${r1(-x*.8)},${-y}L${r1(-x*.4)},${-y}L0,${r1(y*.18)}L${r1(x*.4)},${-y}L${r1(x*.8)},${-y}L${x},${y}L${r1(x*.5)},${y}L${r1(x*.44)},${r1(-y*.02)}L${r1(x*.1)},${r1(y*.78)}L${r1(-x*.1)},${r1(y*.78)}L${r1(-x*.44)},${r1(-y*.02)}L${r1(-x*.5)},${y}L${-x},${y}Z`; },
  O: (w=360,h=570,k=.36) => { const x=w/2,y=h/2,a=x*(1-k*1.65),b=y*(1-k*1.1); const e=(x,y,d)=>{const c=.62;return `M0,${r1(-y)}C${r1(x*c)},${r1(-y)} ${r1(x)},${r1(-y*c)} ${r1(x)},0S${r1(x*c)},${r1(y)} 0,${r1(y)}S${r1(-x)},${r1(y*c)} ${r1(-x)},0S${r1(-x*c)},${r1(-y)} 0,${r1(-y)}Z`}; return e(x,y)+e(a,b); },
  H: (w=340,h=560) => { const x=w/2,y=h/2,s=w*.33,b=h*.115; return `M${-x},${-y}h${r1(s)}V${r1(-b)}H${r1(x-s)}V${-y}H${x}V${y}H${r1(x-s)}V${r1(b)}H${r1(-x+s)}V${y}H${-x}Z`; },
};
export const letter = (ch,cls,a,b,o={}) => `<g class="ltr ${cls}"><g class="lag" style="--l:${o.lag??-.06}"><path fill-rule="evenodd" d="${L[ch](o.w,o.h,o.k)}" ${f(a,b)}/></g></g>`;

// Eyes that look back. The lid is heavy one way up and a lifted cheek the other way.
let eid = 0;
function eyes({ x=118, rx=66, ry=60, lidA, lidB, iris=["#4d5667","#1c1633"], white=["#e9ecec","#fffdf8"], lid=-2, open=0, slide=34, extra="" }) {
  const id = "eye" + (++eid);
  const one = (sx) => `<g transform="translate(${sx*x} 0)"><clipPath id="${id}${sx>0?"r":"l"}"><ellipse rx="${rx}" ry="${ry}"/></clipPath>
    <ellipse rx="${rx}" ry="${ry}" ${f(...white)}/>
    <g clip-path="url(#${id}${sx>0?"r":"l"})"><g class="pupil"><circle r="${r1(rx*.42)}" ${f(...iris)}/><circle class="glint" r="${r1(rx*.12)}" cx="${r1(-rx*.14)}" cy="${r1(-rx*.14)}" fill="#fffdf8"/></g>
    <g class="lid" style="--o:${open}"><path d="M${-rx-14},${-ry-160}H${rx+14}V${lid}Q0,${lid+30} ${-rx-14},${lid}Z" ${f(lidA,lidB)}/><path d="M${rx+14},${lid}Q0,${lid+30} ${-rx-14},${lid}" fill="none" ${st("#1c1633","#1c1633",7)}/></g></g></g>`;
  return `<g class="eyes slide" style="--s:${slide}">${one(-1)}${one(1)}${extra}</g>`;
}

/* ---------- 1. the man / the clown ---------- */
export function man(letters="") {
  const sk = ["#b9c0c4","#fff4ea"], skD = ["#a2abb1","#ffd9cb"];
  const drops = Array.from({length:34},(_,i)=>{ const x=((i*0.618033)%1)*1500-750, d=((i*0.37)%1)*1.6, s=.8+((i*0.71)%1)*.7; const cols=["#ee3423","#12a5b8","#ff9ac2","#2b62e3","#fffdf8"]; return `<rect class="drop m" x="${r1(x)}" y="-560" width="9" height="${40+(i%3)*14}" rx="4.5" style="--a:#5f7484;--b:${cols[i%5]};--rest:${r1(((i*0.37)%1)*1100)}px;animation-delay:-${r1(d*10)/10}s;animation-duration:${r1(s*13)/10}s"/>`; }).join("");
  const cloudC = [[-300,-470,92],[-190,-440,104],[-66,-425,108],[66,-425,108],[190,-440,104],[300,-470,92]];
  const cloud = `<g class="lag cloud" style="--l:.12">
     ${[[-250,-500,130],[-110,-520,140],[40,-530,140],[170,-515,140],[270,-500,120]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" ${f("#5d6b79","#ff9ac2")}/>`).join("")}
     ${cloudC.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" ${f("#74838f","#ffe6ee")}/>`).join("")}
     <rect x="-330" y="-640" width="660" height="250" rx="110" ${f("#74838f","#ffe6ee")}/>
     ${cloudC.map(([x,y,r],i)=>`<path d="M${r1(x-r*.62)},${r1(y+r*.42)}Q${x},${r1(y+r*.98)} ${r1(x+r*.62)},${r1(y+r*.42)}M${r1(x)},${r1(y+r*.5)}L${r1(x*.94)},${r1(y-r*.25)}" fill="none" ${st("#8b99a4","#f2709f",7)}/>`).join("")}
  </g>`;
  const coat = `<g class="off"><g class="lag" style="--l:-.05"><path d="M-150,232C-300,262 -430,330 -520,470C-600,600 -640,740 -660,960H660C640,740 600,600 520,470C430,330 300,262 150,232L0,300Z" ${f("#3c4250","#3c4250")}/>
     ${[-420,-350,-280,-210,-140,140,210,280,350,420].map(x=>`<path d="M${x},${r1(300+Math.abs(x)*.22+ (Math.abs(x)<200?20:0))}L${r1(x*1.2)},900" fill="none" ${st("#4c5362","#4c5362",4)}/>`).join("")}</g></g>`;
  const hat = `<g class="lag conehat" style="--l:-.14">
     <path d="M-158,214C-90,262 90,262 158,214L14,476Q0,496 -14,476Z" ${f("#dfe3e4","#2b62e3")}/>
     <path d="M-26,252L26,252L40,300L62,404L0,470L-62,404L-40,300Z" ${f("#59616f","#ff9ac2")}/>
     <path d="M-40,300Q0,318 40,300" fill="none" ${st("#3c4250","#fffdf8",12)}/>
     <path d="M-52,352L48,336M-60,400L58,380" fill="none" ${st("#737c8a","#fffdf8",14)}/>
     <path d="M-158,214L-92,330L-26,252Z" ${f("#f1f3f2","#4d7cf0")}/><path d="M158,214L92,330L26,252Z" ${f("#f1f3f2","#4d7cf0")}/>
     <g transform="translate(0 486)"><circle r="34" ${f("#1f2430","#ee3423")}/><path d="M-9,-9h.1M9,-9h.1M-9,9h.1M9,9h.1" ${st("#7b8593","#ee3423",7)}/></g></g>`;
  const tuft = `<g class="lag tuft" style="--l:.1"><g transform="translate(262 0)"><g class="puff">${[[40,-66,58],[92,-22,64],[92,44,62],[36,78,56],[34,4,70]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" ${f("#7d868c","#ff7a1a")}/>`).join("")}<path d="M20,-50Q70,-60 92,-20M30,60Q86,64 100,24M36,0Q70,8 84,2" fill="none" ${st("#69727a","#e85a00",7)}/></g></g></g>`;
  const ear = `<ellipse cx="236" cy="4" rx="40" ry="58" ${f(...skD)}/><path d="M232,-24Q258,2 234,32" fill="none" ${st("#8a949b","#f7b7a5",7)}/>`;
  return `<g class="rain">${drops}</g>${cloud}${coat}${letters}${hat}
   ${both(tuft)}${both(ear)}
   <path d="M-206,-190C-246,-60 -250,90 -196,176C-150,246 -70,262 0,262C70,262 150,246 196,176C250,90 246,-60 206,-190Z" ${f(...sk)}/>
   <path d="M-196,176C-150,246 -70,262 0,262C70,262 150,246 196,176C130,222 60,232 0,232C-60,232 -130,222 -196,176Z" ${f(...skD)}/>
   ${both(`<circle cx="168" cy="-92" r="52" ${f(sk[0],"#ff9ac2")}/><path d="M118,-116L156,-10L118,112L80,-10Z" ${f(sk[0],"#12a5b8")}/>`)}
   <g class="lag" style="--l:.07">
     <path d="M-232,-140C-246,-300 -160,-396 0,-396C160,-396 246,-300 232,-140Z" ${f("#2e3340","#fff4ea")}/>
     <path d="M-196,-150C-204,-280 -130,-366 0,-366C130,-366 204,-280 196,-150Z" ${f("#3a404e","#ee3423")}/>
     <path d="M-168,-150C-176,-266 -112,-338 0,-338C112,-338 176,-266 168,-150Z" ${f("#3a404e","#4a0f26")}/>
     <path d="M-104,-286C-70,-326 70,-326 104,-286C70,-236 28,-246 0,-262C-28,-246 -70,-236 -104,-286Z" ${f("#464d5c","#ff6f8d")}/>
     <path d="M-172,-152C-172,-176 -171,-196 -168,-210Q0,-246 168,-210C171,-196 172,-176 172,-152Z" ${f("#1f2430","#fffdf8")}/>
     ${[-102,-34,34,102].map(x=>`<path d="M${x},-160L${r1(x*.97)},${r1(-222+Math.abs(x)*.09)}" ${st("#1f2430","#d9cfd6",5)}/>`).join("")}
     <path d="M-318,-86C-270,-150 -180,-180 0,-180C180,-180 270,-150 318,-86C330,-70 306,-52 292,-66C240,-112 150,-128 0,-128C-150,-128 -240,-112 -292,-66C-306,-52 -330,-70 -318,-86Z" ${f("#262b37","#ee3423")}/>
   </g>
   ${both(`<path d="M64,64Q122,92 176,56" fill="none" ${st("#8a949b","rgb(255 255 255 / 0)",7)}/>`)}
   ${eyes({ lidA:"#98a2a8", lidB:"#ffd9cb", open:-26 })}
   <path d="M-52,206Q0,164 52,206" fill="none" ${st("#4a5160","#ffdccf",10)}/>
   <path d="M-34,236Q0,250 34,236" fill="none" ${st("#8a949b","#ffd9cb",7)}/>
   ${both(`<g class="tash"><g class="lag" style="--l:-.1"><path d="M-2,78C50,66 112,84 150,118C178,144 196,168 226,170C214,206 160,206 116,172C82,146 40,132 -2,132C-34,128 -34,82 -2,78Z" ${f("#4a5160","#1c1633")}/><path d="M36,96Q90,102 130,140M30,116Q70,122 108,152M120,118Q160,150 190,176" fill="none" ${st("#69727f","#3a3160",5)}/></g></g>`)}
   <g class="nose"><circle r="70" fill="#c4200f"/><circle r="66" cx="-3" cy="-4" class="noseB" fill="#ee3423"/><g class="upright"><path d="M-40,-18A44,44 0 0 1 -12,-42" fill="none" stroke="#ffd8cf" stroke-width="13" stroke-linecap="round"/></g></g>`;
}

const necklace = i => { const u=i/8,a=Math.PI*u; return `--x0:${r1(-Math.cos(a)*112)};--y0:${r1(228+Math.sin(a)*170)};--x1:${r1((i+.5)/9*600-300)};--y1:${r1(-150+4*590*((i+.5)/9)*(1-(i+.5)/9))}`; };

/* ---------- 2. Mom / the kid ---------- */
export function mom(ring="",letters="") {
  const sk = ["#a4603a","#b06a40"], D = "#8a4c2b";
  const hairA="#2a1b3d";
  const bouf = `<g class="lag" style="--l:.08"><path d="M-206,-60C-330,-120 -330,-300 -236,-390C-150,-470 150,-470 236,-390C330,-300 330,-120 206,-60Z" ${f(hairA,"#ff9ac2")}/>
     ${[0,1,2,3].map(i=>`<path d="M${r1(-262+i*22)},${r1(-150-i*18)}C${r1(-250+i*30)},${r1(-330-i*2+i*24)} ${r1(250-i*30)},${r1(-330-i*2+i*24)} ${r1(262-i*22)},${r1(-150-i*18)}" transform="translate(0 ${-i*24+14})" fill="none" ${st("#4b3566","#ee3423",[20,20,20,20][i])}/>`).join("")}</g>`;
  const dress = `<g class="off"><path d="M-70,300C-210,322 -400,350 -520,500C-640,650 -740,760 -770,960H770C740,760 640,650 520,500C400,350 210,322 70,300Q0,420 -70,300Z" ${f("#ee3423","#ee3423")}/></g>`;
  const neck = `<g class="lag" style="--l:-.06"><path d="M-78,150V330Q0,420 78,330V150Z" ${f(sk[0],"#ee6a1a")}/><path d="M-78,222Q0,300 78,222V260Q0,330 -78,260Z" ${f(D,"#ee6a1a")}/>${[-44,-15,15,44].map(x=>`<path d="M${x},250V${r1(352-Math.abs(x)*.5)}" ${st("rgb(138 76 43 / 0)","#c94e08",6)}/>`).join("")}</g>`;
  const hand = `<g class="lag hand" style="--l:.06"><g transform="translate(318 -176)"><path d="M56,-52C76,-62 100,-64 116,-62Q124,0 116,62C100,64 76,62 56,52Z" ${f("#fffdf8","#ff9ac2")}/><path d="M80,-54V54M100,-56V56" fill="none" ${st("#ffc9dc","#ee3423",6)}/><path d="M70,-44C20,-58 -34,-60 -66,-46C-86,-36 -80,-18 -62,-18C-88,-16 -92,8 -68,10C-86,14 -84,36 -64,36C-70,54 -46,60 -30,52C0,62 40,56 70,44Z" ${f(...sk)}/><path d="M-60,-18Q-30,-22 -10,-20M-66,10Q-34,8 -12,8M-62,36Q-36,32 -16,32" fill="none" ${st(D,D,6)}/></g></g>`;
  const arm = `<path d="M388,-232C560,-262 760,-250 940,-190V-60C760,-110 560,-120 388,-120Z" ${f("#ee3423","#ee3423")}/><path d="M470,-240Q486,-180 468,-122M600,-248Q616,-180 600,-118" fill="none" ${st("#c4200f","#c4200f",7)}/>`;
  return `${both(arm)}${ring}${dress}${letters}${neck}${bouf}
   ${both(`<ellipse cx="212" cy="6" rx="36" ry="50" ${f(...sk)}/><path d="M210,-18Q232,4 210,28" fill="none" ${st(D,D,6)}/>`)}
   <path d="M-198,-60C-214,-200 -110,-262 0,-262C110,-262 214,-200 198,-60C206,80 130,232 0,232C-130,232 -206,80 -198,-60Z" ${f(...sk)}/>
   <path d="M-194,-104C-190,-210 -100,-262 0,-262C100,-262 190,-210 194,-104C120,-196 -120,-196 -194,-104Z" class="m ms" style="--a:${hairA};--b:${sk[1]}" stroke-width="7"/>
   <path d="M-186,46C-150,170 -70,186 0,168C70,186 150,170 186,46C178,170 104,250 0,250C-104,250 -178,170 -186,46Z" ${f(sk[0],"#ee6a1a")}/>
   ${both(`<path d="M186,96C204,120 196,170 150,196" fill="none" ${st("rgb(0 0 0 / 0)","#ee6a1a",20)}/>`)}
   ${both(`<g transform="translate(214 70)"><circle r="20" cy="14" ${f("#ffc50f","rgb(255 197 15 / 0)")}/></g>`)}
   <path d="M-186,-78C-150,-206 150,-206 186,-78C130,-140 -130,-140 -186,-78Z" ${f("#fffdf8","#5a1326")}/>
   <path d="M-172,-98C-132,-196 132,-196 172,-98C120,-150 -120,-150 -172,-98Z" ${f("#fffdf8","#fffdf8")}/>
   <path d="M-20,-176L24,-176L22,-136L-18,-136Z" ${f("#ee3423","#5a1326")}/>
   ${[-112,-66,66,112].map(x=>`<path d="M${x},${r1(-168+Math.abs(x)*.26)}L${r1(x*.98)},${r1(-134+Math.abs(x)*.08)}" ${st("#fffdf8","#d8c9d2",4)}/>`).join("")}
   ${both(`<path d="M150,30h.1M176,12h.1M128,54h.1M170,46h.1M108,44h.1" ${st("rgb(0 0 0 / 0)",D,10)}/><circle cx="142" cy="76" r="34" ${f("#d9705a",sk[1])}/>`)}
   ${both(`<path d="M58,-88Q104,-128 168,-84" fill="none" ${st(hairA,sk[1],12)}/><path d="M58,100Q104,132 166,92" fill="none" ${st("rgb(0 0 0 / 0)","#9c3d06",13)}/>`)}
   ${eyes({ x:96, rx:54, ry:50, lidA:"#12a5b8", lidB:"#9a5a34", iris:["#1c1633","#1c1633"], white:["#fffdf8","#fffdf8"], lid:-12, open:-34, slide:14, extra: both(`<path d="M146,-18L176,-34M150,-4L182,-10" ${st("#1c1633","rgb(28 22 51 / 0)",9)}/>`) })}
   <g class="slide" style="--s:16"><ellipse rx="27" ry="22" ${f(D,D)}/></g>
   <g transform="translate(0 122)"><path d="M-56,2C-38,-20 -16,-24 0,-12C16,-24 38,-20 56,2C34,34 -34,34 -56,2Z" ${f("#ee3423","#ee3423")}/><path d="M-50,3Q0,12 50,3" fill="none" ${st("#a81a12","#ee6a1a",6)}/></g>
   <g class="balls">${Array.from({length:9},(_,i)=>`<g class="ball" style="${necklace(i)}"><circle r="34" ${f("#fffdf8",["#ee3423","#ffc50f","#fffdf8","#ff9ac2"][i%4])}/><path d="M-20,-8A22,22 0 0 1 -4,-22" fill="none" ${st("#e3d8e6","rgb(255 255 255 / .75)",6)}/></g>`).join("")}</g>
   ${both(hand)}`;
}

/* ---------- 3. on the wire: Monday above, a kid below ---------- */
export function wire() {
  const gone = c => c;
  const ripple = Array.from({length:9},(_,i)=>{ const y=34+i*50, w=150+((i*137)%240), x=((i*271)%900)-450; return `<path d="M${x-w/2},${y}q${w/8},-12 ${w/4},0t${w/4},0t${w/4},0t${w/4},0" fill="none"/>`; }).join("");
  const adult = `<g class="walker">
     <path d="M-30,-170L-58,-26H-92Q-104,-24 -104,-6H-34L6,-170Z" fill="#1c1633"/><path d="M4,-170L36,-28L74,-26Q92,-22 90,-6H18L-24,-170Z" fill="#33295c"/>
     <path d="M-52,-298L-206,-226L-222,-262L-60,-338Z" fill="#6d5fc7"/>
     <g class="case" transform="translate(-226 -236)"><path d="M-22,10V-10H22V10" fill="none" stroke="#6b2a13" stroke-width="11"/><path d="M-70,6H70V104H-70Z" fill="#8a3b1f"/><path d="M-70,6H70V46H-70Z" fill="#a3492a"/><path d="M-70,48H70" stroke="#6b2a13" stroke-width="6"/><path d="M-11,38h22v22h-22z" fill="#ffc50f"/><path d="M28,6L46,-34L88,-14L70,18Z" fill="#fffdf8"/><path d="M50,-18L74,-6M44,-4L68,8" stroke="#b9b2e6" stroke-width="5" stroke-linecap="round"/></g>
     <path d="M-236,-262C-206,-270 -190,-244 -206,-226C-220,-212 -248,-222 -246,-242Z" fill="#f0b48c"/>
     <path d="M-66,-338C-96,-270 -118,-190 -124,-116Q0,-96 104,-116C100,-200 84,-276 58,-338Z" fill="#6d5fc7"/><path d="M-6,-338L6,-104Q60,-106 104,-116C100,-200 84,-276 58,-338Z" fill="#5547ad"/>
     <path d="M-96,-176L-44,-168V-146L-100,-154Z" fill="#5547ad"/><path d="M24,-262h.1M28,-212h.1M32,-162h.1" stroke="#1c1633" stroke-width="15" stroke-linecap="round"/>
     <path d="M-56,-338L-10,-250L-2,-338ZM52,-338L10,-250L-6,-338Z" fill="#8f82e0"/>
     <path d="M44,-330L212,-386L226,-350L62,-270Z" fill="#5547ad"/>
     <path d="M226,-318V-560" stroke="#1c1633" stroke-width="9" stroke-linecap="round"/><path d="M226,-318q0,28 24,26" fill="none" stroke="#1c1633" stroke-width="9" stroke-linecap="round"/><path d="M206,-388C222,-400 250,-390 248,-368C246,-346 218,-342 208,-356Z" fill="#f0b48c"/>
     <path d="M66,-512C84,-612 160,-640 226,-640C292,-640 368,-612 386,-512Q360,-538 333,-512Q306,-538 279,-512Q252,-538 226,-512Q200,-538 173,-512Q146,-538 119,-512Q92,-538 66,-512Z" fill="#ee3423"/><path d="M226,-640C196,-606 178,-560 173,-512Q200,-538 226,-512Q252,-538 279,-512C274,-560 256,-606 226,-640Z" fill="#c4200f"/><path d="M226,-654v18" stroke="#1c1633" stroke-width="9" stroke-linecap="round"/>
     <path d="M-24,-372h42v44q-20,18 -42,0z" fill="#dc9a72"/>
     <path d="M-104,-400C-130,-560 -60,-600 -2,-598C70,-598 122,-556 100,-400C96,-368 60,-376 60,-400L56,-470H-60L-64,-400C-66,-372 -98,-370 -104,-400Z" fill="#1c1633"/>
     <path d="M-76,-486C-82,-398 -46,-354 -2,-354C42,-354 78,-398 72,-486Z" fill="#f0b48c"/>
     <path d="M-84,-452C-90,-540 -40,-566 10,-560C58,-556 86,-520 80,-452C60,-462 48,-480 42,-506C20,-478 -50,-476 -84,-452Z" fill="#1c1633"/>
     <path d="M-88,-520C-60,-566 0,-578 50,-556" fill="none" stroke="#4b3f80" stroke-width="7" stroke-linecap="round"/>
     ${[-32,30].map(x=>`<g transform="translate(${x} -444)"><circle r="22" fill="#fffdf8"/><circle r="9" cx="4" cy="7" fill="#1c1633"/><path d="M-24,2A24,24 0 0 1 24,2Q0,8 -24,2Z" fill="#dc9a72"/><path d="M-24,2Q0,8 24,2" fill="none" stroke="#1c1633" stroke-width="5" stroke-linecap="round"/></g>`).join("")}
     <path d="M-6,-428q-10,18 6,20" fill="none" stroke="#c87f56" stroke-width="6" stroke-linecap="round"/><path d="M-20,-378Q0,-396 22,-380" fill="none" stroke="#1c1633" stroke-width="7" stroke-linecap="round"/><circle cx="-52" cy="-404" r="14" fill="#ee8f77"/><circle cx="50" cy="-404" r="14" fill="#ee8f77"/>
   </g>`;
  const kid = `<g class="walker">
     <path d="M-62,-316C-140,-270 -214,-190 -236,-84C-190,-116 -150,-78 -104,-112C-88,-124 -76,-120 -60,-116Z" fill="#ffc50f"/><path d="M-236,-84C-216,-160 -160,-226 -104,-266L-80,-118C-90,-120 -98,-116 -104,-112C-150,-78 -190,-116 -236,-84Z" fill="#f09a00"/>
     <path d="M-40,-150L-60,-26L-92,-22Q-104,-18 -102,-4H-34L-4,-150Z" fill="#8a4c2b"/><path d="M0,-150L30,-26L64,-22Q76,-18 74,-4H4L-32,-150Z" fill="#a4603a"/>
     <path d="M-64,-316C-70,-250 -66,-190 -58,-128Q-6,-112 46,-128C56,-190 60,-250 52,-316Z" fill="#2b62e3"/><path d="M-67,-276Q-6,-262 55,-276M-66,-230Q-6,-216 55,-230M-62,-184Q-6,-170 51,-184" fill="none" stroke="#fffdf8" stroke-width="17"/>
     <path d="M-58,-306L-212,-262L-206,-228L-62,-256Z" fill="#8a4c2b"/><path d="M48,-306L212,-262L206,-228L52,-256Z" fill="#a4603a"/>
     <path d="M-470,-250Q0,-206 470,-250" fill="none" stroke="#1c1633" stroke-width="13" stroke-linecap="round"/><path d="M-506,-256h66M440,-256h66" stroke="#ffc50f" stroke-width="36" stroke-linecap="round"/>
     <path d="M-232,-258C-216,-272 -186,-264 -188,-240C-190,-216 -222,-214 -232,-230Z" fill="#8a4c2b"/><path d="M232,-258C216,-272 186,-264 188,-240C190,-216 222,-214 232,-230Z" fill="#a4603a"/>
     <path d="M-26,-344h38v40q-18,16 -38,0z" fill="#8a4c2b"/>
     <circle cx="-94" cy="-506" r="46" fill="#1c1633"/><circle cx="82" cy="-506" r="46" fill="#1c1633"/><path d="M-116,-520q14,-18 34,-14M62,-520q14,-18 34,-14" fill="none" stroke="#4b3f80" stroke-width="7" stroke-linecap="round"/><path d="M-72,-486l20,-12M60,-486l-20,-12" stroke="#ffc50f" stroke-width="15" stroke-linecap="round"/>
     <path d="M-100,-430C-100,-520 -50,-542 -6,-542C40,-542 88,-520 88,-430C88,-360 44,-330 -6,-330C-56,-330 -100,-360 -100,-430Z" fill="#a4603a"/>
     <path d="M-102,-424C-108,-520 -56,-548 -6,-548C44,-548 96,-520 90,-424C80,-456 60,-480 -6,-498C-72,-480 -92,-456 -102,-424Z" fill="#1c1633"/>
     ${[-44,32].map(x=>`<g transform="translate(${x} -432)"><circle r="23" fill="#fffdf8"/><circle r="11" cx="2" cy="4" fill="#1c1633"/><circle r="4" cx="-2" cy="0" fill="#fffdf8"/></g>`).join("")}
     <path d="M-70,-466Q-46,-482 -24,-468M12,-468Q34,-482 58,-466" fill="none" stroke="#1c1633" stroke-width="7" stroke-linecap="round"/><path d="M-14,-414q8,8 16,0" fill="none" stroke="#8a4c2b" stroke-width="7" stroke-linecap="round"/>
     <path d="M-50,-396Q-6,-378 38,-396C34,-354 14,-342 -6,-342C-26,-342 -46,-354 -50,-396Z" fill="#5a1326"/><path d="M-46,-392Q-6,-376 34,-392L30,-376Q-6,-362 -42,-376Z" fill="#fffdf8"/><path d="M-24,-350Q-6,-364 12,-350Q-6,-338 -24,-350Z" fill="#ff6f8d"/>
   </g>`;
  return { ground:``,
    waves:`<g class="waves"><g class="wv" style="--on:calc(1 - var(--p))" stroke="#7fd6df" stroke-width="7" stroke-linecap="round">${ripple}</g><g class="wv" transform="rotate(180)" style="--on:var(--p)" stroke="#7fd6df" stroke-width="7" stroke-linecap="round">${ripple}</g></g>`,
    line:`<path d="M-1500,0H1500" stroke="#1c1633" stroke-width="13"/><path d="M-1500,-3H1500" stroke="#fffdf8" stroke-width="3" stroke-dasharray="16 12"/>`,
    adult:`<g class="fig" style="--dim:var(--p)">${adult}</g>`, kid:`<g class="fig" transform="rotate(180)" style="--dim:calc(1 - var(--p))">${kid}</g>` };
}

/* ---------- 4. by the knees ---------- */
export function flyer(letters="") {
  const S="#f0b48c", SD="#d98f63";
  return `<path d="M-190,-900V-352M190,-900V-352" stroke="#1c1633" stroke-width="12"/>${letters}
   <g class="sway">
   <path d="M-120,-150C-150,-240 -150,-330 -120,-372C-100,-402 -60,-398 -52,-366L-40,-150Z" fill="#fffdf8"/><path d="M120,-150C150,-240 150,-330 120,-372C100,-402 60,-398 52,-366L40,-150Z" fill="#fffdf8"/>
   <path d="M-226,-356H226" stroke="#1c1633" stroke-width="24" stroke-linecap="round"/><path d="M-226,-362H226" stroke="#6b5fa8" stroke-width="5" stroke-linecap="round"/>
   <path d="M-190,-372V-340M190,-372V-340" stroke="#fffdf8" stroke-width="30"/>
   <path d="M-120,-366C-100,-402 -60,-398 -52,-366L-50,-330Q-90,-322 -128,-334Z" fill="#fffdf8"/><path d="M120,-366C100,-402 60,-398 52,-366L50,-330Q90,-322 128,-334Z" fill="#fffdf8"/>
   <path d="M-128,-324C-122,-290 -118,-262 -112,-238M128,-324C122,-290 118,-262 112,-238M-58,-318L-62,-250M58,-318L62,-250" fill="none" stroke="#d9d3e6" stroke-width="7" stroke-linecap="round"/>
   <path d="M-128,-190C-150,-120 -118,-60 -112,20Q0,60 112,20C118,-60 150,-120 128,-190Q0,-230 -128,-190Z" fill="#2b62e3"/>
   <path d="M-128,-190Q0,-230 128,-190L138,-150Q0,-196 -138,-150Z" fill="#ffc50f"/>
   ${[[-60,-110],[0,-124],[60,-110],[-30,-66],[30,-66],[-66,-22],[0,-22],[66,-22]].map(([x,y])=>`<path d="M${x},${y-18}l12,18l-12,18l-12,-18z" fill="#ffc50f"/>`).join("")}
   <path d="M-112,-16C-170,40 -206,150 -196,290L-150,296C-150,200 -128,120 -84,58Z" fill="${S}"/><path d="M112,-16C170,40 206,150 196,290L150,296C150,200 128,120 84,58Z" fill="${S}"/>
   <path d="M-198,262L-148,268L-150,300L-198,294Z" fill="#fffdf8"/><path d="M198,262L148,268L150,300L198,294Z" fill="#fffdf8"/>
   <path d="M-196,294C-214,320 -212,352 -200,372C-192,384 -182,376 -184,362C-180,384 -164,386 -162,366C-154,376 -142,370 -144,352C-138,330 -142,310 -150,298Z" fill="${S}"/><path d="M196,294C214,320 212,352 200,372C192,384 182,376 184,362C180,384 164,386 162,366C154,376 142,370 144,352C138,330 142,310 150,298Z" fill="${S}"/>
   <path d="M-34,10H34V70H-34Z" fill="${SD}"/>
   <g class="hairfall"><path d="M-98,150C-110,250 -84,330 -96,430C-70,404 -60,420 -50,446C-38,410 -22,424 -12,470C0,430 14,436 22,462C34,416 48,420 60,440C66,400 84,410 98,424C84,330 110,250 98,150Z" fill="#1c1633"/><path d="M-62,230C-68,300 -50,340 -58,400M-20,240C-26,320 -8,350 -14,430M24,240C30,310 14,350 22,430M62,230C68,300 50,340 60,400" fill="none" stroke="#4b3f80" stroke-width="7" stroke-linecap="round"/></g>
   <path d="M-102,150C-102,78 -56,44 0,44C56,44 102,78 102,150C102,206 60,240 0,240C-60,240 -102,206 -102,150Z" fill="${S}"/>
   <path d="M-102,150C-102,206 -60,240 0,240C60,240 102,206 102,150C90,190 50,204 20,186C-20,214 -84,200 -102,150Z" fill="#1c1633" stroke="#1c1633" stroke-width="6"/>
   <path d="M-44,152q12,16 26,0M18,152q12,16 26,0" fill="none" stroke="#1c1633" stroke-width="9" stroke-linecap="round" transform="translate(0 -2)"/>
   <circle cx="-66" cy="116" r="18" fill="#ee8f77"/><circle cx="66" cy="116" r="18" fill="#ee8f77"/>
   <path d="M-44,100Q0,48 44,100Z" fill="#fffdf8" stroke="#1c1633" stroke-width="8" stroke-linejoin="round"/>
   <path d="M-12,124q12,-14 24,0" fill="none" stroke="${SD}" stroke-width="8" stroke-linecap="round"/>
   </g>`;
}

/* ---------- 5. serious things that could use a nose ---------- */
const face = (x,y,g=30,k=1) => `<g class="fc" transform="translate(${x} ${y}) scale(${k})"><g class="ey"><ellipse cx="${-g}" cy="0" rx="13" ry="15" fill="#fffdf8"/><ellipse cx="${g}" cy="0" rx="13" ry="15" fill="#fffdf8"/><circle class="pu" cx="${-g}" cy="3" r="7" fill="#1c1633"/><circle class="pu" cx="${g}" cy="3" r="7" fill="#1c1633"/></g><path class="brow" d="M${-g-16},-20H${-g+16}M${g-16},-20H${g+16}" stroke="#1c1633" stroke-width="8" stroke-linecap="round"/><path class="flat" d="M-16,44H16" stroke="#1c1633" stroke-width="8" stroke-linecap="round"/><path class="grin" d="M-34,34Q0,44 34,34Q26,74 0,74Q-26,74 -34,34Z" fill="#4a0f26" stroke="#1c1633" stroke-width="6" stroke-linejoin="round"/><path class="grin" d="M-28,37Q0,46 28,37L25,47Q0,54 -25,47Z" fill="#fffdf8"/><g class="ns"><circle r="19" cy="17" fill="#c4200f"/><circle r="18" cx="-1" cy="16" fill="#ee3423"/><path d="M-11,12A12,12 0 0 1 -3,4" fill="none" stroke="#ffd8cf" stroke-width="5" stroke-linecap="round"/></g></g>`;
export const things = [
 ["iron","The iron", `<g class="ev steam" fill="#fffdf8"><circle cx="52" cy="70" r="22"/><circle cx="26" cy="46" r="16"/><circle cx="60" cy="34" r="13"/></g><path d="M62,214C62,142 118,104 196,104H262V214Z" fill="#c9cfe6"/><path d="M196,104H262V214H214C214,170 210,132 196,104Z" fill="#a3abc9"/><path d="M40,214H276V240H40Q32,228 40,214Z" fill="#1c1633"/><path d="M132,96C132,58 160,48 200,48H250Q270,48 270,70V104H244V78H196Q166,78 162,102Z" fill="#ff7a1a"/><path d="M270,62C300,60 304,110 296,140S310,200 300,236" fill="none" stroke="#1c1633" stroke-width="8" stroke-linecap="round"/>${face(162,146,27,.92)}`],
 ["cactus","The cactus", `<path d="M104,214H216L204,268H116Z" fill="#ee6a1a"/><path d="M96,200H224V222H96Z" fill="#ff8a35"/><path d="M110,204V92Q110,38 160,38T210,92V204Z" fill="#0b5f4c"/><path d="M182,44Q210,54 210,92V204H184Z" fill="#084a3b"/><path d="M112,170H86Q56,170 56,138V120Q56,106 69,106T82,120V136Q82,144 92,144H112ZM208,150H232Q262,150 262,118V96Q262,82 249,82T236,96V114Q236,124 226,124H208Z" fill="#0b5f4c"/><path d="M128,60v12M160,50v10M192,62v12M122,180v12M198,176v12M66,128v10M250,100v10M160,184v12" stroke="#7fd6a8" stroke-width="5" stroke-linecap="round"/><g class="ev flower" transform="translate(160 34)">${[0,72,144,216,288].map(a=>`<ellipse rx="13" ry="21" cy="-18" transform="rotate(${a})" fill="#ff9ac2"/>`).join("")}<circle r="11" fill="#ffc50f"/></g>${face(160,104,26,.9)}`],
 ["safe","The safe", `<path d="M72,256h26v18h-26zM222,256h26v18h-26z" fill="#1c1633"/><rect x="48" y="44" width="224" height="216" rx="14" fill="#2f2a55"/><rect x="66" y="62" width="188" height="180" rx="8" fill="#ffc50f"/><path d="M84,80h152v144h-152z" fill="#ffe07a"/><g fill="#1c1633"><circle cx="112" cy="90" r="6"/><circle cx="208" cy="90" r="6"/><circle cx="112" cy="222" r="6"/><circle cx="208" cy="222" r="6"/></g><g class="ev door"><rect x="66" y="62" width="188" height="180" rx="8" fill="#473f7d"/><path d="M80,76h160v152H80z" fill="none" stroke="#6a60a8" stroke-width="6"/><g transform="translate(222 152)"><g class="dial"><circle r="20" fill="#c9cfe6"/><path d="M0,-26V26M-26,0H26" stroke="#c9cfe6" stroke-width="9" stroke-linecap="round"/><circle r="8" fill="#1c1633"/></g></g>${face(146,126,28,.95)}</g>`],
 ["fish","The fish", `<g class="ev bub" fill="none" stroke="#fffdf8" stroke-width="6"><circle cx="40" cy="96" r="14"/><circle cx="22" cy="58" r="9"/><circle cx="48" cy="34" r="12"/></g><path d="M226,156L300,96Q288,156 300,222Z" fill="#c74a86"/><path d="M130,86Q170,36 214,52Q206,82 212,108Z" fill="#c74a86"/><path d="M36,160C70,84 190,70 248,156C190,250 70,236 36,160Z" fill="#ff9ac2"/><path d="M52,186C96,242 194,232 248,156C190,196 110,206 52,186Z" fill="#fbc3da"/><path d="M196,120q18,16 0,34M196,156q18,16 0,34M222,138q16,14 0,32" fill="none" stroke="#c74a86" stroke-width="7" stroke-linecap="round"/><path d="M150,206Q170,250 204,246Q200,214 186,196Z" fill="#c74a86"/>${face(118,136,30,.92)}`],
 ["boot","The boot", `<path d="M110,40H214V178C262,188 288,204 288,240H110Z" fill="#8a3b1f"/><path d="M110,40H146V240H110Z" fill="#6b2a13"/><path d="M96,240H296V262H238V256H150V268H96Z" fill="#1c1633"/><g class="ev tongue"><path d="M196,36C196,8 238,6 238,34V92H196Z" fill="#ff9ac2"/></g><path d="M104,34H220V60H104Z" fill="#ff7a1a"/><path d="M204,84h28M206,110h28M208,136h28M212,162h30" stroke="#ffc50f" stroke-width="8" stroke-linecap="round"/>${face(158,104,25,.86)}`],
];

/* ---------- 6. the old pool, cut open ---------- */
export function pool() {
  const cols=["#ffc50f","#ff9ac2","#2b62e3","#ee3423","#fffdf8","#ff7a1a"];
  const foam=[]; let n=0; for(let r=0;r<4;r++) for(let c=0;c<11;c++){ const x=905+c*41+((r%2)*18)-(r*3), y=560-r*38; if(x>1332||x<880-0+(r<2?10:0)) continue; const a=((n*47)%22)-11; foam.push(`<rect x="${x-19}" y="${y-19}" width="38" height="38" rx="3" fill="${cols[(n*5+r)%6]}" transform="rotate(${a} ${x} ${y})"/>`); n++; }
  const man=(x,y,c,k=1,arms="")=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-12,-40L-14,0M10,-40L12,0" stroke="#1c1633" stroke-width="10" stroke-linecap="round"/><path d="M-20,-88Q0,-98 20,-88L16,-36H-16Z" fill="${c}"/>${arms}<circle cy="-112" r="18" fill="#a4603a"/><path d="M-18,-114C-18,-138 18,-138 18,-114C6,-128 -6,-128 -18,-114Z" fill="#1c1633"/><path d="M-7,-112h.1M7,-112h.1" stroke="#1c1633" stroke-width="5" stroke-linecap="round"/><path d="M-7,-104Q0,-97 7,-104" fill="none" stroke="#1c1633" stroke-width="3.5" stroke-linecap="round"/></g>`;
  return `<path d="M0,0H1400V640H0Z" fill="#cfe9ec"/>
  <path d="M40,360V120L700,20L1360,120V360Z" fill="#fffdf8"/><path d="M20,134L700,30L1380,134V104L700,-2L20,104Z" fill="#ee3423"/>
  ${[150,290,430,570,710,850,990,1130].map(x=>`<path d="M${x},${170}h84v96h-84z" fill="#bfe3ea"/><path d="M${x+42},170v96M${x},214h84" stroke="#fffdf8" stroke-width="6"/>`).join("")}
  <path d="M0,360H1400V640H0Z" fill="#1c1633"/>
  <path d="M400,360H1350V596H880L660,470H400Z" fill="#e8f7f8"/><path d="M412,384H868L868,576L664,458H412Z" fill="#12a5b8"/><path d="M868,372h14v220h-14z" fill="#1c1633"/>
  <path d="M424,410q14,-9 28,0t28,0t28,0M560,430q14,-9 28,0t28,0M700,410q14,-9 28,0t28,0t28,0M720,470q14,-9 28,0t28,0" fill="none" stroke="#7fd6df" stroke-width="5" stroke-linecap="round"/>
  ${foam.join("")}
  <path d="M430,360V262M846,360V262" stroke="#1c1633" stroke-width="12"/><path d="M430,268H846" stroke="#1c1633" stroke-width="5"/>
  ${man(640,266,"#6d5fc7",.86,`<path d="M-18,-80L-52,-70M18,-80L52,-70" stroke="#a4603a" stroke-width="9" stroke-linecap="round"/><path d="M-120,-60Q0,-78 120,-60" fill="none" stroke="#ee3423" stroke-width="6" stroke-linecap="round"/>`)}
  <path d="M1066,66V236M1154,66V236" stroke="#1c1633" stroke-width="5"/><path d="M1050,238H1170" stroke="#1c1633" stroke-width="9" stroke-linecap="round"/>
  <g transform="translate(1110 238) rotate(180)"><path d="M-14,2V-40M14,2V-40" stroke="#fffdf8" stroke-width="13" stroke-linecap="round"/><path d="M-14,2V-40M14,2V-40" stroke="#ffc50f" stroke-width="10" stroke-linecap="round"/><path d="M-20,-92Q0,-100 20,-92L18,-38H-18Z" fill="#2b62e3"/><path d="M-18,-86L-30,-136M18,-86L30,-136" stroke="#f0b48c" stroke-width="9" stroke-linecap="round"/><circle cy="-114" r="18" fill="#f0b48c"/><path d="M-7,-112h.1M7,-112h.1" stroke="#1c1633" stroke-width="5" stroke-linecap="round"/><path d="M-7,-105Q0,-98 7,-105" fill="none" stroke="#1c1633" stroke-width="3.5" stroke-linecap="round"/><path d="M-18,-116C-18,-132 -16,-160 -10,-168L0,-158L10,-168C16,-160 18,-132 18,-116Q0,-134 -18,-116Z" fill="#1c1633"/></g>
  <path d="M40,360V300H100V320H160V340H220V360Z" fill="#8a3b1f"/>
  ${man(300,360,"#ee3423",1,`<path d="M-18,-80L-46,-62M18,-80L46,-62" stroke="#a4603a" stroke-width="9" stroke-linecap="round"/><circle cx="-50" cy="-84" r="10" fill="#2b62e3"/><circle cx="-26" cy="-168" r="10" fill="#ffc50f"/><circle cx="26" cy="-186" r="10" fill="#ff9ac2"/><circle cx="50" cy="-100" r="10" fill="#ee3423"/>`)}
  <path d="M1222,360V236H1340V360Z" fill="#ff9ac2"/><path d="M1240,360V256H1322V360Z" fill="#c74a86"/>${man(1282,360,"#ffc50f",.8,"")}<circle cx="1282" cy="273" r="6.5" fill="#ee3423"/>`;
}
