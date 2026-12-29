const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const CAPN={veil:'the veil',helmet:'the brass helmet',wig:'a judge’s wig',bowler:'the bowler',net:'the bee net',busby:'the busby',toque:'the chef’s hat',cap:'the swimming cap',cowboy:'the ten-gallon hat',crown:'the crown',bobble:'the bobble hat',cone:'the traffic cone',party:'the party hat',beehive:'Morag’s hair',bun:'Mrs Struthers’ hair'};
const cap=s=>s[0].toUpperCase()+s.slice(1);
const LINES={
 start:['Here is Full Tilt. Everything is where it should be. Grab the building and tip it.'],
 grab:['Oh.','Please don’t.','Somebody has hold of the building.','Again?'],
 ball:['That was the ball.','The ball was the one thing we asked about.','And there goes the ball.'],
 fall:['Nobody spilled a drink. Everybody spilled every drink.','The regulars have asked for a firmer floor.','This is why the soup is served in bottles.','The dog slept through it.'],
 lamp:['Some regulars prefer a lamp.','That lamp is rated for one regular.','The lamps are popular tonight.'],
 geese:['Tunnel of Geese. There was no tunnel. There were only geese.','The geese would like the stairs, please.'],
 moth:['Moth Derby. Four moths, four players. Hammer your button.'],
 lobster:['Lobster Mayor. The polls are open and so is the machine.','Every bump is a vote. That is how it works here.'],
 bus:['Night Bus. You wait ages, then three come through the wall.'],
 judge:['Judge and Fury. The court will now lose its temper.'],
 dentist:['Dentist! This won’t hurt the machine a bit.'],
 votes:[()=>`The Lobster Mayor is re-elected with ${votes} votes. Turnout was mostly ball.`],
 back:['Quick. Look normal.','Everybody back, exactly as you were.','Nothing happened. Places, please.'],
 games:['Touch a machine to start it. Tokens are 50p. The geese do not take tokens.'],
 drinks:['Drinks slide. The prices hold on.'],
 hours:['Closed Mondays. The building needs a lie down.'],
 find:['40 Barrow Street, Glasgow, under the railway. If you can hear a train, look down.']};
let lastTell=-9;
function tell(k,a){const l=LINES[k];let s=k=='derby'?`${a} wins by a feeler. ${pick(['Nobody backed '+a+'.','The lamp came second.','There will be an inquiry.'])}`:pick(l);if(typeof s=='function')s=s();if(k=='fall'&&T0-lastTell<1.6)return;if(k=='lamp'&&T0-lastTell<1.2)return;lastTell=T0;speak(s)}
function speak(s){const p=$('#say');if(p.textContent==s)return;p.textContent=s;p.classList.remove('in');void p.offsetWidth;p.classList.add('in');measure()}
function tellHats(){const w=FK.filter(e=>e.hat).sort(()=>Math.random()-.5).sort((a,b)=>/bride|diver|judge/.test(b.k)-/bride|diver|judge/.test(a.k)),a=w[0],b=w.find(q=>q.k!=a.k&&/king|chef|bar|granny|piper|cowboy/.test(q.k))||w[1];
  speak(`${pick(['Level again. Nothing to see.','There. Exactly as it was.','Perfectly calm.'])} ${cap(FOLK[a.k].n)} is wearing ${CAPN[a.hat.k]}. ${cap(FOLK[b.k].n)} has ${CAPN[b.hat.k]}. ${pick(['Nobody mentions it.','It suits them.','They have not noticed.'])}`)}
