/* ---------- the picture ---------- */
const LET={};let SHELL,STA,STB,DECK,COUNTER,SKY,EARTH,TRAIN,GIRB,GIRH,PIG;
function makeLetters(){
  const size=L.phone?98:172;c=document.createElement('canvas').getContext('2d');
  for(const ch of 'FULTI'){c.font=`400 ${size}px ${DISP}`;const m=c.measureText(ch),w=m.actualBoundingBoxRight+m.actualBoundingBoxLeft,h=m.actualBoundingBoxAscent;const bw=w+6,bh=h+4,ex=L.phone?7:12;
    const s=sprite(bw+ex*2+24,bh+ex+30,bw/2+12,bh+12,()=>{const X=-w/2+m.actualBoundingBoxLeft,Y=-2;c.font=`400 ${size}px ${DISP}`;c.lineJoin='round';
      c.strokeStyle=INK;c.lineWidth=7;for(let i=ex;i>=0;i-=1.5){c.strokeText(ch,X+i,Y-i*.55);}
      c.fillStyle=TOM;c.strokeStyle=TOM;c.lineWidth=1;for(let i=ex;i>=0;i-=1){c.fillText(ch,X+i,Y-i*.55);c.strokeText(ch,X+i,Y-i*.55);}
      c.strokeStyle=INK;c.lineWidth=6;c.strokeText(ch,X,Y);c.fillStyle=YOL;c.fillText(ch,X,Y);
      c.save();c.globalCompositeOperation='source-atop';c.restore();
      const n=L.phone?3:5;for(let i=0;i<n;i++){const by=-bh*.12-i*(bh*.76/(n-1));}
    },ch.charCodeAt(0));
    LET[ch]={s,bw,bh};}
}
function makeScene(dpr){
  const cap=L.phone?2.1:Math.min(2.1,1.05*dpr+.1);RES=cap;makePeople();makeHeld();makeMachines();makeThings2();makeLetters();makeBig();
  const {W,wall}=L,pw=W+2*wall+80,ph=-L.roofY+110;
  SHELL=sprite(pw,ph,pw/2,ph-12,()=>drawShell(L),21);
  const [A,B,C]=L.rooms,sh=(y0,y1)=>y1-y0+90;
  STA=sprite(L.SW+20,sh(A.f,B.f),10,60,()=>steps(0,0,B.f-A.f,L.SW-6,1),22);STB=sprite(L.SW+20,sh(B.f,C.f),L.SW+10,60,()=>steps(0,0,C.f-B.f,L.SW-6,-1),23);
  if(L.phone)DECK=sprite(W,40,W/2,14,()=>{form(box(L.deck.a,0,L.deck.b-L.deck.a,15,2),COB,{sh:4,lw:2.6});},24);
  const cw=L.bar.b-L.bar.a,ch=B.f-L.bar.y;
  COUNTER=sprite(cw+60,ch+40,cw/2+30,16,()=>{form(box(-cw/2,4,cw,ch-4,3),COB,{sh:0,lw:3});within(box(-cw/2,4,cw,ch-4,3),()=>{for(let x=-cw/2+8;x<cw/2;x+=30)form(box(x,18,23,ch-32,3),'#3C68F2',{sh:3,lw:1.6});});form(box(-cw/2-14,-4,cw+28,14,4),YOL,{sh:4,hi:2,lw:3});inkl(line(-cw/2+4,ch-9,cw/2-4,ch-9),5);c.strokeStyle=YOL;c.lineWidth=2.4;c.stroke(line(-cw/2+4,ch-9,cw/2-4,ch-9));
    for(const s of[-1,1])form(box(s*(cw/2+5)-7,-22,14,20,3),YOL,{sh:3,lw:2.4});},25);
  // giraffe: lives downstairs, drinks upstairs
  GIRB=sprite(240,220,120,212,()=>{for(const[x,k]of[[-54,1],[-34,.9],[38,1],[56,.9]])form(poly([[x-9,-96],[x+9,-96],[x+6,-8],[x-6,-8]],2),k<1?'#D98A3D':YOL,{sh:3,lw:2.5});for(const x of[-54,-34,38,56])form(box(x-9,-10,18,10,2),INK,{sh:0,lw:1});const p=curve([[-66,-120],[-40,-144],[10,-150],[40,-176],[66,-172],[74,-120],[60,-88],[0,-82],[-56,-90]]);form(p,YOL,{sh:9,lw:3});within(p,()=>{for(let i=0;i<20;i++)flat(ell(-60+((i*47)%130),-160+((i*29)%78),9,7),'#D9762B');});inkl(p,2.6);inkl(line(-66,-116,-82,-84),3);form(ell(-83,-80,5,8),INK,{sh:0,lw:1});},31);
  GIRH=sprite(130,120,50,80,()=>{for(const x of[-6,8]){inkl(line(x,-34,x-2,-52),4);form(ell(x-2,-55,5),'#D9762B',{sh:0,lw:1.8});}form(curve([[-24,-34],[-40,-44],[-36,-28],[-22,-22]]),YOL,{sh:2,lw:2.2});form(curve([[-20,-32],[0,-40],[18,-34],[34,-14],[56,-8],[60,6],[46,14],[18,10],[-4,12],[-20,0]]),YOL,{sh:6,lw:2.8});form(curve([[40,-10],[58,-8],[61,6],[46,14],[36,8]]),'#FFE9AE',{sh:3,lw:2});flat(ell(54,-3,1.8,2.6),INK);form(ell(8,-20,7,8),'#fff',{sh:0,lw:2});flat(ell(10,-18,3.4),INK);inkl(line(1,-29,14,-31),2);flat(ell(-8,-8,6,5),'#D9762B');inkl(line(40,7,52,5),1.6);inkl(line(52,8,64,30),3.4);c.strokeStyle=PNK;c.lineWidth=1.8;c.stroke(line(52,8,64,30));},32);
  PIG=sprite(40,40,20,34,()=>{form(curve([[-13,-1],[-11,-14],[-3,-26],[4,-28],[9,-22],[7,-12],[15,-1],[7,1]]),'#8E93A8',{sh:4,lw:2});flat(ell(4,-22,2.2),TOM);form(poly([[8,-23],[15,-20],[8,-18]],1),YOL,{sh:0,lw:1});inkl(line(-6,-12,2,-8),1.3);},33);
  const tw=L.phone?300:560;
  TRAIN=sprite(tw+40,150,tw/2+20,140,()=>{const n=L.phone?2:3,cw=tw/n;for(let i=0;i<n;i++){const x=-tw/2+i*cw+3,p=box(x,-104,cw-8,90,9);form(p,COB,{sh:7,lw:3});within(p,()=>{flat(box(x-4,-46,cw,9,0),YOL);});inkl(p,2.4);form(box(x+4,-112,cw-16,10,4),PAP,{sh:3,lw:2.4});const m=L.phone?3:4,g=(cw-26)/m;for(let k=0;k<m;k++){const X=x+10+k*g;form(box(X,-92,g-8,38,4),'#BFE6F2',{sh:0,lw:2.2});if((i*3+k)%4!==1){const kx=X+(g-8)/2;within(box(X,-92,g-8,38,4),()=>{form(ell(kx,-68,9.5,11),['#FFC4B0','#8A4B2D','#E79A6B','#FFD0B8'][(i+k)%4],{sh:3,lw:1.8});flat(ell(kx-3,-69,1.6),INK);flat(ell(kx+4,-69,1.6),INK);form(box(kx-14,-58,28,20,6),[TOM,PNK,PID][(i*2+k)%3],{sh:0,lw:1.8});if(k===2)form(ell(kx,-79,12,5),YOL,{sh:0,lw:1.5});inkl(line(kx-2,-62,kx+3,-62),1.3);});}}
      for(const q of[.2,.8]){form(ell(x+cw*q,-9,10),'#8E93A8',{sh:3,lw:2.5});flat(ell(x+cw*q,-9,3),INK);}}
    say('Low Level Express, running high',0,-29,L.phone?13:17,PAP);},34);
  // the town behind, in two greens
  const oR=RES;RES=L.phone?.9:1;const sw=L.phone?1500:3200;SKY=sprite(sw,900,sw/2,880,()=>{
    const town=(base,col,ink,n,hmin,hmax,seed)=>{let x=-sw/2;while(x<sw/2){const w=rnd(90,190),h=rnd(hmin,hmax);form(poly([[x,base],[x,-h],[x+w*.16,-h],[x+w*.16,-h-12],[x+w*.84,-h-12],[x+w*.84,-h],[x+w,-h],[x+w,base]],1),col,{sh:0,lw:1.8,ink});for(let k=0;k<4;k++)if(R()<.8)form(box(x+14+k*(w-28)/4,-h-34-R()*8,11,24,1),col,{sh:0,lw:1.5,ink});for(let yy=-h+22;yy<-20;yy+=46)for(let xx=x+16;xx<x+w-22;xx+=30)form(box(xx,yy,15,26,1),R()<.1?YOL:mix(col,'#FFFFFF',.35),{sh:0,lw:1.1,ink});x+=w+rnd(0,26);}};
    town(20,'#B2D274','#7FA748',0,260,470);
    // a crane on the river and a spire
    const g='#6E9A3A';at(L.phone?-420:-815,0,0,()=>{inkl(line(0,0,0,-560),13,g);inkl(line(46,0,46,-560),13,g);for(let y=-540;y<0;y+=46)inkl(line(0,y,46,y+46),4,g);form(poly([[-150,-560],[380,-596],[380,-582],[-150,-530]],2),g,{sh:0,lw:2,ink:g});inkl(line(20,-560,20,-680,370,-592),5,g);inkl(line(20,-680,-140,-556),5,g);inkl(line(330,-588,330,-470),3,g);form(ell(330,-452,24,18),YOL,{sh:4,lw:2.4,ink:INK});say('?',330,-451,22);});
    at(L.phone?480:850,0,0,()=>{form(poly([[-46,0],[-46,-420],[0,-690],[46,-420],[46,0]],2),'#9DC05B',{sh:0,lw:2.4,ink:g});form(ell(0,-380,20),PAP,{sh:0,lw:2,ink:g});inkl(line(0,-380,0,-394),2.4,INK);inkl(line(0,-380,9,-376),2.4,INK);at(2,-690,0,()=>form(poly([[-12,0],[12,0],[4,-30],[-4,-30]],2),'#F05A1C',{sh:3,lw:2}));});
    town(20,'#9CC35A','#6E9A3A',0,110,210);
  },41);RES=oR;
}
let CLEAN;
function makeThings2(){CLEAN=sprite(110,170,55,60,()=>{form(box(-34,40,68,8,2),'#D98A3D',{sh:2,lw:2.3});form(curve([[-15,-4],[-18,24],[-14,42],[14,42],[19,24],[15,-4]]),PID,{sh:6,lw:2.6});for(const q of[-8,9]){inkl(line(q,42,q+3,74),11);c.strokeStyle=COB;c.lineWidth=7;c.stroke(line(q,42,q+3,74));form(ell(q+6,78,9,5),INK,{sh:0,lw:1});}form(ell(0,-22,18,19),'#FFC4B0',{sh:4,lw:2.5});form(curve([[-19,-24],[-16,-42],[4,-46],[19,-36],[27,-24]]),TOM,{sh:3,lw:2.4});flat(ell(4,-23,2.4),INK);flat(ell(12,-23,2.4),INK);form(ell(11,-15,5,4),'#F48A7A',{sh:0,lw:1.7});inkl(line(3,-9,11,-10),1.8);inkl(line(14,4,32,-6,44,-20),10);c.strokeStyle=PID;c.lineWidth=6;c.stroke(line(14,4,32,-6,44,-20));form(box(36,-38,16,9,2),INK,{sh:0,lw:1});inkl(line(44,-30,44,-20),3);form(poly([[-33,48],[-15,48],[-18,68],[-30,68]],2),YOL,{sh:3,lw:2.1});},35);}
let cv,g2,VW=0,VH=0,DPR=1;
const cam={x:0,y:-400,z:1,tx:0,ty:-400,tz:1,ov:null};
function deckH(){return VW<720?116:88}
function stops(){ // the walk through the building: along the top, down the stairs, back along the bar, down again
  const [A,B,C]=L.rooms,ph=L.phone,h=VH-deckH(),top=L.roofY-(ph?116:166),W=L.W+2*L.wall+(ph?14:90),z0=Math.min(VW/W,h/(-top+(ph?24:34))),zf=ph?Math.max(z0*1.3,Math.min(.98,VW/395)):Math.max(z0*1.5,VW/1010);
  const cy=(z,yTop,fr)=>yTop+(VH/2-fr*VH)/z;                                             // puts world yTop at screen fraction fr
  const midz=(r,z)=>(r.t+r.f)/2+(VH/2-h*.5)/z,mid=r=>midz(r,zf),sx=Math.max(0,(L.W+(ph?20:120))/2-VW/2/zf);
  const y0=(-(-top)+ (ph?24:34))/2,w={x:0,y:(top+(ph?24:34))/2+(VH/2-h/2)/z0,z:z0};
  const bx=(L.bar.a+L.bar.b)/2,bs=ph?Math.max(0,(L.bar.b-L.bar.a)/2+20-VW/2/zf):Math.min(sx,60);
  return[[0,w],[.07,w],[.17,{x:-sx,y:mid(A),z:zf}],[.33,{x:sx,y:mid(A),z:zf}],[.44,ph?{x:62,y:midz(B,VW/489),z:VW/489}:{x:bx+bs,y:mid(B),z:zf}],[.58,ph?{x:62,y:midz(B,VW/489),z:VW/489}:{x:bx-bs,y:mid(B),z:zf}],[.68,{x:-sx,y:mid(C),z:zf}],[.83,{x:sx,y:mid(C),z:zf}],[1,{x:0,y:-(VH/2-(ph?178:262))/(ph?.86:.98),z:ph?.86:.98}]];
}
let ST=[];
function camAt(p){for(let i=1;i<ST.length;i++)if(p<=ST[i][0]){const[a,A]=ST[i-1],[b,B]=ST[i],q=sm((p-a)/(b-a||1));const lin=(p-a)/(b-a||1);const pan=A.z===B.z&&A.y===B.y;const k=pan?lin:q;return{x:lerp(A.x,B.x,k),y:lerp(A.y,B.y,k),z:Math.exp(lerp(Math.log(A.z),Math.log(B.z),k))};}return ST[ST.length-1][1];}
function camera(dt,p){
  let T=camAt(p);const f=S.flood;
  if(f&&f.id==='moth'){const z=Math.min((VW-24)/(L.bar.b-L.bar.a+30),L.phone?9:1.7);T={x:(L.bar.a+L.bar.b)/2,y:L.bar.y+(L.phone?10:-30),z};}
  else if(f&&f.id==='lobster'&&!L.phone){T={x:lerp(T.x,-60,.5),y:lerp(T.y,L.rooms[0].t+190,.55),z:Math.max(T.z,Math.min(1.02,VW/1480))};}
  else if(f&&f.t<.8&&!RM){const q=Math.sin(f.t/.8*Math.PI)*.5;T={x:lerp(T.x,f.m.x,q*.5),y:lerp(T.y,f.m.y-90,q*.5),z:T.z*(1+q*.18)};}
  const k=1-Math.exp(-dt*(f&&f.id==='moth'?4:11));cam.tx=lerp(cam.tx,T.x,k);cam.ty=lerp(cam.ty,T.y,k);cam.tz=lerp(cam.tz,T.z,k);
  const comp=L.phone?.92:.62,s=Math.sin(S.th),co=Math.cos(S.th),rx=cam.tx*co-cam.ty*s,ry=cam.tx*s+cam.ty*co;const cc=cam.ty>-60?0:comp;
  cam.x=lerp(cam.tx,rx,cc)+(S.shake?(Math.random()-.5)*S.shake:0);cam.y=lerp(cam.ty,ry,cc)+(S.shake?(Math.random()-.5)*S.shake:0);cam.z=cam.tz*(1-Math.abs(s)*(cam.tz<ST[0][1].z*1.15?.36:.16));
}
/* building → screen */
function toScreen(x,y){const s=Math.sin(S.th),k=Math.cos(S.th);return[(x*k-y*s-cam.x)*cam.z+VW/2,(x*s+y*k-cam.y)*cam.z+VH/2]}
function toBuild(X,Y){const wx=(X-VW/2)/cam.z+cam.x,wy=(Y-VH/2)/cam.z+cam.y,s=Math.sin(S.th),k=Math.cos(S.th);return[wx*k+wy*s,-wx*s+wy*k]}
function item(g,o){
  g.save();g.translate(o.x,o.y);
  let sq=0;if(o.bump){const q=(S.t-o.bump)/.4;if(q<1&&q>=0)sq=Math.sin(q*Math.PI*2)*(1-q)*.12;else if(q>=1)o.bump=0;}
  if(o.kind==='machine'){const t=S.t,op=o.open;const w=o.state==='loose'?clamp(-o.vx*.012,-.09,.09):o.a;g.rotate(w);let sx=o.s,sy=o.s*(1-sq);if(op){const q=S.flood&&S.flood.m===o?S.flood.t:9;const b=q<.5?Math.sin(q/.5*Math.PI)*.22:Math.sin(t*17)*.022*op;sx*=1+b;sy*=1-b*.7;g.rotate(Math.sin(t*23)*.02*op);}g.scale(sx,sy);put(g,MS[o.id]);
    if(op){g.save();const h=o.g.h;g.translate(-7,-h+80);g.scale(op,op);g.rotate(Math.sin(t*3)*.05);const p=new Path2D();const n=11;for(let i=0;i<n*2;i++){const a=i/(n*2)*TAU,k=i%2?.62:1;const X=Math.cos(a)*o.g.w*.46*k,Y=Math.sin(a)*40*k*1.1;i?p.lineTo(X,Y):p.moveTo(X,Y);}p.closePath();g.fillStyle=INK;g.fill(p);g.lineWidth=5;g.strokeStyle=YOL;g.lineJoin='round';g.stroke(p);g.lineWidth=2;g.strokeStyle=INK;g.stroke(p);
      for(const s of[-1,1]){g.fillStyle='#fff';g.beginPath();g.ellipse(s*15,-2,9,11,0,0,TAU);g.fill();g.fillStyle=INK;g.beginPath();g.arc(s*15+Math.sin(t*4)*3,0,4,0,TAU);g.fill();}g.restore();}
  }
  else if(o.kind==='person'){const k=L.ps;if(o.state==='cling'){}g.scale(k,k);if(o.state==='home'&&sq)g.scale(1+sq,1-sq);o.pose.liquid=clamp(-S.th*1.1-o.pose.lean*.2,-.9,.9);
    if(o.lift&&(o.state==='home')&&o.room===2){}drawPerson(g,o,o.pose,S.t);}
  else if(o.kind==='letter'){if(o.a){g.translate(0,0);}if(o.state!=='loose'&&o.a){g.translate(0,-o.bh/2);g.rotate(o.a);g.translate(0,o.bh/2);}else g.rotate(o.a);g.scale(1+sq,1-sq);put(g,o.sp.s);}
  else if(o.kind==='drink'){drink(g,o);}
  else{if(o.state!=='loose'&&o.a){g.translate(0,-o.bh/2);g.rotate(o.a);g.translate(0,o.bh/2);}else g.rotate(o.a);g.scale(1+sq,1-sq);
    if(o.sp==='tank')tank(g,o);put(g,TH[o.sp]);
    if(o.sp==='horseF'||o.sp==='horseB'){if(o.state==='loose'){g.save();g.translate(o.sp==='horseF'?-14:16,-92);g.fillStyle='#FFC4B0';g.strokeStyle=INK;g.lineWidth=2.4;g.beginPath();g.arc(0,0,14,0,TAU);g.fill();g.stroke();g.fillStyle=INK;g.beginPath();g.arc(-4,-2,2.2,0,TAU);g.arc(5,-2,2.2,0,TAU);g.fill();g.beginPath();g.ellipse(0,6,4,3.4,0,0,TAU);g.fill();g.restore();}}}
  g.restore();
}
function tank(g,o){const w=62,h=66;g.save();g.translate(0,-42);g.fillStyle='rgba(255,255,255,.55)';g.fillRect(-w,-h,w*2,h);g.save();g.beginPath();g.rect(-w,-h,w*2,h);g.clip();g.translate(0,-h*.72);g.rotate(clamp(-S.th+(o.vx||0)*-.02,-.7,.7));g.fillStyle='#58C3E8';g.fillRect(-120,0,240,140);g.fillStyle='#fff';g.fillRect(-120,-2,240,3.5);g.restore();
  g.save();g.beginPath();g.rect(-w,-h*.8,w*2,h*.8);g.clip();const t=S.t;for(let i=0;i<3;i++){const x=Math.sin(t*(.5+i*.17)+i*2)*40,y=-14-i*13,d=Math.cos(t*(.5+i*.17)+i*2)>0?1:-1;g.save();g.translate(x,y);g.scale(d,1);g.fillStyle=[TOM,YOL,PNK][i];g.strokeStyle=INK;g.lineWidth=1.8;g.beginPath();g.ellipse(0,0,9,5.4,0,0,TAU);g.moveTo(-8,0);g.lineTo(-15,-5);g.lineTo(-15,5);g.closePath();g.fill();g.stroke();g.fillStyle=INK;g.beginPath();g.arc(4,-1,1.5,0,TAU);g.fill();g.restore();}
  g.fillStyle=PID;g.strokeStyle=INK;g.lineWidth=1.6;for(const x of[-50,44]){g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+Math.sin(t)*6,-20,x+4,-38);g.quadraticCurveTo(x+10,-18,x+9,0);g.fill();g.stroke();}g.restore();
  g.strokeStyle=INK;g.lineWidth=3;g.strokeRect(-w,-h,w*2,h);g.restore();}
