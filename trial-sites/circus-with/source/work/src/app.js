const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia("(prefers-reduced-motion: reduce)");
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const NAMES={kid:"Kids",adult:"Grown-ups"};

/* one clock for everything that moves */
const live=new Set(); let last=0, raf=0;
const tick=t=>{ const dt=Math.min(.032,(t-last)/1000||.016); last=t; for(const f of live) if(f(dt)===false) live.delete(f); raf=live.size?requestAnimationFrame(tick):0; };
const run=f=>{ live.add(f); if(!raf){ last=performance.now(); raf=requestAnimationFrame(tick); } };

/* a picture you turn: weight, a little swing past the end, and loose parts that arrive later */
class Turn{
  constructor(act,onSide){ this.act=act; this.stage=$(".stage",act); this.pic=$(".pic",act); this.a=0; this.t=0; this.v=0; this.w=0; this.wv=0; this.side=0; this.onSide=onSide; this.step=this.step.bind(this); this.hold=null;
    this.lags=$$(".lag",this.pic).map(e=>[e,parseFloat(e.style.getPropertyValue("--l"))*(e.closest('[style*="--m"]')?-1:1)]); this.offs=$$(".off",this.pic); this.ups=$$(".upright",this.pic); this.sweep=act.querySelector(".sweep"); this.sky=act.querySelector(".horizon"); this.bind(); this.draw(); }
  draw(){ const c=(1-Math.cos(this.a*Math.PI/180))/2, p=clamp((c-.34)/.32,0,1), s=this.act.style, x=((this.a%360)+360)%360, k=clamp(((x>180?360-x:x)-4)/163,0,1); this.p=p*p*(3-2*p);
    this.pic.style.transform=`rotate(${this.a.toFixed(2)}deg)`; const P=this.p.toFixed(3), K=k.toFixed(4), w=this.w.toFixed(2);
    if(P!==this.P){ this.P=P; s.setProperty("--p",P); }
    if(K!==this.K){ this.K=K; this.sweep?.style.setProperty("--k",K); for(const e of this.offs) { e.style.transform=`translate(0,${(k*k*560).toFixed(1)}px)`; e.style.visibility=k===1?"hidden":""; } }
    this.sky?.style.setProperty("--rot",this.a.toFixed(2));
    if(w!==this.W){ this.W=w; for(const [e,l] of this.lags) e.style.transform=`rotate(${(w*l).toFixed(2)}deg)`; }
    for(const e of this.ups) e.style.transform=`rotate(${(-this.a).toFixed(1)}deg)`; }
  step(dt){
    const held=this.hold&&this.hold.moved;
    if(!held){ this.v+=(27*(this.t-this.a)-7.1*this.v)*dt; this.a+=this.v*dt; }
    this.wv+=((this.v/6-this.w)*190-10*this.wv)*dt; this.w+=this.wv*dt;
    if(!held&&Math.abs(this.t-this.a)<.05&&Math.abs(this.v)<.5&&Math.abs(this.w)<.05&&Math.abs(this.wv)<.5){ this.a=this.t; this.v=this.w=this.wv=0; this.draw(); return false; }
    this.draw();
  }
  to(side,quiet){ const now=((Math.round(this.t/180)%2)+2)%2; if(now!==side){ this.t+=side?180:-180; if(!calm.matches) this.v+=side?-70:70; }
    if(calm.matches){ this.a=this.t; this.v=this.w=0; this.draw(); } else run(this.step);
    if(side!==this.side){ this.side=side; if(!quiet) this.onSide?.(side); } }
  flip(){ this.to(this.side?0:1); }
  kick(v){ if(calm.matches||this.hold) return; this.v+=v; run(this.step); }
  bind(){
    const st=this.stage, centre=()=>{ const r=st.getBoundingClientRect(), cs=getComputedStyle(this.pic); return [r.left+r.width/2, r.top+parseFloat(cs.top)]; };
    const ang=e=>{ const [x,y]=centre(); return Math.atan2(e.clientY-y,e.clientX-x)*180/Math.PI; };
    st.addEventListener("pointerdown",e=>{ if(e.button) return; this.hold={id:e.pointerId,x:e.clientX,y:e.clientY,g:ang(e),moved:false,tm:performance.now()}; });
    addEventListener("pointermove",e=>{ const h=this.hold; if(!h||h.id!==e.pointerId) return;
      const g=ang(e); let d=g-h.g; d-=Math.round(d/360)*360; 
      if(!h.moved){ if(Math.hypot(e.clientX-h.x,e.clientY-h.y)<8) return; h.moved=true; h.g=g; st.classList.add("held"); this.v=0; run(this.step); return; }
      const now=performance.now(), dt=Math.max(8,now-h.tm)/1000; h.tm=now; h.g=g; this.a+=d; this.v=this.v*.6+(d/dt)*.4; this.v=clamp(this.v,-1100,1100); });
    const up=e=>{ const h=this.hold; if(!h||h.id!==e.pointerId) return; this.hold=null; st.classList.remove("held"); if(!h.moved) return;
      h.moved=false; this.skip=performance.now(); if(performance.now()-h.tm>90) this.v=0;
      const T=Math.round((this.a+this.v*.16)/180)*180; this.t=T; const side=((T/180)%2+2)%2; if(calm.matches){ this.a=T; this.v=0; this.draw(); } else run(this.step); if(side!==this.side){ this.side=side; this.onSide?.(side); } };
    addEventListener("pointerup",up); addEventListener("pointercancel",up);
    st.addEventListener("click",e=>{ if(performance.now()-(this.skip||-1e4)<120) return; this.flip(); });
    st.addEventListener("keydown",e=>{ if(e.key==="ArrowRight"||e.key==="ArrowLeft"){ e.preventDefault(); this.flip(); } });
  }
}

