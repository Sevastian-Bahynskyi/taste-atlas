const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,sm=t=>{t=clamp(t);return t*t*(3-2*t)};
const D=[
 {n:'YOWL 021',by:'Mother Ditch',t:'Teeth for Rent',d:'Slow, filthy gospel',g:'#d3cc6a',ink:'#2c0a07',lip:'#8c1a20',on:'#fff0d6',gum:'#c8453f',th:'#1b0506',pale:'#ffe6c4'},
 {n:'YOWL 022',by:'Pim Lund',t:'Soft Municipal',d:'Tender organ songs',g:'#cbbcf0',ink:'#2a0838',lip:'#b80a37',on:'#fff3ee',gum:'#e0315a',th:'#2a0112',pale:'#ffe3ec'},
 {n:'YOWL 023',by:'The Ankle Choir',t:'Everybody’s Stairs',d:'Frantic rounds',g:'#f0532f',ink:'#0d1033',lip:'#17348f',on:'#fff6dc',gum:'#2a55c4',th:'#040a24',pale:'#fdeec4'},
 {n:'YOWL 024',by:'Dr Velvet Crisis',t:'Jelly Weather',d:'Seasick dance music',g:'#35b3a6',ink:'#032422',lip:'#a10d4c',on:'#fff0f0',gum:'#e0487c',th:'#24001c',pale:'#ffdfe6'}];
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const choir=new Choir();
const S={rel:0,W:0,H:0,s:1,row:true,L:[],hold:[null,null,null,null],began:false,ph:[0,1.7,3.1,4.4],rip:[0,0,0,0],amp:[0,0,0,0],look:[0,0],sw:null,inn:0,innTo:0,innL:1,t:0,flood:9e3,drops:[],hushed:[0,0,0,0],kb:[null,null,null,null],ord:[1,0,2,3]};
/* ---------- the four skeletons, in cell units, -1..1 */
const SK=[
 {R:.185,p:[[0,1,1],[0,.62,.97],[0,.27,1.1],[0,-.08,1.34],[-.40,-.40,1],[-.76,-.72,.95],[-1,-1,1.04],[.40,-.40,1],[.76,-.72,.95],[1,-1,1.04]],ch:[[[0,1,2,3,4,5,6],1],[[3,7,8,9],-1]]},
 {R:.17,ring:14},
 {R:.122,p:[[-1,-1,1.12],[-.80,0,1],[-.56,.93,1.16],[-.27,.02,.98],[0,-.78,1.22],[.27,.02,.98],[.56,.93,1.16],[.80,0,1],[1,-1,1.12]],ch:[[[0,1,2],1],[[4,3,2],-1],[[4,5,6],1],[[8,7,6],-1]]},
 {R:.17,p:[[-1,-1,1.06],[-1,-.48,.98],[-1,.02,1],[-1,.52,1.12],[-.86,.92,1.3],[-.2,1,1.36],[.45,1,1.34],[1,1,1.12]],ch:[[[0,1,2,3,4,5,6,7],1]]}];
const EYR=[
 [[[5,.42],[8,.36]],[[1,.44],[-1,.52]],[[0,.50],[4,.66],[8,.46]],[[0,.46],[1,.34]]],
 [[[5,.56]],[[0,.72]],[[0,.56],[8,.56]],[[0,.60]]],
 [[[6,.46],[9,.46]],[[1,.46],[-1,.46]],[[4,.78]],[[0,.52]]],
 [[[5,.46],[8,.30],[9,.38]],[[1,.50],[2,.28],[-1,.36],[-2,.44]],[[0,.52],[3,.40],[4,.58],[8,.42]],[[0,.50],[1,.30],[2,.40]]]];
