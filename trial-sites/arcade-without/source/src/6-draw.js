const cv=document.getElementById('c'),X=cv.getContext('2d');let VW=0,VH=0,DPR=1,view='all',back2=null;const cam={x:0,y:0,s:.4,init:0};const ptr={x:0,y:0,on:0,wx:0,wy:0};
let topH=60,deckH=110;
function b2w(x,y){const W=LAY.W,H=LAY.H,px=ang>0?W:0,c=cos(ang),s=sin(ang),dx=x-px,dy=y-H;return[px+dx*c-dy*s,H+dx*s+dy*c]}
function w2b(x,y){const W=LAY.W,H=LAY.H,px=ang>0?W:0,c=cos(-ang),s=sin(-ang),dx=x-px,dy=y-H;return[px+dx*c-dy*s,H+dx*s+dy*c]}
const s2w=(x,y)=>[(x-VW/2)/cam.s+cam.x,(y-VH/2)/cam.s+cam.y],w2s=(x,y)=>[(x-cam.x)*cam.s+VW/2,(y-cam.y)*cam.s+VH/2];
function rectOf(v){const o=LAY,W=o.W,H=o.H,B=o.lv[o.barL],P=o.lv[o.partyL],t=o.tall;
  if(v=='games')return t?[-10,-10,W+10,o.lv[1].fy+20]:[60,-6,W-300,450];
  if(v=='drinks'||v=='derby')return v=='derby'?[0,B.y-20,W,B.fy+30]:t?[50,B.y-10,W-10,B.fy+20]:[486,B.y+6,1926,B.fy+18];
  if(v=='hours')return t?[60,P.y-10,690,P.fy+30]:[1500,P.y-16,W+20,P.fy+40];
  if(v=='find')return t?[W-330,H-520,W+310,H+40]:[W-260,H-480,W+520,H+40];
  return t?[-36,-225,W+36,H+34]:[-120,-232,W+120,H+34]}
function camera(dt){const r=rectOf(view),aw=VW,ah=VH-topH-deckH+(view=='all'?10:0),ta=abs(ang)/.3;let s=min(aw/(r[2]-r[0]),ah/(r[3]-r[1]));const mx=(r[0]+r[2])/2,my=(r[1]+r[3])/2;
  const all=view=='all'||view=='find';let[cx,cy]=all?[mx,my]:b2w(mx,my);if(view=='all'){s*=1-.17*ta;const[a,b]=b2w(mx,my);cx=lerp(mx,a,.8);cy=lerp(my,b,.86);
    const g=(LAY.H-cy)*s;cy=min(cy,LAY.H+30-(ah*.5)/s+ (LAY.tall?0:0));}
  cy+=((deckH-topH)/2)/s;if(view!='all')cy=min(cy,LAY.H+34-(VH/2-deckH)/s);const k=cam.init?1-Math.exp(-dt*(view=='all'?5:4.2)):1;cam.x=lerp(cam.x,cx,k);cam.y=lerp(cam.y,cy,k);cam.s=lerp(cam.s,s,k);cam.init=1}
