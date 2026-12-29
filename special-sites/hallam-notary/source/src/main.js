import {Tape} from './tape.js';import {DOCS,EXTRAS} from './data.js';
const IMG=__IMG__;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const el=(t,a={},h='')=>{const e=document.createElement(t);for(const k in a)e.setAttribute(k,a[k]);e.innerHTML=h;return e};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const st={doc:'house',extras:new Set(),day:null,time:null,packed:{}};
const GROUND={house:'#69bdf2',bouquet:'#f99fbf',suitcase:'#fcc325',books:'#c1a6f5',register:'#fd9b50',cake:'#72cd93'};
const lerp=(a,b,t)=>a+(b-a)*t;

/* the bow that pulls out into a tick */
const BOW=[8,33,12,28,18,22,25,15, 6,-6,-8,20,25,15, 58,20,44,-6,25,15, 32,22,38,28,42,33];
const TICK=[6,16,9,19,12,23,17,29, 20,25,23,21,26,18, 30,14,33,10,36,7, 39,4,42,1,46,-3];
const pathOf=a=>`M${a[0]} ${a[1]}`+[0,1,2,3].map(i=>'C'+a.slice(2+i*6,8+i*6).map(n=>n.toFixed(1)).join(' ')).join('');
const bow=on=>`<svg class="bow" viewBox="0 0 50 34" aria-hidden="true"><path d="${pathOf(on?TICK:BOW)}"/></svg>`;
function morph(svg,on){const p=$('path',svg),a=on?BOW:TICK,b=on?TICK:BOW;if(calm){p.setAttribute('d',pathOf(b));return}const t0=performance.now();const id=svg._id=(svg._id||0)+1;
  (function f(n){if(svg._id!==id)return;const t=Math.min(1,(n-t0)/380),e=1-(1-t)**3;const o=on?1+Math.sin(t*Math.PI)*.12:1+Math.sin(t*Math.PI)*.08;p.setAttribute('d',pathOf(a.map((v,i)=>lerp(v,b[i],e*o))));if(t<1)requestAnimationFrame(f)})(t0)}

/* ---------- first screen ---------- */
const hero=$('.hero'),box=$('.box'),stage=$('.stage'),grab=$('.hero .grab');
const wide=()=>innerWidth>860;
let rig=null;
try{rig=new Tape($('.rig'))}catch(e){grab.classList.add('off');$('.or').hidden=true}
function layout(){
  const h=hero.getBoundingClientRect(),s=stage.getBoundingClientRect();
  const S=wide()?Math.min(s.height*1.0,s.width*1.06):Math.min(s.width*1.02,s.height*1.12);
  const x=(s.width-S)/2-(wide()?s.width*.02:0),y=wide()?(s.height-S)*.62+10:(s.height-S)/2;
  box.style.setProperty('--S',S+'px');box.style.setProperty('--x',x+'px');box.style.setProperty('--y',y+'px');
  if(rig){rig.size(h.width,h.height,S,s.left-h.left+x+S/2,s.top-h.top+y+S/2)}
}
function anim(o,key,to,ms,ease,done){const from=o[key],t0=performance.now();const id=o._a=(o._a||0)+1;if(calm){o[key]=to;done&&done();return}
  (function f(n){if(o._a!==id)return;const t=Math.min(1,Math.max(0,(n-t0)/ms));o[key]=lerp(from,to,ease(t));if(t<1)requestAnimationFrame(f);else done&&done()})(t0)}
