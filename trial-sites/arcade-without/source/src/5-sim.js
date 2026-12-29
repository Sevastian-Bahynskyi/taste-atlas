const PL=window.planck,U=100,ST=1,MA=2,PR=4,FO=8,CR=16,BA=32,CN=64,IT=128,LE=256,TB=512,SP=1024;
let DAVE,world,ENT,FK,HT,LAMPS,SGN,MC,DR,LT,BALL,BALLOONS,TBL,CRIT,FLOODS,FX,WORDS,mode='calm',modeT=0,quiet=0,T0=0,tips=0,fallen=0;
let ang=0,om=0,alp=0,tgt=0,held=false,maxA=.3,shake=0;const REDUCE=matchMedia('(prefers-reduced-motion: reduce)').matches;if(REDUCE)maxA=.12;
const Train={x:-900,v:0,wait:2};
const DRINKS=[{k:'swan',name:'Swan Dive',what:'gin and elderflower',price:'£9',col:C.pis,pc:C.ink,col2:C.pis},{k:'sticky',name:'Sticky Button',what:'bourbon and cherry',price:'£9.50',col:C.tom,col2:C.tom},{k:'life',name:'Extra Life',what:'rum and ginger',price:'£8.50',col:C.yolk,pc:C.ink,col2:C.yolk},{k:'sober',name:'Sober Moth',what:'no alcohol',price:'£6',col:C.cob,col2:C.cob},{k:'pint',name:'House lager',what:'cold, wet, level',price:'£5.80',col:C.pink,col2:C.pink}];
const V=(x,y)=>({x,y});
function stat(shape,x,y,cat=ST,mask=0xffff,fr=1,re=0){const b=world.createBody({type:'static',position:V(x/U,y/U)});b.createFixture({shape,friction:fr,restitution:re,filterCategoryBits:cat,filterMaskBits:mask});return b}
const sbox=(x0,y0,x1,y1,cat,mask)=>stat(new PL.Box((x1-x0)/2/U,(y1-y0)/2/U),(x0+x1)/2,(y0+y1)/2,cat,mask);
function mkBody(e){
  const b=world.createBody({type:'dynamic',position:V(e.x/U,e.y/U),angle:e.r,linearDamping:e.ld||.05,angularDamping:e.ad||.4,fixedRotation:!!e.fix,bullet:!!e.bullet});
  const sh=e.rad?new PL.Circle(e.rad/U):new PL.Box(e.bw/2/U,e.bh/2/U);
  b.createFixture({shape:sh,density:e.den||1,friction:(e.fr||.2)**2,restitution:e.re||.05,filterCategoryBits:e.cat,filterMaskBits:e.mask});
  b.setUserData(e);if(e.gs!=null)b.setGravityScale(e.gs);e.body=b;return b}
