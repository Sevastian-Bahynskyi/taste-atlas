/* ---------- the regulars. Feet at 0,0. Hats come off. ---------- */
const HATS={}, BODY={};
function makePeople(){
  const H=(n,fn,w=110,h=110,ay=78)=>HATS[n]=sprite(w,h,w/2,ay,fn,n.length*13+n.charCodeAt(0)); // 0,0 = top of the forehead
  H('veilBack',()=>{form(curve([[-20,-6],[-30,18],[-44,56],[-52,84],[-30,90],[-8,88],[14,90],[34,82],[30,40],[22,4],[0,-14]]),'#ffffff',{sh:7,k:.12,lw:2});
    for(let i=0;i<5;i++)inkl(curve([[-14+i*8,0],[-26+i*11,40],[-34+i*14,84]],false),.9,'#8f86c9');
  },130,190,40);
  H('veil',()=>{form(curve([[-21,2],[-24,-8],[-10,-19],[12,-19],[25,-8],[22,3],[0,-6]]),'#ffffff',{sh:3,k:.12,lw:2});[[-19,-4,PNK],[-7,-13,YOL],[6,-14,TOM],[19,-5,PNK]].forEach(([x,y,k])=>{form(ell(x,y,8,7.4),k,{sh:3,lw:1.8});flat(ell(x,y,2.4),PAP)});},90,60,34);
  H('helmet',()=>{form(ell(0,14,37,38),'#E99B2D',{sh:9,hi:4,lw:3});form(ell(0,18,24,23),'#BFE6F2',{sh:0,lw:3});
    c.save();c.globalCompositeOperation='destination-out';flat(ell(0,18,19,18),'#000');c.restore();
    inkl(ell(0,18,19.5,18.5),2.4);for(let i=0;i<8;i++){const a=i/8*TAU+.2;form(ell(Math.cos(a)*22,18+Math.sin(a)*21,2.4),YOL,{sh:0,lw:1.2});}
    form(box(-8,-32,16,10,3),'#E99B2D',{sh:3,lw:2.2});form(ell(-35,16,5,9),'#C97512',{lw:2});form(ell(35,16,5,9),'#C97512',{lw:2});form(box(-34,44,68,12,4),'#C97512',{sh:4,lw:2.6});},120,130,56);
  H('wig',()=>{const p=curve([[-22,-4],[-12,-18],[8,-19],[23,-6],[28,14],[30,40],[24,52],[18,44],[17,16],[8,2],[-8,2],[-17,16],[-18,44],[-24,52],[-31,40],[-28,14]]);form(p,PAP,{sh:5,k:.16,lw:2.4});
    within(p,()=>{for(let y=-12;y<54;y+=9)for(let x=-27;x<30;x+=9)inkl(arc(x+(y%2?3:0),y,3.6,0,4.4),1.1,'#7a70b5');});},90,90,34);
  H('cone',()=>{form(poly([[-26,6],[26,6],[23,-2],[-23,-2]],3),'#F05A1C',{sh:3,lw:2.6});const p=poly([[-16,-1],[16,-1],[5,-52],[-5,-52]],3);form(p,'#F05A1C',{sh:6,lw:2.8,hi:2});within(p,()=>{flat(box(-20,-26,40,11,0),PAP);});inkl(p,2.4);},90,90,66);
  H('bobble',()=>{const p=curve([[-24,4],[-22,-14],[-8,-26],[9,-26],[22,-13],[24,4]]);form(p,COB,{sh:6,lw:2.4});within(p,()=>{for(let x=-24;x<26;x+=8)inkl(line(x,-10,x+4,-4,x+8,-10),2,YOL);});form(box(-26,0,52,10,5),PNK,{sh:3,lw:2.4});form(ell(1,-31,10,9.5),YOL,{sh:4,lw:2.2});},90,90,56);
  H('chick',()=>{form(curve([[-25,18],[-27,-4],[-16,-22],[2,-28],[19,-20],[27,-2],[24,18],[0,8]]),YOL,{sh:6,lw:2.6});
    form(curve([[-6,-25],[-11,-40],[-2,-37],[2,-48],[8,-37],[17,-40],[11,-23]]),TOM,{sh:3,lw:2.2});form(poly([[14,-6],[42,2],[15,9]],3),'#F58A1F',{sh:3,lw:2.2});form(ell(8,-12,6,6.6),'#fff',{sh:0,lw:1.8});flat(ell(9.6,-12,2.4),INK);},110,100,62);
  H('cap',()=>{form(curve([[-24,2],[-31,-10],[-18,-22],[6,-24],[29,-16],[26,2]]),COB,{sh:5,lw:2.5});form(box(-24,-3,50,8,3),INK,{sh:0,lw:1.5});form(curve([[-2,5],[34,4],[42,11],[20,12]]),INK,{sh:0,lw:2});form(ell(2,-11,5),YOL,{sh:2,lw:1.6});},110,80,46);
  H('boater',()=>{form(ell(0,2,37,7),YOL,{sh:4,lw:2.5});form(poly([[-21,1],[21,1],[20,-19],[-20,-19]],4),YOL,{sh:5,lw:2.5});form(poly([[-21,1],[21,1],[20.6,-7],[-20.6,-7]],1),TOM,{sh:3,lw:2});},100,70,44);
  H('stetson',()=>{form(curve([[-44,-4],[-26,6],[0,8],[26,6],[45,-5],[30,-2],[0,-1],[-30,-2]]),PNK,{sh:4,lw:2.5});form(curve([[-21,0],[-22,-22],[-10,-31],[0,-25],[11,-31],[23,-21],[21,0]]),PNK,{sh:6,lw:2.5});form(box(-21,-7,42,7,2),PAP,{sh:2,lw:1.8});flat(ell(0,-4,3),TOM);},120,80,52);
  H('crown',()=>{form(poly([[-23,4],[23,4],[27,-22],[14,-9],[5,-27],[-5,-9],[-15,-26],[-27,-15]],2),TOM,{sh:5,lw:2.5});[-15,0,15].forEach(x=>form(ell(x,-1,3),YOL,{sh:0,lw:1.3}));},90,70,44);
  H('mirror',()=>{form(box(-25,-6,50,9,3),PAP,{sh:3,lw:2.2});form(ell(4,-10,13,13),'#D6E6F5',{sh:5,hi:3,lw:2.5});flat(ell(4,-10,3),INK);},90,60,40);
  H('beanie',()=>{form(curve([[-24,8],[-23,-12],[-6,-24],[14,-21],[24,-6],[24,8]]),INK,{sh:0,lw:2});inkl(line(-23,1,23,1),1.6,'#6c61a8');},90,60,40);
  H('swim',()=>{const p=curve([[-24,10],[-24,-8],[-10,-22],[10,-22],[24,-8],[24,10]]);form(p,PID,{sh:6,lw:2.4});within(p,()=>{for(let i=0;i<14;i++)form(ell(-22+((i*17)%46),-18+((i*11)%28),4),PNK,{sh:0,lw:1.2});});form(box(-26,9,17,10,5),'#BFE6F2',{sh:0,lw:2});form(box(4,9,17,10,5),'#BFE6F2',{sh:0,lw:2});},90,70,40);

  H('horns',()=>{for(const q of[-1,1])form(curve([[q*20,-8],[q*36,-14],[q*42,-34],[q*48,-12],[q*38,4],[q*21,4]]),PAP,{sh:4,lw:2.4});form(curve([[-25,6],[-24,-14],[-8,-29],[8,-29],[24,-14],[25,6]]),'#AEB9CE',{sh:6,hi:2,lw:2.6});form(box(-27,0,54,9,3),YOL,{sh:3,lw:2.2});form(box(-4,-28,8,30,2),YOL,{sh:2,lw:1.9});},120,90,56);
  H('bee',()=>{form(ell(0,2,40,9),PAP,{sh:4,lw:2.5});form(curve([[-21,1],[-20,-18],[-8,-24],[8,-24],[20,-18],[21,1]]),PAP,{sh:5,lw:2.5});form(box(-21,-8,42,8,2),COB,{sh:0,lw:1.8});const p=curve([[-31,6],[-34,30],[-26,50],[0,56],[26,50],[34,30],[31,6]]);c.save();c.globalAlpha=.24;flat(p,INK);c.restore();within(p,()=>{for(let i=-40;i<44;i+=8){inkl(line(i,0,i,60),.7);inkl(line(-40,i+20,40,i+20),.7);}});inkl(p,2.2);},100,110,40);
  const B=(n,fn,w=130,h=130,ay=118)=>BODY[n]=sprite(w,h,w/2,ay,fn,n.length*17+n.charCodeAt(1));
  // torso from the neck (0,-96) to the hem
  B('bride',()=>{const p=curve([[-13,-98],[-19,-78],[-15,-62],[-34,-30],[-46,-8],[-20,-3],[8,-6],[30,-2],[47,-9],[34,-34],[15,-62],[19,-80],[13,-98]]);form(p,'#ffffff',{sh:8,k:.13,lw:2.6});
    within(p,()=>{for(let y=0;y<3;y++)for(let i=0;i<8;i++)inkl(arc(-42+i*12,-12-y*14,6,0,Math.PI),1.1,'#8f86c9');});form(box(-17,-67,34,8,3),PNK,{sh:3,lw:2});inkl(line(-9,-90,0,-80,9,-90),1.4,'#8f86c9');});
  B('diver',()=>{form(curve([[-22,-94],[-30,-66],[-26,-30],[0,-26],[27,-30],[31,-66],[22,-94]]),'#D9A86A',{sh:8,lw:2.8});form(box(-22,-52,44,9,2),INK,{sh:0,lw:1.5});[-14,0,14].forEach(x=>form(box(x-5,-55,10,14,2),'#8E93A8',{sh:3,lw:2}));form(poly([[-26,-98],[26,-98],[20,-80],[0,-74],[-20,-80]],4),'#E99B2D',{sh:4,hi:2,lw:2.4});inkl(line(-10,-40,-8,-32),1.4);inkl(line(9,-39,12,-34),1.4);form(box(8,-72,14,10,2),PAP,{sh:0,lw:1.5});inkl(line(10,-69,19,-69),1);inkl(line(10,-66,17,-66),1);});
  const robe=(n,col)=>B(n,()=>{const p=curve([[-15,-98],[-25,-84],[-30,-50],[-37,-12],[-14,-8],[12,-11],[38,-10],[31,-50],[25,-84],[15,-98]]);form(p,col,{sh:8,lw:2.7});within(p,()=>{flat(poly([[-10,-98],[10,-98],[13,0],[-13,0]],2),PAP);[[-5,-52],[5,-40],[-4,-28],[4,-16],[-6,-66]].forEach(([x,y])=>flat(poly([[x,y-4],[x+3,y+3],[x-3,y+3]],1),INK));inkl(line(-11,-98,-13,-8),1.8);inkl(line(11,-98,13,-8),1.8)});inkl(p,2.4);form(poly([[-8,-98],[8,-98],[11,-76],[0,-82],[-11,-76]],2),'#fff',{sh:3,k:.14,lw:1.8});});
  robe('judgeA',TOM);robe('judgeB',COB);
  B('statue',()=>{form(curve([[-19,-96],[-28,-80],[-24,-52],[-29,-28],[0,-24],[29,-28],[24,-52],[29,-80],[19,-96]]),'#A9B8B0',{sh:8,k:.24,lw:2.7});form(ell(-24,-88,9,5),'#C5D0C8',{sh:2,lw:1.8});form(ell(25,-88,9,5),'#C5D0C8',{sh:2,lw:1.8});inkl(line(0,-94,1,-30),1.4);[-82,-70,-58,-46].forEach(y=>{form(ell(-7,y,2.4),'#D9E2DB',{sh:0,lw:1.1});form(ell(8,y,2.4),'#D9E2DB',{sh:0,lw:1.1})});flat(ell(-25,-94,4,2),'#fff');flat(ell(20,-93,5,2),'#fff');inkl(line(-19,-60,-13,-50,-17,-42),1);});
  B('granny',()=>{const p=curve([[-15,-94],[-25,-74],[-33,-36],[-30,-22],[0,-19],[31,-22],[33,-38],[25,-74],[15,-94]]);form(p,PID,{sh:8,lw:2.6});within(p,()=>{for(let x=-36;x<38;x+=10)inkl(line(x,-100,x,-10),1,'#4f8026');for(let y=-92;y<-14;y+=10)inkl(line(-40,y,40,y),1,'#4f8026');});inkl(line(0,-92,0,-20),2);[-78,-60,-42].forEach(y=>form(ell(5,y,3.4),YOL,{sh:0,lw:1.4}));form(curve([[-16,-96],[0,-88],[16,-96],[12,-84],[0,-80],[-12,-84]]),PNK,{sh:3,lw:2});});
  B('chicken',()=>{const p=curve([[-15,-94],[-31,-72],[-39,-42],[-26,-22],[0,-17],[27,-22],[39,-42],[31,-72],[15,-94]]);form(p,YOL,{sh:9,lw:2.7});within(p,()=>{for(let r=0;r<5;r++)for(let i=0;i<8;i++)inkl(arc(-38+i*11+(r%2)*5,-78+r*13,5,.2,Math.PI-.2),1.4,'#C77F00');});form(curve([[32,-44],[52,-60],[48,-46],[60,-42],[46,-34],[52,-24],[32,-28]]),'#FFE08A',{sh:3,lw:2.2});},150);
  B('driver',()=>{form(curve([[-19,-96],[-29,-76],[-27,-34],[0,-29],[28,-34],[30,-76],[19,-96]]),'#4F78FF',{sh:8,lw:2.7});form(poly([[-9,-97],[9,-97],[5,-74],[0,-66],[-5,-74]],2),PAP,{sh:0,lw:1.8});form(poly([[-3,-90],[3,-90],[5,-66],[0,-58],[-5,-66]],1),TOM,{sh:0,lw:1.6});form(box(10,-72,13,9,2),YOL,{sh:0,lw:1.5});say('40',16.5,-67,7);});
  B('barman',()=>{form(curve([[-21,-96],[-33,-74],[-31,-34],[0,-26],[32,-34],[34,-74],[21,-96]]),PAP,{sh:8,lw:2.7});for(let x=-28;x<32;x+=8)inkl(line(x,-90,x,-34),1.7,TOM);form(poly([[-19,-72],[19,-72],[24,-26],[-24,-26]],3),INK,{sh:0,lw:2});say('NO',0,-50,12,YOL);form(poly([[-10,-95],[0,-90],[10,-95],[10,-84],[0,-89],[-10,-84]],1),TOM,{sh:0,lw:1.7});});
  B('cowgirl',()=>{form(curve([[-16,-96],[-24,-76],[-17,-56],[-29,-30],[0,-25],[30,-30],[17,-56],[24,-76],[16,-96]]),COB,{sh:7,lw:2.6});for(let i=0;i<9;i++)inkl(line(-28+i*7,-33,-29+i*7.2,-20),2,YOL);form(poly([[-12,-95],[12,-95],[0,-76]],2),YOL,{sh:3,lw:2});form(box(-17,-60,34,7,2),'#8A4B2D',{sh:0,lw:1.8});form(ell(0,-56,5,4.4),YOL,{sh:0,lw:1.5});});
  B('birthday',()=>{form(curve([[-19,-94],[-31,-72],[-33,-38],[0,-28],[33,-38],[32,-72],[19,-94]]),TOM,{sh:8,lw:2.7});word('40',0,-62,25,YOL,{st:4});inkl(line(-31,-41,0,-32,31,-41),3,YOL);});
  B('dentist',()=>{form(curve([[-18,-96],[-27,-74],[-30,-24],[0,-20],[31,-24],[28,-74],[18,-96]]),'#fff',{sh:8,k:.14,lw:2.6});inkl(line(10,-92,9,-22),1.6);[-76,-60,-44].forEach(y=>flat(ell(4,y,2.2),INK));form(poly([[-20,-62],[-8,-62],[-8,-48],[-20,-48]],2),PIS,{sh:0,lw:1.6});form(poly([[-17,-73],[-14,-73],[-14,-58],[-17,-58]],1),TOM,{sh:0,lw:1.2});});
  B('swimmer',()=>{form(curve([[-15,-95],[-22,-76],[-18,-42],[0,-32],[19,-42],[22,-76],[15,-95]]),'#E79A6B',{sh:6,lw:2.6});const p=curve([[-19,-64],[-20,-42],[0,-30],[21,-42],[20,-64]]);form(p,INK,{sh:0,lw:2});const r=ell(0,-55,39,15);form(r,YOL,{sh:7,hi:3,lw:2.7});within(r,()=>{[-32,-4,24].forEach(x=>flat(box(x,-80,13,50,0),TOM))});inkl(r,2.6);form(ell(38,-72,11,10),YOL,{sh:3,lw:2.3});form(poly([[47,-74],[60,-70],[47,-66]],2),'#F58A1F',{sh:0,lw:1.8});flat(ell(41,-75,2),INK);inkl(ell(0,-60,22,6),1.8);},150);
  B('viking',()=>{const p=curve([[-20,-95],[-34,-72],[-31,-30],[0,-24],[32,-30],[35,-72],[20,-95]]);form(p,'#8A4B2D',{sh:8,lw:2.7});within(p,()=>{for(let i=0;i<26;i++)inkl(line(-32+((i*23)%64),-90+((i*17)%60),-30+((i*23)%64),-83+((i*17)%60)),1.2);});form(box(-32,-52,65,10,2),INK,{sh:0,lw:1.5});form(ell(0,-47,8),YOL,{sh:3,lw:2});form(curve([[-14,-98],[14,-98],[17,-82],[8,-66],[0,-56],[-8,-66],[-17,-82]]),'#F2A03D',{sh:4,lw:2.2});inkl(line(-5,-84,-3,-66),1.2);inkl(line(5,-84,3,-66),1.2);});
  B('beekeeper',()=>{form(curve([[-18,-95],[-29,-74],[-28,-30],[0,-25],[29,-30],[30,-74],[18,-95]]),PAP,{sh:8,k:.16,lw:2.7});inkl(line(0,-92,0,-28),1.8);form(box(-20,-60,14,14,2),PAP,{sh:0,lw:1.6});form(box(7,-60,14,14,2),PAP,{sh:0,lw:1.6});form(poly([[-28,-42],[29,-42],[28,-34],[-28,-34]],1),YOL,{sh:0,lw:1.7});});
  B('burglar',()=>{const p=curve([[-18,-95],[-27,-74],[-25,-34],[0,-28],[26,-34],[28,-74],[18,-95]]);form(p,PAP,{sh:7,lw:2.6});within(p,()=>{for(let y=-92;y<-28;y+=13)flat(box(-40,y,80,6.5,0),INK)});inkl(p,2.4);});
}
const CAST={
  bride:{body:'bride',hat:'veil',skin:'#F6BE98',arm:'#F6BE98',leg:'#F6BE98',shoe:COB,hair:'#7A3416',nose:1},
  diver:{body:'diver',hat:'helmet',skin:'#FFB9A0',arm:'#D9A86A',leg:'#D9A86A',shoe:'#8E93A8',hair:null,nose:1.5,big:1},
  judgeA:{body:'judgeA',hat:'wig',skin:'#8A4B2D',arm:TOM,leg:INK,shoe:INK,hair:null,nose:1.2,held:'gavel'},
  judgeB:{body:'judgeB',hat:'wig',skin:'#FFC4B0',arm:COB,leg:INK,shoe:INK,hair:null,nose:1.7,held:'gavel'},
  statue:{body:'statue',hat:'cone',skin:'#BCCAC2',arm:'#A9B8B0',leg:'#A9B8B0',shoe:'#8FA097',hair:'#94A59B',nose:1.2,stone:1},
  granny:{body:'granny',hat:'bobble',skin:'#FFD0B8',arm:PID,leg:'#E9D7F2',shoe:TOM,hair:'#D9D3F0',nose:.9,specs:1,held:'bag'},
  chicken:{body:'chicken',hat:'chick',skin:'#E79A6B',arm:YOL,leg:'#F58A1F',shoe:'#F58A1F',hair:'#3B1D10',nose:1},
  driver:{body:'driver',hat:'cap',skin:'#A8643C',arm:'#4F78FF',leg:INK,shoe:INK,hair:'#2A1408',nose:1.2,tash:1},
  barman:{body:'barman',hat:'boater',skin:'#FFB9A0',arm:PAP,leg:INK,shoe:INK,hair:'#C2421B',nose:1.4,tash:2},
  cowgirl:{body:'cowgirl',hat:'stetson',skin:'#C98253',arm:COB,leg:'#8A4B2D',shoe:TOM,hair:'#F2B632',nose:.9},
  birthday:{body:'birthday',hat:'crown',skin:'#FFC4B0',arm:TOM,leg:PAP,shoe:COB,hair:'#5B2A12',nose:1.3,held:'horn'},
  dentist:{body:'dentist',hat:'mirror',skin:'#6E3B23',arm:'#fff',leg:PIS,shoe:'#fff',hair:'#1c0f08',nose:1,specs:1},
  swimmer:{body:'swimmer',hat:'swim',skin:'#E79A6B',arm:'#E79A6B',leg:'#E79A6B',shoe:'#E79A6B',hair:null,nose:1},
  viking:{body:'viking',hat:'horns',skin:'#FFC4B0',arm:'#FFC4B0',leg:COB,shoe:'#8A4B2D',hair:'#F2A03D',nose:1.6,tash:2},
  beekeeper:{body:'beekeeper',hat:'bee',skin:'#C98253',arm:PAP,leg:PAP,shoe:YOL,hair:'#2A1408',nose:1.1},
  burglar:{body:'burglar',hat:'beanie',skin:'#FFD0B8',arm:PAP,leg:INK,shoe:INK,hair:null,nose:1.1,mask:1,held:'sack'}
};
const HELD={},FLIP={chicken:1,swimmer:1,diver:1,bride:1};
function makeHeld(){
  HELD.gavel=sprite(60,50,14,30,()=>{form(box(0,-3,34,6,2),'#8A4B2D',{sh:2,lw:2});form(box(26,-17,17,32,4),'#B4642F',{sh:5,lw:2.4});},3);
  HELD.bag=sprite(50,56,24,6,()=>{inkl(arc(0,16,11,Math.PI,TAU),3);form(poly([[-17,14],[17,14],[21,42],[-21,42]],4),TOM,{sh:5,lw:2.4});form(ell(0,16,4),YOL,{sh:0,lw:1.6});},4);
  HELD.horn=sprite(56,40,6,20,()=>{form(poly([[0,-3],[28,-11],[28,11],[0,3]],2),PNK,{sh:3,lw:2.2});form(ell(30,0,4,12),YOL,{sh:2,lw:2});},5);
  HELD.sack=sprite(64,72,32,8,()=>{form(curve([[-5,2],[-22,24],[-26,48],[0,58],[27,48],[22,24],[6,2]]),'#D9A86A',{sh:7,lw:2.6});word('50p',0,36,14);form(ell(0,3,8,4),TOM,{sh:0,lw:1.8});},6);
  HELD.pint=sprite(30,40,15,38,()=>{},7);
}
/* draw one, live, so arms and legs and eyes answer. p: pose */
function drawPerson(g,a,p,t){
  const k=CAST[a.who],hx=p.hx||0,run=p.run||0,pan=p.panic||0,cling=p.cling||0,sit=p.sit||0;
  const bob=run?Math.abs(Math.sin(p.ph))*7:Math.sin(t*1.7+a.seed)*1*(1-pan);
  g.save();g.scale(p.sx||1,p.sy||1);
  const hipY=-34,lw=k.big?14:11;
  // legs
  for(const s of[-1,1]){let kx,ky,fx,fy;const w=Math.sin(p.ph+(s>0?Math.PI:0));
    if(cling){fx=s*9+p.sw*34+Math.sin(t*11+s)*5;fy=-6;kx=s*13+p.sw*12;ky=-20;}
    else if(run){fx=w*25+s*3;fy=-Math.max(0,Math.cos(p.ph+(s>0?Math.PI:0)))*15;kx=w*8+12*Math.sign(p.dir||1);ky=-22;}
    else if(pan){fx=s*12-p.lean*30;fy=0;kx=s*15-p.lean*12;ky=-17;}
    else if(sit){fx=s*8+14*a.face;fy=6+Math.sin(t*1.3+s+a.seed)*2;kx=s*8+17*a.face;ky=-32;}
    else{fx=s*10;fy=0;kx=s*11;ky=-17;}
    limb(g,s*9,hipY-bob,kx,ky,fx,fy-4,lw,k.leg);
    g.fillStyle=k.shoe;g.strokeStyle=INK;g.lineWidth=2.4;g.beginPath();const d=(run?p.dir:a.face)||1,sz=k.big?13:9.5;g.ellipse(fx+d*4,fy-4,sz,k.big?8:5.6,0,0,TAU);g.fill();g.stroke();}
  g.translate(0,-bob);
  g.rotate((p.lean||0)*.5);
  const arms=(front)=>{for(const s of[-1,1]){if((s===a.face)!==front)continue;let ex,ey,hx2,hy;const sx=s*19,sy=-86;
    if(cling){hx2=s*7;hy=-172;ex=s*24;ey=-130;}
    else if(pan){const f=t*17+s*1.4+a.seed;hx2=s*(40+Math.cos(f)*10);hy=-112+Math.sin(f)*26;ex=s*34;ey=-80;}
    else if(run){hx2=s*20+Math.sin(p.ph+(s>0?0:Math.PI))*24;hy=-66;ex=s*28;ey=-66;}
    else if(a.pint&&s===a.face){const sip=Math.max(0,Math.sin(t*.6+a.seed*3)-.82)*5.5;hx2=s*lerp(33,16,sip);hy=lerp(-66,-96,sip);ex=s*32;ey=-58;}
    else if(k.held&&s===a.face){hx2=s*31;hy=k.held==='sack'||k.held==='bag'?-46:-72+Math.sin(t*2.1+a.seed)*3;ex=s*31;ey=-62;}
    else{hx2=s*24;hy=-45;ex=s*31;ey=-64;}
    limb(g,sx,sy,ex,ey,hx2,hy,k.big?12:9.5,k.arm);
    g.fillStyle=k.skin;g.strokeStyle=INK;g.lineWidth=2.2;g.beginPath();g.arc(hx2,hy,6.4,0,TAU);g.fill();g.stroke();
    if(s===a.face&&k.held&&!cling){g.save();g.translate(hx2,hy);if(k.held==='gavel'){g.scale(s,1);g.rotate(pan?Math.sin(t*20)*.8-.6:-1.28+Math.sin(t*2.1+a.seed)*.05);}if(k.held==='horn'){g.scale(s,1);g.rotate(-.5);}if(k.held==='bag'||k.held==='sack')g.rotate(-(p.lean||0)*1.4);put(g,HELD[k.held]);g.restore();}
    if(s===a.face&&a.pint&&!cling&&!k.held){g.save();g.translate(hx2,hy+12);drawPint(g,-(p.lean||0)*.5+(p.liquid||0),a.pint,.72);g.restore();}
  }};
  arms(false);if(a.hat==='veil'){g.save();g.translate(hx-(a.face*3),-128);g.rotate((p.lean||0)*-.8+(p.hatRot||0));put(g,HATS.veilBack);g.restore();}put(g,BODY[k.body],a.face<0&&FLIP[k.body]);
  // head
  g.save();g.translate(hx,-114);g.rotate((p.lean||0)*-.35+(p.nod||0));
  if(k.hair){g.fillStyle=k.hair;g.strokeStyle=INK;g.lineWidth=2.4;g.beginPath();g.ellipse(-2*a.face,-3,25,k.body==='bride'||k.body==='cowgirl'?29:25,0,0,TAU);g.fill();g.stroke();}
  g.fillStyle=k.skin;g.strokeStyle=INK;g.lineWidth=2.5;g.beginPath();g.ellipse(0,0,21.5,23,0,0,TAU);g.fill();g.stroke();
  g.fillStyle='rgba(255,60,90,.28)';for(const s of[-1,1]){g.beginPath();g.ellipse(s*13+a.face*3,8,4.6,3.4,0,0,TAU);g.fill();}
  const f=a.face*3.5,lx=clamp(p.lx||0,-1,1),ly=clamp(p.ly||0,-1,1),blink=!pan&&!cling&&((t*.31+a.seed)%1)<.022,wide=pan||cling?1.4:1;
  if(k.mask){g.fillStyle=INK;g.beginPath();g.ellipse(f,-3,21,8.4,0,0,TAU);g.fill();}
  for(const s of[-1,1]){const x=f+s*8.6;
    if(blink&&!k.stone){g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.moveTo(x-4,-3);g.lineTo(x+4,-3);g.stroke();continue;}
    g.fillStyle=k.stone?'#E6EEE8':'#fff';g.strokeStyle=INK;g.lineWidth=1.7;g.beginPath();g.ellipse(x,-3,5.6*wide**.5,6.4*wide,0,0,TAU);g.fill();g.stroke();
    if(!k.stone||pan){g.fillStyle=INK;g.beginPath();g.arc(x+lx*2.5,-3+ly*2.8,pan?1.9:2.8,0,TAU);g.fill();}
    if(k.specs){g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.arc(x,-2,8.6,0,TAU);g.stroke();}
    if(!k.specs){g.strokeStyle=INK;g.lineWidth=2.6;g.beginPath();const by=pan||cling?-16:-12.5;g.moveTo(x-5,by+(pan?-s*2.4:s*1.2));g.lineTo(x+5,by+(pan?s*2.4:-s*1.2));g.stroke();}}
  // mouth
  g.strokeStyle=INK;g.lineWidth=2.2;
  if(pan||cling){g.fillStyle='#7A0F2E';g.beginPath();g.ellipse(f,13.5,7,5+Math.abs(Math.sin(t*9+a.seed))*3,0,0,TAU);g.fill();g.stroke();g.fillStyle='#fff';g.fillRect(f-4.5,9.6,9,2.4);}
  else if(run){g.beginPath();g.moveTo(f-6,13);g.lineTo(f-2,11);g.lineTo(f+2,14);g.lineTo(f+6,11.5);g.stroke();}
  else{g.beginPath();g.moveTo(f-5,12);g.quadraticCurveTo(f+1,14.5,f+6,11.4);g.stroke();}
  if(k.tash){g.fillStyle=k.hair;g.beginPath();const w=k.tash>1?19:12;g.moveTo(f,6);g.quadraticCurveTo(f+w*.6,4,f+w,k.tash>1?2:11);g.quadraticCurveTo(f+w*.6,15,f,10);g.quadraticCurveTo(f-w*.6,15,f-w,k.tash>1?2:11);g.quadraticCurveTo(f-w*.6,4,f,6);g.fill();g.stroke();}
  g.fillStyle=mix(k.skin,TOM,k.stone?0:.32);g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.ellipse(f+a.face*3.4*k.nose,3.4,4.6*k.nose,4*k.nose,0,0,TAU);g.fill();g.stroke();
  if(a.hat){g.save();g.translate(0,a.hat==='helmet'?-19:-14);g.rotate((p.hatRot||0)+(a.hat===k.hat?0:.12*a.face));put(g,HATS[a.hat],a.face<0);g.restore();}
  g.restore();
  arms(true);g.restore();
}
function drawPint(g,liq,col,s=1){ // glass with a level surface: liq = angle of the surface against the glass
  g.save();g.scale(s,s);const p=new Path2D('M-11-34L11-34L8.5 0L-8.5 0Z');
  g.fillStyle='rgba(255,255,255,.72)';g.fill(p);g.save();g.clip(p);g.translate(0,-22);g.rotate(clamp(liq,-1.2,1.2));g.fillStyle=col;g.fillRect(-60,0,120,60);g.fillStyle='#fff';g.fillRect(-60,-5,120,6);g.restore();
  g.strokeStyle=INK;g.lineWidth=2.4;g.lineJoin='round';g.stroke(p);g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=1.8;g.beginPath();g.moveTo(-6,-28);g.lineTo(-5,-6);g.stroke();g.restore();
}