const SAYS={bride:['It’s next week. Probably.','He can wait.','I came in for change.'],diver:['Deeper than it looks, this pub.','I’m off duty.','Is it wet? I can’t tell.'],judgeA:['I find the crisps guilty.','Overruled, whatever it was.'],judgeB:['Sustained. And a lager.','I’m here in a personal wig.'],granny:['It’s a scarf for the building.','Nearly at the sleeves.'],piper:['I know one song.','It’s the long one.'],chef:['The fish is a colleague.','Kitchen’s shut. So’s the fish.'],commuter:['My train is on the roof.','Do NOT open the case.'],swimmer:['I was told there’d be a pool.','Lane four, please.'],cowboy:['Coatbridge. The Wild East.','The horse is in two minds.'],king:['Not that kind of king.','It says KING on the mug.'],goalie:['I’ve let a few in.','Mostly geese.'],student:['This is research.','I found the hat like this.'],ghost:['I’m here for the lease.','Boo. Same again?'],bar:['No.','We’re not open to that.','Mind the building.'],beek:['They’re not bees any more.','Forty in, thirty-one out.']};
function setView(v){view=v;$$('nav [data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==v));document.body.dataset.view=v;$('#more').innerHTML='';
  const m=$('#more');if(LAY.tall&&v=='drinks')m.innerHTML=DRINKS.map(d=>`<li><b>${d.name}</b> <span>${d.k=='pint'?'by the pint':d.what}</span> <i>${d.price}</i></li>`).join('');
  if(v!='all'&&v!='derby')tell(v);if(v=='drinks')slide();measure()}
function slide(){if(mode!='calm'||REDUCE)return;DR.forEach((e,i)=>{e.sl={t:-(4-i)*.16-.25,d:1.15,f:LAY.cnt.x0+20,h:e.hx+(e.ox||0)};e.x=e.sl.f})}
function measure(){const d=$('#deck').offsetHeight;deckH=d;topH=$('header').offsetHeight-(LAY.tall?0:14)}
const nl=$$('.lean').map((el,i)=>({el,a:0,o:0,x:0,i}));
function lean(dt){for(const n of nl){const tg=ang;n.o+=((tg-n.a)*(70-n.i*6)-n.o*(5.5+n.i*.4))*dt;n.a+=n.o*dt;const s=`translateX(${(n.a*(VW<700?30:90)).toFixed(1)}px) rotate(${n.a.toFixed(4)}rad)`;if(s!=n.s){n.el.style.transform=s;n.s=s}}}
const ui={d:0,derby(f){const p=$('#derby');if(!f){if(ui.d){ui.d=0;p.hidden=true;setView(back2||'all');back2=null}return}
  if(!ui.d){ui.d=1;back2=view=='derby'?'all':view;p.hidden=false;view='derby';document.body.dataset.view='derby';$('#more').innerHTML='';measure();document.body.style.setProperty('--dk',deckH+'px');ui.f=f;p.querySelectorAll('button').forEach((b,i)=>b.classList.remove('won'))}
  if(f.win&&!ui.w){ui.w=1;p.children[f.win.i].classList.add('won')}if(!f.win)ui.w=0}};
$$('#derby button').forEach((b,i)=>{b.addEventListener('pointerdown',e=>{e.preventDefault();ui.f&&ui.f.tap(i);b.classList.add('dn')});for(const k of['pointerup','pointerleave','pointercancel'])b.addEventListener(k,()=>b.classList.remove('dn'));b.addEventListener('click',e=>{if(e.detail===0)ui.f&&ui.f.tap(i)})});
/* grabbing */
let gr=null,keyT=0;
const Bm=(x,y)=>w2b(...s2w(x,y));
function pickAt(x,y){const[bx,by]=Bm(x,y);ptr.wx=bx;ptr.wy=by;const inn=e=>{const c=cos(-e.r),s=sin(-e.r),dx=bx-e.x,dy=by-e.y,u=dx*c-dy*s,v=dx*s+dy*c,w=(e.t=='mach'?115*e.s:(e.rad||e.bw/2+4)),h=(e.t=='mach'?162*e.s:(e.rad||e.bh/2+4));return abs(u)<w&&abs(v)<h};
  if(LAY.tall)for(const e of MC)if(inn(e))return e;
  for(const e of FK)if(!e.away&&!e.behind&&abs(bx-e.x)<24&&by>e.y-80&&by<e.y+60&&(e.home!=0||LAY.tall||by>e.y-76))if(inn(e))return e;
  for(const e of DR)if(inn(e)||(abs(ang)<.02&&(bx-e.x)*e.d.dir>0&&(bx-e.x)*e.d.dir<e.d.fw&&by<e.y-e.bh/2-e.d.up+4&&by>e.y-e.bh/2-e.d.up-78))return e;
  if(inn(DAVE))return DAVE;for(const e of MC)if(inn(e))return e;for(const e of FK)if(e.behind&&inn(e))return e;for(const e of ENT)if((e.k=='dog'||e.t=='ball'||e.k=='horseA')&&inn(e))return e;return null}
cv.addEventListener('pointerdown',e=>{if(e.button>0)return;cv.setPointerCapture(e.pointerId);if(gr)return;gr={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,ly:e.clientY,t:T0,mv:0,hit:pickAt(e.clientX,e.clientY)};ptr.on=1;if(gr.hit&&gr.hit.t=='mach')gr.hit.wob=.25;tgt=ang;cv.classList.add('g')});
cv.addEventListener('pointermove',e=>{ptr.on=1;if(!gr){const h=pickAt(e.clientX,e.clientY);hov=h&&h.t=='mach'?h.i:null;cv.style.cursor=h?'pointer':'';return}if(e.pointerId!=gr.id)return;const x=e.clientX,y=e.clientY;gr.mv=max(gr.mv,hyp(x-gr.x,y-gr.y));if(gr.mv>7){if(!held){held=true;hov=null;BUB=null;if(!ang)tell('grab');sfx('creak',.4)}
   const P=w2s(LAY.W/2,LAY.H),rx=x-P[0],ry=y-P[1],r=hyp(rx,ry)||1,hh=LAY.H*cam.s,q=clamp(r,min(hh,VH)*.45,VH*.6);tgt+=(rx*(y-gr.ly)-ry*(x-gr.lx))/(r*q)*(LAY.tall?1.15:1.3);tgt=clamp(tgt,-maxA*1.1,maxA*1.1)}gr.lx=x;gr.ly=y});
const up=e=>{if(!gr||e.pointerId!=gr.id)return;const g=gr;gr=null;cv.classList.remove('g');held=!!keyT;if(!held)tgt=0;if(e.type=='pointerup'&&g.mv<=7&&g.hit)poke(g.hit)};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',()=>{if(!gr){hov=null;ptr.on=0}});
function poke(e){if(e.t=='mach'){play(e.i)}else if(e.t=='dave')bubble(e,pick(['Why is everyone upside down?','I’m fine. How are you up there?','High score? Third.']));else if(e.t=='folk')bubble(e,pick(SAYS[e.k]));else if(e.t=='drink'){speak(`${e.d.name}${e.k=='pint'?'':', '+e.d.what}. ${e.d.price}.`);if(mode=='calm'){e.sl={t:0,d:.7,f:e.x-60,h:e.hx+(e.ox||0)}}}else if(e.k=='dog')bubble(e,pick(['(asleep)','(very asleep)','(dreaming of geese)']));else if(e.t=='ball')bubble(e,pick(['Don’t.','It’s loose.']));else if(e.k=='horseA')bubble(e,'We’re one horse.')}
function play(i){if(MC[i].open)return;if(FLOODS.length>=3){speak('One disaster at a time. Three at the very most.');return}burst(i)}
cv.addEventListener('wheel',e=>{e.preventDefault();if(ui.d||T0-(ui.wt||-9)<.7||abs(e.deltaY)<8)return;ui.wt=T0;const v=['all','games','drinks','hours','find'];setView(v[clamp(v.indexOf(view)+sign(e.deltaY),0,4)])},{passive:false});
$$('nav [data-v]').forEach(b=>b.addEventListener('click',()=>setView(view==b.dataset.v?'all':b.dataset.v)));$('#home').addEventListener('click',()=>{setView('all');speak(LINES.start[0])});
function tip(d){keyT=d;held=!!d||!!(gr&&gr.mv>7);tgt=d*maxA*.92;if(d&&!ang)tell('grab')}
$$('[data-tip]').forEach(b=>{const d=+b.dataset.tip,off=()=>{b.classList.remove('dn');if(keyT==d)tip(0)};b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('dn');tip(d)});for(const k of['pointerup','pointercancel','lostpointercapture','blur'])b.addEventListener(k,off);
  b.addEventListener('keydown',e=>{if((e.key==' '||e.key=='Enter')){e.preventDefault();if(!e.repeat){b.classList.add('dn');tip(d)}}});b.addEventListener('keyup',e=>{if(e.key==' '||e.key=='Enter')off()});b.addEventListener('contextmenu',e=>e.preventDefault())});