function add(e){e.x=e.hx;e.y=e.hy;e.r=e.hr||0;e.ox=e.oy=e.or=0;e.sq=0;ENT.push(e);mkBody(e);return e}
function init(tall){
  LAY=makeLayout(tall);const o=LAY,W=o.W,H=o.H;world=new PL.World({gravity:V(0,17),allowSleep:true});ENT=[];FK=[];HT=[];LAMPS=[];SGN=[];MC=[];DR=[];LT=[];BALLOONS=[];CRIT=[];FLOODS=[];FX=[];WORDS=[];mode='calm';ang=om=alp=tgt=0;for(const k in CACHE)delete CACHE[k];
  sbox(-300,-900,WALL,H+100);sbox(W-WALL,-900,W+300,H+100);sbox(-300,H-50,W+300,H+100);sbox(0,0,W,30);
  o.lv.forEach((l,i)=>{if(i==o.lv.length-1)return;const n=o.lv[i+1],y=l.fy;const a=l.ox;sbox(-10,y,a[0],y+30);sbox(a[1],y,W+10,y+30);
    const s=l.open,xe=l.xt+s*(o.LAND+5);stat(new PL.Polygon([V(l.xb/U,n.fy/U),V(l.xt/U,(y+6)/U),V(xe/U,(y+6)/U),V(xe/U,n.fy/U)]),0,0,ST,0xffff,.25);
    const e=s>0?a[0]:a[1];sbox(e-6,y-40,e+6,y,SP,MA)});
  const B=o.lv[o.barL],P=o.lv[o.partyL],A=o.lv[0],A2=o.lv[1],k=o.cnt;
  sbox(k.x0-14,B.fy-k.h,k.x1+14,B.fy-k.h+16,CN,IT);
  for(const[a,b,d]of o.shelves){sbox(a-12,B.y+d,b+12,B.y+d+10,CN,IT)}
  // machines
  const ms=tall?[[0,196,.76],[0,372,.76],[0,548,.76],[0,724,.76],[1,306,.96],[1,562,.96]]:[390,690,990,1290,1590,1890].map(x=>[0,x,.93]);
  MACH.forEach((m,i)=>{const[l,x,s]=ms[i],L=o.lv[l];MC.push(add({t:'mach',m,i,s,bw:216*s,bh:318*s,hx:x,hy:L.fy-160*s,cat:MA,mask:ST|MA|BA|SP,fr:.3,den:1.6,ad:2,open:0,lv:l}))});
  // letters
  const cs=[C.tom,C.yolk,C.pink,C.cob,C.pis,C.tom,C.yolk,C.pink],wd={F:122,U:122,L:122,T:128,I:74},ls=tall?.72:1.12,tx='FULL TILT';let tw=0;for(const q of tx)tw+=q==' '?56:wd[q]+12;let x=W/2-tw*ls/2,j=0;
  for(const q of tx){if(q==' '){x+=56*ls;continue}const w=wd[q];LT.push(add({t:'letter',ch:q,col:cs[j],s:ls,bw:(w-6)*ls,bh:172*ls,hx:x+(w+12)/2*ls,hy:-88*ls,cat:LE,mask:ST|LE,fr:.2,den:1,ad:1}));x+=(w+12)*ls;j++}
  // ball
  const bx=tall?62:150;ENT.cradle=add({t:'prop',k:'cradle',hx:bx,hy:A.fy-22,bw:84,bh:40,cat:PR,mask:ST|PR,fr:.5,den:2});
  BALL=add({t:'ball',rad:tall?20:26,hx:bx,hy:A.fy-(tall?38:44),cat:BA,mask:ST|PR|FO|MA|CR|BA,fr:.5,den:4,re:.35,ld:0,ad:0,bullet:1,ign:0});
  // props
  const prop=(k,l,x,cat=PR,mask=ST|PR,ex={})=>{const p=PROPS[k];return add({t:'prop',k,hx:x,hy:l.fy-p.h/2,bw:p.w*.86,bh:p.h,cat,mask,fr:.16,den:1,...ex})};
  const st=tall?[352,470,588,706]:[446,802,1047,1292,1537,1790];for(const x of st)prop('stool',B,x);
  if(!tall){prop('dog',B,1170,PR,ST|PR,{fr:.12});prop('suitcase',B,1415);prop('brolly',P,2142);prop('tokens',A,2044,PR,ST|PR,{fr:.2,den:2});prop('bin',P,1290);prop('plant',P,1930);prop('chair',P,1160,PR,ST|PR);prop('present',P,1606);prop('presentB',P,1660);prop('plant',A,540,PR,ST|PR,{fr:.2})}
  else{prop('dog',B,760,PR,ST|PR,{fr:.12});prop('present',P,262);prop('bin',A2,692);prop('suitcase',A2,236)}
  // table with things on it
  const tw2=tall?190:520,tcx=tall?630:1010,th=104;TBL=add({t:'table',hx:tcx,hy:P.fy-th/2,bw:tw2,bh:th,w:tw2,cat:TB,mask:ST|PR|IT,fr:.27,den:1.2,ad:2});
  const it=(k,x,y,ex={})=>{const p=PROPS[k];return add({t:'prop',k,hx:x,hy:y-p.h/2,bw:p.w*.84,bh:p.h,cat:IT,mask:ST|IT|CN|TB,fr:.12,den:1,ld:.1,...ex})};
  const ty=P.fy-th;if(tall){it('cake',606,ty);it('jelly',694,ty)}else{it('cake',1010,ty,{bw:140});it('jelly',862,ty);it('pint',800,ty);it('present',1146,ty);it('pint',1214,ty);it('pint',918,ty)}
  // drinks on the bar
  const cy=B.fy-k.h;DRINKS.forEach((d,i)=>{const p=PROPS[d.k],e={...d};if(tall){e.fw=236;e.dir=[-1,-1,1,1,1][i];e.up=[58,134,210,134,58][i]-p.h}else{e.fw=234;e.dir=1;e.up=[86,96,86,96,86][i]-p.h}
    DR.push(add({t:'drink',d:e,k:d.k,hx:tall?316+i*100:680+i*245,hy:cy-p.h/2,bw:p.w*.86,bh:p.h,cat:IT,mask:ST|IT|CN|TB,fr:.07,den:1,fa:0,fo:0,fr1:0}))});
  if(!tall)for(const x of[880,970,1236,1722])it('pint',x,cy,{fr:.06});if(!tall)it('bowl',1476,cy,{fr:.1});
  let n=0;for(const[a,b,d]of o.shelves)for(let x=a+14;x<b-8;x+=tall?33:37){n++;if(n%9==5)continue;const h=54+(n*7%3)*8;add({t:'bottle',n,hx:x,hy:B.y+d-h/2,bw:20+(n*5%3)*5,bh:h,cat:IT,mask:ST|IT|CN,fr:.17,den:1})}
  // regulars
  const folk=(k,l,x,sit=0,ex={})=>{const f=FOLK[k],e=add({t:'folk',k,sit,hx:x,hy:sit?l.fy-116:l.fy-79,bw:44,bh:154,cat:FO,mask:ST|FO|BA|CR,fr:.2,den:1,ad:1.2,ph:x*.37%6,st:'home',bal:1,home:l.i,...ex});const h={k:f.hat,o0:e,on:e};e.hat=h;HT.push(h);FK.push(e);return e};
  if(tall){folk('beek',A,636);folk('judgeA',A2,430);folk('judgeB',A2,494);folk('student',A2,672);folk('bar',B,430,0,{behind:1,mask:ST,hy:B.fy-126});
    folk('granny',B,352,1);folk('diver',B,470,1);folk('bride',B,588,1);folk('cowboy',B,706,1);folk('piper',B,300);
    folk('king',P,470);folk('swimmer',P,398);folk('ghost',P,322);folk('chef',P,700)}
  else{folk('commuter',B,364);folk('beek',A,840);folk('judgeA',A,1440);folk('judgeB',A,1740);folk('student',A,1140);
    folk('bar',B,574,0,{behind:1,mask:ST,hy:B.fy-128});folk('granny',B,446,1);folk('diver',B,802,1);folk('bride',B,1047,1);folk('cowboy',B,1292,1);folk('king',B,1537,1);folk('piper',B,1846);
    folk('swimmer',P,1734);folk('ghost',P,1330);folk('chef',P,1262);folk('goalie',P,1836)}
  // the horse, in two halves
  if(!tall){const h=(k,x)=>{const p=PROPS[k];return add({t:'prop',k,hx:x,hy:P.fy-(k=='horseA'?64:54),bw:104,bh:k=='horseA'?126:106,cat:FO,mask:ST|FO|BA|CR,fr:.18,den:.8})};h('horseB',598);h('horseA',706)}
  // hanging things
  const sg=(k,x,y,s=1)=>SGN.push({k,x,y,s,a:0,o:0,rest:0,len:SIGNS[k][1]*s*.7});
  const lamp=(x,y,s=1)=>LAMPS.push({x,y,s,a:0,o:0,rest:0,len:112*s});
  if(tall){sg('dont',866,A.y+46,.6);sg('since',330,A.y+44,.5);sg('scores',640,A.y+40,.5);sg('founder',250,A2.y+44,.62);sg('tokens',752,A2.y+44,.66);sg('fire',905,B.y+20,.62);sg('hours',352,P.y+8,.74);lamp(436,A2.y,.8);lamp(585,B.y,.86);lamp(270,B.y,.86);lamp(660,P.y,.9);lamp(490,A.y,.7)}
  else{sg('dont',152,A.y+52);sg('since',2064,A.y+44,.9);sg('scores',2290,A.y+44);sg('founder',418,B.y+30,.95);sg('month',1890-20,B.y+2,.0001);sg('fire',2210,B.y+22);sg('lost',190,B.y+24);sg('canvas',1412,P.y+400,.0001);sg('month',470,P.y+30,1);sg('hours',1766,P.y+4,1);sg('canvas',1980,B.y+4,.0001);sg('founder',2180,P.y+400,.0001);
    lamp(540,A.y+40,.85);lamp(1140,A.y+40,.85);lamp(1740,A.y+40,.85);lamp(610,B.y+20);lamp(972,B.y+20,.75);lamp(1218,B.y+20,.75);lamp(1800,B.y+20);lamp(548,P.y,.8)}
  SGN=SGN.filter(s=>s.s>.01);
  const by=tall?P.y+44:P.y+42,bxs=tall?[590,632,674,716,758]:[1352,1398,1440,1488,2066,2122,2170];bxs.forEach((x,i)=>{const e=add({t:'balloon',hx:x,hy:by+(i%3)*22,rad:26,col:[C.tom,C.cob,C.yolk,C.pis,C.white][i%5],cat:IT,mask:ST|IT,fr:.05,den:.12,gs:-.45,ld:.9,ad:2,re:.5});BALLOONS.push(e)});
  world.on('begin-contact',c=>{const a=c.getFixtureA().getBody(),b=c.getFixtureB().getBody(),p=a.getUserData(),q=b.getUserData();if(!p&&!q)return;hit(p,q,a,b)});
  DAVE={k:'dave',ph:2,t:'dave',a:0,x:tall?812:1912,y0:tall?P.y:B.y,r:0,bw:60};DAVE.y=DAVE.y0+80;DAVE.bh=150;
  STREET=null;bakeStreet();const S0=min(2,Math.sqrt(12.5e6/(W*H)));LAY.back=mk(W+20,H+20,S0,c=>{c.translate(10,10);bakeBack(c)},0,0);LAY.front=mk(k.x1-k.x0+50,k.h+20,S0,c=>{c.translate(25,6);bakeCounter(c)},0,0);
}
const lvOf=y=>{const v=LAY.lv;for(let i=0;i<v.length;i++)if(y<v[i].fy+16)return i;return v.length-1};
const NOW=()=>performance.now()/1000;
let queue=[],soundQ={};
function hit(p,q,a,b){
  const va=a.getLinearVelocity(),vb=b.getLinearVelocity(),v=hyp(va.x-vb.x,va.y-vb.y);
  for(const[e,o]of[[p,q],[q,p]]){if(!e)continue;
    if(e.t=='ball'){if(o&&o.t=='mach'&&!o.open&&v>1&&e.ign<=0){queue.push(()=>burst(o.i,true))}else if(o&&o.t=='folk'&&v>2.5){o.bal=0}if(!o&&v>4)sfx('clank',v/12);}
    if(e.t=='crit'&&o&&o.t=='folk'&&v>2)o.bal-=.4;
    if(e.bump&&o&&(o.t=='ball'||o.t=='crit')){const eb=e.body,ob=o.body;queue.push(()=>{if(!ob)return;const d=V(o.x-e.x,o.y-e.y),n=hyp(d.x,d.y)||1;ob.setLinearVelocity(V(d.x/n*8.5,d.y/n*8.5-2));e.hitT=.25;votes+=pick([1,3,7,12]);sfx('ding',.5)})}
    if(!o&&v>3.4&&(e.t=='bottle'||e.t=='drink'||e.k=='pint'))sfx('clink',min(1,v/9));
    if(!o&&v>4&&(e.t=='mach'||e.t=='letter'||e.t=='table'))sfx('thud',min(1,v/9));
  }}
