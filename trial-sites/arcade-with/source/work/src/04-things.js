/* ---------- machines and loose things ---------- */
const GAMES=[
 {id:'geese',name:'Tunnel of Geese',w:134,h:186,col:COB},
 {id:'moth',name:'Moth Derby',w:158,h:184,col:PID},
 {id:'lobster',name:'Lobster Mayor',w:146,h:190,col:TOM},
 {id:'bus',name:'Night Bus',w:138,h:180,col:PNK},
 {id:'judge',name:'Judge and Fury',w:138,h:190,col:PAP},
 {id:'dentist',name:'Dentist!',w:132,h:182,col:PNK}];
const MS={},TH={};
function stickNbtns(x,y,cols){form(ell(x-26,y+2,8,3),INK,{sh:0,lw:1});inkl(line(x-26,y+1,x-29,y-15),4);form(ell(x-29,y-19,7.5),TOM,{sh:3,hi:1.5,lw:2.1});cols.forEach((k,i)=>{form(ell(x-3+i*15,y+2,6.4,4.4),mix(k,INK,.35),{sh:0,lw:1.7});form(ell(x-3+i*15,y-1,6.2,4.2),k,{sh:0,lw:1.7});});}
function cab(w,h,col,side){ // body with a slice of its side
  form(poly([[w/2-14,-h+16],[w/2,-h+24],[w/2,-2],[w/2-14,0]],2),mix(col,INK,.32),{sh:0,lw:2.4});
  form(poly([[-w/2,-h+8],[w/2-14,-h+8],[w/2-14,0],[-w/2,0]],5),col,{sh:7,lw:3});
  for(const x of[-w/2+12,w/2-26])form(box(x-6,-4,12,7,2),INK,{sh:0,lw:1});}
