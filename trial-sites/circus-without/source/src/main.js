import { createScene,ALT } from './scene.js';
import { snd } from './audio.js';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)], B=document.body;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));

/* ---------- school data ---------- */
const DAY=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
const CL={
  trapeze:{n:'Trapeze',h:'9 m',z:'#FFCB2E',k:'#2B0F33',min:8,kid:[[2,'16:30'],[6,'10:00']],adult:[[2,'19:00'],[4,'19:30']]},
  tightrope:{n:'Tightrope',h:'5 m',z:'#2742E6',k:'#FFF3DC',min:6,kid:[[3,'16:00'],[6,'11:30']],adult:[[1,'18:30'],[0,'10:30']]},
  juggling:{n:'Juggling',h:'2.5 m',z:'#FF8A24',k:'#2B0F33',min:7,kid:[[1,'16:30'],[6,'13:00']],adult:[[3,'19:00'],[0,'12:00']]},
  clowning:{n:'Clowning',h:'0 m',z:'#2FC48D',k:'#2B0F33',min:5,kid:[[4,'16:00'],[6,'14:30']],adult:[[5,'19:00'],[0,'14:00']]}
};
const PRICE={kid:'12',adult:'18'},LEN={kid:'60',adult:'90'};
const S={who:'adult',cls:'trapeze',date:null,slot:null};

$$('.cls').forEach(s=>{const c=CL[s.dataset.c],f=w=>c[w].map(([d,t])=>`${DAY[d].slice(0,3)} ${t}`).join(', ');
  $('.facts',s).innerHTML=`<div data-w="kid"><dt>Kids ${c.min} to 15</dt><dd><span>${f('kid')}</span> <span>60 min, &euro;12 trial</span></dd></div><div data-w="adult"><dt>Adults</dt><dd><span>${f('adult')}</span> <span>90 min, &euro;18 trial</span></dd></div>`});
$('#tiles').innerHTML=Object.entries(CL).map(([k,c])=>`<label style="--z:${c.z};--k:${c.k}"><input type="radio" name="cls" value="${k}"><span>${c.n}<small data-min="${k}">${c.h}</small></span></label>`).join('');
const order=[1,2,3,4,5,6,0];
$('#grid').innerHTML=order.map(d=>{const a=[];for(const k in CL)for(const w of ['kid','adult'])for(const [x,t] of CL[k][w])if(x===d)a.push([t,k,w]);a.sort();
  return `<div class="day"><h3><span aria-hidden="true">${DAY[d].slice(0,3)}</span></h3><div>${a.map(([t,k,w])=>`<button type="button" class="slot" style="--z:${CL[k].z};--k:${CL[k].k}" data-k="${k}" data-w="${w}" data-d="${d}" data-t="${t}" aria-label="${CL[k].n} for ${w==='kid'?'kids':'adults'}, ${DAY[d]} ${t}. Book a trial"><span>${t}</span><b>${CL[k].n}</b><span>${w==='kid'?'Kids '+CL[k].min+'+':'Adults'}</span></button>`).join('')}</div></div>`}).join('');