let votes=0;
function goLive(){if(mode=='live')return;const was=mode;mode='live';modeT=0;quiet=0;
  for(const e of ENT){if(e.bk){e.bk=null}const b=e.body;b.setTransform(V(e.x/U,e.y/U),e.r);b.setLinearVelocity(V(0,0));b.setAngularVelocity(0);b.setAwake(true);if(e.t=='folk'){e.st='bal';e.bal=R0(.7,1.6);e.pop=R0(.1,.9);e.away=0;e.slip=0}}
  for(const h of HT)if(!h.on&&!h.body){h.fly=null;looseHat(h,h.x,h.y,0,0)}
  BALL.ign=R0(0,.9);BALL.free=0;}
function looseHat(h,x,y,vx,vy,vr=0){h.on=null;h.x=x;h.y=y;h.r=h.r||0;h.t='hat';h.rad=0;h.bw=46;h.bh=34;h.cat=IT;h.mask=ST|IT;h.fr=.22;h.den=.4;h.ld=.6;mkBody(h);h.body.setLinearVelocity(V(vx,vy));h.body.setAngularVelocity(vr)}
function popHat(e,p=1){const h=e.hat;if(!h)return;e.hat=null;const v=e.body.getLinearVelocity(),r=e.r;h.r=r;looseHat(h,e.x+sin(r)*66,e.y-cos(r)*66,v.x*.7+R0(-2,2),v.y-R0(2,5)*p,R0(-7,7))}
function pend(p,dt,a,al){ // hangs plumb, with weight
  p.o+=(-(26/(p.len/U))*sin(p.a-a-p.rest)*.9-p.o*(p.who?1.1:1.5)-al*1.1)*dt;p.a+=p.o*dt;if(abs(p.a)>1.25){p.a=sign(p.a)*1.25;p.o*=-.35}}
function thud(v){const g=min(1,v);shake=max(shake,g*16);const W=LAY.W;sfx('boom',g);
  if(mode!='live'&&g>.2)goLive();
  for(const e of ENT){if(!e.body||e.away)continue;const b=e.body,k=e.t=='mach'?1.6:e.t=='letter'?2.6:3.6,lv=b.getLinearVelocity();b.setLinearVelocity(V(lv.x+R0(-.7,.7)*g,lv.y-k*g*R0(.6,1.2)*(e.gs?-.4:1)));b.setAngularVelocity(b.getAngularVelocity()+R0(-1.4,1.4)*g)}
  for(let i=0;i<26*g;i++){const s=Math.random()<.5?0:1;FX.push({k:'dust',x:s?W+R0(-30,60):R0(-60,30),y:LAY.H-R0(0,16),vx:(s?1:-1)*R0(60,420)*g,vy:-R0(20,160)*g,r:R0(12,36),l:R0(.5,1),t:0,w:1})}}
function say(x,y,s,col,z=60,o={}){WORDS.push({x,y,s,col,z,r:o.r??R0(-.22,.22),t:0,l:o.l||.95})}
function stepAngle(dt){
  const po=om;let a;if(held){let g=tgt;if(abs(g)<.012)g=0;a=clamp((g-ang)*32-om*8.2,-3.6,3.6)}else a=ang?-sign(ang)*1.55:0;
  if(!held&&!ang&&!om){alp=0;return}
  om+=a*dt;const p=ang;ang+=om*dt;
  if(p*ang<0||(p!=0&&ang==0)){const v=abs(om);if(v>.05)thud(v*1.15);om*=held?.62:.43;if(!held&&abs(om)<.13){ang=0;om=0}}
  if(abs(ang)>maxA*1.12){ang=sign(ang)*maxA*1.12;om*=-.2}
  alp=lerp(alp,(om-po)/dt,.35)}