addEventListener('keydown',e=>{const f=/INPUT|SELECT|TEXTAREA/.test(e.target.tagName);if(e.key=='Escape'){if(!$('#book').hidden)closeBook();else setView('all');return}if(f||!$('#book').hidden)return;
  if(ui.d){const i=['q','v','m','p'].indexOf(e.key.toLowerCase()),j=['1','2','3','4'].indexOf(e.key),k=i<0?j:i;if(k>=0){if(!e.repeat){ui.f.tap(k);const b=$('#derby').children[k];b.classList.add('dn');setTimeout(()=>b.classList.remove('dn'),90)}return}}
  if(!e.repeat&&(e.key=='ArrowLeft'||e.key=='ArrowRight')){e.preventDefault();tip(e.key=='ArrowLeft'?-1:1)}});
addEventListener('keyup',e=>{if(e.key=='ArrowLeft'&&keyT<0||e.key=='ArrowRight'&&keyT>0)tip(0)});addEventListener('blur',()=>{if(keyT)tip(0)});
$$('#plays button').forEach((b,i)=>b.addEventListener('click',()=>{play(i)}));
/* noise */
let AC=null,snd=false,lastS={};
function sfx(k,v=.5){if(!snd||!AC)return;const t=AC.currentTime;if(t-(lastS[k]||-1)<.05)return;lastS[k]=t;const o=AC.createOscillator(),g=AC.createGain();o.connect(g);g.connect(AC.destination);const S=(type,f0,f1,d,a)=>{o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(max(20,f1),t+d);g.gain.setValueAtTime(a*v*.5,t);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.start(t);o.stop(t+d+.02)};
  ({boom:()=>S('triangle',120,28,.5,1.1),thud:()=>S('triangle',170,45,.16,.7),clink:()=>S('sine',2400+R0(-500,900),1900,.13,.18),clank:()=>S('square',620,180,.2,.2),honk:()=>S('sawtooth',R0(300,380),R0(210,250),.24,.24),ding:()=>S('sine',1320,1300,.4,.35),clack:()=>S('square',900,300,.04,.15),plop:()=>S('sine',300,760,.09,.4),whistle:()=>S('sine',1500,2100,.35,.25),creak:()=>S('sawtooth',70,110,.3,.18),flap:()=>S('triangle',240,120,.06,.3),knock:()=>S('triangle',340,70,.09,1)})[k]?.()}