/* ---------- booking ---------- */
const closed=d=>{const m=d.getMonth(),x=d.getDate();return(m===11&&x>=23)||(m===0&&x<=3)||m===7&&x<=14};
function dates(){const now=new Date(),o=[];for(let i=1;i<60&&o.length<4;i++){const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i);if(closed(d))continue;for(const [w,t] of CL[S.cls][S.who])if(w===d.getDay())o.push({d,t,id:`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()} ${t}`,w})}return o.slice(0,4)}
const nice=o=>`${DAY[o.d.getDay()]} ${o.d.getDate()} ${MON[o.d.getMonth()]}`;
let opts=[];
function sync(){
  opts=dates();let pick=opts.find(o=>S.date===o.id)||(S.slot&&opts.find(o=>o.w===S.slot[0]&&o.t===S.slot[1]))||opts[0];S.date=pick.id;
  $('#days').innerHTML=opts.map(o=>`<label><input type="radio" name="day" value="${o.id}" ${o===pick?'checked':''}><span>${DAY[o.d.getDay()].slice(0,3)} ${o.d.getDate()} ${MON[o.d.getMonth()].slice(0,3)}<small>${o.t}</small></span></label>`).join('');
  const kid=S.who==='kid';
  $$('input[name=who]').forEach(i=>i.checked=i.value===S.who);$$('input[name=who2]').forEach(i=>i.checked=i.value===S.who);$$('input[name=cls]').forEach(i=>i.checked=i.value===S.cls);
  $$('[data-min]').forEach(e=>e.textContent=kid?`From age ${CL[e.dataset.min].min}`:CL[e.dataset.min].h);
  $$('.facts [data-w]').forEach(e=>e.classList.toggle('on',e.dataset.w===S.who));
  $$('.slot').forEach(e=>e.classList.toggle('off',e.dataset.w!==S.who));
  $('#nlab').textContent=kid?"Kid's first name":'Your name';$('#name').autocomplete=kid?'off':'name';$('#agebox').hidden=$('#parbox').hidden=!kid;
  $('#sum').textContent=`${CL[S.cls].n}, ${nice(pick)} at ${pick.t}. ${LEN[S.who]} minutes, €${PRICE[S.who]} at the door.`;
  if(scene){scene.kid(kid);scene.pit.pick=S.cls}
}
const bad=(el,m)=>{$('#err').textContent=m;el.classList.add('bad');el.setAttribute('aria-invalid','true');el.focus();return false};
function check(){
  $('#err').textContent='';$$('.bad').forEach(e=>{e.classList.remove('bad');e.removeAttribute('aria-invalid')});
  const kid=S.who==='kid',n=$('#name'),a=$('#age'),p=$('#parent');
  if(!n.value.trim())return bad(n,kid?"We need the kid's first name.":'We need your name.');
  if(kid){const y=parseInt(a.value,10),mn=CL[S.cls].min;
    if(!(y>0))return bad(a,'How old are they?');
    if(y<mn){const ok=Object.values(CL).filter(c=>c.min<=y).map(c=>c.n.toLowerCase());return bad(a,ok.length?`${CL[S.cls].n} starts at ${mn}. At ${y} they can try ${ok.join(' or ')}.`:'Our youngest class is clowning, from age 5. Come back soon!')}
    if(y>15)return bad(a,'From 16 they join the adult classes. Pick "Me" above and use their name.');
    if(!p.value.trim())return bad(p,'And your name, so we know who is writing.')}
  return true;
}
function compose(){const o=opts.find(x=>x.id===S.date),kid=S.who==='kid',n=$('#name').value.trim(),c=CL[S.cls].n.toLowerCase(),note=$('#note').value.trim();
  const subject=`Trial class: ${CL[S.cls].n}, ${nice(o)} at ${o.t}`;
  const body=`Hello Soft Landing,\n\n${kid?`I would like to book a trial ${c} class for ${n}, aged ${parseInt($('#age').value,10)}.`:`I would like to book a trial ${c} class for myself.`}\n\nDay: ${nice(o)}\nTime: ${o.t}, ${LEN[S.who]} minutes\nPrice: €${PRICE[S.who]}, paid at the door\n${note?`\nFor the coach: ${note}\n`:''}\nPlease let me know if there is a place.\n\nThank you,\n${kid?$('#parent').value.trim():n}`;
  return{subject,body}}
const link=()=>{$('#mail').href=`mailto:hello@circus.example?subject=${encodeURIComponent($('#subj').textContent)}&body=${encodeURIComponent($('#body').value.replace(/\n/g,'\r\n'))}`};
$('#form').addEventListener('submit',e=>{e.preventDefault();if(!check())return;const m=compose();$('#subj').textContent=m.subject;$('#body').value=m.body;link();$('#form').hidden=true;$('#draft').hidden=false;$('#cnote').textContent='If your mail app does not open, copy the email and paste it into a new message.';
  if(scene)scene.pit.all=true;$('#drafth').focus({preventScroll:true});scrollTo({top:trialTop()+(land()?0:cardOff()),behavior:calm?'auto':'smooth'});snd.crash();scene&&[-2.4,-.8,1,2.6].forEach((x,i)=>setTimeout(()=>scene.burst(x,8.5,1.7),i*90))});