/* what is chosen, everywhere at once */
const picked={ juggling:"adult", tightrope:"adult", trapeze:"adult", clowning:"adult" };
const turns={};
function choose(cls,who,from){ picked[cls]=who; $$(`.who[data-class=${cls}] button`).forEach(b=>b.setAttribute("aria-pressed",b.dataset.who===who));
  const c=CLASSES[cls][who]; $$(`[data-try=${cls}]`).forEach(b=>b.textContent=`Try ${DAYS[c.day]} ${cls}, $${PRICE.trial}`);
  if(from!=="turn"&&turns[cls]) turns[cls].to(who==="kid"?1:0,true); }
$$(".who").forEach(w=>w.addEventListener("click",e=>{ const b=e.target.closest("button"); if(b) choose(w.dataset.class,b.dataset.who); }));

const hero=$("#top"), sayA=$(".say .no",hero), sayB=$(".say .on",hero), turnBtn=$("#turn"), noseBtn=$(".nosebtn");
const heroTurn=new Turn(hero,side=>{ sayA.hidden=!!side; sayB.hidden=!side; turnBtn.textContent=side?"Turn him back":"Turn him over"; noseBtn.setAttribute("aria-label",side?"Press the nose: back to Monday":"Press the nose: turn him upside down"); });
turnBtn.addEventListener("click",()=>heroTurn.flip());
noseBtn.addEventListener("click",()=>{ honk(); const n=$(".nose",hero); n.classList.add("squash"); setTimeout(()=>n.classList.remove("squash"),110); });
turns.juggling=new Turn($("#juggling"),s=>choose("juggling",s?"kid":"adult","turn"));
turns.tightrope=new Turn($("#tightrope"),s=>choose("tightrope",s?"kid":"adult","turn"));

