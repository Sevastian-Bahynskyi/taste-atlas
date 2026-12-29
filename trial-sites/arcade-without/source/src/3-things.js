function goose(c,o={}){ // about 90 wide, 96 tall, facing right, origin middle
  const f=o.f||0,open=o.open,fly=o.fly;
  limb(c,[[-6,24],[-8+f*11,44]],3,C.yolkD);limb(c,[[8,24],[10-f*11,44]],3,C.yolkD);
  G(c,C.yolkD,[[-14+f*11,48],[-8+f*11,40],[6+f*11,48]],3);G(c,C.yolkD,[[4-f*11,48],[10-f*11,40],[24-f*11,48]],3);
  S(c,C.white,c=>{c.moveTo(-48,-8);c.quadraticCurveTo(-36,2,-26,-4);c.quadraticCurveTo(0,-14,16,-4);c.bezierCurveTo(26,-10,14,-34,20,-46);c.bezierCurveTo(28,-60,48,-54,46,-40);c.bezierCurveTo(44,-28,34,-26,34,-10);c.bezierCurveTo(38,22,14,32,-8,30);c.bezierCurveTo(-34,28,-44,12,-48,-8)});
  if(fly)S(c,C.cream,c=>{c.moveTo(-18,0);c.quadraticCurveTo(-30,-44+f*30,-52,-50+f*46);c.quadraticCurveTo(-10,-40+f*20,14,2);c.closePath()});else S(c,C.cream,c=>{c.moveTo(-26,4);c.quadraticCurveTo(-6,-10,18,6);c.quadraticCurveTo(2,24,-26,4)},3);
  if(open){G(c,C.yolkD,[[44,-48],[66,-54],[46,-41]],3);G(c,C.yolkD,[[44,-40],[62,-32],[42,-34]],3);L(c,[[46,-41],[58,-42]],4,C.tom)}else G(c,C.yolkD,[[44,-48],[66,-40],[44,-34]],3);
  E(c,C.white,35,-45,5,5,2.5);E(c,C.ink,36.5,-45,2.2,2.2,0);L(c,[[29,-53],[40,-50]],3.5);
  if(o.tie)G(c,C.tom,[[22,-18],[34,-22],[34,-10],[28,-14],[24,-8]],2.5);
}
function lobster(c,o={}){const f=o.f||0;
  for(const s of[-1,1])for(let i=0;i<3;i++)L(c,[[s*18,4+i*10],[s*(34+f*4*(i%2?1:-1)),6+i*12],[s*38,16+i*12]],4);
  for(const s of[-1,1]){limb(c,[[s*18,-10],[s*36,-22],[s*38,-40]],8,C.tom);S(c,C.tom,c=>{c.moveTo(s*38,-36);c.bezierCurveTo(s*14,-50,s*26,-84,s*40,-78);c.quadraticCurveTo(s*36,-64,s*44,-60);c.quadraticCurveTo(s*48,-74,s*(54+f*4),-74);c.bezierCurveTo(s*66,-56,s*54,-38,s*38,-36)})}
  G(c,C.tomD,[[-16,40],[16,40],[24,56],[8,54],[0,60],[-8,54],[-24,56]]);
  S(c,C.tom,c=>{c.moveTo(-20,-18);c.quadraticCurveTo(0,-34,20,-18);c.quadraticCurveTo(28,20,14,46);c.quadraticCurveTo(0,52,-14,46);c.quadraticCurveTo(-28,20,-20,-18)});
  for(const y of[16,26,36])L(c,[[-19+y*.12,y],[0,y+4],[19-y*.12,y]],2.5);
  L(c,[[-6,-26],[-20,-52],[-34,-56]],2.5);L(c,[[6,-26],[20,-54],[36,-52]],2.5);
  for(const s of[-1,1]){E(c,C.white,s*9,-24,6,6,2.5);E(c,C.ink,s*9+1,-24,2.5,2.5,0)}
  L(c,[[-6,-8],[0,-5],[6,-8]],3);
  L(c,[[-19,-4],[0,18],[19,-4]],7,C.ink);L(c,[[-19,-4],[0,18],[19,-4]],3.5,C.yolk);E(c,C.yolk,0,20,8,8,2.5);
  if(o.hat){R(c,C.ink,-12,-58,24,26,0,2);R(c,C.pink,-12,-40,24,6,0,0);R(c,C.ink,-20,-34,40,5,0,2)}
}
function teeth(c,o={}){const g=o.g||0;
  E(c,C.steel,-34,10,10,10,3);L(c,[[-34,4],[-34,16]],3);
  S(c,C.pink,c=>{c.moveTo(-30,4);c.quadraticCurveTo(-32,-32-g,0,-32-g);c.quadraticCurveTo(32,-32-g,30,4-g);c.closePath()});
  S(c,C.pinkD,c=>{c.moveTo(-30,6);c.quadraticCurveTo(-28,30,0,30);c.quadraticCurveTo(28,30,30,6);c.closePath()});
  for(let i=0;i<4;i++){R(c,i==2&&o.gold?C.yolk:C.white,-26+i*13,-14-g,12.5,17,3,2.5);R(c,C.white,-26+i*13,4,12.5,14,3,2.5)}
  for(const s of[-1,1]){E(c,C.cob,s*12,33,13,6,3)}
  for(const s of[-1,1]){E(c,C.white,s*10,-38-g,8,8,3);E(c,C.ink,s*10+2,-38-g,3,3,0)}
}
function moth(c,o={}){const k=o.k||C.pink,f=o.f||0,w=1-f*.55;
  c.save();for(const s of[-1,1]){c.save();c.scale(w,1);S(c,k,c=>{c.moveTo(0,-4);c.bezierCurveTo(s*22,-52,s*66,-54,s*62,-20);c.bezierCurveTo(s*56,2,s*24,6,0,4)});S(c,k,c=>{c.moveTo(0,2);c.bezierCurveTo(s*24,6,s*50,14,s*38,36);c.bezierCurveTo(s*24,48,s*8,30,0,14)});E(c,C.cream,s*40,-26,10,10,3);E(c,C.ink,s*40,-26,4,4,0);L(c,[[s*18,18],[s*30,28]],3);c.restore()}
  c.restore();E(c,C.cream,0,8,10,25);for(const y of[4,13,22])L(c,[[-9,y],[9,y]],3);
  E(c,C.cream,0,-20,13,12);for(const s of[-1,1]){L(c,[[s*5,-30],[s*12,-44],[s*22,-48]],3);L(c,[[s*11,-41],[s*18,-37]],2);E(c,C.white,s*6,-21,5,5,2.5);E(c,C.ink,s*6+1.5,-21,2,2,0)}
  if(o.n){E(c,C.white,0,10,14,14,3);T(c,o.n,0,18,23)}
}
function bus(c,o={}){ // 300 x 196
  E(c,C.ink,0,98,150,5,0);
  R(c,C.cob,-150,-98,300,178,20,5);R(c,C.yolk,-148,-14,296,16,0,3);
  R(c,C.ink,62,-90,82,22,4,0);T(c,'NIGHT BUS',103,-73,18,C.yolk);R(c,C.ink,-140,-90,60,20,4,0);T(c,'N40',-110,-74,18,C.yolk);
  for(let r=0;r<2;r++)for(let i=0;i<5;i++){if(r&&i==4)continue;const x=-140+i*56,y=r?8:-62;R(c,C.yolkL,x,y,48,38,6,4);
    const who=o.pax&&o.pax[r*5+i];if(who){c.save();c.beginPath();c.rect(x+2,y+2,44,35);c.clip();c.translate(x+24,y+26);c.scale(.62,.62);E(c,SK[FOLK[who.k].sk],0,0,23,26);for(const s of[-1,1])L(c,[[s*9-5,-4],[s*9,-1],[s*9+5,-4]],3);E(c,C.tomD,0,13,4,4,2.5);HATS[who.hat||'none'](c);c.restore()}
    else if((i+r)%2==0){c.save();c.beginPath();c.rect(x+2,y+2,44,35);c.clip();E(c,[C.pinkL,C.pisL,C.white][(i+r)%3],x+24,y+36,14,18,3);T(c,'z',x+35,y+16,15);c.restore()}}
  R(c,C.pink,86,8,40,70,4);L(c,[[106,10],[106,76]],3);
  E(c,C.yolk,146,58,8,11);R(c,C.steel,-154,66,308,14,5,4);
  for(const x of[-88,54]){E(c,C.ink,x,80,28,28);E(c,C.steel,x,80,13,13);const a=o.a||0;L(c,[[x-cos(a)*12,80-sin(a)*12],[x+cos(a)*12,80+sin(a)*12]],3)}
  T(c,'HOME, EVENTUALLY',-30,-20,17,C.white)
}
function gavel(c){R(c,C.yolkD,-7,-4,14,70,5);R(c,C.tom,-42,-40,84,44,8);R(c,C.yolk,-34,-42,10,48,2,3);R(c,C.yolk,24,-42,10,48,2,3);T(c,'ORDER',0,-10,20,C.white)}
function brawl(c,t){c.save();const n=11;for(let i=0;i<n;i++){const a=i*TAU/n+t*1.3,r=62+sin(t*9+i*2)*12;E(c,i%3?C.white:C.cream,cos(a)*r,sin(a)*r,36,34,4,0,0)}E(c,C.cream,0,0,72,70,0);
  const a=t*7;for(let i=0;i<5;i++){const b=i*TAU/5+sin(a+i)*.6,r=92+sin(a*1.4+i*2)*16;const x=cos(b)*r,y=sin(b)*r;if(i%2)limb(c,[[x*.5,y*.5],[x,y]],12,i==1?C.tom:C.cobD),E(c,i==1?C.tom:C.yolk,x,y,17,16);else limb(c,[[x*.5,y*.5],[x,y]],10,C.ink),E(c,C.pink,x+4,y,16,9,4,b)}
  c.save();c.translate(sin(a)*22-14,cos(a*1.2)*16-10);c.rotate(sin(a)*.5);HATS.wig(c);c.restore();star(c,cos(a)*40,-46,15,C.yolk);star(c,-44,sin(a)*34,12,C.pink);T(c,'OBJECTION',0,34,24,C.tom,'center',{rot:sin(a)*.12,out:6,oc:C.white});c.restore()}