$('#snd').addEventListener('click',()=>{snd=!snd;if(snd&&!AC)try{AC=new(window.AudioContext||webkitAudioContext)()}catch(e){}if(AC&&snd)AC.resume();$('#snd').setAttribute('aria-pressed',snd);$('#snd').textContent=snd?'Sound on':'Sound off';sfx('ding',.5)});
/* booking */
const bk={w:'table',m:0,h:1,d:null,t:null,p:2,mo:null};const DN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
const HRS={0:[14,22],2:[17,24],3:[17,24],4:[17,24],5:[15,26],6:[15,26]},ds=d=>`${DN[d.getDay()]} ${d.getDate()} ${MN[d.getMonth()]}`,today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const tm=x=>{x=x%24;const h=floor(x),m=x%1?'.30':'';return h==0&&!m?'midnight':h==12&&!m?'noon':`${h%12||12}${m}${h<12?'am':'pm'}`};
function slots(d){const h=HRS[d.getDay()];if(!h)return[];const L=bk.w=='table'?1:bk.h,r=[];const n=new Date(),same=d.getTime()==today().getTime(),nh=n.getHours()+n.getMinutes()/60;for(let x=h[0];x<=h[1]-L;x+=.5)if(!same||x>nh+.25)r.push(x);return r}
function cal(){const m=bk.mo,g=$('#days'),t=today(),f=new Date(m),st=(f.getDay()+6)%7,n=new Date(m.getFullYear(),m.getMonth()+1,0).getDate();$('#mon').textContent=`${MN[m.getMonth()]} ${m.getFullYear()}`;$('#prev').disabled=m<=t;let h='';for(let i=0;i<st;i++)h+='<span></span>';for(let i=1;i<=n;i++){const d=new Date(m.getFullYear(),m.getMonth(),i),no=d<t||!slots(d).length,sel=bk.d&&+bk.d==+d;h+=`<button type="button" data-d="${i}" ${no?'disabled':''} aria-pressed="${sel}" aria-label="${ds(d)}${d.getDay()==1?', closed':''}">${i}</button>`}g.innerHTML=h}
function times(){const s=$('#time');if(!bk.d){s.innerHTML='<option value="">Pick a date first</option>';s.disabled=true;return}s.disabled=false;const l=slots(bk.d);if(!l.includes(bk.t))bk.t=null;s.innerHTML='<option value="">Choose a time</option>'+l.map(x=>`<option value="${x}" ${x==bk.t?'selected':''}>${tm(x)}${x>=24?' (late that night)':''}</option>`).join('')}
function sum(){$('#machrow').hidden=bk.w=='table';$('#ppl').textContent=bk.p;$('#hrs').textContent=bk.h+(bk.h>1?' hours':' hour');$('#fewer').disabled=bk.p<=1;$('#more1').disabled=bk.p>=(bk.w=='table'?8:40);$('#lessh').disabled=bk.h<=1;$('#moreh').disabled=bk.h>=4;$('#upto').textContent=bk.w=='table'?'up to eight':'the whole party';
  $('#cost').textContent=bk.w=='table'?'Tables are free.':`${MACH[bk.m].name.replace(/!$/,'!')} for ${bk.h} hour${bk.h>1?'s':''}: £${bk.h*40}, tokens included.`}
