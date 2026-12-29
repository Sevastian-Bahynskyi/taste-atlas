/* ---------- weight. The sums are done in the building's own frame: the walls stay still and gravity leans. ---------- */
const {Engine,Bodies,Body,Composite}=Matter;
const CW=1,CR=2,CA=4,CP=8,CF=16,CD=32,CL=64,CB=128,CC=256,CS=512,CE=1024;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const S={th:0,om:0,al:0,grab:null,push:0,pushT:0,mode:'level',t:0,flood:null,tips:0,level0:0,best:0,shake:0,scr:0,kick:0,seenBall:0};
let cleaner=null;let L,E,items=[],people=[],hats=[],lamps=[],swings=[],machines=[],drinks=[],letters=[],ball,geese=[],puffs=[],bubbles=[],pigeons=[],train;
const DR=[{n:'Swan Dive',w:'gin and elderflower',p:'£9',col:'#FFF3B8',k:0},{n:'Sticky Button',w:'bourbon and cherry',p:'£9.50',col:'#D42A3A',k:1},{n:'Extra Life',w:'rum and ginger',p:'£8.50',col:'#F29A2E',k:2},{n:'Sober Moth',w:'no alcohol',p:'£6',col:'#9ED85B',k:3},{n:'House lager',w:'a pint of it',p:'£5.80',col:'#FFC629',k:4}];
const stat=(x,y,w,h,cat,o={})=>Bodies.rectangle(x+w/2,y+h/2,w,h,{isStatic:true,friction:.6,restitution:.1,collisionFilter:{category:cat,mask:-1},...o});
function buildWorld(){
  E=Engine.create({positionIterations:6,velocityIterations:5});E.gravity.scale=.0015;cleaner=null;
  items=[];people=[];hats=[];lamps=[];swings=[];machines=[];drinks=[];letters=[];geese=[];puffs=[];bubbles=[];pigeons=[];
  const {x0,x1,W,rooms:[A,B,C],phone,SW,slab}=L,X=f=>x0+W*f,st=[];
  // floors, walls, ceilings. Holes at the stairs; a rail there that only stops the furniture
  st.push(stat(x0-60,A.f,W-SW+60,slab,CW),stat(x0+SW,B.f,W-SW+60,slab,CW),stat(x0-60,C.f,W+120,90,CW),stat(x0-60,A.t-60,W+120,60,CW));
  st.push(stat(x0-80,A.t-60,80,-A.t+60,CW),stat(x1,A.t-60,80,-A.t+60,CW));
  st.push(stat(x1-SW-6,A.t,20,L.H[0],CR),stat(x0+SW-14,B.t,20,L.H[1],CR));
  const d=phone?0:0;for(let i=0;i<9;i++){const ww=(SW-6)/9,h1=(B.f-A.f)/9,h2=(C.f-B.f)/9;st.push(stat(x1-SW+ww*i,A.f+h1*i,ww,8,CS),stat(x0+SW-ww*(i+1),B.f+h2*i,ww,8,CS));}
  st.push(stat(L.bar.a,L.bar.y,L.bar.b-L.bar.a,14,CC),stat(L.bar.a-24,L.bar.y-300,24,400,CE),stat(L.bar.b,L.bar.y-300,24,400,CE));
  if(phone){st.push(stat(L.shelf.a,L.shelf.y,L.shelf.b-L.shelf.a,12,CC),stat(L.shelf.a-20,L.shelf.y-120,20,130,CE),stat(L.shelf.b,L.shelf.y-120,20,130,CE),stat(L.deck.a,L.deck.y,L.deck.b-L.deck.a,14,CC),stat(L.deck.b,L.deck.y-300,20,310,CE));}
  const ry=L.roofY-18;st.push(stat(x0-60,ry,W+120,20,CL),stat(x0-L.wall-60,ry-600,58,620,CL),stat(x1+L.wall,ry-600,58,620,CL));
  Composite.add(E.world,st);

  const add=(o)=>{const w=+o.bw.toFixed(2),h=+o.bh.toFixed(2);o.body=Bodies.rectangle(o.x,o.y-h/2,w,h,{chamfer:o.ch?{radius:o.ch}:undefined,friction:o.fr??.05,frictionAir:.006,restitution:o.re??.12,density:o.de??.001,collisionFilter:{category:o.cat,mask:o.mask}});
    if(o.up)Body.setInertia(o.body,Infinity);o.home={x:o.x,y:o.y,a:o.a||0};o.a=o.a||0;o.err={x:0,a:0};o.state='home';o.seed=R()*9;o.vx=0;o.vy=0;items.push(o);return o;};
  // machines
  const ms=phone?.98:1,mk=(id,x,y,deck)=>{const g=GAMES.find(q=>q.id===id);const m=add({kind:'machine',id,g,x,y,s:ms,bw:g.w*ms-4,bh:g.h*ms,cat:deck?CD:CA,mask:deck?CC|CD|CW|CE:CW|CR|CA,up:1,fr:.075,de:.004,room:0,z:0,open:0,seen:0});machines.push(m);};
  if(phone){const d=L.deck.y;mk('geese',x0+82,d,1);mk('moth',x0+248,d,1);mk('judge',x0+412,d,1);mk('bus',x0+80,A.f);mk('lobster',x0+246,A.f);mk('dentist',x0+410,A.f);}
  else{let x=x0+176;for(const id of['geese','moth','lobster','bus','judge','dentist']){const g=GAMES.find(q=>q.id===id);x+=g.w/2;mk(id,x,A.f);x+=g.w/2+(id==='lobster'?54:24);}}
  const prop=(sp,x,room,o={})=>add({kind:'prop',sp,x,y:L.rooms[room].f,room,bw:o.w||36,bh:o.h||54,cat:o.cat||CF,mask:o.mask||CW|CR|CF,z:o.z??2,fr:o.fr??.05,re:.25,...o});
  const per=(who,x,room,o={})=>{const p=add({kind:'person',who,x,y:L.rooms[room].f-(o.lift||0),lift:o.lift||0,room,bw:46*L.ps,bh:140*L.ps,cat:CP,mask:CW|CR|CP,up:1,fr:.045,z:1,face:o.face||1,hat:CAST[who].hat,pint:o.pint,cl:o.cl,pose:{panic:0,cling:0,run:0,lean:0,ph:0,dir:1,sw:0}});people.push(p);return p;};
  if(phone){
    per('granny',X(.262),0,{face:-1});per('chicken',X(.535),0,{face:-1,cl:1});
    per('judgeA',X(.30),1,{lift:16,face:1});per('bride',X(.50),1,{lift:16,pint:'#FF9CC4',face:1,cl:1});per('diver',X(.70),1,{lift:16,face:-1,pint:YOL});per('judgeB',X(.90),1,{lift:16,face:-1});
    per('statue',X(.29),2,{face:1,pint:'#D42A3A'});per('birthday',X(.90),2,{face:-1,lift:13});per('swimmer',X(.50),2,{face:1,cl:1});
    prop('gum',X(.765),0,{w:36,h:100,cat:CP,mask:CW|CR|CP,z:1});prop('stool',-23,1);prop('stool2',146,1);
    prop('booth',X(.36),2,{w:92,h:180,cat:CA,mask:CW|CA,z:0,fr:.07});prop('cake',X(.62),2,{w:132,h:120,cat:CA,mask:CW|CA,z:0,fr:.06});
    prop('horseB',X(.655),2,{w:74,h:96,cat:CF,z:2,up:1,sw:'h'});prop('horseF',X(.80),2,{w:80,h:96,cat:CF,z:2,up:1,sw:'h'});prop('chair',X(.14),2);
  }else{
    prop('token',X(.036)+8,0,{w:62,h:130,cat:CA,mask:CW|CR|CA,z:0,fr:.07,up:1});prop('gum',X(.098),0,{w:36,h:100,cat:CP,mask:CW|CR|CP,z:1});prop('plant',X(.862),0,{w:40,h:80,cat:CP,mask:CW|CR|CP,z:1});
    per('granny',-359,0,{face:-1});per('burglar',-176,0,{face:-1});per('chicken',8,0,{face:1,cl:1});per('driver',349,0,{face:1});
    per('cowgirl',-441,1,{lift:14,face:1,pint:'#FF9CC4'});per('judgeA',-282,1,{lift:14,face:-1});per('bride',-122,1,{lift:14,face:1,pint:'#FFF3B8',cl:1});per('judgeB',-44,1,{lift:14,face:-1});per('statue',165,1,{lift:14,face:1,pint:YOL});per('barman',312,1,{lift:14,face:-1});
    per('diver',560,1,{face:-1,pint:YOL});
    prop('stool',-279,1);prop('stool2',-83,1);prop('stool',113,1);prop('stool2',309,1);
    prop('coats',X(.175),2,{w:110,h:52,cat:CA,mask:CW|CA,z:0,fr:.05});prop('booth',X(.258),2,{w:92,h:180,cat:CA,mask:CW|CA,z:0,fr:.07,up:1});prop('cake',X(.375),2,{w:138,h:120,cat:CA,mask:CW|CA,z:0,fr:.06});prop('tank',X(.79),2,{w:138,h:112,cat:CA,mask:CW|CA,z:0,fr:.065,up:1});
    per('dentist',X(.316),2,{face:1});per('beekeeper',-506,2,{face:1});per('viking',470,2,{face:-1,pint:YOL});per('swimmer',X(.735),2,{face:1,cl:1});per('birthday',X(.665),2,{face:-1,lift:13});
    prop('horseB',X(.528),2,{w:74,h:96,z:2,up:1,sw:'h'});prop('horseF',X(.594),2,{w:80,h:96,z:2,up:1,sw:'h'});prop('chair',X(.335),2);prop('chair',X(.435),2);prop('mic',X(.635),2,{w:18,h:92});
  }
  // drinks on little sledges, each wide enough to keep its own name clear
  const tw=L.tw=phone?150:134;
  DR.forEach((q,i)=>{let x,y;if(phone){if(i<3){x=lerp(L.bar.a+tw/2+4,L.bar.b-tw/2-4,i/2);y=L.bar.y;}else{x=lerp(L.shelf.a+tw/2+14,L.shelf.b-tw/2-14,i-3);y=L.shelf.y;}}else{x=lerp(L.bar.a+tw/2+8,L.bar.b-tw/2-8,i/4);y=L.bar.y;}
    const o=add({kind:'drink',q,x,y,room:1,bw:tw,bh:10,cat:CD,mask:CC|CD|CE,up:1,fr:.004,z:3,de:.002});o.liq=0;drinks.push(o);});
  // the name
  const lt='FULL TILT',gap=phone?70:148,lw=phone?64:124;let n=0;
  const lx=(i)=>{const k=i>4?i-.42:i;return (k-3.79)*(phone?71:140)};
  [...lt].forEach((ch,i)=>{if(ch===' ')return;const sp=LET[ch];const o=add({kind:'letter',glyph:ch,sp,x:lx(i),y:L.roofY-18,room:-1,bw:sp.bw,bh:sp.bh,cat:CL,mask:CL,z:4,fr:.05,re:.2,de:.002});o.i=n++;letters.push(o);});
  // lamps to hang from, and things that hang
  const lamp=(x,room,len,col,k)=>lamps.push({x,room,y:L.rooms[room].t+(room===0&&!phone?0:0),len,col,k,a:0,v:0,on:null});
  if(phone){lamp(X(.44),0,64,TOM,0);lamp(X(.36),1,46,YOL,0);lamp(X(.78),1,46,YOL,0);lamp(X(.40),2,58,PNK,0);lamp(X(.68),2,62,PAP,1);}
  else{lamp(X(.30),0,52,TOM,0);lamp(X(.66),0,52,TOM,0);lamp(X(.27),1,44,YOL,0);lamp(X(.49),1,44,YOL,0);lamp(X(.70),1,44,YOL,0);lamp(X(.44),2,58,PNK,0);lamp(X(.565),2,56,PAP,1);lamp(X(.862),2,50,PNK,0);cleaner={x:L.x0-L.wall-46,y:L.roofY+4,len:330,a:0,v:0};}
  ball={r:phone?16:16,home:{x:X(phone?.246:.262),y:A.t+(phone?22:22)},x:0,y:0,a:0,state:'home',floor:0};ball.x=ball.home.x;ball.y=ball.home.y;
  ball.body=Bodies.circle(0,0,ball.r,{friction:.004,frictionAir:.001,frictionStatic:.02,restitution:.38,density:.012,collisionFilter:{category:CB,mask:CW|CS|(phone?CC:0)}});
  for(let i=0;i<(phone?3:6);i++)pigeons.push({x:phone?x0+30+i*30:[x0-20,x0+14,x1-60,x1-24,x1+16,x0+52][i],y:L.roofY-18,home:1,vx:0,vy:0,f:i%2?1:-1,s:R()*9});
  train={x:0,v:0,w:phone?300:560};
  giraffe.x=phone?X(.60):92;giraffe.y=B.f-(phone?128:130);
}
const giraffe={x:0,y:0,a:0};
function loosen(o){if(o.state==='loose'||o.state==='cling'||o.state==='aboard')return;
  o.state='loose';Body.setPosition(o.body,{x:o.x,y:o.y-o.bh/2});Body.setAngle(o.body,o.up?0:o.a);Body.setVelocity(o.body,{x:0,y:0});Body.setAngularVelocity(o.body,0);
  if(o.lift)Body.setPosition(o.body,{x:o.x,y:o.y-o.bh/2+o.lift-1});
  Composite.add(E.world,o.body);o.t0=S.t;}
