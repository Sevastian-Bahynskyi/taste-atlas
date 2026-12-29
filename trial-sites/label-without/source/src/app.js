import {Body,arrange,clamp,lerp,ss,KEYS} from './body.js';
import {Painter} from './gl.js';
import {Choir,SONGS} from './audio.js';
import {fallback} from './plain.js';

const REL=[
 {no:'YOWL 021',n:'021',by:'Mother Ditch',t:'Teeth for Rent',what:'Slow, filthy gospel.',bg:'#bc9ccc'},
 {no:'YOWL 022',n:'022',by:'Pim Lund',t:'Soft Municipal',what:'Tender organ songs.',bg:'#cde9d8'},
 {no:'YOWL 023',n:'023',by:'The Ankle Choir',t:'Everybody’s Stairs',what:'Frantic rounds.',bg:'#e64a2e'},
 {no:'YOWL 024',n:'024',by:'Dr Velvet Crisis',t:'Jelly Weather',what:'Seasick dance music.',bg:'#d1d45c'}];
const FMT=[['LP',22],['Tape',9],['Download',7]],POST=4,MAIL='hello@yowl.example';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const el=(t,p={},...k)=>{const e=document.createElement(t);for(const a in p){if(a==='class')e.className=p[a];else if(a==='text')e.textContent=p[a];else if(a in e&&a!=='list'&&typeof p[a]!=='string')e[a]=p[a];else e.setAttribute(a,p[a]);}e.append(...k);return e;};
const calm=matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- lips and humming links ---------- */
const TEETH='<svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path fill="var(--tongue)" d="M20 60C22 38 40 33 50 39C60 33 78 38 80 60Z"/><g fill="#fff6e0">'+[14,24,34,43.5,53,63,73].map((x,i)=>`<path d="M${x} 0h9v${[23,27,28,31,29,26,22][i]}q-4.500 4-9 0z"/>`).join('')+[20,30,40,50,60,70].map((x,i)=>`<path d="M${x} 60v-${[15,17,16,18,17,15][i]}q4.500-5 9 0v${[15,17,16,18,17,15][i]}z"/>`).join('')+'</g></svg>';
function lips(b,text){text??=b.textContent.trim();b.setAttribute('aria-label',text);b.innerHTML='';const mk=c=>{const i=el('i',{class:c,'aria-hidden':'true'});return i;};const m=mk('m');m.innerHTML=TEETH;const u=mk('u'),d=mk('d');u.append(el('span',{text}));d.append(el('span',{text}));b.append(m,u,d);
  if(!b._l){b._l=1;const pop=()=>{b.classList.add('part');clearTimeout(b._t);b._t=setTimeout(()=>b.classList.remove('part'),300);choir.smack();};b.addEventListener('pointerdown',pop);b.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&!e.repeat)pop();});}}
