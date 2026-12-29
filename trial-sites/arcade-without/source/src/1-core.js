const PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,min=Math.min,max=Math.max,floor=Math.floor,hyp=Math.hypot,sign=Math.sign;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?2*t*t:1-(2-2*t)*(2-2*t)/2,outb=t=>1+2.2*Math.pow(t-1,3)+1.2*Math.pow(t-1,2);
const C={ink:'#211a4d',tom:'#f3422b',tomD:'#cf2c1c',pis:'#b4d887',pisL:'#dcedbb',pisD:'#83b45c',cob:'#2350d2',cobD:'#17389c',cobL:'#86aef5',yolk:'#ffc424',yolkL:'#ffdf7d',yolkD:'#f09a12',pink:'#ff5ca4',pinkL:'#ffb3d1',pinkD:'#dd2f7e',cream:'#fff3da',white:'#fffdf5',sky:'#bfe2f8',steel:'#c9d3e2'};
const SK=['#ffd3b0','#8a5236','#f3b48c','#c98455','#5f3a2b','#ffc6b8'];
let seed=11;const srand=s=>{seed=s||1},rnd=()=>{seed=seed*16807%2147483647;return(seed&0xfffffff)/0x10000000},R0=(a,b)=>a+Math.random()*(b-a),pick=a=>a[floor(Math.random()*a.length)];
const h2=(x,y)=>{const s=sin(x*12.9898+y*78.233)*43758.5453;return s-floor(s)},J=(x,y,a=2.2)=>(h2(x,y)-.5)*2*a;
const DISP='"Londrina Solid","Arial Narrow",Impact,sans-serif',BODYF='Andika,"Trebuchet MS",sans-serif';
let LW=4;
function S(c,fill,fn,lw=LW,off=2.6){
  if(fill){c.save();c.translate(off,off*.7);c.beginPath();fn(c);c.fillStyle=fill;c.fill();c.restore()}
  if(lw){c.beginPath();fn(c);c.lineWidth=lw;c.strokeStyle=C.ink;c.lineJoin='round';c.lineCap='round';c.stroke()}
}
function pp(c,p,bow=1.8){const n=p.length;c.moveTo(p[0][0],p[0][1]);for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];c.quadraticCurveTo((a[0]+b[0])/2+J(a[0]+b[1],a[1]+b[0],bow),(a[1]+b[1])/2+J(a[1]-b[0],a[0]-b[1],bow),b[0],b[1])}c.closePath()}
const G=(c,fill,p,lw,off)=>S(c,fill,c=>pp(c,p),lw,off);
function R(c,fill,x,y,w,h,r=0,lw=LW,off){
  if(r){const f=c=>{c.roundRect(x,y,w,h,r)};S(c,fill,f,lw,off)}
  else G(c,fill,[[x+J(x,y),y+J(y,x)],[x+w+J(w,y),y+J(x,h)],[x+w+J(h,x),y+h+J(w,h)],[x+J(y,h),y+h+J(h,w)]],lw,off)}
const E=(c,fill,x,y,rx,ry=rx,lw=LW,rot=0,off)=>S(c,fill,c=>c.ellipse(x,y,abs(rx),abs(ry),rot,0,TAU),lw,off);
function L(c,p,lw=LW,col=C.ink){c.beginPath();c.moveTo(p[0][0],p[0][1]);if(p.length==2)c.lineTo(p[1][0],p[1][1]);else{for(let i=1;i<p.length-1;i++){const a=p[i],b=p[i+1];const e=i==p.length-2;c.quadraticCurveTo(a[0],a[1],e?b[0]:(a[0]+b[0])/2,e?b[1]:(a[1]+b[1])/2)}}c.lineWidth=lw;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()}
function limb(c,p,w,col){L(c,p,w+7,C.ink);L(c,p,w,col)}
function T(c,s,x,y,size,col=C.ink,al='center',o={}){c.save();c.translate(x,y);if(o.rot)c.rotate(o.rot);if(o.sx)c.scale(o.sx,1);c.font=(o.w||900)+' '+size+'px '+(o.f||DISP);c.textAlign=al;c.textBaseline=o.b||'alphabetic';if(o.ls&&'letterSpacing'in c)c.letterSpacing=o.ls+'px';if(o.max){const w=c.measureText(s).width;if(w>o.max)c.scale(o.max/w,o.max/w)}if(o.out){c.lineWidth=o.out;c.strokeStyle=o.oc||C.ink;c.lineJoin='round';c.strokeText(s,0,0)}c.fillStyle=col;c.fillText(s,0,0);c.restore()}
function hatch(c,x,y,w,h,gap=9,col=C.ink,lw=2,al=.35){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.globalAlpha*=al;c.strokeStyle=col;c.lineWidth=lw;c.beginPath();for(let i=-h;i<w;i+=gap){c.moveTo(x+i+J(i,y,1.5),y+h);c.lineTo(x+i+h*.8,y)}c.stroke();c.restore()}
function dots(c,x,y,w,h,gap,r,col){c.fillStyle=col;let k=0;for(let j=y+gap/2;j<y+h;j+=gap,k++)for(let i=x+(k%2?gap:gap/2);i<x+w;i+=gap){c.beginPath();c.arc(i+J(i,j,1),j+J(j,i,1),r,0,TAU);c.fill()}}
const CACHE={};let SS=2;
function mk(w,h,s,draw,cx=.5,cy=.5){const k=document.createElement('canvas');k.width=Math.ceil(w*s);k.height=Math.ceil(h*s);const c=k.getContext('2d');c.scale(s,s);c.translate(w*cx,h*cy);draw(c);return{k,w,h,cx,cy}}
function spr(name,w,h,draw,s=SS){return CACHE[name]||(CACHE[name]=mk(w,h,s,draw))}
const put=(c,s,x=0,y=0)=>c.drawImage(s.k,x-s.w*s.cx,y-s.h*s.cy,s.w,s.h);