/* the nose has a voice */
let sound=true, ac;
function honk(f=1){ if(!sound) return; try{ ac??=new (window.AudioContext||window.webkitAudioContext)(); ac.resume(); const t=ac.currentTime, g=ac.createGain(), bp=ac.createBiquadFilter(); bp.type="bandpass"; bp.frequency.value=950*f; bp.Q.value=1.6; bp.connect(g).connect(ac.destination);
  [[0,.13,1],[.17,.24,.82]].forEach(([s,d,k])=>{ [1,1.012].forEach(q=>{ const o=ac.createOscillator(); o.type="sawtooth"; o.frequency.setValueAtTime(310*k*f*q,t+s); o.frequency.exponentialRampToValueAtTime(262*k*f*q,t+s+d); o.connect(bp); o.start(t+s); o.stop(t+s+d); }); g.gain.setValueAtTime(.0001,t+s); g.gain.linearRampToValueAtTime(.16,t+s+.02); g.gain.setValueAtTime(.16,t+s+d-.05); g.gain.linearRampToValueAtTime(.0001,t+s+d); }); }catch{} }
$("#sound").addEventListener("click",e=>{ sound=!sound; e.currentTarget.textContent=sound?"Turn the honk off":"Turn the honk on"; if(sound) honk(); });

/* eyes follow, and now and then they shut */
const faces=[[hero,heroTurn,17],[$("#juggling"),turns.juggling,13]];
addEventListener("pointermove",e=>{ for(const [act,t,r] of faces){ if(!act.classList.contains("on")) continue; const b=t.stage.getBoundingClientRect(); const x=e.clientX-b.left-b.width/2, y=e.clientY-b.top-b.height/2, d=Math.hypot(x,y)||1, k=Math.min(1,d/260)*r, A=-t.a*Math.PI/180; const ex=((x*Math.cos(A)-y*Math.sin(A))/d*k).toFixed(1), ey=((x*Math.sin(A)+y*Math.cos(A))/d*k).toFixed(1); t.eyes??=$$(".pupil",act); for(const q of t.eyes){ q.style.setProperty("--ex",ex); q.style.setProperty("--ey",ey); } } },{passive:true});
function blink(){ if(!calm.matches&&!document.hidden) for(const [act,t] of faces) if(act.classList.contains("on")&&!t.hold){ $$(".lid",act).forEach(l=>{ l.style.transition="transform .07s"; l.style.setProperty("--shut",1); setTimeout(()=>{ l.style.setProperty("--shut",0); setTimeout(()=>l.style.transition="",90); },110); }); } setTimeout(blink,3800+Math.random()*3200); }
setTimeout(blink,3000);

/* the pearls, once they are balls, are really juggled */
const jug=$("#juggling"), balls=$$(".ball",jug); let phase=0;
const juggle=dt=>{ if(!jug.classList.contains("on")||turns.juggling.p<.5||calm.matches) return false; phase=(phase+dt/2.9)%1;
  balls.forEach((b,i)=>{ const u=((i+.5)/9+phase)%1; b.style.setProperty("--x1",(u*600-300).toFixed(1)); b.style.setProperty("--y1",(-150+2360*u*(1-u)).toFixed(1)); }); };
const oldSide=turns.juggling.draw.bind(turns.juggling); turns.juggling.draw=()=>{ oldSide(); if(turns.juggling.p>=.5&&!live.has(juggle)) run(juggle); };

/* only what is on screen moves */
const seen=new IntersectionObserver(es=>es.forEach(e=>{ e.target.classList.toggle("on",e.isIntersecting); if(e.isIntersecting&&e.target===jug&&turns.juggling.p>=.5) run(juggle); if(e.isIntersecting&&e.intersectionRatio>.55&&!e.target.dataset.hi){ const t=e.target===hero?heroTurn:turns[e.target.id]; if(t){ e.target.dataset.hi=1; setTimeout(()=>{ if(!t.side&&t.t===0) t.kick(e.target===hero?190:150); },e.target===hero?900:350); } } }),{threshold:[0,.6]});
$$(".act").forEach(a=>seen.observe(a));
let H=null;
const links=$$(".links a"), spy=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting&&!H) links.forEach(l=>l.getAttribute("href")==="#"+e.target.id?l.setAttribute("aria-current","true"):l.removeAttribute("aria-current")); }),{rootMargin:"-45% 0px -50% 0px"});
$$("main>section").forEach(s=>spy.observe(s));
new IntersectionObserver(es=>es.forEach(e=>$("header").classList.toggle("ink",e.isIntersecting)),{rootMargin:"-3% 0px -94% 0px"}).observe($(".wk"));