function slot(x,y){form(box(x-13,y-17,26,34,3),'#C9D3E6',{sh:3,lw:2});form(box(x-2,y-10,4,12,1),INK,{sh:0,lw:.8});say('50p',x,y+10,9.5);}
function makeMachines(){
  const M=(id,fn)=>{const g=GAMES.find(q=>q.id===id);MS[id]=sprite(g.w+70,g.h+60,g.w/2+35,g.h+44,()=>fn(g.w,g.h),id.length*31);};
  const mq=(t,y,w,h,bg,fg,s)=>{form(box(-w/2-7,y-h/2,w,h,5),bg,{sh:4,lw:2.7});word(t,-7,y+1,s,fg);};
  M('geese',(w,h)=>{cab(w,h,COB);const sc=box(-w/2+13,-h+48,w-40,64,6);flat(sc,PIS);within(sc,()=>{for(let i=6;i>0;i--)flat(ell(-7,-h+112,i*10.5,i*10),i%2?PIS:'#1739B8');
      for(let i=0;i<5;i++)at(-38+i*16,-h+110-(i%2)*3,0,()=>{form(curve([[-5,0],[-6,-7],[0,-10],[2,-20],[6,-21],[6,-10],[8,0]]),'#fff',{sh:0,lw:1.3});flat(poly([[6,-20],[11,-18],[6,-17]],.5),'#F58A1F');});});inkl(sc,2.6);
    form(poly([[-w/2-5,-h+126],[w/2-14,-h+126],[w/2-8,-h+140],[-w/2-11,-h+140]],3),YOL,{sh:3,lw:2.5});
    // the joystick is a neck
    at(-30,-h+128,0,()=>{inkl(line(0,0,-2,-14,4,-24),9);c.strokeStyle='#fff';c.lineWidth=5.6;c.stroke(line(0,0,-2,-14,4,-24));form(ell(6,-26,6,5),'#fff',{sh:0,lw:1.8});flat(poly([[11,-28],[20,-25],[11,-22]],1),'#F58A1F');flat(ell(7,-27,1.3),INK);});
    [TOM,PNK,PIS].forEach((k,i)=>form(ell(4+i*16,-h+132,6,4),k,{sh:0,lw:1.7}));slot(-34,-24);sign('Do not feed|after 9',17,-24,62,28,PAP,INK,9.6,0,{n:1});
    form(poly([[-w/2-10,-h-6],[w/2-8,-h-6],[w/2-14,-h+34],[-w/2-3,-h+34]],6),TOM,{sh:4,lw:2.8});word('Tunnel',-10,-h+6,18,PAP);word('of Geese',-10,-h+24,16,YOL);});
  M('moth',(w,h)=>{ // wings on top
    for(const s of[-1,1])at(-7,-h+22,0,()=>{form(curve([[0,0],[s*26,-34],[s*70,-40],[s*82,-14],[s*56,8],[s*20,10]]),YOL,{sh:5,lw:2.8});form(ell(s*50,-18,10,9),TOM,{sh:0,lw:2});flat(ell(s*50,-18,4),INK);for(let i=0;i<3;i++)inkl(line(s*20,0,s*(66-i*12),4-i*3),1.2);});
    cab(w,h,PID);mq('Moth Derby',-h+33,w-4,28,INK,YOL,19);
    const sc=box(-w/2+11,-h+53,w-36,56,5);flat(sc,PNK);within(sc,()=>{[TOM,PAP,COB,YOL].forEach((k,i)=>{flat(box(-90,-h+55+i*14,180,12,0),i%2?'#FF9CC4':'#FF74AF');at(-46+[34,62,18,50][i],-h+61+i*14,0,()=>{form(ell(-3,-3,6,4,-.5),k,{sh:0,lw:1.1});form(ell(3,-3,6,4,.5),k,{sh:0,lw:1.1});});});flat(box(46,-h+50,5,64,0),INK);});inkl(sc,2.6);
    form(poly([[-w/2-6,-h+118],[w/2-12,-h+118],[w/2-6,-h+136],[-w/2-12,-h+136]],3),PAP,{sh:3,lw:2.6});[TOM,PAP,COB,YOL].forEach((k,i)=>{const x=-w/2+16+i*34;form(ell(x,-h+128,9,6),mix(k,INK,.3),{sh:0,lw:1.8});form(ell(x,-h+124,8.6,5.6),k,{sh:0,lw:1.8});});
    slot(-44,-22);say('4 players',22,-29,15,PAP);say('0 porch lights',22,-14,10.5,PAP);});
  M('lobster',(w,h)=>{ // a pinball table from the side
    for(const x of[-52,50])form(poly([[x-6,-62],[x+6,-62],[x+4,0],[x-4,0]],1),'#C9D3E6',{sh:3,lw:2.4});
    form(poly([[-w/2,-78],[w/2-6,-100],[w/2-6,-54],[-w/2,-44]],4),TOM,{sh:6,lw:3});form(poly([[-w/2-3,-84],[w/2-4,-106],[w/2-4,-98],[-w/2-3,-76]],2),YOL,{sh:0,lw:2.3});
    word('Votes 50p',-6,-67,15,PAP,{rot:-.1});form(ell(-w/2-2,-62,6),PAP,{sh:0,lw:2.2});
    const bb=box(-w/2+36,-h-2,w-46,92,5);form(bb,COB,{sh:6,lw:3});at(12,-h+38,0,()=>{lobster(.62)});
    form(box(-w/2+30,-h+70,w-34,22,3),PAP,{sh:3,lw:2.4});word('Lobster Mayor',6,-h+82,11.4,TOM);});
  M('bus',(w,h)=>{const p=poly([[-w/2,-h+20],[-w/2+8,-h],[w/2-22,-h],[w/2-14,-h+20],[w/2-14,-14],[-w/2,-14]],7);form(poly([[w/2-22,-h+6],[w/2,-h+22],[w/2,-10],[w/2-14,-8]],2),mix(PNK,INK,.3),{sh:0,lw:2.4});form(p,PNK,{sh:8,lw:3});
    form(box(-w/2+16,-h+8,w-46,20,3),INK,{sh:0,lw:1.6});word('N40 HOME-ISH',-7,-h+19,10.4,YOL);
    const sc=box(-w/2+11,-h+36,w-36,62,8);flat(sc,'#2C4BD8');within(sc,()=>{flat(poly([[-22,-h+60],[8,-h+60],[46,-h+110],[-60,-h+110]],0),'#1E1240');for(let i=0;i<4;i++)flat(poly([[-8,-h+66+i*11],[-6,-h+66+i*11],[-5,-h+72+i*11],[-9,-h+72+i*11]],0),YOL);form(ell(30,-h+50,8),YOL,{sh:0,lw:1.2});for(let i=0;i<4;i++)flat(box(-56+i*11,-h+46-(i%2)*7,9,20,0),'#FF9CC4');});inkl(sc,2.8);inkl(line(-30,-h+97,-8,-h+60),2.4);inkl(line(14,-h+97,34,-h+62),2.4);
    word('Night Bus',-7,-h+113,18,PAP,{st:4});for(const x of[-46,32]){form(ell(x,-38,12),YOL,{sh:3,hi:2,lw:2.5});}form(box(-w/2+38,-46,w-90,18,3),PAP,{sh:0,lw:2});say('50p please',-7,-36,9.2);form(box(-w/2-5,-20,w-4,12,4),INK,{sh:0,lw:1.5});for(const x of[-44,30])form(box(x-9,-11,18,12,3),INK,{sh:0,lw:1});});
  M('judge',(w,h)=>{form(poly([[-w/2-6,-h+34],[-7,-h-10],[w/2-6,-h+34]],3),TOM,{sh:6,lw:3});form(ell(-7,-h+17,9),YOL,{sh:3,lw:2});cab(w,h-24,PAP);
    mq('Judge',-h+46,w-4,25,COB,PAP,19);const sc=box(-w/2+27,-h+62,w-68,58,4);flat(sc,YOL);within(sc,()=>{for(let i=0;i<14;i++){const a=i/14*TAU;c.beginPath();c.moveTo(-7,-h+92);c.arc(-7,-h+92,80,a,a+.22);c.fillStyle='#FFDE7A';c.fill();}
      for(const s of[-1,1])at(-7+s*17,-h+122,0,()=>{form(curve([[-9,0],[-8,-24],[8,-24],[9,0]]),s<0?TOM:COB,{sh:0,lw:1.7});form(ell(0,-32,8,9),s<0?'#8A4B2D':'#FFC4B0',{sh:0,lw:1.6});form(curve([[-9,-30],[-8,-42],[8,-42],[9,-30],[5,-37],[-5,-37]]),'#fff',{sh:0,lw:1.4});inkl(line(-s*6,-18,-s*16,-30),3);});});inkl(sc,2.6);
    for(const x of[-w/2+13,w/2-27]){const p=box(x-10,-h+58,20,66,2);form(p,'#fff',{sh:4,k:.16,lw:2.2});inkl(line(x-3,-h+62,x-3,-h+120),1);inkl(line(x+4,-h+62,x+4,-h+120),1);}
    form(poly([[-w/2-6,-h+126],[w/2-12,-h+126],[w/2-6,-h+142],[-w/2-12,-h+142]],3),TOM,{sh:3,lw:2.5});at(-24,-h+130,-.4,()=>{inkl(line(0,0,0,-18),3.6);form(box(-12,-27,24,11,2),'#B4642F',{sh:3,lw:2});});[COB,YOL,PNK].forEach((k,i)=>form(ell(8+i*15,-h+134,6,4),k,{sh:0,lw:1.7}));
    word('and Fury',-7,-31,18,TOM);say('50p, no appeals',-7,-13,10.5);});
  M('dentist',(w,h)=>{cab(w,h-10,'#FF9CC4');mq('Dentist!',-h+20,w+4,34,PAP,COB,25);
    const m=curve([[-54,-h+74],[-32,-h+48],[-7,-h+44],[20,-h+48],[42,-h+74],[36,-h+112],[-7,-h+126],[-50,-h+112]]);form(m,TOM,{sh:0,lw:3});const q=curve([[-46,-h+76],[-28,-h+56],[-7,-h+53],[16,-h+56],[34,-h+76],[29,-h+106],[-7,-h+116],[-43,-h+106]]);flat(q,'#7A0F2E');within(q,()=>{form(ell(-7,-h+116,26,16),PNK,{sh:4,lw:1.6});for(let i=0;i<5;i++){form(box(-41+i*14,-h+50,13,17+(i===2?2:0),4),i===3?YOL:'#fff',{sh:2,lw:1.6});form(box(-37+i*13,-h+101,12,18,4),'#fff',{sh:2,lw:1.6});}});inkl(q,2.4);
    form(poly([[-w/2-4,-46],[w/2-10,-46],[w/2-4,-34],[-w/2-10,-34]],2),PIS,{sh:3,lw:2.4});stickNbtns(-2,-42,[COB,YOL]);say('Open wide. 50p',-7,-15,12.5);});
  const T=(n,w,h,ax,ay,fn)=>TH[n]=sprite(w,h,ax,ay,fn,n.length*19+n.charCodeAt(0));
  T('stool',60,72,30,62,()=>{form(poly([[-4,-46],[4,-46],[3,-8],[-3,-8]],1),'#C9D3E6',{sh:2,lw:2.2});inkl(line(-11,-24,11,-24),2.6);form(poly([[-17,-9],[17,-9],[20,0],[-20,0]],3),INK,{sh:0,lw:1.6});form(box(-21,-57,42,13,6),TOM,{sh:3,hi:2,lw:2.5});});
  T('stool2',60,72,30,62,()=>{form(poly([[-4,-46],[4,-46],[3,-8],[-3,-8]],1),'#C9D3E6',{sh:2,lw:2.2});inkl(line(-11,-24,11,-24),2.6);form(poly([[-17,-9],[17,-9],[20,0],[-20,0]],3),INK,{sh:0,lw:1.6});form(box(-21,-57,42,13,6),COB,{sh:3,hi:2,lw:2.5});});
  T('chair',64,96,30,86,()=>{for(const x of[-15,15])inkl(line(x,-34,x*1.15,0),5);form(box(-20,-42,40,10,3),YOL,{sh:3,lw:2.4});inkl(line(-17,-40,-20,-80),5);form(box(-26,-82,12,34,4),YOL,{sh:3,lw:2.4});});
  T('token',86,150,43,142,()=>{form(box(-32,-132,64,132,6),YOL,{sh:7,lw:2.9});form(box(-24,-122,48,30,3),INK,{sh:0,lw:1.4});word('50p',0,-106,20,YOL);say('TOKENS',0,-82,12.5);form(box(-14,-70,28,30,3),'#C9D3E6',{sh:3,lw:2});form(box(-2,-64,4,14,1),INK,{sh:0,lw:.8});form(curve([[-20,-30],[20,-30],[17,-14],[-17,-14]]),INK,{sh:0,lw:1.5});[[-8,-18],[2,-20],[9,-17]].forEach(([x,y])=>form(ell(x,y,5),TOM,{sh:0,lw:1.3}));});
  T('gum',60,120,30,112,()=>{form(poly([[-13,-42],[13,-42],[17,0],[-17,0]],3),TOM,{sh:4,lw:2.5});const b=ell(0,-68,25);flat(b,'#E3F3FA');within(b,()=>{for(let i=0;i<34;i++)form(ell(rnd(-22,22),-68+rnd(-8,24),5),pick([TOM,COB,YOL,PNK,PID]),{sh:0,lw:1});});inkl(b,2.6);form(box(-14,-100,28,10,4),TOM,{sh:3,lw:2.2});flat(ell(-9,-80,5,7,.5),'rgba(255,255,255,.8)');});
  T('plant',80,120,40,112,()=>{for(let i=0;i<9;i++){const a=-1.3+i*.32;const x=Math.sin(a)*34,y=-42-Math.cos(a)*52;form(curve([[0,-34],[x*.4-7,(-34+y)/2],[x,y],[x*.6+7,(-34+y)/2]]),i%2?PID:'#5E9A34',{sh:3,lw:2});}form(poly([[-17,-36],[17,-36],[12,0],[-12,0]],3),PNK,{sh:4,lw:2.5});});
  T('cake',150,150,75,140,()=>{for(const x of[-54,54])inkl(line(x,-46,x,0),6);const p=poly([[-68,-54],[68,-54],[70,-22],[52,-30],[34,-20],[16,-30],[-4,-20],[-22,-30],[-42,-20],[-56,-30],[-70,-22]],4);form(p,PAP,{sh:4,lw:2.6});
    form(box(-38,-84,76,30,4),PNK,{sh:5,lw:2.5});form(box(-26,-108,52,26,4),PAP,{sh:4,lw:2.4});form(curve([[-26,-104],[-20,-94],[-12,-102],[-4,-91],[6,-102],[14,-94],[26,-104],[24,-110],[-24,-110]]),TOM,{sh:0,lw:1.8});for(let i=0;i<5;i++){inkl(line(-18+i*9,-110,-18+i*9,-122),3.4,[COB,TOM,PID,COB,TOM][i]);form(ell(-18+i*9,-127,2.8,4.4),YOL,{sh:0,lw:1.2});}say('Gary?',0,-68,15);});
  T('booth',110,200,55,192,()=>{form(box(-46,-182,92,182,4),PID,{sh:7,lw:2.9});form(box(-40,-174,80,24,3),PAP,{sh:0,lw:2});word('PHOTO',0,-161,15,TOM);form(box(-36,-142,72,100,2),INK,{sh:0,lw:1.6});const p=poly([[-36,-142],[36,-142],[34,-44],[22,-50],[10,-44],[-4,-50],[-18,-44],[-34,-49]],2);form(p,TOM,{sh:0,lw:2});for(let i=-28;i<34;i+=11)inkl(line(i,-140,i+1,-50),1.3);
    // three pairs of legs, one tail
    [[-24,COB],[-14,COB],[2,PIS],[12,PIS],[24,'#F58A1F'],[30,'#F58A1F']].forEach(([x,k])=>{inkl(line(x,-42,x,-8),7);c.strokeStyle=k;c.lineWidth=4;c.stroke(line(x,-42,x,-8));form(ell(x+3,-6,6,3.6),INK,{sh:0,lw:1});});form(curve([[33,-52],[50,-66],[62,-58],[52,-54],[46,-44]]),YOL,{sh:2,lw:2.2});});
  T('mic',30,110,15,104,()=>{inkl(line(0,0,0,-80),4);form(ell(0,-2,12,4),INK,{sh:0,lw:1});form(ell(0,-88,8,10),'#8E93A8',{sh:3,lw:2.2});});
  T('horseF',130,150,50,140,()=>{for(const x of[-6,14]){form(poly([[x-8,-46],[x+8,-46],[x+7,-10],[x-7,-10]],2),'#C98253',{sh:3,lw:2.3});form(box(x-9,-11,20,11,3),INK,{sh:0,lw:1.4});}
    form(curve([[-28,-90],[2,-92],[22,-104],[34,-126],[52,-128],[72,-104],[76,-92],[66,-86],[48,-96],[38,-74],[28,-46],[0,-38],[-28,-44]]),'#D9944F',{sh:7,lw:2.8});form(curve([[34,-128],[24,-122],[14,-104],[2,-90],[10,-86],[26,-100],[40,-118]]),INK,{sh:0,lw:1.6});form(ell(46,-133,5,9,.4),'#D9944F',{sh:2,lw:2});form(ell(54,-112,6,6.6),'#fff',{sh:0,lw:1.8});flat(ell(56,-111,2.8),INK);inkl(line(62,-90,72,-93),1.8);form(box(62,-97,8,6,1),'#fff',{sh:0,lw:1.3});
    inkl(line(-26,-88,-24,-46),1.8);for(let y=-84;y<-46;y+=9)inkl(line(-29,y,-22,y+3),1.6);[[4,-70],[16,-58],[-10,-60]].forEach(([x,y])=>form(box(x-6,y-6,12,12,1),[TOM,COB,YOL][Math.abs(x)%3],{sh:0,lw:1.4}));});
  T('horseB',120,130,74,120,()=>{for(const x of[-18,4]){form(poly([[x-8,-46],[x+8,-46],[x+7,-10],[x-7,-10]],2),'#C98253',{sh:3,lw:2.3});form(box(x-9,-11,20,11,3),INK,{sh:0,lw:1.4});}
    form(curve([[30,-90],[0,-96],[-24,-90],[-36,-68],[-28,-46],[0,-38],[30,-44]]),'#D9944F',{sh:7,lw:2.8});form(curve([[-30,-82],[-54,-78],[-62,-50],[-56,-32],[-50,-48],[-44,-62],[-30,-70]]),INK,{sh:0,lw:1.6});form(box(-14,-74,13,13,1),PNK,{sh:0,lw:1.4});for(let y=-84;y<-46;y+=9)inkl(line(24,y,31,y+3),1.6);});
  T('coats',130,80,65,72,()=>{form(curve([[-58,0],[-60,-24],[-38,-46],[-10,-40],[8,-60],[34,-50],[56,-26],[60,0]]),PID,{sh:7,lw:2.7});form(curve([[-50,-2],[-30,-34],[-4,-24],[6,0]]),PNK,{sh:4,lw:2.3});form(curve([[4,0],[18,-40],[46,-30],[56,0]]),TOM,{sh:4,lw:2.3});form(ell(-54,-8,11,8),'#FFC4B0',{sh:0,lw:2});say('z',-44,-56,17,PAP);say('z',-34,-66,12,PAP);});
  T('tank',150,130,75,122,()=>{for(const x of[-56,56])inkl(line(x,-34,x,0),6);form(box(-68,-42,136,12,2),'#8A4B2D',{sh:3,lw:2.5});});
  T('glass0',60,80,30,72,()=>{form(poly([[-19,-62],[19,-62],[2,-32],[-2,-32]],2),null,{lw:2.6});inkl(line(0,-32,0,-3),2.8);form(ell(0,-2,14,3.4),PAP,{sh:0,lw:2});});
  T('goose',90,96,40,88,()=>gooseBody(),);
  T('brolly',40,40,20,34,()=>{inkl(line(0,0,3,-22),2);form(curve([[-16,-18],[-8,-30],[5,-33],[17,-26],[20,-17],[8,-20],[-4,-18]]),TOM,{sh:2,lw:2});});
}
function gooseBody(){form(curve([[-34,-34],[-22,-42],[0,-44],[16,-38],[20,-26],[10,-14],[-10,-12],[-26,-20]]),'#fff',{sh:6,k:.15,lw:2.6});form(curve([[-20,-36],[0,-36],[10,-28],[-4,-20],[-22,-24]]),'#fff',{sh:3,k:.14,lw:1.9});inkl(line(-14,-28,-2,-27),1.2);}
function lobster(s){c.save();c.scale(s,s);
  for(const k of[-1,1]){inkl(line(k*14,2,k*34,-14,k*38,-30),8);c.strokeStyle=TOM;c.lineWidth=4.5;c.stroke(line(k*14,2,k*34,-14,k*38,-30));form(curve([[k*30,-34],[k*26,-58],[k*40,-70],[k*42,-52],[k*52,-66],[k*58,-46],[k*46,-30]]),TOM,{sh:4,lw:2.6});for(let i=0;i<3;i++)inkl(line(k*13,14+i*8,k*30,18+i*11),2.6);}
  form(curve([[-16,-14],[0,-22],[16,-14],[17,20],[10,40],[0,46],[-10,40],[-17,20]]),TOM,{sh:6,lw:2.8});for(let i=0;i<4;i++)inkl(line(-13,14+i*8,0,17+i*8,13,14+i*8),1.8);
  for(const k of[-1,1]){inkl(line(k*6,-18,k*8,-26),2.4);form(ell(k*8,-29,5.4),'#fff',{sh:0,lw:1.8});flat(ell(k*8+1,-28,2.2),INK);inkl(line(k*3,-20,k*20,-44,k*34,-40),1.5);}
  form(box(-14,-42,28,5,1),INK,{sh:0,lw:1});form(box(-10,-60,20,19,1),INK,{sh:0,lw:1});flat(box(-10,-47,20,4,0),PNK);
  inkl(curve([[-15,-6],[-8,10],[0,14],[8,10],[15,-6]],false),4.4);c.strokeStyle=YOL;c.lineWidth=2.6;c.stroke(curve([[-15,-6],[-8,10],[0,14],[8,10],[15,-6]],false));form(ell(0,17,6.4),YOL,{sh:2,lw:1.8});c.restore();}
