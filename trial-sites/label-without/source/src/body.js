// The four bodies: skeleton nodes on springs, mouths and eyes hung on them.
export const KEYS=['Y','O','W','L'];
const J=(s)=>{const x=Math.sin(s*127.1)*43758.5453;return x-Math.floor(x)};
const lerp=(a,b,t)=>a+(b-a)*t, clamp=(x,a,b)=>x<a?a:x>b?b:x;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export {lerp,clamp,ss,J};

const SEGS=[
 [[0,1],[1,2],[3,4],[4,2],[2,5],[5,6]],
 [[0,1],[1,2],[2,3],[3,4],[4,5],[0,9],[9,8],[8,7],[7,6],[6,5]],
 [[0,1],[1,2],[4,3],[3,2],[4,5],[5,6],[8,7],[7,6]],
 [[0,1],[1,2],[2,3],[3,4],[4,5]],
];
export const SEG_TOTAL=29;

export class Body{
  constructor(i){this.i=i;this.k=KEYS[i];this.segs=SEGS[i];this.nodes=[];this.R=60;
    this.open=0;this.openV=0;this.wide=0;this.level=0;this.phase=0;this.freq=3;this.inh=0;
    this.pose={up:0,wide:0};this.pull={on:false,x:0,y:0,gx:0,gy:0};this.bounce=0;this.bounceV=0;
    this.trans=null;this.gaze=[0,0];this.gazeT=[0,0];this.lid=.25;this.tilt=0;this.sway=0;this.click=0;this.alt=0;this.sp=0;this.hidden=false;}
  layout(b){ // b = {x,y,w,h,R}
    const i=this.i,R=b.R,s=i*17+3;this.box=b;this.R=R;
    const x0=b.x,x1=b.x+b.w,y0=b.y,y1=b.y+b.h,cx=(x0+x1)/2;let P=[];
    if(i===0){const jy=y0+b.h*.47;P=[[x0+R*.98,y0+R*1.1,1.0],[lerp(x0+R,cx,.42),lerp(y0+R,jy,.55),.86],[cx-R*.05,jy+R*.25,1.16],[x1-R*.9,y0+R*1.35,.9],[lerp(x1-R,cx,.40),lerp(y0+R*1.2,jy,.52),.84],[cx+R*.08,lerp(jy,y1,.52),.98],[cx-R*.04,y1-R*1.0,1.2]];}
    if(i===1){const a=b.w/2-R*.93,h=b.h/2-R*1.0,cy=(y0+y1)/2;for(let n=0;n<10;n++){const t=-Math.PI/2+n/10*Math.PI*2,c=Math.cos(t),q=Math.sin(t);P.push([cx+a*Math.sign(c)*Math.pow(Math.abs(c),.52),cy+h*Math.sign(q)*Math.pow(Math.abs(q),.74),.94+.12*Math.max(0,q)+.07*(J(s+n)-.5)]);}}
    if(i===2){const T=y0+R,B=y1-R*1.12,w=x1-x0,py=y0+b.h*.36;const bx1=x0+w*.285,bx2=x0+w*.72;P=[[x0+R*.98,T+R*.2,1.02],[lerp(x0+R,bx1,.5),lerp(T,B,.5),.88],[bx1,B-R*.12,1.42],[lerp(bx1,cx,.5),lerp(B,py,.5),.86],[cx+R*.05,py,1.38],[lerp(cx,bx2,.5),lerp(py,B,.5),.86],[bx2,B-R*.2,1.46],[lerp(bx2,x1-R,.5),lerp(B,T,.5),.88],[x1-R*.98,T,.98]];}
    if(i===3){const lx=x0+R*1.05;P=[[lx+R*.06,y0+R*1.05,1.04],[lx-R*.05,lerp(y0,y1,.34),.92],[lx+R*.02,lerp(y0,y1,.62),.98],[lx+R*.12,y1-R*1.12,1.2],[lerp(lx,x1-R*.85,.62),y1-R*.98,.96],[x1-R*.86,y1-R*.92,.9]];}
    this.nodes=P.map((p,n)=>{const bx=p[0],by=p[1],br=p[2]*R;const o=this.nodes[n];return {bx,by,br,x:o?bx:bx,y:by,r:br,vx:0,vy:0,vr:0,j:J(s+n*3)}});
    this.cx=cx;this.top=y0;this.foot=y1-R;
    // running length along each stroke, in units of R
    this.u=[];const at={};this.segs.forEach(([a,c])=>{const A=P[a],C=P[c];const u0=at[a]??0;const u1=u0+Math.hypot(A[0]-C[0],A[1]-C[1])/R;at[c]=Math.max(at[c]??0,u1);this.u.push([u0,u1]);});
  }
  // mouths: [cx,cy,hw,hh, angle,mode,teeth,lip]
  mouths(){const n=this.nodes,R=this.R,o=clamp(this.open,0,1.25),w=this.wide,k=this.scaleNow();const m=[];
    if(this.i===0){const a=n[2];const cl=this.click;m.push([a.x,a.y+R*.12,R*k*lerp(1.0,.74+.52*w,ss(0,.35,o)),R*k*(.33+o*lerp(.98,.82,w)),this.tilt*.5+.03,0,.40,.21]);}
    if(this.i===1){let cx=0,cy=0,lx=0,rx=0,ty=0,by=0;n.forEach(a=>{cx+=a.x/10;cy+=a.y/10});const inw=Math.max(0,(n[2].x+n[3].x-n[7].x-n[8].x)/4-(n[2].r+n[8].r)/2);const inh=Math.max(0,(n[5].y-n[0].y)/2-(n[0].r+n[5].r)/2);
      m.push([cx,cy+R*.1*k,Math.max(inw+R*.09*k,R*k*(.40+o*(.36+.42*w))),(inh+R*.05*k)*(1+.10*o-.12*w),this.tilt*.3,1,.36,.20]);}
    if(this.i===2){const a=n[2],b=n[6];const p=clamp(this.alt,-1,1);const oa=o*(1-.55*Math.max(0,p)),ob=o*(1-.55*Math.max(0,-p));
      m.push([a.x,a.y-R*.02,R*k*lerp(1.16,.92+.5*w,ss(0,.35,oa)),R*k*(.42+oa*.92),-.12+this.tilt*.4,0,.36,.22]);
      m.push([b.x,b.y+R*.0,R*k*lerp(1.18,.94+.5*w,ss(0,.35,ob)),R*k*(.41+ob*.94),.10+this.tilt*.4,0,.38,.22]);}
    if(this.i===3){const a=n[3],b=n[4];m.push([lerp(a.x,b.x,.40),a.y-R*.10,R*k*lerp(1.30,.92+.5*w,ss(0,.4,o)),R*k*(.36+o*.78),-.07+this.tilt*.4,0,.50,.22]);}
    return m;}
  scaleNow(){let s=0,b=0;for(const a of this.nodes){s+=a.r;b+=a.br}return clamp(s/b,0,1.6);}
  // eyes: [x,y,r,lid(0 open..1 shut)]
  eyes(){const n=this.nodes,R=this.R;const E=[];const ks=this.scaleNow();const add=(a,dx,dy,r)=>{const g=a.r/a.br;E.push([a.x+dx*R*g,a.y+dy*R*g,Math.max(0,r*R*Math.min(g,1.35)),this.lid]);};
    if(this.i===0){add(n[0],.0,-.06,.70);add(n[3],-.02,-.04,.56);}
    if(this.i===1){const a=n[9],b=n[1];add(a,.02,.02,.50);add(b,.0,-.06,.64);}
    if(this.i===2){add(n[4],0,.02,1.02);}
    if(this.i===3){add(n[0],-.18,.12,.52);add(n[0],.44,.62,.30);const g=(n[1].by-n[0].by)/R;if(g>1.5)add(n[1],-.02,Math.max(-.18,1.62-g),.40);}
    return E;}
  dist(px,py){let d=1e9;for(const [a,b] of this.segs){const A=this.nodes[a],B=this.nodes[b];const bx=B.x-A.x,by=B.y-A.y,L=bx*bx+by*by||1;const h=clamp(((px-A.x)*bx+(py-A.y)*by)/L,0,1);d=Math.min(d,Math.hypot(px-A.x-bx*h,py-A.y-by*h)-lerp(A.r,B.r,h));}return d;}
  // one step of the flesh. returns how much is still moving
  step(dt,t){const R=this.R,p=this.pull;let mv=0;
    const up=clamp(this.pose.up*.45+(p.on?p.uy:0),-1,1.0),wd=clamp(this.pose.wide*.35+(p.on?p.ux:0),0,1);
    const lv=this.level,o=this.open;const H=this.foot-this.top;const T=this.trans;
    // spring helper values
    const bk=140,bd=13;this.bounceV+=(-(this.bounce)*bk-this.bounceV*bd)*dt;this.bounce+=this.bounceV*dt;
    for(let j=0;j<this.nodes.length;j++){const a=this.nodes[j];
      const rel=(this.foot-a.by)/H; // 0 foot .. 1 top
      let tx=a.bx,ty=a.by,tr=a.br;
      tx=this.cx+(tx-this.cx)*(1+.10*wd)+this.sway*R*rel;
      ty-=rel*R*(.62*up+.22*this.bounce)*(rel>.02?1:0);
      tr*=1-.12*Math.max(0,up)*rel+.10*Math.max(0,-up)+.10*wd;
      // throat swell
      const th=this.throat(j);tr*=1+th*(.27*lv+.17*this.inh+.07*o);
      // travelling peristalsis
      tr*=1+.055*lv*Math.sin(this.phase*2.1-rel*7+j*.7);
      tx+=R*.045*lv*Math.sin(this.phase*1.7+j*1.9+this.i);
      if(p.on){const w=Math.exp(-Math.pow(Math.hypot(a.bx-p.gx,a.by-p.gy)/(R*2.3),2));tx+=p.x*w;ty+=p.y*w;}
      if(T){const k=T.k(j,a);tx=lerp(tx,T.x+T.ox(j),k);ty=lerp(ty,T.y+T.oy(j),k);tr=lerp(tr,T.r,Math.pow(k,1.6));}
      const K=T?T.K:210,D=T?T.D:15;
      a.vx+=((tx-a.x)*K-a.vx*D)*dt;a.vy+=((ty-a.y)*K-a.vy*D)*dt;a.vr+=((tr-a.r)*(K*1.1)-a.vr*D*1.1)*dt;
      a.x+=a.vx*dt;a.y+=a.vy*dt;a.r+=a.vr*dt;if(a.r<.5)a.r=.5;
      const e=Math.abs(a.vx)+Math.abs(a.vy)+Math.abs(a.vr)+Math.abs(tx-a.x)+Math.abs(ty-a.y)+Math.abs(tr-a.r);
      if(e<.35&&lv<.004&&!p.on&&!T){a.x=tx;a.y=ty;a.r=tr;a.vx=a.vy=a.vr=0;}else mv+=e;
    }
    return mv;}
  throat(j){return [[.1,.3,1,.1,.3,1.15,.5],[.1,.1,.2,.4,.8,1.1,.8,.4,.2,.1],[.1,.4,1,.5,.4,.5,1,.4,.1],[.1,.5,1.1,1,.4,.2]][this.i][j];}
}

export function arrange(bodies,W,H,ins){ // ins:{t,b}
  const h=H-ins.t-ins.b;const g={};
  if(W>=h*1.02){ // one row
    const R=Math.min(W*.0585,h*.145);const fr=[.246,.226,.300,.228];let x=-W*.004;const tot=W*1.008;
    const rr=[1,.94,.62,.96];const top=ins.t+R*.14,hh=h-R*.22;
    fr.forEach((f,i)=>{bodies[i].layout({x:x,y:top,w:f*tot,h:hh,R:R*rr[i]});x+=f*tot;});
    g.R=R;g.row=true;
  }else{
    const rh=h/2;const R=Math.min(W*.112,rh*.165);const y0=ins.t+R*.10;
    bodies[0].layout({x:-2,y:y0,w:W*.525,h:rh-R*.12,R:R*1.02});
    bodies[1].layout({x:W*.525,y:y0,w:W*.475+2,h:rh-R*.12,R:R*.98});
    bodies[2].layout({x:-2,y:y0+rh,w:W*.57,h:rh-R*.16,R:R*.63});
    bodies[3].layout({x:W*.57,y:y0+rh,w:W*.43+2,h:rh-R*.16,R:R*.94});
    g.R=R;g.row=false;
  }
  return g;}