const inOut=t=>t<.5?2*t*t:1-(2-2*t)**2/2,out=t=>1-(1-t)**2.4;
function setState(s){hero.dataset.state=s;$('.q',hero).toggleAttribute('aria-hidden',s!=='tied');$('.a',hero).toggleAttribute('aria-hidden',s==='tied');if(s==='tied')$('.a').setAttribute('aria-hidden','true');else $('.q').setAttribute('aria-hidden','true');grab.classList.toggle('off',s!=='tied'||!rig)}
function undo(focus){
  if(hero.dataset.state!=='tied')return;setState('undone');if(focus)$('.pick').focus({preventScroll:true});
  if(!rig)return;const t=rig.T;const go=()=>anim(rig,'T',2,950,x=>x);
  if(t<1)anim(rig,'T',1,520*(1-t)+60,inOut,go);else go();
}
function tie(){setState('tied');if(!rig)return;rig.E=null;rig.dir.set(.82,-.57,0).normalize();if(rig.T<.02&&!calm)rig.T=2;grab.classList.add('off');anim(rig,'T',1,780,out,()=>anim(rig,'T',0,560,inOut,()=>grab.classList.toggle('off',hero.dataset.state!=='tied')))}
function dragOn(btn,R,onDone,cancel){
  let held=null;const root=()=>R().canvas.getBoundingClientRect();
  btn.addEventListener('pointerdown',e=>{const r=R();if(!r||r.T>.05)return;e.preventDefault();btn.setPointerCapture(e.pointerId);held=e.pointerId;btn.classList.add('held');r._a=(r._a||0)+1;move(e)});
  const move=e=>{const r=R(),b=root();const E=r.fromPx(e.clientX-b.left,e.clientY-b.top);r.E=E;const p=r.pullOf(E);if(p>=1){r.dir.copy(E).sub(r.k).normalize();r.T=1;r.E=null;held=null;btn.classList.remove('held');onDone()}};
  btn.addEventListener('pointermove',e=>{if(held===e.pointerId)move(e)});
  const up=e=>{if(held!==e.pointerId)return;held=null;btn.classList.remove('held');const r=R(),E=r.E;const p=r.pullOf(E);
    if(p>.42){r.dir.copy(E).sub(r.k).normalize();r.T=1-(1-p)**(1/1.6);r.E=null;onDone()}
    else{const from=E.clone(),o={t:0};const t0=performance.now();btn._moved=p>.03||from.distanceTo(r.rest)>.03;(function f(n){const t=Math.min(1,(n-t0)/420);if(held!==null)return;r.E=from.clone().lerp(r.rest,1-Math.cos(t*9)*Math.exp(-t*5)*(1-t));if(t<1)requestAnimationFrame(f);else r.E=null})(t0)}};
  btn.addEventListener('pointerup',up);btn.addEventListener('pointercancel',up);
  btn.addEventListener('click',()=>{if(btn._moved){btn._moved=false;return}const r=R();if(r.T<1)setTimeout(()=>onDone(true),60)});
}
dragOn(grab,()=>rig,k=>undo(k===true));
$('.undo').addEventListener('click',()=>undo(true));$('.retie').addEventListener('click',()=>{tie();$('.undo').focus({preventScroll:true})});