let EY=EYR[0];
const spec_=r=>{EY=EYR[r];S.L.forEach((l,i)=>l.eyes=EY[i].map(()=>({lid:.9,x:0,y:0})))};
function layout(first){
  const W=S.W=innerWidth,H=S.H=innerHeight;const row=S.row=W/H>1.12;const b=$('#board');
  document.body.dataset.row=row?1:0;document.body.dataset.low=row&&H<620?1:0;
  let cells;
  if(row){const low=H<620,LW=low?W-226:W,w=low?[1,1.2,1.35,.95]:W<1200?[1,1.15,1.3,1.5]:W<1400?[1,1.2,1.32,1.38]:[1,1.22,1.36,1.24],sum=w.reduce((a,c)=>a+c);let x=0;cells=w.map(q=>{const cw=q/sum*LW;const c={cx:x+cw/2,cy:H/2,hw:cw/2,hh:H/2};x+=cw;return c});
    S.s=Math.min(cells[0].hw*2/300,H/760)}
  else{const bh=b.offsetHeight||200;const h=H-bh+8,a=.48*W;const y0=h*.5;cells=[{cx:a/2,cy:y0/2,hw:a/2,hh:y0/2},{cx:a+(W-a)/2,cy:y0/2,hw:(W-a)/2,hh:y0/2},{cx:.57*W/2,cy:y0+(h-y0)/2,hw:.57*W/2,hh:(h-y0)/2},{cx:.57*W+.43*W/2,cy:y0+(h-y0)/2,hw:.43*W/2,hh:(h-y0)/2}];
    S.s=Math.min(W/2/270,h/2/470)}
  S.s=clamp(S.s,.42,2.4);
  cells.forEach((c,i)=>{const k=SK[i];let l=S.L[i];if(!l)l=S.L[i]={i,P:[],m:i===2?[{},{}]:[{}],eyes:EY[i].map(()=>({lid:.5,x:0,y:0}))};
    l.c=c;l.R=Math.min(k.R*c.hw*2,c.hh*.30);
    if(k.ring){l.n=k.ring;l.A=l.A||{v:1,s:0};l.sz={A:c.hw*1.0,B:c.hh*1.0};
      const a0=c.hw*.60,b0=Math.max(c.hh-c.hw*.66,c.hw*.4);l.m[0].a0=a0;l.m[0].b0=b0;
      const h=l.n/2;l.seg=[];for(let j=0;j<l.n;j++)l.seg.push([j,(j+1)%l.n]);
      l.rest=null;}
    else{
      l.rest=k.p.map(q=>{const r=l.R*q[2];return{x:c.cx+q[0]*(c.hw*1.01-r),y:c.cy+q[1]*(c.hh*1.01-r),r}});l.n=l.rest.length;
      l.seg=[];k.ch.forEach(([ids,sd],ci)=>{let u=ci&&i===0?l.uJ:0;for(let j=0;j<ids.length-1;j++){const a=l.rest[ids[j]],b2=l.rest[ids[j+1]],d=Math.hypot(a.x-b2.x,a.y-b2.y);if(ids[j]===3&&!ci)l.uJ=u;
        l.seg.push([ids[j],ids[j+1],u,u+d,sd,j===0&&(!ci||i===2)?-3:0,j===ids.length-2?4:1]);u+=d}});
      const M=l.m;if(i===0){M[0].a0=c.hw*.60;M[0].b0=Math.min(c.hw*.86,c.hh*.5)}if(i===2)M.forEach(m=>{m.a0=c.hw*.25;m.b0=Math.min(c.hw*.44,c.hh*.42)});if(i===3){M[0].a0=c.hw*.62;M[0].b0=Math.min(c.hw*.36,c.hh*.3)}
    }
    l.m.forEach(m=>{if(m.o===undefined){m.o=rest(i);m.vo=0;m.w=.4;m.vw=0}});
    if(first||l.P.length!==l.n){target(l,0);l.P=l.T.map(q=>({x:q.x,y:q.y,r:q.r,vx:0,vy:0,vr:0}))}
    const bt=S.btn&&S.btn[i];if(bt)Object.assign(bt.style,{left:c.cx-c.hw+'px',top:c.cy-c.hh+'px',width:c.hw*2+'px',height:c.hh*2+'px'});
  });
  if(row){const l=S.L[3],x=l.c.cx-l.c.hw+l.R*2.16+24*S.s,foot=l.R*2.9,z=clamp(Math.min(W/1536,H/864),1,2);b.style.cssText=H<620?`left:${W-214}px;right:max(12px,env(safe-area-inset-right));top:0;bottom:0`:`--z:${z.toFixed(3)};left:${x/z|0}px;right:${Math.max(16,W*.012)/z|0}px;top:0;bottom:${foot/z|0}px`}else b.style.cssText='';
  {const w=$('#how'),l=S.L[3],c=l.c;if(row){w.style.cssText=`left:${b.offsetLeft}px;top:${H-l.R*2.9-52}px;width:${b.offsetWidth}px`}else w.style.cssText=`left:${c.cx-c.hw+l.R*2.3}px;right:12px;top:${c.cy-c.hh*.62}px`}
  const o=S.L[1].c,g=$('#grab');g.style.left=o.cx+'px';g.style.top=o.cy-o.hh*(S.row?H<620?.2:.10:-.03)+'px';g.style.setProperty('--k',o.hw/190);fit();
  wake();
}
const rest=i=>[.52,.86,.55,.62][i];
function target(l,dt){
  const c=l.c,i=l.i,amp=S.amp[i],h=S.hold[i],ph=S.ph[i];const m0=l.m[0];
  let T;
  if(i===1){
    const z=S.oz||{k:1,mx:1};const A=l.sz.A*z.k*(1+.02*amp),B=l.sz.B*z.k*(1+.012*amp)*(z.shut?mix(1,Math.min(1,l.sz.A/l.sz.B*1.12),z.shut):1);
    let a=mouthA(l,m0)*z.k,b=mouthB(l,m0)*z.k;if(z.big){a=mix(a,l.sz.A*.86,z.big);b=mix(b,l.sz.B*.90,z.big)}if(z.shut!==undefined){a=mix(a,A*.54,z.shut);b=mix(b,A*mix(.42,.20,z.shut),z.shut)}
    l.ma=a;l.mb=b;T=[];const lw=clamp(a*.2,4*S.s,30*S.s)*.7;const thin=8*S.s*z.k;let u=0,px,py;
    for(let j=0;j<l.n;j++){const th=Math.PI/2+(j+.5)/l.n*Math.PI*2,co=Math.cos(th),si=Math.sin(th);const q=z.k<.4?1:.86;
      const ox=A*Math.sign(co)*Math.abs(co)**q,oy=B*Math.sign(si)*Math.abs(si)**q,ix=(a+lw)*co,iy=(b+lw)*si;
      let r=Math.max(Math.min(Math.hypot(ox-ix,oy-iy)/2,A*.80),thin);const sac=si>.2?1+.16*amp*si:1;const g=z.gulp?z.gulp*Math.exp(-(((si+1)/2-z.gp)**2)*22):0;
      const dl=Math.hypot(ox-ix,oy-iy)||1,f=Math.min(1,r/dl);T.push({x:c.cx+ox+(ix-ox)*f+co*g*18*S.s,y:c.cy+oy+(iy-oy)*f,r:r*(sac+g*.35)})}
    /* seam at the bottom, hair runs up both sides */
    const h2=l.n/2;let acc=0;const us=[0];for(let j=1;j<=h2;j++){acc+=Math.hypot(T[j].x-T[j-1].x,T[j].y-T[j-1].y);us.push(acc)}
    if(!l.us||!dt||l.usW!==c.hh){l.us=us;l.usW=c.hh}
    l.seg.forEach((s,j)=>{const f=j<h2-1?[l.us[j]+40,l.us[j+1]+40,1]:j===h2-1?[l.us[j]+40,l.us[j]+40+(l.us[1]||0)*.01,1]:j===l.n-1?[40,40,-1]:[l.us[l.n-1-j]+40,l.us[l.n-2-j]+40,-1];s[2]=f[0];s[3]=f[1];s[4]=f[2]===1?1:1;s[5]=0;s[6]=1});
  }else T=l.rest.map(q=>({x:q.x,y:q.y,r:q.r}));
  const beat=amp*S.s;
  T.forEach((q,j)=>{
    if(!S.sw){q.x+=Math.sin(ph*2.1+j*.9+q.y*.004)*beat*7;q.y+=Math.cos(ph*1.7+j*1.3)*beat*5}
    const near=l.m.reduce((s,m)=>Math.max(s,m.x===undefined?0:Math.exp(-((q.x-m.x)**2+(q.y-m.y-m.b0*.5)**2)/(2*(l.R*2.1)**2))),0);
    if(i!==1)q.r*=1+amp*(.34*near-.03)+(S.sw&&S.sw.b?0:0);
    if(i===2&&!S.sw)q.x+=Math.sin(ph*3.4+j*1.2)*amp*c.hw*.055;
  });
  if(h){const lx=c.hw*1.1,ly=c.hh*.62;const dx=lx*Math.tanh(h.dx/lx),dy=ly*Math.tanh(h.dy/ly),sg=Math.max(c.hw*1.0,c.hh*.42),wide=Math.min(1,Math.abs(h.dx)/(c.hw*.9));
    T.forEach(q=>{const w=Math.exp(-((q.x-h.gx)**2+(q.y-h.gy)**2)/(2*sg*sg));q.x+=dx*w;q.y+=dy*(w*.85+.15);q.x+=(q.x-c.cx)*wide*.20;q.r*=1+.10*wide*w-(.16*Math.abs(dy)/ly)*(1-w)+.10*w})}
  l.T=T;return T;
}
const mouthA=(l,m)=>m.a0*(l.i===1?.72+.30*m.w:.56+.46*m.w),mouthB=(l,m)=>m.b0*(l.i===1?.10+.80*m.o:Math.max(.045,m.o*.96))*(1+(S.hold[l.i]?clamp(S.hold[l.i].up/12,-.3,1)*.22:0));
/* ---------- time */
let raf=0,last=0;
const G={dpr:1};
G.set=d=>{if(Math.abs(d-G.dpr)>.01){G.dpr=d;G.size()}};
G.best=()=>{const d=devicePixelRatio||1;return Math.min(d,2,Math.max(1,Math.sqrt(2.6e6/(S.W*S.H))))};
/* at rest, one frame at full sharpness */
G.rest=()=>{clearTimeout(G.tm);G.tm=setTimeout(()=>{if(raf||!G.gl)return;G.set(Math.min(devicePixelRatio||1,2));draw()},160)};
function wake(){clearTimeout(G.tm);if(G.w)G.set(G.w);if(!raf){last=0;raf=requestAnimationFrame(loop)}}
function loop(now){
  raf=0;const dt=last?Math.min(.14,(now-last)/1000):.016;last=now;let busy=0;for(let k=Math.max(1,Math.ceil(dt/.02)),j=0;j<k;j++)busy=step(dt/k);draw();if(now-loop.f<400)perf(now-loop.f);loop.f=now;if(busy)raf=requestAnimationFrame(loop);else{last=0;G.rest()}
}
let pa=16,pn=0;function perf(d){if(d<5||d>120)return;pa+=(Math.min(d,50)-pa)*.03;if(++pn>90&&pa>25&&G.w>.75){G.w=Math.max(.7,G.w*.84);G.set(G.w);pn=0;pa=16}}
const REF=[.19,.20,.24,.22];
function step(dt){
  let e=0;S.t+=dt;const sw=S.sw;if(sw)e+=swallow(sw,dt);
  for(let i=0;i<4;i++){
    const l=S.L[i],h=S.hold[i];const raw=choir.level(i)/REF[i];const tv=raw<.02?0:clamp(raw**.8);S.amp[i]+=(tv-S.amp[i])*(1-Math.exp(-dt/(tv>S.amp[i]?.022:.085)));if(S.amp[i]<.006)S.amp[i]=0;const amp=S.amp[i];
    const sh=choir.frame(i);if(amp>0){S.ph[i]+=dt*(.5+amp*2.6);S.rip[i]+=dt*(.3+amp*3.4);e+=1}
    /* mouths */
    l.m.forEach((m,k)=>{
      let o,w;if(h){o=.50+.42*h.vw+.12*amp;w=.12+h.vw*1.0}
      else if(S.hushed[i]){o=.0;w=.35}
      else if(choir.on&&!choir.muted&&choir.awake[i]){const lv=i===2&&l.m.length>1?clamp(amp*(1+.75*Math.sin(S.ph[i]*4.2+k*Math.PI))):amp;o=.06+sh.open*clamp(lv*1.15+(amp>0?.12:0));w=sh.wide}
      else{o=choir.muted?.0:rest(i);w=.45}
      if(i===1&&!S.began)o=.9;
      if(m.cough){o=1.1;w=1}
      const K=h?260:210,C=h?20:17;m.vo+=((o-m.o)*K-m.vo*C)*dt;m.o+=m.vo*dt;m.vw+=((w-m.w)*150-m.vw*20)*dt;m.w+=m.vw*dt;m.o=Math.max(0,m.o);e+=Math.abs(m.vo)>.004||Math.abs(o-m.o)>.003||Math.abs(m.vw)>.004?1:0;
    });
    /* flesh */
    const T=target(l,dt);if(!(sw&&sw.own[i])){const[k,c]=h?[380,26]:[[130,10],[95,14],[400,17],[115,6.6]][S.rel];l.P.forEach((p,j)=>{const q=T[j],kk=k*(1-.25*((j*37%10)/10));
      p.vx+=((q.x-p.x)*kk-p.vx*c)*dt;p.vy+=((q.y-p.y)*kk-p.vy*c)*dt;p.vr+=((q.r-p.r)*220-p.vr*17)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r=Math.max(.5,p.r+p.vr*dt);
      if(Math.abs(p.vx)+Math.abs(p.vy)>1.2||Math.abs(q.x-p.x)+Math.abs(q.y-p.y)>.6||Math.abs(p.vr)>1)e++;})}
    /* eyes: they look at the hand, but only while there is breath in them */
    const on=amp>0||h;l.eyes.forEach((y,k)=>{let lid=h?1.08:S.hushed[i]||choir.muted?0:choir.on&&choir.awake[i]?clamp(.94-(i===1?.45:.2)*amp*(i===3?0:1),.3,1):.56;
      if(on&&!h){y.nb=(y.nb||S.t+1+Math.random()*4);if(S.t>y.nb){lid=-.1;if(S.t>y.nb+.1)y.nb=S.t+2+Math.random()*5}}
      if(sw&&!sw.b)lid=1.15;const d=lid-y.lid;y.lid+=d*(1-Math.exp(-dt*(lid<0?40:16)));if(Math.abs(d)>.01)e++;
      if(on||sw){const q=eyePos(l,k),a=sw&&!sw.b?[S.L[1].c.cx-q.x,S.L[1].c.cy-q.y]:[S.look[0]-q.x,S.look[1]-q.y],n=Math.hypot(...a)||1,r=Math.min(1,n/(160*S.s));y.x+=(a[0]/n*r-y.x)*(1-Math.exp(-dt*12));y.y+=(a[1]/n*r-y.y)*(1-Math.exp(-dt*12))}});
    if(h&&amp>.85&&Math.random()<dt*5)spit(l,1);
  }
  const di=S.innTo-S.inn;if(Math.abs(di)>.0005){S.inV=(S.inV||0)+((di)*(calm.matches?900:120)-(S.inV||0)*(calm.matches?60:20))*dt;S.inn+=S.inV*dt;e++}else{S.inn=S.innTo;S.inV=0}
  S.drops=S.drops.filter(d=>{d.vy+=1500*S.s*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;return d.y<S.H+60});e+=S.drops.length;
  if(S.fl){S.flood+=S.fl*dt;S.fl*=1+dt*2.5;if(S.flood>Math.hypot(S.W,S.H)*1.1){S.fl=0;S.flood=9e3}e++}
  return e>0||S.hold.some(Boolean);
}
function mouthPos(l,k){const P=l.P,i=l.i;let x,y,a=0;
  if(i===0){x=P[3].x*.8+P[2].x*.2;y=P[3].y*.86+P[2].y*.14}
  else if(i===1){x=y=0;P.forEach(p=>{x+=p.x;y+=p.y});x/=P.length;y/=P.length}
  else if(i===2){const j=k?6:2;x=P[j].x*.72+(P[j-1].x+P[j+1].x)*.14;y=P[j].y*.72+(P[j-1].y+P[j+1].y)*.14}
  else{x=(P[4].x+P[5].x+P[6].x+P[7].x)/4;y=(P[5].y+P[6].y)/2-l.R*.1;a=Math.atan2(P[7].y-P[4].y,P[7].x-P[4].x)*.6-.06}
  return[x,y,a]}
