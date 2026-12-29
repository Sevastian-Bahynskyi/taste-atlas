const HATS={
 none(){},
 veil(c){S(c,'rgba(255,253,245,.82)',c=>{c.moveTo(-20,-22);c.quadraticCurveTo(-52,10,-46,64);c.quadraticCurveTo(-38,54,-32,62);c.quadraticCurveTo(-26,20,-23,-4);c.quadraticCurveTo(0,-34,23,-4);c.quadraticCurveTo(28,24,33,62);c.quadraticCurveTo(40,54,47,64);c.quadraticCurveTo(52,10,20,-22);c.quadraticCurveTo(0,-38,-20,-22)},3);for(const[x,y]of[[-18,-24],[-9,-30],[0,-32],[9,-30],[18,-24]])E(c,x%2?C.pink:C.yolk,x,y,6,6,2.5)},
 helmet(c){S(c,C.yolkD,c=>{c.arc(0,-2,37,PI*.86,PI*2.14);c.lineTo(34,30);c.lineTo(-34,30);c.closePath();c.moveTo(24,-2);c.ellipse(0,0,24,23,0,TAU,0,true)});E(c,null,0,0,25,24,4);R(c,C.yolk,-38,26,76,12,5);R(c,C.yolk,-9,-48,18,12,4);E(c,C.cobL,-35,-2,7,10,3);E(c,C.cobL,35,-2,7,10,3);for(const x of[-28,-10,10,28])E(c,C.ink,x,32,1.6,1.6,0);L(c,[[-19,-22],[-14,-28]],3,C.white)},
 wig(c){S(c,C.white,c=>{c.moveTo(-24,-14);c.quadraticCurveTo(-22,-40,0,-40);c.quadraticCurveTo(22,-40,24,-14);c.lineTo(38,30);c.quadraticCurveTo(28,40,21,30);c.lineTo(20,-8);c.quadraticCurveTo(0,-24,-20,-8);c.lineTo(-21,30);c.quadraticCurveTo(-28,40,-38,30);c.closePath()});for(const s of[-1,1])for(let i=0;i<4;i++)L(c,[[s*(22+i*2.5),-10+i*11],[s*(29+i*2),-6+i*11],[s*(24+i*2.6),-3+i*11]],2.5,C.cobL);L(c,[[0,-39],[0,-20]],2.5,C.cobL)},
 bowler(c){S(c,C.ink,c=>{c.moveTo(-22,-14);c.quadraticCurveTo(-24,-48,0,-48);c.quadraticCurveTo(24,-48,22,-14);c.closePath()});R(c,C.tom,-22,-22,44,8,0,2);E(c,C.ink,0,-13,37,6)},
 net(c){S(c,'rgba(255,243,218,.62)',c=>{c.moveTo(-32,-16);c.quadraticCurveTo(-38,26,-24,34);c.lineTo(24,34);c.quadraticCurveTo(38,26,32,-16);c.closePath()},3);E(c,C.yolkL,0,-16,46,9);S(c,C.yolkL,c=>{c.moveTo(-22,-18);c.quadraticCurveTo(-18,-44,0,-44);c.quadraticCurveTo(18,-44,22,-18);c.closePath()});R(c,C.tom,-22,-26,44,7,0,2);bee(c,-34,-30);bee(c,30,6);bee(c,38,-42)},
 busby(c){S(c,C.ink,c=>{c.moveTo(-25,-8);c.bezierCurveTo(-50,-90,50,-90,25,-8);c.closePath()});for(let i=0;i<14;i++){const x=J(i,3,24),y=-30+J(3,i,28);L(c,[[x,y],[x+3,y+9]],2,C.cobL)}L(c,[[22,-34],[36,-60],[28,-82]],10,C.ink);L(c,[[22,-34],[36,-60],[28,-82]],5,C.tom);R(c,C.white,-25,-15,50,9,3,3)},
 toque(c){S(c,C.white,c=>{c.moveTo(-22,-12);c.lineTo(-24,-34);c.bezierCurveTo(-52,-44,-34,-74,-14,-66);c.bezierCurveTo(-4,-86,18,-80,16,-66);c.bezierCurveTo(44,-72,46,-42,24,-34);c.lineTo(22,-12);c.closePath()});for(const x of[-10,0,10])L(c,[[x,-16],[x+1,-32]],2.5,C.cobL)},
 cap(c){S(c,C.pink,c=>{c.moveTo(-26,-4);c.quadraticCurveTo(-28,-36,0,-36);c.quadraticCurveTo(28,-36,26,-4);c.quadraticCurveTo(0,-16,-26,-4)});for(const[x,y,k]of[[-14,-20,C.yolk],[2,-28,C.white],[16,-18,C.yolk],[0,-15,C.tom]])flower(c,x,y,5,k)},
 cowboy(c){S(c,C.tom,c=>{c.moveTo(-22,-18);c.quadraticCurveTo(-22,-54,-8,-50);c.quadraticCurveTo(0,-42,8,-50);c.quadraticCurveTo(22,-54,22,-18);c.closePath()});S(c,C.tom,c=>{c.moveTo(-54,-32);c.quadraticCurveTo(-34,-14,0,-16);c.quadraticCurveTo(34,-14,54,-32);c.quadraticCurveTo(46,-4,0,-6);c.quadraticCurveTo(-46,-4,-54,-32)});star(c,0,-32,8,C.yolk)},
 crown(c){G(c,C.yolk,[[-24,-12],[-28,-46],[-12,-30],[0,-52],[12,-30],[28,-46],[24,-12]]);E(c,C.tom,0,-22,5,5,2.5);E(c,C.cob,-15,-20,3.5,3.5,2);E(c,C.cob,15,-20,3.5,3.5,2)},
 bobble(c){S(c,C.cob,c=>{c.moveTo(-26,-6);c.quadraticCurveTo(-26,-42,0,-42);c.quadraticCurveTo(26,-42,26,-6);c.closePath()});R(c,C.yolk,-29,-16,58,13,6);E(c,C.pink,0,-47,11,11);L(c,[[-14,-28],[-6,-34],[2,-26],[10,-34],[17,-26]],3.5,C.white)},
 cone(c){G(c,C.yolkD,[[-19,-14],[-6,-76],[6,-76],[19,-14]]);G(c,C.white,[[-14,-32],[-10,-48],[10,-48],[14,-32]],3);R(c,C.yolkD,-33,-17,66,10,3)},
 party(c){G(c,C.pis,[[-19,-16],[2,-66],[19,-16]]);E(c,C.tom,-4,-28,4,4,0);E(c,C.cob,6,-38,3.5,3.5,0);E(c,C.pink,7,-22,3.5,3.5,0);E(c,C.yolk,2,-67,8,8,3)},
 beehive(c){S(c,C.tom,c=>{c.moveTo(-28,4);c.bezierCurveTo(-46,-40,-30,-92,0,-94);c.bezierCurveTo(30,-92,46,-40,28,4);c.quadraticCurveTo(0,-34,-28,4)});for(let i=0;i<4;i++)L(c,[[-31+i*3,-20-i*17],[0,-30-i*17],[31-i*3,-20-i*17]],3,C.tomD);E(c,C.yolkL,12,-66,13,7,3);E(c,C.cobL,12,-74,8,7,3);E(c,C.ink,15,-76,1.6,1.6,0);G(c,C.yolk,[[19,-76],[27,-73],[19,-70]],2)},
 bun(c){E(c,C.steel,0,-36,15,13);S(c,C.steel,c=>{c.moveTo(-27,2);c.quadraticCurveTo(-32,-30,0,-30);c.quadraticCurveTo(32,-30,27,2);c.quadraticCurveTo(16,-18,0,-18);c.quadraticCurveTo(-16,-18,-27,2)});L(c,[[-22,-48],[20,-26]],4,C.pink)}
};
function bee(c,x,y){E(c,C.white,x-2,y-5,4,5,1.5);E(c,C.yolk,x,y,6,4.5,2);L(c,[[x,y-4],[x,y+4]],2)}
function flower(c,x,y,r,k){for(let i=0;i<5;i++)E(c,k,x+cos(i*TAU/5)*r*.8,y+sin(i*TAU/5)*r*.8,r*.6,r*.6,1.5);E(c,C.ink,x,y,r*.35,r*.35,0)}
function star(c,x,y,r,k,lw=3,n=5,inr=.45){S(c,k,c=>{for(let i=0;i<n*2;i++){const a=i*PI/n-PI/2,q=i%2?r*inr:r;c[i?'lineTo':'moveTo'](x+cos(a)*q,y+sin(a)*q)}c.closePath()},lw)}
const torso=(c,k,w=25,b=27)=>S(c,k,c=>{c.moveTo(-w+5,-26);c.quadraticCurveTo(0,-32,w-5,-26);c.quadraticCurveTo(b+3,0,b,30);c.quadraticCurveTo(0,37,-b,30);c.quadraticCurveTo(-b-3,0,-w+5,-26)});
const FOLK={
 dave:{n:'Dave',hat:'none',sk:2,arm:C.yolk,leg:C.cobD,shoe:C.tom,specs:1,body(c){torso(c,C.yolk,24,25);R(c,C.white,-17,-6,34,17,2,3);T(c,'DAVE',0,8,15)},held(c){pint(c,.8)}},
 bride:{n:'the bride',s:'She',o:'her',hat:'veil',sk:2,arm:C.white,leg:C.white,shoe:C.pink,lash:1,body(c){S(c,C.white,c=>{c.moveTo(-19,-26);c.quadraticCurveTo(0,-30,19,-26);c.quadraticCurveTo(16,-4,22,6);c.quadraticCurveTo(38,40,42,64);for(let i=0;i<6;i++)c.quadraticCurveTo(35-i*14,74,28-i*14,64);c.quadraticCurveTo(-38,40,-22,6);c.quadraticCurveTo(-16,-4,-19,-26)});for(const y of[22,42])L(c,[[-28-y*.18,y],[-10,y+8],[10,y+8],[28+y*.18,y]],2.5,C.pinkL);R(c,C.pink,-18,2,36,8,0,2.5);E(c,C.tom,10,52,4,3,0)},held(c){for(const[x,y,k]of[[-8,-4,C.tom],[4,-8,C.pink],[12,0,C.yolk],[0,4,C.pink],[-10,6,C.yolk]])flower(c,x,y,7,k);L(c,[[2,10],[0,24]],5,C.pisD)}},
 diver:{n:'the diver',hat:'helmet',sk:0,arm:C.cob,leg:C.cob,shoe:C.ink,big:1,glove:C.tom,tash:1,body(c){torso(c,C.cob,30,31);R(c,C.yolkD,-25,-29,50,13,6);E(c,C.steel,0,4,14,14);T(c,'12',0,11,19,C.ink);L(c,[[-13,-3],[-26,-18]],3);L(c,[[13,-3],[26,-18]],3);R(c,C.ink,-31,20,62,9,0,0);for(const x of[-18,0,18])R(c,C.steel,x-6,18,12,13,2,2.5)}},
 judgeA:{n:'Judge Pettigrew',hat:'wig',sk:5,arm:C.tom,leg:C.ink,shoe:C.ink,brow:1,body(c){robe(c,C.tom)},held(c){R(c,C.yolkD,-3,-26,6,40,3,3);R(c,C.yolkD,-15,-38,30,16,4)}},
 judgeB:{n:'Judge Oyelaran',s:'She',hat:'wig',sk:1,arm:C.cobD,leg:C.ink,shoe:C.ink,specs:1,body(c){robe(c,C.cobD)},held(c){pint(c,.8)}},
 granny:{n:'Mrs Struthers',s:'She',hat:'bun',sk:0,arm:C.pisD,leg:C.pinkL,shoe:C.tom,specs:1,body(c){torso(c,C.pisD,24,30);S(c,C.pink,c=>{c.moveTo(-28,14);c.lineTo(28,14);c.lineTo(36,56);c.quadraticCurveTo(0,64,-36,56);c.closePath()});for(const y of[-16,-4,8])E(c,C.yolk,0,y,3,3,2);dots(c,-28,20,56,34,13,2.2,C.white)},held(c){L(c,[[-14,-18],[14,8]],4,C.steel);L(c,[[14,-20],[-12,8]],4,C.steel);R(c,C.yolk,-12,-4,24,30,3,3);for(const y of[4,12,20])L(c,[[-9,y],[9,y]],3,C.tom)}},
 piper:{n:'the piper',hat:'busby',sk:2,arm:C.ink,leg:SK[2],shoe:C.ink,sock:C.white,tash:2,body(c){torso(c,C.ink,25,26);kilt(c);E(c,C.white,0,26,9,10,3);L(c,[[-20,-24],[22,8]],8,C.tom);for(const y of[-16,-4,8])E(c,C.yolk,8,y,2.5,2.5,0)},held(c){E(c,C.tom,0,4,20,15);for(const a of[-26,-10,8])L(c,[[a*.4,-6],[a,-52]],8,C.ink),L(c,[[a*.4,-6],[a,-52]],3.5,C.yolk);L(c,[[8,14],[22,34]],5)}},
 chef:{n:'the chef',hat:'toque',sk:3,arm:C.white,leg:C.cobL,shoe:C.ink,big:1,tash:2,body(c){torso(c,C.white,27,31);for(const y of[-14,0,14])for(const x of[-8,8])E(c,C.tom,x,y,3,3,2);R(c,C.tom,-16,-31,32,8,3,3);E(c,C.pinkD,-12,22,5,3,0)},held(c){fish(c,0,-4,1)}},
 commuter:{n:'the commuter',hat:'bowler',sk:0,arm:C.cob,leg:C.cob,shoe:C.ink,brow:1,body(c){torso(c,C.cob,23,24);G(c,C.white,[[-9,-28],[9,-28],[0,4]],2.5);G(c,C.pink,[[-3,-24],[4,-24],[6,2],[0,9],[-5,2]],2.5);for(const x of[-16,16])L(c,[[x,-20],[x,28]],1.5,C.cobL)},held(c){R(c,C.yolkD,-20,2,40,28,3);L(c,[[-8,2],[-8,-6],[8,-6],[8,2]],4);T(c,'NOT BEES',0,21,10,C.ink)}},
 swimmer:{n:'the swimmer',hat:'cap',sk:4,arm:SK[4],leg:SK[4],shoe:SK[4],bare:1,s:'She',lash:1,body(c){torso(c,C.tom,22,24);for(const y of[-14,-2,10])L(c,[[-23,y],[0,y+3],[23,y]],5,C.white);E(c,C.yolk,0,20,46,16);for(const x of[-32,-12,12,32])L(c,[[x,8],[x*1.05,31]],4,C.tom);E(c,C.yolk,44,0,12,11);G(c,C.tom,[[54,-3],[66,1],[54,5]],3);E(c,C.ink,47,-3,2,2,0)}},
 cowboy:{n:'the cowboy',hat:'cowboy',sk:2,arm:C.yolk,leg:C.cobL,shoe:C.tomD,tash:1,body(c){torso(c,C.yolk,24,24);for(const s of[-1,1])S(c,C.pis,c=>{c.moveTo(s*20,-26);c.quadraticCurveTo(s*30,0,s*25,28);c.lineTo(s*12,30);c.quadraticCurveTo(s*14,0,s*6,-28);c.closePath()},3);G(c,C.tom,[[-13,-30],[13,-30],[0,-14]],3);R(c,C.ink,-25,24,50,7,0,0);E(c,C.steel,0,27,8,6,2.5)},held(c){pint(c,.8)}},
 king:{n:'the king',hat:'crown',sk:5,arm:C.pink,leg:C.pinkL,shoe:C.cobL,beard:1,big:1,body(c){torso(c,C.pink,29,34);S(c,C.white,c=>{c.moveTo(-28,-26);c.quadraticCurveTo(0,-36,28,-26);c.quadraticCurveTo(24,-10,12,-10);c.lineTo(8,34);c.lineTo(-8,34);c.lineTo(-12,-10);c.quadraticCurveTo(-24,-10,-28,-26)},3);for(const[x,y]of[[-16,-22],[0,-24],[15,-21],[0,-6],[-2,12],[3,26]])L(c,[[x,y],[x+1,y+5]],4);dots(c,-32,2,22,30,11,2,C.yolk);dots(c,12,2,20,30,11,2,C.yolk)},held(c){R(c,C.tom,-11,-10,22,24,4,3);L(c,[[11,-4],[20,0],[11,8]],4);T(c,'KING',0,6,10,C.white)}},
 goalie:{n:'the goalkeeper',hat:'bobble',sk:3,arm:C.pis,leg:SK[3],shoe:C.pink,sock:C.pis,glove:C.yolk,hand:12,body(c){torso(c,C.pis,25,26);T(c,'1',0,14,38,C.ink);R(c,C.ink,-27,20,54,20,4,3)}},
 student:{n:'the student',hat:'cone',sk:1,arm:C.white,leg:C.pisD,shoe:C.white,body(c){torso(c,C.white,23,24);for(const y of[-16,0,16])L(c,[[-24,y],[0,y+2],[24,y]],6,C.cob);R(c,C.tom,8,-26,8,56,0,2)},held(c){R(c,C.yolkL,-10,-8,20,18,2,3);T(c,'chips',0,6,9);for(const x of[-6,-1,4])L(c,[[x,-8],[x+1,-17]],3.5,C.yolk)}},
 ghost:{n:'the ghost',hat:'party',sk:0,arm:C.white,leg:SK[2],shoe:C.tom,sheet:1,body(c){}},
 bar:{n:'Morag',s:'She',hat:'beehive',sk:2,arm:C.pink,leg:C.ink,shoe:C.ink,brow:1,lash:1,body(c){torso(c,C.pink,25,27);S(c,C.cream,c=>{c.moveTo(-15,-16);c.lineTo(15,-16);c.lineTo(24,36);c.lineTo(-24,36);c.closePath()});R(c,C.white,-15,-12,30,12,2,2);T(c,'NO',0,-2,11)},held(c){pint(c,.8)}},
 beek:{n:'the beekeeper',hat:'net',sk:4,arm:C.cream,leg:C.cream,shoe:C.yolkD,glove:C.white,body(c){torso(c,C.cream,26,30);L(c,[[0,-28],[0,30]],2.5);bee(c,-14,-6);bee(c,14,10);bee(c,-8,20)},held(c){R(c,C.steel,-12,-8,24,24,3,3);G(c,C.steel,[[-10,-8],[8,-22],[12,-8]],3);E(c,C.white,14,-32,8,7,2);E(c,C.white,24,-46,10,9,2)}}
};
function robe(c,k){S(c,k,c=>{c.moveTo(-21,-27);c.quadraticCurveTo(0,-32,21,-27);c.quadraticCurveTo(36,20,36,56);c.quadraticCurveTo(0,66,-36,56);c.quadraticCurveTo(-36,20,-21,-27)});L(c,[[-10,-6],[-14,54]],2.5);L(c,[[10,-6],[14,54]],2.5);G(c,C.white,[[-9,-28],[9,-28],[12,0],[2,0],[0,-10],[-2,0],[-12,0]],3)}
function kilt(c){S(c,C.pisD,c=>{c.moveTo(-26,12);c.lineTo(26,12);c.lineTo(33,44);c.lineTo(-33,44);c.closePath()});for(const x of[-20,-7,7,20])L(c,[[x,14],[x*1.25,43]],2.5,C.tom);L(c,[[-28,24],[28,24]],2.5,C.yolk);L(c,[[-31,36],[31,36]],2.5,C.yolk)}
function pint(c,s=1){c.save();c.scale(s,s);G(c,C.yolk,[[-13,-20],[13,-20],[10,20],[-10,20]]);S(c,C.white,c=>{c.moveTo(-15,-16);c.bezierCurveTo(-20,-28,-6,-30,-3,-26);c.bezierCurveTo(2,-34,16,-30,15,-16);c.quadraticCurveTo(0,-12,-15,-16)},3);L(c,[[-6,-8],[-5,12]],2.5,C.yolkL);c.restore()}
function fish(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);S(c,C.cobL,c=>{c.moveTo(-34,0);c.quadraticCurveTo(0,-26,28,-2);c.lineTo(44,-15);c.lineTo(42,15);c.lineTo(28,4);c.quadraticCurveTo(0,24,-34,0)});E(c,C.white,-20,-3,5,5,2);E(c,C.ink,-20,-3,2,2,0);L(c,[[-33,3],[-26,5]],2.5);for(const a of[-6,4,14])L(c,[[a,-9],[a+5,0],[a,8]],2,C.cob);c.restore()}
/* origin: middle of a 150 tall body */
function person(c,p,o){
  const f=FOLK[p.k],t=o.t,pn=o.panic||0,sk=SK[f.sk],big=f.big?1.12:1,hw=18*big,pose=o.pose,ph=p.ph;
  let hl,hr,fl,fr,kl,kr;
  const sw=sin(t*17+ph);
  if(pose=='fly'){hl=[-44+sw*7,-66+cos(t*13+ph)*16];hr=[46-sw*8,-60+sin(t*15+ph)*18];fl=[-24+sin(t*12+ph)*13,68];fr=[24+cos(t*14+ph)*13,66]}
  else if(pose=='balance'){const a=t*14+ph;hl=[-50+cos(a)*8,-18+sin(a)*30];hr=[50+cos(a)*8,-18-sin(a)*30];fl=[-19,74];fr=[19,74]}
  else if(pose=='cling'){hl=[-9,-108];hr=[9,-104];fl=[-9+sin(t*5+ph)*9,76];fr=[13+sin(t*5+ph+1)*11,70]}
  else if(pose=='run'){hl=[-32+sw*16,-6];hr=[32+sw*16,-6];fl=[-6+sw*26,72-max(0,cos(t*17+ph))*15];fr=[6-sw*26,72-max(0,-cos(t*17+ph))*15]}
  else if(pose=='sit'){hl=[-29,12];hr=[31,6+sin(t*.9+ph)*2];kl=[-22,34];kr=[22,34];fl=[-19,64+sin(t*1.3+ph)*3];fr=[19,63]}
  else{hl=[-33,16];hr=[34,2+sin(t*.9+ph)*2.5];fl=[-13,74];fr=[14,74]}
  const lc=f.sock||f.leg;
  if(f.sheet){ // ghost
    limb(c,[[-9,40],fl],7,sk);limb(c,[[9,40],fr],7,sk);E(c,f.shoe,fl[0]-4,fl[1],10,6);E(c,f.shoe,fr[0]+4,fr[1],10,6);
    S(c,C.white,c=>{c.moveTo(-26,-40);c.bezierCurveTo(-24,-82,24,-82,26,-40);c.lineTo(hr[0]*.9,hr[1]*.6-4);c.quadraticCurveTo(hr[0],hr[1]*.6+14,32,16);c.lineTo(38,58);for(let i=0;i<5;i++)c.quadraticCurveTo(30-i*15,48+(i%2)*18,23-i*15,56);c.lineTo(-38,56);c.lineTo(-32,16);c.quadraticCurveTo(hl[0],hl[1]*.6+14,hl[0]*.9,hl[1]*.6-4);c.closePath()});
    R(c,C.ink,-22,-56,19,13,5,3);R(c,C.ink,3,-56,19,13,5,3);L(c,[[-3,-52],[3,-52]],4);
    if(pn>.4)E(c,C.ink,0,-32,7,9,0);else L(c,[[-7,-34],[0,-31],[8,-35]],3);
    c.save();c.translate(0,-46);HATS[o.hat||'none'](c);c.restore();return}
  const robeish=p.k.startsWith('judge')||p.k=='granny'||p.k=='bride',hy=robeish?48:26;
  for(const[h,k,ft,s]of[[-10,kl,fl,-1],[10,kr,fr,1]]){const pts=k?[[h,hy-4],k,ft]:[[h,hy],[(h+ft[0])/2+s*2,(hy+ft[1])/2],ft];limb(c,pts,f.bare?9:11,f.leg);if(f.sock)limb(c,[[lerp(h,ft[0],.62),lerp(hy,ft[1],.62)],ft],10,f.sock);E(c,f.shoe,ft[0]+s*5,ft[1]+1,12,6.5,LW,s*.08)}
  if(o.hat=='veil'&&o.under!==0){}
  f.body(c);
  const hx=o.hx||0,hyy=-48+(o.hy||0);
  // neck and head
  c.save();c.translate(hx,hyy);
  if(o.lean)c.rotate(o.lean);
  E(c,sk,-24,2,6,8,3);E(c,sk,24,2,6,8,3);
  S(c,sk,c=>{c.moveTo(-23,-8);c.bezierCurveTo(-22,-32,22,-32,23,-8);c.bezierCurveTo(26,16,14,27,0,27);c.bezierCurveTo(-14,27,-26,16,-23,-8)});
  c.fillStyle=C.pink;c.globalAlpha=.45;c.beginPath();c.arc(-14,9,5.5,0,TAU);c.arc(15,9,5.5,0,TAU);c.fill();c.globalAlpha=1;
  if(f.beard)S(c,C.white,c=>{c.moveTo(-23,4);c.quadraticCurveTo(-26,40,0,44);c.quadraticCurveTo(26,40,23,4);c.quadraticCurveTo(10,14,0,10);c.quadraticCurveTo(-10,14,-23,4)},3);
  const er=pn>.4?8:6.2,bl=o.blink?.12:1;
  for(const s of[-1,1]){if(o.blink)L(c,[[s*9-5,-3],[s*9,-1],[s*9+5,-3]],3);else{E(c,C.white,s*9,-4,er,er*1.08,2.5,0,0);E(c,C.ink,s*9+clamp(o.lx||0,-1,1)*3,-4+clamp(o.ly||0,-1,1)*3,pn>.4?2.2:3,pn>.4?2.2:3,0)}
    if(f.lash)L(c,[[s*13,-9],[s*18,-13]],2.5);if(f.brow)L(c,[[s*4,-14+pn*-6],[s*16,-15-pn*2]],4.5);if(f.specs)E(c,null,s*9,-4,10,10,2.5)}
  if(f.specs)L(c,[[-1,-4],[1,-4]],2.5);
  E(c,sk,0,5,5.5,6.5,3);
  if(pn>.4){E(c,C.tomD,0,17,6+pn*2,6+sin(t*20+ph)*1.5,3);}
  else L(c,[[-6,16],[0,18+(p.smirk||0)],[7,15]],3);
  if(f.tash==1)S(c,C.ink,c=>{c.moveTo(0,10);c.quadraticCurveTo(-8,8,-16,16);c.quadraticCurveTo(-6,18,0,13);c.quadraticCurveTo(6,18,16,16);c.quadraticCurveTo(8,8,0,10)},2);
  if(f.tash==2){L(c,[[0,11],[-10,12],[-18,4]],5);L(c,[[0,11],[10,12],[18,4]],5)}
  if(p.k!='bar'&&p.k!='granny'&&o.hat=='none')for(const x of[-8,0,8])L(c,[[x,-25],[x*1.4,-32]],3);
  if(p.k=='granny'&&o.hat!='bun'||p.k=='bar'&&o.hat!='beehive')for(const x of[-14,-5,5,14])L(c,[[x,-22],[x*1.3,-31]],4,p.k=='bar'?C.tom:C.steel);
  c.save();if(o.hatY)c.translate(0,o.hatY);c.rotate(p.hatr||0);HATS[o.hat||'none'](c);c.restore();
  c.restore();
  const ay=-18;
  for(const[h,s]of[[hl,-1],[hr,1]]){const e=[(s*hw*1.05+h[0])/2+s*(pose=='cling'?20:9),(ay+h[1])/2+(pose=='stand'||pose=='sit'?5:0)];limb(c,[[s*hw,ay],e,h],11*big,f.arm);
    if(s==1&&f.held&&(pose=='stand'||pose=='sit')&&!o.nohold){c.save();c.translate(h[0]+2,h[1]-8);f.held(c);c.restore()}
    E(c,f.glove||sk,h[0],h[1],f.hand||7.5,f.hand||7.5,3)}
}