function plate(g,o){const w=L.tw-8,n=L.phone,near=cam.tz>ST[0][1].z*(L.phone?1.12:1.22),h=n?(near?88:34):(near?64:46),W=n&&!near?92:w;g.save();g.fillStyle=PAP;g.strokeStyle=INK;g.lineWidth=2.6;g.beginPath();g.roundRect(-W/2,8,W,h,5);g.fill();g.save();g.clip();g.fillStyle='#E8DDF5';g.fillRect(-W/2,8+h-6,W,6);g.restore();g.stroke();g.textAlign='center';g.textBaseline='alphabetic';
  const T=(t,s,y,f,col=INK,wt=400)=>{g.font=`${wt} ${s}px ${f}`;g.fillStyle=col;g.fillText(t,0,y)};
  if(!n){T(o.q.n,14,near?25:26,DISP);if(near)T(o.q.w,11.7,40,TXT,INK,700);T(o.q.p,20,near?63:46,DISP,'#C42410');}
  else if(!near)T(o.q.p,25,34,DISP,'#C42410');else{T(o.q.n,16.5,28,DISP);const a=o.q.w.split(' and ');T(a[0]+(a[1]?' and':''),17.5,46,TXT,INK,700);if(a[1])T(a[1],17.5,62,TXT,INK,700);T(o.q.p,23,a[1]?85:76,DISP,'#C42410');}g.restore();}