function choose(id,quiet){
  const d=DOCS[id];const first=st.doc!==id||quiet;st.doc=id;const g=GROUND[id];document.documentElement.style.setProperty('--g',g);$('meta[name=theme-color]').content=g;
  $('.box .ground').src=IMG['g_'+id];const im=$('.thing');im.src=IMG[id];im.alt=d.alt;
  $('.answer .sit').textContent=d.sit;$('.answer .doc').textContent=d.doc;$('.answer .fee b').textContent='£'+d.fee;$('.answer .fee span').textContent='about '+d.min+' minutes';$('.answer .what').textContent=d.what;
  $('.typed').textContent=d.line;$('.stamp b').style.backgroundImage=`url(${IMG['t_'+id]})`;
  $$('.tile').forEach(t=>{const on=t.dataset.id===id;t.setAttribute('aria-pressed',on);if(on&&!quiet&&!wide())t.parentNode.scrollTo({left:t.offsetLeft-innerWidth/2+t.offsetWidth/2,behavior:calm?'auto':'smooth'})});
  $$('.row').forEach(t=>{const on=t.dataset.id===id;const was=t.getAttribute('aria-checked')==='true';t.setAttribute('aria-checked',on);if(on!==was)morph($('.bow',t),on);t.tabIndex=on?0:-1});
  if(rig&&first)rig.spec(d.spec);
  $('.for').textContent=`For a ${d.doc.toLowerCase()}:`.replace('For a certified copies','For certified copies').replace('For a company papers','For company papers');
  const ul=$('.checks');ul.innerHTML='';d.bring.forEach((b,i)=>{const key=id+i,on=!!st.packed[key];const li=el('li');const c=el('button',{type:'button',class:'check',role:'checkbox','aria-checked':on},bow(on)+`<span>${b}</span>`);
    c.onclick=()=>{const v=st.packed[key]=!st.packed[key];c.setAttribute('aria-checked',v);morph($('.bow',c),v)};li.append(c);ul.append(li)});
  $('select[name=doc]').value=id;times();sum();
}
for(const [id,d] of Object.entries(DOCS)){
  const t=el('button',{class:'tile',type:'button','data-id':id,style:`--c:${GROUND[id]}`},`<span>${d.tile}</span><img src="${IMG['t_'+id]}" alt="">`);
  t.onclick=()=>{const same=st.doc===id;choose(id);if(!same||hero.dataset.state==='undone')tie();};$('.tiles').append(t);
  const r=el('button',{class:'row',type:'button',role:'radio','data-id':id},`<i style="background-image:url(${IMG['t_'+id]})"></i><span>${bow(false)}<b>${d.doc}</b><small>${d.sit}, about ${d.min} minutes</small></span><b>£${d.fee}</b>`);
  r.onclick=()=>{choose(id);if(rig){rig.T=0;rig.E=null;setState('tied')}};
  r.onkeydown=e=>{const k={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!k)return;e.preventDefault();const a=$$('.row'),n=a[(a.indexOf(r)+k+a.length)%a.length];n.click();n.focus()};
  $('.list').append(r);
  $('select[name=doc]').append(new Option(`${d.doc}: ${d.sit.toLowerCase()}, £${d.fee}`,id));
}
$('select[name=doc]').onchange=e=>{choose(e.target.value);if(rig){rig.T=0;setState('tied')}};
/* extras and the sum */
const total=()=>DOCS[st.doc].fee+EXTRAS.reduce((a,x)=>a+(st.extras.has(x.id)?x.fee:0),0);
let shown=0;
function sum(){const b=$('.sum b'),to=total();const o={v:shown||to};shown=to;if(o.v===to||calm){b.textContent='£'+to;return}b._o&&(b._o._a=-1);b._o=o;anim(o,'v',to,350,out);(function f(){b.textContent='£'+Math.round(o.v);if(Math.round(o.v)!==to&&b._o===o)requestAnimationFrame(f)})()}
for(const x of EXTRAS){const c=el('button',{type:'button',class:'check',role:'checkbox','aria-checked':'false'},`${bow(false)}<span><b>${x.name}</b><i>${x.note}</i></span><b>£${x.fee}</b>`);
  c.onclick=()=>{const on=!st.extras.has(x.id);on?st.extras.add(x.id):st.extras.delete(x.id);c.setAttribute('aria-checked',on);morph($('.bow',c),on);sum();draft()};$('.extras').append(c)}

/* ---------- the line you shouldn't sign ---------- */
{const c=$('.sign'),g=c.getContext('2d');let strokes=[],cur=null,wait,un;const said=['Not yet.\nI have to watch.','Still no.\nBring it empty.','You’d be surprised how many do that.'];let n=0;
 const size=()=>{const b=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);c.width=c.offsetWidth*d;c.height=c.offsetHeight*d;g.setTransform(d,0,0,d,0,0);paint()};
 const paint=()=>{g.clearRect(0,0,c.width,c.height);g.strokeStyle='#1b2f8f';g.lineCap=g.lineJoin='round';for(const s of strokes){for(let i=1;i<s.length;i++){const a=s[i-1],b=s[i];g.lineWidth=b[2];g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}}
   if(!strokes.length&&!cur){g.fillStyle='#4d5678';g.font='600 18px Franklin';g.fillText('Go on, try to sign here',4,c.offsetHeight-42)}};
 const at=e=>{const b=c.getBoundingClientRect(),k=c.offsetWidth/b.width;return [(e.clientX-b.left)*k,(e.clientY-b.top)*k]};
 c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);clearTimeout(wait);cancelAnimationFrame(un);$('.caught').classList.remove('on');$('.paper').classList.remove('no');cur=[[...at(e),2.6]];strokes.push(cur);paint()});
 c.addEventListener('pointermove',e=>{if(!cur)return;const p=at(e),l=cur[cur.length-1];const v=Math.hypot(p[0]-l[0],p[1]-l[1]);cur.push([...p,lerp(l[2],Math.max(1.3,4.2-v*.12),.35)]);paint()});
 const up=()=>{if(!cur)return;cur=null;const len=strokes.flat().length;clearTimeout(wait);if(len<8){strokes=[];paint();return}wait=setTimeout(()=>{const t=$('.caught');t.textContent=said[n++%3];t.classList.add('on');$('.paper').classList.add('no');
   const back=()=>{let k=Math.max(2,Math.ceil(strokes.flat().length/16));while(k--&&strokes.length){strokes.at(-1).pop();if(!strokes.at(-1).length)strokes.pop()}paint();if(strokes.length)un=requestAnimationFrame(back);else wait=setTimeout(()=>{t.classList.remove('on');$('.paper').classList.remove('no')},2200)};setTimeout(back,420)},700)};
 c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);addEventListener('resize',size);document.fonts.ready.then(size);}