/* the bar steps aside while you go down and is back as soon as you go up */
let lastY=scrollY; addEventListener("scroll",()=>{ if(H) return; const y=scrollY, d=y-lastY; if(Math.abs(d)<6) return; lastY=y; $("header").classList.toggle("away",d>0&&y>innerHeight*.35&&!document.body.classList.contains("menuopen")); },{passive:true});
$("header").addEventListener("focusin",()=>$("header").classList.remove("away"));

/* menu on a phone */
const menu=$(".menu"), root=document.documentElement;
const setMenu=o=>{ root.classList.toggle("menuopen",o); document.body.classList.toggle("menuopen",o); menu.setAttribute("aria-expanded",o); menu.textContent=o?"Close":"Menu"; if(o) $(".links a").focus({preventScroll:true}); };
menu.addEventListener("click",()=>setMenu(!document.body.classList.contains("menuopen")));
$(".links").addEventListener("click",()=>setMenu(false));
addEventListener("pointerdown",e=>{ if(document.body.classList.contains("menuopen")&&!e.target.closest("nav")) setMenu(false); });
addEventListener("keydown",e=>{ if(e.key==="Escape"&&document.body.classList.contains("menuopen")){ setMenu(false); menu.focus(); } });
$(".logo").addEventListener("click",e=>{ const l=e.currentTarget; l.classList.remove("roll"); void l.offsetWidth; l.classList.add("roll"); });
const oho=$(".oho"); const roll=()=>{ oho.classList.remove("roll"); void oho.offsetWidth; oho.classList.add("roll"); }; oho.addEventListener("click",roll);
new IntersectionObserver((es,o)=>es.forEach(e=>{ if(e.isIntersecting){ roll(); o.disconnect(); } }),{threshold:.7}).observe(oho);

/* by the knees: the whole page goes over */
const page=$("#page"), head=$("header"), hangBtn=$("#hang");
const hangDraw=()=>{ page.style.transform=`rotate(${H.a.toFixed(2)}deg)`; head.style.transform=`rotate(${H.a.toFixed(2)}deg)`; };
const hangStep=dt=>{ if(!H) return false; H.v+=(H.t?34*(H.t-H.a)-8.4*H.v:46*(H.t-H.a)-12*H.v)*dt; H.a+=H.v*dt; if(Math.abs(H.t-H.a)<.1&&Math.abs(H.v)<1){ H.a=H.t; if(H.t===0){ letDown(); return false; } hangDraw(); return false; } hangDraw(); };
const stop=e=>{ e.preventDefault(); if(H&&performance.now()-H.at>900) down(); };
const anyDown=e=>{ if(performance.now()-H?.at>300&&!e.target.closest?.("#hang")){ e.preventDefault(); e.stopPropagation(); down(); } };
const hangKey=e=>{ if(["Escape","ArrowDown","ArrowUp","PageDown","PageUp","Home","End","Tab"].includes(e.key)){ e.preventDefault(); down(); } };
function letDown(){ page.style.transform=head.style.transform=page.style.transformOrigin=""; root.classList.remove("hanging"); removeEventListener("wheel",stop,{passive:false}); removeEventListener("touchmove",stop,{passive:false}); removeEventListener("click",anyDown,true); removeEventListener("keydown",hangKey,true); H=null; }
function up(){ const top=scrollY, act=$("#trapeze").offsetTop; 
  const go=()=>{ head.classList.remove("away"); page.style.transformOrigin=`50% ${scrollY+innerHeight/2}px`; H={a:0,v:calm.matches?0:-60,t:180,at:performance.now()}; root.classList.add("hanging","hung"); hangBtn.textContent="Come down";
    addEventListener("wheel",stop,{passive:false}); addEventListener("touchmove",stop,{passive:false}); addEventListener("click",anyDown,true); addEventListener("keydown",hangKey,true);
    if(calm.matches){ H.a=180; hangDraw(); } else run(hangStep); };
  if(Math.abs(top-act)>4){ scrollTo({top:act,behavior:"instant"}); requestAnimationFrame(go); } else go(); }