function step(dt){
  modeT+=dt;const pa=ang;stepAngle(dt);const a=ang*1.62,W=LAY.W,H=LAY.H;
  DAVE.a=lerp(DAVE.a,clamp(a,-.4,.4),dt*4);for(const p of LAMPS)pend(p,dt,a,alp);for(const p of SGN)pend(p,dt,a,alp);
  if(mode!='live'&&(abs(ang)>.006||FLOODS.length))goLive();
  if(mode=='live'){
    world.setGravity(V(17*sin(a),17*cos(a)));const px=(ang>0?W:0)/U,py=H/U,al=clamp(alp,-9,9)*.75,w2=om*om;
    if(abs(ang)>.09&&!BALL.free){BALL.free=1;const s=sign(ang);BALL.body.setLinearVelocity(V(s*2.2,-3.6));ENT.cradle.body.setLinearVelocity(V(-s*2,-2));say(BALL.x+30,BALL.y-70,'PTANG!',C.tom,56);sfx('clank',1);tell('ball');sbox}
    if(!BALL.free){BALL.body.setLinearVelocity(ENT.cradle.body.getLinearVelocity())}
    BALL.ign-=dt;
    for(const e of ENT){const b=e.body;if(e.away)continue;
      if(abs(al)>.02||w2>.0004){const p=b.getPosition(),rx=p.x-px,ry=p.y-py,m=b.getMass();let fx=al*ry+w2*rx,fy=-al*rx+w2*ry;const n=hyp(fx,fy);if(n>15){fx*=15/n;fy*=15/n}b.applyForceToCenter(V(fx*m,fy*m),true)}
      if(e.t=='folk')folkStep(e,dt,a);
    }
    for(const f of FLOODS)f.step(dt);
    world.step(dt,7,3);
    while(queue.length)queue.shift()();
    for(const e of ENT){if(e.away)continue;const p=e.body.getPosition();e.x=p.x*U;e.y=p.y*U;e.r=e.body.getAngle();if(!(e.x>-50&&e.x<W+50&&e.y<H+20&&e.y>-880)){e.body.setTransform(V(clamp(e.hx,60,W-60)/U,e.hy/U),0);e.body.setLinearVelocity(V(0,0))}}
    for(const h of HT)if(h.body){const p=h.body.getPosition();h.x=p.x*U;h.y=p.y*U;h.r=h.body.getAngle()}
    for(const c of CRIT)if(c.body){const p=c.body.getPosition();c.x=p.x*U;c.y=p.y*U;c.r=c.body.getAngle()}
    FLOODS=FLOODS.filter(f=>{if(f.t>f.dur){f.end();return false}return true});
    if(!held&&!ang&&!FLOODS.length){quiet+=dt;if(quiet>(fallen?1.05:.5))startBack()}else quiet=0;
  }else if(mode=='back'){let busy=false;
    for(const e of ENT){const k=e.bk;if(!k)continue;busy=true;k.t+=dt;if(k.t<0)continue;const u=min(1,k.t/k.d),s=(u<.5?2*u*u:1-2*(1-u)*(1-u))*k.len;let q=s,i=0;while(i<k.p.length-2&&q>k.s[i]){q-=k.s[i];i++}const A=k.p[i],B=k.p[i+1],f=k.s[i]?min(1,q/k.s[i]):1;
      e.x=lerp(A[0],B[0],f);e.y=lerp(A[1],B[1],f)-abs(sin(u*PI*k.n))*k.h*(1-u*.4);e.dir=sign(B[0]-A[0])||1;const rr=min(1,u*2.4);e.r=lerp(k.r0,k.r1,rr)+(e.t=='folk'?sin(u*PI*k.n*2)*.1*(1-u):e.t=='mach'?sin(u*PI*k.n)*.07*(1-u):sin(u*PI*k.n*2)*.14*(1-u));
      if(u>=1){e.x=B[0];e.y=B[1];e.r=k.r1;e.bk=null;e.sq=.3;if(e.t=='folk')e.st='home';if(e.t=='mach')sfx('thud',.4)}}
    for(const h of HT){const k=h.fly;if(!k)continue;busy=true;k.t+=dt;if(k.t<0)continue;const u=min(1,k.t/k.d),o=k.to,tx=o.x+sin(o.r)*48,ty=o.y-cos(o.r)*48;h.x=lerp(k.x,tx,u);h.y=lerp(k.y,ty,u)-sin(u*PI)*110;h.r=lerp(k.r,0,u)+sin(u*PI*2)*.5;if(u>=1&&!o.bk){h.fly=null;h.on=o;o.hat=h;o.hop=.25;o.hatr=R0(-.16,.16);sfx('plop',.5)}}
    if(!busy){mode='calm';modeT=0;tips++;fallen=0;tellHats()}
  }
  for(const e of ENT)if(e.sq>0)e.sq-=dt;for(const e of FK)if(e.hop>0)e.hop-=dt;for(const m of MC)if(m.wob>0)m.wob-=dt;
  for(const d of DR){d.fr1=mode=='calm'?d.or:0;const g=clamp(-(d.body?d.body.getLinearVelocity().x:0)*(mode=='live'?.05:0)-(d.sv||0)*.0005,-.7,.7);d.fo+=((g-d.fa)*90-d.fo*7)*dt;d.fa+=d.fo*dt}
  for(const f of FX){f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=1-1.6*dt;f.vy+=(f.g||0)*dt;if(!f.g)f.vy*=1-1.6*dt;f.r2=(f.r2||0)+(f.vr||0)*dt}FX=FX.filter(f=>f.t<f.l);
  for(const w of WORDS)w.t+=dt;WORDS=WORDS.filter(w=>w.t<w.l);
  // train
  if(Train.wait>0&&!ang){Train.wait-=dt;if(Train.wait<=0){Train.x=-1500;Train.v=300}}else{Train.v+=sin(ang)*900*dt;if(!ang)Train.v=lerp(Train.v,300,dt*.8);Train.x+=Train.v*dt;if((Train.x>W+2500||Train.x<-1600)&&!ang)Train.wait=R0(5,10)}
  if(abs(ang)>.05&&abs(om)>.03&&Math.random()<dt*26){const u=Math.random(),q=b2w(ang>0?LAY.W*u*.7:LAY.W*(1-u*.7),LAY.H);FX.push({k:'bit',w:1,x:q[0],y:q[1],vx:R0(-30,30),vy:0,g:1500,r:R0(5,13),l:R0(.3,.75),t:0,vr:R0(-6,6),col:pick([C.tom,C.pink,C.steel,C.cream])})}
  shake*=Math.pow(.02,dt);
}
function folkStep(e,dt,a){const b=e.body;
  if(e.st=='lamp'){const L=e.lamp;e.away=1;return}
  if(e.st=='bus')return;
  const lv=lvOf(e.y),t=abs(a);
  if((e.sit||e.behind)&&!e.slip){if(t<.07&&e.bal>0&&b.getLinearVelocity().y>-1.2&&abs(b.getLinearVelocity().x)<1.6){b.setTransform(V((e.hx+e.ox)/U,e.hy/U),0);b.setLinearVelocity(V(0,0));b.setAngularVelocity(0);return}e.slip=1}
  if(e.st=='bal'){
    if(t>.12||e.bal<=0)e.bal-=dt*(1+t*3.4);
    const d=((-a*.8-e.r+PI)%TAU+TAU)%TAU-PI;b.applyTorque((d*46-b.getAngularVelocity()*7)*b.getInertia(),true);
    if(t>.16&&!e.behind&&!e.triedLamp){e.triedLamp=1;for(const L of LAMPS)if(!L.who&&lvOf(L.y+20)==lv&&abs(L.x-e.x)<150&&FK.filter(q=>q.st=='lamp').length<5){L.who=e;e.lamp=L;e.st='lamp';e.lt=0;e.lx0=e.x;e.ly0=e.y;e.away=1;b.setActive(false);L.o+=sign(L.x-e.x)*2;tell('lamp',e);return}}
    if(e.bal<=0){e.st='fall';fallen++;b.setAngularVelocity(b.getAngularVelocity()+R0(-3,3));if(fallen==4)tell('fall')}
  }else if(e.st=='fall'){e.pop-=dt;if(e.pop<0&&e.hat){popHat(e)}}
}
function lampFolk(dt){for(const L of LAMPS){const e=L.who;if(!e)continue;e.lt+=dt;const u=min(1,e.lt/.28),ln=112*L.s,ex=L.x+sin(L.a)*(ln+12),ey=L.y+cos(L.a)*(ln+12),tx=ex+sin(L.a)*108,ty=ey+cos(L.a)*108;
    if(e.st=='lamp'){e.x=lerp(e.lx0,tx,u);e.y=lerp(e.ly0,ty,u)-sin(u*PI)*30;e.r=lerp(e.r,-L.a,u);
      if((mode=='live'&&!ang&&!held&&quiet>.35)||(abs(L.o)>7.5&&u==1)){dropLamp(L)}}}}