const CLOUDS=[[-900,60,1.2],[-300,-180,.8],[500,-420,1.1],[1300,-300,.9],[2300,-120,1.3],[3000,140,1],[1700,-760,1],[200,-900,1.2]];
function cloud(c){S(c,C.white,c=>{c.moveTo(-90,24);c.bezierCurveTo(-130,14,-110,-26,-72,-20);c.bezierCurveTo(-64,-66,0,-66,10,-34);c.bezierCurveTo(40,-60,86,-40,76,-8);c.bezierCurveTo(118,-6,112,26,84,26);c.closePath()},4)}
function sun(c,wake){for(let i=0;i<14;i++){const a=i*TAU/14+T0*.05;G(c,i%2?C.yolk:C.tom,[[cos(a-.13)*88,sin(a-.13)*88],[cos(a)*128,sin(a)*128],[cos(a+.13)*88,sin(a+.13)*88]],4)}E(c,C.yolk,0,0,78,78,5);if(wake){for(const s of[-1,1]){E(c,C.white,s*24,-10,17,20,4);E(c,C.ink,s*24+clamp(ang*30,-7,7),-6,6,6,0)}E(c,C.tomD,0,34,12,15,4)}else{for(const s of[-1,1])L(c,[[s*24-13,-8],[s*24,0],[s*24+13,-8]],5);L(c,[[-16,24],[0,33],[16,24]],5)}E(c,C.pink,-46,16,9,6,0);E(c,C.pink,46,16,9,6,0)}
function draw(){
  const c=X,o=LAY,W=o.W,H=o.H;c.setTransform(DPR,0,0,DPR,0,0);c.fillStyle=C.sky;c.fillRect(0,0,VW,VH);
  const sx=shake*sin(T0*61)*.5,sy=shake*sin(T0*73+1)*.5;c.translate(VW/2+sx,VH/2+sy);c.scale(cam.s,cam.s);c.translate(-cam.x,-cam.y);LW=4;
  c.save();c.translate(o.tall?70:-318,o.tall?-212:-86);const sunS=o.tall?.5:1;c.scale(sunS,sunS);sun(c,abs(ang)>.03||FLOODS.length>0);c.restore();
  const cl=spr('cloud',270,130,cloud,1);CLOUDS.forEach(([x,y,s],i)=>{c.save();const q=((x+T0*9*s+1400)%5200)-1400;c.translate(q,y);c.scale(s,s);put(c,cl);c.restore()});
  put(c,STREET.far,STREET.x,STREET.y);put(c,STREET.near,STREET.x,STREET.y);signpost(c);
  c.fillStyle=C.cobD;c.fillRect(cam.x-9000,H+30,18000,9000);
  // underneath
  if(abs(ang)>.004){
    UNDER.forEach((u,i)=>{const x=u.u*W,gap=(ang>0?W-x:x)*Math.tan(abs(ang))-6,k=clamp(gap/u.h,0,1);if(k<.03)return;c.save();c.translate(x,H);c.scale(1+(1-k)*.5,k);u.d(c);c.restore()})}
  train(c,0);
  c.save();if(ang){const px=ang>0?W:0;c.translate(px,H);c.rotate(ang);c.translate(-px,-H)}building(c);c.restore();
  for(const f of FX)if(f.w)fx(c,f);
  c.fillStyle=C.cream;L(c,[[-4000,H],[W+4000,H]],6);
}
function fx(c,f){const u=f.t/f.l;c.save();c.translate(f.x,f.y);c.rotate(f.r2||0);if(f.k=='dust'){const r=f.r*(u<.2?.5+u*2.5:1)*(1-u*u);if(r>1)E(c,C.cream,0,0,r,r*.9,3)}else if(f.k=='bit')G(c,f.col,[[-f.r,-f.r*.6],[f.r,-f.r],[f.r*.7,f.r],[-f.r*.8,f.r*.6]],3);else{const p=[];for(let i=0;i<8;i++)p.push([i%2?7:-7,-24+i*7]);L(c,p,4,C.ink)}c.restore()}
function train(c,inB){const W=LAY.W;for(let i=0;i<4;i++){const x=Train.x-i*304,ins=x>20&&x<W-20;if(ins!=!!inB||x<-1500||x>W+1500)continue;const s=spr('car'+(i==0?0:i==3?0:i%2?1:2)+(i==3?'r':''),320,124,c=>{c.translate(0,54);if(i==3)c.scale(-1,1);carriage(c,i==0||i==3?0:i%2?1:2)},1.5);c.save();c.translate(x,-76+sin(T0*20+i)*1.2);put(c,s,0,-52);c.restore()}}
function chimney(c){R(c,C.tom,-26,-84,60,84,0,5,0);R(c,C.cream,-32,-92,72,14,0,4);for(const x of[-10,18])R(c,C.yolkD,x-8,-118,16,26,0,4)}
function placed(c,e,f){c.save();c.translate(e.x,e.y+(e.sq>0?0:0));c.rotate(e.r);if(e.sq>0){const q=sin(e.sq/.3*PI)*.1,h=e.rad||e.bh/2;c.translate(0,h);c.scale(1+q,1-q);c.translate(0,-h)}f();c.restore()}
function folk(c,e){if(e.st=='bus')return;placed(c,e,()=>{
  const dx=ptr.wx-e.x,dy=ptr.wy-(e.y-50),n=hyp(dx,dy)||1,calm=mode=='calm'||(e.st=='home'&&mode=='back');e.bl=(e.bl||R0(1,5))-1/60;if(e.bl<-.12)e.bl=R0(1.5,6);
  const pose=e.st=='lamp'?'cling':e.st=='bal'&&!e.slip&&(e.sit||e.behind)?(e.sit?'sit':'stand'):e.st=='bal'&&(abs(ang)>.012||modeT<.4&&FLOODS.length)?'balance':e.st=='fall'?'fly':e.st=='back'?'run':e.sit?'sit':'stand';
  const pn=e.st=='fall'||e.st=='lamp'?1:e.st=='bal'?clamp(abs(ang)*9,0,.8):e.st=='back'?.3:0;const hopy=e.hop>0?sin(e.hop/.25*PI)*7:0;
  if(calm&&!REDUCE)c.translate(0,sin(T0*1.6+e.ph)*.8);
  person(c,e,{pose,t:T0,panic:pn,hat:e.hat?e.hat.k:'none',lx:ptr.on?dx/n*min(1,n/60):sin(T0*.3+e.ph),ly:ptr.on?dy/n:.1,blink:e.bl<0,hy:hopy,nohold:pose!='stand'&&pose!='sit',lean:e.st=='bal'?clamp(-om*.6,-.3,.3):0});
  if(e.say&&e.say.t>T0){}
})}
function building(c){const o=LAY,W=o.W,H=o.H,B=o.lv[o.barL];
  girder(c,-14,W+14);train(c,1);
  for(const l of LT)placed(c,l,()=>{const s=spr('L'+l.ch+l.col,160,214,c=>{c.translate(-6,-4);letter(c,l.ch,l.col)},1.8);if(l.flip)c.scale(-1,1);c.scale(l.s,l.s);put(c,s)});
  put(c,o.back,-10,-10);
  for(const x of[24,W-32]){c.save();c.translate(x,0);chimney(c);c.restore()}
  for(const s of SGN){const D=SIGNS[s.k];c.save();c.translate(s.x,s.y);c.rotate(-s.a);c.scale(s.s,s.s);const q=spr('S'+s.k+(s.k=='dont'?min(3,tips):''),D[0]+20,D[1]+30,c=>{c.translate(0,-(D[1]+30)/2+10);D[2](c)});put(c,q,0,(D[1]+30)/2-10);c.restore()}
  if(DAVE){c.save();c.translate(DAVE.x,DAVE.y0);c.rotate(PI-DAVE.a);c.translate(0,-79);person(c,DAVE,{pose:'stand',t:T0,hat:'none',lx:sin(T0*.4),ly:-.4,blink:(T0%5.3)<.14});c.restore()}
  for(const e of ENT)if(e.t=='bottle')placed(c,e,()=>put(c,spr('B'+e.n%14,44,86,c=>bottle(c,e.n))));
  for(const m of MC)placed(c,m,()=>{if(m.wob>0)c.rotate(sin(m.wob*50)*.05*m.wob);c.scale(m.s,m.s);put(c,spr('M'+m.i+(m.open?'o':''),262,340,c=>{m.m.draw(c,m.open)}));if(m.hov&&!m.open){c.globalAlpha=1;L(c,[[-132,-176],[-132,-150]],0)}});
  if(hov!=null&&!MC[hov].open){const m=MC[hov];placed(c,m,()=>{c.scale(m.s,m.s);for(const[x,y,a]of[[-118,-168,-2.4],[0,-178,-PI/2],[118,-168,-.7]])L(c,[[x,y],[x+cos(a)*20,y+sin(a)*20]],6,C.tom)})}
  for(const e of FK)if(e.behind&&e.st!='fall')folk(c,e);
  put(c,o.front,o.cnt.x0-25,B.fy-o.cnt.h-6);
  for(const e of ENT)if(e.t=='prop'&&e.k!='pint'&&e.cat!=IT)placed(c,e,()=>put(c,spr('P'+e.k,PROPS[e.k].w+40,PROPS[e.k].h+44,PROPS[e.k].d)));
  placed(c,TBL,()=>{const w=TBL.w;for(const s of[-1,1])R(c,C.steel,s*(w/2-26)-6,-30,12,80,0,4);S(c,C.white,c=>{c.moveTo(-w/2,-52);c.lineTo(w/2,-52);c.lineTo(w/2+6,6);const n=Math.round(w/52);for(let i=0;i<n;i++)c.quadraticCurveTo(w/2+6-(i+.5)*(w+12)/n,34,w/2+6-(i+1)*(w+12)/n,6);c.closePath()},4.5);for(let q=-w/2+20;q<w/2-10;q+=40){R(c,C.cob,q,-50,18,56,0,0,0)}L(c,[[-w/2,-52],[w/2,-52]],6)});
  for(const e of ENT)if(e.t=='prop'&&(e.k=='pint'||e.cat==IT))placed(c,e,()=>PROPS[e.k].live?PROPS[e.k].d(c,e):put(c,spr('P'+e.k,PROPS[e.k].w+40,PROPS[e.k].h+44,PROPS[e.k].d)));
  const under=FLOODS.find(f=>f.under);if(under)under.under(c);
  for(const e of FK)if(!e.behind&&e.sit)folk(c,e);
  for(const e of FK)if(!e.behind&&!e.sit||e.behind&&e.st=='fall')folk(c,e);
  if(!under)for(const e of DR)placed(c,e,()=>put(c,spr('P'+e.k,PROPS[e.k].w+40,PROPS[e.k].h+52,PROPS[e.k].d)));
  for(const L1 of LAMPS){c.save();c.translate(L1.x,L1.y);c.rotate(-L1.a);c.scale(L1.s,L1.s);const D=SIGNS.lamp;put(c,spr('lamp',D[0]+20,D[1]+20,c=>{c.translate(0,-D[1]/2);D[2](c)}),0,D[1]/2);c.restore();if(L1.who)folk(c,L1.who)}
  if(!under)for(const e of DR){c.save();c.translate(e.x,e.y);c.rotate(e.r);c.translate(0,-e.bh/2+(e.k=='pint'?4:8));c.rotate(-e.r-ang*.7+e.fa+e.fr1);flag(c,e.d);c.restore()}
  for(const e of BALLOONS){c.save();c.translate(e.x,e.y);const w=sin(T0*2+e.hx)*5,d=clamp(ang*60,-30,30);L(c,[[0,30],[w-d*.4,56],[-w-d,86]],2.5);E(c,e.col,0,0,26,31);G(c,e.col,[[-5,35],[0,29],[5,35]],3);L(c,[[-12,-14],[-15,-2]],5,C.white);c.restore()}
  if(!BALL.hide)placed(c,BALL,()=>{const r=BALL.rad;E(c,C.steel,0,0,r,r,5);L(c,[[-r*.5,-r*.35],[-r*.1,-r*.6]],5,C.white);E(c,C.cob,r*.35,r*.35,r*.16,r*.16,0)});
  for(const e of CRIT){c.save();let s=e.s||1;let x=e.x,y=e.y;if(e.suck){const u=clamp(e.suck.t/.55,0,1);x=lerp(e.suck.x,e.suck.m.x,u*u);y=lerp(e.suck.y,e.suck.m.y,u*u)-sin(u*PI)*60;s*=1-u*.8}c.translate(x,y);
    if(e.k=='goose'){const f=sin(T0*22+e.ph);c.rotate(e.fly?sin(T0*9+e.ph)*.25:f*.06);c.scale(s*(e.dir<0?-1:1),s);c.translate(0,-12);const fr=e.fly?(f>0?1:0):(f>.3?2:f<-.3?0:1),op=e.op>0||e.fly;put(c,spr('G'+(e.fly?'f':'w')+fr+(op?1:0)+(e.tie?1:0),150,150,c=>goose(c,{f:e.fly?fr:fr-1,fly:e.fly,open:op,tie:e.tie})));if(e.hat){c.save();c.translate(33,-44);c.scale(.62,.62);HATS[e.hat](c);c.restore()}}
    else if(e.k=='lobster'){c.rotate(e.r);c.scale(s,s);const f=sin(T0*14+e.ph)>0?1:-1;put(c,spr('lob'+f+(e.hatty?1:0),170,200,c=>lobster(c,{f,hat:e.hatty})))}
    else if(e.k=='teeth'){c.rotate(e.r);c.scale(s,s);const g=sin(T0*26+e.ph)>0?1:0;put(c,spr('tee'+g+(e.gold?1:0),120,130,c=>teeth(c,{g:g*13,gold:e.gold})))}
    else if(e.k=='gavel'){c.rotate(e.r);c.scale(s,s);put(c,spr('gav',120,130,c=>{c.translate(0,-10);gavel(c)}))}
    else if(e.k=='steel'){c.rotate(e.r);E(c,C.steel,0,0,19,19,4.5);L(c,[[-9,-7],[-2,-11]],4,C.white)}
    else if(e.k=='brawl'){c.scale(s,s);brawl(c,T0+e.ph)}
    c.restore()}
  for(const f of FLOODS)f.draw&&f.draw(c);
  for(const h of HT)if(!h.on&&!h.away){c.save();c.translate(h.x,h.y);c.rotate(h.r);c.translate(0,h.body?22:0);HATS[h.k](c);c.restore()}
  for(const f of FX)if(!f.w)fx(c,f);
  for(const w of WORDS){const u=w.t/w.l,s=u<.15?outb(u/.15):1-max(0,u-.8)*3;c.save();c.translate(w.x,w.y-u*24);c.scale(s,s);T(c,w.s,0,0,w.z,w.col==C.ink?C.white:w.col,'center',{rot:w.r-ang*.6,out:w.z*.2,oc:w.col==C.ink?C.ink:C.white});if(w.col!=C.ink){}c.restore()}
  if(BUB){const e=BUB.e;c.save();c.translate(clamp(e.x,190,W-190),e.y-(e.t=='folk'?(e.hat&&/busby|beehive|cone|toque/.test(e.hat.k)?178:146):e.t=='dave'?-118:80));c.rotate(-ang);const u=min(1,(T0-BUB.t)*7),w=BUB.w;c.scale(outb(u),outb(u));G(c,C.white,[[-w/2,-40],[w/2,-44],[w/2+6,26],[14,28],[-2,52],[-6,28],[-w/2-6,26]],5);T(c,BUB.s,0,4,31,C.ink,'center',{w:400});c.restore()}
}
let BUB=null,hov=null;
function bubble(e,s){X.font='400 31px '+DISP;BUB={e,s,t:T0,w:X.measureText(s).width+44}}