document.documentElement.style.setProperty('--wave',`url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="28" height="9" viewBox="0 0 28 9"><path d="M-7 4.500Q0-3.500 7 4.500T21 4.500T35 4.500" fill="none" stroke="#000" stroke-width="3.600"/></svg>')}")`);
document.documentElement.style.setProperty('--teeth',`url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="76" height="34"><g stroke="#2a0712" stroke-width="3" fill="#fff6e0"><path d="M1-4H37V18Q36 31 19 31Q2 31 1 18Z"/><path d="M38-4H75V13Q74 26 57 26Q39 26 38 13Z"/></g></svg>')}")`);
function hum(a){const t=a.textContent;a.setAttribute('aria-label',t);a.textContent='';[...t].forEach((c,i)=>{const s=el('span',{'aria-hidden':'true',text:c});s.style.setProperty('--i',i);a.append(s);});
  const on=()=>choir.hum(true),off=()=>choir.hum(false);a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')on();});a.addEventListener('pointerleave',off);a.addEventListener('focus',()=>{if(a.matches(':focus-visible'))on();});a.addEventListener('blur',off);a.addEventListener('click',()=>setTimeout(off,260));}

/* ---------- the choir ---------- */
const stage=$('#stage'),canvas=$('#skin'),choir=new Choir();let sp=0;
const bodies=[0,1,2,3].map(i=>new Body(i));
let paint=null;try{paint=new Painter(canvas);}catch(e){paint=fallback(canvas);}
const top0=clamp(devicePixelRatio||1,1.5,2);let W=0,H=0,G={R:60},px=top0,hairN=30000,dirty=true,crisp=false;
const FIRST=matchMedia('(hover:none) and (pointer:coarse)').matches?'Tap a letter,\nthen pull it about.':'Grab a letter.\nPull it about.';
const NATIVE=[.62,.48,.55,.5];
const drops=[];let puck=[0,0,0,0],flood=[0,0,0],bg=[0,0],swayPh=0,swayAmt=0,front=-1,ev=null,want=null;
const grips=$('#grips');const grip=KEYS.map((k,i)=>{const b=el('button',{type:'button','aria-pressed':'false','aria-label':`${k}: ${['growls the bass','holds the long note','wobbles through the middle','clicks and breathes the rhythm'][i]}`});grips.append(b);return b;});

function layout(){const r=stage.getBoundingClientRect();if(!r.width||!r.height)return;W=r.width;H=r.height;const bar=$('#bar').getBoundingClientRect();const stack=W<(H-bar.height)*1.02,small=stack;document.body.classList.toggle('stack',stack);
  G=arrange(bodies,W,H,{t:small?(innerWidth<=760?62:84):0,b:bar.height-(small?2:6)});if(!ev)bodies.forEach(b=>{for(const n of b.nodes){n.x=n.bx;n.y=n.by;n.r=n.br;n.vx=n.vy=n.vr=0;}});
  paint.plant(bodies,Math.round(hairN*clamp(W*H/1.1e6,.42,1.15)));
  bodies.forEach((b,i)=>Object.assign(grip[i].style,{left:Math.max(0,b.box.x)+'px',top:Math.max(0,b.box.y)+'px',width:b.box.w+'px',height:b.box.h+'px'}));placeHint();fit();dirty=true;crisp=false;}
function placeHint(){const h=$('#hint');if(G.row&&H>430){const n=bodies[2].nodes;h.style.cssText=`left:${n[4].bx}px;top:${Math.max(14,bodies[2].R*.3)}px;transform:translateX(-50%);width:max-content;font-size:${clamp(((n[8].bx-n[0].bx)-bodies[2].R*1.7-34)/8.6,15,27)}px;max-width:none;text-align:center`;}else if(innerWidth<=760)h.style.cssText='left:10px;top:8px;width:calc(100% - 152px);height:52px;padding:7px 11px;font-size:16px;line-height:1.2';else h.style.cssText=document.body.classList.contains('stack')?'left:16px;top:16px;height:64px;width:300px;padding:9px 16px;font-size:20px;line-height:1.15':'left:50%;top:10px;transform:translateX(-50%);font-size:17px;padding:9px 13px';}
function fit(){const b=$('#orderMain'),s=$('.d span',b);b.style.fontSize='';const w=s.offsetWidth,m=b.offsetWidth*.80;if(w>m)b.style.fontSize=Math.max(13,Math.floor(parseFloat(getComputedStyle(b).fontSize)*m/w*2)/2)+'px';}
const hintEl=$('#hint');let grabs=0,hintT=0;function hint(t,ms){hintEl.classList.toggle('off',!t);if(t)hintEl.textContent=t;clearTimeout(hintT);if(ms)hintT=setTimeout(()=>hintEl.classList.add('off'),ms);}

let muted=false;
function wake(i){choir.wake();if(!choir.running){choir.set(sp,choir.ctx?choir.ctx.currentTime:0);const t=choir.now()+.06;choir.start(t);const st=choir.step(),gap=Math.max(1,Math.round(1.55/st));let k=1;bodies.forEach((b,j)=>{if(j!==i){choir.join(j,t+gap*st*k-.01);k++;}});}}
const held=new Map();
function grab(i,x,y,id){if(ev||held.has(id)||[...held.values()].some(h=>h.i===i))return false;const b=bodies[i];const was=choir.state[i].on&&choir.running;wake(i);
  const s=choir.state[i];const h={i,x0:x,y0:y,x,y,was,t:performance.now(),off0:s.off||0,ox0:s.x??NATIVE[i],moved:false,sg:Math.abs(x-b.cx)<b.R*.3?0:Math.sign(x-b.cx)};
  held.set(id,h);const lx=(b.pull.on=true,b.pull);lx.gx=x;lx.gy=y;lx.x=lx.y=0;lx.uy=0;lx.ux=0;choir.grab(i,h.off0,h.ox0);b.bounceV+=2.2;front=i;grip[i].setAttribute('aria-pressed','true');document.body.classList.add('held');
  grabs++;if(grabs<=3)hint('Up is higher.\nWide is open.');return true;}
function drag(h,x,y){const b=bodies[h.i],dx=x-h.x0,dy=y-h.y0;h.x=x;h.y=y;if(Math.hypot(dx,dy)>9)h.moved=true;
  const stepPx=clamp(H/24,18,38);const off=clamp(h.off0+Math.round(-dy/stepPx),-5,9);const sg=h.sg||Math.sign(dx)||1;const xx=clamp(h.ox0+sg*dx/(Math.max(b.box.w,150)*.62),0,1);
  const p=b.pull;p.uy=clamp(-dy/(H*.42),-1,1);p.ux=clamp((xx-h.ox0)*1.6,0,1);const m=b.R*1.15;p.x=m*Math.tanh(dx*.62/m);p.y=m*Math.tanh(dy*.62/m);choir.drag(h.i,off,xx);}
function drop(id){const h=held.get(id);if(!h)return;held.delete(id);const b=bodies[h.i],s=choir.state[h.i];b.pull.on=false;b.pose.up=clamp((s.off||0)/9,-1,1);b.pose.wide=clamp((s.x-NATIVE[h.i])*1.7,0,1);
  const tap=!h.moved&&performance.now()-h.t<260;choir.release(h.i);if(tap&&h.was)choir.hush(h.i);grip[h.i].setAttribute('aria-pressed',String(s.on));if(!held.size){document.body.classList.remove('held');}
  if(grabs===1)hint('It keeps singing.\nGrab another.',6000);else if(grabs===2)hint('Tap one to\nshut it up.',5000);else hint('');}
const at=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
function nearest(x,y){let bi=0,bd=1e9;bodies.forEach((b,i)=>{const d=b.dist(x,y)-(front===i?4:0);if(d<bd){bd=d;bi=i;}});return bd<G.R*2.2?bi:-1;}
let look=null;
canvas.addEventListener('pointerdown',e=>{if(e.button)return;const [x,y]=at(e);look=[x,y];const i=nearest(x,y);if(i<0)return;e.preventDefault();if(grab(i,x,y,e.pointerId)){try{canvas.setPointerCapture(e.pointerId)}catch(_){}}});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||held.has(e.pointerId)){const [x,y]=at(e);look=[x,y];}const h=held.get(e.pointerId);if(h){const [x,y]=at(e);drag(h,x,y);}});
for(const t of ['pointerup','pointercancel'])addEventListener(t,e=>drop(e.pointerId));canvas.addEventListener('lostpointercapture',e=>drop(e.pointerId));
canvas.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});canvas.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('blur',()=>[...held.keys()].forEach(drop));
// keyboard: Y O W L from anywhere, or Tab to a letter and use Space
const typing=()=>/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||'')||!$('#tongue').hidden;
const kd=i=>{const b=bodies[i],id='k'+i;if(!held.has(id)){grab(i,b.cx+b.R*.6,b.nodes[2].by,id);const h=held.get(id);if(h){h.kx=0;h.ky=0;h.sg=1;}}};
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||typing())return;const fi=grip.indexOf(document.activeElement),li=KEYS.indexOf(e.key.toUpperCase());
  if(li>=0){if(!e.repeat)kd(li);return;}if(fi>=0&&(e.key===' '||e.key==='Enter')){e.preventDefault();if(!e.repeat)kd(fi);return;}
  const ar={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(ar){const ks=[...held].filter(([k])=>typeof k==='string');if(ks.length){e.preventDefault();const st=clamp(H/24,18,38);for(const [,h] of ks){h.kx+=ar[0]*24;h.ky+=ar[1]*st;h.moved=true;drag(h,h.x0+h.kx,h.y0+h.ky);}}else if(fi>=0){e.preventDefault();kd(fi);const h=held.get('k'+fi);if(h){h.kx+=ar[0]*24;h.ky+=ar[1]*clamp(H/24,18,38);drag(h,h.x0+h.kx,h.y0+h.ky);h.moved=true;clearTimeout(grip[fi]._t);grip[fi]._t=setTimeout(()=>drop('k'+fi),700);}}}
  if(e.key==='m'||e.key==='M')setMute(!muted);});
