(()=>{
'use strict';
const $=(q,r=document)=>r.querySelector(q), $$=(q,r=document)=>[...r.querySelectorAll(q)];
const root=document.documentElement, still=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(v,a,b)=>v<a?a:v>b?b:v, mix=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
const sine=x=>.5-.5*Math.cos(Math.PI*clamp(x,0,1));

/* page linen */
(()=>{
  const n=192,p=2,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');
  let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  const a=[],b=[];for(let i=0;i<n/p;i++){a.push(r());b.push(r());}
  for(let j=0;j<n/p;j++)for(let i=0;i<n/p;i++){const o=(i+j)&1,v=o?a[i]:b[j],k=(o?.0:.022)+v*.038;x.fillStyle=`rgba(38,78,130,${k})`;x.fillRect(i*p,j*p,p,p);}
  for(let k=0;k<12;k++){const h=r()>.5,l=20+r()*70,u=Math.floor(r()*n/p)*p,w=r()*n;x.fillStyle='rgba(255,255,255,.13)';h?x.fillRect(w,u,l,p):x.fillRect(u,w,p,l);}
  const u=`url(${c.toDataURL()})`;root.style.setProperty('--weave',u);{const y=document.createElement('canvas');y.width=y.height=n;const z=y.getContext('2d');for(let j=0;j<n/p;j++)for(let i=0;i<n/p;i++){const o=(i+j)&1;z.fillStyle=o?`rgba(255,214,120,${.10+a[i]*.22})`:`rgba(120,58,0,${.06+b[j]*.12})`;z.fillRect(i*p,j*p,p,p);}root.style.setProperty('--weave2',`url(${y.toDataURL()})`);}root.style.setProperty('--ws',(devicePixelRatio>1.4?n/1.6:n)+'px');
  const g=(x0,y0,w,h)=>`<rect x='${x0}' y='${y0}' width='${w}' height='${h}'/>`;
  let q='';for(let i=0;i<3;i++)for(let j=0;j<2;j++)q+=g(i*232,j*300,212,278);
  const svg=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1600 1000'><filter id='b' x='-20%' y='-20%' width='140%' height='140%'><feGaussianBlur stdDeviation='15'/></filter><g filter='url(#b)' fill='#fffdf6' opacity='.46' transform='translate(520 120) skewY(14) skewX(-24)'>${q}</g></svg>`;
  root.style.setProperty('--light',`url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
})();

/* stitches */
const stitched=[];
(()=>{
  const NS='http://www.w3.org/2000/svg';
  function draw(o){
    const w=o.el.offsetWidth,h=o.el.offsetHeight,t=o.t;if(!w)return;let d='';
    if(o.kind==='line'){
      const n=Math.max(3,Math.round(w/9.5)),pd=w/n,len=mix(5.2,8.1,t),y=h-mix(3.4,5.2,t);
      for(let i=0;i<n;i++){const c=(i+.5)*pd,a=(i%2?1:-1)*mix(.95,0,t);d+=`M${(c-len/2).toFixed(2)} ${(y+a).toFixed(2)}L${(c+len/2).toFixed(2)} ${(y-a).toFixed(2)}`;}
    }else{
      const g=mix(4.2,6.2,t),r=2.5,W=w-2*g,H=h-2*g,per=2*(W+H)-8*r+2*Math.PI*r,n=Math.max(8,Math.round(per/11)),pd=per/n,len=mix(6.2,9.6,t);
      const seg=[[W-2*r,0],[Math.PI*r/2,1],[H-2*r,0],[Math.PI*r/2,1],[W-2*r,0],[Math.PI*r/2,1],[H-2*r,0],[Math.PI*r/2,1]];
      const at=(s,off)=>{s=((s%per)+per)%per;let x=g+r,y=g,a=0;
        for(const [L,k] of seg){if(s<=L){if(!k){x+=Math.cos(a)*s;y+=Math.sin(a)*s;}else{const cx=x-Math.sin(a)*r,cy=y+Math.cos(a)*r,b=a+s/r;x=cx+Math.sin(b)*r;y=cy-Math.cos(b)*r;a=b;}break;}
          s-=L;if(!k){x+=Math.cos(a)*L;y+=Math.sin(a)*L;}else{const cx=x-Math.sin(a)*r,cy=y+Math.cos(a)*r;a+=Math.PI/2;x=cx+Math.sin(a)*r;y=cy-Math.cos(a)*r;}}
        return [(x+Math.sin(a)*off).toFixed(2),(y-Math.cos(a)*off).toFixed(2)];};
      for(let i=0;i<n;i++){const c=(i+.5)*pd,a=(i%2?1:-1)*mix(1,0,t);d+='M'+at(c-len/2,a).join(' ')+'L'+at(c,0).join(' ')+'L'+at(c+len/2,-a).join(' ');}
    }
    o.path.setAttribute('d',d);
  }
  let run=false;const tick=()=>{run=false;for(const o of stitched){const g=(o.hot||o.focus||o.on)?1:0;if(Math.abs(g-o.t)>.004){o.t=still.matches?g:o.t+(g-o.t)*.2;draw(o);run=true;}else if(o.t!==g){o.t=g;draw(o);}}if(run)requestAnimationFrame(tick);};
  const wake=()=>{if(!run){run=true;requestAnimationFrame(tick);}};
  const ro=new ResizeObserver(es=>{for(const e of es){const o=stitched.find(o=>o.el===e.target);o&&draw(o);}});
  for(const el of $$('[data-st]')){
    const s=document.createElementNS(NS,'svg'),p=document.createElementNS(NS,'path');s.setAttribute('class','st');s.setAttribute('aria-hidden','true');s.append(p);el.append(s);
    const o={el,path:p,kind:el.dataset.st,t:0,hot:false,focus:false,on:false};stitched.push(o);el._st=o;
    el.addEventListener('pointerenter',()=>{o.hot=true;wake();});el.addEventListener('pointerleave',()=>{o.hot=false;wake();});el.addEventListener('pointerdown',()=>{o.hot=true;wake();});
    el.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')setTimeout(()=>{o.hot=false;wake();},260);});
    el.addEventListener('focusin',()=>{o.focus=true;wake();});el.addEventListener('focusout',()=>{o.focus=false;wake();});
    ro.observe(el);draw(o);
  }
  window.addEventListener('stitch',wake);
})();
const restitch=()=>window.dispatchEvent(new Event('stitch'));

/* the year */
const YEAR=[
 ['April',['train to Leeds 48.20','printer ink 31.50']],
 ['May',['invoice 031, still unpaid']],
 ['June',['what was this?','coffee with a client 7.80']],
 ['July',['domain name 11.99']],
 ['August',['nothing, was away']],
 ['September',['mileage to Bath and back','paid twice?']],
 ['October',['laptop charger 39.00']],
 ['November',['invoice 038, paid','ask someone about VAT']],
 ['December',['studio rent 180.00']],
 ['January',['software, whole year 96.00']],
 ['February',['posted late, sorry']],
 ['March',['invoice 044, sent Friday','train home 48.20']]];
const TAX=['Set aside for tax:','£4,310'];
$('#year').innerHTML='<h2>The year on the sheet, in order</h2><ol>'+YEAR.map(([m,s])=>`<li>${m}: ${s.join('; ')}</li>`).join('')+`</ol><p>${TAX.join(' ')}</p>`;

const hero=$('#top'),canvas=$('#cloth'),hemEl=$('#hem'),btn=$('#shake'),hint=$('#hint'),say=$('#say'),stripeEl=$('#stripe');
/* x and y from the left and top of the free cloth, 0 to 1; turn in degrees; size */
const LOOSE=[
 [.052,.50,-8,37],[.31,.10,9,31],
 [.30,.66,8,41],
 [.62,.33,-13,46],[.03,.86,8,31],
 [.62,.95,-6,32],
 [.30,.415,-3,32],
 [.022,.71,-5,31],[.495,.27,-15,35],
 [.585,.62,8,33],
 [.80,.44,-15,32],[.268,.97,-2,31],
 [.545,-.44,-17,31],
 [.52,-.20,14,31],
 [.885,.60,-20,31],
 [.72,-.42,-12,33],[.86,-.16,15,31]];
const LOOSE_S=[[.02,.12,-9,25],null,[.10,.46,8,26],[.40,.27,-15,30],null,[.55,.965,-6,20],[.02,.66,11,20],[.42,.665,-8,21],null,[.52,.02,8,20],[.05,.80,-4,21],null,[.50,.80,9,20],[.30,.37,-6,20],[.0,.335,-12,20],[.02,.915,7,20],null];

let engine=null,L={},items=[],verts=null,dirty=true;
const FONT='Ysabeau';
function layout(){
  const vw=hero.clientWidth,vh=hero.clientHeight,small=vw<=760||vw/vh<.95;
  const strip=small?clamp(vh*.115,78,104):clamp(vh*.112,88,120);
  root.style.setProperty('--strip',strip+'px');
  const yHem=vh-strip,S=Math.max(vh*(small?1.12:1.02),vw/1.9);
  const hr=hero.getBoundingClientRect(),sr=stripeEl.getBoundingClientRect(),hd=$('.head').getBoundingClientRect();
  const m=parseFloat(getComputedStyle($('.head')).left)||20;
  
  hemEl.style.top=(yHem-(small?58:76))+'px';hemEl.style.height=(small?84:108)+'px';
  const dpr=clamp(devicePixelRatio||1,small?1.5:2,2);
  L={vw,vh,small,strip,yHem,S,m,dpr,sx:sr.left-hr.left,sw:sr.width,headB:hd.bottom-hr.top,hemW:small?20:27};
  items=build();
  if(engine)raster();
  dirty=true;
}
function build(){
  const {vw,small,yHem,sx,sw,m,headB,hemW}=L,out=[];let n=0;
  const add=(o)=>{out.push(Object.assign({w:600,it:false,from:null,a:1,lines:0},o));};
  const free={x:0,y:headB+(small?6:14),w:vw,h:yHem-hemW-headB-(small?14:24)};
  const loose=small?LOOSE_S:LOOSE,k=small?clamp(vw/390,.85,1.6):clamp(Math.min(vw/1440,L.vh/900),.62,1.7);
  const put=(t,to,i)=>{const p=loose[n++];if(!p)return;add({t,to,from:{x:p[0]*vw,y:free.y+p[1]*free.h,r:-p[2]*Math.PI/180,s:p[3]*k},it:i%3===2,i});};
  if(small){
    const figH=clamp(free.h*.15,46,130),top=headB+clamp(free.h*.03,8,20),h=(yHem-hemW-figH-top-4)/12,fs=clamp(h*.60,13,vw>600?27:19);
    YEAR.forEach(([mo,s],i)=>{const y=top+h*(i+.72);
      add({t:mo.slice(0,3),to:{x:m,y,s:fs},w:720,label:1,i});add({rule:1,to:{x:m,y:top+h*(i+1)-1,w:sx-m-14},i});
      let q=n;put(s[0],{x:m+fs*2.9,y,s:fs*1.04},i);if(s[1])n++;});
    const fy=top+h*12+figH*.72;
    add({t:TAX[0],to:{x:m,y:fy,s:fs*1.18},w:620,fig:1,i:12});add({t:TAX[1],to:{x:sx-16,y:fy+2,s:Math.min(figH*.82,(sx-16-m-fs*9.1)/3.05,110)},w:600,fig:1,right:1,i:12});
  }else{
    const g=clamp(vw*.024,18,44),x4=sx+sw+g,c3=(sx-g-m)/3,figH=clamp(free.h*.33,78,230),top=headB+clamp(free.h*.07,12,60),h=(yHem-hemW-figH-top)/3;
    const one=h<74,fs=clamp(Math.min(h*(one?.31:.24),c3*(one?.082:.076)),13,32);L.fine=fs<17;
    YEAR.forEach(([mo,s],i)=>{const c=Math.floor(i/3),r=i%3,x=c<3?m+c*c3:x4,y=top+h*r,w=c<3?c3-g:vw-x4-g;
      add({rule:1,to:{x,y:y+2,w},i});add({t:mo,to:{x,y:y+fs*1.32,s:fs*.98},w:740,label:1,i});
      s.forEach((t,j)=>one&&j?n++:put(t,{x,y:y+fs*(2.5+j*1.14),s:fs},i));});
    const wr=vw-x4-g,big=Math.min(figH*.66,wr*.36),fy=yHem-hemW-figH*.17;
    add({rule:1,to:{x:x4,y:top+h*3+2,w:wr},i:12});
    add({t:TAX[0],to:{x:x4,y:fy-big*.88,s:clamp(big*.30,17,40)},w:620,fig:1,i:12});add({t:TAX[1],to:{x:x4-big*.03,y:fy,s:big},w:580,fig:1,i:12});
  }
  return out;
}
function raster(){
  const d=L.dpr,c=document.createElement('canvas'),x=c.getContext('2d'),W=2048;
  const font=(o,s)=>`${o.it?'italic ':''}${o.w} ${s}px ${FONT}, "Gill Sans", sans-serif`;
  let px=4,py=24,row=0;
  for(const o of items){if(o.rule)continue;const s=Math.min(110,Math.max(o.to.s,o.from?o.from.s:0))*d*1.1;x.font=font(o,s);const w=Math.ceil(x.measureText(o.t).width)+16,h=Math.ceil(s*1.42);
    if(px+w>W){px=4;py+=row+6;row=0;}o.at=[px,py,w,h,s];px+=w+8;row=Math.max(row,h);}
  const H=Math.min(4096,Math.pow(2,Math.ceil(Math.log2(py+row+20))));c.width=W;c.height=H;x.fillStyle='#fff';x.textBaseline='alphabetic';x.fillRect(0,0,14,14);
  for(const o of items){if(o.rule)continue;const [a,b,w,h,s]=o.at;x.font=font(o,s);x.fillText(o.t,a+8,b+s*1.04);o.uv=[a/W,b/H,(a+w)/W,(b+h)/H];o.W=(w-16)/s;}
  L.solid=[6/W,6/H];engine.atlas(c);
}
function inkFor(T){
  const {vw,yHem,S}=L,v=[],cx=vw/2;
  const quad=(x,y,ax,ay,bx,by,u,a)=>{ /* origin, x axis, y axis (down) in cloth px, y up */
    const p=(i,j)=>[x+ax*i+bx*j,y+ay*i+by*j,u[0]+(u[2]-u[0])*i,u[1]+(u[3]-u[1])*j,a];v.push(...p(0,0),...p(1,0),...p(0,1),...p(1,0),...p(1,1),...p(0,1));};
  for(const o of items){
    const yy=(yHem-o.to.y)/S;
    if(o.rule){const a=ss(.95+yy*.5,1.9+yy*.4,T)*.42;if(a>.004){const h=L.small?1:1.6;quad(o.to.x-cx,yHem-o.to.y,o.to.w*ss(.9+yy*.4,2.5,T),0,0,-h,[L.solid[0],L.solid[1],L.solid[0],L.solid[1]],a);}continue;}
    let x=o.to.x,y=o.to.y,s=o.to.s,r=0,a=1;
    if(o.from){const f=o.from,y0=(yHem-f.y)/S,b=.42+y0*.75+(o.i%4)*.03,k=sine((T-b)/1.25);x=mix(f.x,x,k);y=mix(f.y,y,k)-Math.sin(Math.PI*k)*14*(o.i%2?1:-1);s=mix(f.s,s,k);r=f.r*(1-ss(0,.85,k));a=mix(.90,1,k);}
    else if(o.fig){a=ss(2.25,3.15,T);}
    else a=ss(1.0+yy*.5,2.1+yy*.4,T);
    if(a<.004)continue;
    if(o.right)x-=o.W*s;
    const e=s/o.at[4],w=o.at[2]*e,h=o.at[3]*e,c=Math.cos(r),q=Math.sin(r),ox=-8*e,oy=-s*1.04;
    /* baseline origin at x,y; r is anticlockwise on the cloth */
    const X=x-cx+c*ox+q*oy*1,Y=(yHem-y)+q*ox-c*oy;
    quad(X,Y,c*w,q*w,q*h,-c*h,o.uv,a);
  }
  return new Float32Array(v);
}

/* without 3D graphics, the same sheet as two pictures */
function flat(){
  const s=L.small?['a','b']:['c','d'],box=document.createElement('div');box.className='still';box.setAttribute('aria-hidden','true');
  for(const k of s){const i=new Image();i.alt='';i.src='data:image/webp;base64,'+$('#pic-'+k).textContent.trim();box.append(i);}
  canvas.after(box);
}

/* time */
let T=-1,smooth=false,t0=0,light=0,ripple=9,held=null,grab={x:0,dx:0,dy:0,z:0},gv={dx:0,dy:0,z:0},hx=0,hz=.02,hot=false,tier=0,soft=0,softAim=0;
const TOTAL=3.15;
function pose(){
  const t=T<0?0:T,S=L.S,air=T>=0;
  const c=mix(-.16,1.62,sine((t-.06)/1.52)),A=air?.165*ss(0,.26,t)*(1-ss(1.12,1.5,t)):0,wc=.165;
  const loss=.6*A*A/wc*1.15;
  const down=ss(1.72,2.72,t),B=air?.235*ss(.10,1.15,t)*(1-down)*(1-down*.3):0;
  let front=air?c-.02:-9,amt=1;
  let roll=[-1,0,.12];
  if(air&&t>2.0)roll=[mix(1.25,-.25,sine((t-2.0)/1.15)),.024*Math.sin(Math.PI*clamp((t-2.0)/1.15,0,1)),.13];
  if(ripple<2.6)roll=[mix(-.2,1.4,sine(ripple/2.6)),.017*Math.sin(Math.PI*clamp(ripple/2.6,0,1)),.12];
  if(smooth&&!air){amt=0;}
  if(soft>0){amt=1-soft;front=-9;}
  return {crest:[c,A,wc,loss],bill:[B,.085,air?.020*ss(.1,.6,t)*(1-ss(1.6,2.5,t)):0,0],front:[front,amt,0,0],roll:[...roll,0]};
}
function draw(now,full){
  const {vw,vh,small,yHem,S,sx,sw,hemW,dpr}=L;if(!vw)return;
  const q=full?1:[1,.8,.62,.45][tier],d=dpr*q,cw=Math.round(vw*d),ch=Math.round(vh*d);
  if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}
  const P=pose(),half=vw/2/S,lift=P.bill[0]+P.crest[1]+grab.z;
  engine.grid(half+.34,tier>=2?2:1);
  const cap=Math.min(engine.maxTex,small?2048:3072);
  const x0=-half-.10,x1=half+.08+lift*1.9,y0=-strY()-lift*1.1,y1=yHem/S+.14;
  let sw_=Math.min(cap,Math.round((x1-x0)*S*Math.min(d,1.5))),sh_=Math.min(cap,Math.round((y1-y0)*S*Math.min(d,1.5)));
  engine.sizeShadow(L.shw=Math.max(L.shw||0,Math.ceil(sw_/256)*256),L.shh=Math.max(L.shh||0,Math.ceil(sh_/256)*256));
  if(dirty||T>=0||L.inkT!==T){const box=[-vw/2-30,-6,vw+60,yHem+70],m=Math.min(d,2),lim=Math.min(engine.maxTex,4096);
    engine.ink(inkFor(smooth?9:T<0?0:T),L.box=box,Math.min(lim,Math.round(box[2]*m)),Math.min(lim,Math.round(box[3]*m)));L.inkT=T;}
  const l=[-.76,.44,.45],n=Math.hypot(...l),dr=Math.sin(light*.09)*.030,dr2=Math.sin(light*.061+1)*.016;
  const wide=small?[-.36+dr,.10+dr2,.70,1.06]:[-.52*Math.min(1.2,half/.8)+dr,.16+dr2,1.16*Math.max(.8,half/.8),.86];
  engine.draw({u:{uCrest:P.crest,uBill:P.bill,uFront:P.front,uRoll:P.roll,uGrab:[grab.x,grab.dx,grab.dy,grab.z],
    uHem:[hx,small?.13:.19,hz,smooth?.002:T>=0?mix(.009,.002,ss(1.6,3,T)):.009],uT:T<0?0:T,uDrift:light,
    uView:[2*S/vw,2*S/vh,0,1-2*yHem/vh],uEye:[0,-.32,2.3],uPx:[S,small?1.9:2.3],
    uSh:[1/(x1-x0),1/(y1-y0),-x0/(x1-x0),-y0/(y1-y0)],uL:l.map(v=>v/n),uTaps:tier>=2?7:tier?10:14,
    uInkBox:L.box,uStripe:[sx+sw/2-vw/2,sw,0,0],uHemPx:[hemW,small?8.5:10.5,small?4.2:5.2,small?.85:1.05],uWin:wide,uTone:[.66,1.0,.17,L.fine?.45:1],
    uBox:[-half-.02,-L.strip/S-.01,half+.02,.40],uEnd:-L.strip/S,uContact:1-ss(0,.06,lift)}});
  dirty=false;
}
const strY=()=>L.strip/L.S+.02;

let stillDone=false;
function probe(){const g=engine.gl,b=new Uint8Array(4);let t=0;for(let i=0;i<3;i++){const a=performance.now();dirty=true;draw(0);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,b);t=performance.now()-a;if(t>700)break;}tier=t>240?3:t>90?2:t>36?1:0;}
let last=0,lastDraw=0,seen=true,slow=0,fast=0;
function frame(now){
  requestAnimationFrame(frame);
  if(!engine||!seen||document.hidden){last=now;return;}
  const dt=Math.min(.05,(now-last)/1000||.016),raw=now-last;last=now;
  let live=dirty;
  if(T>=0){T=Math.max(0,(now-t0)/1000);live=true;if(T>=TOTAL){T=-1;settle();}}
  if(ripple<2.6){ripple+=dt;live=true;}
  if(softAim&&soft<1){soft=Math.min(1,soft+dt/.8);live=true;if(soft>=1){soft=0;softAim=0;settle();}}
  if(held){const e=1-Math.exp(-dt*18);grab.dx+=(held.dx-grab.dx)*e;grab.dy+=(held.dy-grab.dy)*e;grab.z+=(held.z-grab.z)*e;live=true;}
  else if(Math.abs(grab.dx)+Math.abs(grab.dy)+Math.abs(grab.z)>.0004){
    for(const k of ['dx','dy','z']){gv[k]+=(-grab[k]*110-gv[k]*17)*dt;grab[k]+=gv[k]*dt;}live=true;}
  light+=dt;
  const idle=smooth?0:still.matches?.030:.024+.012*Math.sin(light*1.5)+.040*Math.pow(Math.max(0,Math.sin(light*.72)),14);
  const aim=held?0:hot?(smooth?.012:.082+.007*Math.sin(light*4)):T>=0?0:idle;
  const home=(L.sx+L.sw/2-L.vw/2)/L.S-(L.small?.09:.0),hxA=hot&&hoverX!==null?hoverX:home;
  hx+=(hxA-hx)*(1-Math.exp(-dt*(hot?14:4)));const od=aim-hz;hz+=od*(1-Math.exp(-dt*9));if(Math.abs(od)>.0006)live=true;
  if(tier){const act=T>=0||held||ripple<2.6||softAim||Math.abs(grab.dx)+Math.abs(grab.dy)+Math.abs(grab.z)>.002;
    if(!act){if(stillDone&&!dirty)return;hz=smooth?0:.024;draw(now,true);stillDone=true;return;}stillDone=false;}
  if(!live&&now-lastDraw<(smooth?90:42))return;
  if(still.matches&&!live&&!dirty)return;
  lastDraw=now;draw(now);
  if(live&&raw>4){if(raw>42){if(++slow>5&&tier<3){tier++;slow=0;dirty=true;}}else slow=Math.max(0,slow-.5);}
}
let hoverX=null;
function shake(){
  if(smooth||T>=0||softAim)return;
  btn.setAttribute('aria-disabled','true');
  if(!engine){settle();return;}
  if(still.matches){softAim=1;soft=.001;return;}
  T=0;t0=performance.now();
}
function settle(){
  smooth=true;dirty=true;document.body.classList.add('smooth');btn.removeAttribute('aria-disabled');
  btn.firstElementChild.textContent='Go to the three questions';hint.innerHTML='It stays smooth.';
  say.textContent='The sheet is smooth and the year is in order. '+TAX.join(' ');
}
btn.addEventListener('click',()=>{if(smooth){$('#start').scrollIntoView({behavior:still.matches?'auto':'smooth'});setTimeout(()=>$('#q-name').focus({preventScroll:true}),still.matches?0:700);}else shake();});

/* the hem */
const wx=e=>(e.clientX-hero.getBoundingClientRect().left-L.vw/2)/L.S;
hemEl.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hot=true;hoverX=wx(e);}});
hemEl.addEventListener('pointerleave',()=>{hot=false;hoverX=null;});
hemEl.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse')hoverX=wx(e);
  if(!held||e.pointerId!==held.id)return;
  const X=e.clientX-held.x,Y=e.clientY-held.y,d=Math.hypot(X,Y),k=(smooth?.35:1)/(1+d/(L.small?260:420))/L.S;
  held.dx=X*k;held.dy=-Y*k;held.z=(smooth?.03:.075)+Math.min(.10,d/L.S*.35)*(smooth?.3:1);held.d=Math.max(held.d,d);
  if(!smooth&&d>(L.small?96:150))drop(true);
});
hemEl.addEventListener('pointerdown',e=>{if(e.button||T>=0)return;try{hemEl.setPointerCapture(e.pointerId);}catch(_){}
  grab.x=wx(e);held={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0,z:smooth?.03:.075,d:0};hemEl.classList.add('held');if(e.pointerType==='mouse')e.preventDefault();});
function drop(go){if(!held)return;held=null;hemEl.classList.remove('held');gv={dx:0,dy:0,z:0};if(!go)return;if(smooth)ripple=0;else shake();}
hemEl.addEventListener('pointerup',()=>drop(true));hemEl.addEventListener('pointercancel',()=>drop(!smooth&&held&&held.d>20));

/* the folded sheet at the foot of the page */
const foldC=$('#fold');let fEngine=null,fSeen=false,fDirty=false,fW=0;
function foldMap(w,hf){
  const cell=.006,nx=2*Math.round(w/2/cell)+1,n=5,g=.025,pts=[],k=1.9;
  for(let i=0;i<n;i++){
    const z=(n-1-i)*g+.004,a=i?0:.040,up=i%2===0,m=70;
    for(let j=0;j<=m;j++){const t=j/m,y=up?mix(a,hf,t):mix(hf,0,t);pts.push([y,i?z:z-g*.66*(1-ss(0,.42,t)),i]);}
    if(i<n-1)for(let j=1;j<12;j++){const q=Math.PI*j/12,c=z-g/2,e=up?hf:0,s=up?1:-1;pts.push([e+s*Math.sin(q)*g*.5*k,c+Math.cos(q)*g*.5,i+j/12]);}
  }
  const len=[0];for(let i=1;i<pts.length;i++)len.push(len[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  const ny=Math.floor(len[len.length-1]/cell),d=new Float32Array(nx*ny*4);let p=0;
  const off=[0,.004,-.003,.005,-.002,.0],wob=(x,i)=>.0030*Math.sin(x*7+i*2.1)+.0013*Math.sin(x*23+i*4);
  for(let j=0;j<ny;j++){const s=j*cell;while(p<len.length-2&&len[p+1]<s)p++;const t=clamp((s-len[p])/(len[p+1]-len[p]||1),0,1),y=mix(pts[p][0],pts[p+1][0],t),z=mix(pts[p][1],pts[p+1][1],t),l=mix(pts[p][2],pts[p+1][2],t),a=Math.floor(l),ox=mix(off[a],off[a+1]||0,l-a);
    for(let i=0;i<nx;i++){const x=(i-(nx-1)/2)*cell,o=(j*nx+i)*4,edge=Math.abs(x)/(w/2);
      d[o]=ox+.0016*Math.sin(y*14+l);d[o+1]=y+wob(x,l)*(1-y/hf*.6)-s;
      d[o+2]=Math.max(.001,z-.004*Math.pow(edge,8)*(l<1?1:0)+(l<1?.0030*Math.sin(x*8+y*6+.5)*Math.sin(y*9)+.0016*Math.sin(x*5-y*15):0));d[o+3]=l<.6?1:.86-.05*l;}}
  return {nx,ny,cell,data:d};
}
function drawFold(){
  const r=foldC.getBoundingClientRect(),vw=r.width,vh=r.height;if(!vw||!foldC.offsetParent)return;
  const small=vw<=760,sr=stripeEl.getBoundingClientRect(),S=small?640:clamp(vw*.60,620,1250),stripe=sr.left+sr.width/2-r.left;
  const w=small?.86:.70,hf=small?.36:.385;
  if(!fEngine||fW!==(small?1:2)){try{fEngine=makeCloth(foldC,foldMap(w,hf));}catch(e){fEngine=null;}fW=small?1:2;}
  if(!fEngine){foldC.style.display='none';return;}
  const d=clamp(devicePixelRatio||1,small?1.5:2,2);foldC.width=Math.round(vw*d);foldC.height=Math.round(vh*d);
  const cx=small?24+w*S/2:stripe+.03*S,base=small?74:96,y0=vh-base;
  const bw=w*S,bh=hf*S,m=2,cv=document.createElement('canvas'),x=cv.getContext('2d');cv.width=Math.round(bw*m);cv.height=Math.round(bh*m);x.scale(m,m);x.fillStyle='#fff';
  const left=small?26:34,room=stripe-(cx-bw/2)-left-(small?18:26),big=Math.min(bh*.34,room*.42);let fs=Math.min(big*.40,40);
  x.font=`580 ${big}px Ysabeau, sans-serif`;x.fillText('P.S.',left-big*.03,bh*.47);
  x.font=`italic 600 ${fs}px Ysabeau, sans-serif`;while(x.measureText('until Monday.').width>room*.96)x.font=`italic 600 ${--fs}px Ysabeau, sans-serif`;
  x.fillText('It can wait',left,bh*.47+fs*1.5);x.fillText('until Monday.',left,bh*.47+fs*2.6);
  fEngine.atlas(cv);const a=-bw/2,b=bw/2,q=(X,Y,u,v)=>[X,Y,u,v,1];
  const box=[a,0,bw,bh];fEngine.ink(new Float32Array([...q(a,bh,0,0),...q(b,bh,1,0),...q(a,0,0,1),...q(b,bh,1,0),...q(b,0,1,1),...q(a,0,0,1)]),box,cv.width,cv.height);
  fEngine.grid(9,1);fEngine.sizeShadow(2048,1536);
  const l=[-.76,.44,.45],n=Math.hypot(...l),X0=-w/2-.12,X1=w/2+.34,Y0=-.30,Y1=hf+.16,o=[0,0,0,0];
  fEngine.draw({u:{uCrest:[-9,0,.1,0],uBill:o,uFront:[-9,1,0,0],uRoll:[-9,0,.1,0],uGrab:o,uHem:[0,1,0,0],uT:0,uDrift:0,
    uView:[2*S/vw,2*S/vh,2*cx/vw-1,1-2*y0/vh],uEye:[(stripe-cx)/S,-1.75,2.3],uPx:[S,small?1.9:2.3],
    uSh:[1/(X1-X0),1/(Y1-Y0),-X0/(X1-X0),-Y0/(Y1-Y0)],uL:l.map(v=>v/n),uTaps:14,uInkBox:box,uStripe:[stripe-cx,sr.width,0,0],
    uHemPx:[small?17:22,small?8.5:10.5,small?4:5,small?.85:1.05],uWin:[-.46,-.35,.80,1.06],uTone:[.62,1,.30,1],
    uBox:[-cx/S-.05,-base/S-.02,(vw-cx)/S+.05,hf+.4],uEnd:-9,uContact:0}});
  fDirty=false;
}

/* start */
function readMap(){
  const b=atob($('#map').textContent.trim()),n=b.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=b.charCodeAt(i);
  const h=new DataView(u.buffer),nx=h.getUint16(0,true),ny=h.getUint16(2,true),k=h.getFloat32(4,true),N=nx*ny,d=new Float32Array(N*4),I=new Int16Array(u.buffer,8,N*3),A=new Uint8Array(u.buffer,8+N*6,N);
  for(let j=0;j<3;j++){let a=0;const o=j*N;for(let i=0;i<N;i++){a=i%nx?a+I[o+i]:I[o+i];a=(a<<16)>>16;d[i*4+j]=a*k;}}
  for(let i=0;i<N;i++)d[i*4+3]=A[i]/255;
  return {nx,ny,cell:2.4/(nx-1),data:d};
}
function begin(){
  try{engine=makeCloth(canvas,readMap());}catch(e){engine=null;/*DEV*/}
  if(!engine){document.body.classList.add('flat');}
  layout();if(!engine)flat();
  new ResizeObserver(()=>layout()).observe(hero);
  new IntersectionObserver(e=>{seen=e[0].isIntersecting;dirty=true;}).observe(hero);
  canvas.addEventListener('webglcontextlost',e=>{if(!engine)return;engine=null;document.body.classList.add('flat');flat();});
  if(engine){new IntersectionObserver(e=>{fSeen=e[0].isIntersecting;if(fSeen&&fDirty)drawFold();},{rootMargin:'60% 0px'}).observe(foldC);fDirty=true;let w0=innerWidth;addEventListener('resize',()=>{if(innerWidth!==w0){w0=innerWidth;fDirty=true;if(fSeen)drawFold();}});}else foldC.style.display='none';
  /*HOOK*/
  if(engine){probe();dirty=true;}
  document.body.classList.add('lit');requestAnimationFrame(frame);
}
Promise.race([Promise.all([document.fonts.load('600 40px Ysabeau','Aa£1'),document.fonts.load('italic 600 40px Ysabeau','Aa1')]),new Promise(r=>setTimeout(r,2500))]).then(begin,begin);

/* daylight moves a little as you read */
const ray=$('.room i');let rayQ=false;const rays=()=>{rayQ=false;const h=root.scrollHeight-innerHeight,k=h>0?scrollY/h:0;ray.style.setProperty('--k',k.toFixed(3));};
addEventListener('scroll',()=>{if(!rayQ){rayQ=true;requestAnimationFrame(rays);}},{passive:true});rays();

/* the email */
const form=$('#ask'),nameI=$('#q-name'),workI=$('#q-work'),sub=$('#m-sub'),body=$('#m-body'),open=$('#open'),copy=$('#copy'),after=$('#after');
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const val=()=>({n:nameI.value.trim().replace(/\s+/g,' '),w:workI.value.trim().replace(/\s+/g,' '),b:(form.elements.behind.value||'')});
const first=n=>n.split(' ')[0];
function text(gap){
  const {n,w,b}=val(),g=(s)=>s?(gap?esc(s):s):(gap?'<u></u>':'');
  const low=b&&!/^I’/.test(b)?b[0].toLowerCase()+b.slice(1):b;
  return {s:n?`Bookkeeping for ${n}`:'Bookkeeping',b:`Hello Ines,\n\nMy name is ${g(n)}.\nMy work: ${g(w)}\nHow far behind I am: ${g(low)}\n\nWhat would you need from me first?\n\n${n?g(first(n)):(gap?'<u></u>':'')}`};
}
function write(){const h=text(true),p=text(false);sub.textContent=h.s;body.innerHTML=h.b;open.href=`mailto:hello@plainsunday.example?subject=${encodeURIComponent(p.s)}&body=${encodeURIComponent(p.b.replace(/\n/g,'\r\n'))}`;}
function check(){
  const v=val(),miss=[['n','#e-name',nameI,'Your name goes here, so I know what to call you.'],['w','#e-work',workI,'A word or two about your work goes here.'],['b','#e-behind',form.elements.behind[0],'Pick any one. “I’d rather not say” is a proper answer.']];let f=null;
  for(const [k,e,el,m] of miss){$(e).textContent=v[k]?'':m;if(el.setAttribute&&k!=='b')el.setAttribute('aria-invalid',v[k]?'false':'true');if(!v[k]&&!f)f=el;}
  if(f){f.focus();after.textContent='One more answer and the email is ready.';if(!v.n+!v.w+!v.b>1)after.textContent='A few answers are missing. I’ve marked them.';return false;}
  return true;
}
form.addEventListener('input',e=>{write();const v=val();if(v.n)$('#e-name').textContent='';if(v.w)$('#e-work').textContent='';if(v.b)$('#e-behind').textContent='';
  for(const o of $$('.opt')){const on=$('input',o).checked;o.classList.toggle('on',on);o._st.on=on;}restitch();});
form.addEventListener('submit',e=>{e.preventDefault();check();});
open.addEventListener('click',e=>{if(!check()){e.preventDefault();return;}after.textContent='Your email app should open with this in it. If it doesn’t, copy the email and send it to hello@plainsunday.example.';});
copy.addEventListener('click',async()=>{
  if(!check())return;const p=text(false),full=`To: hello@plainsunday.example\nSubject: ${p.s}\n\n${p.b}`;let ok=false;
  try{await navigator.clipboard.writeText(full);ok=true;}catch(_){const t=document.createElement('textarea');t.value=full;t.style.cssText='position:fixed;opacity:0;top:0';document.body.append(t);t.select();try{ok=document.execCommand('copy');}catch(_){}t.remove();copy.focus({preventScroll:true});}
  if(ok)after.textContent='Copied. Paste it into a new email to hello@plainsunday.example.';
  else{const r=document.createRange();r.selectNodeContents(body);const s=getSelection();s.removeAllRanges();s.addRange(r);after.textContent='I’ve selected the email for you. Copy it, then send it to hello@plainsunday.example.';}
});
write();
})();
