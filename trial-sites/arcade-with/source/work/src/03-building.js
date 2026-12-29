/* ---------- the building. 0,0 is the point it stands on; up is minus. ---------- */
function layout(phone){
  const L=phone?{phone,W:640,H:[414,344,310],SW:128,ps:1.16}:{phone,W:1360,H:[244,240,238],SW:168,ps:1};
  L.slab=24;L.base=60;L.wall=30;L.roof=44;
  const f2=-L.base,f1=f2-L.H[2]-L.slab,f0=f1-L.H[1]-L.slab,x0=-L.W/2,x1=L.W/2;
  L.rooms=[{f:f0,t:f0-L.H[0],a:x0,b:x1-L.SW},{f:f1,t:f1-L.H[1],a:x0+L.SW,b:x1},{f:f2,t:f2-L.H[2],a:x0,b:x1}];
  L.x0=x0;L.x1=x1;L.roofY=f0-L.H[0]-L.roof;L.top=L.roofY-(phone?150:170);
  L.bar=phone?{a:x0+L.SW+6,b:x1-10,y:f1-92}:{a:x0+L.SW+52,b:x1-L.SW-22,y:f1-76};
  if(phone){L.shelf={a:x0+L.SW+60,b:x1-20,y:f1-262};L.deck={a:x0,b:x1-L.SW-4,y:f0-214};}
  return L;
}
const goosePrint=(x,y,s,col)=>{for(const a of[-.5,0,.5])flat(poly([[x,y],[x+Math.sin(a)*s-1.5,y-Math.cos(a)*s],[x+Math.sin(a)*s+1.5,y-Math.cos(a)*s+1]],.5),col);};
function frame(x,y,w,h,col,fn,rot=0){at(x,y,rot,()=>{form(box(-w/2-5,-h/2-5,w+10,h+10,2),col,{sh:4,lw:2.4});const p=box(-w/2,-h/2,w,h,1);flat(p,PAP);within(p,fn);inkl(p,1.8);});}
function sign(t,x,y,w,h,bg,fg,size,rot=0,o={}){at(x,y,rot,()=>{form(box(-w/2,-h/2,w,h,4),bg,{sh:3,lw:2.3});const L=t.split('|');L.forEach((s,i)=>(o.d?word:say)(s,0,(i-(L.length-1)/2)*size*1.08+1,size,fg));if(!o.n)for(const s of[-1,1]){flat(ell(s*(w/2-5),-h/2+5,1.8),INK)}});}
function bottle(x,y,h,col,k){const w=h*.3;let p;
  if(k===0)p=curve([[-w*.18,-h],[w*.18,-h],[w*.2,-h*.68],[w*.5,-h*.5],[w*.5,-2],[0,0],[-w*.5,-2],[-w*.5,-h*.5],[-w*.2,-h*.68]]);
  else if(k===1)p=box(-w*.6,-h*.72,w*1.2,h*.72,3);else if(k===2)p=curve([[-w*.16,-h],[w*.16,-h],[w*.18,-h*.6],[w*.75,-h*.3],[w*.5,0],[-w*.5,0],[-w*.75,-h*.3],[-w*.18,-h*.6]]);
  else p=poly([[-w*.2,-h*1.1],[w*.2,-h*1.1],[w*.25,-h*.8],[w*.42,-h*.7],[w*.42,0],[-w*.42,0],[-w*.42,-h*.7],[-w*.25,-h*.8]],2);
  at(x,y,j(.05),()=>{form(p,col,{sh:3,hi:1.6,lw:1.7});form(box(-w*.36,-h*.42,w*.72,h*.24,1),PAP,{sh:0,lw:1});if(k===1)form(box(-w*.24,-h*.86,w*.48,h*.16,1),INK,{sh:0,lw:1});if(R()<.3)flat(ell(0,-h*.3,2),TOM);else inkl(line(-w*.2,-h*.33,w*.2,-h*.33),.9);});}