function drink(g,o){const k=o.q.k,w=L.tw;plate(g,o);g.save();
  // the sledge
  g.fillStyle=TOM;g.strokeStyle=INK;g.lineWidth=2.6;g.lineJoin='round';g.beginPath();g.roundRect(-w/2+3,-9,w-6,9,4);g.fill();g.stroke();
  g.translate(0,-9);const s=L.phone?1.2:1.12;g.scale(s,s);
  const cup=(p,liq,y)=>{g.fillStyle='rgba(255,255,255,.75)';g.fill(p);g.save();g.clip(p);g.translate(0,y);g.rotate(o.liq);g.fillStyle=o.q.col;g.fillRect(-60,0,120,70);g.fillStyle='rgba(255,255,255,.75)';g.fillRect(-60,-1,120,3);g.restore();g.lineWidth=2.6;g.strokeStyle=INK;g.stroke(p);};
  if(k===0){g.beginPath();g.moveTo(0,-20);g.lineTo(0,-2);g.stroke();g.fillStyle=PAP;g.beginPath();g.ellipse(0,-2,13,3,0,0,TAU);g.fill();g.stroke();cup(new Path2D('M-23-52L23-52Q20-20 0-19Q-20-20-23-52Z'),0,-42);
    g.fillStyle='#fff';g.lineWidth=2;g.save();g.translate(3,-46);g.rotate(-S.th*.8);g.beginPath();g.moveTo(-12,0);g.quadraticCurveTo(-6,-10,2,-6);g.quadraticCurveTo(2,-18,8,-18);g.quadraticCurveTo(14,-16,10,-8);g.quadraticCurveTo(12,4,2,4);g.quadraticCurveTo(-8,5,-12,0);g.fill();g.stroke();g.fillStyle='#F58A1F';g.beginPath();g.moveTo(12,-16);g.lineTo(18,-13);g.lineTo(11,-12);g.fill();g.restore();}
  if(k===1){cup(new Path2D('M-17-36L17-36L15 0L-15 0Z'),0,-24);for(const[x,y]of[[-4,-33],[7,-29]]){g.fillStyle=TOM;g.lineWidth=2;g.beginPath();g.arc(x,y,6.6,0,TAU);g.fill();g.stroke();}g.beginPath();g.moveTo(-4,-39);g.quadraticCurveTo(0,-52,11,-52);g.moveTo(7,-35);g.quadraticCurveTo(7,-46,11,-52);g.stroke();}
  if(k===2){cup(new Path2D('M-13-58L13-58L11 0L-11 0Z'),0,-47);g.save();g.translate(12,-60);put(g,TH.brolly);g.restore();g.fillStyle='#fff';g.globalAlpha=.6;g.fillRect(-7,-34,9,9);g.fillRect(0,-22,9,9);g.globalAlpha=1;}
  if(k===3){g.beginPath();g.moveTo(0,-18);g.lineTo(0,-2);g.stroke();g.fillStyle=PAP;g.beginPath();g.ellipse(0,-2,12,3,0,0,TAU);g.fill();g.stroke();cup(new Path2D('M-15-54Q-20-20 0-18Q20-20 15-54Z'),0,-42);const f=Math.sin(S.t*2.2)*.12;g.save();g.translate(15,-55);for(const q of[-1,1]){g.save();g.rotate(q*(.6+f));g.fillStyle=PNK;g.lineWidth=1.9;g.beginPath();g.ellipse(q*8,-2,9,6,0,0,TAU);g.fill();g.stroke();g.restore();}g.fillStyle='#8A4B2D';g.beginPath();g.ellipse(0,0,3,7,0,0,TAU);g.fill();g.stroke();g.restore();}
  if(k===4){cup(new Path2D('M-16-50L16-50L13 0L-13 0Z'),0,-38);g.fillStyle='#fff';g.lineWidth=2.4;g.beginPath();g.moveTo(-18,-46);g.quadraticCurveTo(-20,-56,-10,-55);g.quadraticCurveTo(-4,-63,4,-56);g.quadraticCurveTo(14,-62,17,-53);g.quadraticCurveTo(22,-44,12,-45);g.quadraticCurveTo(8,-38,2,-44);g.quadraticCurveTo(-8,-39,-18,-46);g.fill();g.stroke();}
  g.restore();}
