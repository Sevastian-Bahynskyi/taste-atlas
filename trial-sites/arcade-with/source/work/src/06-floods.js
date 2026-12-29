/* ---------- six machines, six kinds of trouble ---------- */
const SAY={
 geese:'Tunnel of Geese is open. They know where the stairs are.',
 moth:'Moth Derby. Four players: press your colour to flap.',
 lobster:'Lobster Mayor. Tip to steer, press anywhere to flip.',
 bus:'Night Bus, all floors. Hold on to something.',
 judge:'Judge and Fury. All rise. All fall.',
 dentist:'Dentist! Try not to swallow.'};
const MOTHS=[{n:'Gary',c:TOM},{n:'Wool',c:PAP},{n:'Dusty',c:'#4F78FF'},{n:'Porch Light',c:YOL}];
function startFlood(m){
  if(S.flood){if(S.flood.m===m)return;endFlood(true);}
  m.seen=1;m.open=1;loosenAll();
  const f=S.flood={id:m.id,m,t:0,o:{x:m.x,y:m.y-m.bh*.5},dur:{geese:11.5,moth:22,lobster:14,bus:9.5,judge:9.2,dentist:9.5}[m.id],n:0};
  S.kick+=(m.x>0?1:-1)*(RM?0:26);S.shake=RM?0:9;puff(m.x,m.y-90,14,m.g.col);puff(m.x,m.y-90,10,YOL);sfx('gavel',.5);sfx('clank');
  if(f.id==='geese'){f.total=L.phone?18:28;}
  if(f.id==='moth'){f.moths=MOTHS.map((q,i)=>({...q,i,x:0,v:0,y:0,hum:0}));f.phase='ready';}
  if(f.id==='lobster'){f.votes=0;f.balls=[];f.bump=[];const r=L.rooms[0],w=L.phone?[.14,.5,.86]:[.09,.29,.71,.91];for(let i=0;i<w.length;i++)f.bump.push({x:lerp(r.a+60,r.b-40,w[i]),y:r.f-(i%2?168:104)*(L.phone?1.5:1),r:25,h:0});for(let i=0;i<4;i++)f.balls.push({x:m.x,y:m.y-110,vx:(i-1.5)*230,vy:-420-i*60,a:0});f.flip=0;}
  if(f.id==='bus'){f.leg=0;f.x=-L.W;f.on=[];sfx('bus');}
  if(f.id==='judge'){f.blows=[];f.next=.7;}
  if(f.id==='dentist'){f.bite=0;}
  ui.flood(f);
}
function endFlood(now){const f=S.flood;if(!f)return;if(f.id==='geese'&&now)geese.forEach(g=>g.gone=1);if(f.on)f.on.forEach(p=>dropOff(p));S.flood=null;S.last={...f,out:S.t};S.next=S.t+1.6;ui.flood(null,f);S.calm=0;}
function toss(room,vy,x,w){for(const o of items)if(o.state==='loose'&&(room<0||o.room===room)&&(x==null||Math.abs(o.x-x)<w)){const k=x==null?1:1-Math.abs(o.x-x)/w*.6;Body.setVelocity(o.body,{x:o.body.velocity.x+(R()-.5)*3*k,y:-vy*k*(o.kind==='machine'?.4:o.kind==='drink'?.45:.8+R()*.4)});if(!o.up)Body.setAngularVelocity(o.body,(R()-.5)*.22);if(o.kind==='person'&&R()<.4)throwHat(o);}
  if(ball.state==='loose'&&(room<0||ball.floor===room))Body.setVelocity(ball.body,{x:ball.body.velocity.x,y:-vy});}