function dropLamp(L){const e=L.who;L.who=null;if(!e)return;e.lamp=null;e.away=0;e.st='fall';e.pop=R0(.1,.5);const b=e.body;b.setActive(true);b.setTransform(V(e.x/U,e.y/U),e.r);b.setLinearVelocity(V(cos(L.a)*L.o*1.8,0));b.setAwake(true);fallen++}
function startBack(){mode='back';modeT=0;tell('back');sfx('whistle',.5);
  for(const L of LAMPS){if(L.who)dropLamp(L);L.rest=R0(-.03,.03)}for(const s of SGN)s.rest=R0(-.07,.07);
  // a few letters never quite recover
  const wl=[0,1,2,3,4,5,6,7].sort(()=>Math.random()-.5);LT.forEach((l,i)=>{l.or=R0(-.05,.05);l.flip=0;l.oy=0;if(i==wl[0])l.or=PI+R0(-.04,.04);if(i==wl[1]){l.or=.13*(Math.random()<.5?-1:1);l.oy=3}if(i==wl[2]&&'FL'.includes(l.ch))l.flip=1});
  for(const e of ENT){e.triedLamp=0;if(e.t!='letter'){const m=e.t=='mach'?6:e.t=='folk'?9:e.t=='bottle'?3:9;e.ox=R0(-m,m);e.or=e.t=='folk'?0:e.t=='mach'?0:e.t=='ball'?0:R0(-.05,.05)}
    if(e.away&&e.st=='bus'){e.away=0;e.body.setActive(true)}
    let r=e.r%TAU;if(r>PI)r-=TAU;if(r<-PI)r+=TAU;const tx=e.hx+(e.ox||0),ty=e.hy+(e.oy||0),p=[[e.x,e.y]],hh=(e.rad||e.bh/2)+2;
    if(e.t!='letter'&&e.t!='balloon'){let i=lvOf(e.y),j=lvOf(e.hy);while(i<j){const l=LAY.lv[i],s=l.open;p.push([l.xt-s*40,l.fy-hh]);p.push([l.xb-s*20,LAY.lv[i+1].fy-hh]);i++}while(i>j){const l=LAY.lv[i-1],s=l.open;p.push([l.xb-s*20,LAY.lv[i].fy-hh]);p.push([l.xt-s*60,l.fy-hh-10]);i--}}
    p.push([tx,ty]);const s=[];let len=0;for(let i=0;i<p.length-1;i++){const d=hyp(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]);s.push(d);len+=d}
    const f=e.t=='folk',big=e.t=='mach'||e.t=='table';const d=clamp(len/(f?900:big?620:1000),.35,2);
    e.bk={p,s,len,t:-(f?R0(0,.35):big?R0(.1,.4):R0(.15,.8)),d,r0:r,r1:e.or||0,n:max(1,Math.round(len/(big?70:f?110:130))),h:len<14?0:big?9:f?16:len<60?14:34};if(f)e.st='back'}
  // hats go back to somebody
  const hs=HT.slice(),ow=FK.slice();for(const h of hs){if(h.on){const o=h.on;h.x=o.x+sin(o.r)*50;h.y=o.y-cos(o.r)*50;h.r=o.r;o.hat=null;h.on=null}if(h.body){world.destroyBody(h.body);h.body=null}h.wear=null}
  let ok=false,tr=0,pm;while(!ok&&tr++<60){pm=ow.slice().sort(()=>Math.random()-.5);ok=hs.every((h,i)=>pm[i]!=h.o0&&FOLK[pm[i].k].hat!=h.k)}
  hs.forEach((h,i)=>{const o=pm[i],k=o.bk;h.fly={to:o,x:h.x,y:h.y,r:h.r%TAU,t:-(-k.t+k.d*.62)-R0(0,.25),d:.55}});
  for(const m of MC)m.open=0,setMask(m,ST|MA|BA|SP)}
