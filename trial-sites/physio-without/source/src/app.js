(()=>{
const SRC=/*SRC*/{},META=/*META*/{};
const $=s=>document.querySelector(s),el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const PI=Math.PI,rad=d=>d*PI/180,deg=r=>r*180/PI,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const words=['none','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
const FIRST=68,NEXT=52,total=n=>FIRST+(n-1)*NEXT;

/* ---------- what is treated ---------- */
const part=[[.14,'almost straight away'],[.4,'about a third of the way'],[.62,'about half way'],[.86,'most of the way there'],[2,'close to its full range']];
const J={
 neck:{name:'Neck',a:'a neck',my:'neck',key:'h',sgn:1,pos:50,neg:60,def:22,lead:'Chin towards the chest',back:'Looking up',R:350,visits:[3,5],n:4,weeks:[1,2,4,6],see:'Stiff necks, trapped-nerve pain into the arm, headaches that start in the neck.'},
 shoulder:{name:'Shoulder',a:'a shoulder',my:'shoulder',side:1,key:'s',sgn:-1,pos:170,neg:45,def:85,lead:'Lifting the arm forward',back:'Taking the arm back',R:560,ph:[[35,'close to your side'],[72,'at about waist height'],[80,'just short of shoulder height'],[102,'at shoulder height'],[145,'above the shoulder, short of overhead'],[999,'almost fully overhead']],visits:[4,6],n:5,weeks:[1,2,4,6,9],see:'Frozen shoulder, rotator cuff pain, stiffness after a fall or an operation.'},
 elbow:{name:'Elbow and wrist',a:'an elbow or wrist',my:'elbow',side:1,key:'e',sgn:-1,pos:145,neg:0,def:75,lead:'Bending the elbow',R:350,visits:[4,6],n:5,weeks:[1,2,4,7,10],see:'Tennis and golfer’s elbow, carpal tunnel, wrists that have been in plaster.'},
 back:{name:'Lower back',a:'a lower back',my:'lower back',key:'c',sgn:1,pos:80,neg:25,def:34,lead:'Bending forward',back:'Leaning back',R:590,ph:[[22,'with the hands at mid-thigh'],[46,'with the hands at the knees'],[999,'with the hands at the shins']],visits:[3,5],n:4,weeks:[1,2,3,6],see:'Sudden back pain, sciatica, backs that ache from sitting or lifting.'},
 hip:{name:'Hip',a:'a hip',my:'hip',side:1,key:'t',sgn:-1,pos:115,neg:15,def:58,lead:'Lifting the knee',back:'Taking the leg back',R:330,ph:[[30,'just off the floor'],[78,'short of hip height'],[98,'at hip height'],[999,'close to its full range']],visits:[5,7],n:6,weeks:[1,2,4,6,9,12],see:'Arthritis, pain on the outside of the hip, finding your feet after a hip replacement.'},
 knee:{name:'Knee',a:'a knee',my:'knee',side:1,key:'k',sgn:1,pos:135,neg:0,def:62,lead:'Bending the knee',R:365,visits:[5,7],n:6,weeks:[1,2,3,5,8,12],see:'Kneecap pain, ligament and meniscus injuries, recovery after a knee replacement.'},
 ankle:{name:'Ankle and foot',a:'an ankle or foot',my:'ankle',side:1,key:'a',sgn:-1,pos:20,neg:50,def:-24,lead:'Pulling the toes up',back:'Pointing the foot',R:235,visits:[3,5],n:4,weeks:[1,2,4,7],see:'Sprains that never quite settled, Achilles pain, heels that hurt in the morning.'}
};
const ids=Object.keys(J);
const lim=(j,v)=>v<0?J[j].neg:J[j].pos;
const phrase=(j,v)=>{const q=J[j],a=Math.abs(v);if(v>=0&&q.ph)return q.ph.find(p=>a<=p[0])[1];return part.find(p=>a/lim(j,v)<=p[0])[1]};
const said=(j,v)=>`${v<0?J[j].back:J[j].lead}, it stops ${phrase(j,v)}`;
const measure=(j,v)=>`${Math.abs(Math.round(v))}° of a usual ${lim(j,v)}°`;

/* ---------- the figure ---------- */
const P={};for(const k in META.pins)P[k]={x:META.pins[k][0],y:META.pins[k][1]};
const img={},shade={};
const load=Promise.all(Object.entries(SRC).map(([k,u])=>new Promise(r=>{const i=new Image;i.onload=()=>{img[k]=i;r()};i.onerror=r;i.src=u})));
const PARTS={ // image, where it turns
 upper:'sho',fore:'elb',thigh:'hip',shin:'knee',foot:'ank',pelvis:'wai',chest:'wai',head:'neck'};
const alpha={};
function bake(){
 for(const n in PARTS){
  const m=META.parts[n],pad=60,k=.5;
  const c=el('canvas',{width:(m.w+2*pad)*k,height:(m.h+2*pad)*k}),x=c.getContext('2d');
  x.shadowColor='rgba(10,24,64,1)';x.shadowBlur=15;x.shadowOffsetX=5000;x.drawImage(img[n],pad*k-5000,pad*k,m.w*k,m.h*k);
  const t=el('canvas',{width:c.width,height:c.height}),y=t.getContext('2d');
  y.shadowColor='rgba(8,18,52,1)';y.shadowBlur=3;y.shadowOffsetX=5000;y.drawImage(img[n],pad*k-5000,pad*k,m.w*k,m.h*k);
  shade[n]={soft:c,tight:t,x:m.x-pad,y:m.y-pad,w:m.w+2*pad,h:m.h+2*pad};
  const q=.25,a=el('canvas',{width:Math.ceil(m.w*q),height:Math.ceil(m.h*q)}),z=a.getContext('2d',{willReadFrequently:true});
  z.drawImage(img[n],0,0,a.width,a.height);alpha[n]={d:z.getImageData(0,0,a.width,a.height).data,w:a.width,h:a.height,q};
 }}
const rot=(p,o,f)=>{const c=Math.cos(f),s=Math.sin(f),x=p.x-o.x,y=p.y-o.y;return{x:x*c-y*s,y:x*s+y*c}};
const add=(a,b)=>({x:a.x+b.x,y:a.y+b.y});
const KEYS=['c','h','s','e','t','k','a','fs','fe','ft','fk','fa'];
function rest(j,v){
 const q={c:0,h:0,s:2,e:9,t:0,k:0,a:0,fs:-12,fe:10,ft:-14,fk:0,fa:14};
 if(!j)return q;
 if(j==='back'){q.c=v;q.h=v*.12;q.s=v+2;q.fs=v-8}
 if(j==='neck')q.h=v;
 if(j==='shoulder'){q.s=v;q.e=5}
 if(j==='elbow'){q.s=20;q.e=v}
 if(j==='hip'){q.t=v;q.k=v>0?Math.min(v*.94,98):6;q.a=v>0?-8:8;q.s=v>0?-20:4;q.fs=v>0?14:-12}
 if(j==='knee'){q.k=v;q.t=2;q.s=9;q.a=-Math.min(v,70)*.22}
 if(j==='ankle'){q.t=40;q.k=41;q.a=v;q.s=-20}
 return q}
class Fig{
 constructor(cv){this.cv=cv;this.x=cv.getContext('2d');this.cur=rest();this.vel=Object.fromEntries(KEYS.map(k=>[k,0]));this.fans={};this.j=null;this.v=0;this.k=30;this.pin={};this.t=0;this.hover=null}
 set(j,v){this.j=j;this.v=v}
 snap(){Object.assign(this.cur,rest(this.j,this.v));for(const k of KEYS)this.vel[k]=0;this.fans={[this.j]:1}}
 step(dt){
  const g=rest(this.j,this.v),act=J[this.j]?.key;let move=0;
  if(this.breathe){this.t+=dt;const b=Math.sin(this.t*1.15);if(this.j!=='back')g.c+=b*.45;if(this.j!=='neck')g.h-=b*.5;if(this.j!=='shoulder')g.s+=b*.9;g.fs+=b*.9+Math.sin(this.t*.6)*.6}
  const n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;
  for(const k of KEYS){const drag=this.drag&&k===act,K=drag?420:this.k,C=2*Math.sqrt(K)*(drag?1:k===act?.95:.62);
   for(let i=0;i<n;i++){this.vel[k]+=((g[k]-this.cur[k])*K-this.vel[k]*C)*h;this.cur[k]+=this.vel[k]*h}
   move=Math.max(move,Math.abs(this.vel[k]),Math.abs(g[k]-this.cur[k])*3)}
  for(const j of ids){const to=j===this.j?1:0,f=this.fans[j]||0;if(f!==to){const s=dt*(to?1.5:2.6);this.fans[j]=to?Math.min(1,f+s):Math.max(0,f-s);move=9}
   const p=this.pin[j]||0,pt=(j===this.j?1:0)+(this.hover===j?.5:0);this.pin[j]=p+(pt-p)*Math.min(1,dt*9)}
  return move>.05}
 pose(){
  const q=this.cur,w={},r=rad;
  const fc=r(q.c);w.wai=P.wai;w.hip=P.hip;
  w.neck=add(w.wai,rot(P.neck,P.wai,fc));w.sho=add(w.wai,rot(P.sho,P.wai,fc));
  const arm=(s,e)=>{const fu=fc+r(83.5-s),el=add(w.sho,rot(P.elb,P.sho,fu));return{fu,el,ff:fu-r(e)}};
  const leg=(t,k,a)=>{const ft=r(-t),kn=add(w.hip,rot(P.knee,P.hip,ft)),fs=ft+r(k),an=add(kn,rot(P.ank,P.knee,fs));return{ft,kn,fs,an,fo:fs-r(a)}};
  const A=arm(q.s,q.e),B=arm(q.fs,q.fe),L=leg(q.t,q.k,q.a),M=leg(q.ft,q.fk,q.fa);
  Object.assign(w,{elb:A.el,knee:L.kn,ank:L.an,felb:B.el});
  return{w,A,L,fc,fh:fc+r(q.h),list:[
   ['upper',w.sho,B.fu,1],['fore',B.el,B.ff,1],['shin',M.kn,M.fs,1],['foot',M.an,M.fo,1],['thigh',w.hip,M.ft,1],
   ['pelvis',w.wai,0],['chest',w.wai,fc],['head',w.neck,fc+r(q.h)],
   ['shin',L.kn,L.fs],['foot',L.an,L.fo],['thigh',w.hip,L.ft],['upper',w.sho,A.fu],['fore',A.el,A.ff]]}}
 fan(o,j){ // centre, resting direction
  const{w,A,L,fc}=o;
  return{neck:[w.neck,-PI/2+rad(6)+fc],shoulder:[w.sho,PI/2+fc],elbow:[w.elb,A.fu+rad(1)],back:[w.wai,-PI/2],hip:[w.hip,rad(76.4)],knee:[w.knee,rad(88.5)+L.ft],ankle:[w.ank,rad(24)+L.fs]}[j]}
 draw(o){
  const x=this.x,s=this.s;o=this.o=this.pose();
  x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,this.cv.width,this.cv.height);
  x.setTransform(s,0,0,s,this.ox,this.oy);
  for(const j of ids){const t=this.fans[j]||0;if(t<=0)continue;this.drawFan(x,o,j,1-Math.pow(1-t,3),j===this.j)}
  const put=(n,p,f,im,q,dx,dy)=>{x.save();x.translate(p.x+dx,p.y+dy);x.rotate(f);const b=P[PARTS[n]];x.drawImage(im,q.x-b.x,q.y-b.y,q.w,q.h);x.restore()};
  const dot=(p,k)=>{const r=13.5+4.5*k;x.globalAlpha=.5;x.fillStyle='#07123a';x.beginPath();x.arc(p.x+2,p.y+4,r,0,7);x.fill();x.globalAlpha=1;x.drawImage(img.pin,p.x-r,p.y-r,2*r,2*r)};
  x.globalAlpha=.30;for(const[n,p,f]of o.list)put(n,p,f,shade[n].soft,shade[n],9,17);
  for(const[n,p,f,far]of o.list){x.globalAlpha=far?.25:.42;put(n,p,f,shade[n].tight,shade[n],2,4);x.globalAlpha=1;put(n,p,f,img[far?n+'_f':n],META.parts[n],0,0);if(far&&n==='fore')dot(p,0)}
  const at={neck:'neck',back:'wai',hip:'hip',knee:'knee',ankle:'ank',shoulder:'sho',elbow:'elb'};
  for(const j in at)dot(o.w[at[j]],this.pin[j]||0);
  if(this.num&&this.fans[this.j])this.label(x,o);
  if(this.after)this.after(x,o)}
 busy(X,Y){const l=this.o.list;for(const[n,p,f]of l){const b=P[PARTS[n]],m=META.parts[n],A=alpha[n],u=rot({x:X,y:Y},p,-f),i=Math.floor((u.x+b.x-m.x)*A.q),k=Math.floor((u.y+b.y-m.y)*A.q);if(i>=0&&k>=0&&i<A.w&&k<A.h&&A.d[(k*A.w+i)*4+3]>90)return true}return false}
 label(x,o){ // find a free spot near the limb and glide there
  const j=this.j,q=J[j],[c,b]=this.fan(o,j),v=this.cur[q.key],g=q.sgn*(v<0?-1:1),a=b+q.sgn*rad(v),L=lim(j,v),R=q.R,px=this.num/this.s,txt=Math.abs(Math.round(this.v))+'°';
  x.font=`560 ${px}px Ys`;const w=x.measureText(txt).width/2+px*.12,h=px*.42;let best=null;
  for(const[kind,ro,dir,cost]of[['ip',.75*R,1,0],['iw',.75*R,-1,9],['op',R+px*.8,1,5],['ow',R+px*.8,-1,12]]){
   const half=deg((w+6)/ro);
   for(let of=0;of<52;of+=3){const at=Math.abs(v)+dir*(half*.5+of);if(kind==='ip'&&at+half>L)break;if(kind==='iw'&&at-half<0)break;if(at<-8||at>L+22)break;
    const f=b+g*rad(at),out=kind[0]==='o'?Math.abs(Math.cos(f))*(w-h):0,X=c.x+Math.cos(f)*(ro+out),Y=c.y+Math.sin(f)*(ro+out),sx=X*this.s+this.ox,sy=Y*this.s+this.oy,ww=w*this.s,hh=h*this.s;
    if(sx-ww<6||sx+ww>this.maxX||sy-hh<this.minY||sy+hh>this.cv.height-4)continue;
    let hit=false;for(let ux=-1.12;ux<1.2;ux+=.28)for(const uy of[-1.25,-.5,.5,1.25])if(!hit&&this.busy(X+ux*w,Y+uy*h))hit=true;
    if(hit)continue;const k=cost+of*.55-(this.lab?.kind===kind&&this.lab.j===j?7:0);if(!best||k<best.k)best={k,kind,X,Y,j};break}}
  if(best){const l=this.lab;if(!l||l.j!==j||calm)this.lab=best;else{l.kind=best.kind;l.X+=(best.X-l.X)*.16;l.Y+=(best.Y-l.Y)*.16}}
  const l=this.lab;if(!l||l.j!==j)return;x.globalAlpha=this.fans[j];x.fillStyle='#14264f';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,l.X+px*.1,l.Y+px*.04);x.globalAlpha=1}
 drawFan(x,o,j,t,on){
  const q=J[j],[c,b]=this.fan(o,j),v=this.cur[q.key],a=b+q.sgn*rad(v),e=b+q.sgn*rad(v<0?-q.neg:q.pos),R=q.R*(.55+.45*t);
  const sec=(p,f,col)=>{const ccw=f<p;x.beginPath();x.moveTo(c.x,c.y);x.arc(c.x,c.y,R,p,f,ccw);x.closePath();x.fillStyle=col;x.fill()};
  x.save();x.globalAlpha=t;
  x.save();x.shadowColor='rgba(12,28,70,.28)';x.shadowBlur=16*this.s;x.shadowOffsetX=5*this.s;x.shadowOffsetY=9*this.s;
  if(Math.abs(v)<lim(j,v))sec(a,e,'#efc3bb');x.restore();
  sec(b,a,'#fafcfc');
  x.strokeStyle='#14264f';x.lineWidth=Math.max(1.6,1/this.s);
  const L=v<0?q.neg:q.pos,g=q.sgn*(v<0?-1:1);
  for(let d=0;d<=L;d+=L<=60?5:10){const f=b+g*rad(d),big=d%(L<=60?10:30)===0,l=big?26:14;x.globalAlpha=t*(d<=Math.abs(v)?.75:.34);x.beginPath();x.moveTo(c.x+Math.cos(f)*(R-6),c.y+Math.sin(f)*(R-6));x.lineTo(c.x+Math.cos(f)*(R-6-l),c.y+Math.sin(f)*(R-6-l));x.stroke()}
  x.restore()}
 hit(px,py,slack=0){ // canvas px -> which joint would move
  if(!this.o)return null;const X=(px-this.ox)/this.s,Y=(py-this.oy)/this.s;
  const own={fore:'elbow',upper:'shoulder',thigh:'hip',shin:'knee',foot:'ankle',head:'neck',chest:'back'};
  const l=this.o.list;
  for(const sl of slack?[0,slack]:[0])for(let i=l.length-1;i>4;i--){const[n,p,f]=l[i];if(!own[n])continue;const b=P[PARTS[n]],m=META.parts[n],A=alpha[n];
   for(const[dx,dy]of sl?[[sl,0],[-sl,0],[0,sl],[0,-sl]]:[[0,0]]){const u=rot({x:X+dx,y:Y+dy},p,-f),ix=Math.floor((u.x+b.x-m.x)*A.q),iy=Math.floor((u.y+b.y-m.y)*A.q);
    if(ix<0||iy<0||ix>=A.w||iy>=A.h||A.d[(iy*A.w+ix)*4+3]<90)continue;
    if(n==='fore'&&u.x+b.x>815)return'shoulder';return own[n]}}
  return null}
 pivot(j){const w=this.o.w,p=w[{neck:'neck',back:'wai',hip:'hip',knee:'knee',ankle:'ank',shoulder:'sho',elbow:'elb'}[j]];return{x:p.x*this.s+this.ox,y:p.y*this.s+this.oy}}
}
const dpr=()=>Math.min(2,devicePixelRatio||1);

/* ---------- shared state ---------- */
const S={j:'shoulder',v:Object.fromEntries(ids.map(j=>[j,J[j].def])),own:{},fj:null,side:null,slots:new Set(),show:true};
const fig=new Fig($('#fig'));fig.breathe=!calm;
const minis=[],form=new Fig($('#formfig'));

/* ---------- words beside the figure ---------- */
const btn={};
for(const j of ids){const b=btn[j]=el('button',{type:'button',textContent:J[j].name});b.onclick=()=>pick(j);$('#joints').append(el('li',{},b))}
const range=$('#range');
function words1(){
 const j=S.j,q=J[j],v=S.v[j];
 for(const k of ids)btn[k].setAttribute('aria-pressed',k===j);
 $('#stop').textContent=`${said(j,v)}. ${measure(j,v)}.`;
 range.min=-q.neg;range.max=q.pos;range.value=v;range.setAttribute('aria-valuetext',`${said(j,v)}, ${Math.abs(Math.round(v))} degrees`);
 const f=x=>(x+q.neg)/(q.neg+q.pos)*100+'%',st=range.style;st.setProperty('--a',f(Math.min(0,v)));st.setProperty('--b',f(Math.max(0,v)));
 st.setProperty('--l',v<0?'var(--pink)':'#ffffff66');st.setProperty('--r',v<0?'#ffffff66':'var(--pink)');
 $('#see').textContent=q.see;
 const w=q.weeks.at(-1);$('#usual').textContent=`Usually ${words[q.visits[0]]} to ${words[q.visits[1]]} visits over about ${words[w]} weeks, £${total(q.visits[0])} to £${total(q.visits[1])} in all.`;
 $('#bookFor').textContent=`Book for ${q.a}`}
function pick(j,o={}){
 const change=j!==S.j;S.j=j;fig.k=30;fig.set(j,S.v[j]);
 if(calm&&!fig.drag){fig.snap();fig.draw()}
 words1();
 if(change){course();}
 if(S.fj&&S.fj!==j&&!o.fromForm){S.fj=j;S.side=null;fields()}
 letter()}
function setV(v){const j=S.j,q=J[j];v=clamp(Math.round(v),-q.neg,q.pos);S.v[j]=v;if(!S.own[j]){S.own[j]=true;S.show=true}fig.set(j,fig.drag?fig.v:v);if(calm&&!fig.drag){fig.snap();fig.draw()}if(S.fj!==j){S.fj=j;S.side=null}words1();later();letter()}
range.oninput=()=>{S.touched=true;setV(+range.value)};
let lt;const later=()=>{clearTimeout(lt);lt=setTimeout(()=>{course();fields()},200)};

/* ---------- hand on the figure ---------- */
const cv=fig.cv,pt=e=>{const r=cv.getBoundingClientRect(),k=cv.width/r.width;return{x:(e.clientX-r.left)*k,y:(e.clientY-r.top)*k}};
cv.addEventListener('touchstart',e=>{const p=pt(e.touches[0]);if(e.touches.length===1&&fig.hit(p.x,p.y,16))e.preventDefault()},{passive:false});
let d=null;
cv.addEventListener('pointerdown',e=>{if(e.button)return;const p=pt(e),j=fig.hit(p.x,p.y,e.pointerType==='touch'?22:6);if(!j)return;
 e.preventDefault();cv.setPointerCapture(e.pointerId);S.touched=true;if(!S.own[j]){S.own[j]=true;S.show=true}
 const c=fig.pivot(j);const live=fig.cur[J[j].key];
 S.v[j]=clamp(Math.round(live),-J[j].neg,J[j].pos);
 fig.drag=true;pick(j);fig.v=live;fig.set(j,live);d={j,raw:live,last:Math.atan2(p.y-c.y,p.x-c.x)};cv.style.cursor='grabbing'});
cv.addEventListener('pointermove',e=>{const p=pt(e);
 if(!d){const h=e.pointerType==='mouse'?fig.hit(p.x,p.y,6):null;fig.hover=h;cv.style.cursor=h?'grab':'';return}
 const c=fig.pivot(d.j),a=Math.atan2(p.y-c.y,p.x-c.x);let k=a-d.last;k=Math.atan2(Math.sin(k),Math.cos(k));d.last=a;
 if(Math.hypot(p.x-c.x,p.y-c.y)<18*fig.s)return;
 const q=J[d.j];d.raw+=q.sgn*deg(k);d.raw=clamp(d.raw,-q.neg-60,q.pos+60);
 const over=d.raw>q.pos?d.raw-q.pos:d.raw<-q.neg?d.raw+q.neg:0,v=d.raw-over+Math.sign(over)*9*(1-Math.exp(-Math.abs(over)/26));
 fig.v=v;setV(v);if(calm){fig.snap();fig.draw()}});
const drop=()=>{if(!d)return;fig.drag=false;fig.k=60;fig.set(d.j,S.v[d.j]);d=null;cv.style.cursor='';if(calm){fig.snap();fig.draw()}};
cv.addEventListener('pointerup',drop);cv.addEventListener('pointercancel',drop);cv.addEventListener('pointerleave',()=>{if(!d)fig.hover=null});

/* small words on the wall next to the figure */
let hint=0;
fig.after=(x,o)=>{const u=1/fig.s*dpr();
 if(fig.hover&&!d&&fig.hover!==S.j){const p=o.w[{neck:'neck',back:'wai',hip:'hip',knee:'knee',ankle:'ank',shoulder:'sho',elbow:'elb'}[fig.hover]];x.font=`560 ${19*u}px Ys`;x.textAlign='left';x.textBaseline='middle';x.fillStyle='#fff';x.shadowColor='#0b1d4a';x.shadowBlur=5*dpr();x.fillText(J[fig.hover].name,p.x+26,p.y);x.shadowBlur=0;x.shadowColor='#0000'}
 const to=(!S.touched&&S.j==='shoulder'&&fig.t>2.2)?1:0;hint+=(to-hint)*(to?.05:.2);
 if(hint>.02){const f=o.A.ff,h=add(o.w.elb,{x:Math.cos(f)*228,y:Math.sin(f)*228});x.globalAlpha=hint;x.fillStyle='#14264f';x.font=`520 ${18*u}px Ys`;x.textAlign='right';x.textBaseline='top';x.fillText('take my hand',h.x,h.y+80);x.globalAlpha=1}};

function lay(){
 const k=dpr(),r=$('#stage').getBoundingClientRect(),W=r.width,H=r.height;cv.width=W*k;cv.height=H*k;
 let h,sx,foot;
 if(innerWidth>=1180){const left=$('.treat').getBoundingClientRect().left-r.left;foot=H-46;h=Math.min(H*.775,W*.6);const s=h/1482;sx=Math.min(W*.5,left-34-690*s);sx=Math.max(sx,W*.4)}
 else if(innerWidth>=700){foot=H-30;h=Math.min(H*.76,W*1.15);sx=Math.min(W*.42,W-20-690*h/1482)}
 else{foot=H-18;h=Math.min(H*.785,W*1.12);sx=W*.5-250*h/1482}
 const s=h/1482;fig.s=s*k;fig.ox=(sx-318*s)*k;fig.oy=(foot-1502*s)*k;fig.num=(innerWidth<700?27:38)*k;fig.minY=(innerWidth>=1180?14:4)*k;fig.maxX=(innerWidth>=1180?$('.treat').getBoundingClientRect().left-r.left-14:W-8)*k;
 if(calm)fig.draw()}

/* ---------- a course of visits ---------- */
const VIEW={shoulder:[190,-340,830,1120,'b'],neck:[60,-120,640,640,'b'],elbow:[170,-10,860,1170,'b'],back:[130,-40,980,1240,'b'],hip:[70,380,900,1140,'t'],knee:[-190,520,760,1000,'t'],ankle:[120,850,720,700,'t']};
function frame(f,j){const c=f.cv,k=dpr(),w=c.clientWidth,h=c.clientHeight;if(!w)return false;if(c.width!==Math.round(w*k)||c.height!==Math.round(h*k)){c.width=Math.round(w*k);c.height=Math.round(h*k)}
 const[a,b,vw,vh]=VIEW[j],s=Math.min(w/vw,h/vh)*k;f.s=s;f.ox=(f.left?0:(w*k-vw*s)/2)-a*s;f.oy=(h*k-vh*s)-b*s;f.view=j;return true}
function small(f){f.draw();const[a,b,vw,vh,e]=VIEW[f.view],x=f.x,s=f.s;x.setTransform(1,0,0,1,0,0);const H=f.cv.height,y0=b*s+f.oy,h=vh*s*(e==='b'?.3:.17);
 const g=e==='b'?x.createLinearGradient(0,H-h,0,H):x.createLinearGradient(0,y0+h,0,y0);g.addColorStop(0,'#0000');g.addColorStop(1,'#000');x.globalCompositeOperation='destination-out';x.fillStyle=g;e==='b'?x.fillRect(0,H-h,f.cv.width,h+1):x.fillRect(0,0,f.cv.width,y0+h);x.globalCompositeOperation='source-over'}
const sel=el('select',{ariaLabel:'Which part'});for(const j of ids)sel.append(el('option',{value:j,textContent:J[j].a}));sel.onchange=()=>pick(sel.value);
const sizer=el('span',{style:'position:absolute;left:0;top:0;pointer-events:none;visibility:hidden;white-space:nowrap;font-weight:560'});sizer.setAttribute('aria-hidden','true');
const tail=el('span');$('#courseline').append('For ',sel,' ',tail,sizer);
const row=$('#row');
function course(){
 const j=S.j,q=J[j],n=q.n,v0=S.v[j];sel.value=j;sizer.textContent=q.a;sel.style.width=sizer.offsetWidth+30+'px';
 tail.textContent=`most people come ${words[n]} times over ${words[q.weeks[n-1]]} weeks. `;tail.append(el('span',{style:'white-space:nowrap',textContent:`That is £${total(n)} in all.`}));
 while(row.children.length>n){row.lastChild.remove();minis.pop()}
 while(row.children.length<n){const c=el('canvas');c.setAttribute('aria-hidden','true');row.append(el('li',{},c,el('div')));const f=new Fig(c);f.left=true;minis.push(f)}
 const L=lim(j,v0),a0=Math.abs(v0),end=Math.max(a0,L*.95),sg=v0<0?-1:1;
 minis.forEach((f,i)=>{const u=i/(n-1),v=sg*(a0+(end-a0)*(1-Math.pow(1-u,1.55)));f.set(j,v);f.k=22-i*1.6;
  row.dataset.n=n;row.children[i].lastChild.replaceChildren(el('b',{textContent:`Visit ${i+1}`}),el('span',{textContent:`Week ${q.weeks[i]}`}),el('span',{textContent:`£${total(i+1)}`+(i?' ':'')},...(i?[el('i',{textContent:'so far'})]:[])))});
 wake()}
let rowOn=false,rowRun=false;
function wake(){if(rowRun)return;rowRun=true;let last=0;requestAnimationFrame(function t(n){if(!ready){rowRun=false;return}
 const dt=last?Math.min(.05,(n-last)/1000):.016;last=n;let go=false;
 for(const f of minis){if(!frame(f,f.j))continue;if(calm)f.snap();else if(rowOn)go=f.step(dt)||go;small(f)}
 if(go)requestAnimationFrame(t);else rowRun=false})}
new IntersectionObserver(e=>{rowOn=e[0].isIntersecting;if(rowOn)wake()},{threshold:.15}).observe(row);

/* ---------- booking ---------- */
const chip=(type,name,value,text,label)=>{const i=el('input',{type,name,value});if(label)i.setAttribute('aria-label',label);const l=el('label',{className:'chip'},i,el('span',{textContent:text}));l.i=i;return l};
const fj={};
for(const j of[...ids,'other']){const c=fj[j]=chip('radio','joint',j,j==='other'?'Something else':J[j].name);c.i.onchange=()=>{S.fj=j;S.side=null;if(j!=='other')pick(j,{fromForm:1});fields();letter()};$('#fJoint').append(c)}
const fs={};for(const s of['left','right','both']){const c=fs[s]=chip('radio','side',s,s[0].toUpperCase()+s.slice(1));c.i.onchange=()=>{S.side=s;letter()};$('#fSide').append(c)}
function fields(){const j=S.fj,q=J[j];for(const k in fj)fj[k].i.checked=k===j;$('#fSideW').hidden=!q?.side;for(const s in fs)fs[s].i.checked=S.side===s;
 const w=$('#fShowWrap');$('#noteL').textContent=j==='other'?'What is it?':'Anything I should know ';$('#noteS').hidden=j==='other';const own=q&&S.own[j];w.hidden=!own;$('#fGo').hidden=!q||!!own;$('#fGo a').textContent=q?`Show me on the figure how far the ${q.my} moves`:'';if(!own)return;$('#fShow').checked=S.show;$('#fShowT').textContent=`Add what the figure shows. ${said(j,S.v[j])}. ${measure(j,S.v[j])}.`;
 form.set(j,S.v[j]);requestAnimationFrame(()=>{if(ready&&frame(form,j)){form.snap();small(form)}})}
$('#fShow').onchange=e=>{S.show=e.target.checked;letter()};
$('#bookFor').addEventListener('click',()=>{S.fj=S.j;fields();letter()});

const days=[];{const t=new Date;t.setHours(12,0,0,0);while(days.length<8){t.setDate(t.getDate()+1);const w=t.getDay(),m=t.getMonth(),x=t.getDate();if(![1,2,4,5].includes(w)||(m===11&&x>23)||(m===0&&x===1))continue;days.push(new Date(t))}}
const parts=[['Morning','morning'],['Midday','midday'],['After 3','after 3 pm']];
days.forEach((t,i)=>{const long=t.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}).replace(',',''),col=el('div',{className:'day'},el('p',{},el('b',{textContent:t.toLocaleDateString('en-GB',{weekday:'short'})}),el('span',{textContent:t.toLocaleDateString('en-GB',{day:'numeric',month:'short'})})));
 parts.forEach((p,k)=>{if(t.getDay()===5&&k)return;const c=chip('checkbox','when',`${i}${k}`,p[0],`${long}, ${p[1]}`);c.i.onchange=()=>{const y=i*10+k;c.i.checked?S.slots.add(y):S.slots.delete(y);letter()};col.append(c)});$('#when').append(col)});