function lampDraw(g,l){g.save();g.translate(l.x,l.y);g.rotate(-l.a);g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(0,l.len);g.stroke();g.translate(0,l.len);
  if(l.k===1){g.fillStyle='#D6E6F5';g.lineWidth=2.8;g.beginPath();g.arc(0,16,18,0,TAU);g.fill();g.stroke();g.save();g.clip();const cs=[PNK,YOL,PAP,PIS,TOM];for(let i=-2;i<3;i++)for(let j=0;j<5;j++){g.fillStyle=cs[(i*2+j*3+20+((S.t*2)|0))%5];g.fillRect(i*8-3.4,j*8-3,6.6,6.6);}g.restore();}
  else{g.fillStyle='rgba(255,249,200,.35)';g.beginPath();g.moveTo(-20,14);g.lineTo(20,14);g.lineTo(52,74);g.lineTo(-52,74);g.fill();g.fillStyle='#FFFBE0';g.lineWidth=2.4;g.beginPath();g.arc(0,15,8,0,TAU);g.fill();g.stroke();g.fillStyle=l.col;g.lineWidth=2.8;g.beginPath();g.moveTo(-7,-3);g.lineTo(7,-3);g.quadraticCurveTo(20,4,25,16);g.lineTo(-25,16);g.quadraticCurveTo(-20,4,-7,-3);g.closePath();g.fill();g.stroke();g.fillStyle='rgba(40,10,110,.18)';g.beginPath();g.moveTo(3,-3);g.lineTo(7,-3);g.quadraticCurveTo(20,4,25,16);g.lineTo(13,16);g.quadraticCurveTo(12,4,3,-3);g.fill();}
  g.restore();}