function err(id,s){const e=$('#e-'+id);e.textContent=s||'';const f={date:'#days',time:'#time',name:'#name'}[id];$(f).toggleAttribute('data-bad',!!s);if(id!='date')$(f).setAttribute('aria-invalid',!!s)}
let opener=null;
function openBook(){const b=$('#book');if(!b.hidden){closeBook();return}opener=document.activeElement;b.hidden=false;document.body.classList.add('booking');if(!bk.mo){const t=today();bk.mo=new Date(t.getFullYear(),t.getMonth(),1);if(t.getDate()>27)bk.mo=new Date(t.getFullYear(),t.getMonth()+(new Date(t.getFullYear(),t.getMonth()+1,0).getDate()-t.getDate()<2?1:0),1)}cal();times();sum();show(false);[0,1,2,3].forEach(i=>setTimeout(()=>sfx('knock',.6),260+i*110));$('#bt').focus({preventScroll:true})}
function closeBook(){$('#book').hidden=true;document.body.classList.remove('booking');(opener&&opener.isConnected?opener:$('#bookbtn')).focus()}
function show(l){$('#form').hidden=l;$('#letter').hidden=!l;$('#sheet').scrollTop=0}
$('#bookbtn').addEventListener('click',openBook);$('#shut').addEventListener('click',closeBook);$('#edit').addEventListener('click',()=>{show(false);$('#bt').focus({preventScroll:true})});
$$('input[name=what]').forEach(r=>r.addEventListener('change',()=>{bk.w=r.value;if(bk.w=='table')bk.p=min(8,bk.p);cal();times();sum()}));
$('#mach').innerHTML=MACH.map((m,i)=>`<option value="${i}">${m.name}</option>`).join('');$('#mach').addEventListener('change',e=>{bk.m=+e.target.value;sum()});
$('#lessh').addEventListener('click',()=>{bk.h=max(1,bk.h-1);cal();times();sum()});$('#moreh').addEventListener('click',()=>{bk.h=min(4,bk.h+1);cal();times();sum()});
$('#fewer').addEventListener('click',()=>{bk.p=max(1,bk.p-1);sum()});$('#more1').addEventListener('click',()=>{bk.p=min(bk.w=='table'?8:40,bk.p+1);sum()});
$('#prev').addEventListener('click',()=>{bk.mo=new Date(bk.mo.getFullYear(),bk.mo.getMonth()-1,1);cal()});$('#next').addEventListener('click',()=>{bk.mo=new Date(bk.mo.getFullYear(),bk.mo.getMonth()+1,1);cal()});
$('#days').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const n=b.dataset.d;bk.d=new Date(bk.mo.getFullYear(),bk.mo.getMonth(),+n);cal();times();err('date');$(`#days [data-d="${n}"]`).focus()});
$('#time').addEventListener('change',e=>{bk.t=e.target.value===''?null:+e.target.value;if(bk.t!=null)err('time')});$('#name').addEventListener('input',e=>{if(e.target.value.trim())err('name')});
$('#form').addEventListener('submit',e=>{e.preventDefault();const nm=$('#name').value.trim();err('date',bk.d?'':'Choose a date.');err('time',bk.t!=null?'':'Choose a time.');err('name',nm?'':'Tell us a name for the booking.');
  if(!bk.d||bk.t==null||!nm){(!bk.d?$('#days button:not(:disabled)')||$('#next'):bk.t==null?$('#time'):$('#name')).focus();return}
  const D=ds(bk.d)+' '+bk.d.getFullYear(),t=tm(bk.t)+(bk.t>=24?' (late that night)':''),mc=MACH[bk.m].name,tb=bk.w=='table',pp1=bk.p+(bk.p>1?' people':' person');
  const su=tb?`Table for ${bk.p}, ${ds(bk.d)}, ${tm(bk.t)}`:`${mc} for a party, ${ds(bk.d)}, ${tm(bk.t)}`;
  const bo=`Hello Full Tilt,\n\nPlease book ${tb?'a table for '+pp1:mc+' for our party of '+bk.p}.\n\nDate: ${D}\nTime: ${t}\n${tb?'':`For: ${bk.h} hour${bk.h>1?'s':''}\n`}People: ${bk.p}\nName: ${nm}\nPrice: ${tb?'free':'£'+bk.h*40+', tokens included'}\n\nThank you,\n${nm}`;
  $('#subj').textContent=su;$('#body').value=bo;$('#mail').href=`mailto:hello@fulltilt.example?subject=${encodeURIComponent(su)}&body=${encodeURIComponent(bo.replace(/\n/g,'\r\n'))}`;$('#copied').textContent='';show(true);$('#lt').focus({preventScroll:true});const y=$('#body');y.style.height='auto';y.style.height=y.scrollHeight+4+'px'});