const name=$('#fName'),note=$('#fNote');name.oninput=()=>{if(name.value.trim()){$('#nameErr').hidden=true;name.removeAttribute('aria-invalid')}letter()};note.oninput=letter;
$('#form').onsubmit=e=>e.preventDefault();

function compose(){
 const q=J[S.fj],side=q?.side&&S.side?S.side:null,what=q?(side==='both'?`both ${q.my==='elbow'?'elbows':q.my+'s'}`:`${side?side+' ':''}${q.my}`):null;
 const sub=what?`First appointment: ${what}`:'First appointment';
 const b=['Hello Judith,','','I would like to book a first appointment (50 minutes, £68).'];
 if(what){b.push('',side==='both'?`It is ${what}.`:`It is my ${what}.`);if(S.show&&S.own[S.fj])b[b.length-1]+=` ${said(S.fj,S.v[S.fj])} (${measure(S.fj,S.v[S.fj])}).`}
 const s=[...S.slots].sort((a,b)=>a-b);
 if(s.length){b.push('',s.length>1?'I could come at any of these times:':'I could come at this time:');for(const y of s){const t=days[Math.floor(y/10)];b.push(`${t.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}).replace(',','')}, ${parts[y%10][1]}`)}}
 else b.push('','I am flexible about the time. Please suggest one.');
 if(note.value.trim())b.push('',note.value.trim());
 b.push('','Thank you,');return{sub,b}}
