/* ---------- hands */
const NAMES=['Y, the growling bass','O, the long note','W, the wobble in the middle','L, the clicks and breath'];
function poke(){if(!choir.on)choir.start();if(choir.on&&choir.c.state!=='running')choir.c.resume().catch(()=>{})}
function begun(){if(S.began)return;S.began=true;document.body.classList.add('begun')}
function who(x,y){let best=-1,bd=1e9;S.L.forEach((l,i)=>{let d=1e9;l.seg.forEach(q=>{const a=l.P[q[0]],b=l.P[q[1]],vx=b.x-a.x,vy=b.y-a.y,t=clamp(((x-a.x)*vx+(y-a.y)*vy)/(vx*vx+vy*vy||1));d=Math.min(d,Math.hypot(x-a.x-vx*t,y-a.y-vy*t)-mix(a.r,b.r,t))});l.m.forEach(m=>{d=Math.min(d,Math.hypot((x-m.x)/(i===1?l.ma:m.a0),(y-m.y)/(i===1?l.mb:m.b0))<1?-20:1e9)});if(d<bd){bd=d;best=i}});return bd<60*S.s?best:-1}
function grab(i,x,y,id){
  if(S.sw||S.innTo)return false;poke();const l=S.L[i];if(S.hold[i])return false;
  S.hold[i]={id,gx:x,gy:y,x0:x,y0:y,dx:0,dy:0,up:0,vw:.42,t:performance.now(),moved:0,was:choir.awake[i]&&!S.hushed[i]};S.hushed[i]=0;S.look=[x,y];S.ord=S.ord.filter(k=>k!==i).concat(i);choir.grab(i);choir.bend(i,0,.42);begun();wake();return true}