addEventListener('keyup',e=>{const li=KEYS.indexOf(e.key.toUpperCase());if(li>=0)drop('k'+li);if(e.key===' '||e.key==='Enter')grip.forEach((_,i)=>drop('k'+i));});
grip.forEach((b,i)=>b.addEventListener('click',()=>{if(held.has('k'+i)||ev)return;if(choir.state[i].on&&choir.running)choir.hush(i);else{kd(i);setTimeout(()=>drop('k'+i),900);}}));

function setMute(m){muted=m;choir.setMute(m);const b=$('#mute');b.setAttribute('aria-pressed',String(m));$('span',b).textContent=m?'Unmute':'Mute';crisp=false;}
$('#mute').addEventListener('click',()=>setMute(!muted));

/* ---------- one choir swallows itself, the next is coughed up ---------- */
function skin(s){sp=s;document.body.dataset.sp=s;$('meta[name=theme-color]').content=REL[s].bg;$$('#tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===s)));lips($('#orderMain'),`Order ${REL[s].t}`);fit();const n=$('#now');$('.n',n).textContent=REL[s].n;$('.a',n).textContent=REL[s].by;$('.t',n).textContent=REL[s].t;}
function change(s){if(ev){want=s;return;}if(s===sp){if(!choir.running){wake(-1);bodies.forEach((_,i)=>choir.join(i,0));}return;}
  if(scrollY>H*.35){scrollTo({top:0,behavior:calm.matches?'auto':'smooth'});setTimeout(()=>change(s),620);want=null;return;}
  [...held.keys()].forEach(drop);hint('');choir.wake();if(!choir.running)choir.set(sp,choir.ctx?choir.ctx.currentTime:0);
  const slow=calm.matches?.45:1;ev={s,t0:performance.now()/1000,k:slow,did:{}};const o=bodies[1];let cx=0,cy=0;o.nodes.forEach(n=>{cx+=n.bx/10;cy+=n.by/10});ev.c=[cx,cy];
  choir.running=false;choir.swallow(choir.ctx?choir.ctx.currentTime+.01:0);
  const span=Math.max(W*.8,H*.6);bodies.forEach((b,i)=>{if(i===1)return;const st=[.30,0,.42,.62][i];b.trans={x:cx,y:cy,r:b.R*.05,K:420,D:30,ox:()=>0,oy:j=>Math.sin(j*2.1)*b.R*.15,k:(j,a)=>{const d=Math.hypot(a.bx-cx,a.by-cy)/span;return ss(0,1,(evT()-st-d*.62)/.42);},end:st+1.05};});
  $$('#tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===s)));}
const evT=()=>ev?(performance.now()/1000-ev.t0)/ev.k:0;
function spit(n,c){for(let i=0;i<n&&drops.length<18;i++){const a=-Math.PI/2+(Math.random()-.5)*2.6,v=G.R*(7+Math.random()*11);drops.push({x:c[0],y:c[1],vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:G.R*(.05+Math.random()*.17)});}}
function born(i,c){const b=bodies[i];b.hidden=false;b.sp=ev.s;b.trans={x:0,y:0,r:0,K:105,D:8.5,ox:()=>0,oy:()=>0,k:()=>0};b.nodes.forEach((n,j)=>{n.x=c[0]+(n.bx-c[0])*.04;n.y=c[1]+(n.by-c[1])*.04;n.r=n.br*.12;n.vx=(n.bx-c[0])*4.6;n.vy=(n.by-c[1])*5-b.R*4;n.vr=n.br*5;});b.pose={up:0,wide:0};b.open=1.1;b.level=1;}
function runEvent(dt){const t=evT(),d=ev.did,o=bodies[1],c=ev.c;
  if(t<1.5){o.want=[clamp(t*4,0,1)*(1.25-.35*ss(1.0,1.3,t)),.9];o.gulp=.5+.5*Math.sin(Math.max(0,t-.55)*13)*(t<1.5?1:0);}
  [0,2,3].forEach(i=>{const b=bodies[i];if(b.trans?.end&&t>b.trans.end&&!d['h'+i]){d['h'+i]=1;b.hidden=true;b.bounce=0;}});
  if(t>1.42&&!d.o){d.o=1;o.trans={x:c[0],y:c[1],r:o.R*.10,K:480,D:34,ox:j=>Math.cos(-Math.PI/2+j*.6283)*o.R*.22,oy:j=>Math.sin(-Math.PI/2+j*.6283)*o.R*.22,k:()=>ss(0,1,(evT()-1.42)/.40)};}
  if(t>1.42&&t<1.9){o.want=[1.1*(1-ss(1.5,1.8,t)),.5];puck=[c[0],c[1],G.R*.62*ss(1.62,1.84,t),.16];}
  if(t>1.86&&!d.oh){d.oh=1;o.hidden=true;}
  // stillness, then it heaves
  if(t>=1.9&&t<3.1){const h1=ss(2.12,2.30,t)*(1-ss(2.36,2.42,t)),h2=ss(2.52,2.66,t);puck=[c[0],c[1]-h1*G.R*.05,G.R*(.62+.55*h1+.6*h2),.16+.5*ss(2.30,2.36,t)*(1-ss(2.45,2.55,t))+.4*h2];}
  if(t>2.34&&!d.c1){d.c1=1;choir.set(ev.s,choir.ctx?choir.ctx.currentTime:0);choir.cough(choir.ctx?choir.ctx.currentTime+.005:0,false);bg=[sp,ev.s];flood=[c[0],c[1],1];skin(ev.s);born(0,c);born(2,c);spit(8,c);}
  if(d.c1){flood[2]=Math.hypot(W,H)*1.25*Math.pow(clamp((t-2.34)/.85,0.001,1),1.35);}
  if(t>2.70&&!d.c2){d.c2=1;choir.cough(choir.ctx?choir.ctx.currentTime+.005:0,true);born(3,c);born(1,c);spit(10,c);puck=[0,0,0,0];
    choir.state.forEach(s=>{s.off=0;s.x=null;s.ev=[];s.on=true;s.from=0;s.held=false;});choir.start(choir.now()+.22);grip.forEach(g=>g.setAttribute('aria-pressed','true'));}
  if(t>=2.70)puck=[0,0,0,0];
  if(t>3.75){bodies.forEach(b=>{b.trans=null;b.want=null;b.gulp=0;});bg=[ev.s,ev.s];flood=[0,0,0];ev=null;hint(grabs<2?FIRST:'',5000);if(want!=null&&want!==sp){const w=want;want=null;change(w);}want=null;}}

/* ---------- the flesh follows the voice ---------- */
const LOUD=[[.30,.114,.141,.15],[.10,.068,.085,.036],[.17,.064,.10,.24],[.23,.091,.148,.28]];
const OPEN=x=>x<.72?lerp(.34,1,x/.72):lerp(1,.62,(x-.72)/.28);
function live(dt){const c=choir.ctx;const T=choir.now()-(choir.live!==false&&c?Math.min(.12,c.outputLatency||c.baseLatency||.01):0);let motion=0;const quietAll=muted&&!ev;const song=SONGS[sp];const beat=choir.running?(T-choir.t0)/(60/song.bpm):0;
  bodies.forEach((b,i)=>{const sung=String(choir.running&&choir.state[i].on);if(b.sung!==sung)grip[i].setAttribute('aria-pressed',b.sung=sung);let s=choir.running&&!ev?choir.sound(i,T):null;if(ev&&!b.hidden&&evT()<1.3)s={v:.9,x:.6,m:50-evT()*8,inh:0,since:1};if(ev?.did.c2&&choir.running)s=choir.sound(i,T);if(quietAll)s=null;
    const r=ev&&evT()<1.4?null:choir.rms(i);let v=s?s.v:0;if(s&&!s.inh&&r!=null)v=clamp(r/LOUD[sp][i]*.85,0,1.15);if(!s&&r!=null&&!quietAll&&choir.running)v=clamp(r/LOUD[sp][i]*.6-.05,0,.5);if(s?.inh)v=0;if(calm.matches)v*=.45;
    b.level+=(v-b.level)*(1-Math.exp(-dt*(v>b.level?34:13)));if(b.level<.0025&&v===0)b.level=0;
    const inh=s?.inh?1:0;b.inh+=(inh-b.inh)*(1-Math.exp(-dt*12));if(b.inh<.004&&!inh)b.inh=0;
    let to=0,tw=b.wide0??.4;if(s){const x=s.x;const e=s.inh?.42:(i===3&&!choir.state[3].held?1:clamp(.35+.8*b.level,0,1.12));to=OPEN(x)*e;tw=ss(.25,1,x);if(s.since<.09&&i!==1)to*=.55+5*s.since;}
    if(b.want)[to,tw]=b.want;
    const k=i===3?620:330,dd=i===3?30:25;for(let z=Math.ceil(dt/.012),q=dt/z;z--;){b.openV+=((to-b.open)*k-b.openV*dd)*q;b.open+=b.openV*q;}if(b.open<0){b.open=0;b.openV=0;}if(to===0&&Math.abs(b.open)<.004&&Math.abs(b.openV)<.02){b.open=0;b.openV=0;}
    b.wide+=(tw-b.wide)*(1-Math.exp(-dt*14))*(s||b.want?1:0);
    if(s&&!s.inh){const f=2.3+clamp((s.m-34)/12,0,4)*1.15;b.freq+=(f-b.freq)*(1-Math.exp(-dt*9));if(b.lastM!==s.m||b.lastT!==Math.round((T-s.since)*50)){b.bounceV+=clamp((s.m-(b.lastM??s.m))*.55,-4,5)+(i===3?2.2:.9)*b.level;b.lastM=s.m;b.lastT=Math.round((T-s.since)*50);}}
    b.phase+=dt*(b.level*3.1);const wr=1/((60/song.bpm)*song.v.wr);b.alt=i===2?Math.sin(T*Math.PI*2*wr*.5)*Math.min(1,b.level*2.2):0;
    const sw=(choir.running?Math.sin(beat*Math.PI*(sp===2?1:.5)):0)*[.13,.06,.05,.20][sp]*b.level*(calm.matches?0:1)*(i%2?1:.8);b.sway+=(sw-b.sway)*(1-Math.exp(-dt*7));if(Math.abs(b.sway)<.0004)b.sway=0;b.tilt=b.sway*1.6;
    // eyes: on the hand, or on whoever is being pulled
    const e0=b.eyes()[0];let g=[b.gaze[0],b.gaze[1]];const other=[...held.values()].find(h=>h.i!==i);const tgt=other?[bodies[other.i].cx,bodies[other.i].nodes[2].y]:ev&&evT()<2.3?ev.c:look;if(tgt){const dx=tgt[0]-e0[0],dy=tgt[1]-e0[1],l=Math.hypot(dx,dy)||1,m=Math.min(1,l/(b.R*2.2));g=[dx/l*m,dy/l*m];}
    const gk=1-Math.exp(-dt*11);const gx=(g[0]-b.gaze[0]),gy=(g[1]-b.gaze[1]);if(Math.abs(gx)+Math.abs(gy)>.004){b.gaze[0]+=gx*gk;b.gaze[1]+=gy*gk;motion+=1;}
    const isH=choir.state[i].held;let lid=[.30,.20,.13,.16][sp]+[0,.05,-.02,.06][i];if(isH)lid=.02;else if(ev)lid=.0;else if(s&&!s.inh)lid=lerp(lid,[.84,.62,.05,.48][sp],clamp(b.level*1.1-.25+(s.since>.3?.25:0),0,1));if(quietAll&&choir.running)lid=.55;
    const dl=lid-b.lid;if(Math.abs(dl)>.002){b.lid+=dl*(1-Math.exp(-dt*(isH?22:6)));motion+=1;}
    b.pupil??=.5;const pu=isH?.30:.50+.12*b.level;if(Math.abs(pu-b.pupil)>.002){b.pupil+=(pu-b.pupil)*(1-Math.exp(-dt*10));motion+=1;}
    let n=Math.max(2,Math.ceil(dt/.0085));const h=dt/n;let mm=0;while(n--)mm=b.step(h,T);motion+=mm*2;motion+=b.level*50+Math.abs(b.openV)*5+b.inh*20+(to-b.open>.005?5:0);
  });
  const tot=bodies.reduce((s,b)=>s+b.level,0)/4;swayPh+=dt*tot*2.4;swayAmt=tot*(calm.matches?0:1);
  for(let i=drops.length;i--;){const d=drops[i];d.vy+=G.R*34*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;if(d.y>H+60)drops.splice(i,1);motion+=5;}
  return motion;}
let drops0=0,jank=0,soft=false;let last=0,slowN=0,fastN=0,avg=16,seen=true,stillN=0;
function frame(now){requestAnimationFrame(frame);const raw=now-last;last=now;let dt=Math.min(.12,raw/1000);if(!W)return;choir.pump();if(ev)runEvent(dt);if(!seen&&!ev)return;
  const m=live(dt);const moving=m>.5||ev||held.size;
  if(moving||dirty){draw(px);dirty=false;crisp=false;stillN=0;
    if(raw>60&&raw<3000&&moving){if(++jank>3&&px>.5){px=Math.max(.5,px*.7);hairN=Math.max(6000,hairN*.6);jank=0;drops0=9;paint.plant(bodies,Math.round(hairN*clamp(W*H/1.1e6,.42,1.15)));}}else if(raw<40)jank=0;
    if(raw<120&&!ev){avg+=(raw-avg)*.05;if(avg>25&&++slowN>14&&px>.62){px=Math.max(.62,px*.84);hairN=Math.max(9000,hairN*.8);avg=17;slowN=0;drops0++;fastN=0;paint.plant(bodies,Math.round(hairN*clamp(W*H/1.1e6,.42,1.15)));}else if(avg<=25){slowN=0;if(avg<18.2&&px<top0&&drops0<4&&++fastN>240){px=Math.min(top0,px*1.12);fastN=0;}}}}
  else if(!crisp&&++stillN>6){draw(soft?1.1:Math.max(px,1.6));crisp=true;}}
function draw(p){paint.density=hairN/30000;paint.draw(bodies,{w:W,h:H,px:p,bg,flood,sway:[swayAmt,swayPh],bigR:G.R,drops,puck,front});}
for(const t of ['pointerup','touchend','click','keydown'])addEventListener(t,()=>{const c=choir.ctx;if(c&&c.state!=='running'&&c.state!=='closed'&&!document.hidden)c.resume().catch(()=>{});},{passive:true,capture:true});
document.addEventListener('visibilitychange',()=>{const c=choir.ctx;if(!c)return;if(document.hidden){[...held.keys()].forEach(drop);c.suspend?.();}else c.resume?.();});
setInterval(()=>choir.pump(),45);

/* ---------- releases ---------- */
const tabs=$('#tabs');REL.forEach((r,i)=>{const b=el('button',{type:'button','aria-pressed':String(i===0),'aria-label':`${r.no}, ${r.by}, ${r.t}`},el('b',{text:r.n}),el('span',{text:r.t}),el('span',{text:r.by}));b.lastChild.style.fontWeight=400;b.lastChild.style.marginTop='2px';b.addEventListener('click',()=>change(i));tabs.append(b);});
const rels=$('#rels');REL.forEach((r,i)=>{const buy=el('div',{class:'buy'});FMT.forEach(([f,p],k)=>{const b=el('button',{type:'button',class:'lips'});lips(b,`${f} £${p}`);b.setAttribute('aria-label',`Order ${r.t} on ${f}, £${p}`);b.addEventListener('click',()=>openOrder(i,k,b));buy.append(b);});
  const go=el('a',{class:'hum',href:'#stage',text:'Make the choir sing it'});hum(go);go.addEventListener('click',e=>{e.preventDefault();change(i);if(i===sp)scrollTo({top:0});});
  const c=el('canvas',{'aria-hidden':'true'});const a=el('article',{class:'rel','data-sp':String(i),'aria-label':`${r.no}, ${r.by}, ${r.t}`},c,el('div',{class:'card'},el('p',{class:'no',text:r.no}),el('h2',{text:r.t}),el('p',{class:'by',text:r.by}),el('p',{class:'what',text:r.what}),el('p',{class:'post',text:'Order it. UK post £4.'}),buy,go));rels.append(a);});
let port=null,portT=0;function portraits(){if(paint.plain)return;const c=el('canvas');try{port=new Painter(c);}catch(e){return;}
  const phone=innerWidth<=760;REL.forEach((r,i)=>{const cv=$$('.rel canvas')[i];const box=cv.getBoundingClientRect();const w=Math.round(box.width),h=Math.round(box.height);if(!w||!h)return;const q=[0,1,2,3].map(j=>new Body(j));
    // go in close: a different part of the choir each time
    const bw=phone?w*2.55:w*1.62,bh=phone?h*1.9:Math.max(h*1.55,w*.80);const g=arrange(q,bw,Math.min(bh,bw/1.05),{t:0,b:0});const F=(phone?[[0,.30],[1,.42],[2,.56],[3,.72]]:[[1,.36],[1,.40],[2.2,.60],[3.0,.66]])[i];const f=q[Math.floor(F[0])];const tx=i%2?w*(phone?.5:.30):w*(phone?.5:.70);const ox=clamp(f.cx-tx,phone?-w*.1:0,bw-w*(phone?.9:i===3?.70:1)),oy=clamp(bh*F[1]-h*.5,0,Math.max(0,Math.min(bh,bw/1.05)-h));
    q.forEach(b=>{b.sp=i;for(const n of b.nodes){n.bx-=ox;n.by-=oy;n.x=n.bx;n.y=n.by;}b.cx-=ox;b.foot-=oy;b.top-=oy;const k=(b.i+i)%4;b.open=[1,.95,.75,.55][k];b.wide=[.3,.7,.2,.9][k];b.level=.8;b.phase=i*2.3+b.i*1.7;b.freq=3+b.i*.5;b.lid=[[.86,.55,.7,.3],[.55,.2,.4,.65],[.02,.1,.05,.0],[.3,.5,.12,.4]][i][b.i];b.gaze=[[.2,.5],[-.5,-.4],[.6,.3],[-.7,.2]][b.i];b.pupil=.5;for(let z=0;z<90;z++)b.step(1/120,0);});
    port.density=soft?.3:1.4;port.plant(q,soft?14000:46000);port.draw(q,{w,h,px:soft?.8:1.6,bg:[i,i],flood:[0,0,0],sway:[.6,i*2],bigR:g.R,front:-1});cv.width=c.width;cv.height=c.height;cv.getContext('2d').drawImage(c,0,0);});
  port.g.getExtension('WEBGL_lose_context')?.loseContext();port=null;}

/* ---------- ordering, on a tongue ---------- */
const cart={};let shown=0,back=null,auto=null;const tongue=$('#tongue'),lick=$('.lick .body');const key=(r,f)=>r+'-'+f;
function openOrder(r,f,from){shown=r;back=from||document.activeElement;const want1=key(r,f??0);auto=null;if(!cart[want1]&&(f!=null||!FMT.some((_,k)=>cart[key(r,k)]))){cart[want1]=1;auto=want1;}
  $('#orderForm').hidden=false;$('#orderMail').hidden=true;$('#tt').textContent='Order';lines();tongue.hidden=false;tongue.classList.remove('back');void tongue.offsetWidth;tongue.classList.add('out');document.documentElement.style.overflow='hidden';lick.scrollTop=0;setTimeout(()=>$('#shut').focus({preventScroll:true}),60);}
function shut(){if(tongue.hidden)return;if(auto){cart[auto]=0;auto=null;}tongue.classList.add('back');tongue.classList.remove('out');document.documentElement.style.overflow='';setTimeout(()=>{tongue.hidden=true;tongue.classList.remove('back');back?.focus?.({preventScroll:true});},calm.matches?0:290);}
function lines(){const L=$('#lines');L.innerHTML='';const inCart=REL.map((_,i)=>i).filter(i=>i===shown||FMT.some((_,k)=>cart[key(i,k)])).sort((a,b)=>(b===shown)-(a===shown));
  inCart.forEach(i=>{const r=REL[i];const box=el('div',{class:'line'},el('h3',{},r.t,el('small',{text:`${r.no}, ${r.by}`})));FMT.forEach(([f,p],k)=>{const q=cart[key(i,k)]||0;const out=el('output',{text:String(q)});const nm=`${f} of ${r.t}`;const go=d=>{auto=null;cart[key(i,k)]=clamp((cart[key(i,k)]||0)+d,0,20);out.textContent=cart[key(i,k)];mi.disabled=!cart[key(i,k)];sum();};const mi=el('button',{type:'button','aria-label':`One less ${nm}`,text:'−'}),pl=el('button',{type:'button','aria-label':`One more ${nm}`,text:'+'});mi.disabled=!q;mi.onclick=()=>go(-1);pl.onclick=()=>go(1);box.append(el('span',{class:'f',text:`${f} £${p}`}),el('div',{class:'step'},mi,out,pl));});L.append(box);});
  const rest=REL.map((_,i)=>i).filter(i=>!inCart.includes(i));if(rest.length){const m=el('div',{class:'more'},el('p',{text:'Add another release'}));rest.forEach(i=>{const b=el('button',{type:'button',text:`${REL[i].n} ${REL[i].t}`});b.onclick=()=>{auto=null;cart[key(i,0)]=1;lines();$$('#lines .line h3').forEach(h=>{if(h.textContent.startsWith(REL[i].t))h.parentNode.scrollIntoView({block:'nearest',behavior:'smooth'});});$('#lines .line button')?.focus({preventScroll:true});};m.append(b);});L.append(m);}sum();}
function tally(){const it=[];let t=0,phys=false;REL.forEach((r,i)=>FMT.forEach(([f,p],k)=>{const q=cart[key(i,k)]||0;if(q){it.push({r,f,p,q});t+=p*q;if(k<2)phys=true;}}));return {it,t:t+(phys?POST:0),phys};}
function sum(){const s=tally(),n=$('#sum');n.textContent=s.it.length?`Total £${s.t}`:'Nothing chosen yet';if(s.it.length)n.append(el('small',{text:s.phys?`Includes UK post £${POST}`:'Downloads need no post'}));$('#addr').hidden=!s.phys;}
function bad(form,msg,f){$('.err',form).textContent=msg;$$('[aria-invalid]',form).forEach(x=>x.removeAttribute('aria-invalid'));if(f){f.setAttribute('aria-invalid','true');f.focus();}return false;}
$('#orderForm').addEventListener('input',()=>{auto=null;});
$('#orderForm').addEventListener('submit',e=>{e.preventDefault();auto=null;const F=e.target,s=tally(),n=$('#on'),a=$('#oa');bad(F,'');if(!s.it.length)return bad(F,'Choose at least one thing to order.');if(!n.value.trim())return bad(F,'Put your name in so we know who it’s for.',n);if(s.phys&&!a.value.trim())return bad(F,'Put a UK address in so we can post it.',a);
  const body=['Hello Yowl,','','I’d like to order:','',...s.it.map(x=>`${x.q} × ${x.r.no}, ${x.r.by}, “${x.r.t}”, ${x.f}, £${x.p*x.q}`),...(s.phys?[`UK post, £${POST}`]:[]),`Total £${s.t}`,'',`Name: ${n.value.trim()}`,...(s.phys?['Post to:',a.value.trim()]:['Please send the download to this email address.']),'','Please tell me how to pay.'].join('\n');
  mail($('#orderMail'),`Order: ${s.it.map(x=>`${x.r.no} ${x.f}`).join(', ')}`,body,F);$('#tt').textContent='Nearly there';lick.scrollTop=0;});
$('#orderMain').addEventListener('click',e=>openOrder(sp,null,e.currentTarget));$('#shut').addEventListener('click',shut);$('.shade').addEventListener('click',shut);
addEventListener('keydown',e=>{if(tongue.hidden)return;if(e.key==='Escape')shut();if(e.key==='Tab'){const f=$$('button,input,textarea,a[href]',$('.lick')).filter(x=>x.offsetParent&&!x.disabled);if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}});
// the finished email, for the visitor to send
function mail(box,subject,body,form){form.hidden=true;box.hidden=false;box.innerHTML='';const ta=el('textarea',{readonly:'','aria-label':'Your email',rows:String(Math.min(16,body.split('\n').length+1))});ta.value=body;const open=el('a',{class:'lips',href:`mailto:${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g,'\r\n'))}`});const copy=el('button',{type:'button',class:'blunt',text:'Copy it'});const edit=el('button',{type:'button',class:'blunt',text:'Change something'});const h=el('h3',{tabindex:'-1',text:'Your email is ready. Now send it.'});
  box.append(h,el('dl',{},el('dt',{text:'To'}),el('dd',{text:MAIL}),el('dt',{text:'Subject'}),el('dd',{text:subject})),ta,el('div',{class:'do'},open,copy,edit),el('p',{class:'small',role:'status',text:'If your email doesn’t open, copy this and send it yourself.'}));lips(open,'Open my email');
  copy.onclick=async()=>{const all=`To: ${MAIL}\nSubject: ${subject}\n\n${body}`;let ok=false;try{await navigator.clipboard.writeText(all);ok=true;}catch(_){const t=el('textarea');t.value=all;t.style.cssText='position:fixed;left:0;top:0;opacity:0';box.append(t);t.select();try{ok=document.execCommand('copy');}catch(_){}t.remove();}copy.textContent=ok?'Copied':'Select and copy';if(!ok){ta.focus();ta.select();}setTimeout(()=>copy.textContent='Copy it',2600);};
  edit.onclick=()=>{box.hidden=true;form.hidden=false;if(box.id==='orderMail')$('#tt').textContent='Order';$('input',form)?.focus();};h.focus({preventScroll:true});if(box.id==='demoMail')box.scrollIntoView({block:'center',behavior:calm.matches?'auto':'smooth'});}

/* ---------- demos ---------- */
{const d=new Date();const first=(y,m)=>{const x=new Date(y,m,1);x.setDate(1+((8-x.getDay())%7));return x;};let f=first(d.getFullYear(),d.getMonth());if(f<new Date(d.getFullYear(),d.getMonth(),d.getDate()))f=first(d.getFullYear(),d.getMonth()+1);const M=['January','February','March','April','May','June','July','August','September','October','November','December'];$('#monday').textContent=`Monday ${f.getDate()} ${M[f.getMonth()]}`;}
$('#demoForm').addEventListener('submit',e=>{e.preventDefault();const F=e.target,n=$('#dn'),l=$('#dl'),d=$('#dd');bad(F,'');if(!n.value.trim())return bad(F,'We need a name to shout.',n);if(!/\S+\.\S+/.test(l.value))return bad(F,'We need a link we can open.',l);if(!d.value.trim())return bad(F,'Describe it badly. A few words will do.',d);
  mail($('#demoMail'),`Demo: ${n.value.trim()}`,['Hello Yowl,','',`Name: ${n.value.trim()}`,`Link: ${l.value.trim()}`,'','Described badly:',d.value.trim()].join('\n'),F);});

/* ---------- start ---------- */
$$('.lips').forEach(b=>{if(!b._l)lips(b);});$$('.hum').forEach(a=>{if(!a.querySelector('span'))hum(a);});
$$('a[href^="#"]').forEach(a=>{if(a.closest('.rel'))return;a.addEventListener('click',e=>{const t=$(a.getAttribute('href'));if(!t)return;e.preventDefault();t.scrollIntoView({behavior:calm.matches?'auto':'smooth'});t.focus?.({preventScroll:true});});});
skin(0);layout();hint(FIRST);look=[W*.5,H*.55];bodies.forEach(b=>{b.sp=0;b.gaze=[.1,.35];b.lid=.3;});
new ResizeObserver(()=>{if(Math.abs(stage.clientWidth-W)>1||Math.abs(stage.clientHeight-H)>1)layout();}).observe(stage);
let pw=innerWidth;addEventListener('resize',()=>{if(Math.abs(innerWidth-pw)>40){pw=innerWidth;clearTimeout(portT);portT=setTimeout(portraits,500);}});
if('IntersectionObserver' in window)new IntersectionObserver(e=>{seen=e[0].isIntersecting;dirty=true;}).observe(stage);
document.fonts?.ready.then(()=>{layout();});
// how strong is this machine? draw twice, time the second
if(!paint.plain){const g=paint.g,one=new Uint8Array(4),go=()=>{draw(px);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,one);};go();const t=performance.now();go();const c=performance.now()-t;if(c>70){soft=true;px=c>160?.55:.75;hairN=c>160?7000:12000;drops0=9;paint.plant(bodies,Math.round(hairN*clamp(W*H/1.1e6,.42,1.15)));}}
requestAnimationFrame(frame);setTimeout(portraits,500);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();paint=fallback(null);});