function down(){ if(!H||H.t===0) return; H.t=0; H.at=performance.now(); root.classList.remove("hung"); hangBtn.textContent="Hang by your knees"; if(calm.matches) letDown(); else { H.v+=60; run(hangStep); } }
hangBtn.addEventListener("click",()=>{ if(!H) up(); else if(H.t===180) down(); else { H.t=180; H.at=performance.now(); root.classList.add("hung"); hangBtn.textContent="Come down"; run(hangStep); } });
$(".floor").addEventListener("click",down);
addEventListener("resize",()=>{ if(H) { H.t=0; root.classList.remove("hung"); hangBtn.textContent="Hang by your knees"; letDown(); } });

/* noses */
const things=$$(".thing"), noseSay=$("#nosesay");
things.forEach((b,i)=>b.addEventListener("click",()=>{ const o=b.getAttribute("aria-pressed")!=="true"; b.setAttribute("aria-pressed",o); $("span",b).textContent=o?b.dataset.after:b.dataset.before; if(o) honk(.8+i*.13); const n=things.filter(x=>x.getAttribute("aria-pressed")==="true").length;
  noseSay.textContent=n===5?"Five clowns. That is a full Tuesday class.":n?`${5-n} still serious.`:"Put a nose on something."; }));

/* the week */
$$(".slot").forEach(b=>b.addEventListener("click",()=>{ choose(b.dataset.class,b.dataset.who); setForm(b.dataset.class,b.dataset.who); goTrial(); }));
$$(".day").forEach(d=>{ if(+d.dataset.day===new Date().getDay()){ d.classList.add("today"); $("b",d).insertAdjacentHTML("beforeend",'<span class="vh"> (today)</span>'); } });

/* the trial */
const BRING={ juggling:"Shoes you can run in. The balls go everywhere.", tightrope:"Thin socks. You want to feel the wire with your feet.", trapeze:"Leggings that cover the backs of your knees. The bar pinches.", clowning:"Clothes that are too big or too small. We have the noses." };
const fit=()=>{ const t=$("#body"); t.style.height="auto"; t.style.height=t.scrollHeight+6+"px"; };
const form=$("#form"), f=form.elements, send=$("#send"), front=$(".front"), back=$(".back"), card=$(".card");
$$("[data-mini]").forEach(m=>{ const src=$(m.dataset.mini+" .pic").cloneNode(true); src.removeAttribute("class"); src.removeAttribute("style"); $$("[id]",src).forEach(n=>{ const o=n.id, k="m"+o; $$(`[clip-path="url(#${o})"]`,src).forEach(u=>u.setAttribute("clip-path",`url(#${k})`)); n.id=k; }); $$(".rain,.nose .upright",src).forEach(n=>n.classList.contains("rain")&&n.remove()); $$(".lag,.off,.upright",src).forEach(n=>{ n.style.transform=""; n.style.visibility=""; }); src.setAttribute("aria-hidden","true"); m.append(src); });
const goTrial=()=>{ if(!back.hidden) turnCard(false,true); $("#trial").scrollIntoView(); };
$$("[data-try]").forEach(b=>b.addEventListener("click",()=>{ setForm(b.dataset.try,picked[b.dataset.try]); if(!back.hidden) turnCard(false,true); }));
function setForm(cls,who){ f.cls.value=cls; f.who.value=who; sync(true); }
const fmt=(d,o)=>d.toLocaleDateString("en-US",o);
function dates(c){ const out=[], d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+1); while(d.getDay()!==c.day) d.setDate(d.getDate()+1); while(out.length<3){ const md=(d.getMonth()+1)+"/"+d.getDate(); if(!["1/1","7/4","12/24","12/25","12/31"].includes(md)) out.push(new Date(d)); d.setDate(d.getDate()+7); } return out; }
let list=[];
function sync(fresh){ const who=f.who.value, cls=f.cls.value, c=CLASSES[cls][who], kid=who==="kid";
  $$(".mini",form).forEach(m=>{ m.style.setProperty("--p",kid?1:0); m.style.setProperty("--rot",kid?180:0); $("svg",m).style.transform=`rotate(${kid?180:0}deg)`; });
  Object.keys(CLASSES).forEach(k=>{ const q=CLASSES[k][who]; $(`#o-${k}`).textContent=`${DAYS[q.day].slice(0,3)} ${q.h}, ages ${q.age}`; });
  if(fresh){ const keep=+(f.day?.value??0); list=dates(c); $("#days").innerHTML=list.map((d,i)=>`<label class="opt"><input type="radio" name="day" value="${i}" ${i===(keep<3?keep:0)?"checked":""}><span>${fmt(d,{month:"short",day:"numeric"})}<small>${i?fmt(d,{weekday:"long"}):"Next one"}</small></span></label>`).join(""); $("#dayhead").textContent=`Which ${DAYS[c.day]}, ${c.h}?`; }
  $("#bring").textContent=BRING[cls]; $(".kidonly").hidden=!kid; $("label[for=name]").textContent=kid?"Your name (the grown-up)":"Your name";
  send.textContent=`Write the letter: ${cls}, ${fmt(list[+f.day.value],{weekday:"short",month:"short",day:"numeric"})}`; }