function pull(i,dx,dy){const h=S.hold[i];if(!h)return;h.dx=dx;h.dy=dy;h.moved=Math.max(h.moved,Math.hypot(dx,dy));const c=S.L[i].c;h.up=clamp(-dy/(Math.min(c.hh*2,560*S.s+200)*.40)*12,-14,16);h.vw=clamp(.42+Math.abs(dx)/(c.hw*1.25)*.58);choir.bend(i,h.up,h.vw);wake()}
function let_(i){const h=S.hold[i];if(!h)return;S.hold[i]=null;const tap=performance.now()-h.t<230&&h.moved<9;const hush=tap&&h.was;S.hushed[i]=hush?1:0;choir.drop(i,hush);if(hush)choir.hush(i);say_(i);wake()}
function say_(i){const b=S.btn[i];b.setAttribute('aria-pressed',S.hushed[i]?'false':'true')}
function hands(){
  const c=$('#stage');
  c.addEventListener('pointerdown',e=>{if(e.button)return;const i=who(e.clientX,e.clientY);if(i<0)return;if(grab(i,e.clientX,e.clientY,e.pointerId)){e.preventDefault();try{c.setPointerCapture(e.pointerId)}catch(_){}document.body.classList.add('holding')}});
  c.addEventListener('pointermove',e=>{const i=S.hold.findIndex(h=>h&&h.id===e.pointerId);S.look=[e.clientX,e.clientY];if(i<0){if(e.pointerType==='mouse')c.style.cursor=who(e.clientX,e.clientY)>=0?'grab':'default';return}const h=S.hold[i];pull(i,e.clientX-h.x0,e.clientY-h.y0)});
  const up=e=>{const i=S.hold.findIndex(h=>h&&h.id===e.pointerId);if(i>=0){let_(i);poke()}if(!S.hold.some(Boolean))document.body.classList.remove('holding')};
  c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);c.addEventListener('contextmenu',e=>e.preventDefault());
  ['touchend','click','keydown'].forEach(n=>document.addEventListener(n,()=>{if(choir.on&&choir.c.state!=='running'&&!document.hidden)choir.c.resume().catch(()=>{})},{passive:true}));
  /* keys: Y O W L hold, arrows bend whatever is held */
  const bent=i=>{const h=S.hold[i];if(h&&h.kx!==undefined)pull(i,h.kx,h.ky)};
  const down=(i)=>{if(S.kb[i])return;const k=S.L[i].c;if(grab(i,k.cx,k.cy,'k'+i)){S.kb[i]=1;S.hold[i].kx=0;S.hold[i].ky=0;S.hold[i].t=0}};
  const rel=i=>{if(S.kb[i]){S.kb[i]=null;let_(i)}};
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;if(/INPUT|TEXTAREA/.test(e.target.tagName))return;const k=e.key.toLowerCase(),i='yowl'.indexOf(k);
    if(S.innTo)return;
    if(k.length===1&&i>=0){if(!e.repeat)down(i);return}
    if(k==='m'&&!e.repeat){$('#mute').click();return}
    const f=S.btn.indexOf(document.activeElement);
    if(f>=0&&(k===' '||k==='enter')){e.preventDefault();if(!e.repeat)down(f);return}
    if(k.startsWith('arrow')){const on=S.kb.map((v,j)=>v?j:-1).filter(j=>j>=0);if(!on.length)return;e.preventDefault();on.forEach(j=>{const h=S.hold[j],c=S.L[j].c;if(!h)return;if(k==='arrowup')h.ky-=c.hh*.07;if(k==='arrowdown')h.ky+=c.hh*.07;if(k==='arrowright')h.kx=Math.min(c.hw*1.2,h.kx+c.hw*.14);if(k==='arrowleft')h.kx=Math.max(0,h.kx-c.hw*.14);bent(j)})}
  });
  addEventListener('keyup',e=>{const k=e.key.toLowerCase(),i='yowl'.indexOf(k);if(k.length===1&&i>=0)rel(i);if(k===' '||k==='enter')S.btn.forEach((b,j)=>{if(b===document.activeElement){e.preventDefault();rel(j)}})});
  addEventListener('blur',()=>[0,1,2,3].forEach(i=>{rel(i);if(S.hold[i])let_(i)}));
  document.addEventListener('visibilitychange',()=>{if(!choir.on)return;if(document.hidden){S.hold.forEach((h,i)=>h&&let_(i));choir.c.suspend()}else choir.c.resume().then(()=>{if(choir.run)choir.play(choir.c.currentTime+.08);wake()}).catch(()=>{})});
}
/* ---------- the site changes with them */
function mark(r){$$('.rel').forEach((b,i)=>b.setAttribute('aria-pressed',i===r))}
function skin(r){
  const d=D[r],st=document.documentElement.style;['g','ink','lip','on','gum','th','pale'].forEach(k=>st.setProperty('--'+k,d[k]));
  $('#ttl').textContent=d.t;$('#by').textContent=d.by+'.';$('#desc').textContent=d.d+'.';fit();$('meta[name=theme-color]').content=d.g;$('#order').setAttribute('aria-label',`Order ${d.t} by ${d.by}`);
  $('#otitle').textContent=d.t;$('#oby').textContent=`${d.by}, ${d.n}`;mark(r);bill();requestAnimationFrame(()=>$$('.lips').forEach(b=>b.fit&&b.fit()));
}
function fit(){const t=$('#ttl'),bd=$('#board'),bs=document.body.dataset;if(!S.W)return;t.style.fontSize='';bs.tight=0;if(S.row&&S.H>=620)for(let k=1;k<4&&bd.scrollHeight>bd.clientHeight+1;k++)bs.tight=k;if(S.row){const w=$('#board').clientWidth,ws=t.scrollWidth;let f=parseFloat(getComputedStyle(t).fontSize);for(let k=0;k<14&&t.scrollWidth>w+1;k++){f*=.95;t.style.fontSize=f+'px'}}else{let f=parseFloat(getComputedStyle(t).fontSize);for(let k=0;k<14&&t.scrollWidth>t.clientWidth+1;k++){f*=.95;t.style.fontSize=f+'px'}}}
/* ---------- buttons that part like lips */
function lipsify(b){
  const lab=b.querySelector('.lab');b.insertAdjacentHTML('afterbegin','<svg aria-hidden="true"><path class="hole"/><g class="bite"></g></svg><svg aria-hidden="true" class="u"><path/><path class="sh"/></svg><svg aria-hidden="true" class="d"><path/><path class="sh"/></svg>');
  const [sv,u,d]=b.querySelectorAll('svg'),hole=sv.firstChild,bite=sv.lastChild;lab.classList.add('hi');const lo=lab.cloneNode(true);lo.className='lab lo';lo.setAttribute('aria-hidden','true');b.append(lo);
  let w=0,h=0,o=0,v=0,to=0,r=0;
  const put=()=>{const m=h/2,c=Math.min(h*.72,w*.2),x=w/2,l=o*7,g=o*h*.50,f=n=>n.toFixed(1);
    u.children[0].setAttribute('d',`M0 ${m}C${f(c*.16)} ${f(m*.38-l)} ${f(c*.6)} ${f(1-l)} ${f(c)} ${f(1-l)}L${f(x-24)} ${f(-l)}Q${f(x-10)} ${f(-l)} ${f(x)} ${f(7-l)}Q${f(x+10)} ${f(-l)} ${f(x+24)} ${f(-l)}L${f(w-c)} ${f(1-l)}C${f(w-c*.6)} ${f(1-l)} ${f(w-c*.16)} ${f(m*.38-l)} ${w} ${m}Q${f(x)} ${f(m-g)} 0 ${m}Z`);
    d.children[0].setAttribute('d',`M0 ${m}Q${f(x)} ${f(m+g)} ${w} ${m}C${f(w-c*.12)} ${f(m*1.55+l)} ${f(w-c*.7)} ${f(h+l)} ${f(w-c*1.3)} ${f(h+l)}L${f(c*1.3)} ${f(h+l)}C${f(c*.7)} ${f(h+l)} ${f(c*.12)} ${f(m*1.55+l)} 0 ${m}Z`);
    u.children[1].setAttribute('d',`M${f(c*.55)} ${f(m*.52-l)}Q${f(c*.75)} ${f(8-l)} ${f(c*1.5)} ${f(7.5-l)}`);d.children[1].setAttribute('d',`M${f(w-c*2.6)} ${f(h-8+l)}Q${f(w-c*1.1)} ${f(h-8+l)} ${f(w-c*.7)} ${f(m*1.5+l)}`);
    hole.setAttribute('d',`M3 ${m}Q${f(x)} ${f(m-g*1.1-2)} ${w-3} ${m}Q${f(x)} ${f(m+g*1.1+2)} 3 ${m}Z`);
    lab.style.transform=`translateY(${f(-g*.46)}px)`;lo.style.transform=`translateY(${f(g*.46)}px)`;bite.style.opacity=o>.02?1:0};
  b.fit=()=>{const nw=b.offsetWidth,nh=b.offsetHeight;if(!nw)return;w=nw;h=nh;const n=Math.max(5,Math.round(w/26)),tw=w*.8/n;let s='';for(let i=0;i<n;i++){const x=w*.1+i*tw,k=(x+tw/2)/w,arc=4*k*(1-k)*h*.25,q=h*(.10+.05*((i*7)%3)/2);s+=`<rect x="${x+1}" y="${h/2-arc-2}" width="${tw-2}" height="${q+2}" rx="4"/><rect x="${x+1+tw*.2}" y="${h/2+arc-q}" width="${tw-2}" height="${q+2}" rx="4"/>`}bite.innerHTML=s;put()};
  const run=()=>{v+=((to-o)*.30-v*.42);o+=v;put();r=Math.abs(v)>.002||Math.abs(to-o)>.004?requestAnimationFrame(run):(o=to,put(),0)};
  b.lip=t=>{to=t;if(calm.matches){o=to;put();return}if(!r)r=requestAnimationFrame(run)};
  b.addEventListener('pointerdown',()=>b.lip(1));['pointerup','pointerleave','pointercancel','blur'].forEach(e=>b.addEventListener(e,()=>b.lip(0)));
  b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!e.buttons)b.lip(.16)});
  b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')b.lip(1)});b.addEventListener('keyup',()=>b.lip(0));
  b.word=t=>{lab.textContent=t;lo.textContent=t;b.fit()};new ResizeObserver(b.fit).observe(b);b.fit();
}
/* ---------- links that hum */
function hum(a){
  const t=a.textContent;a.innerHTML=`<span class="sr">${t}</span><span aria-hidden="true" class="ls">${t.split(' ').map(w=>`<span class="wd">${[...w].map(c=>`<i>${c}</i>`).join('')}</span>`).join(' ')}</span><svg aria-hidden="true"><path/></svg>`;
  const L=$$('i',a),p=$('path',a);let am=0,to=0,r=0,ph=0,l=0;
  const put=()=>{const w=a.offsetWidth;if(!w)return;const x0=a.getBoundingClientRect().left;const f=x=>Math.sin(x*.052-ph)*am*4.6;let d='';for(let x=2;x<=w-2;x+=4)d+=(d?'L':'M')+x+' '+(9+f(x)).toFixed(1);p.setAttribute('d',d);if(!L.x||L.w!==w){L.x=L.map(e=>e.offsetLeft+e.offsetWidth/2);L.w=w}L.forEach((e,i)=>e.style.transform=am>.01?`translateY(${f(L.x[i]).toFixed(1)}px)`:'')};
  const run=n=>{const dt=Math.min(.03,(n-l)/1000||.016);l=n;am+=(to-am)*(1-Math.exp(-dt*(to?11:7)));ph+=dt*15;put();if(to||am>.01)r=requestAnimationFrame(run);else{am=0;put();r=0}};
  const go=v=>{to=v;choir.hum(!!v);if(calm.matches){am=v*.6;put();return}if(!r){l=performance.now();r=requestAnimationFrame(run)}};
  a.addEventListener('pointerenter',()=>go(1));a.addEventListener('pointerleave',()=>go(0));a.addEventListener('focus',()=>a.matches(':focus-visible')&&go(1));a.addEventListener('blur',()=>go(0));a.addEventListener('pointerdown',()=>go(1));new ResizeObserver(put).observe(a);
}
/* ---------- down the throat */
let from=null,pushed=0;
function open_(id,l,el){
  if(S.sw)return;S.hold.forEach((h,i)=>h&&let_(i));from=el;const p=$(id);S.innL=l;S.innTo=1;choir.inside(true);if(id==='#porder')bill();p.hidden=false;$('.scroll',p).scrollTop=0;document.body.classList.add('in');$('#stage').inert=true;$('#board').inert=true;requestAnimationFrame(()=>{p.classList.add('on');$$('.lips',p).forEach(b=>b.fit());$('h2',p).focus({preventScroll:true})});wake();if(!pushed)try{history.pushState({in:1},'');pushed=1}catch(e){}
}
function close_(pop){const p=$('.throat.on');if(!p)return;S.innTo=0;choir.inside(false);p.classList.remove('on');document.body.classList.remove('in');$('#stage').inert=false;$('#board').inert=false;setTimeout(()=>{if(!p.classList.contains('on'))p.hidden=true},260);if(from)from.focus({preventScroll:true});wake();if(pop)pushed=0}
/* ---------- the order */
const FM=[['LP',22],['Tape',9],['Download',7]],Q=[1,0,0];const gbp=n=>'£'+n;
const sum=()=>{const g=Q.reduce((a,q,i)=>a+q*FM[i][1],0),post=Q[0]+Q[1]>0?4:0;return{g,post,t:g+post}};
function bill(){
  $$('.fmt').forEach((f,i)=>{$('output',f).textContent=Q[i];$('.less',f).disabled=!Q[i];f.classList.toggle('some',Q[i]>0)});const s=sum(),any=s.g>0;
  $('#sum').textContent=any?FM.map((f,i)=>Q[i]?`${Q[i]} ${f[0]}${Q[i]>1?(i===0?'s':i===1?'s':'s'):''}`:0).filter(Boolean).join(', ')+(s.post?`, UK post £${s.post}`:', nothing to post')+`. ${gbp(s.t)} in all.`:'Nothing picked yet.';
  $('#addr').hidden=!s.post;$('#owrite').word&&$('#owrite').word(any?`Write my order, ${gbp(s.t)}`:'Write my order');$('#oerr0').textContent='';back($('#porder'));
}
function back(p){const r=$('.ready',p);if(r&&!r.hidden){r.hidden=true;$('.fill',p).hidden=false}}
const err=(id,t)=>{const e=$('#'+id);e.textContent=t;const f=e.closest('label')||e.parentNode,i=$('input,textarea',f);if(i){i.toggleAttribute('aria-invalid',!!t);if(t)i.setAttribute('aria-invalid','true')}return!!t};
function mail(p,sub,body){
  $('.fill',p).hidden=true;const r=$('.ready',p);r.hidden=false;$('.sub',r).textContent=sub;$('.body',r).textContent=body;$('.go',r).href='mailto:hello@yowl.example?subject='+encodeURIComponent(sub)+'&body='+encodeURIComponent(body);
  const c=$('.copy',r);c.word('Copy the email');c.onclick=async()=>{const t=`To: hello@yowl.example\nSubject: ${sub}\n\n${body}`;let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';r.append(a);a.select();try{ok=document.execCommand('copy')}catch(e){}a.remove()}
    c.word(ok?'Copied. Paste and send':'Select it and copy');if(!ok){const g=getSelection();g.removeAllRanges();const n=document.createRange();n.selectNodeContents($('.letter',r));g.addRange(n)}c.focus();clearTimeout(c.tm);c.tm=setTimeout(()=>c.word('Copy the email'),4000)};
  $('.scroll',p).scrollTop=0;if(choir.on&&!choir.muted)choir.glug(choir.c.currentTime+.02,.8,.8);$$('.lips',r).forEach(b=>b.fit());$('h3',r).focus({preventScroll:true});
}
function firstMonday(){const n=new Date(),f=(y,m)=>{const d=new Date(y,m,1);d.setDate(1+(8-d.getDay())%7);return d};let d=f(n.getFullYear(),n.getMonth());const td=new Date(n.getFullYear(),n.getMonth(),n.getDate());if(d<td)d=f(n.getFullYear(),n.getMonth()+1);return[d,+d===+td]}
function forms(){
  $$('.fmt').forEach((f,i)=>{const ch=d=>{Q[i]=clamp(Q[i]+d,0,20);bill()};[['.less',-1],['.more',1]].forEach(([s,d])=>{const b=$(s,f);let a,c;const stop=()=>{clearTimeout(a);clearInterval(c)};b.addEventListener('click',()=>ch(d));b.addEventListener('pointerdown',()=>{a=setTimeout(()=>c=setInterval(()=>ch(d),110),420)});['pointerup','pointerleave','pointercancel'].forEach(e=>b.addEventListener(e,stop))})});
  const v=id=>$('#'+id).value.trim();const live=(id,e,fn)=>{$('#'+id).addEventListener('blur',()=>{if($('#'+id).value)err(e,fn())});$('#'+id).addEventListener('input',()=>{if($('#'+e).textContent)err(e,fn())})};
  const c1=()=>v('oname')?'':'We need a name to put on it.',c2=()=>!sum().post||v('oaddr').length>9?'':'Write the full address, with the postcode.';live('oname','oerr1',c1);live('oaddr','oerr2',c2);
  $('#oform').addEventListener('submit',e=>{e.preventDefault();const s=sum(),d=D[S.rel];if(!s.g){$('#oerr0').textContent='Pick at least one: LP, tape or download.';$('.more').focus();return}
    const a=err('oerr1',c1()),b=err('oerr2',c2());if(a){$('#oname').focus();return}if(b){$('#oaddr').focus();return}
    mail($('#porder'),`Order: ${d.n}, ${d.t}`,`Hello Yowl,\n\nPlease send me ${d.t} by ${d.by} (${d.n}):\n\n${FM.map((f,i)=>Q[i]?`${Q[i]} x ${f[0]} at ${gbp(f[1])} = ${gbp(Q[i]*f[1])}\n`:'').join('')}${s.post?`UK post = ${gbp(4)}\n`:''}Total = ${gbp(s.t)}\n\n${s.post?`Post to:\n${v('oname')}\n${v('oaddr')}\n\n`:''}Tell me how to pay.\n\n${v('oname')}`)});
  const d1=()=>v('dname')?'':'What are you called? Bad names are fine.',d2=()=>/^(https?:\/\/)?[^\s.]+\.[^\s]{2,}$/i.test(v('dlink'))?'':v('dlink')?'That doesn’t look like a link. Something like yourband.example/demo.':'We can’t hear it without a link.',d3=()=>v('dbad')?'':'Go on. Badly.';live('dname','derr1',d1);live('dlink','derr2',d2);live('dbad','derr3',d3);
  $('#dform').addEventListener('submit',e=>{e.preventDefault();const r=[err('derr1',d1()),err('derr2',d2()),err('derr3',d3())],k=r.indexOf(true);if(k>=0){$('#'+['dname','dlink','dbad'][k]).focus();return}let u=v('dlink');if(!/^https?:/i.test(u))u='https://'+u;
    mail($('#pdemo'),`Demo: ${v('dname')}`,`Hello Yowl,\n\nWe are ${v('dname')}.\n\nListen here:\n${u}\n\nDescribed badly:\n${v('dbad')}\n\nSpeak on or after ${MON}.`)});
  $$('.again').forEach(b=>b.addEventListener('click',()=>{const p=b.closest('.throat');back(p);$('input',p).focus()}));
  const[d,now]=firstMonday();const MON=d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});$$('.mon').forEach(e=>e.textContent=now?`That is today, ${MON}.`:`The next one is ${MON}.`);
}
/* ---------- go */
function init(){
  S.g0=S.g1=hex(D[0].g);const st=$('#keys');S.btn=NAMES.map((n,i)=>{const b=document.createElement('button');b.type='button';b.className='key';b.setAttribute('aria-label',n+'. Hold Space to sing, arrows bend the note');b.tabIndex=0;st.append(b);return b});
  $$('.lips').forEach(lipsify);$$('.hum').forEach(hum);forms();skin(0);
  try{gl()}catch(e){console.warn(e);G.gl=null;const n=G.cv.cloneNode();G.cv.replaceWith(n);G.cv=n;G.c2=n.getContext('2d')}
  S.W=innerWidth;S.H=innerHeight;G.dpr=G.w=G.best();layout(true);G.size();hands();
  G.cv.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);raf=0});G.cv.addEventListener('webglcontextrestored',()=>{const o=G.cv;gl();G.size();wake()});
  let ow=innerWidth,oh=innerHeight;addEventListener('resize',()=>{if(innerWidth===ow&&Math.abs(innerHeight-oh)<90&&innerWidth<700)return;ow=innerWidth;oh=innerHeight;G.w=Math.min(G.w,G.best());layout();G.size()});
  document.fonts&&document.fonts.ready.then(()=>{layout(true);G.size();$$('.lips').forEach(b=>b.fit())});
  $$('.rel').forEach((b,i)=>b.addEventListener('click',()=>change(i)));
  $('#mute').addEventListener('click',()=>{const m=!choir.muted;choir.mute(m);$('#mute').setAttribute('aria-pressed',m);$('#mute').word(m?'Unmute':'Mute');if(!m&&!choir.on&&S.began)poke();wake()});
  $('#order').addEventListener('click',e=>open_('#porder',1,e.currentTarget));$('#demo').addEventListener('click',e=>open_('#pdemo',0,e.currentTarget));$$('.out').forEach(b=>b.addEventListener('click',()=>close_()));
  addEventListener('keydown',e=>{if(e.key==='Escape')close_()});addEventListener('popstate',()=>{pushed=0;close_(true)});
  /* on arrival they yawn once, so you can see they are alive */
  if(!calm.matches){S.L.forEach(l=>{l.m.forEach(m=>{m.o=.02;m.vo=5.5});l.P.forEach(p=>{p.vy=(Math.random()-.5)*160*S.s;p.vr=70*S.s})})}
  window.yowl={S,choir,change,G,draw,step};wake();
}
init();