$('#body').addEventListener('input',link);
$('#back').addEventListener('click',()=>{if(scene)scene.pit.all=false;$('#draft').hidden=true;$('#form').hidden=false;$('#trialh').focus({preventScroll:true})});
$('#copy').addEventListener('click',async()=>{const b=$('#body'),txt=`To: hello@circus.example\nSubject: ${$('#subj').textContent}\n\n${b.value}`;let ok=false;
  try{const t=document.createElement('textarea');t.value=txt;t.style.cssText='position:fixed;top:0;left:0;opacity:0';B.append(t);t.select();ok=document.execCommand('copy');t.remove()}catch(e){}
  if(!ok)try{await navigator.clipboard.writeText(txt);ok=true}catch(e){}
  if(!ok){b.focus();b.select()}
  $('#cnote').textContent=ok?'Copied. Paste it into a new email to hello@circus.example and send it.':'The text is selected. Copy it by hand, then paste it into a new email to hello@circus.example.'});
$$('input[name=who],input[name=who2]').forEach(i=>i.addEventListener('change',()=>{S.who=i.value;S.date=null;sync();snd.ok()&&snd.tick(S.who==='kid'?5:1)}));
$('#tiles').addEventListener('change',e=>{S.cls=e.target.value;S.date=null;S.slot=null;sync();snd.ok()&&snd.tick(Object.keys(CL).indexOf(S.cls)+2)});
$('#days').addEventListener('change',e=>{S.date=e.target.value;const o=opts.find(x=>x.id===S.date);$('#sum').textContent=`${CL[S.cls].n}, ${nice(o)} at ${o.t}. ${LEN[S.who]} minutes, €${PRICE[S.who]} at the door.`});
const showForm=()=>{if(scene)scene.pit.all=false;$('#draft').hidden=true;$('#form').hidden=false};
const land=()=>innerWidth/innerHeight>1.02;
const trialTop=()=>$('#trial').getBoundingClientRect().top+scrollY, cardOff=()=>$('#card').offsetTop-86;
const go=(id,smooth=true)=>{const el=id==='top'?null:document.getElementById(id);const y=el?el.getBoundingClientRect().top+scrollY:0;scrollTo({top:y+2,behavior:smooth&&!calm?'smooth':'auto'})};
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const id=a.getAttribute('href').slice(1);if(a.dataset.pick){S.cls=a.dataset.pick;S.date=null;S.slot=null;showForm();sync()}
  if(id==='trial'){const y=trialTop()+(land()?0:Math.max(0,cardOff()-innerHeight*.3));scrollTo({top:y+2,behavior:calm?'auto':'smooth'});setTimeout(()=>$('#trialh').focus({preventScroll:true}),calm?0:900)}else go(id)}));
$('#grid').addEventListener('click',e=>{const b=e.target.closest('.slot');if(!b)return;S.cls=b.dataset.k;S.who=b.dataset.w;S.slot=[+b.dataset.d,b.dataset.t];S.date=null;showForm();sync();scrollTo({top:trialTop()+(land()?0:Math.max(0,cardOff())),behavior:calm?'auto':'smooth'});setTimeout(()=>$('#trialh').focus({preventScroll:true}),calm?0:700)});
$('#climb').addEventListener('click',()=>go('top'));