form.addEventListener("change",e=>{ if(["who","cls"].includes(e.target.name)) sync(true); else if(e.target.name==="day") sync(); });
const tidy=s=>s.trim().replace(/\s+/g," ");
const rules={ name:v=>v?"":"Write your name so we know who is coming.", kid:v=>v?"":"Write the kid's name.", age:v=>{ const [lo,hi]=CLASSES[f.cls.value].kid.age.split(" to ").map(Number), n=parseInt(v,10); return !v||isNaN(n)?`Write an age from ${lo} to ${hi}.`:n<lo?`Kids start ${f.cls.value} at ${lo}. ${lo>6?"Juggling and clowning start at 6.":"Come back in a year or two."}`:n>hi?"From 14 it is the grown-up class. Change it at the top of this card.":""; } };
function check(n){ const el=f[n], b=el.closest(".field"); if(n==="age") el.value=el.value.replace(/[^\d]/g,"").slice(0,2); else el.value=tidy(el.value); const m=rules[n](el.value); b.classList.toggle("bad",!!m); b.classList.toggle("good",!m); el.setAttribute("aria-invalid",!!m); $(".err",b).textContent=m; return !m; }
["name","kid","age"].forEach(n=>{ f[n].addEventListener("blur",()=>{ if(f[n].value||f[n].closest(".bad")) check(n); }); f[n].addEventListener("input",()=>{ if(f[n].closest(".bad")) { const v=f[n].selectionStart; if(!rules[n](tidy(f[n].value))) { const b=f[n].closest(".field"); b.classList.remove("bad"); b.classList.add("good"); $(".err",b).textContent=""; f[n].removeAttribute("aria-invalid"); } } }); });
form.addEventListener("submit",e=>{ e.preventDefault(); const kid=f.who.value==="kid"; const bad=(kid?["kid","age","name"]:["name"]).filter(n=>!check(n)); if(bad.length){ f[bad[0]].focus(); card.animate?.([{transform:"none"},{transform:"rotate(-1.4deg)"},{transform:"rotate(1deg)"},{transform:"none"}],{duration:calm.matches?0:320}); return; }
  const cls=f.cls.value, c=CLASSES[cls][f.who.value], d=list[+f.day.value], note=f.note.value.trim(), who=kid?`${f.kid.value}, ${f.age.value} years old`:f.name.value;
  const subject=`Trial class: ${cls}, ${fmt(d,{weekday:"short",month:"short",day:"numeric"})}, ${c.h}`;
  const body=`Hello OHO,\n\n${kid?`${f.kid.value} would`:"I would"} like to come for a trial class.\n\nClass: ${cls}, ${kid?"kids":"grown-ups"} (${c.age})\nDay: ${fmt(d,{weekday:"long",month:"long",day:"numeric",year:"numeric"})}, ${c.h}\nWho: ${who}\nPrice: $${PRICE.trial}, paid at the door\n${note?`\nGood to know: ${note}\n`:""}\nIs there a place? Please write back.\n\nThank you,\n${f.name.value}`;
  $("#subj").textContent=subject; $("#body").value=body; mail(); turnCard(true); });