function setMask(e,m){const f=e.body.getFixtureList();f.setFilterData({groupIndex:0,categoryBits:e.cat,maskBits:m})}
/* ---- floods ---- */
function crit(k,x,y,vx,vy,ex={}){const c={t:'crit',k,x,y,r:0,rad:32,cat:CR,mask:ST|CR|FO|BA,fr:.2,den:1.1,re:.25,ph:Math.random()*6,...ex};mkBody(c);c.body.setLinearVelocity(V(vx,vy));CRIT.push(c);return c}
function burst(i,byBall){const m=MC[i];if(m.open||FLOODS.length>=3)return;m.open=1;m.wob=.6;goLive();BALL.ign=2.2;setMask(m,ST|MA|SP);
  m.body.applyLinearImpulse(V(R0(-.5,.5)*m.body.getMass(),-2.4*m.body.getMass()),m.body.getPosition(),true);
  if(byBall){const v=BALL.body.getLinearVelocity();BALL.body.setLinearVelocity(V(v.x*-.15,-4))}
  const lay=lvOf(m.y),cx=m.x,cy=m.y+10;shake=max(shake,12);sfx('boom',.7);say(cx,cy-120*m.s,pick(['BANG!','CRUMP!','OH NO','WHUMP!']),C.tom,82,{l:.8});
  for(let q=0;q<26;q++){const a=R0(0,TAU),v=R0(200,760);FX.push({k:q%4?'bit':'spring',x:cx,y:cy,vx:cos(a)*v,vy:sin(a)*v-240,g:1500,r:R0(7,16),l:R0(.6,1.2),t:0,vr:R0(-9,9),col:pick([C.tom,C.yolk,C.cob,C.pink,C.pis,C.white])})}
  for(let q=0;q<7;q++)FX.push({k:'dust',x:cx+R0(-60,60),y:cy+R0(-50,50),vx:R0(-160,160),vy:R0(-150,20),r:R0(26,52),l:R0(.4,.8),t:0});
  FLOODS.push(FLOOD[MACH[i].id](m,lay));tell(MACH[i].id)}