/* ---------- scene ---------- */
let scene=null;const cv=$('#tent');
const NUM=['none','one','two','three','four','five','six','seven'];
const JL={3:'Three. Hedda could do this asleep.',4:'Four, now with a club.',5:'Five. The ring has notes.',6:'Six. That is somebody\'s boot.',7:'Seven, counting the fish. Please stop.',8:'And everybody drops. That is one of your hundred.'};
const NL=['Taught by Pim Okker. Do not press the nose.','Pim said not to.','It is getting bigger.','Pim is asking you nicely.','That is a very large nose.','His shoes feel light.','Pim has left the floor. This is not on the timetable.','One more and it goes.','Gone. That fall took him nine years to learn.'];
const turns=n=>{const r=Math.round(n*2)/2;if(r<.5)return'Soft landing. No somersaults, very dignified.';const w=Math.floor(r),h=r%1;const t=w===0?'Half a somersault':`${NUM[Math.min(7,w)]?.replace(/^./,c=>c.toUpperCase())||w}${h?' and a half':''} somersault${r===1?'':'s'}`;return`Soft landing. ${t} on the way down.`};
const ev=(n,v)=>{
  if(n==='tick'){snd.tick(v)}else if(n==='boing')snd.boing();else if(n==='clatter')snd.clatter();else if(n==='honk')snd.honk(v);else if(n==='pop')snd.pop();else if(n==='thud'){snd.thud()}
  else if(n==='slip'){if(snd.ready())snd.slip();$('#walked').textContent=v>0?`Slipped at ${v.toFixed(1)} m`:'Whoops'}
  else if(n==='walk'){$('#walked').textContent=v>0?`${v.toFixed(1)} m walked`:'Tilt his pole';if(!v)$('#pole').value=0}
  else if(n==='jugreset')$('#jugline').textContent='Back to three. Hedda is fine.';
  else if(n==='land'){if(v.ride||snd.ready())snd.foam();scene.st.shake=v.ride?1:.3;if(v.ride){$('#landed').textContent=turns(v.turns);setTimeout(rideDone,650)}}
};
try{scene=createScene(cv,{ev,calm})}catch(e){scene=null;B.classList.add('no-gl')}
if(calm)$('.hint').firstChild.textContent='Let go and land at the trial class. ';