function eyePos(l,k){const[j]=EY[l.i][k],P=l.P;if(l.i===1){const n=P.length/2,a=P[Math.round(n+(j>0?j-1:j<0?j:0))],b=P[n-1];if(!j)return{x:(P[n].x+b.x)/2,y:(P[n].y+b.y)/2};return{x:a.x,y:a.y}}
  const p=P[j];if(l.i===3)return{x:p.x+(k?k>1?-.35:.28:-.18)*l.R,y:p.y+(k?-.9:.1)*l.R};if(l.i===2&&k!==1)return{x:p.x,y:p.y+l.R*.2};return{x:p.x,y:p.y}}
function spit(l,n,f=1){for(let k=0;k<n&&S.drops.length<14;k++){const m=l.m[0],a=-Math.PI/2+(Math.random()-.5)*2.6*f;const v=(260+Math.random()*520)*S.s*(f>1?1.5:1);S.drops.push({x:m.x,y:m.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:(4+Math.random()*(f>1?17:8))*S.s})}}
/* ---------- the change */
const TT={gulp:[.56,1.36,.80,1.04],dark:1.42,cough:[1.74,2.10],sing:2.62};
const SPAN=[[.10,.56],0,[.34,.80],[.58,1.04]];
function change(to){
  if(S.sw){if(!S.sw.d){S.sw.to=to;S.next=null;S.g1=hex(D[to].g);choir.next=to}else S.next=to;mark(to);return}
  if(to===S.rel)return;mark(to);poke();
  if(!S.began)begun();
  S.hold=[null,null,null,null];S.hushed=[0,0,0,0];
  if(calm.matches){S.rel=to;spec_(to);S.g0=S.g1=hex(D[to].g);skin(to);choir.swallow(to,{gulp:[.1,.1,.1,.1],dark:.2,cough:[],sing:.4});wake();return}
  S.sw={t:0,t0:performance.now(),to,own:[1,0,1,1],b:0,P:S.L.map(l=>l.P.map(p=>({...p})))};S.oz={k:1,big:0};S.g0=hex(D[S.rel].g);S.g1=hex(D[to].g);S.flood=0;
  choir.swallow(to,TT);wake();
}
function swallow(w,dt){
  w.t=(performance.now()-w.t0)/1000;const t=w.t,O=S.L[1],c=O.c,z=S.oz;
  if(t<TT.dark){
    z.big=sm(t/.34)*(1-sm((t-1.10)/.26));z.k=1+.05*sm(t/.3)-(1.05-.17)*sm((t-1.08)/.30);z.shut=sm((t-1.10)/.26);z.gulp=0;
    [0,2,3].forEach(i=>{const[s,e]=SPAN[i],l=S.L[i],far=l.P.map((p,j)=>Math.hypot(w.P[i][j].x-c.cx,w.P[i][j].y-c.cy)),mn=Math.min(...far),mx=Math.max(...far);
      l.P.forEach((p,j)=>{const q=w.P[i][j],d=(far[j]-mn)/(mx-mn||1)*.42*(e-s),k=clamp((t-s-d)/(e-s-.42*(e-s))),kk=k*k*(1.9-.9*k),pull=-.05*sm(t/s)*(1-k);const x=mix(q.x,c.cx,kk+pull),y=mix(q.y,c.cy,kk+pull),sw=Math.sin(kk*Math.PI)*.16;p.x=x-(q.y-c.cy)*sw;p.y=y+(q.x-c.cx)*sw;p.r=q.r*(1-.80*kk);if(k>=1)p.r=.5;p.vx=p.vy=p.vr=0});
      l.gone=t>e;const g=t-e;if(g>-.02&&g<.42){z.gulp=1.1*Math.sin(clamp(g/.42)*Math.PI);z.gp=g/.42}
      if(!w['s'+i]&&t>e-.05){w['s'+i]=1;spit(O,2)}});
  }else if(!w.b){
    if(!w.d){w.d=1;S.rel=w.to;spec_(w.to);S.L.forEach((l,i)=>{l.gone=i!==1})}
    z.big=0;z.shut=1;z.k=.17;const c1=t-TT.cough[0];
    if(c1>0){if(!w.c1){w.c1=1;spit(O,5,1.2);skin(w.to);S.fl=0}z.k=.17+.13*Math.exp(-c1*9)*Math.sin(Math.min(c1*22,3.14));z.shut=1-.9*Math.exp(-c1*10);S.flood=S.W*.13*sm(c1/.12)}
    else z.k=.17-.03*sm((t-1.6)/.14);
    if(t>TT.cough[1]){w.b=1;w.own=[0,0,0,0];S.oz=null;S.fl=Math.hypot(S.W,S.H)*1.9;spit(O,9,1.6);
      S.L.forEach((l,i)=>{l.gone=false;l.us=null;l.m.forEach(m=>{m.cough=1;m.vo=9;m.o=.3});target(l,0);l.P.forEach((p,j)=>{if(i!==1){p.x=c.cx+(Math.random()-.5)*20;p.y=c.cy+(Math.random()-.5)*20}p.r=l.T[j].r*(i===1?.5:.22);const f=i===1?0:4.5;p.vx=(l.T[j].x-c.cx)*f;p.vy=(l.T[j].y-c.cy)*f-220*S.s})})}
  }else if(t>TT.sing-.1){S.L.forEach(l=>l.m.forEach(m=>m.cough=0));S.sw=null;const n=S.next;S.next=null;if(n!==null&&n!==undefined&&n!==S.rel)setTimeout(()=>change(n),250)}
  return 1;
}
/* ---------- drawing */
G.size=()=>{const c=G.cv;c.width=Math.round(S.W*G.dpr);c.height=Math.round(S.H*G.dpr);if(G.gl)G.gl.viewport(0,0,c.width,c.height)};
function gl(){
  const c=G.cv=$('#flesh');const g=c.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!g){G.c2=c.getContext('2d');return}
  const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(o)||'shader');return o};
  const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,FRAG));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error(g.getProgramInfoLog(p)||'link');
  g.useProgram(p);g.bindVertexArray(g.createVertexArray());const U={};['uRes','uDpr','uS','uT','uSp','uSeg','uSegB','uSegC','uBox','uL','uL2','uM','uM2','uE','uE2','uD','uG0','uG1','uFlood','uIn','uFront','uO','uOrd','uSw'].forEach(n=>U[n]=g.getUniformLocation(p,n));G.gl=g;G.U=U;
  const t=new Uint8Array(65536);let z=9241;for(let i=0;i<65536;i++){z=(Math.imul(z,1103515245)+12345)>>>0;t[i]=(z>>>16)&255}
  g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.R8,256,256,0,g.RED,g.UNSIGNED_BYTE,t);[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.REPEAT],[g.TEXTURE_WRAP_T,g.REPEAT]].forEach(([a,b])=>g.texParameteri(g.TEXTURE_2D,a,b));g.uniform1i(g.getUniformLocation(p,'uN'),0);
}
const A=n=>new Float32Array(n*4),bf={seg:A(44),segB:A(44),segC:A(44),box:A(4),L:A(4),L2:A(4),M:A(5),M2:A(5),E:A(14),E2:A(14),D:A(14)};
function pack(){
  let n=0,mi=0,ei=0;const s=S.s,inn=S.inn,cx=S.W/2,cy=S.H/2;
  bf.M.fill(0);bf.M2.fill(0);bf.E.fill(0);bf.E2.fill(0);bf.D.fill(0);
  S.L.forEach((l,i)=>{
    const s0=n;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const fr=inn>.001&&S.innL===i;
    l.seg.forEach(q=>{const a=l.P[q[0]],b=l.P[q[1]];let ax=a.x,ay=a.y,bx=b.x,by=b.y,ra=a.r,rb=b.r;
      if(fr&&i===1){const k=1+inn*3.2;ax=mix(l.c.cx+(ax-l.c.cx)*k,cx+(ax-l.c.cx)*k,inn);bx=mix(l.c.cx+(bx-l.c.cx)*k,cx+(bx-l.c.cx)*k,inn);ay=cy+(ay-l.c.cy)*k+(l.c.cy-cy)*(1-inn);by=cy+(by-l.c.cy)*k+(l.c.cy-cy)*(1-inn);ra*=k;rb*=k}
      bf.seg.set([ax,ay,bx,by],n*4);bf.segB.set([ra,rb,q[2],q[3]],n*4);bf.segC.set([q[4],q[5],q[6],0],n*4);
      x0=Math.min(x0,ax-ra,bx-rb);x1=Math.max(x1,ax+ra,bx+rb);y0=Math.min(y0,ay-ra,by-rb);y1=Math.max(y1,ay+ra,by+rb);n++});
    l.m.forEach((m,k)=>{let[x,y,a]=mouthPos(l,k);m.x=x;m.y=y;let ma=i===1?l.ma:mouthA(l,m),mb=i===1?l.mb:mouthB(l,m),o=i===1?1:0;if(S.sw&&i!==1){const f=clamp(l.P[3].r/(l.rest[3].r));ma*=f;mb*=f}
      if(l.gone)ma=0;
      if(fr){const e=clamp(inn);x=mix(x,cx,e);y=mix(y,cy,e);ma=mix(ma,S.W*.70,e*e);mb=mix(mb,S.H*.565,e*e);o=Math.max(o,sm(e*1.6));a*=1-e}
      bf.M.set([x,y,ma,mb],mi*4);bf.M2.set([o,i,S.amp[i],a],mi*4);mi++;const w=ma*1.25+24*s,v=mb*1.45+24*s;if(ma>1){x0=Math.min(x0,x-w);x1=Math.max(x1,x+w);y0=Math.min(y0,y-v);y1=Math.max(y1,y+v)}});
    l.eyes.forEach((y,k)=>{const q=eyePos(l,k),r=EY[i][k][1]*l.R*(S.sw&&i!==1?clamp(l.P[3].r/l.rest[3].r):1)*(S.oz&&i===1?Math.min(1,S.oz.k):1)*(1+.10*S.amp[i]);bf.E.set([q.x,q.y,l.gone||fr&&i===1?0:r,y.lid],ei*4);bf.E2.set([y.x,y.y,i,S.amp[i]],ei*4);ei++});
    const pd=26*s;bf.box.set([x0-pd,y0-pd,x1+pd,y1+pd],i*4);bf.L.set([S.amp[i],S.ph[i]%600,S.rip[i]%600,0],i*4);bf.L2.set([Math.max(6,l.R*(S.sw&&!S.sw.b?clamp(l.P[0].r/(l.R)):1)),s0,n,l.gone?0:1],i*4);
  });
  S.drops.slice(0,14).forEach((d,i)=>bf.D.set([d.x,d.y,d.r,0],i*4));
}
function draw(){
  pack();const g=G.gl,U=G.U;if(!g){flat();return}
  g.uniform2f(U.uRes,G.cv.width/G.dpr*G.dpr,G.cv.height);g.uniform1f(U.uDpr,G.dpr);g.uniform1f(U.uS,S.s);g.uniform1f(U.uT,S.ph[1]);g.uniform1i(U.uSp,S.rel);
  [['uSeg','seg'],['uSegB','segB'],['uSegC','segC'],['uBox','box'],['uL','L'],['uL2','L2'],['uM','M'],['uM2','M2'],['uE','E'],['uE2','E2'],['uD','D']].forEach(([a,b])=>g.uniform4fv(U[a],bf[b]));
  g.uniform3fv(U.uG0,S.g0);g.uniform3fv(U.uG1,S.g1);g.uniform3f(U.uFlood,S.L[1].c.cx,S.L[1].c.cy,S.flood);g.uniform1f(U.uIn,clamp(S.inn));g.uniform4iv(U.uOrd,S.sw?[1,0,2,3]:S.ord);g.uniform1i(U.uSw,S.sw&&!S.sw.b?1:0);{const o=S.L[1],f=S.innL===1&&S.inn>.001?1+S.inn*3.2:1;let xa=1,ya=1;o.P.forEach(p=>{xa=Math.max(xa,Math.abs(p.x-o.m[0].x)+p.r);ya=Math.max(ya,Math.abs(p.y-o.m[0].y)+p.r)});g.uniform4f(U.uO,xa*f,ya*f,o.us?o.us[o.us.length-1]:900,0)}g.uniform1i(U.uFront,S.inn>.001?S.innL:-1);g.drawArrays(g.TRIANGLES,0,3);
}
function flat(){ /* a machine without WebGL still gets four singers */
  const c=G.c2,d=D[S.rel],k=G.dpr;c.setTransform(k,0,0,k,0,0);c.fillStyle=d.g;c.fillRect(0,0,S.W,S.H);c.lineCap='round';
  S.L.forEach(l=>{if(l.gone)return;for(const[w,col]of[[2,d.ink],[1.86,d.gum]])l.seg.forEach(q=>{const a=l.P[q[0]],b=l.P[q[1]];c.strokeStyle=col;c.lineWidth=(a.r+b.r)/2*w;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()});
    l.m.forEach((m,j)=>{c.fillStyle=d.th;c.beginPath();const a=l.i===1?l.ma:mouthA(l,m),b=l.i===1?l.mb:mouthB(l,m);c.ellipse(m.x,m.y,a,Math.max(2,b),0,0,7);c.fill();c.fillStyle='#fff2d8';for(let t=-2;t<3;t++)c.fillRect(m.x+t*a*.3-a*.12,m.y-b*Math.sqrt(1-t*t*.09),a*.24,b*.3)});
    l.eyes.forEach((y,j)=>{const q=eyePos(l,j),r=EY[l.i][j][1]*l.R;c.fillStyle='#fff';c.beginPath();c.arc(q.x,q.y,r,0,7);c.fill();c.fillStyle='#111';c.beginPath();c.arc(q.x+y.x*r*.4,q.y+y.y*r*.4,r*.4,0,7);c.fill()})});
  if(S.inn>.01){c.fillStyle=d.th;c.beginPath();c.ellipse(S.W/2,S.H/2,S.W*S.inn,S.H*S.inn,0,0,7);c.fill()}
}