function dropOff(p){p.state='home';p.x=p.home.x+(R()-.5)*60;p.y=L.rooms[p.room].t+150*L.ps+6;const l=p.lift;p.lift=0;loosen(p);p.lift=l;}
function goosePath(s,m){ // where a goose is after s units of walking
  const {x0,x1,SW,rooms:[A,B,C]}=L,seg=[];const deck=L.phone&&m.y<A.f-50;
  let x=m.x,y=m.y;const add=(X,Y,st)=>{seg.push([x,y,X,Y,st]);x=X;y=Y;};
  if(deck){add(L.deck.b+6,y);add(L.deck.b+22,A.f,2);}
  add(x1-SW,A.f);add(x1-14,B.f,1);add(x0+SW,B.f);add(x0+14,C.f,1);add(x1-70,C.f);
  for(const[a,b,X,Y,st]of seg){const d=Math.hypot(X-a,Y-b);if(s<=d){const q=s/d;let yy=lerp(b,Y,q);if(st===1){const k=q*9;yy=b+(Y-b)*(Math.floor(k)/9)+Math.pow(k%1,3)*(Y-b)/9-Math.sin((k%1)*Math.PI)*9;}if(st===2)yy=lerp(b,Y,q*q);return{x:lerp(a,X,q),y:yy,d:Math.sign(X-a)||1,st};}s-=d;}
  return null;
}
function floodStep(dt){
  for(let i=geese.length-1;i>=0;i--){const g=geese[i];g.s+=g.v*(1+Math.sin(S.th)*(g.d||1)*.9)*dt;g.ph+=dt*g.v*.062;const p=goosePath(g.s,g.m);if(!p){geese.splice(i,1);continue;}g.x=p.x;g.y=p.y+(g.gone?0:0);g.d=p.d;g.st=p.st;if(R()<dt*.55){g.honk=S.t;sfx('honk',.5);}
    for(const o of items)if(o.state==='loose'&&(o.kind==='person'||o.z===2)&&Math.abs(o.x-g.x)<34&&Math.abs(o.y-g.y)<40&&R()<.12){Body.setVelocity(o.body,{x:g.d*(3+R()*3),y:-3-R()*3});if(o.hat&&R()<.18){if(!g.hat){g.hat=o.hat;}else throwHat(o);if(g.hat===o.hat){hats.push({n:o.hat,x:g.x,y:g.y-70,vx:0,vy:0,a:0,va:0,room:o.room,goose:g,to:null});o.hat=null;}}}}
  for(const h of hats)if(h.goose&&!h.to){if(geese.includes(h.goose)){h.x=h.goose.x+h.goose.d*20;h.y=h.goose.y-62;h.vx=h.vy=0;h.a=0;h.room=h.y<L.rooms[0].f?0:h.y<L.rooms[1].f?1:2;}else h.goose=null;}
  const f=S.flood;if(!f)return;f.t+=dt;const t=f.t;f.m.open=1;
  if(f.id==='geese'){const w=Math.floor(t/(L.phone?.2:.17));while(f.n<w&&f.n<f.total){geese.push({s:0,v:(L.phone?250:395)*(.85+R()*.4),ph:R()*9,m:f.m,x:f.m.x,y:f.m.y,d:1,k:R(),z:R()});f.n++;}if(t>2&&!geese.length)f.t=Math.max(f.t,f.dur);else f.t=Math.min(f.t,f.dur-.1);}
  if(f.id==='moth'){const c=3.2;if(t<c){const k=Math.ceil(c-t);if(k!==f.c){f.c=k;sfx('ping');ui.say(k>3?SAY.moth:k+'…');}}else{if(f.phase==='ready'){f.phase='run';ui.say('Flap! Press your colour, fast.');}
      for(const m of f.moths){if(!m.hum&&f.phase==='run'&&R()<dt*(3.3+m.i%3*.35)){m.v+=.05;}m.v*=Math.pow(.12,dt);if(f.phase==='run')m.x=Math.min(1,m.x+m.v*dt*1.5);m.y=lerp(m.y,Math.sin(S.t*9+m.i*2)*3-m.v*20,.3);if(m.x>=1&&f.phase==='run'){f.phase='won';f.win=m;f.wt=t;ui.say(m.n+(m.hum?' wins. Your moth, your round.':' wins, ridden by nobody. The house thanks you.'));sfx('honk');for(let i=0;i<4;i++)puff(L.bar.b-40,L.bar.y+20,8,[TOM,YOL,PNK,PAP][i]);}}
      if(f.phase==='won')f.dur=f.wt+3.4;else f.dur=t+4;}}
  if(f.id==='lobster'){const r=L.rooms[0];f.flip=Math.max(0,f.flip-dt*4);for(const b of f.balls){b.vx+=Math.sin(S.th)*1100*dt;b.vy+=850*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.vx*dt*.06;if(b.y>r.f-14){b.y=r.f-14;b.vy=-Math.abs(b.vy)*.72-(f.flip>.4?520:R()<.02?600:0);if(f.flip>.4)f.votes+=5;}if(b.y<r.t+16){b.y=r.t+16;b.vy=Math.abs(b.vy)*.8;}if(b.x<r.a+16){b.x=r.a+16;b.vx=Math.abs(b.vx);}if(b.x>r.b-4){b.x=r.b-4;b.vx=-Math.abs(b.vx);}
      for(const u of f.bump){const dx=b.x-u.x,dy=b.y-u.y,d=Math.hypot(dx,dy);if(d<u.r+14&&t>.6){const k=560+R()*160;b.vx=dx/d*k;b.vy=dy/d*k-60;b.x=u.x+dx/d*(u.r+15);b.y=u.y+dy/d*(u.r+15);u.h=1;f.votes+=100;sfx('ping');ui.say('Votes counted: '+f.votes.toLocaleString('en-GB')+'. Turnout: four balls.');}}
      if(Math.random()<.02){for(const o of items)if(o.state==='loose'&&o.room===0&&o.kind==='person'&&Math.abs(o.x-b.x)<30){Body.setVelocity(o.body,{x:b.vx*.012,y:-5});}}}
    for(const u of f.bump)u.h=Math.max(0,u.h-dt*4);}
  if(f.id==='bus'){const dir=f.leg===1?-1:1,r=L.rooms[Math.min(f.leg,2)],w=L.phone?300:340,sp=L.phone?430:690;if(f.st==null){f.st=1;f.x=dir>0?L.x0-w*.7:L.x1+w*.7;}f.x+=dir*sp*dt;f.dir=dir;f.y=r.f;
    for(const o of items)if(o.state==='loose'&&o.room===f.leg&&Math.abs(o.x-f.x)<w*.42){if(o.kind==='person'&&f.on.length<6){takeOut(o);o.state='aboard';f.on.push(o);sfx('honk',.4);}else if(o.z===2||o.kind==='person')Body.setVelocity(o.body,{x:dir*(8+R()*4),y:-6-R()*5});else if(o.kind==='drink'){}else Body.setVelocity(o.body,{x:dir*4,y:-3});}
    if((dir>0&&f.x>L.x1+w*.7)||(dir<0&&f.x<L.x0-w*.7)){f.on.forEach(dropOff);f.on=[];f.leg++;f.st=null;if(f.leg>2)f.t=f.dur;else{sfx('bus');}}else f.t=Math.min(f.t,f.dur-.05);}
  if(f.id==='judge'){if(t>f.next&&f.n<8){const r=f.n<6?(f.n/2)|0:-1;f.blows.push({r,s:f.n%2?1:-1,t:0,w:['Order!','Overruled!','Sustained!','Guilty!','More order!','Fury!','Recess!','And stay down!'][f.n]});f.n++;f.next=t+(f.n===6?1.1:.95);}
    for(const b of f.blows){const was=b.t;b.t+=dt;if(was<.42&&b.t>=.42){sfx('gavel',1);S.shake=RM?0:12;const rs=b.r<0?[0,1,2]:[b.r];for(const r of rs)toss(r,b.r<0?11:9.5);S.kick+=b.s*(RM?0:18);}}}
  if(f.id==='dentist'){const T=1.15,k=Math.floor((t-.9)/T),q=((t-.9)/T)%1;f.up=sm(t/.8)*(t>f.dur-1?sm((f.dur-t)/1):1);f.jaw=t<.9?0:Math.pow(Math.max(0,Math.sin(q*Math.PI)),3);if(k!==f.k2&&k>=0){f.k2=k;f.done=0;}if(!f.done&&q>.45&&t>.9){f.done=1;sfx('chomp',1);S.shake=RM?0:7;toss(-1,8.5);for(const r of L.rooms)puff(lerp(L.x0,L.x1,R()),r.f-60,5,'#fff');}}
  if(f.t>=f.dur)endFlood();
}
function flap(i){const f=S.flood;if(!f||f.id!=='moth'||f.phase!=='run')return;const m=f.moths[i];m.hum=1;m.v=Math.min(.5,m.v+.062);sfx('flap');}
function flipClaws(){const f=S.flood;if(f&&f.id==='lobster'){f.flip=1;sfx('clank',.5);return true;}}
/* the paint that comes out of the machine */
function floodPaint(g){
  const f=S.flood||S.last;if(!f)return;let r;const far=Math.hypot(L.W,-L.roofY)*1.02;
  if(S.flood)r=far*sm(f.t/1.5)**1.15;else{const q=(S.t-f.out)/.9;if(q>=1){S.last=null;return;}r=far*Math.pow(1-sm(q),1.3);}
  if(r<4)return;const T=S.t,{x,y}=f.o;g.save();
  const all=new Path2D();for(const i of[0,1,2])all.addPath(L['clip'+i]);g.clip(all);
  const p=new Path2D(),n=46;for(let i=0;i<=n;i++){const a=i/n*TAU,k=r+Math.sin(a*9+T*3)*22+Math.sin(a*5-T*2)*18;const X=x+Math.cos(a)*k,Y=y+Math.sin(a)*k*.92;i?p.lineTo(X,Y):p.moveTo(X,Y);}p.closePath();
  g.save();g.clip(p);
  const {x0,x1,W}=L,top=L.rooms[0].t,H=-top;
  if(f.id==='geese'){g.fillStyle='#2F5BEA';g.fillRect(x0,top,W,H);const st=92,o=(T*110)%(st*2);for(let i=Math.ceil(far/st/2);i>=0;i--){const R1=i*st*2+o;g.fillStyle='#1E47D2';g.beginPath();g.arc(x,y+60,R1+st,0,TAU);g.fill();g.fillStyle='#4F78FF';g.beginPath();g.arc(x,y+60,R1+16,0,TAU);g.fill();g.fillStyle='#2F5BEA';g.beginPath();g.arc(x,y+60,R1,0,TAU);g.fill();}}
  if(f.id==='moth'){g.fillStyle=YOL;g.fillRect(x0,top,W,H);g.fillStyle='#FFDC78';const lx=L.bar.b,ly=L.bar.y-30;for(let i=0;i<22;i++){const a=i/22*TAU+T*.12;g.beginPath();g.moveTo(lx,ly);g.lineTo(lx+Math.cos(a)*2000,ly+Math.sin(a)*2000);g.lineTo(lx+Math.cos(a+.15)*2000,ly+Math.sin(a+.15)*2000);g.fill();}}
  if(f.id==='lobster'){g.fillStyle='#2F5BEA';g.fillRect(x0,top,W,H);for(let yy=top+20,q=0;yy<0;yy+=34,q++){g.fillStyle=q%2?'#4F78FF':'#2450E0';g.beginPath();g.moveTo(x0-60,yy+40);for(let xx=x0-60;xx<x1+60;xx+=58){const o=Math.sin(T*1.6+q)*16+(q%2)*29;g.quadraticCurveTo(xx+29+o,yy-20,xx+58+o,yy+6);}g.lineTo(x1+60,yy+40);g.fill();}}
  if(f.id==='bus'){g.fillStyle='#2F5BEA';g.fillRect(x0,top,W,H);for(let i=0;i<3;i++){const rr=L.rooms[i],o=((T*(i%2?1:-1)*330)%150+150)%150;for(let xx=x0-150+o,q=0;xx<x1+150;xx+=75,q++){const h=70+((q*53+i*31)%70);g.fillStyle='#1E40C8';g.fillRect(xx,rr.f-20-h,62,h);g.fillStyle=YOL;for(let a=0;a<3;a++)for(let b=0;b<3;b++)if((q+a*2+b)%3)g.fillRect(xx+9+a*17,rr.f-12-h+b*20,9,11);}g.fillStyle=YOL;g.beginPath();g.arc(lerp(x0,x1,.8-i*.3),rr.t+44,22,0,TAU);g.fill();g.fillStyle='#5A6079';g.fillRect(x0,rr.f-24,W,24);g.fillStyle=PAP;for(let xx=x0-90+o*.6;xx<x1;xx+=90)g.fillRect(xx,rr.f-14,44,5);}}
  if(f.id==='judge'){g.fillStyle='#FF6A52';g.fillRect(x0,top,W,H);g.fillStyle=TOM;for(let i=0;i<30;i++){const a=i/30*TAU;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*2400,y+Math.sin(a)*2400);g.lineTo(x+Math.cos(a+.1)*2400,y+Math.sin(a+.1)*2400);g.fill();}}
  if(f.id==='dentist'){g.fillStyle='#FF8DBB';g.fillRect(x0,top,W,H);for(const rr of L.rooms){g.fillStyle='#B3164E';g.beginPath();g.ellipse(0,(rr.f+rr.t)/2,W*.47,(rr.f-rr.t)*.46,0,0,TAU);g.fill();g.fillStyle=PNK;g.beginPath();g.ellipse(Math.sin(T*1.3)*40,rr.f+8,W*.3,(rr.f-rr.t)*.42+Math.sin(T*3)*8,0,0,TAU);g.fill();g.strokeStyle='#E23F86';g.lineWidth=5;g.beginPath();g.moveTo(Math.sin(T*1.3)*40,rr.f-90);g.lineTo(0,rr.f);g.stroke();g.fillStyle='#FF8DBB';g.beginPath();g.ellipse(0,rr.t+14,16,34,0,0,TAU);g.fill();}}
  g.restore();g.strokeStyle=INK;g.lineWidth=5;g.stroke(p);g.restore();
}
function tooth(g,x,y,w,h,dn,col){g.beginPath();const s=dn?1:-1;g.moveTo(x-w/2,y);g.lineTo(x-w/2+1,y+s*h*.72);g.quadraticCurveTo(x-w*.46,y+s*h*1.05,x-w*.22,y+s*h);g.quadraticCurveTo(x,y+s*h*.86,x+w*.22,y+s*h);g.quadraticCurveTo(x+w*.46,y+s*h*1.05,x+w/2-1,y+s*h*.72);g.lineTo(x+w/2,y);g.closePath();g.fillStyle=col;g.fill();g.strokeStyle=INK;g.lineWidth=3.2;g.stroke();g.fillStyle='rgba(40,10,110,.13)';g.fillRect(x+w*.28,y+(dn?0:-h*.75),w*.18,h*.75);}
function floodFront(g){
  const f=S.flood;if(!f)return;
  if(f.id==='dentist'){for(const r of L.rooms){const w=L.phone?64:78,H=r.f-r.t,n=Math.floor(L.W/w),W=L.W/n,u=f.up*(H*.16+f.jaw*H*.20);g.save();g.beginPath();g.rect(L.x0,r.t,L.W,H);g.clip();for(let i=0;i<n;i++){const x=L.x0+W*(i+.5);tooth(g,x,r.t-6,W-2,u*(1+((i*7)%5)*.04)+6,1,i===3?YOL:'#fff');tooth(g,x,r.f+6,W-2,u*.92*(1+((i*5)%4)*.05)+6,0,i===n-4?YOL:'#fff');}g.restore();}}
  if(f.id==='judge')for(const b of f.blows)if(b.t<1.15)for(const ri of b.r<0?[0,1,2]:[b.r]){const r=L.rooms[ri],H=r.f-r.t,q=b.t;let a=q<.26?lerp(.2,-.75,sm(q/.26)):q<.42?lerp(-.75,1.5708,((q-.26)/.16)**2):q<.8?1.5708-Math.sin((q-.42)/.38*Math.PI)*.18:lerp(1.5708,-.9,sm((q-.8)/.35));const px=b.s<0?L.x0+(L.phone?70:190):L.x1-(L.phone?70:190),k=(L.phone?1.35:1.6);
      g.save();g.beginPath();g.rect(L.x0,r.t,L.W,H);g.clip();g.translate(px,r.f-42*k);g.scale(-b.s*k,k);g.rotate(a-Math.PI/2);put(g,BIG.gavel);g.restore();
      if(q>.42&&q<1.1)burst(g,px-b.s*(L.phone?150:330),r.t+H*.36,b.w,sm((q-.42)/.08)*(L.phone?.8:1.15),[YOL,PAP,PIS][ri%3]);}
  if(f.id==='bus'&&f.st){const r=L.rooms[Math.min(f.leg,2)];g.save();g.beginPath();g.rect(L.x0,r.t,L.W,r.f-r.t);g.clip();g.translate(f.x,r.f+Math.sin(S.t*31)*1.6);const k=L.phone?1:1.1;g.scale(k,k);put(g,f.dir>0?BIG.bus:BIG.busL);g.scale(f.dir,1);
      f.on.forEach((p,i)=>{g.save();g.beginPath();g.rect(-132+i*39,-152,33,44);g.clip();g.translate(-115+i*39,-118);g.scale(.62,.62);g.translate(0,114);drawPerson(g,p,{panic:1,lean:0,ph:0,lx:1,ly:0,sw:0},S.t);g.restore();});
      for(const x of[-88,84]){g.save();g.translate(x,-19);g.rotate(S.t*16);put(g,BIG.wheel);g.restore();}g.restore();}
  if(f.id==='lobster'){const r=L.rooms[0],cx=(r.a+r.b)/2,q=sm(f.t/.9);g.save();g.beginPath();g.rect(L.x0,r.t,L.W,r.f-r.t);g.clip();g.translate(cx,r.f-56+(1-sm((f.t-.3)/.7))*240+Math.sin(S.t*3)*4);g.rotate(Math.sin(S.t*2.2)*.05);const ms=L.phone?1.15:1;g.scale(ms,ms);put(g,BIG.mayor);g.restore();
    for(const u of f.bump){g.save();g.translate(u.x,u.y);const s=sm((f.t-.4)/.4)*(1+u.h*.28);g.scale(s,s);put(g,BIG.bump);g.restore();}
    for(const s of[-1,1]){g.save();g.translate(cx+s*(L.phone?120:190),r.f-6);g.scale(s*q,q);g.rotate(-.12-f.flip*.75);put(g,BIG.claw);g.restore();}
    for(const b of f.balls){g.save();g.translate(b.x,b.y);g.rotate(b.a);put(g,BIG.ball);g.restore();}}
  if(f.id==='moth'){const {a,b,y}=L.bar,h=L.rooms[1].f-y,q=sm(f.t/.8),lh=(h-4)/4;g.save();g.beginPath();g.rect(a-8,y-60,(b-a+16)*q,h+60);g.clip();
      f.moths.forEach((m,i)=>{g.fillStyle=i%2?'#7DB24A':'#92C75C';g.fillRect(a,y+2+i*lh,b-a,lh);g.fillStyle='rgba(255,255,255,.7)';g.fillRect(a,y+1+i*lh,b-a,1.6);});
      for(let i=0;i<2;i++)for(let k=0;k<Math.floor(h/7);k++){g.fillStyle=(i+k)%2?INK:PAP;g.fillRect(b-48+i*7,y+2+k*7,7,7);}g.fillStyle=PAP;g.fillRect(a+44,y+2,3,h-4);
      g.strokeStyle=INK;g.lineWidth=3.2;g.strokeRect(a,y,b-a,h);g.restore();
      // the lamp they all want
      g.save();g.translate(b-14,y+h/2);put(g,BIG.flame);g.restore();
      f.moths.forEach((m,i)=>{const X=lerp(a+30,b-52,m.x),Y=y+2+(i+.5)*lh+m.y;g.save();g.translate(X,Y);const fl=Math.abs(Math.sin(S.t*(9+m.v*60)+i));const s=(L.phone?1.15:1.4)*q;g.scale(s,s);for(const k of[-1,1]){g.save();g.rotate(k*.12);g.scale(1,k*(.35+fl*.75));g.fillStyle=m.c;g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.moveTo(2,0);g.bezierCurveTo(8,14,-10,24,-18,15);g.bezierCurveTo(-24,9,-14,2,-4,0);g.fill();g.stroke();g.fillStyle=INK;g.beginPath();g.arc(-9,11,2.6,0,TAU);g.fill();g.restore();}
        g.fillStyle='#8A4B2D';g.strokeStyle=INK;g.lineWidth=2;g.beginPath();g.ellipse(-2,0,12,4.6,0,0,TAU);g.fill();g.stroke();g.beginPath();g.moveTo(9,-2);g.quadraticCurveTo(16,-8,20,-6);g.moveTo(9,2);g.quadraticCurveTo(16,8,20,6);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(7,-1.5,2.7,0,TAU);g.fill();g.stroke();g.restore();
        if(f.win===m)burst(g,Math.min(X-40,b-130),y-46,m.n+'!',L.phone?.8:1,PAP);});}
}
function burst(g,x,y,t,s,col){g.save();g.translate(x,y);g.scale(s,s);g.rotate(-.06);g.font=`400 34px ${DISP}`;const w=g.measureText(t).width/2+26;g.beginPath();const n=18;for(let i=0;i<n*2;i++){const a=i/(n*2)*TAU,k=i%2?1:1.32;const X=Math.cos(a)*w*k,Y=Math.sin(a)*34*k*1.05;i?g.lineTo(X,Y):g.moveTo(X,Y);}g.closePath();g.fillStyle=col;g.fill();g.lineWidth=4;g.strokeStyle=INK;g.lineJoin='round';g.stroke();g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';g.fillText(t,0,2);g.restore();}
const BIG={};
function makeBig(){
  BIG.gavel=sprite(290,170,20,85,()=>{form(box(-6,-9,190,18,6),'#8A4B2D',{sh:5,lw:3});form(box(150,-62,72,124,10),'#C9722F',{sh:14,hi:5,lw:3.6});form(box(144,-44,84,14,4),YOL,{sh:4,lw:2.6});form(box(144,30,84,14,4),YOL,{sh:4,lw:2.6});},9);
  for(const m of[1,-1])BIG[m>0?'bus':'busL']=sprite(380,210,190,196,()=>{c.save();c.scale(m,1);form(poly([[-168,-20],[-168,-168],[150,-168],[172,-96],[172,-20]],14),PNK,{sh:12*m,hi:4,lw:3.8});flat(box(-166,-92,336,13,1),PAP);for(let i=0;i<6;i++){form(box(-132+i*39,-152,33,44,6),'#BFE6F2',{sh:0,lw:2.6});}form(poly([[108,-152],[142,-152],[162,-100],[108,-100]],6),'#BFE6F2',{sh:0,lw:3});at(133,-112,0,()=>{form(curve([[-11,14],[-9,-6],[0,-14],[9,-6],[11,14]]),'#fff',{sh:0,lw:2});flat(poly([[6,-6],[20,-2],[7,2]],1),'#F58A1F');flat(ell(3,-6,1.8),INK);form(box(-10,-20,20,8,3),COB,{sh:0,lw:1.7});});
    form(box(-92,-190,180,26,5),INK,{sh:0,lw:2});form(ell(166,-44,9,11),YOL,{sh:0,lw:2.6});form(box(-172,-28,346,12,4),INK,{sh:0,lw:1});c.restore();word('N40 HOME-ISH',-2*m,-176,19,YOL);word('Night Bus',-24*m,-52,34,PAP,{st:6});},11);
  BIG.mayor=sprite(280,300,140,190,()=>lobster(2.1),18);
  BIG.wheel=sprite(56,56,28,28,()=>{form(ell(0,0,22),INK,{sh:0,lw:2});form(ell(0,0,11),PAP,{sh:0,lw:2});for(let i=0;i<5;i++){const a=i/5*TAU;flat(ell(Math.cos(a)*6.4,Math.sin(a)*6.4,1.7),INK);}},12);
  BIG.bump=sprite(80,80,40,40,()=>{const p=[];for(let i=0;i<24;i++){const a=i/24*TAU,k=i%2?31:25;p.push([Math.cos(a)*k,Math.sin(a)*k]);}form(poly(p,1),TOM,{sh:5,lw:2.8});form(ell(0,0,18),PAP,{sh:3,lw:2.4});word('Vote',0,1,12.5,INK);},13);
  BIG.claw=sprite(170,110,150,70,()=>{form(box(-132,-10,128,22,10),TOM,{sh:6,lw:3.2});at(-128,0,-1.2,()=>{form(curve([[-20,8],[-28,-22],[-8,-44],[-2,-20],[14,-42],[26,-14],[14,12]]),TOM,{sh:7,lw:3.2});});form(ell(-6,0,12),YOL,{sh:4,lw:2.6});},14);
  BIG.ball=sprite(44,44,22,22,()=>steel(15),15);
  BIG.flame=sprite(70,150,35,75,()=>{form(ell(0,0,21,25),'#FFF3B8',{sh:0,lw:3});flat(ell(-3,-2,12,15),'#fff');form(box(-11,22,22,16,3),'#8E93A8',{sh:3,lw:2.4});for(let i=0;i<10;i++){const a=i/10*TAU;if(Math.sin(a)>.7)continue;inkl(line(Math.cos(a)*29,Math.sin(a)*33,Math.cos(a)*38,Math.sin(a)*43),3,TOM);}},16);
  BIG.steel=sprite(60,60,30,30,()=>steel(L.phone?17:16),17);
}
function steel(r){form(ell(0,0,r),'#AEB9CE',{sh:r*.42,k:.34,lw:2.8});flat(ell(-r*.36,-r*.4,r*.3,r*.2,-.6),'#fff');flat(ell(r*.3,r*.42,r*.3,r*.12,-.5),'rgba(255,92,160,.75)');}