function letter(){const{sub,b}=compose(),n=name.value.trim();$('#lSub').textContent=sub;const L=$('#lBody');L.textContent=b.join('\n')+'\n';L.append(n||el('mark',{textContent:'your name'}));
 $('#open').href=`mailto:hello@physio.example?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent([...b,n].join('\r\n'))}`;
 const st=$('#status');if(st.classList.contains('ok')){st.classList.remove('ok');st.textContent='Nothing is sent from this page. You read the draft and send it yourself.'}}
const named=()=>{if(name.value.trim())return true;$('#nameErr').hidden=false;name.setAttribute('aria-invalid','true');name.focus();name.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'});return false};
const tell=t=>{const s=$('#status');s.classList.add('ok');s.textContent=t};
$('#open').onclick=e=>{if(!named())return e.preventDefault();tell('Your draft should now be open in your mail app. Read it and press send there. If nothing opened, copy the text and send it to hello@physio.example.')};
$('#copy').onclick=async()=>{if(!named())return;const{sub,b}=compose(),t=`To: hello@physio.example\nSubject: ${sub}\n\n${[...b,name.value.trim()].join('\n')}`;let ok=false;
 try{await navigator.clipboard.writeText(t);ok=true}catch{const a=el('textarea',{value:t,style:'position:fixed;top:0;left:0;opacity:0'});document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{}a.remove();$('#copy').focus({preventScroll:true})}
 if(ok)tell('Copied. Paste it into an email to hello@physio.example and send it from there.');
 else{const r=document.createRange();r.selectNodeContents($('.letter'));const g=getSelection();g.removeAllRanges();g.addRange(r);tell('Your browser would not copy it for me. The draft is selected, so you can copy it yourself.')}};

/* ---------- start ---------- */
let ready=false,seen=true;
words1();course();fields();letter();
Promise.all([load,document.fonts.load('560 30px Ys').catch(()=>{})]).then(()=>{
 bake();ready=true;lay();course();fields();
 fig.set(calm?S.j:null,S.v[S.j]);if(calm){fig.snap();fig.draw()}
 else{fig.draw();setTimeout(()=>{if(!S.touched&&!fig.j){fig.k=5.5;fig.set(S.j,S.v[S.j])}},650);
  let last=0;const loop=n=>{const dt=last?Math.min(.05,(n-last)/1000):.016;last=n;if(seen){fig.step(dt);fig.draw()}requestAnimationFrame(loop)};requestAnimationFrame(loop)}
 new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(cv);
 let w=0;new ResizeObserver(()=>{const r=$('#stage').getBoundingClientRect(),k=r.width+'x'+r.height;if(k!==w){w=k;lay();course();fields()}}).observe($('#stage'));
});
})();