/* ---------- booking ---------- */
const HOURS={2:[9.5,17],3:[9.5,17],5:[9.5,17],4:[11,19.5],6:[10,13]};
const book=$('.book'),form=$('form');const p2=n=>String(n).padStart(2,'0');
const days=[];{const d=new Date();d.setHours(0,0,0,0);while(days.length<10){d.setDate(d.getDate()+1);const md=(d.getMonth()+1)*100+d.getDate();if(HOURS[d.getDay()]&&![1225,1226,101].includes(md))days.push(new Date(d))}}
const fmt=(d,o)=>d.toLocaleDateString('en-GB',o);
days.forEach((d,i)=>{const b=el('button',{type:'button',class:'day','aria-pressed':'false','aria-label':fmt(d,{weekday:'long',day:'numeric',month:'long'})},`${fmt(d,{weekday:'short'})}<b>${d.getDate()}</b>${fmt(d,{month:'short'})}`);b.onclick=()=>{st.day=i;st.time=null;$$('.day').forEach((x,j)=>x.setAttribute('aria-pressed',i===j));times();err()};$('.days').append(b)});
function times(){const w=$('.times');if(!w)return;w.innerHTML='';if(st.day===null){w.append(el('p',{class:'fine'},'Pick a day first.'));draft();return}
  const [a,b]=HOURS[days[st.day].getDay()],m=DOCS[st.doc].min;const list=[];for(let t=a;t+m/60<=b+.001;t+=m>30?1:m>15?.75:.5)if(!(b>14&&t>=12.75&&t<13.5))list.push(`${Math.floor(t)}:${p2(Math.round(t%1*60))}`);
  if(!list.includes(st.time))st.time=null;
  list.forEach(t=>{const x=el('button',{type:'button',class:'time','aria-pressed':t===st.time},t);x.onclick=()=>{st.time=t;$$('.time').forEach(y=>y.setAttribute('aria-pressed',y===x));draft();err()};w.append(x)});draft()}
const val=n=>form.elements[n].value.trim();
function text(){const d=DOCS[st.doc],day=st.day!==null?fmt(days[st.day],{weekday:'long',day:'numeric',month:'long'}):'(day)';const ex=EXTRAS.filter(x=>st.extras.has(x.id));
  const what={house:'a power of attorney',bouquet:'a single-status declaration',suitcase:'a travel consent for a child',books:'certified copies',register:'company papers certified',cake:'a life certificate'}[st.doc];
  return {subj:`Appointment: ${d.doc.toLowerCase()}, ${day}${st.time?' at '+st.time:''}`,
   body:`Dear Ines,\n\nI need ${what}${val('country')?', for use in '+val('country'):''}. Could I come on ${day} at ${st.time||'(time)'}?\n${ex.length?`\nPlease add: ${ex.map(x=>x.name.replace('I come to you','home visit').replace('A second','a second').replace('One more','one more').replace('Apostille','apostille')).join(', ')}.\n`:''}${val('note')?`\n${val('note')}\n`:''}\nI expect to pay £${total()}. I’ll bring my papers unsigned.\n\n${val('name')||'(your name)'}`}}
function draft(){if(book.dataset.state==='tied')return;const t=text();$('.subj').textContent=t.subj;$('.body').textContent=t.body}
form.addEventListener('input',()=>{draft();err()});
function err(show){const need=[];if(st.day===null)need.push('a day');else if(!st.time)need.push('a time');if(val('name').length<2)need.push('your name');const n=form.elements.name;
  if(show){n.setAttribute('aria-invalid',val('name').length<2);$('.err').textContent=need.length?`I still need ${need.join(' and ')}.`:'';err.on=need.length>0}else if(err.on)err(true);return need}
let rig2=null;const sheet=$('.sheet'),grab2=$('.g2');
function size2(){if(!rig2)return;const c=rig2.canvas,w=sheet.offsetWidth+280,h=sheet.offsetHeight+280;const S=Math.min(620,Math.max(430,sheet.offsetWidth*.95));const gap=$('.gap');const ky=140+gap.offsetTop+gap.offsetHeight*.42;
  rig2.size(w,h,S,w/2,ky);rig2.spec({k:[.5,.5],h:[.5-sheet.offsetWidth/2/S,.5+sheet.offsetWidth/2/S],tail:[.15,.17]})}