const secs=$$('[data-st]');let marks=[],groundY=1e9,footY=1e9;
function measure(){const vh=innerHeight,y0=scrollY;marks=secs.map(s=>{const r=s.getBoundingClientRect(),t=r.top+y0;return[t,Math.max(t,t+r.height-vh)]});marks[0][1]=0;groundY=$('.ground').getBoundingClientRect().top+y0;footY=$('#foot').getBoundingClientRect().top+y0}
function uAt(y){for(let i=0;i<marks.length;i++){const [a,b]=marks[i];if(y<=b)return y>=a?i:i-1+(y-marks[i-1][1])/(a-marks[i-1][1]);}return 5}
const alts=$$('.alt a'),panels=$$('.cls .panel');
let lastY=0,last=0,wide=0,hidden=false;
function ui(u){
  const tg=(c,v)=>B.classList.contains(c)!==v&&B.classList.toggle(c,v);
  tg('at-top',scrollY<innerHeight*.45);tg('at-pit',u>4.6&&scrollY<groundY);tg('at-ground',scrollY>groundY-innerHeight*.5);tg('dk',u>1.6&&u<2.4);
  alts.forEach((a,i)=>a.classList.toggle('on',Math.round(u)===i+1));
  const dy=scrollY-lastY;if(Math.abs(dy)>3){tg('down',dy>0&&scrollY>innerHeight*.6);lastY=scrollY}
  if(land())panels.forEach((p,i)=>p.style.setProperty('--o',clamp(1.55-Math.abs(u-(i+1))*3.6).toFixed(2)));
}
const FY=[33,26,18.9,10.8,1.2,-6.2];
const altAt=y=>{for(let i=0;i<5;i++)if(y>=FY[i+1])return ALT[i+1]+(ALT[i]-ALT[i+1])*Math.min(1,(y-FY[i+1])/(FY[i]-FY[i+1]));return -2};
function loop(ms){
  const t=ms/1000,dt=Math.min(.1,t-last||.016);last=t;requestAnimationFrame(loop);
  const u=uAt(scrollY);ui(u);if(!scene)return;scene.st.u=u;scene.tick(t);
  const cover=scrollY>groundY+30&&scrollY+cv.clientHeight<footY&&!scene.F.ride;scene.st.foot=scrollY>groundY+30;scene.st.cheer=scrollY+innerHeight*.5>footY;if(!cover)scene.frame(dt,t);
  if(riding)$('#fall').textContent=altAt(scene.F.cy).toFixed(1).replace('-','−')+' m';
  $$('.hold.on').forEach(h=>h.style.setProperty('--p',clamp(scene.F.energy/scene.F.maxA).toFixed(3)));
}
/* ---------- the drop ---------- */
let riding=false,viaKey=false;
function rideDone(){if(!riding)return;riding=false;B.classList.remove('riding');if(viaKey)$('#trialh').focus({preventScroll:true})}
function abortRide(){if(!riding)return;scene.endRide();rideDone()}
function release(key){
  snd.rollStop();$$('.hold').forEach(h=>{h.classList.remove('on');h.style.removeProperty('--p')});
  viaKey=!!key;
  if(calm||!scene){scrollTo(0,trialTop()+2);$('#trialh').focus({preventScroll:true});return}
  if(scene.F.st!=='swing'){scene.hold(false);return}
  showForm();if(scene.letGo()){riding=true;B.classList.add('riding');snd.whoosh();setTimeout(()=>{if(riding)scrollTo(0,trialTop()+2)},320)}
}
const grab=()=>{if(!scene||riding||scene.F.st!=='swing')return;snd.rollStart();scene.hold(true);$$('.hold').forEach(h=>h.classList.add('on'));holding=true};
let holding=false,skipClick=0;
$$('[data-hold]').forEach(b=>{
  b.addEventListener('pointerdown',e=>{if(e.button)return;try{b.setPointerCapture(e.pointerId)}catch(x){}grab()});
  const up=()=>{if(holding){holding=false;skipClick=performance.now();release()}};
  b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('contextmenu',e=>e.preventDefault());
  b.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')){e.preventDefault();if(!e.repeat&&!holding)grab()}});
  b.addEventListener('keyup',e=>{if((e.key===' '||e.key==='Enter')&&holding){e.preventDefault();holding=false;skipClick=performance.now();release(true)}});
  b.addEventListener('blur',()=>{if(holding){holding=false;snd.rollStop();scene&&scene.hold(false);$$('.hold').forEach(h=>h.classList.remove('on'))}});
  b.addEventListener('click',()=>{if(performance.now()-skipClick<400)return;release(true)});
});
addEventListener('blur',()=>{if(holding){holding=false;snd.rollStop();scene&&scene.hold(false);$$('.hold').forEach(h=>h.classList.remove('on'))}});
addEventListener('wheel',abortRide,{passive:true});addEventListener('touchmove',()=>{if(riding)abortRide()},{passive:true});
addEventListener('keydown',e=>{if(riding&&['Escape','ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(e.key))abortRide()});

/* ---------- toys ---------- */
const nd=e=>[e.clientX/innerWidth*2-1,1-e.clientY/cv.clientHeight*2];
if(scene){
  addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const [x,y]=nd(e);scene.pointer(x,y);if(e.target===cv){const h=scene.hit(x,y);cv.classList.toggle('grab',!!h)}},{passive:true});
  cv.addEventListener('pointerdown',e=>{const [x,y]=nd(e),h=scene.hit(x,y);if(h==='flyer'&&e.pointerType==='mouse'){grab();addEventListener('pointerup',()=>{if(holding){holding=false;release()}},{once:true})}});
  cv.addEventListener('click',e=>{const [x,y]=nd(e),h=scene.hit(x,y);if(h==='clown')nose();else if(h==='juggler')more();else if(h==='walker'){scene.wk.jolt=1;snd.boing()}});
  $('#pole').addEventListener('input',e=>{snd.ok();scene.lean(e.target.value/100)});
  setInterval(()=>{const p=$('#pole');if(document.activeElement===p||p.matches(':active')){if(+p.value)scene.lean(p.value/100)}},400);
}
const more=()=>{if(!scene||scene.J.st!=='go')return;snd.ok();const n=scene.jug(scene.J.n+1);$('#jugline').textContent=JL[n]};
const nose=()=>{if(!scene||scene.clown.st==='down')return;scene.press();const n=scene.clown.n;$('#noseline').textContent=NL[scene.clown.st==='down'?8:n]};
$('#more').addEventListener('click',more);$('#nose').addEventListener('click',nose);
$('#snd').addEventListener('click',e=>{snd.set(!snd.on);e.currentTarget.setAttribute('aria-pressed',snd.on);snd.on&&snd.ok()&&snd.tick(4)});

let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(scene&&(innerWidth!==wide||land())){scene.layout()}wide=innerWidth;measure()},80)});
if('ResizeObserver'in window)new ResizeObserver(measure).observe($('main'));
try{history.scrollRestoration='manual'}catch(e){}
sync();measure();wide=innerWidth;B.classList.add('at-top');requestAnimationFrame(loop);
if(__DEV__)window.__sl=scene;
