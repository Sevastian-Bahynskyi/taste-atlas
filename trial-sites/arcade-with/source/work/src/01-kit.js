const INK='#1E1240',TOM='#F4432C',PIS='#C5E08B',PID='#86B84E',COB='#2450E0',YOL='#FFC629',PNK='#FF5CA0',PAP='#FFF9EC';
const TAU=Math.PI*2, clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, sm=(t)=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const mulberry=(a)=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let R=mulberry(7);
const rnd=(a=1,b)=>b===undefined?R()*a:a+R()*(b-a), pick=(a)=>a[(R()*a.length)|0];
const hex=(h)=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return '#'+A.map((v,i)=>Math.round(lerp(v,B[i],t)).toString(16).padStart(2,'0')).join('')};
const DISP='Bowlby', TXT='Grandstander';

/* ---- the hand: every outline is measured points with a wobble, printed a little out of register ---- */
let WOB=1;
const j=(k=1)=>(R()-.5)*k*WOB;
function curve(pts,closed=true){ // Catmull-Rom through the points
  const p=new Path2D(),n=pts.length; if(!n) return p;
  const at=i=>closed?pts[(i+n)%n]:pts[clamp(i,0,n-1)];
  p.moveTo(pts[0][0],pts[0][1]);
  for(let i=0;i<(closed?n:n-1);i++){const a=at(i-1),b=at(i),c=at(i+1),d=at(i+2);
    p.bezierCurveTo(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1]);}
  if(closed)p.closePath(); return p;
}
function poly(pts,r=2,closed=true){ // straight edges that bow a touch, corners rounded
  const p=new Path2D(),n=pts.length, q=pts.map(([x,y])=>[x+j(1.6),y+j(1.6)]);
  const to=(a,b,d)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,k=Math.min(d/l,.5);return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]};
  if(!closed){p.moveTo(...q[0]);for(let i=1;i<n;i++){const m=[(q[i-1][0]+q[i][0])/2+j(1.5),(q[i-1][1]+q[i][1])/2+j(1.5)];p.quadraticCurveTo(m[0],m[1],q[i][0],q[i][1]);}return p;}
  for(let i=0;i<n;i++){const a=q[(i+n-1)%n],b=q[i],c=q[(i+1)%n];const s=to(b,a,r),e=to(b,c,r);
    if(!i)p.moveTo(...s);else{const prev=to(q[i-1],b,r);p.quadraticCurveTo((prev[0]+s[0])/2+j(1.4),(prev[1]+s[1])/2+j(1.4),s[0],s[1]);}
    p.quadraticCurveTo(b[0],b[1],e[0],e[1]);}
  p.closePath();return p;
}
const box=(x,y,w,h,r=3)=>poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],r);
const ell=(x,y,a,b=a,rot=0)=>{const n=9,o=R()*TAU,pts=[];for(let i=0;i<n;i++){const t=o+i/n*TAU,k=1+j(.05),X=Math.cos(t)*a*k,Y=Math.sin(t)*b*k;pts.push([x+X*Math.cos(rot)-Y*Math.sin(rot),y+X*Math.sin(rot)+Y*Math.cos(rot)])}return curve(pts)};
const line=(...p)=>{const a=[];for(let i=0;i<p.length;i+=2)a.push([p[i],p[i+1]]);return poly(a,1,false)};
const arc=(x,y,r,a,b)=>{const p=new Path2D();p.arc(x,y,r,a,b);return p};

let c; // the sheet we are drawing on
/* form: flat colour, one crescent of shade away from the sun (sun is top left), uneven ink line */
function form(p,col,o={}){
  const {sh=5,lw=2.4,k=.2,hi=0,mis=1.1,ink=INK}=o;
  if(col){c.save();c.translate(mis,mis*.8);c.fillStyle=col;c.fill(p);c.restore();
    if(sh||hi){c.save();c.clip(p);
      if(sh){const q=new Path2D();q.rect(-4000,-4000,8000,8000);q.addPath(p,new DOMMatrix().translate(-sh,-sh*.8));c.fillStyle=`rgba(40,10,110,${k})`;c.fill(q,'evenodd');}
      if(hi){const q=new Path2D();q.rect(-4000,-4000,8000,8000);q.addPath(p,new DOMMatrix().translate(hi,hi*.8));c.fillStyle='rgba(255,255,255,.5)';c.fill(q,'evenodd');}
      c.restore();}}
  if(lw)inkl(p,lw,ink);
}
function inkl(p,lw=2,col=INK){c.strokeStyle=col;c.lineJoin=c.lineCap='round';c.lineWidth=lw;c.stroke(p);c.save();c.translate(lw*.2,lw*.26);c.lineWidth=lw*.62;c.stroke(p);c.restore();}
const flat=(p,col)=>{c.fillStyle=col;c.fill(p)};
function within(p,fn){c.save();c.clip(p);fn();c.restore();}
function word(t,x,y,size,col=INK,o={}){c.save();c.translate(x,y);c.rotate((o.rot||0));c.font=`${o.w||400} ${size}px ${o.f||DISP}`;c.textAlign=o.al||'center';c.textBaseline=o.base||'middle';c.fillStyle=col;if(o.sq)c.scale(o.sq,1);
  if(o.st){c.lineJoin='round';c.lineWidth=o.st;c.strokeStyle=o.sc||INK;c.strokeText(t,0,0);}c.fillText(t,0,0);c.restore();}
const say=(t,x,y,size,col=INK,o={})=>word(t,x,y,size,col,{f:TXT,w:o.w||800,...o});
/* a sprite: drawn once, big, then moved about */
let RES=2;
function sprite(w,h,ax,ay,fn,seed=1){
  const cv=document.createElement('canvas');cv.width=Math.ceil(w*RES);cv.height=Math.ceil(h*RES);
  const old=c,oR=R;R=mulberry(seed*7919+3);c=cv.getContext('2d');c.scale(RES,RES);c.translate(ax,ay);fn();c=old;R=oR;
  return{cv,w,h,ax,ay};
}
const put=(g,s,flip)=>{if(flip){g.save();g.scale(-1,1);g.drawImage(s.cv,-s.ax,-s.ay,s.w,s.h);g.restore();}else g.drawImage(s.cv,-s.ax,-s.ay,s.w,s.h)};
const at=(x,y,rot,fn,sx=1,sy=sx)=>{c.save();c.translate(x,y);if(rot)c.rotate(rot);if(sx!==1||sy!==1)c.scale(sx,sy);fn();c.restore()};
/* limbs are ropes with an ink edge */
function limb(g,x1,y1,x2,y2,x3,y3,w,col,ink=INK){const p=new Path2D();p.moveTo(x1,y1);p.quadraticCurveTo(x2,y2,x3,y3);g.lineCap='round';g.lineWidth=w+4.4;g.strokeStyle=ink;g.stroke(p);g.lineWidth=w;g.strokeStyle=col;g.stroke(p);}