function takeOut(o){Composite.remove(E.world,o.body);}
function loosenAll(){if(S.mode==='loose')return;if(S.mode==='level'){S.best=Math.max(S.best,S.t-S.level0);S.tips++;}S.mode='loose';S.calm=0;S.loose0=0;$('#hint').classList.add('gone');items.forEach(loosen);hats.forEach(h=>{h.to=null});
  pigeons.forEach(p=>{if(p.home){p.home=0;p.vx=p.f*(120+R()*160);p.vy=-160-R()*120;p.t=S.t;}});sfx('clink');}
function dropBall(){if(ball.state!=='home')return;ball.state='loose';ball.run=0;ball.floor=0;ball.steps=1;Body.setPosition(ball.body,{x:ball.x,y:ball.y+4});Body.setVelocity(ball.body,{x:Math.sign(S.th||1)*2,y:1});ball.body.collisionFilter.mask=CW|CS|(L.phone?CC:0);Composite.add(E.world,ball.body);S.seenBall=1;sfx('clank');}
function throwHat(p,v=1){if(!p.hat)return;const y=p.y-128*L.ps;hats.push({n:p.hat,x:p.x,y,vx:(p.body.velocity.x*30)+(R()-.5)*160*v,vy:-180-R()*160*v,a:0,va:(R()-.5)*9,room:p.room,to:null});p.hat=null;}
/* everybody home, nearly. Hats go to the wrong heads. */
function scramble(){
  S.mode='scramble';S.scr=S.t;sfx('feet');
  const owners=people.slice();people.forEach(p=>{if(p.hat)throwHat(p,.6)});
  const n=hats.length,k=1+((R()*(n-1))|0);const order=owners.map(p=>p.who);
  hats.forEach(h=>{h.own=order.findIndex(w=>CAST[w].hat===h.n)});hats.sort((a,b)=>a.own-b.own);
  let list=owners.map((p,i)=>i);do{for(let i=n-1;i>0;i--){const q=(R()*(i+1))|0;[list[i],list[q]]=[list[q],list[i]];}}while(n>2&&hats.some((h,i)=>CAST[owners[list[i]].who].hat===h.n));
  hats.forEach((h,i)=>{h.to=owners[list[i]];h.t0=S.t+.55+R()*.8;h.sx=null});
  // neighbours swap places now and then; furniture misses by a little; one letter lands on its head
  for(const r of[0,1,2]){const g=people.filter(p=>p.room===r&&p.who!=='barman');if(g.length>1){const i=(R()*(g.length-1))|0,a=g[i],b=g[i+1];if(a.lift===b.lift)[a.home,b.home]=[b.home,a.home];}}
  const hs=items.filter(o=>o.sw==='h');if(hs.length===2)[hs[0].home,hs[1].home]=[hs[1].home,hs[0].home];
  const wrong=[0,2,3,4,6,7][(R()*6)|0],wrong2=(wrong+3)%letters.length;
  items.forEach((o,i)=>{if(o.state==='cling'){o.lamp.on=null;}else if(o.state==='loose')takeOut(o);if(o.state==='home')return;
    o.state='back';o.sx=o.x;o.sy=o.y;o.sa=o.a;o.t0=S.t+(o.kind==='person'?R()*.45:.15+R()*.9);
    o.err={x:o.kind==='person'?(R()-.5)*18:o.kind==='prop'?(R()-.5)*26:o.kind==='machine'?(R()-.5)*8:0,a:0};
    if(o.kind==='letter'){o.t0=S.t+.2+o.i*.13;o.err={x:(R()-.5)*8,a:o.i===wrong?Math.PI:o.i===wrong2?.16:(R()-.5)*.06};}
    if(o.kind==='prop'&&!o.up&&o.sp.startsWith('stool')&&R()<.3)o.err.a=Math.PI;
    const d=Math.hypot(o.home.x+o.err.x-o.sx,(o.home.y-o.sy)*.5);
    o.du=o.kind==='person'?clamp(d/430,.35,2.2):o.kind==='drink'?clamp(d/420,.35,1.5):o.kind==='machine'?clamp(d/260,.3,1.8):clamp(d/480,.55,1.5);
    if(o.kind==='person')o.pose.dir=Math.sign(o.home.x-o.sx)||1;});
}
function settle(o){o.state='home';o.x=o.home.x+o.err.x;o.y=o.home.y;o.a=o.err.a;o.pose&&(o.pose.run=0);o.bump=S.t;if(o.kind==='letter'||o.kind==='machine')sfx('thud',.4);}
const flipFix=(o)=>o.a&&Math.abs(Math.abs(o.a)-Math.PI)<.5;
function step(dt){
  const t=S.t+=dt;
  // the building: a spring with a lot of mass on it
  let target=0,k=17,cz=1.55;
  if(S.grab){target=S.grab.target;k=95;cz=15;}
  else if(S.push){target=S.push;k=26;cz=7.5;}
  if(RM){k=Math.min(k,60);cz=2*Math.sqrt(k);}
  const acc=(target-S.th)*k-S.om*cz+S.kick;S.kick=0;S.al=acc;S.om+=acc*dt;S.th+=S.om*dt;
  const lim=.46;if(Math.abs(S.th)>lim){S.th=lim*Math.sign(S.th);if(Math.abs(S.om)>1){S.shake=6;}S.om*=-.25;}
  const deg=Math.abs(S.th)*57.3;
  if(S.mode!=='loose'&&deg>6.2&&(S.grab||S.push||S.mode==='level'))loosenAll();
  if(S.mode==='loose'){S.loose0+=dt;if(deg>10&&S.loose0>.55)dropBall();
    if(!S.grab&&!S.push&&!S.flood){S.calm+=dt;if((S.calm>.5&&deg<5)||S.calm>1.6)scramble();}else S.calm=0;}
  // physics, in halves so nothing falls through the floor
  E.gravity.x=Math.sin(S.th)-clamp(S.al*.10,-.7,.7);E.gravity.y=Math.cos(S.th);
  const n=2;for(let i=0;i<n;i++)Engine.update(E,dt*1000/n);
  for(const o of items){
    if(o.state==='loose'){const b=o.body,v=b.velocity,sp=Math.hypot(v.x,v.y);if(sp>15)Body.setVelocity(b,{x:v.x*15/sp,y:v.y*15/sp});
      const dv=Math.abs(v.x-o.vx);if(dv>3.2&&S.t-(o.hit||0)>.35){o.hit=S.t;sfx(o.kind==='drink'?'clink':'thud',clamp(dv/9,.15,.8));if(o.kind==='person'&&dv>3.6)throwHat(o);if(dv>5)puff(b.position.x,b.position.y+o.bh/2,3);}
      o.vx=v.x;o.vy=v.y;o.a=o.up?0:b.angle;const ca=Math.cos(o.a),sa=Math.sin(o.a);o.x=b.position.x-sa*o.bh/2;o.y=b.position.y+ca*o.bh/2;
      if(b.position.y>400||b.position.y<L.roofY-900||Math.abs(b.position.x)>1400){Body.setPosition(b,{x:o.home.x,y:o.home.y-o.bh/2-40});Body.setVelocity(b,{x:0,y:0});}
      if(o.kind==='person'){const p=o.pose;p.panic=lerp(p.panic,1,.2);p.lean=lerp(p.lean,-S.th*1.5-v.x*.045,.14);p.run=0;p.lx=Math.sign(v.x)*.9;p.ly=.4;
        if(deg>11&&o.hat&&R()<dt*1.1)throwHat(o);
        if(o.cl&&t-o.t0>.22&&(deg>9||S.flood)){let best=null,bd=230;for(const l of lamps)if(l.room===o.room&&!l.on){const d=Math.abs(l.x-o.x);if(d<bd){bd=d;best=l;}}if(best){best.on=o;o.lamp=best;o.state='cling';takeOut(o);o.jx=o.x;o.jy=o.y;o.t0=t;}}}
    }else if(o.state==='cling'){const l=o.lamp,p=o.pose,q=sm((t-o.t0)/.28),ln=l.len+158*L.ps,ex=l.x+Math.sin(l.a)*ln,ey=l.y+Math.cos(l.a)*ln;
      o.x=lerp(o.jx,ex,q);o.y=lerp(o.jy,Math.min(ey,L.rooms[o.room].f-2),q)-Math.sin(q*Math.PI)*26;p.cling=q;p.panic=1;p.lean=-l.a*2;p.sw=clamp(l.v*.35,-1,1);
    }else if(o.state==='back'){const q=(t-o.t0)/o.du,hx=o.home.x+o.err.x;const p=o.pose;
      if(q<0){if(p){p.panic=lerp(p.panic,.2,.1);p.lean*=.9;p.cling=0;if(o.lamp){}const fl=o.home.y+o.lift;if(o.sy<fl-4){o.fv=(o.fv||0)+1500*dt;o.sy=Math.min(fl,o.sy+o.fv*dt);o.y=o.sy;}}continue;}
      if(q>=1){settle(o);if(p){p.panic=0;p.cling=0;p.lean=0;o.lamp=null;o.fv=0;}continue;}
      if(o.kind==='person'){const e=sm(q)*.35+q*.65;o.x=lerp(o.sx,hx,e);const fl=o.home.y+o.lift;let gy=q>.86?lerp(fl,o.home.y,(q-.86)/.14):fl;if(o.sy<fl-4)gy=lerp(o.sy,gy,Math.min(1,q*3.4)**2);o.y=gy;p.run=1;p.cling=0;p.panic=0;p.ph+=dt*22;p.lean=lerp(p.lean,p.dir*.5*(1-q),.2);p.lx=p.dir;p.ly=0;if(((p.ph/Math.PI)|0)!==p.st){p.st=(p.ph/Math.PI)|0;if(R()<.3)puff(o.x,o.y,1);}}
      else if(o.kind==='drink'){const e=1-Math.pow(1-q,3);o.x=lerp(o.sx,hx,e);o.y=lerp(o.sy,o.home.y,Math.min(1,q*4));o.a=0;}
      else if(o.kind==='machine'){o.x=lerp(o.sx,hx,q);o.y=o.home.y-Math.abs(Math.sin(q*Math.PI*Math.max(2,Math.round(o.du*5))))*7;o.a=Math.sin(q*Math.PI*Math.round(o.du*5))*.045;}
      else{const big=o.kind==='letter',hp=big?1:Math.max(2,Math.round(o.du*2.4)),w=Math.abs(Math.sin(q*Math.PI*hp));let ta=o.err.a,sa=o.sa;ta+=Math.round((sa-ta)/TAU)*TAU;const e=sm(q);o.x=lerp(o.sx,hx,e);o.y=lerp(o.sy,o.home.y,e)-w*(big?90+Math.abs(hx-o.sx)*.12:26)*(1-q*.4);o.a=lerp(sa,ta,sm(q*1.25));if(o.up)o.a=Math.sin(q*22)*.08;}
    }else if(o.pose){const p=o.pose;p.panic=lerp(p.panic,0,.1);p.lean=lerp(p.lean,-S.th*.9,.2);p.lx=clamp((look.x-o.x)/260,-1,1);p.ly=clamp((look.y-(o.y-115))/200,-1,1);}
    if(o.kind==='drink'){const tl=clamp(-S.th-(o.vx||0)*.05*(o.state==='loose'?1:0),-.9,.9);o.lv=(o.lv||0)+(tl-o.liq)*130*dt;o.lv*=.955;o.liq+=o.lv*dt;}
    if(o.kind==='machine'&&o.open>0&&(!S.flood||S.flood.m!==o))o.open=Math.max(0,o.open-dt*1.6);
  }
  if(S.mode==='scramble'&&items.every(o=>o.state==='home')&&hats.every(h=>!h.to)){S.mode='level';S.level0=S.t;S.fix=S.t+7;}
  if(S.mode==='level'&&S.fix&&S.t>S.fix){S.fix=0;const o=letters.find(flipFix);if(o){o.sx=o.x;o.sy=o.y;o.sa=o.a;o.err={x:0,a:0};o.du=.8;o.t0=S.t;o.state='back';S.mode='scramble';}}
  if(S.mode==='level'&&!S.flood&&!S.grab&&S.t-S.level0>5&&S.t>(S.chat||0)&&!bubbles.length&&!RM&&P<.92){S.chat=S.t+7+R()*5;const v=people.filter(o=>{const[x,y]=toScreen(o.x,o.y-120);return x>60&&x<VW-60&&y>110&&y<VH-deckH()-60});if(v.length){const o=v[(R()*v.length)|0],k=LINES[o.who];o.li=((o.li??((R()*k.length)|0))+1)%k.length;bubbles.push({o,s:k[o.li],t0:S.t,d:3.6});}}
  // hats
  for(let i=hats.length-1;i>=0;i--){const h=hats[i],r=L.rooms[h.room];
    if(h.to&&t>h.t0){if(h.sx==null){h.sx=h.x;h.sy=h.y;h.sa=h.a%TAU;h.d=.5+Math.hypot(h.to.home.x-h.x,h.to.home.y-h.y)/1500;}const q=clamp((t-h.t0)/h.d,0,1),tx=h.to.x,ty=h.to.y-128*L.ps;h.x=lerp(h.sx,tx,sm(q));h.y=lerp(h.sy,ty,q)-Math.sin(q*Math.PI)*70;h.a=lerp(h.sa,0,q);if(q>=1){h.to.hat=h.n;h.to.nodV=.3;hats.splice(i,1);}continue;}
    h.vx+=Math.sin(S.th)*1300*dt;h.vy+=Math.cos(S.th)*900*dt;h.x+=h.vx*dt;h.y+=h.vy*dt;h.a+=h.va*dt;if(h.y>r.f-14){h.y=r.f-14;h.vy*=-.35;h.vx*=.94;h.va*=.85;}if(h.y<r.t+20){h.y=r.t+20;h.vy=Math.abs(h.vy);}if(h.x<L.x0+20){h.x=L.x0+20;h.vx=Math.abs(h.vx)*.5;}if(h.x>L.x1-20){h.x=L.x1-20;h.vx=-Math.abs(h.vx)*.5;}}
  // the ball
  if(ball.state==='loose'){const b=ball.body;let v=b.velocity;const sp=Math.hypot(v.x,v.y);if(sp>17)Body.setVelocity(b,{x:v.x*17/sp,y:v.y*17/sp});ball.x=b.position.x;ball.y=b.position.y;ball.a=b.angle;ball.sp=sp;ball.run+=Math.abs(v.x);
    if(sp>2.6)for(const o of items)if(o.state==='loose'&&(o.z===2||o.kind==='person')&&Math.abs(o.x-ball.x)<30&&Math.abs(o.y-ball.y)<64&&t-(o.bowl||0)>.5){o.bowl=t;Body.setVelocity(o.body,{x:v.x*.9,y:-4-R()*4});if(!o.up)Body.setAngularVelocity(o.body,v.x*.03);sfx('clank',.5);puff(ball.x,ball.y,3);}
    const fl=ball.y<L.rooms[0].f+4?0:ball.y<L.rooms[1].f+4?1:2;if(fl!==ball.floor){ball.floor=fl;ball.steps=1;b.collisionFilter.mask|=CS;}
    if(ball.steps&&ball.floor&&ball.y>L.rooms[ball.floor].f-(L.phone&&ball.floor===1?330:112)&&(ball.floor===1?ball.x>L.x1-L.SW:ball.x<L.x0+L.SW)){ball.steps=0;b.collisionFilter.mask&=~CS;}
    if(ball.floor===2&&!ball.steps){}
    if(ball.y>200||Math.abs(ball.x)>L.W){takeOut(ball);ball.state='wait';ball.t0=t;}
    if(!RM)for(const m of machines)if(!S.flood&&S.t>(S.next||0)&&ball.floor===0&&ball.run>190&&Math.abs(ball.x-m.x)<m.bw*.42&&ball.y<m.y&&ball.y>m.y-m.bh&&(!m.seen&&(m.id!=='moth'||machines.filter(q=>!q.seen).length===1)||machines.every(q=>q.seen))&&sp>1.2){Body.setVelocity(b,{x:v.x*.6,y:-7});startFlood(m);break;}
    if(S.mode==='level'){takeOut(ball);ball.state='wait';ball.t0=t+.4;}
  }else if(ball.state==='wait'&&t>ball.t0){ball.state='fly';ball.sx=ball.x;ball.sy=ball.y;ball.t0=t;}
  else if(ball.state==='fly'){const q=clamp((t-ball.t0)/1.1,0,1);ball.x=lerp(ball.sx,ball.home.x,sm(q));ball.y=lerp(ball.sy,ball.home.y,sm(q))-Math.sin(q*Math.PI)*60;ball.a+=dt*9;if(q>=1){ball.state='home';sfx('clank',.4);}}
  // hanging things
  for(const l of lamps){const g=l.on?9:15;l.v+=(-g*Math.sin(l.a-S.th)*(60/(l.len+30))*1.4-S.al*.25)*dt;l.v*=l.on?.992:.985;l.a+=l.v*dt;if(Math.abs(l.a)>1.15){l.a=1.15*Math.sign(l.a);l.v*=-.4;}}
  if(cleaner){const q=cleaner;q.v+=(-3.6*Math.sin(q.a-S.th)-S.al*.12)*dt;q.v*=.994;q.a+=q.v*dt;if(q.a>.03){q.a=.03;if(q.v>.5){puff(q.x+46,q.y+q.len-10,4);sfx('thud',.4);}q.v*=-.45;}}
  giraffe.v=(giraffe.v||0)+((-S.th*.8-giraffe.a)*40)*dt;giraffe.v*=.93;giraffe.a+=giraffe.v*dt;
  // the 40p to nowhere
  {const lim=(L.W+2*L.wall-train.w)/2-8;train.v+=Math.sin(S.th)*900*dt;train.v*=Math.abs(S.th)<.05?.975:.996;if(S.mode==='level'&&!RM){train.v+=(Math.sin(t*.13)*lim*.55-train.x)*.05*dt*8;}train.x+=train.v*dt;if(Math.abs(train.x)>lim){train.x=lim*Math.sign(train.x);if(Math.abs(train.v)>120){sfx('thud',.8);S.shake=Math.max(S.shake,Math.abs(train.v)*.008);}train.v*=-.32;}}
  for(const p of pigeons)if(!p.home){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=30*dt;if(S.mode==='level'&&S.t-S.level0>2.2+p.s*.3){p.home=1;p.land=S.t;p.x0=p.x;p.y0=p.y;}}
  for(let i=puffs.length-1;i>=0;i--){const p=puffs[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.93;p.vy*=.93;p.l-=dt*2;if(p.l<=0)puffs.splice(i,1);}
  if(S.push&&!S.pushHold&&t>S.pushT)S.push=0;
  S.shake*=.88;floodStep(dt);
}
function puff(x,y,n,col){if(puffs.length>70)return;for(let i=0;i<n;i++)puffs.push({x:x+(R()-.5)*20,y:y-R()*8,vx:(R()-.5)*160,vy:-R()*90,l:1,r:4+R()*8,col});}
const look={x:0,y:-400};
/* noises, off until asked */
let AC=null,noisy=false,lastS={};
function sfx(n,v=.5){if(!noisy||!AC)return;const t=AC.currentTime;if(lastS[n]&&t-lastS[n]<.05)return;lastS[n]=t;const g=AC.createGain();g.connect(AC.destination);
  const osc=(ty,f0,f1,d,vol)=>{const o=AC.createOscillator(),q=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);q.gain.setValueAtTime(vol*v,t);q.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(q);q.connect(g);o.start(t);o.stop(t+d);};
  if(n==='thud')osc('sine',120+R()*40,42,.16,.5);if(n==='clink'){osc('triangle',2100+R()*900,1700,.12,.14);osc('sine',3300+R()*500,2900,.2,.08);}if(n==='clank'){osc('square',420,180,.12,.12);osc('triangle',1300,900,.3,.16);}
  if(n==='honk'){osc('sawtooth',330+R()*140,210,.17,.12);osc('square',170+R()*60,120,.17,.08);}if(n==='gavel'){osc('sine',95,30,.35,1);osc('square',240,60,.07,.3);}if(n==='feet')for(let i=0;i<8;i++)setTimeout(()=>sfx('thud',.12),i*70);if(n==='chomp')osc('triangle',700,90,.13,.4);if(n==='bus'){osc('sawtooth',90,130,1.1,.14);osc('square',392,392,.3,.08);}if(n==='ping')osc('triangle',900+R()*900,700,.22,.22);if(n==='flap')osc('sine',500+R()*200,260,.08,.2);}
