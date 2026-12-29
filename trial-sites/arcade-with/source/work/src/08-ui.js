/* ---------- hands, buttons, the letter ---------- */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement,stage=$('#stage'),walk=$('#walk');
const LINES={bride:['He is parking the car.|Since Tuesday.','I said yes to the building.','Something borrowed:|this helmet, usually.'],diver:['Is this the pool?','Eleven metres to go,|by my watch.','They have no fish on tap.'],judgeA:['I find the crisps guilty.','He started it.'],judgeB:['Objection. My round.','I started it.'],statue:['I came with the cone.','I am on my plinth break.'],granny:['I am winning.|I have not put a token in.','The geese owe me money.'],chicken:['I am here undercover.','Do not tell the geese.'],driver:['This is my stop.|All of them are.','It is always 2am|on the N40.'],barman:['Level? It was level|when I left it.','£5.80, and mind the slope.'],cowgirl:['Never been thrown|by a building before.','Which way is the floor?'],birthday:['It is not my birthday.|It never came up.','Next song: also mine.'],dentist:['I do not play Dentist!|I know how it ends.','Floss, Gary.'],swimmer:['The diver said|there was a pool.','I am fully inflated.'],viking:['We came for Lindisfarne.|We stayed for the lager.','I also row.'],beekeeper:['Has anyone seen|eleven thousand bees?','That is not my moth.'],burglar:['Who, me? Collecting.','These are my own 50ps.']};
const ui={say(t){const e=$('#said');if(e.textContent!==t)e.textContent=t;e.classList.toggle('on',!!t);clearTimeout(ui.k);},hush(ms=0){clearTimeout(ui.k);ui.k=setTimeout(()=>$('#said').classList.remove('on'),ms)},
  flood(f,was){root.dataset.game=f?f.id:'';$('#pads').hidden=!(f&&f.id==='moth');$('#stop').hidden=!f;if(f){ui.say(SAY[f.id]);if(f.id==='moth')$('#stop').textContent='Call the race off';else $('#stop').textContent={geese:'Shoo the geese',lobster:'End the election',bus:'Ring the bell',judge:'Adjourn',dentist:'Rinse'}[f.id];}else{if(was)ui.say({geese:'All geese accounted for. Not all hats.',moth:'Race over. The moths have found your coat.',lobster:`${(was.votes||0).toLocaleString('en-GB')} votes. The lobster stays.`,bus:'Everybody off. Roughly where they got on.',judge:'Case dismissed. So is the furniture.',dentist:'See you in six months.'}[was.id]);ui.hush(3200);}}};
let P=0; // how far down the walk
function measure(){
  const w=innerWidth,h=stage.clientHeight,ph=w<720||w/h<.82;DPR=Math.min(devicePixelRatio||1,2);
  const re=!L||L.phone!==ph;VW=w;VH=h;cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR);
  if(re){L=layout(ph);R=mulberry(11);makeScene(DPR);buildWorld();CACHE.r=null;tags();}($('#noise').parentNode!==(w<720?$('.soil'):$('#deck')))&&(w<720?$('.soil'):$('#deck')).append($('#noise'));
  ST=stops();scrolled();if(re){const T=camAt(P);cam.tx=T.x;cam.ty=T.y;cam.tz=T.z;}
}
function scrolled(){const r=walk.getBoundingClientRect(),n=walk.offsetHeight-VH;P=clamp(-r.top/Math.max(1,n),0,1);const i=P<.1?-1:P<.385?0:P<.63?1:P<.9?2:3;if(i!==ui.at){ui.at=i;$$('#nav a').forEach((a,k)=>k===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));root.dataset.at=i;}}
/* price plates and machine buttons ride on the building */
let btnEls=[];
function tags(){const h=$('#riders');h.textContent='';btnEls=[];
  machines.forEach(m=>{const b=document.createElement('button');b.type='button';b.className='mbtn';b.style.width=m.bw+'px';b.style.height=m.bh+'px';b.innerHTML=`<span>${m.g.name}<i>Start it, 50p</i></span>`;b.onclick=()=>{if(moved)return;if(S.flood&&S.flood.m===m)return;startFlood(m);};h.append(b);btnEls.push([b,m]);});
  const ul=document.createElement('ul');ul.className='sr';ul.setAttribute('aria-label','Drinks');DR.forEach(q=>{const li=document.createElement('li');li.textContent=`${q.n}, ${q.w}, ${q.p}`;ul.append(li);});h.append(ul);}