function steps(x,y0,y1,w,dir){ // from the upper floor edge down to the lower floor
  const n=9,hh=(y1-y0)/n,ww=w/n;const pts=[[x,y0]];
  for(let i=0;i<n;i++){pts.push([x+dir*ww*(i+1),y0+hh*i]);pts.push([x+dir*ww*(i+1),y0+hh*(i+1)]);}
  const u=pts.concat([[x+dir*(w-ww*1.6),y1],[x-dir*2,y0+hh*1.5]]);const p=poly(u,1);form(p,PIS,{sh:5,lw:2.8});
  for(let i=0;i<n;i++){const X=x+dir*ww*i;flat(box(Math.min(X,X+dir*ww)+1,y0+hh*i+1,ww-2,4,0),i%2?TOM:PAP);inkl(line(X,y0+hh*i,X+dir*ww,y0+hh*i),2.2);}
  // rail
  for(let i=0;i<=n;i+=2){const X=x+dir*(ww*i+4),Y=y0+hh*i;inkl(line(X,Y,X,Y-44),2.6);}
  inkl(line(x+dir*4,y0-46,x+dir*(w-4),y1-46),7);c.strokeStyle=YOL;c.lineWidth=3.4;c.stroke(line(x+dir*4,y0-46,x+dir*(w-4),y1-46));
}
function drawShell(L){
  const {x0,x1,W,rooms:Rm,phone}=L,[A,B,C]=Rm,w=L.wall;
  // brick body
  const body=box(x0-w,L.roofY,W+2*w,-L.roofY,4);form(body,TOM,{sh:0,lw:0});
  within(body,()=>{for(let y=L.roofY,r=0;y<0;y+=12,r++){for(let x=x0-w-20;x<x1+w+20;x+=26){const X=x+(r%2)*13;if(X>x0&&X<x1-26&&y>L.roofY+4&&y<-L.base-4&&!(y<A.t+100))continue;if(R()<.16)flat(box(X+1,y+1,24,10,1),mix(TOM,R()<.5?PNK:INK,.22));}
    c.strokeStyle='rgba(30,18,64,.34)';c.lineWidth=1.1;c.beginPath();c.moveTo(x0-w,y);c.lineTo(x1+w,y+j(1));c.stroke();}});
  // rooms
  const walls=[YOL,PNK,COB],names=['A','B','C'];
  Rm.forEach((r,i)=>{const H=r.f-r.t;let p;
    if(i===0){const k=phone?70:96;p=new Path2D();p.moveTo(x0,r.f);p.lineTo(x0,r.t+k);p.quadraticCurveTo(x0+8,r.t+4,x0+k*2.2,r.t);p.lineTo(x1-k*2.2,r.t);p.quadraticCurveTo(x1-8,r.t+4,x1,r.t+k);p.lineTo(x1,r.f);p.closePath();}
    else{p=new Path2D();p.addPath(box(x0,r.t,W,H,2));const o=new Path2D();o.rect(i===1?x1-L.SW:x0,r.t-L.slab-1,L.SW,L.slab+3);p.addPath(o);}
    L['clip'+i]=p;flat(p,walls[i]);
    within(p,()=>{
      if(i===0){for(let y=r.t+14,q=0;y<r.f-30;y+=30,q++)for(let x=x0+10;x<x1;x+=38)goosePrint(x+(q%2)*19,y,8,'#F2AE0C');}
      if(i===1){for(let x=x0;x<x1;x+=28)flat(box(x,r.t-30,13,H+30,0),'#FF74AF');for(let x=x0+6;x<x1;x+=28)for(let y=r.t+16;y<r.f;y+=34)flat(ell(x,y,2.2),PAP);}
      if(i===2){for(let k=0;k<(phone?90:170);k++){const x=rnd(x0,x1),y=rnd(r.t,r.f-20),q=R();at(x,y,R()*6,()=>flat(q<.4?poly([[0,-5],[5,4],[-5,4]],1):q<.7?box(-6,-1.5,12,3,1):ell(0,0,3),q<.33?'#4F78FF':q<.66?'#1739B8':'#6F92FF'));}}
      // wainscot and skirting
      if(i===0){flat(box(x0,r.f-30,W,30,0),PAP);for(let x=x0,q=0;x<x1;x+=15,q++)for(const v of[0,1])if((q+v)%2)flat(box(x,r.f-30+v*15,15,15,0),TOM);inkl(line(x0,r.f-31,x1,r.f-31),2.6);}
      if(i===2){flat(box(x0,r.f-46,W,46,0),PIS);for(let x=x0;x<x1;x+=22)inkl(line(x,r.f-44,x,r.f),1.2,'#5E8E2D');inkl(line(x0,r.f-47,x1,r.f-47),2.6);}
      // the light comes in from the top left
      c.fillStyle='rgba(40,10,110,.10)';if(i===0)c.fillRect(x0,r.t,W,13);else c.fillRect(i===1?x0:x0+L.SW,r.t,W-L.SW,13);c.fillRect(x0,r.t,7,H);
    });});
  // arch stones
  {const k=phone?70:96,ks=(s)=>{for(let i=0;i<7;i++){const t=i/7,t2=(i+1)/7,q=(t,o)=>{const X=(1-t)*(1-t)*0+2*(1-t)*t*8+t*t*k*2.2,Y=(1-t)*(1-t)*k+2*(1-t)*t*4;const e=o*(1);return[s<0?x0+X-e*(1-t)*.9:x1-X+e*(1-t)*.9,A.t+Y-e*t]};
      form(poly([q(t,0),q(t2,0),q(t2,17),q(t,17)],1),i%2?'#FF8A6B':PAP,{sh:3,lw:2});}};ks(-1);ks(1);}
  // floors
  const plank=(xa,xb,y,h,col)=>{const p=box(xa,y,xb-xa,h,2);form(p,col,{sh:0,lw:2.8});within(p,()=>{flat(box(xa,y+h*.45,xb-xa,h,0),mix(col,INK,.2));for(let x=xa+rnd(20,50);x<xb;x+=rnd(48,92)){inkl(line(x,y,x,y+h*.45),1.4);}});inkl(line(xa,y+h*.45,xb,y+h*.45),1.7);};
  plank(x0,x1-L.SW,A.f,L.slab,'#D98A3D');plank(x0+L.SW,x1,B.f,L.slab,'#D98A3D');
  form(box(x0-w,C.f,W+2*w,L.base,3),PAP,{sh:5,lw:3});for(let x=x0-w+58;x<x1+w;x+=76)inkl(line(x,C.f+2,x+j(2),0),1.6,'#A79FC9');
  // between the floors, where the building keeps its small print
  {const nook=(x,y,w,fn)=>at(x,y,0,()=>{const p=box(-w/2,3,w,18,5);flat(p,'#FFE3B8');within(p,fn);inkl(p,2);}),mouse=(x,y,f,col='#8E93A8')=>at(x,y,0,()=>{form(ell(0,-5,6.4,5),col,{sh:2,lw:1.5});form(ell(5*f,-9,4,3.6),col,{sh:0,lw:1.4});flat(ell(3*f,-13,2.4),PNK);flat(ell(6*f,-9.4,1),INK);inkl(curve([[-6*f,-3],[-12*f,-2],[-15*f,-6]],false),1.3);});
    const f0=A.f,f1=B.f,P=phone;
    nook(P?-190:-330,f0,64,()=>{form(box(12,5,15,16,2),TOM,{sh:0,lw:1.4});flat(box(15,8,9,6,1),PIS);mouse(-2,21,1);});
    nook(P?20:-20,f0,50,()=>{for(let i=0;i<9;i++)form(ell(-17+(i*13)%36,19-(i%3)*3.6,4.4,3),YOL,{sh:0,lw:1.1});});
    nook(P?110:320,f0,70,()=>{form(box(-28,14,56,3,1),COB,{sh:0,lw:1.2});mouse(-16,14,1,'#C98253');mouse(14,14,-1);form(box(-2,7,5,7,1),YOL,{sh:0,lw:1});});
    nook(P?-30:-250,f1,58,()=>{form(box(-24,13,42,8,3),PNK,{sh:0,lw:1.3});mouse(-4,14,1);say('z',18,9,8);});
    nook(P?130:300,f1,74,()=>{mouse(-22,21,1);mouse(-6,21,1,'#C98253');mouse(10,21,1);form(ell(28,15,5,6),PAP,{sh:0,lw:1.3});});
    if(!P){nook(520,f1,48,()=>{form(ell(-8,16,8,4),INK,{sh:0,lw:1});form(box(0,8,14,8,2),TOM,{sh:0,lw:1.2});});}}
  // back walls, then stairs
  wallThings(L);
  steps(x1-L.SW,A.f,B.f,L.SW-6,1);steps(x0+L.SW,B.f,C.f,L.SW-6,-1);
  if(phone){const d=L.deck;for(let x=d.a+14;x<d.b;x+=(d.b-d.a-28)/3-.1)form(box(x-5,d.y+12,10,A.f-d.y-12,1),COB,{sh:3,lw:2.2});plank(d.a,d.b,d.y,15,COB);
    const lx=d.b-14;for(let i=0;i<14;i++)inkl(line(lx,A.f-6-i*15,lx+18,A.f-6-i*15),2.4);inkl(line(lx,A.f,lx,d.y-24),3);inkl(line(lx+18,A.f,lx+18,d.y-24),3);}
  // the cut wall edges, hatched
  for(const s of[-1,1]){const X=s<0?x0-w:x1;const p=box(X,L.roofY,w,-L.roofY-L.base+2,2);inkl(p,3.2);within(p,()=>{for(let y=L.roofY;y<0;y+=9)inkl(line(X,y+w*.7,X+w,y),1.1,'rgba(30,18,64,.55)')});}
  // roof: the railway
  form(box(x0-w-14,L.roofY-6,W+2*w+28,15,3),PAP,{sh:4,lw:3});for(let x=x0-w;x<x1+w;x+=17)flat(box(x,L.roofY-13,9,7,0),'#8A4B2D');
  form(box(x0-w-10,L.roofY-18,W+2*w+20,5,1),'#8E93A8',{sh:2,lw:1.8});
  for(let x=x0-w+30;x<x1+w-20;x+=46)form(poly([[x,L.roofY+9],[x+16,L.roofY+9],[x+13,L.roofY+21],[x+3,L.roofY+21]],2),PAP,{sh:2,lw:1.8});
  for(const s of[-1,1]){const X=s<0?x0-w-14:x1+w-6;form(box(X,L.roofY-66,20,60,3),PAP,{sh:4,lw:2.8});form(box(X-4,L.roofY-74,28,12,3),TOM,{sh:3,lw:2.4});flat(box(X+3,L.roofY-50,14,9,0),TOM);flat(box(X+3,L.roofY-32,14,9,0),TOM);}
  // outside: drainpipe, plaque
  {const X=x1+w+9;inkl(line(X,L.roofY+16,X,-16),13);c.strokeStyle=PID;c.lineWidth=7;c.stroke(line(X,L.roofY+16,X,-16));for(let y=L.roofY+70;y<-40;y+=150)form(box(X-10,y,20,9,2),INK,{sh:0,lw:1});}
  word('40 BARROW STREET, GLASGOW',phone?0:x0+250,-L.base/2+3,phone?25:23,INK);
  
}
function wallThings(L){
  const {x0,x1,W,rooms:[A,B,C],phone}=L,X=(f)=>x0+W*f;
  // ---- machines room
  {const t=A.t,f=A.f,hi=phone?t+52:t+42;
    // air duct with somebody in it
    const dy=phone?t+34:t+20;form(box(X(phone?.18:.28),dy-13,W*(phone?.62:.46),26,3),'#C9D3E6',{sh:5,hi:3,lw:2.5});for(let i=0;i<(phone?5:9);i++)inkl(line(X(phone?.22:.31)+i*68,dy-13,X(phone?.22:.31)+i*68,dy+13),1.8);
    form(box(X(phone?.5:.52),dy-9,50,18,1),INK,{sh:0,lw:1.6});for(const s of[0,18]){form(ell(X(phone?.5:.52)+16+s,dy,6.5,6),'#fff',{sh:0,lw:1.2});flat(ell(X(phone?.5:.52)+18+s,dy+1.5,2.6),INK);}
    // trophies, only ever for geese
    if(!phone){const sx=X(.075),sy=t+112;form(box(sx-62,sy,124,8,1),'#8A4B2D',{sh:2,lw:2.2});[-44,-14,16,45].forEach((d,i)=>at(sx+d,sy,0,()=>{form(box(-10,-9,20,9,1),INK,{sh:0,lw:1.4});form(curve([[-9,-34],[9,-34],[6,-18],[2,-9],[-2,-9],[-6,-18]]),YOL,{sh:3,hi:1.5,lw:1.9});inkl(arc(-10,-27,5,1.4,4.9),1.7);inkl(arc(10,-27,5,-1.7,1.7),1.7);say(String(i+1),0,-25,10);}));sign('Goose of the month',sx,sy+22,118,18,PAP,INK,11.5);}
    // the window, with a pigeon looking in
    const wx=phone?X(.89):X(.86),wy=phone?t+150:t+88;form(box(wx-34,wy-34,68,66,2),PAP,{sh:3,lw:2.5});flat(box(wx-28,wy-28,56,54,1),'#BFE6F2');flat(ell(wx+10,wy-12,13,6),'#fff');inkl(line(wx,wy-28,wx,wy+26),2.2);
    at(wx-10,wy+26,0,()=>{form(curve([[-13,0],[-12,-16],[-4,-30],[4,-33],[9,-26],[8,-15],[16,-2],[8,0]]),'#8E93A8',{sh:4,lw:2});flat(ell(4,-26,2.6),TOM);flat(poly([[9,-27],[16,-24],[8,-22]],1),YOL);});form(box(wx-38,wy+27,76,8,2),PAP,{sh:2,lw:2.3});
    if(phone)sign('Tokens|50p',X(.895),t+250,92,54,TOM,PAP,20,.03,{d:1});
    // staff door by the stairs
    if(!phone){form(box(X(.935)-28,f-128,56,98,2),TOM,{sh:4,lw:2.4});form(ell(X(.935)+19,f-78,3.4),YOL,{sh:0,lw:1.5});sign('Mind|the step',X(.935),f-104,48,30,PAP,INK,12);}
  }
  // ---- the bar: a wall of bottles, every one with a label
  {const t=B.t,f=B.f,a=phone?L.shelf.a+4:L.bar.a+6,b=phone?L.shelf.b-4:L.bar.b-6,cols=[TOM,COB,YOL,PID,PAP,'#8A4B2D','#4F78FF','#E99B2D','#FF9CC4','#2C8C6A'];
    const rows=phone?[[L.shelf.y,36]]:[[t+70,42],[t+126,40]];
    form(box(a-10,t+20,b-a+20,(phone?L.shelf.y-t-14:118),3),'#C93573',{sh:0,lw:2.6});
    rows.forEach(([y,h])=>{let x=a+10;while(x<b-14){const k=(R()*4)|0,H=h*rnd(.72,1.04);if(R()<.93)bottle(x,y,H,pick(cols),k);x+=H*.3+rnd(5,9);}if(!phone)form(box(a-6,y,b-a+12,8,1),'#8A4B2D',{sh:2,lw:2.1});});
    if(phone){form(box(L.shelf.a-6,L.shelf.y,L.shelf.b-L.shelf.a+12,11,2),'#8A4B2D',{sh:3,lw:2.6});}
    // left end, over the stairs
    const lx=x0+(phone?56:92);
    at(lx,t+(phone?86:84),0,()=>{form(ell(0,0,phone?36:40),INK,{sh:0,lw:2});for(let i=0;i<12;i++){c.beginPath();c.moveTo(0,0);c.arc(0,0,phone?31:34,i/12*TAU,(i+1)/12*TAU);c.fillStyle=i%2?PAP:TOM;c.fill();}form(ell(0,0,9),PID,{sh:0,lw:1.4});flat(ell(0,0,3.4),TOM);
      for(const[a1,d]of[[.4,52],[2.6,57],[4.4,50],[5.4,60],[1.7,49]]){at(Math.cos(a1)*d,Math.sin(a1)*d*.9,0,()=>{inkl(line(0,0,9,-7),2.2);form(poly([[8,-10],[17,-16],[14,-5]],1),YOL,{sh:0,lw:1.3});});}});
    sign('Nobody has|ever hit it',lx,t+(phone?152:152),phone?92:100,32,PAP,INK,12.5,.04);
    // right end: sign for the diver
    if(!phone){sign('No|diving',X(.957),t+42,74,44,COB,PAP,16,-.03,{d:1});sign('Depth|0.0 m',X(.967),t+88,54,32,PAP,INK,11.5,.02);
      frame(X(.835),t+66,42,52,YOL,()=>{flat(box(-30,-40,60,90,0),COB);at(0,18,0,()=>{form(curve([[-14,16],[-10,-10],[-4,-24],[3,-28],[8,-22],[5,-8],[14,14]]),PAP,{sh:3,lw:1.6});flat(poly([[8,-23],[17,-20],[7,-17]],1),'#F58A1F');});say('our founder',0,-20,7,PAP);},0);}
    else sign('No diving',x1-58,t+140,98,27,COB,PAP,14,-.03,{d:1});
  }
  // ---- the party room
  {const t=C.t,f=C.f;
    // bunting, printed with the party's name wrong
    const T='HAPPY RETIREMNT GARY'.split(''),n=T.length,xa=phone?X(.24):X(.17),xb=phone?X(.97):X(.63),yy=(u)=>t+22+Math.sin(u*Math.PI)*(phone?26:24);
    const ln=[];for(let i=0;i<=12;i++)ln.push([lerp(xa,xb,i/12),yy(i/12)]);inkl(curve(ln,false),2.2);
    T.forEach((ch,i)=>{if(ch===' ')return;const u=(i+.5)/n,x=lerp(xa,xb,u),y=yy(u),s=phone?10.5:14.5;form(poly([[x-s,y],[x+s,y],[x+j(2),y+s*2.5]],1),[TOM,YOL,PNK,PAP,PIS][i%5],{sh:2,lw:1.8});word(ch,x,y+s*.8,s*1.1);});
    // two doors
    if(!phone){for(const[q,lab,col]of[[.895,'Ladies',PNK],[.962,'Geese',YOL]]){const x=X(q);form(box(x-31,f-150,62,150,2),col,{sh:5,lw:2.7});form(ell(x+21,f-72,4),YOL,{sh:0,lw:1.7});sign(lab,x,f-122,52,20,PAP,INK,13.5);}
      form(box(X(.895)-31,f-16,62,16,1),INK,{sh:0,lw:1});flat(ell(X(.895)-10,f-7,7,4),'#F58A1F');flat(ell(X(.895)+9,f-7,7,4),'#F58A1F');
      sign('Coats: at own risk|Coats have won twice',X(.783),t+52,158,40,PAP,INK,13,.02);
      frame(X(.128)+52,t+92,50,40,TOM,()=>{flat(box(-40,-40,80,80,0),PIS);form(poly([[-18,20],[-12,-10],[12,-8],[20,20]],1),TOM,{sh:3,lw:1.6});say('LEVEL, 1974',0,-14,7);},-.05);}
    // karaoke corner
    const kx=phone?X(.86):X(.665),ky=f-(phone?0:0);form(box(kx-(phone?62:80),f-14,phone?124:160,14,2),TOM,{sh:0,lw:2.6});
    c.save();c.beginPath();c.moveTo(kx-60,t);c.lineTo(kx-20,t);c.lineTo(kx+60,f-14);c.lineTo(kx-70,f-14);c.fillStyle='rgba(255,198,41,.22)';c.fill();c.restore();
    form(poly([[kx-(phone?50:66),t],[kx-(phone?28:40),t],[kx-(phone?42:52),f-16],[kx-(phone?58:78),f-16]],3),TOM,{sh:6,lw:2.6});form(poly([[kx+(phone?28:40),t],[kx+(phone?50:66),t],[kx+(phone?58:78),f-16],[kx+(phone?42:52),f-16]],3),TOM,{sh:6,lw:2.6});
    form(curve([[kx-70,t-2],[kx+70,t-2],[kx+62,t+16],[kx+34,t+25],[kx+4,t+16],[kx-30,t+25],[kx-62,t+16]]),TOM,{sh:4,lw:2.6});
  }
}