const suck=(cs,m)=>{for(const c of cs){if(c.body){world.destroyBody(c.body);c.body=null}c.suck={x:c.x,y:c.y,t:-R0(0,.35),m}}};
const toward=(c,sp,k)=>{const l=LAY.lv[lvOf(c.y)],v=c.body.getLinearVelocity();let d;if(l.open){const mid=(l.ox[0]+l.ox[1])/2;d=sign(mid-c.x);if(abs(mid-c.x)<50)d*=.25}else{c.wd=c.wd||(LAY.doorX>LAY.W/2?1:-1);if(c.x>LAY.W-90)c.wd=-1;if(c.x<90)c.wd=1;d=c.wd}c.dir=d>=0?1:-1;const f=clamp(d*sp-v.x,-3,3)*k*c.body.getMass();c.body.applyForceToCenter(V(f,0),true);return v};
const FLOOD={
 geese(m,l){const cs=[],N=LAY.tall?13:20;const f={t:0,dur:11.5,n:0,step(dt){f.t+=dt;while(f.n<N&&f.t>f.n*.09){const c=crit('goose',m.x+R0(-20,20),m.y+30,R0(-6,6),-R0(2,7.5),{fix:1,rad:LAY.tall?27:32,s:LAY.tall?.8:R0(.86,1.1),tie:f.n%6==2,sp:R0(3,5.6)});cs.push(c);f.n++}
    for(const c of cs){const v=toward(c,c.sp,8);c.fly=abs(v.y)>2.2;if(Math.random()<dt*.5&&!c.fly)c.body.setLinearVelocity(V(v.x*1.2,-R0(3,5.5)));if(Math.random()<dt*.16){say(c.x+20,c.y-60,pick(['HONK','HONK!','honk','HONK?']),C.ink,34,{l:.6});c.op=.5;sfx('honk',.5)}c.op=(c.op||0)-dt;
      if(!c.hat)for(const h of HT)if(h.body&&abs(h.x-c.x)<34&&abs(h.y-c.y)<40){c.hat=h.k;c.hh=h;world.destroyBody(h.body);h.body=null;h.away=1;break}
      if(c.hh){c.hh.x=c.x;c.hh.y=c.y-50}}},
    end(){for(const c of cs){if(c.hh){c.hh.away=0;looseHat(c.hh,c.x,c.y-40,0,-3);c.hat=null;c.hh=null}}suck(cs,m)}};return f},
 lobster(m,l){const L=LAY.lv[l],cs=[],bp=[];votes=0;const x0=L.open>0?60:L.ox[1]+40,x1=L.open>0?L.ox[0]-40:LAY.W-60;const f={t:0,dur:12,step(dt){const p=f.t;f.t+=dt;
     if(p<.35&&f.t>=.35){for(let i=0;i<(LAY.tall?4:7);i++){const n=LAY.tall?4:7,x=lerp(x0+60,x1-60,i/(n-1)),y=L.fy-(i%2?255:165)*(L.h/400);const e={t:'bump',bump:1,x,y,s:0,hitT:0,rad:44,i};e.body=stat(new PL.Circle(.44),x,y,ST,CR|BA|IT,.2,.4);e.body.setUserData(e);bp.push(e)}}
     if(cs.length<(LAY.tall?9:14)&&f.t>cs.length*.12){const i=cs.length;cs.push(i%3==0?crit('steel',m.x,m.y,R0(-8,8),-R0(4,9),{rad:19,re:.55,den:2,bullet:1}):crit('lobster',m.x,m.y,R0(-6,6),-R0(3,8),{rad:34,s:.74,hatty:i%4==1,sp:R0(1.5,3),re:.4}))}
     for(const b of bp){b.s=min(1,b.s+dt*5);b.hitT-=dt}
     for(const c of cs)if(c.k=='lobster'){c.body.applyTorque((-c.r*20-c.body.getAngularVelocity()*3)*c.body.getInertia(),true);if(Math.random()<dt*.9)c.body.setLinearVelocity(V(R0(-6,6),-R0(3,8)))}else if(Math.random()<dt*.5)c.body.setLinearVelocity(V(R0(-9,9),-R0(6,11)))},
    draw(c){for(const b of bp){c.save();c.translate(b.x,b.y);const s=outb(b.s)*(b.hitT>0?1.2:1);c.scale(s,s);put(c,spr('bump'+(b.i%3)+(b.hitT>0?'h':''),130,130,c=>{star(c,0,0,60,b.hitT>0?C.white:[C.pink,C.cobL,C.tom][b.i%3],5,14,.78);E(c,C.yolk,0,0,38,38,4);T(c,'VOTE',0,3,27);T(c,'LOBSTER',0,20,16)}));c.restore()}
     if(f.t>.6){const x=clamp(m.x,190,LAY.W-190);c.save();c.translate(x,L.y+34);R(c,C.white,-118,-22,236,48,4,5);T(c,'VOTES: '+votes,0,16,38,C.tom);c.restore()}},
    end(){for(const b of bp)world.destroyBody(b.body);suck(cs,m);tell('votes')}};return f},
 bus(m,l){const p=[];let x=m.x;const v=LAY.lv,sc=LAY.tall?.62:1,hh=106*sc;p.push([x,v[l].fy-hh]);for(let i=l;i<v.length-1;i++){const q=v[i],s=q.open;p.push([(s>0?q.ox[0]:q.ox[1])+s*20,q.fy-hh]);p.push([lerp(q.xt,q.xb,.55),lerp(q.fy,v[i+1].fy,.55)-hh*1.1]);p.push([q.xb-s*90,v[i+1].fy-hh])}p.push([LAY.doorX,v[v.length-1].fy-hh]);
   const seg=[];let len=0;for(let i=0;i<p.length-1;i++){const d=hyp(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]);seg.push(d);len+=d}
   const at=s=>{s=clamp(s,0,len-.01);let i=0;while(s>seg[i]){s-=seg[i];i++}const f=s/seg[i];return[lerp(p[i][0],p[i+1][0],f),lerp(p[i][1],p[i+1][1],f)]};
   const bs=[0,1,2].map(i=>({s:0,d:.3+i*1.05,pax:[],i,sc,dead:0}));const sp=LAY.tall?560:760,dur=len/sp+3.4;
   const f={t:0,dur,step(dt){f.t+=dt;for(const b of bs){if(f.t<b.d||b.dead)continue;b.s+=sp*dt*min(1,(f.t-b.d)*2);const[x,y]=at(b.s),[x2,y2]=at(b.s+80),[x0,y0]=at(b.s-80);b.x=x;b.y=y;b.on=1;b.dx=sign(x2-x0)||1;const a=Math.atan2((y2-y0)*b.dx,(x2-x0)*b.dx);b.r=lerp(b.r||0,a,min(1,dt*9));
       if(b.s>len-60){b.dead=1;for(const e of b.pax)drop(e,b.x,b.y);FX.push({k:'dust',x:b.x,y:b.y,vx:0,vy:-40,r:90,l:.5,t:0});sfx('honk',.3);continue}
       for(const e of FK)if(!e.away&&!e.behind&&abs(e.x-x)<130*sc&&abs(e.y-y)<110*sc&&b.pax.length<9){e.away=1;e.st='bus';e.body.setActive(false);b.pax.push(e);sfx('ding',.4);say(e.x,e.y-90,'ding ding',C.cob,34,{l:.6})}
       for(const e of ENT)if(!e.away&&e.cat!=LE&&e.cat!=MA&&e.t!='folk'&&abs(e.x-x)<150*sc&&abs(e.y-y)<100*sc){const v=e.body.getLinearVelocity();if(abs(v.x)<5)e.body.setLinearVelocity(V(b.dx*R0(5,8),v.y-R0(1,3)))}}},
    draw(c){for(const b of bs)if(b.on&&!b.dead){c.save();c.translate(b.x,b.y);c.rotate(b.r);const s=b.sc*min(1,b.s/150+.3);c.scale(s,s);c.translate(0,sin(T0*22+b.i)*2.5);bus(c,{a:T0*9*b.dx,pax:b.pax.map(e=>({k:e.k,hat:e.hat&&e.hat.k}))});if(b.dx<0){R(c,C.white,-262,-46,106,58,6,4);T(c,'THIS BUS IS',-209,-22,20);T(c,'REVERSING',-209,-2,21,C.tom)}else if(b.i){R(c,C.white,-262,-46,104,58,6,4);T(c,b.i==1?'ANOTHER ONE':'AND ANOTHER',-210,-12,18)}c.restore()}},
    end(){for(const b of bs)if(!b.dead)for(const e of b.pax)drop(e,b.x||m.x,b.y||m.y)}};
   const drop=(e,x,y)=>{e.away=0;e.st='fall';e.bal=0;e.pop=R0(.2,.6);e.x=clamp(x+R0(-90,90),70,LAY.W-70);e.y=y-20;e.body.setActive(true);e.body.setTransform(V(e.x/U,e.y/U),R0(-1,1));e.body.setLinearVelocity(V(R0(-7,7),-R0(2,6)));fallen++};return f},
 judge(m,l){const L=LAY.lv[l],cs=[];const cloud=crit('brawl',m.x,m.y,R0(-3,3),-5,{rad:82*(LAY.tall?.75:1),s:LAY.tall?.72:1,den:.8,re:.5,ad:3});cs.push(cloud);const sl=[1.3,3.4,5.5,7.6];
   const f={t:0,dur:10,step(dt){const p=f.t;f.t+=dt;if(cs.length<(LAY.tall?8:12)&&f.t>cs.length*.13)cs.push(crit('gavel',m.x,m.y,R0(-7,7),-R0(3,9),{rad:0,bw:66,bh:58,s:.72,re:.35}));const v=cloud.body.getLinearVelocity();toward(cloud,sin(f.t*1.3)>-.3?4:-4,5);if(Math.random()<dt*1.3)cloud.body.setLinearVelocity(V(v.x,-6));
     for(const s of sl)if(p<s&&f.t>=s){shake=22;sfx('boom',1);say(clamp(m.x,300,LAY.W-300),L.y+150,'ORDER!',C.tom,LAY.tall?120:170,{l:1.1,r:R0(-.1,.1)});for(const e of[...ENT,...cs]){if(e.away||!e.body||e.t=='letter')continue;const w=e.body.getLinearVelocity();e.body.setLinearVelocity(V(w.x+R0(-1.5,1.5),w.y-(e.t=='mach'?2:R0(4,7))));e.body.setAwake(true);if(e.t=='folk')e.bal-=.8}}
     f.sw=0;for(const s of sl)if(f.t>s-.5&&f.t<s+.35)f.sw=f.t<s?1-(s-f.t)/.5:1-(f.t-s)/.35;},
    draw(c){if(f.sw>0){const x=clamp(m.x+190*(m.x>LAY.W/2?-1:1),260,LAY.W-260);c.save();c.translate(x+150,L.fy-20);c.rotate(lerp(1.15,0,f.sw*f.sw));c.translate(-150,-60);c.scale(2.6,2.6);c.rotate(-PI/2);c.rotate(PI/2);R(c,C.yolkD,30,-8,110,16,6);R(c,C.tom,-34,-46,68,84,9);R(c,C.yolk,-38,-38,76,12,2,3);R(c,C.yolk,-38,18,76,12,2,3);T(c,'ORDER',0,6,20,C.white);c.restore()}},
    end(){suck(cs,m)}};return f},
 dentist(m,l){const cs=[];const f={t:0,dur:11,foam:0,l,step(dt){f.t+=dt;f.foam=clamp(min(f.t*.5,(f.dur-f.t)*.8),0,1);if(cs.length<(LAY.tall?11:18)&&f.t>cs.length*.1)cs.push(crit('teeth',m.x,m.y+20,R0(-7,7),-R0(3,9),{rad:31,s:R0(.75,1.15),gold:cs.length%4==1,nx:R0(.2,.9),re:.3}));
     for(const c of cs){c.nx-=dt;c.body.applyTorque((-c.r*26-c.body.getAngularVelocity()*4)*c.body.getInertia(),true);if(c.nx<0){c.nx=R0(.35,1);const l=LAY.lv[lvOf(c.y)],d=l.open?sign((l.ox[0]+l.ox[1])/2-c.x):(Math.random()<.5?-1:1);c.body.setLinearVelocity(V(d*R0(.5,4.5),-R0(2.5,5)));if(Math.random()<.12)say(c.x,c.y-50,pick(['CHOMP','clack','NEXT!','clack clack']),C.pinkD,34,{l:.6});sfx('clack',.25)}}},
    draw(c){const g=(L,h)=>{if(h<2)return;const a=L.open>0?WALL:L.open<0?L.ox[1]:WALL,b=L.open>0?L.ox[0]:LAY.W-WALL;const w=k=>c=>{c.moveTo(a,L.fy);c.lineTo(a,L.fy-h*k);const n=Math.round((b-a)/70),d=(b-a)/n;for(let i=0;i<n;i++){const x=a+i*d;c.quadraticCurveTo(x+d/2,L.fy-h*k-30-sin(T0*3+i*1.7)*9,x+d,L.fy-h*k+sin(T0*2+i)*4)}c.lineTo(b,L.fy);c.closePath()};S(c,C.pisL,w(1),4.5,0);S(c,C.white,w(.55),0,0);for(let i=0;i<(b-a)/90;i++){const x=a+40+i*88+sin(T0+i)*8;E(c,i%3?C.white:C.pinkL,x,L.fy-h*.8+sin(T0*2+i*2)*6,9+i%4*3,9+i%4*3,3)}};g(LAY.lv[l],70*f.foam);if(LAY.lv[l+1])g(LAY.lv[l+1],44*clamp(f.foam*2-1,0,1))},
    end(){suck(cs,m)}};return f},
 moth(m,l){const B=LAY.lv[LAY.barL],nm=['Cardigan','Lampshade','Big Wool','Gary'],ks=[C.pink,C.white,C.cobL,C.yolk],x0=70,x1=LAY.W-110,top=LAY.tall?B.y+66:B.y+70,gap=LAY.tall?78:80;
   const ms=[0,1,2,3].map(i=>({i,n:nm[i],col:ks[i],p:0,v:0,tap:0,x:m.x,y:m.y,lampT:0,ai:1,seen:{}}));const LM=LAMPS.filter(q=>lvOf(q.y+20)==LAY.barL);
   const f={id:'moth',t:0,dur:30,ms,win:null,done:[],go:2.6,tap(i){const q=ms[i];if(f.t>f.go-.1&&q.p<1){q.ai=0;q.v=min(q.v+.052,.36);q.lampT=max(0,q.lampT-.16);q.fl=.12;sfx('flap',.3)}},
    step(dt){f.t+=dt;const c=clamp(f.t-1,0,1);ms.forEach((q,i)=>{const sx=x0,sy=top+i*gap;if(f.t<f.go){const u=ease(clamp((f.t-.1-i*.12)/1.7,0,1));q.x=lerp(m.x,sx+20,u)+sin(f.t*9+i)*20*(1-u);q.y=lerp(m.y,sy,u)-sin(u*PI)*60;return}
       if(q.lampT>0){q.lampT-=dt;const L=q.lamp;q.la=(q.la||0)+dt*8;const tx=L.x+cos(q.la)*74,ty=L.y+110*L.s+sin(q.la)*48;q.x=lerp(q.x,tx,dt*9);q.y=lerp(q.y,ty,dt*9);q.v*=1-dt;return}
       if(q.p<1){if(q.ai){if(Math.random()<dt*(4.2+i*.12))q.v+=.05}q.v*=1-dt*1.15;q.p+=(q.v+.035)*dt;const wx=lerp(x0+20,x1,q.p);for(const L of LM)if(!q.seen[L.x]&&abs(L.x-wx)<26&&Math.random()<.55){q.seen[L.x]=1;q.lamp=L;q.lampT=R0(.7,1.5);q.la=PI}else if(abs(L.x-wx)<26)q.seen[L.x]=1;q.x=lerp(q.x,wx,dt*12);q.y=lerp(q.y,sy+sin(f.t*6+i*2)*9,dt*9);if(q.p>=1){f.done.push(q);if(!f.win){f.win=q;f.dur=f.t+2.6;tell('derby',q.n);say(LAY.W/2,B.y+170,q.n.toUpperCase()+'!',C.tom,LAY.tall?88:130,{l:2.2,r:-.06});sfx('ding',1)}}}
       else{q.x=x1+30+sin(f.t*5+i)*14;q.y=sy+cos(f.t*6+i)*14}});ui.derby(f)},
    under(c){const u=clamp(f.t*1.2,0,1),v=f.t>f.dur-.5?clamp((f.dur-f.t)*2,0,1):1;c.globalAlpha=v*.94;for(let i=0;i<4;i++){c.fillStyle=[C.pinkL,C.white,C.cobL,C.yolkL][i];c.fillRect(WALL,top-gap/2+i*gap,(LAY.W-2*WALL)*u,gap)}c.globalAlpha=v;for(let i=0;i<4;i++)if(u>.3)T(c,i+1,WALL+26,top+i*gap+16,46,C.ink);for(let i=0;i<=4;i++){const y=top-gap/2+i*gap,p=[];for(let k=0;k<=8;k++)p.push([lerp(WALL,lerp(WALL,LAY.W-WALL,u),k/8),y+(k%2?7:0)]);L(c,p,9);L(c,p,4,i%2?C.white:C.tom)}
      if(u==1)for(let i=0;i<4*gap/16;i++)for(let k=0;k<2;k++)R(c,(i+k)%2?C.ink:C.white,x1+28+k*16,top-gap/2+i*16,16,16,0,1.5,0);c.globalAlpha=1},
    draw(c){const v=f.t>f.dur-.5?clamp((f.dur-f.t)*2,0,1):1;c.globalAlpha=v;
      if(f.t>.8&&f.t<f.go+.5){const n=f.go-f.t;T(c,n>1.2?'ON YOUR MARKS':n>.0?'GET SET':'FLAP!',LAY.W/2,B.y+205,LAY.tall?84:130,C.white,'center',{out:18,rot:-.03})}
      for(const q of ms){c.save();c.translate(q.x,q.y);c.rotate(.2+q.v*.7);const s=LAY.tall?.8:1.05;c.scale(s,s);moth(c,{k:q.col,n:q.i+1,f:.5+.5*sin(f.t*(q.fl>0?60:34)+q.i)});c.restore();q.fl=(q.fl||0)-1/60}c.globalAlpha=1},
    end(){ui.derby(null)}};return f}
};