function gooseDraw(g,o){g.save();g.translate(o.x,o.y);g.scale(o.d*L.ps,L.ps);const w=Math.sin(o.ph);g.rotate(w*.09+(o.st===1?.12:0));
  for(const s of[0,1]){const k=Math.sin(o.ph+s*Math.PI);g.strokeStyle=INK;g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(-4+s*8,-16);g.lineTo(-4+s*8+k*9,-3-Math.max(0,Math.cos(o.ph+s*Math.PI))*6);g.stroke();g.strokeStyle='#F58A1F';g.lineWidth=3;g.stroke();g.fillStyle='#F58A1F';g.strokeStyle=INK;g.lineWidth=1.6;g.beginPath();g.ellipse(-1+s*8+k*9,-2-Math.max(0,Math.cos(o.ph+s*Math.PI))*6,7,3,0,0,TAU);g.fill();g.stroke();}
  put(g,TH.goose);const hk=S.t-(o.honk||-9)<.3,nx=22+Math.sin(o.ph*2)*3+(hk?9:0),ny=-68+(hk?14:0)-o.k*8;limb(g,12,-32,30,-46,nx,ny,9,'#fff');g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=2.3;g.beginPath();g.ellipse(nx+2,ny-3,9,7.4,.1,0,TAU);g.fill();g.stroke();g.fillStyle='#F58A1F';g.lineWidth=1.8;g.beginPath();if(hk){g.moveTo(nx+9,ny-8);g.lineTo(nx+26,ny-13);g.lineTo(nx+12,ny-3);g.lineTo(nx+25,ny+6);g.lineTo(nx+8,ny+2);}else{g.moveTo(nx+9,ny-7);g.lineTo(nx+24,ny-2);g.lineTo(nx+9,ny+1);}g.closePath();g.fill();g.stroke();g.fillStyle=INK;g.beginPath();g.arc(nx+4,ny-5,1.9,0,TAU);g.fill();g.strokeStyle=INK;g.lineWidth=1.8;g.beginPath();g.moveTo(nx,ny-10);g.lineTo(nx+8,ny-8);g.stroke();
  if(hk&&o.k>.55){g.scale(o.d,1);word2(g,'honk',o.d*(nx+20),ny-28,15);}g.restore();}