form.addEventListener('submit',e=>{e.preventDefault();const need=err(true);if(need.length){(st.day===null?$('.day'):!st.time?$('.time'):form.elements.name).focus();return}
  draft();const t=text();book.dataset.state='tied';form.inert=true;$('.mail').href=`mailto:hello@notary.example?subject=${encodeURIComponent(t.subj)}&body=${encodeURIComponent(t.body)}`;
  $('.send').hidden=false;$('.done').textContent='Tied up and ready. It isn’t sent until you send it.';
  try{rig2=rig2||new Tape($('.rig2'))}catch(_){}
  $('.rig2').hidden=false;if(rig2){size2();rig2.E=null;rig2.dir.set(.82,-.57,0).normalize();rig2.T=calm?0:2;anim(rig2,'T',1,820,out,()=>anim(rig2,'T',0,600,inOut,()=>grab2.classList.remove('off')))}
  sheet.focus({preventScroll:true});sheet.scrollIntoView({block:wide()?'nearest':'start',behavior:calm?'auto':'smooth'});kick()});
function reopen(k){book.dataset.state='open';form.inert=false;$('.send').hidden=true;grab2.classList.add('off');if(rig2){const t=rig2.T;const go=()=>anim(rig2,'T',2,950,x=>x);t<1?anim(rig2,'T',1,460,inOut,go):go()}if(wide()||k===true)form.elements.name.focus({preventScroll:wide()});kick()}
grab2.classList.add('off');dragOn(grab2,()=>rig2,reopen);$('.change').onclick=()=>reopen(true);
$('.mail').onclick=()=>{$('.done').textContent='Your email app should be opening. If nothing happens, copy the text instead.'};
$('.copy').onclick=async()=>{const t=`To: hello@notary.example\nSubject: ${$('.subj').textContent}\n\n${$('.body').textContent}`;let ok=false;
  const a=el('textarea',{style:'position:fixed;left:0;top:0;opacity:0',readonly:''});a.value=t;document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch(_){}a.remove();if(!ok){try{await navigator.clipboard.writeText(t);ok=true}catch(_){}}
  if(!ok){const r=document.createRange();r.selectNodeContents($('.body'));const s=getSelection();s.removeAllRanges();s.addRange(r)}
  $('.done').textContent=ok?'Copied. Paste it into an email to hello@notary.example.':'I’ve selected the text. Copy it and send it to hello@notary.example.';$('.copy').focus({preventScroll:true})};

/* ---------- run ---------- */
$('.macro').src=IMG.sewn;$('.me').src=IMG.notary;$('.portrait .ground').src=IMG.g_notary;
choose('house',true);setState('tied');layout();
let see1=true,see2=false,raf=0;
const io=new IntersectionObserver(es=>{for(const e of es){if(e.target===hero)see1=e.isIntersecting;else see2=e.isIntersecting}kick()});io.observe(hero);io.observe(sheet);
function place(b,r){if(b.classList.contains('off'))return;const E=r.E||r.endAt(r.T);const [x,y]=r.toPx(E);const c=r.canvas;b.style.left=x+c.offsetLeft+'px';b.style.top=y+c.offsetTop+'px'}
function frame(n){raf=0;const t=calm?0:n/1000;if(rig&&see1&&!(rig._idle&&rig.T===2)){rig.time=t;rig.draw();rig._idle=rig.T===2;place(grab,rig)}if(rig&&rig.T!==2)rig._idle=false;
  if(rig2&&see2&&!(rig2._idle&&rig2.T===2)){rig2.time=t;rig2.draw();rig2._idle=rig2.T===2;place(grab2,rig2)}if(rig2&&rig2.T!==2)rig2._idle=false;
  if((see1||see2)&&!document.hidden)raf=requestAnimationFrame(frame)}
function kick(){if(!raf)raf=requestAnimationFrame(frame)}
document.addEventListener('visibilitychange',kick);
new ResizeObserver(()=>{layout();size2();if(rig)rig._idle=false;kick()}).observe(hero);new ResizeObserver(()=>{size2()}).observe(sheet);
if(rig&&!calm){rig.T=2;grab.classList.add('off')}document.fonts.ready.then(()=>{layout();kick();if(rig&&!calm)setTimeout(()=>{if(hero.dataset.state==='tied'&&rig.T===2)tie()},260)});kick();