/* machines: 230 x 320, origin middle */
function coin(c,x,y){R(c,C.steel,x-15,y-18,30,36,3,3);R(c,C.ink,x-2,y-11,4,15,0,0);T(c,'50p',x,y+15,10)}
function btns(c,x,y,ks,g=20){ks.forEach((k,i)=>{E(c,C.ink,x+i*g,y+3,8,5,0);E(c,k,x+i*g,y,7.5,5.5,2.5)})}
function crack(c,x,y){for(let i=0;i<7;i++){const a=i*TAU/7+.3;L(c,[[x+cos(a)*8,y+sin(a)*8],[x+cos(a+.2)*28,y+sin(a+.2)*28],[x+cos(a)*(44+J(i,x,10)),y+sin(a)*44]],3)}}
function hole(c,x,y,rx,ry){S(c,C.ink,c=>{const n=18;for(let i=0;i<n;i++){const a=i*TAU/n,q=i%2?.74:1.08+J(i,x,.1);c[i?'lineTo':'moveTo'](x+cos(a)*rx*q,y+sin(a)*ry*q)}c.closePath()},4,0);for(let i=0;i<3;i++){const sx=x-rx*.4+i*rx*.4;const p=[];for(let k=0;k<9;k++)p.push([sx+(k%2?8:-8),y+ry*.5-k*8*(i==1?1.3:1)]);L(c,p,3.5,C.steel)}}
const MACH=[
 {id:'geese',name:'Tunnel of Geese',draw(c,b){
   for(const x of[-84,84])R(c,C.steel,x-6,-122,12,60,0,4);
   S(c,C.pis,c=>{c.moveTo(-114,160);c.lineTo(-114,20);c.bezierCurveTo(-112,-100,112,-100,114,20);c.lineTo(114,160);c.closePath()},5);
   for(const[x,y]of[[-88,10],[-70,-28],[76,-20],[92,24],[-98,60],[96,70],[60,-46],[-46,-50]]){L(c,[[x-6,y],[x-3,y-8],[x,y],[x+4,y-8],[x+6,y]],2.5,C.pisD)}
   S(c,C.tom,c=>{c.arc(0,42,72,PI,0);c.lineTo(72,112);c.lineTo(-72,112);c.closePath()},4);
   for(let i=0;i<9;i++){const a=PI+i*PI/8;L(c,[[cos(a)*54,42+sin(a)*54],[cos(a)*72,42+sin(a)*72]],3)}
   S(c,C.cobD,c=>{c.arc(0,46,54,PI,0);c.lineTo(54,112);c.lineTo(-54,112);c.closePath()},4);
   if(b)hole(c,0,54,66,60);else{for(const[x,y]of[[-34,50],[2,36],[34,56],[-16,78],[20,86]]){E(c,C.white,x-5,y,5,6,0);E(c,C.white,x+6,y,5,6,0);E(c,C.ink,x-4,y+1,2,2,0);E(c,C.ink,x+7,y+1,2,2,0)}c.save();c.translate(-12,96);c.scale(.62,.62);c.beginPath();c.rect(-60,-90,140,116);c.clip();goose(c,{tie:1});c.restore()}
   R(c,C.yolk,-114,112,228,48,0,5);T(c,'NO BREAD PAST THIS POINT',-12,146,15,C.ink);btns(c,-92,125,[C.tom,C.cob,C.pink],22);coin(c,94,137);
   R(c,C.cob,-112,-158,224,58,8,5);T(c,'TUNNEL OF GEESE',0,-117,36,C.white,'center',{max:204});
 }},
 {id:'moth',name:'Moth Derby',draw(c,b){
   R(c,C.steel,-7,-140,14,60,0,4);
   S(c,C.yolk,c=>{c.moveTo(-60,-104);c.quadraticCurveTo(-46,-158,0,-158);c.quadraticCurveTo(46,-158,60,-104);c.closePath()},5);T(c,'LAMP',0,-122,26,C.ink);E(c,C.white,0,-100,18,12);
   for(const s of[-1,0,1])L(c,[[s*30,-88],[s*44,-74]],4,C.yolkD);
   R(c,C.cob,-112,-72,224,74,8,5);T(c,'MOTH DERBY',0,-28,46,C.yolk,'center',{max:200});T(c,'FOUR PLAYERS',0,-8,18,C.white,'center',{ls:2});
   R(c,C.pisL,-104,2,208,86,0,5);
   if(b)hole(c,0,44,86,40);else for(let i=0;i<4;i++){const y=14+i*21;L(c,[[-102,y+10],[102,y+10]],2,C.pisD);c.save();c.translate(-70+[30,96,10,64][i],y);c.scale(.2,.2);LW=9;moth(c,{k:[C.pink,C.tom,C.cobL,C.yolk][i]});LW=4;c.restore()}
   if(!b)for(let i=0;i<8;i++)R(c,i%2?C.ink:C.white,88+(i%2?0:0),4+i*10.4,12,10.4,0,0);
   G(c,C.tom,[[-112,88],[112,88],[104,124],[-104,124]],5);for(let i=0;i<4;i++){const x=-78+i*52;E(c,C.ink,x,108,17,10,0);E(c,[C.pink,C.white,C.cobL,C.yolk][i],x,103,15,9,3)}
   R(c,C.cobD,-92,124,184,36,0,5);for(let i=0;i<4;i++)E(c,C.pinkL,-66+i*36,142,10,6,3);coin(c,74,143);
 }},
 {id:'lobster',name:'Lobster Mayor',draw(c,b){
   R(c,C.tom,-20,-158,132,170,8,5);R(c,C.cobL,-8,-104,108,100,4,4);
   if(b)hole(c,46,-54,50,46);else{c.save();c.translate(46,-42);c.scale(.8,.8);lobster(c,{hat:1});c.restore()}
   T(c,'LOBSTER',46,-128,34,C.yolk,'center',{max:112});T(c,'MAYOR',46,-110,20,C.white,'center',{ls:3});
   G(c,C.yolk,[[-114,52],[112,2],[112,58],[-114,96]],5);G(c,C.pis,[[-106,56],[104,10],[104,24],[-106,66]],3);
   for(const[x,y,k]of[[-40,36,C.pink],[0,27,C.tom],[40,18,C.cob]]){E(c,k,x,y,12,9);R(c,C.white,x-4,y-14,8,12,2,2.5)}E(c,C.steel,-76,49,7,7,3);
   T(c,'PINBALL',-28,76,27,C.ink,'center',{rot:-.17});R(c,C.steel,-128,66,16,10,3,3);
   for(const x of[-100,-84,80,96]){L(c,[[x,x<0?92:58],[x,154]],11);L(c,[[x,x<0?92:58],[x,154]],5,C.pink);E(c,C.ink,x,156,8,4,0)}
   coin(c,-62,106);R(c,C.white,-30,100,100,42,0,3);T(c,'VOTE',20,119,20,C.tom);T(c,'or be pinched',20,134,14,C.ink);
 }},
 {id:'bus',name:'Night Bus',draw(c,b){
   R(c,C.pink,-104,-158,208,306,20,5);R(c,C.ink,-88,-146,176,44,6,3);T(c,'NIGHT BUS',0,-111,38,C.yolk,'center',{max:160});
   R(c,C.yolkL,-88,-92,176,66,8,5);for(const[x,k]of[[-56,C.pisL],[0,C.cobL],[54,C.white]]){c.save();c.beginPath();c.rect(-86,-90,172,62);c.clip();E(c,k,x,-32,20,26);L(c,[[x-9,-36],[x-5,-33],[x-1,-36]],2.5);L(c,[[x+3,-36],[x+7,-33],[x+11,-36]],2.5);T(c,'z',x+16,-62,20);T(c,'z',x+25,-75,14);c.restore()}
   R(c,C.white,-104,-18,208,22,0,4);T(c,'STOPS WHEN IT FEELS LIKE IT',0,-1,17,C.ink,'center',{max:194});
   R(c,C.cobL,-88,14,176,70,8,5);if(b)hole(c,0,44,84,48);else{E(c,SK[0],-34,56,21,22);L(c,[[-46,52],[-40,55],[-35,52]],3);L(c,[[-32,52],[-26,55],[-21,52]],3);R(c,C.cob,-56,30,44,12,4,3);E(c,null,-34,84,24,9,5);L(c,[[40,20],[70,80]],3);T(c,'DRIVER',44,42,13);T(c,'RESTING',46,56,13)}
   for(const x of[-78,78]){E(c,C.yolk,x,108,15,15);E(c,C.white,x,108,6,6,0)}R(c,C.white,-40,96,80,26,3,4);T(c,'N40',0,117,24);
   R(c,C.steel,-114,128,228,22,8,5);for(const x of[-76,76])R(c,C.ink,x-18,146,36,14,3,0);coin(c,36,139);btns(c,-36,140,[C.tom,C.yolk],22);
 }},
 {id:'judge',name:'Judge and Fury',draw(c,b){
   G(c,C.yolk,[[-114,-92],[0,-160],[114,-92]],5);E(c,C.white,0,-114,16,15);T(c,'!',0,-104,28,C.tom);
   R(c,C.cob,-110,-92,220,50,0,5);T(c,'JUDGE AND FURY',0,-57,36,C.white,'center',{max:204});
   R(c,C.white,-100,-42,200,150,0,5);R(c,C.pinkL,-68,-34,136,106,4,5);
   if(b)hole(c,0,20,70,58);else{for(const s of[-1,1]){c.save();c.translate(s*31,32);c.scale(.5*-s,.5);c.rotate(-.12);robe(c,s<0?C.tom:C.cobD);E(c,SK[s<0?5:1],0,-46,24,25);L(c,[[2,-56],[18,-50]],5);E(c,C.ink,11,-46,3.5,3.5,0);E(c,C.tomD,10,-32,8,6);c.translate(0,-46);HATS.wig(c);c.restore();limb(c,[[s*22,26],[s*6,8+s*8]],7,s<0?C.tom:C.cobD);E(c,C.yolk,s*4,8+s*8,9,9)}star(c,0,-12,15,C.yolk);R(c,C.tom,-62,-28,48,8,0,2.5);R(c,C.pis,14,-28,30,8,0,2.5)}
   for(const x of[-86,86]){R(c,C.cream,x-13,-42,26,150,0,4);for(const q of[-5,5])L(c,[[x+q,-34],[x+q,100]],2,C.yolkD);R(c,C.yolk,x-17,-42,34,12,0,3)}
   G(c,C.tom,[[-114,78],[114,78],[108,116],[-108,116]],5);R(c,C.yolkD,-66,64,8,32,2,3);R(c,C.yolk,-78,54,32,17,3,4);btns(c,-18,97,[C.white,C.pis,C.cobL],24);R(c,C.yolkD,62,64,8,32,2,3);R(c,C.yolk,50,54,32,17,3,4);
   R(c,C.cobD,-102,116,204,44,0,5);T(c,'ALL VERDICTS FINAL',-18,145,18,C.white,'center',{max:140});coin(c,78,138);
 }},
 {id:'dentist',name:'Dentist!',draw(c,b){
   L(c,[[84,-20],[104,-100],[60,-138]],14);L(c,[[84,-20],[104,-100],[60,-138]],7,C.steel);
   R(c,C.white,-112,-156,150,58,28,5);T(c,'DENTIST!',-37,-115,42,C.tom,'center',{max:130});
   G(c,C.yolk,[[40,-150],[72,-132],[52,-104],[24,-124]],4);
   S(c,C.tom,c=>{c.moveTo(-112,0);c.bezierCurveTo(-104,-94,-34,-92,0,-70);c.bezierCurveTo(34,-92,104,-94,112,0);c.bezierCurveTo(108,104,-108,104,-112,0)},5);
   S(c,C.ink,c=>{c.moveTo(-86,-4);c.bezierCurveTo(-70,-62,70,-62,86,-4);c.bezierCurveTo(74,66,-74,66,-86,-4)},4,0);
   if(b)hole(c,0,6,74,48);else{S(c,C.pink,c=>{c.moveTo(-50,40);c.quadraticCurveTo(-30,8,0,18);c.quadraticCurveTo(30,8,50,40);c.quadraticCurveTo(0,58,-50,40)},3);for(let i=0;i<7;i++){const x=-66+i*19,q=abs(i-3)*4;R(c,i==4?C.yolk:C.white,x,-42+q,18,26-q,4,3);if(i!=2)R(c,C.white,x,24-q+2,18,16,4,3)}T(c,'ow',0,40,18,C.white)}
   R(c,C.cobL,-92,84,184,76,6,5);G(c,C.white,[[-100,74],[100,74],[92,104],[-92,104]],5);btns(c,-66,89,[C.tom,C.pis,C.pink,C.cob],23);T(c,'OPEN WIDE',-22,134,26,C.ink);T(c,'(the machine will)',-22,151,14,C.ink);coin(c,66,132);R(c,C.pink,32,82,46,11,5,3);
 }}
];
function letter(c,k,col){const f=(p,o)=>G(c,p,o,5,0);const w=54,h=84;
 const P={F:[[-w,-h],[w,-h],[w-4,-h+42],[-6,-h+42],[-6,-18],[36,-18],[34,20],[-6,20],[-4,h],[-w,h]],L:[[-w,-h],[-4,-h],[-6,38],[w,36],[w,h],[-w,h]],T:[[-w-4,-h],[w+4,-h],[w+2,-h+46],[26,-h+44],[28,h],[-26,h],[-24,-h+44],[-w-2,-h+46]],I:[[-28,-h],[28,-h],[26,h],[-28,h]]};
 const D=[13,9];
 if(k=='U'){const u=(c)=>{c.moveTo(-w,-h);c.lineTo(-8,-h);c.lineTo(-8,22);c.quadraticCurveTo(-6,42,2,42);c.quadraticCurveTo(10,42,10,22);c.lineTo(10,-h);c.lineTo(w,-h);c.lineTo(w,30);c.quadraticCurveTo(w-2,h+2,0,h+2);c.quadraticCurveTo(-w+2,h+2,-w,30);c.closePath()};for(let i=6;i>=0;i--){c.save();c.translate(D[0]*i/6,D[1]*i/6);S(c,i?C.ink:col,u,i==6?5:i?0:5,0);c.restore()}}
 else{const p=P[k];for(let i=6;i>=0;i--){c.save();c.translate(D[0]*i/6,D[1]*i/6);G(c,i?C.ink:col,p,i&&i<6?0:5,0);c.restore()}}
 c.save();c.globalAlpha=.9;L(c,k=='T'?[[-w+8,-h+12],[-w+34,-h+11]]:k=='I'?[[-16,-h+14],[-17,-h+46]]:[[-w+12,-h+14],[-w+11,-h+52]],7,C.white);c.restore();
 for(const[x,y]of k=='I'?[[0,-60],[0,62]]:k=='T'?[[36,-60],[0,62]]:k=='U'?[[30,-60],[-32,-60+80]]:[[-30,64],[-30,0]])E(c,C.ink,x,y,4.5,4.5,0)
}
/* props, each with origin middle */
const PROPS={
 stool:{w:58,h:84,d(c){for(const s of[-1,1])L(c,[[s*14,-28],[s*24,40]],9),L(c,[[s*14,-28],[s*24,40]],4,C.steel);L(c,[[-20,14],[20,14]],8);L(c,[[-20,14],[20,14]],3.5,C.steel);R(c,C.tom,-29,-42,58,17,8,4);L(c,[[-18,-37],[4,-37]],3,C.pinkL)}},
 pint:{w:30,h:46,d(c){c.translate(0,3);pint(c,1)}},
 swan:{w:46,h:72,d(c){L(c,[[0,4],[0,32]],6);S(c,'#fff9e8',c=>{c.moveTo(-22,-34);c.lineTo(22,-34);c.quadraticCurveTo(14,4,0,6);c.quadraticCurveTo(-14,4,-22,-34)});G(c,C.pisL,[[-18,-22],[18,-22],[6,2],[-6,2]],0);E(c,C.white,0,34,16,4,3);S(c,C.white,c=>{c.moveTo(-14,-34);c.quadraticCurveTo(-4,-22,12,-34);c.bezierCurveTo(20,-50,6,-60,10,-50);c.quadraticCurveTo(8,-38,-14,-34)},3);G(c,C.yolkD,[[14,-54],[24,-50],[14,-48]],2)}},
 sticky:{w:44,h:60,d(c){G(c,'#ffe9d9',[[-20,-28],[20,-28],[17,30],[-17,30]]);G(c,C.tomD,[[-18,-10],[18,-10],[16,27],[-16,27]],0);R(c,C.white,-12,-20,20,18,2,3);E(c,C.tom,8,-32,9,8,3);L(c,[[9,-40],[18,-52]],3);E(c,C.ink,0,14,8,8,0);E(c,C.pink,0,12,7,6,2)}},
 life:{w:44,h:76,d(c){S(c,'#fff4d0',c=>{c.moveTo(-18,-34);c.lineTo(18,-34);c.quadraticCurveTo(20,-4,10,14);c.lineTo(14,36);c.lineTo(-14,36);c.lineTo(-10,14);c.quadraticCurveTo(-20,-4,-18,-34)});G(c,C.yolkD,[[-15,-22],[15,-22],[9,12],[-9,12]],0);S(c,C.pink,c=>{c.moveTo(0,-2);c.bezierCurveTo(-18,-16,-6,-26,0,-16);c.bezierCurveTo(6,-26,18,-16,0,-2)},2.5);L(c,[[6,-26],[18,-58]],5);L(c,[[6,-26],[18,-58]],2.5,C.tom);E(c,C.pis,-16,-34,9,9,3)}},
 sober:{w:44,h:66,d(c){R(c,'#eaf6ff',-18,-32,36,64,4);R(c,C.cobL,-15,-16,30,45,2,0);E(c,C.white,-5,2,5,5,0);E(c,C.white,6,14,4,4,0);c.save();c.translate(3,-36);c.scale(.34,.34);LW=8;moth(c,{k:C.pink});LW=4;c.restore()}},
 cake:{w:150,h:150,d(c){R(c,C.white,-72,24,144,50,10,5);R(c,C.pink,-54,-22,108,48,10,5);R(c,C.yolkL,-34,-58,68,38,8,5);for(let i=0;i<6;i++)E(c,C.tom,-60+i*24,26,8,8,3);for(let i=0;i<4;i++)E(c,C.cob,-40+i*26,-20,7,7,3);R(c,C.ink,-14,44,30,20,3,0);E(c,C.white,-5,53,5,6,0);E(c,C.white,8,53,5,6,0);E(c,C.ink,-4,54,2,2,0);E(c,C.ink,9,54,2,2,0);for(const x of[-22,0,22]){R(c,C.cobL,x-3,-74,6,18,0,2.5);E(c,C.yolk,x,-78,4,6,2)}}},
 jelly:{w:80,h:60,d(c){E(c,C.steel,0,26,40,6);S(c,'rgba(243,66,43,.9)',c=>{c.moveTo(-32,24);c.quadraticCurveTo(-30,-26,-12,-26);c.quadraticCurveTo(0,-18,12,-26);c.quadraticCurveTo(30,-26,32,24);c.closePath()});fishy(c,2,4);L(c,[[-22,6],[-17,-12]],4,C.pinkL)}},
 present:{w:62,h:56,d(c){R(c,C.cob,-30,-22,60,50,3);R(c,C.yolk,-6,-22,12,50,0,3);R(c,C.cob,-33,-26,66,13,2);S(c,C.yolk,c=>{c.moveTo(0,-26);c.bezierCurveTo(-26,-48,-26,-20,0,-26);c.bezierCurveTo(26,-48,26,-20,0,-26)},3)}},
 presentB:{w:46,h:72,d(c){R(c,C.pis,-22,-30,44,64,3);R(c,C.tom,-22,-4,44,10,0,3);T(c,'TICKING',0,24,12);S(c,C.tom,c=>{c.moveTo(0,-32);c.bezierCurveTo(-20,-50,-20,-26,0,-32);c.bezierCurveTo(20,-50,20,-26,0,-32)},3)}},
 balloon:{w:60,h:74,d(c){},r:30},
 chair:{w:62,h:98,d(c){R(c,C.cob,-28,-48,14,96,3);R(c,C.cob,16,4,12,44,3);R(c,C.yolk,-30,-2,60,14,4);R(c,C.cobL,-26,-42,10,30,2,0)}},
 plant:{w:58,h:120,d(c){for(const[a,b]of[[-26,-50],[-10,-60],[14,-58],[28,-44]]){S(c,C.pisD,c=>{c.moveTo(0,16);c.quadraticCurveTo(a-14,b+30,a,b);c.quadraticCurveTo(a+12,b+34,0,16)},3)}G(c,C.tom,[[-24,14],[24,14],[17,58],[-17,58]]);R(c,C.white,-16,28,32,16,0,2);T(c,'OUT OF ORDER',0,40,8,C.ink,'center',{max:28})}},
 dog:{w:120,h:52,d(c){S(c,C.yolkD,c=>{c.moveTo(-56,24);c.bezierCurveTo(-60,-22,-10,-26,14,-14);c.bezierCurveTo(26,-32,58,-24,58,4);c.quadraticCurveTo(60,24,40,24);c.closePath()});S(c,C.tomD,c=>{c.moveTo(22,-18);c.quadraticCurveTo(8,4,20,16);c.quadraticCurveTo(34,8,32,-16)},3);L(c,[[38,-4],[43,-1],[48,-4]],3);E(c,C.ink,57,4,5,4,0);L(c,[[-54,16],[-70,4]],7);R(c,C.pink,14,16,16,6,2,2)}},
 suitcase:{w:80,h:60,d(c){R(c,C.pink,-38,-20,76,48,6);L(c,[[-12,-20],[-12,-30],[12,-30],[12,-20]],5);R(c,C.yolk,-38,-6,76,8,0,3);T(c,'GRAVITY',0,20,16,C.white)}},
 brolly:{w:46,h:100,d(c){R(c,C.steel,-20,-4,40,52,3);for(const[x,k]of[[-10,C.tom],[2,C.cob],[12,C.pink]]){L(c,[[x,-4],[x*1.4,-44]],10);L(c,[[x,-4],[x*1.4,-44]],5,k)}}},
 bin:{w:56,h:74,d(c){G(c,C.pisD,[[-24,-26],[24,-26],[19,36],[-19,36]]);R(c,C.pis,-28,-34,56,12,4);T(c,'IDEAS',0,10,17,C.white)}},
 tokens:{w:84,h:168,d(c){R(c,C.pink,-42,-84,84,168,8,5);R(c,C.white,-34,-76,68,56,4,4);T(c,'TOKENS',0,-54,19,C.ink,'center',{max:58});T(c,'50p',0,-29,27,C.tom,'center',{w:700,f:BODYF});R(c,C.ink,-22,-10,44,30,4,0);limb(c,[[-6,4],[10,12],[30,8]],9,SK[0]);E(c,SK[0],32,8,8,8,3);E(c,C.yolk,42,2,7,7,2.5);T(c,'staff only',0,40,14,C.white,'center',{w:400});R(c,C.steel,-30,48,60,24,3,3.5);for(const q of[-16,0,16])E(c,C.yolk,q,62,7,6,2.5)}},
 bowl:{w:72,h:62,live:1,d(c,e){c.save();c.beginPath();c.arc(0,-2,32,0,TAU);c.clip();c.fillStyle='#eef8ff';c.fillRect(-40,-40,80,80);c.rotate(-e.r-ang);c.fillStyle=C.cobL;c.fillRect(-50,-8+sin(T0*5)*abs(ang)*14,100,80);c.scale(sin(T0*.7)<0?-1:1,1);S(c,C.yolkD,c=>{c.moveTo(-15,8);c.quadraticCurveTo(0,-5,14,8);c.quadraticCurveTo(0,19,-15,8);c.lineTo(-25,1);c.lineTo(-25,16);c.closePath()},3);E(c,C.white,7,6,3.5,3.5,2);c.restore();E(c,null,0,-2,33,32,4.5);R(c,C.white,-22,-37,44,9,4,3.5);L(c,[[-20,-12],[-15,-21]],4,C.white)}},
 table:{w:0,h:0,d(){}},
 cradle:{w:90,h:50,d(c){S(c,C.tom,c=>{c.moveTo(-42,22);c.lineTo(-34,-14);c.quadraticCurveTo(0,30,34,-14);c.lineTo(42,22);c.closePath()});T(c,'STAY',0,20,17,C.white)}},
 horseA:{w:120,h:130,d(c){for(const x of[-14,14]){limb(c,[[x,20],[x,56]],15,C.yolkD);E(c,C.ink,x+4,60,13,6)}S(c,C.yolkD,c=>{c.moveTo(-58,-14);c.quadraticCurveTo(-20,-24,8,-20);c.lineTo(20,-62);c.quadraticCurveTo(34,-70,42,-58);c.lineTo(66,-36);c.quadraticCurveTo(66,-22,52,-24);c.lineTo(38,-28);c.quadraticCurveTo(40,20,24,28);c.lineTo(-58,28);c.closePath()});E(c,C.white,36,-50,7,7,3);E(c,C.ink,38,-50,2.5,2.5,0);L(c,[[52,-30],[62,-31]],3);L(c,[[12,-60],[4,-44],[4,-28]],9,C.tom);for(const y of[-6,10,24])L(c,[[-56,y],[-50,y+4]],3,C.white)}},
 horseB:{w:110,h:110,d(c){for(const x of[-22,10]){limb(c,[[x,10],[x,46]],15,C.yolkD);E(c,C.ink,x+4,50,13,6)}S(c,C.yolkD,c=>{c.moveTo(52,-24);c.quadraticCurveTo(-8,-36,-38,-18);c.quadraticCurveTo(-52,8,-36,20);c.lineTo(52,18);c.closePath()});L(c,[[-40,-14],[-56,0],[-52,24]],9,C.tom);for(const y of[-16,0,14])L(c,[[46,y],[52,y+4]],3,C.white)}},
 pinata:{w:90,h:96,d(c){goose(c,{});for(let i=0;i<5;i++)L(c,[[-36+i*13,2],[-30+i*13,14]],5,[C.pink,C.tom,C.cob,C.yolk,C.pis][i])}}
};
function fishy(c,x,y){c.save();c.translate(x,y);c.scale(.4,.4);LW=7;fish(c,0,0,1);LW=4;c.restore()}
function bottle(c,i){const k=[C.pisD,C.cob,C.tom,C.yolkD,C.pink,C.cobL,C.white][i%7],h=54+(i*7%3)*8,w=20+(i*5%3)*5,n=['GIN','MORE GIN','SOUP','NOT GIN','MONDAY','GLUE?','RUM','UNCLE','1987','SHH','WET','BOURBON','GINGER','EELS'][i%14];
  S(c,k,c=>{c.moveTo(-w/2,h/2);c.lineTo(-w/2,-h/2+22);c.quadraticCurveTo(-w/2,-h/2+14,-4,-h/2+10);c.lineTo(-4,-h/2-4);c.lineTo(4,-h/2-4);c.lineTo(4,-h/2+10);c.quadraticCurveTo(w/2,-h/2+14,w/2,-h/2+22);c.lineTo(w/2,h/2);c.closePath()},3.5);R(c,C.cream,-w/2+1,0,w-2,15,0,2);T(c,n,0,11,10,C.ink,'center',{max:w-5});R(c,C.ink,-5,-h/2-8,10,7,2,0)}