const mail=()=>{ $("#mail").href=`mailto:${MAIL}?subject=${encodeURIComponent($("#subj").textContent)}&body=${encodeURIComponent($("#body").value.replace(/\n/g,"\r\n"))}`; };
$("#body").addEventListener("input",()=>{ mail(); fit(); });
let turning=false;
function turnCard(toBack,quick){ if(turning) return; const swap=()=>{ front.hidden=toBack; back.hidden=!toBack; if(toBack) fit(); $("#note").textContent="Nothing has been sent. You send it from your own email."; };
  const land=()=>{ if(!quick){ const y=card.getBoundingClientRect().top; if(y<70||y>innerHeight*.4) scrollTo({top:scrollY+y-90,behavior:"instant"}); (toBack?$("#backhead"):send).focus({preventScroll:toBack}); } };
  if(quick||calm.matches||!card.animate){ swap(); land(); return; }
  turning=true; card.animate([{transform:"none"},{transform:"rotate(-5deg)",offset:.22,easing:"cubic-bezier(.6,0,1,.6)"},{transform:"rotate(90deg) scale(.7)"}],{duration:430,easing:"ease-out",fill:"forwards"}).finished.then(a=>{ swap(); land(); a.cancel(); return card.animate([{transform:"rotate(-90deg) scale(.7)"},{transform:"rotate(5deg)",offset:.62,easing:"ease-in-out"},{transform:"none"}],{duration:620,easing:"cubic-bezier(0,.5,.3,1)"}).finished; }).then(()=>turning=false); }
$("#change").addEventListener("click",()=>turnCard(false));

/* copying works in a frame too */
async function copy(text){ const had=document.activeElement, t=document.createElement("textarea"); t.value=text; t.style.cssText="position:fixed;top:0;left:0;opacity:0"; document.body.append(t); t.focus({preventScroll:true}); t.select(); let ok=false; try{ ok=document.execCommand("copy"); }catch{} t.remove(); had?.focus?.({preventScroll:true}); if(ok) return true; try{ await navigator.clipboard.writeText(text); return true; }catch{ return false; } }
$("#copy").addEventListener("click",async e=>{ const b=e.currentTarget, ok=await copy(`To: ${MAIL}\nSubject: ${$("#subj").textContent}\n\n${$("#body").value}`); b.textContent=ok?"Copied":"Select it and copy"; if(!ok){ $("#body").focus(); $("#body").select(); } $("#note").textContent=ok?`Copied. Paste it into an email to ${MAIL} and press send there.`:"This browser will not copy for us. The letter is selected: copy it with your keyboard."; setTimeout(()=>b.textContent="Copy the letter",2400); });
$("#mail").addEventListener("click",()=>{ $("#note").textContent=`Your email program should open with the letter in it. If nothing happens, copy the letter and send it to ${MAIL}.`; });
$$(".copy").forEach(b=>b.addEventListener("click",async()=>{ if(String(getSelection())) return; const ok=await copy(MAIL); $("#copied").textContent=ok?"Copied.":"Select it and copy."; setTimeout(()=>$("#copied").textContent="Press to copy.",2400); }));

Object.keys(picked).forEach(c=>choose(c,"adult","turn")); f.who.value="adult"; f.cls.value="juggling"; sync(true);