$('#copy').addEventListener('click',async()=>{const s=`To: hello@fulltilt.example\nSubject: ${$('#subj').textContent}\n\n${$('#body').value}`;let ok=false;const a=document.createElement('textarea');a.value=s;a.style.cssText='position:fixed;opacity:0';$('#sheet').append(a);a.select();try{ok=document.execCommand('copy')}catch(e){}a.remove();$('#copy').focus({preventScroll:true});if(!ok)try{await navigator.clipboard.writeText(s);ok=true}catch(e){}if(!ok){$('#body').focus();$('#body').select()}$('#copied').textContent=ok?'Copied. Paste it into any email.':'Selected. Copy it from here.'});
$('#mail').addEventListener('click',()=>{setTimeout(()=>{$('#copied').textContent='If no email opened, copy it instead and send it to hello@fulltilt.example.'},700)});
/* go */
let acc=0,lt=0,slow=.016;
function resize(){VW=innerWidth;VH=innerHeight;DPR=min(2,devicePixelRatio||1);cv.width=VW*DPR;cv.height=VH*DPR;const t=VW/VH<.92;if(!LAY||!!LAY.tall!=t){init(t);setView('all')}measure();cam.init=0;camera(0)}
function tick(dt){T0+=dt;for(const e of DR)if(e.sl){const k=e.sl;if(mode!='calm'){e.sl=null;e.sv=0;continue}k.t+=dt;if(k.t<0)continue;const u=min(1,k.t/k.d),q=1-Math.pow(1-u,3),x=lerp(k.f,k.h,q);e.sv=(x-e.x)/dt;e.x=x;if(u>=1){e.sl=null;e.sv=0;sfx('clink',.4)}}
  step(dt);lampFolk(dt);for(const c of CRIT)if(c.suck)c.suck.t+=dt;CRIT=CRIT.filter(c=>!(c.suck&&c.suck.t>.55));if(BUB&&T0-BUB.t>2.6)BUB=null}
function frame(n){n/=1000;let d=min(.1,n-lt);lt=n;slow=lerp(slow,d,.03);if(slow>.03&&DPR>1&&T0>4){DPR=max(1,DPR-.5);cv.width=VW*DPR;cv.height=VH*DPR;slow=.016}acc+=d;let k=0;while(acc>1/60&&k++<4){tick(1/60);acc-=1/60}if(acc>.05)acc=0;camera(d);lean(min(d,.033));draw();requestAnimationFrame(frame)}
const boot=()=>{resize();addEventListener('resize',resize);speak(LINES.start[0]);requestAnimationFrame(n=>{lt=n/1000;frame(n)})};
Promise.race([Promise.all(['900 40px "Londrina Solid"','400 40px "Londrina Solid"','400 20px Andika'].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,1500))]).then(boot,boot);