/* hanging signs: origin at the nail, hangs down */
const SIGNS={
 dont:[250,150,c=>{str(c,-70,70,34);R(c,C.white,-118,34,236,104,4,5);const N=[['PLEASE DO NOT','TIP THE BUILDING','(it only encourages it)'],['WE DID SAY','NOT TO TIP IT','(see above)'],['PLEASE TIP','THE BAR STAFF','(not the bar)'],['FINE.','TIP AWAY','(mind the goose)']][min(3,tips)];T(c,N[0],0,68,31,C.tom);T(c,N[1],0,100,33,C.ink,'center',{max:216});T(c,N[2],0,125,18,C.ink,'center',{w:400})}],
 since:[180,140,c=>{str(c,-50,50,30);R(c,C.yolkL,-82,30,164,100,4,5);T(c,'DAYS SINCE',0,54,21);T(c,'LAST GOOSE',0,74,21);R(c,C.white,-24,81,48,42,3,4);T(c,'0',0,116,38,C.tom)}],
 founder:[130,170,c=>{str(c,-26,26,26);R(c,C.yolkD,-58,26,116,136,3,5);R(c,C.cobL,-46,38,92,96,0,4);c.save();c.beginPath();c.rect(-45,39,90,94);c.clip();c.translate(-14,122);c.scale(.95,.95);goose(c,{tie:1});c.restore();R(c,C.cream,-42,139,84,16,0,2.5);T(c,'OUR FOUNDER',0,152,13)}],
 scores:[190,176,c=>{str(c,-50,50,24);R(c,C.cob,-88,24,176,146,4,5);T(c,'HIGH SCORES',0,50,24,C.yolk);['1  A GOOSE','2  A GOOSE','3  DAVE','4  A GOOSE','5  ALSO DAVE'].forEach((s,i)=>T(c,s,-70,73+i*21,18,C.white,'left',{w:400}))}],
 tokens:[150,120,c=>{str(c,-40,40,24);R(c,C.pink,-68,24,136,86,4,5);T(c,'TOKENS',0,56,32,C.white);T(c,'50p',0,96,38,C.ink,'center',{w:700,f:BODYF})}],
 month:[150,176,c=>{str(c,-30,30,24);R(c,C.pink,-68,24,136,146,3,5);R(c,C.white,-42,54,84,86,0,4);c.save();c.translate(0,98);c.scale(.72,.72);PROPS.stool.d(c);c.restore();T(c,'EMPLOYEE OF THE MONTH',0,45,17,C.white,'center',{max:120});T(c,'fourth stool along',0,159,16,C.white,'center',{w:400,max:120})}],
 lost:[176,150,c=>{str(c,-46,46,26);R(c,C.cream,-80,26,160,116,3,5);T(c,'LOST PROPERTY',0,52,23,C.tom);['1 eyebrow','half a canoe','the will to leave'].forEach((s,i)=>T(c,s,0,76+i*21,18,C.ink,'center',{w:400}))}],
 fire:[130,120,c=>{str(c,-34,34,24);R(c,C.tom,-58,24,116,88,3,5);T(c,'IN CASE OF',0,50,20,C.white);T(c,'GEESE',0,82,34,C.yolk);T(c,'apologise',0,101,17,C.white,'center',{w:400})}],
 canvas:[190,150,c=>{str(c,-50,50,22);R(c,C.yolkD,-88,22,176,120,2,5);R(c,C.sky,-74,36,148,92,0,4);G(c,C.pis,[[-74,96],[0,84],[74,98],[74,128],[-74,128]],2);c.save();c.translate(0,92);c.scale(.36,.36);LW=7;R(c,C.tom,-64,-60,128,96);R(c,C.white,-44,-40,36,36);R(c,C.white,10,-40,36,36);LW=4;c.restore();T(c,'(level)',44,122,15,C.ink,'center',{w:400})}],
 hours:[500,264,c=>{str(c,-140,140,30);R(c,C.white,-240,30,480,226,6,6);R(c,C.tom,-240,30,480,54,6,5);T(c,'OPEN',-220,73,44,C.white,'left');T(c,'(vertical, mostly)',220,68,24,C.white,'right',{w:400});
   [['Tuesday to Thursday','5 to midnight'],['Friday and Saturday','3 to 2am'],['Sunday','2 to 10'],['Monday','closed']].forEach(([a,b],i)=>{const y=118+i*41;T(c,a,-220,y,32,C.ink,'left',{w:400});T(c,b,220,y,34,i==3?C.tom:C.cob,'right');if(i<3)L(c,[[-220,y+11],[0,y+13],[220,y+11]],2.5,C.pinkL)})}],
 lamp:[110,150,c=>{L(c,[[0,0],[0,74]],5);S(c,C.tom,c=>{c.moveTo(-12,70);c.lineTo(12,70);c.quadraticCurveTo(44,92,48,122);c.lineTo(-48,122);c.quadraticCurveTo(-44,92,-12,70)},5);E(c,C.yolkL,0,124,18,12,4);L(c,[[-28,106],[-18,88]],4,C.pinkL)}]
};
function str(c,a,b,y){L(c,[[a,y+4],[0,0]],3.5);L(c,[[b,y+4],[0,0]],3.5);E(c,C.steel,0,0,5,5,2.5)}
function flag(c,d,z=0){ // origin at top of glass; stick goes up by d.up
  const W=d.fw,H=74,y=-d.up-H;L(c,[[0,2],[0,y-4]],7);L(c,[[0,2],[0,y-4]],3,C.cream);E(c,d.col2,0,y-7,6,6,3);
  const s=d.dir||1;G(c,C.white,[[0,y],[s*W,y+3],[s*(W-13),y+H/2],[s*W,y+H],[0,y+H]],4.5);
  G(c,d.col,[[s*(W-94),y+2],[s*W,y+3],[s*(W-13),y+H/2],[s*W,y+H],[s*(W-94),y+H]],4);
  const x0=s>0?12:-W+104;T(c,d.name,x0,y+36,33,C.ink,'left',{max:W-114});T(c,d.what,x0,y+59,19.5,C.ink,'left',{w:400,max:W-114});
  T(c,d.price,s*(W-50),y+47,30,d.pc||C.white,'center',{max:74,w:700,f:BODYF});
}