function word2(g,t,x,y,s,col=INK,f=DISP){g.font=`400 ${s}px ${f}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=s*.34;g.strokeStyle=PAP;g.strokeText(t,x,y);g.fillStyle=col;g.fillText(t,x,y);}
function render(p){
  const g=g2;g.setTransform(DPR,0,0,DPR,0,0);g.fillStyle=PIS;g.fillRect(0,0,VW,VH);
  const z=cam.z;
  // sky: a sun that is simply a sun, clouds, the town at a third of the speed
  g.save();g.translate(VW/2,VH/2);const pz=Math.pow(z/ST[0][1].z,.45)*ST[0][1].z,px=cam.x*.35,py=(cam.y-ST[0][1].y)*.55+ST[0][1].y;g.scale(pz,pz);g.translate(-px,-py);
  g.fillStyle='#D3E8A3';g.beginPath();g.arc(L.phone?250:930,L.roofY+(L.phone?-60:130),L.phone?170:270,0,TAU);g.fill();g.fillStyle=YOL;g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.arc(L.phone?250:890,L.roofY+(L.phone?-60:130),L.phone?80:130,0,TAU);g.fill();g.stroke();
  g.fillStyle=PAP;for(const[x,y,s,v]of(L.phone?[[-260,L.roofY-70,.8,5],[240,L.roofY+120,.6,8]]:[[-900,L.roofY+30,1.2,6],[-560,L.roofY-40,.7,9],[930,L.roofY+190,1,5],[-1180,L.roofY+260,.9,7]])){const X=x+((S.t*v+900)%240)-120;g.beginPath();g.ellipse(X,y,78*s,26*s,0,0,TAU);g.ellipse(X-34*s,y-16*s,34*s,28*s,0,0,TAU);g.ellipse(X+20*s,y-24*s,42*s,34*s,0,0,TAU);g.fill();}
  put(g,SKY);g.restore();
  // the world
  g.save();g.translate(VW/2,VH/2);g.scale(z,z);g.translate(-cam.x,-cam.y);
  ground(g);
  g.save();g.rotate(S.th);
  // train and buffers
  g.save();g.translate(train.x,L.roofY-16);put(g,TRAIN);g.restore();
  put(g,SHELL);liveSigns(g);floodPaint(g);
  if(cleaner){const q=cleaner;g.save();g.translate(q.x,q.y);g.rotate(-q.a);g.strokeStyle=INK;g.lineWidth=2.4;g.beginPath();g.moveTo(0,-16);g.lineTo(-30,q.len);g.moveTo(0,-16);g.lineTo(30,q.len);g.stroke();g.translate(0,q.len-40);put(g,CLEAN);g.restore();}
  const [A,B,C]=L.rooms;
  g.save();g.translate(L.x1-L.SW,A.f);put(g,STA);g.restore();g.save();g.translate(L.x0+L.SW,B.f);put(g,STB);g.restore();if(L.phone){g.save();g.translate(0,L.deck.y);put(g,DECK);g.restore();}
  // giraffe
  g.save();const gx=giraffe.x,bf=C.f;if(!L.phone){g.translate(gx-54,bf);put(g,GIRB);g.restore();g.save();}
  const hx=gx+giraffe.a*46,hy=giraffe.y,base=[gx-(L.phone?0:2),L.phone?B.f:bf-168];limb(g,base[0],base[1],gx-14-giraffe.a*20,(base[1]+hy)/2,hx-8,hy-4,L.phone?22:27,YOL);
  g.fillStyle='#D9762B';for(let i=1;i<9;i++){const q=i/9,a=(1-q)*(1-q),b=2*q*(1-q),d=q*q;g.beginPath();g.ellipse(a*base[0]+b*(gx-14-giraffe.a*20)+d*(hx-8)+(i%2?5:-5),a*base[1]+b*(base[1]+hy)/2+d*(hy-4),6,8,0,0,TAU);g.fill();}
  if(!L.phone){g.fillStyle='#D98A3D';g.strokeStyle=INK;g.lineWidth=2.6;for(const s of[-1,1]){g.beginPath();g.moveTo(gx-6+s*40,B.f+1);g.lineTo(gx-6+s*15,B.f-9);g.lineTo(gx-6+s*22,B.f+10);g.lineTo(gx-6+s*16,B.f+24);g.lineTo(gx-6+s*40,B.f+23);g.closePath();g.fill();g.stroke();}}
  g.translate(hx,hy);g.rotate(giraffe.a*.6);put(g,GIRH);g.restore();
  for(const l of lamps)lampDraw(g,l);
  balloons(g);
  const by=(k,r,z)=>items.filter(o=>o.state!=='aboard'&&(k==null||o.kind===k)&&o.room===r&&(z==null||o.z===z));
  if(!CACHE.r){CACHE.r=[0,1,2].map(r=>[by(null,r,0),by(null,r,1),by(null,r,2)]);}
  for(const r of[0,1,2]){const Z=CACHE.r[r];for(const o of Z[0])if(o.state!=='aboard')item(g,o);
    for(const o of Z[1])if(o.state!=='aboard')item(g,o);
    if(r===1){g.save();g.translate((L.bar.a+L.bar.b)/2,L.bar.y);put(g,COUNTER);g.restore();for(const o of drinks)if(!(S.flood&&S.flood.id==='moth'&&S.flood.t>.3&&0))item(g,o);}
    for(const o of Z[2])item(g,o);}
  gary(g);
  // ball in its cradle, or on its way
  if(!L.phone||1){g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.moveTo(ball.home.x-20,ball.home.y-10);g.quadraticCurveTo(ball.home.x-16,ball.home.y+20,ball.home.x+4,ball.home.y+19);g.stroke();}
  g.save();g.translate(ball.x,ball.y);g.rotate(ball.state==='home'?0:0);if(ball.sp>5&&ball.state==='loose'){g.fillStyle='rgba(255,255,255,.45)';const v=ball.body.velocity;for(let i=1;i<4;i++){g.beginPath();g.arc(-v.x*i*1.7,-v.y*i*1.7,ball.r*(1-i*.2),0,TAU);g.fill();}}put(g,BIG.steel);g.restore();
  geese.sort((a,b)=>a.z-b.z);for(const o of geese)if(o.x!=null)gooseDraw(g,o);
  floodFront(g);
  for(const h of hats){g.save();g.translate(h.x,h.y);g.rotate(h.a||0);g.scale(L.ps,L.ps);put(g,HATS[h.n]);g.restore();}
  // roof
  for(const o of letters)item(g,o);
  for(const q of pigeons){g.save();if(q.home){const e=q.land?clamp((S.t-q.land)/1.1,0,1):1;const hx=q.hx??(q.hx=q.x);if(q.land)q.x=lerp(q.x0,q.hx,sm(e)),q.y=lerp(q.y0,L.roofY-18,sm(e));g.translate(q.x,q.y);if(e<1)g.translate(0,Math.sin(S.t*40)*3);g.scale(q.f,1+Math.max(0,Math.sin(S.t*2+q.s)-.93)*-3);}else{g.translate(q.x,q.y);g.scale(q.f,1);}
    put(g,PIG);if(!q.home||(q.land&&S.t-q.land<1.1)){g.fillStyle='#C9D3E6';g.strokeStyle=INK;g.lineWidth=2;g.beginPath();const w=Math.sin(S.t*34+q.s)*22;g.moveTo(-6,-12);g.quadraticCurveTo(-14,-18+w,-26,-14+w);g.quadraticCurveTo(-12,-4,4,-8);g.fill();g.stroke();}g.restore();}
  for(const q of puffs){g.globalAlpha=clamp(q.l,0,1);g.fillStyle=q.col||PAP;g.strokeStyle=INK;g.lineWidth=1.6;g.beginPath();g.arc(q.x,q.y,q.r*(1.6-q.l*.6),0,TAU);g.fill();g.stroke();g.globalAlpha=1;}
  for(const b of bubbles)bubble(g,b);
  g.restore();
  g.restore();
}
const CACHE={r:null};
/* balloons point the other way from everybody */
function balloons(g){const C=L.rooms[2];if(!balloons.k)balloons.k=[];const an=L.phone?[[L.x0+L.W*.13,40]]:[[-214,44],[-88,44],[560,8],[-600,30]];an.forEach(([x,h],i)=>{const q=balloons.k[i]||(balloons.k[i]={a:0,v:0});const tg=-S.th;q.v+=((-S.th*1.0+Math.sin(S.t*.7+i)*.05-q.a)*16-S.al*.02)*.016;q.v*=.95;q.a+=q.v*.016;const len=(C.f-C.t)*(i>1?.50:.29);g.save();g.beginPath();g.rect(L.x0,C.t,L.W,C.f-C.t);g.clip();g.translate(x,C.f-h);g.rotate(q.a);
    [[-20,-len,TOM],[17,-len-10,YOL],[0,-len-34,PNK]].forEach(([X,Y,k],j)=>{g.strokeStyle=INK;g.lineWidth=1.5;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(X*.4,Y*.5,X,Y+20);g.stroke();g.fillStyle=k;g.lineWidth=2.5;g.beginPath();g.ellipse(X,Y,15,19,X*.01,0,TAU);g.fill();g.stroke();g.beginPath();g.moveTo(X-4,Y+23);g.lineTo(X+4,Y+23);g.lineTo(X,Y+17);g.closePath();g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.ellipse(X-5,Y-7,3.4,5.6,.4,0,TAU);g.fill();});g.restore();});}
/* Gary. It is his party and he has eyes only for the lamp */
function gary(g){const l=lamps.find(q=>q.room===2&&q.k===0);if(!l)return;const t=S.t,lx=l.x+Math.sin(l.a)*(l.len+16),ly=l.y+Math.cos(l.a)*(l.len+16);const x=lx+Math.cos(t*1.9)*46+Math.sin(t*5.1)*7,y=ly+16+Math.sin(t*2.7)*20;g.save();g.translate(x,y);g.rotate(Math.sin(t*3)*.25);const f=Math.abs(Math.sin(t*21));g.strokeStyle=INK;g.lineWidth=1.8;for(const s of[-1,1]){g.save();g.scale(s*(.35+f*.65),1);g.fillStyle=TOM;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(8,-17,24,-14,21,-3);g.bezierCurveTo(18,8,6,9,0,3);g.fill();g.stroke();g.restore();}g.fillStyle='#8A4B2D';g.beginPath();g.ellipse(0,1,4,9,0,0,TAU);g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(-2.5,-6,2.6,0,TAU);g.arc(2.5,-6,2.6,0,TAU);g.fill();g.stroke();g.fillStyle=YOL;g.beginPath();g.moveTo(-5,-9);g.lineTo(5,-9);g.lineTo(1,-22);g.closePath();g.fill();g.stroke();g.restore();}
function liveSigns(g){
  // the one honest sign in the building
  const s=S.mode==='level'?Math.floor(S.t-S.level0):0,b=Math.floor(Math.max(S.best,s));const m=n=>n<60?n+(n===1?' second':' seconds'):Math.floor(n/60)+' min '+(n%60)+' s';
  g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';g.font=`800 ${L.phone?0:19}px ${TXT}`;if(!L.phone)g.fillText(S.mode==='level'?`This building has been level for ${m(s)}. Record: ${m(b)}`:'This building is not currently level',L.x1-300,-L.base/2+3);
  // a spirit level over the bar: the bubble goes up, as bubbles do
  const B=L.rooms[1],x=L.phone?L.x0+58:(L.bar.a+L.bar.b)/2-230,y=B.t+(L.phone?22:12),w=L.phone?92:190;g.save();g.translate(x,y);g.fillStyle=YOL;g.strokeStyle=INK;g.lineWidth=2.6;g.beginPath();g.roundRect(-w/2,-9,w,19,4);g.fill();g.stroke();g.fillStyle=PIS;g.beginPath();g.roundRect(-34,-5,68,11,5);g.fill();g.stroke();g.fillStyle='#fff';g.lineWidth=1.8;g.beginPath();g.ellipse(clamp(-S.th*95,-26,26),.5,7,4,0,0,TAU);g.fill();g.stroke();g.beginPath();g.moveTo(-11,-5);g.lineTo(-11,6);g.moveTo(11,-5);g.lineTo(11,6);g.stroke();g.restore();
  // a portrait hung crooked. Tip the place to the left and it is the only straight thing in it
  if(!L.phone){const C=L.rooms[2];g.save();g.translate(L.x0+L.W*.884,C.t+30);g.rotate(.21);g.fillStyle='#8A4B2D';g.lineWidth=2.6;g.strokeStyle=INK;g.fillRect(-24,0,48,56);g.strokeRect(-24,0,48,56);g.fillStyle=PIS;g.fillRect(-18,6,36,44);g.strokeRect(-18,6,36,44);g.fillStyle='#FFC4B0';g.beginPath();g.ellipse(0,26,9,11,0,0,TAU);g.fill();g.stroke();g.fillStyle=INK;g.fillRect(-10,12,20,5);g.fillRect(-5,24,2.5,2.5);g.fillRect(3,24,2.5,2.5);g.fillRect(-13,40,26,10);g.restore();}
}
function bubble(g,b){const q=S.t-b.t0,o=b.o,k=sm(q/.16)*sm((b.d-q)/.16);if(k<=0)return;const fs=L.phone?21:17;g.save();g.font=`800 ${fs}px ${TXT}`;const ls=b.s.split('|'),w=Math.max(...ls.map(s=>g.measureText(s).width))+30,h=ls.length*fs*1.15+20;let x=clamp(o.x,L.x0+w/2+4,L.x1-w/2-4),y=o.y-168*L.ps-h/2;const r=L.rooms[o.room];y=Math.max(y,r.t+h/2-14);g.translate(x,y);g.scale(k,k);g.fillStyle=PAP;g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.roundRect(-w/2,-h/2,w,h,14);g.fill();g.stroke();const tx=clamp(o.x-x,-w/2+16,w/2-16);g.beginPath();g.moveTo(tx-8,h/2-1.5);g.lineTo(tx+2,h/2+13);g.lineTo(tx+9,h/2-1.5);g.fill();g.stroke();g.fillRect(tx-7,h/2-5,15,5);g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';ls.forEach((s,i)=>g.fillText(s,0,(i-(ls.length-1)/2)*fs*1.15+1));g.restore();}
/* what it stands on */
function ground(g){
  const w=5000,hw=L.W/2+L.wall+(L.phone?26:40),dy=L.phone?186:240;
  // the pit, then the hill with the egg on it
  g.fillStyle='#A9CF66';g.fillRect(-hw,0,hw*2,dy+400);
  g.fillStyle=PNK;g.strokeStyle=INK;g.lineWidth=4;const p=new Path2D();p.moveTo(-w,0);p.lineTo(-hw,0);p.lineTo(-hw+6,dy);p.quadraticCurveTo(-hw*.4,dy*.62,-58,76);p.quadraticCurveTo(0,60,58,76);p.quadraticCurveTo(hw*.4,dy*.62,hw-6,dy);p.lineTo(hw,0);p.lineTo(w,0);p.lineTo(w,3000);p.lineTo(-w,3000);p.closePath();g.fill(p);
  g.save();g.clip(p);g.fillStyle='#F2468F';for(let i=0;i<150;i++){const x=((i*197)%2600)-1300,y=20+((i*83)%900);g.beginPath();g.ellipse(x,y,5+(i%4)*2,3+(i%3),i,0,TAU);g.fill();}g.restore();g.stroke(p);
  // things nobody has come back for
  if(!L.phone){g.save();g.translate(-236,236);g.rotate(-.42);g.scale(.62,.62);put(g,LET.L.s);g.restore();g.save();g.translate(-178,214);g.rotate(-.1);g.fillStyle=INK;g.font=`800 17px ${TXT}`;g.textAlign='left';g.fillText('spare',0,0);g.restore();}
  g.save();g.translate(L.phone?150:250,L.phone?176:226);const wv=Math.sin(S.t*1.6)*3;limb(g,-44,8,-20,-26+wv,0,2,12,'#FFB9A0');limb(g,0,2,18,26-wv,34,-14,12,'#FFB9A0');g.fillStyle='#fff';g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.arc(36,-18,4,0,TAU);g.fill();g.stroke();g.fillStyle=INK;g.beginPath();g.arc(37,-18,1.8,0,TAU);g.fill();g.translate(34,-21);g.rotate(.2);g.scale(.42,.42);put(g,HATS.boater);g.restore();
  // pavement
  for(const s of[-1,1]){const a=s<0?-w:hw,b=s<0?-hw:w;g.fillStyle=PAP;g.fillRect(a,0,b-a,16);g.strokeRect(a,0,b-a,16);for(let x=0;x<34;x++){const X=s*(hw+x*62);g.beginPath();g.moveTo(X,0);g.lineTo(X,16);g.stroke();}}
  // nest, egg
  g.save();g.translate(0,70);g.strokeStyle='#8A4B2D';g.lineWidth=4;for(let i=0;i<26;i++){const a=(i*47)%110-55;g.beginPath();g.moveTo(a-18,6+(i%4)*3);g.quadraticCurveTo(a,-6+(i%5)*2,a+20,4+(i%3)*4);g.stroke();}
  const sq=clamp(Math.abs(S.th)*.25,0,.12);g.save();g.scale(1+sq*.5,1-sq*.3);g.fillStyle=PAP;g.strokeStyle=INK;g.lineWidth=3.6;g.beginPath();g.moveTo(0,-70);g.bezierCurveTo(26,-68,34,-34,32,-18);g.bezierCurveTo(28,6,-28,6,-32,-18);g.bezierCurveTo(-34,-34,-26,-68,0,-70);g.fill();g.stroke();g.fillStyle='rgba(40,10,110,.15)';g.beginPath();g.moveTo(14,-64);g.bezierCurveTo(30,-52,34,-34,32,-18);g.bezierCurveTo(28,6,-10,6,-20,2);g.bezierCurveTo(14,-2,26,-30,14,-64);g.fill();
  if(S.tips>2){g.strokeStyle=INK;g.lineWidth=2.4;g.beginPath();g.moveTo(-14,-52);g.lineTo(-6,-44);g.lineTo(-12,-36);g.lineTo(-3,-28);if(S.tips>5)g.lineTo(-10,-18),g.lineTo(2,-10);g.stroke();}g.restore();
  g.strokeStyle='#8A4B2D';g.lineWidth=4;for(let i=0;i<14;i++){const a=(i*31)%90-45;g.beginPath();g.moveTo(a-16,2+(i%3)*4);g.quadraticCurveTo(a,10,a+18,1+(i%4)*3);g.stroke();}g.restore();
  // its goose
  g.save();const gz=L.phone?1.15:1.5,gx=L.phone?-104:-150;g.translate(gx,L.phone?100:112);g.scale(gz,gz);gooseDraw(g,{x:0,y:0,d:1,ph:Math.PI/2+Math.sin(S.t*.8)*.1,k:.4,honk:Math.abs(S.th)>.1?S.t:-9});g.restore();
  if(!L.phone){g.save();g.translate(150,112);g.scale(1.15,1.15);g.fillStyle=YOL;g.strokeStyle=INK;g.lineWidth=2.6;g.rotate(.04);g.beginPath();g.roundRect(-76,-76,152,48,5);g.fill();g.stroke();g.fillStyle='#8A4B2D';g.fillRect(-4,-28,8,30);g.strokeRect(-4,-28,8,30);g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';g.font=`800 15px ${TXT}`;g.fillText('Load-bearing egg.',0,-59);g.fillText('Do not boil.',0,-42);g.restore();}
}