function ride(){const z=cam.z,deg=S.th*57.2958;
  for(const[e,m]of btnEls){const[x,y]=toScreen(m.x,m.y);const vis=x>-90&&x<VW+90&&y>30&&y<VH+260;e.style.visibility=vis&&!S.flood?'visible':'hidden';if(vis)e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${deg.toFixed(2)}deg) scale(${z.toFixed(4)}) translate(-50%,-100%)`;}
  root.style.setProperty('--tilt',(deg*.55).toFixed(2)+'deg');root.style.setProperty('--tilt2',(-deg*.35-S.om*3).toFixed(2)+'deg');}
/* grab it */
let moved=false,down=null;
stage.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('.ctl'))return;moved=false;down={id:e.pointerId,x:e.clientX,y:e.clientY,t:S.th,touch:e.pointerType==='touch'};});
addEventListener('pointermove',e=>{const[bx,by]=toBuild(e.clientX,e.clientY);look.x=bx;look.y=by;if(!down&&e.pointerType==='mouse'){const o=S.mode==='level'&&e.target.id==='pic'&&who(bx,by);stage.style.cursor=o?'help':'';}if(!down||e.pointerId!==down.id)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;
  if(!moved){if(Math.hypot(dx,down.touch?0:dy)<7)return;moved=true;try{stage.setPointerCapture(down.id)}catch(_){}root.classList.add('held');$('#hint').classList.add('gone');const[px,py]=toScreen(0,0);down.rx=down.x-px;down.ry=Math.min(-VH*.3,down.y-py);down.x=e.clientX;down.y=e.clientY;S.grab={target:S.th,base:S.th};return;}
  if(S.grab){const r2=Math.max(down.rx*down.rx+down.ry*down.ry,(VH*.42)**2);let a=S.grab.base+(-down.ry*dx+(down.touch?0:down.rx*dy))/r2*(L.phone?1.75:1.15);S.grab.target=.44*Math.tanh(a/.44);}});
const up=e=>{if(!down||e.pointerId!==down.id)return;if(S.grab){S.grab=null;root.classList.remove('held');S.calm=0;setTimeout(()=>moved=false,40);}else if(e.type==='pointerup'&&!moved&&!e.target.closest('button,a'))poke(e);down=null;};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
const who=(x,y)=>people.filter(p=>p.state==='home'&&Math.abs(p.x-x)<30*L.ps&&y<p.y+4&&y>p.y-160*L.ps).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];
function poke(e){if(flipClaws())return;const[x,y]=toBuild(e.clientX,e.clientY);
  const o=who(x,y);
  if(o){const k=LINES[o.who];o.li=((o.li??-1)+1)%k.length;bubbles.length=0;bubbles.push({o,s:k[o.li],t0:S.t,d:3.4});ui.live(o.who+': '+k[o.li].replace('|',' '));return;}
  if(ball.state==='home'&&Math.hypot(ball.x-x,ball.y-y)<34){loosenAll();dropBall();S.calm=-1.5;return;}
  if(x>L.x0-40&&x<L.x1+40&&y<0&&y>L.roofY){S.kick+=(x>0?1:-1)*20;}}
ui.live=t=>{$('#live').textContent=t};
/* the button that does what it says */
let side=1;const tip=$('#tip');
const shove=(d,hold)=>{$('#hint').classList.add('gone');S.push=d*(RM?.24:.37);S.pushHold=hold;S.pushT=S.t+(hold?99:.95);};
let tipDown=0;tip.addEventListener('pointerdown',e=>{if(e.button)return;tip.setPointerCapture(e.pointerId);side=-side;shove(side,true);tipDown=performance.now();});
const tipUp=()=>{if(!tipDown)return;const left=900-(performance.now()-tipDown);tipDown=0;S.pushHold=false;S.pushT=S.t+Math.max(0,left)/1000;};
tip.addEventListener('pointerup',tipUp);tip.addEventListener('pointercancel',tipUp);tip.addEventListener('click',e=>{if(e.detail===0){side=-side;shove(side,false);}});
const open=()=>$('#book').open;
addEventListener('keydown',e=>{if(open()||e.metaKey||e.ctrlKey||e.altKey||e.target.closest('input'))return;const f=S.flood;
  if(f&&f.id==='moth'){const i='adjl'.indexOf(e.key.toLowerCase());if(i>=0&&!e.repeat){flap(i);press($$('#pads button')[i]);return;}}
  if(f&&f.id==='lobster'&&e.key===' '&&!e.target.closest('button')){flipClaws();e.preventDefault();return;}
  if(e.key==='Escape'&&f)endFlood(true);
  if((e.key==='ArrowLeft'||e.key==='ArrowRight')){shove(e.key==='ArrowLeft'?-1:1,true);e.preventDefault();}});
addEventListener('keyup',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){S.pushHold=false;S.pushT=S.t+.15;}});
addEventListener('blur',()=>{S.pushHold=false;S.pushT=0;});
const press=b=>{b.classList.add('down');setTimeout(()=>b.classList.remove('down'),90)};
$$('#pads button').forEach((b,i)=>b.addEventListener('pointerdown',e=>{e.preventDefault();flap(i);press(b);}));
$$('#pads button').forEach((b,i)=>b.addEventListener('click',e=>{if(e.detail===0)flap(i)}));
$('#stop').onclick=()=>endFlood(true);
$('#noise').onclick=e=>{noisy=!noisy;if(noisy){AC=AC||new(window.AudioContext||webkitAudioContext)();AC.resume&&AC.resume();sfx('honk');}e.currentTarget.setAttribute('aria-pressed',noisy);$('#noise span').textContent=noisy?'Noise on':'Noise off';};
/* the menu walks you there */
$$('[data-go]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const k=+a.dataset.go,n=walk.offsetHeight-VH;const y=k>1?document.documentElement.scrollHeight:walk.offsetTop+n*k;scrollTo({top:y,behavior:RM?'auto':'smooth'});if(k===.51&&!RM)setTimeout(()=>{if(S.mode==='level')drinks.forEach((d,i)=>{d.state='back';d.sx=d.x+(i%2?1:1)*380;d.sy=d.y;d.sa=0;d.t0=S.t+i*.12;d.du=1.1;d.x=d.sx;S.mode='scramble'})},420);}));
/* ---- hours ---- */
const HRS={0:[840,1320],1:null,2:[1020,1440],3:[1020,1440],4:[1020,1440],5:[900,1560],6:[900,1560]},DAY=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
const clock=m=>{m%=1440;const h=Math.floor(m/60),q=m%60;if(m===0)return'midnight';return(h%12||12)+(q?'.'+String(q).padStart(2,'0'):'')+(h<12?'am':'pm')};
function now(){const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date()).reduce((o,x)=>(o[x.type]=+x.value,o),{});const d=new Date(Date.UTC(p.year,p.month-1,p.day));return{d,wd:d.getUTCDay(),m:p.hour*60+p.minute}}
function hours(){const n=now(),y=HRS[(n.wd+6)%7],t=HRS[n.wd];let s,wd=n.wd;if(y&&y[1]>1440&&n.m<y[1]-1440){s=`Open now, until ${clock(y[1])}`;wd=(n.wd+6)%7;}else if(t&&n.m>=t[0]&&n.m<t[1])s=`Open now, until ${clock(t[1])}`;else if(t&&n.m<t[0])s=`Shut now. Opens today at ${clock(t[0])}`;else{let k=1;while(!HRS[(n.wd+k)%7])k++;const o=(n.wd+k)%7;s=`Shut now. Opens ${k===1?'tomorrow':'on '+DAY[o]} at ${clock(HRS[o][0])}`;}
  $('#open').textContent=s;$$('.layer').forEach(l=>{const on=l.dataset.d.split(',').includes(String(wd));l.classList.toggle('today',on);const b=$('.now',l);if(b)b.textContent=on?'today':'';});}
const copy=async(t,b,ok)=>{let done=false;try{await navigator.clipboard.writeText(t);done=true;}catch(_){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';(b.closest('dialog')||document.body).append(a);a.select();try{done=document.execCommand('copy')}catch(_){}a.remove();}
  const s=$('span',b)||b,o=b.dataset.o||(b.dataset.o=s.textContent);s.textContent=done?ok:'Press and hold to copy';clearTimeout(b.k);b.k=setTimeout(()=>s.textContent=o,2200);};
$('#mail').onclick=e=>copy('hello@fulltilt.example',e.currentTarget,'Copied. Say hello');
$('#addr').onclick=e=>copy('Full Tilt, 40 Barrow Street, Glasgow',e.currentTarget,'Address copied');
/* ---- booking: the one level thing ---- */
const K={what:null,game:'any',hrs:2,date:null,time:null,n:4,name:''},dlg=$('#book'),F=$('#bform');
const iso=d=>d.toISOString().slice(0,10),nice=d=>`${DAY[d.getUTCDay()]} ${d.getUTCDate()} ${MON[d.getUTCMonth()]}`;
function days(){const n=now(),box=$('#days');box.textContent='';const start=new Date(n.d);start.setUTCDate(start.getUTCDate()-((n.wd+6)%7));
  for(let i=0;i<28;i++){const d=new Date(start);d.setUTCDate(d.getUTCDate()+i);const wd=d.getUTCDay(),h=HRS[wd],past=d<n.d||(+d===+n.d&&h&&n.m>h[1]-90);const b=document.createElement('button');b.type='button';b.className='day';b.dataset.d=iso(d);b.innerHTML=`<b>${d.getUTCDate()}</b>${i===0||d.getUTCDate()===1?`<small>${MON[d.getUTCMonth()].slice(0,3)}</small>`:''}`;
    if(wd===1){b.classList.add('shut');b.disabled=true;b.setAttribute('aria-label',nice(d)+', closed');b.innerHTML='<i></i><i></i>';}else if(past){b.disabled=true;b.setAttribute('aria-label',nice(d)+', gone');}else{b.setAttribute('aria-label',nice(d));b.setAttribute('aria-pressed','false');b.onclick=()=>{K.date=iso(d);sync();};}box.append(b);}}
function slots(){const box=$('#times');if(!K.date){box.innerHTML='<p class="note">Choose a day first, then the times appear here.</p>';return;}
  const d=new Date(K.date+'T00:00:00Z'),h=HRS[d.getUTCDay()],n=now(),need=K.what==='machine'?K.hrs*60:60,ok=[];for(let m=h[0];m<=h[1]-need;m+=30)if(+d!==+n.d||m>n.m+20)ok.push(m);if(!ok.includes(K.time))K.time=null;box.textContent='';
  ok.forEach(m=>{const b=document.createElement('button');b.type='button';b.className='slot';b.textContent=clock(m);b.setAttribute('aria-pressed',K.time===m);b.onclick=()=>{K.time=m;sync();};box.append(b);});$('#tnote').textContent=`${DAY[d.getUTCDay()]}: open ${clock(h[0])} to ${clock(h[1])}.`+(h[1]>1440?' After midnight counts as the same night.':'');}
const cost=()=>K.what==='machine'?`£${K.hrs*40}`:'free';
function letter(){const d=K.date&&new Date(K.date+'T00:00:00Z'),g=GAMES.find(x=>x.id===K.game),w=K.what==='machine'?`${g?g.name:'any machine'} for ${K.hrs} ${K.hrs>1?'hours':'hour'} (£${K.hrs*40}, tokens included)`:`a table for ${K.n} (free)`;
  return{sub:`${K.what==='machine'?'Machine':'Table'} for ${K.n}, ${d?nice(d):''}, ${K.time!=null?clock(K.time):''}`,body:`Hello Full Tilt,\n\nCould we have ${w}?\n\nDay: ${d?nice(d)+' '+d.getUTCFullYear():''}\nTime: ${K.time!=null?clock(K.time):''}\nPeople: ${K.n}\nName: ${K.name.trim()}\n\nWe understand about the floor.\n\n${K.name.trim()}`};}
const miss=()=>!K.what?['what','Choose a table or a machine']:!K.date?['date','Now choose a day']:K.time==null?['time','Now choose a time']:!K.name.trim()?['name','Last thing: your name']:null;
function sync(){
  $$('[name=what]').forEach(r=>r.checked=r.value===K.what);$('#mopts').hidden=K.what!=='machine';$$('[name=game]').forEach(r=>r.checked=r.value===K.game);
  $('#hrs').textContent=`${K.hrs} ${K.hrs>1?'hours':'hour'}, £${K.hrs*40}`;$$('.day[data-d]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.d===K.date));slots();
  const mx=K.what==='machine'?30:8;if(K.n>mx)K.n=mx;$('#ppl').value=K.n;$('#ppl').max=mx;const st=$('#stools');st.style.setProperty('--n',mx);if(st.children.length!==8){st.textContent='';for(let i=1;i<=8;i++){const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',i+(i>1?' people':' person'));b.innerHTML='<svg viewBox="0 0 40 46" aria-hidden="true"><path class="p" d="M20 3a7 7 0 1 1 0 14a7 7 0 0 1 0-14ZM10 28q0-11 10-11t10 11z"/><rect class="s" x="5" y="27" width="30" height="7" rx="3.5"/><path class="l" d="M20 34v8M11 43h18"/></svg>';b.onclick=()=>{K.n=i;sync();};st.append(b);}}[...st.children].forEach((b,i)=>{b.classList.toggle('on',i<K.n);b.setAttribute('aria-pressed',i+1===K.n)});
  $('#pnote').textContent=K.what==='machine'?(K.n>8?`${K.n} people. Eight have stools, the rest have each other.`:'A machine party can be bigger: use plus.'):(K.n===8?'Eight is as big as a table gets. More of you? Book a machine.':'Up to eight at a table.');
  const m=miss(),go=$('#send'),d=K.date&&new Date(K.date+'T00:00:00Z');$('span',go).textContent=m?m[1]:`Open the email: ${K.what==='machine'?'machine':'table'} for ${K.n}, ${DAY[d.getUTCDay()].slice(0,3)} ${d.getUTCDate()} ${MON[d.getUTCMonth()].slice(0,3)}, ${clock(K.time)}, ${cost()}`;go.classList.toggle('early',!!m);
  const l=letter();$('#lsub').textContent=m?'Your email writes itself here as you choose.':l.sub;$('#lbody').textContent=l.body;$('#after').hidden=true;}
$$('[name=what]').forEach(r=>r.onchange=()=>{K.what=r.value;sync()});$$('[name=game]').forEach(r=>r.onchange=()=>{K.game=r.value;sync()});
const hold=(b,fn)=>{let t,i;const stopIt=()=>{clearTimeout(t);clearInterval(i)};b.addEventListener('pointerdown',e=>{if(e.button)return;fn();t=setTimeout(()=>i=setInterval(fn,90),380)});['pointerup','pointerleave','pointercancel'].forEach(n=>b.addEventListener(n,stopIt));b.addEventListener('click',e=>{if(e.detail===0)fn()})};
hold($('#hm'),()=>{K.hrs=Math.max(1,K.hrs-1);sync()});hold($('#hp'),()=>{K.hrs=Math.min(5,K.hrs+1);sync()});hold($('#pm'),()=>{K.n=Math.max(1,K.n-1);sync()});hold($('#pp'),()=>{K.n++;sync()});
$('#ppl').onchange=e=>{K.n=clamp(parseInt(e.target.value)||1,1,99);sync()};$('#ppl').onfocus=e=>e.target.select();
$('#name').oninput=e=>{K.name=e.target.value;e.target.removeAttribute('aria-invalid');$('#nerr').textContent='';sync()};
$('#name').onblur=()=>{const v=$('#name').value.replace(/\s+/g,' ').trim();$('#name').value=v;K.name=v;sync();$('#name').parentNode.classList.toggle('ok',!!v)};
F.onsubmit=e=>{e.preventDefault();const m=miss();if(m){const t=$('#f-'+m[0]);t.scrollIntoView({block:'center',behavior:RM?'auto':'smooth'});t.classList.remove('nudge');void t.offsetWidth;t.classList.add('nudge');const q=$('input,button:not(:disabled)',t);q&&q.focus({preventScroll:true});if(m[0]==='name'){$('#nerr').textContent='We need a name to shout over the geese.';$('#name').setAttribute('aria-invalid','true');}return;}
  const l=letter(),a=document.createElement('a');a.href=`mailto:hello@fulltilt.example?subject=${encodeURIComponent(l.sub)}&body=${encodeURIComponent(l.body)}`;try{a.click()}catch(_){}$('#after').hidden=false;$('#after').scrollIntoView({block:'nearest',behavior:RM?'auto':'smooth'});};
$('#copyit').onclick=e=>{const m=miss();if(m){F.requestSubmit();return;}const l=letter();copy(`To: hello@fulltilt.example\nSubject: ${l.sub}\n\n${l.body}`,e.currentTarget,'Copied, all of it');};
let from=null;$$('[data-book]').forEach(b=>b.onclick=()=>{from=b;if(b.dataset.book)K.what=b.dataset.book;days();sync();dlg.showModal();root.classList.add('booking');});
const shut=()=>{dlg.close()};$('#bx').onclick=shut;dlg.addEventListener('close',()=>{root.classList.remove('booking');from&&from.focus({preventScroll:true})});let dd=null;dlg.addEventListener('pointerdown',e=>dd=e.target);dlg.addEventListener('click',e=>{if(e.target===dlg&&dd===dlg)shut()});
/* ---- buried things: small drawings in the earth ---- */
function buried(){const D={bones:[220,90,()=>{at(110,62,0,()=>{inkl(curve([[-80,6],[-30,-6],[30,-4],[64,-24],[80,-44]],false),8);c.strokeStyle=PAP;c.lineWidth=4.6;c.stroke(curve([[-80,6],[-30,-6],[30,-4],[64,-24],[80,-44]],false));for(let i=0;i<6;i++){inkl(curve([[-44+i*13,-4],[-50+i*13,14],[-40+i*13,24]],false),6);c.lineWidth=3;c.strokeStyle=PAP;c.stroke(curve([[-44+i*13,-4],[-50+i*13,14],[-40+i*13,24]],false));}form(ell(84,-48,12,9),PAP,{sh:3,lw:2.4});form(poly([[94,-52],[114,-44],[94,-42]],1),YOL,{sh:0,lw:2});flat(ell(86,-50,2.6),INK);});}],
  joy:[90,96,()=>{at(45,88,.3,()=>{form(box(-26,-18,52,20,4),COB,{sh:4,lw:2.6});inkl(line(0,-18,0,-52),6);form(ell(0,-60,13),TOM,{sh:4,hi:2,lw:2.6});});}],
  mole:[120,100,()=>{at(56,92,0,()=>{form(curve([[-34,0],[-36,-34],[-18,-60],[10,-62],[30,-44],[52,-30],[30,-20],[34,0]]),'#5A3A8A',{sh:7,lw:2.8});form(ell(52,-31,7,5.4),PNK,{sh:0,lw:2});flat(ell(20,-42,2.6),INK);form(box(-16,-72,28,12,5),YOL,{sh:3,lw:2.2});form(ell(-2,-66,6),PAP,{sh:0,lw:1.6});limb(c,-6,-26,14,-14,30,-18,8,'#5A3A8A');at(38,-4,0,()=>drawPint(c,0,YOL,.9));});}],
  hat:[100,60,()=>{at(50,48,-.25,()=>{form(ell(0,2,37,7),INK,{sh:0,lw:2.5});form(poly([[-21,1],[21,1],[20,-32],[-20,-32]],4),INK,{sh:0,lw:2.5});form(poly([[-21,-3],[21,-3],[20.6,-12],[-20.6,-12]],1),PNK,{sh:3,lw:2});});}],
  pipe:[150,70,()=>{inkl(line(0,34,70,34,150,50),24);c.strokeStyle='#C9D3E6';c.lineWidth=17;c.stroke(line(0,34,70,34,150,50));form(box(58,17,16,36,3),'#8E93A8',{sh:3,lw:2.4});flat(ell(112,68,3,4),'#58C3E8');}]};
  RES=2;$$('[data-dig]').forEach((el,i)=>{const[w,h,fn]=D[el.dataset.dig],s=sprite(w,h,0,0,fn,i+60);s.cv.style.width=w+'px';s.cv.setAttribute('aria-hidden','true');el.append(s.cv);});}
/* ---- go ---- */
let last=0,idle=0;
function tick(ms){requestAnimationFrame(tick);if(!last)last=ms;let dt=Math.min(.033,(ms-last)/1000);const r=stage.getBoundingClientRect();if(document.hidden||r.bottom<2){last=ms;return;}
  const calm=S.mode==='level'&&!S.flood&&!S.grab&&!S.push&&Math.abs(S.th)+Math.abs(S.om)<.004&&!geese.length&&Math.abs(camAt(P).z-cam.tz)<.002&&Math.abs(camAt(P).x-cam.tx)<.6&&Math.abs(camAt(P).y-cam.ty)<.6;
  if(calm&&(RM?ms-last<500:ms-last<31)&&!bubbles.length)return;last=ms;
  const _t0=performance.now();step(dt);camera(dt,P);for(let i=bubbles.length-1;i>=0;i--)if(S.t-bubbles[i].t0>bubbles[i].d)bubbles.splice(i,1);render(P);ride();S.ms=(S.ms||0)*.95+(performance.now()-_t0)*.05;}
async function start(){
  cv=$('#pic');g2=cv.getContext('2d');await Promise.all([document.fonts.load(`40px ${DISP}`,'FULTI£'),document.fonts.load(`800 20px ${TXT}`,'abc')]);
  buried();measure();hours();setInterval(hours,30000);addEventListener('scroll',scrolled,{passive:true});let ow=innerWidth,oh=innerHeight;addEventListener('resize',()=>{measure();});
  root.classList.add('ready');requestAnimationFrame(tick);
  if(innerWidth<720)setTimeout(()=>$('#hint').classList.add('gone'),6500);
  // on arrival it lurches, once
  if(!RM)setTimeout(()=>{if(!S.grab&&S.mode==='level'&&!S.tips&&!S.push){S.om+=.42;}},900);
}
start();
