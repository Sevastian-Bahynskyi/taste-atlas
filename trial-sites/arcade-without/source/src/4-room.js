const WALL=26;let LAY;
function makeLayout(tall){
  const o=tall?{tall:1,W:1000,H:1650,OW:130,LAND:30,RUN:220,lv:[{y:30,h:340,k:'arcade',open:1},{y:400,h:340,k:'arcade',open:-1},{y:770,h:410,k:'bar',open:1},{y:1210,h:400,k:'party',open:0}]}
    :{tall:0,W:2400,H:1350,OW:230,LAND:60,RUN:430,lv:[{y:30,h:400,k:'arcade',open:1},{y:460,h:410,k:'bar',open:-1},{y:900,h:400,k:'party',open:0}]};
  const W=o.W;o.lv.forEach((l,i)=>{l.i=i;l.fy=l.y+l.h;if(l.open>0){l.ox=[W-WALL-o.LAND-o.OW,W-WALL-o.LAND];l.xt=l.ox[1];l.xb=l.xt-o.RUN}else if(l.open<0){l.ox=[WALL+o.LAND,WALL+o.LAND+o.OW];l.xt=l.ox[0];l.xb=l.xt+o.RUN}});
  o.barL=o.lv.findIndex(l=>l.k=='bar');o.partyL=o.lv.length-1;
  o.cnt=tall?{x0:286,x1:792,h:112}:{x0:500,x1:1890,h:130};
  o.shelves=tall?[[330,560,92],[600,800,92],[330,560,176],[620,800,176]]:[[560,960,88],[1230,1760,88],[560,960,172],[1230,1760,172]];
  o.doorX=tall?100:2262;return o}
function brick(c,x,y,w,h,k,k2,bw=34,bh=15){c.fillStyle=k;c.fillRect(x,y,w,h);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();let r=0;for(let j=y;j<y+h;j+=bh,r++){for(let i=x-(r%2?bw/2:0);i<x+w;i+=bw){if(h2(i,j)<.16){c.fillStyle=k2;c.fillRect(i,j,bw,bh)}}L(c,[[x,j+J(x,j,1)],[x+w,j+J(j,x,1)]],1.8);for(let i=x+(r%2?bw/2:bw);i<x+w;i+=bw)L(c,[[i+J(i,j,1.5),j],[i+J(j,i,1.5),j+bh]],1.8)}c.restore()}
function win(c,x,y,w,h,v){R(c,C.white,x-9,y-9,w+18,h+18,0,4);R(c,C.sky,x,y,w,h,0,4,0);c.save();c.beginPath();c.rect(x+2,y+2,w-4,h-4);c.clip();
  E(c,C.white,x+w*.3,y+h*.35,w*.22,h*.09,0);E(c,C.white,x+w*.45,y+h*.3,w*.16,h*.1,0);
  if(v==1){E(c,C.steel,x+w*.7,y+h-8,24,17);E(c,C.steel,x+w*.7+18,y+h-28,11,11);G(c,C.yolkD,[[x+w*.7+27,y+h-30],[x+w*.7+40,y+h-25],[x+w*.7+27,y+h-22]],2.5);E(c,C.ink,x+w*.7+20,y+h-30,2.4,2.4,0);R(c,C.ink,x+w*.7+9,y+h-50,18,11,0,2);R(c,C.ink,x+w*.7+2,y+h-41,32,4,0,1)}
  if(v==2){for(let i=0;i<3;i++){c.save();c.translate(x+22+i*34,y+h+8+(i%2)*10);c.scale(.6,.6);goose(c,{});c.restore()}}
  if(v==3){c.save();c.translate(x+w*.5,y+h-4);E(c,SK[3],0,0,24,26);E(c,C.white,-9,-6,6,6,2.5);E(c,C.white,9,-6,6,6,2.5);E(c,C.ink,-9,-5,3,3,0);E(c,C.ink,9,-5,3,3,0);R(c,C.cob,-26,-24,52,10,4,3);c.restore();for(const s of[-1,1])E(c,SK[3],x+w*.5+s*26,y+h-4,8,7,3)}
  if(v==4){fish(c,x+w*.5,y+h*.62,.9)}
  c.restore();L(c,[[x+w/2,y],[x+w/2,y+h]],7);L(c,[[x+w/2,y],[x+w/2,y+h]],3,C.white);L(c,[[x,y+h/2],[x+w,y+h/2]],7);L(c,[[x,y+h/2],[x+w,y+h/2]],3,C.white);R(c,C.white,x-16,y+h+7,w+32,11,0,4)}
function poster(c,x,y,w,h,k,ls,rot=0){c.save();c.translate(x,y);c.rotate(rot);R(c,k,-w/2,-h/2,w,h,0,3.5);let yy=-h/2+4;for(const[s,z,col,wt]of ls){yy+=z*.98;T(c,s,0,yy,z,col||C.ink,'center',{max:w-10,w:wt||900})}E(c,C.tom,0,-h/2+4,3.5,3.5,1.5);c.restore()}
function bunting(c,x0,x1,y,sag,n){const f=t=>[lerp(x0,x1,t),y+sag*4*t*(1-t)];const p=[];for(let i=0;i<=10;i++)p.push(f(i/10));for(let i=0;i<n;i++){const[a,b]=f((i+.12)/n),[d,e]=f((i+.88)/n);G(c,[C.tom,C.white,C.cob,C.yolk,C.pis][i%5],[[a,b],[d,e],[(a+d)/2,(b+e)/2+30]],3)}L(c,p,3.5)}
function stairs(c,l,n){const s=l.open,x0=l.xb,x1=l.xt,y0=n.fy,y1=l.fy,k=Math.round(abs(y1-y0)/28),dx=(x1-x0)/k,dy=(y1-y0)/k;
  const tri=[[x0,y0]];for(let i=0;i<k;i++){tri.push([x0+dx*i,y0+dy*(i+1)]);tri.push([x0+dx*(i+1),y0+dy*(i+1)])}tri.push([x1+s*l._land,y1],[x1+s*l._land,y0]);
  S(c,n.k=='bar'?C.pinkD:C.cob,c=>{tri.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0],p[1]));c.closePath()},5,0);
  c.save();c.beginPath();tri.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0],p[1]));c.clip();for(let i=0;i<k;i++)R(c,C.yolk,min(x0+dx*i,x0+dx*(i+1))-3,y0+dy*(i+1)-1,abs(dx)+6,10,0,3,0);c.restore();
  // cupboard under the stairs
  const wx=x1-s*(LAY.tall?40:86),hh=LAY.tall?130:168;R(c,C.yolkL,wx-40,y0-hh,80,hh,0,5);R(c,C.cream,wx-26,y0-hh+16,52,34,0,3.5);
  if(n.k=='bar'){E(c,C.ink,wx-10,y0-hh+33,4,5,0);E(c,C.ink,wx+9,y0-hh+33,4,5,0);T(c,'NOBODY',wx,y0-hh+78,18);T(c,'IN HERE',wx,y0-hh+96,18)}
  else if(n.k=='party'){T(c,'SHH',wx,y0-hh+40,22,C.tom);T(c,'MOLE',wx,y0-hh+76,20);T(c,'SLEEPING',wx,y0-hh+94,16)}
  else{T(c,'MORE',wx,y0-hh+40,20);T(c,'STAIRS',wx,y0-hh+76,19);T(c,'(spare)',wx,y0-hh+94,15,C.ink,'center',{w:400})}
  E(c,C.steel,wx+30,y0-52,4,4,2.5);
  {const g=(d,h)=>[x0+s*d,y0-h],big=!LAY.tall,brl=(d,h,k,t)=>{const[x,y]=g(d,h);S(c,k,c=>{c.moveTo(x-25,y-62);c.quadraticCurveTo(x-38,y-31,x-25,y);c.lineTo(x+25,y);c.quadraticCurveTo(x+38,y-31,x+25,y-62);c.closePath()},4);for(const q of[-50,-12])L(c,[[x-29,y+q],[x+29,y+q]],4);T(c,t,x,y-24,18,C.ink,'center',{max:50})};
   if(big){
    if(n.k=='bar'){brl(140,0,C.yolkD,'SOUP');brl(212,0,C.pis,'BEES');brl(186,64,C.pinkL,'SOUP');const[x,y]=g(352,196);R(c,C.white,x-52,y-62,104,58,2,4);T(c,'IN CASE OF',x,y-40,16);T(c,'EMERGENCY',x,y-24,16,C.tom);T(c,'be elsewhere',x,y-9,13,C.ink,'center',{w:400});R(c,C.cobL,x-26,y-154,52,70,3,4);E(c,SK[3],x,y-104,15,17,3);L(c,[[x-8,y-106],[x-3,y-104]],2.5);L(c,[[x+3,y-104],[x+8,y-106]],2.5);R(c,C.ink,x-16,y-126,32,9,2,0)}
    else{const[x,y]=g(196,0);R(c,C.yolkD,x-70,y-40,130,30,3,4);R(c,C.yolkD,x+52,y-78,10,78,2,4);R(c,C.yolkD,x-76,y-56,10,56,2,4);R(c,C.white,x+8,y-58,44,20,8,3);S(c,C.ink,c=>{c.moveTo(x+4,y-40);c.quadraticCurveTo(x+4,y-72,x+30,y-72);c.quadraticCurveTo(x+52,y-70,x+50,y-40);c.closePath()},3);E(c,C.pink,x+50,y-56,6,5,2.5);L(c,[[x+30,y-60],[x+35,y-57],[x+40,y-60]],2.5,C.white);S(c,C.pis,c=>{c.moveTo(x-68,y-40);c.quadraticCurveTo(x-60,y-70,x-20,y-64);c.quadraticCurveTo(x+16,y-68,x+14,y-38);c.closePath()},4);for(const q of[-50,-28,-6])E(c,C.white,x+q,y-50,4,4,0);T(c,'z',x+72,y-84,24,C.white);T(c,'z',x+88,y-106,32,C.white);
      const[a,b]=g(350,196);R(c,C.yolk,a-34,b-58,68,54,3,4);T(c,'BEST',a,b-38,15);T(c,'DIGGER',a,b-22,17,C.tom);T(c,'2nd place',a,b-9,11,C.ink,'center',{w:400});R(c,C.white,a-40,b-146,80,64,3,4);L(c,[[a-32,b-96],[a-12,b-122],[a+6,b-104],[a+30,b-134]],4,C.tom);T(c,'HOLES',a,b-130,13,C.ink,'center')}
   }else{const[x,y]=g(108,0);if(n.k=='arcade'){R(c,C.yolkD,x-24,y-44,48,44,2,4);T(c,'GEESE',x,y-24,13);T(c,'(spare)',x,y-11,10,C.ink,'center',{w:400})}else brl(112,0,n.k=='bar'?C.yolkD:C.pis,n.k=='bar'?'SOUP':'BEES')}}
  for(let i=1;i<k;i+=3)L(c,[[x0+dx*i,y0+dy*(i+1)],[x0+dx*i,y0+dy*(i+1)-62]],5);
  L(c,[[x0-dx*.4,y0-58],[lerp(x0,x1,.5),lerp(y0,y1,.5)-66],[x1-dx*2,y1-6]],11);L(c,[[x0-dx*.4,y0-58],[lerp(x0,x1,.5),lerp(y0,y1,.5)-66],[x1-dx*2,y1-6]],5,C.pis);E(c,C.pis,x0-dx*.4,y0-60,9,9)}
function mouseBar(c,x,y){ // tiny copy of the place behind the skirting
  S(c,C.ink,c=>{c.moveTo(x-52,y);c.lineTo(x-52,y-34);c.quadraticCurveTo(x-50,y-66,x,y-68);c.quadraticCurveTo(x+50,y-66,x+52,y-34);c.lineTo(x+52,y);c.closePath()},4,0);
  S(c,C.yolkL,c=>{c.moveTo(x-46,y-3);c.lineTo(x-46,y-34);c.quadraticCurveTo(x-44,y-60,x,y-62);c.quadraticCurveTo(x+44,y-60,x+46,y-34);c.lineTo(x+46,y-3);c.closePath()},0,0);
  T(c,'HALF TILT',x,y-44,13,C.tom);R(c,C.tom,x-34,y-20,68,16,0,2.5);for(let i=0;i<4;i++){const q=x-26+i*17;E(c,C.steel,q,y-26,6,7,2);E(c,C.pinkL,q-5,y-32,3.5,3.5,1.5);E(c,C.pinkL,q+5,y-32,3.5,3.5,1.5);E(c,C.ink,q-2,y-27,1,1,0);E(c,C.ink,q+2,y-27,1,1,0)}for(let i=0;i<3;i++)R(c,C.yolk,x-20+i*17,y-24,4,6,0,1.5)}
function bakeBack(c){
  const o=LAY,W=o.W,H=o.H;
  R(c,C.tomD,0,0,W,H,0,0,0);
  o.lv.forEach((l,i)=>{l._land=o.LAND;const x=WALL,w=W-2*WALL,y=l.y,h=l.h,fy=l.fy;
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
    if(l.k=='arcade'){c.fillStyle=C.yolk;c.fillRect(x,y,w,h);for(let q=x+20;q<x+w;q+=74)for(let j=0;j<4;j++){const px=q+(j%2)*37,py=y+34+j*66;star(c,px,py,8,j%2?C.yolkL:C.white,0)}
      R(c,C.tom,x-6,fy-104,w+12,110,0,4);for(let q=x+16;q<x+w;q+=44)R(c,C.tomD,q,fy-88,30,66,0,2.5,0);R(c,C.cream,x-6,fy-112,w+12,13,0,4);
      R(c,C.steel,x-6,y+8,w+12,34,0,4);for(let q=x+70;q<x+w;q+=150){L(c,[[q,y+8],[q,y+42]],3);L(c,[[q+5,y+8],[q+5,y+42]],3)}
      const g=x+w*(o.tall?.47:.557);R(c,C.ink,g,y+13,64,23,0,3,0);for(const q of[18,44]){E(c,C.white,g+q,y+24,7,7,0);E(c,C.ink,g+q+2,y+25,3,3,0)}
      if(!o.tall){bunting(c,x,540,y+46,20,9);bunting(c,540,1240,y+46,20,12);bunting(c,1240,2084,y+46,20,14)}else bunting(c,x,W-x,y+46,18,14)}
    if(l.k=='bar'){c.fillStyle=C.pis;c.fillRect(x,y,w,h);for(let q=x;q<x+w;q+=52){c.fillStyle=C.pisL;c.fillRect(q,y,24,h);L(c,[[q+38,y],[q+38,y+h]],2,C.pisD)}
      R(c,C.cob,x-6,fy-96,w+12,100,0,4);for(let q=x+14;q<x+w;q+=70)R(c,C.cobD,q,fy-82,52,60,4,2.5,0);R(c,C.cream,x-6,fy-104,w+12,12,0,4)}
    if(l.k=='party'){c.fillStyle=C.pinkL;c.fillRect(x,y,w,h);for(let q=x+10,k=0;q<x+w;q+=78,k++)for(let j=0;j<5;j++){const px=q+(j%2)*39,py=y+26+j*62;if((k+j)%3)E(c,C.pink,px,py,9,9,0);else{E(c,C.white,px,py,13,8,0);E(c,C.white,px+10,py-10,5,6,0)}}
      R(c,C.pis,x-6,fy-90,w+12,96,0,4);for(let q=x+20;q<x+w;q+=36)L(c,[[q,fy-86],[q,fy-14]],2.5,C.pisD);R(c,C.white,x-6,fy-98,w+12,12,0,4)}
    c.fillStyle='rgba(33,26,77,.10)';c.fillRect(x,y,w,12);
    R(c,l.k=='bar'?C.cream:l.k=='party'?C.tom:C.cobL,x-6,fy-14,w+12,20,0,4);
    c.restore()});
  // fixed scenery
  const A=o.lv[0],B=o.lv[o.barL],P=o.lv[o.partyL];
  if(!o.tall){
    win(c,2110,150,100,120,2);poster(c,240,300,70,100,C.pis,[['MOTHS',19],['MUST BE',13],['THIS',13],['TALL',26,C.tom],['|',20]],-.05);
    const px=[540,840,1140,1440,1740];poster(c,px[0],250,66,96,C.white,[['LOST',22,C.tom],['one floor',14,,400],['if found',13,,400],['stay there',14,,400]],.04);poster(c,px[1],268,66,84,C.cobL,[['WET',24],['PAINT',22],['(1987)',15,,400]],-.05);poster(c,px[2],250,68,96,C.pink,[['HAVE YOU',15,C.white],['SEEN',18,C.white],['YOUR',18,C.white],['HAT?',28,C.yolk]],.05);poster(c,px[3],262,66,84,C.white,[['YOU ARE',15],['HERE',25,C.tom],['(briefly)',15,,400]],-.04);poster(c,px[4],250,66,92,C.pis,[['GEESE',21],['EAT',19],['FREE',25,C.tom],['they insist',12,,400]],.05);
  }else{const M=o.lv[1];win(c,60,M.y+90,90,104,1);poster(c,436,M.y+190,46,76,C.white,[['LOST',16,C.tom],['one floor',10,,400],['stay',11,,400]],.05)}
  // bar back
  const bx=o.tall?[330,560]:[560,960];
  if(!o.tall){R(c,C.yolkD,520,B.y+2,1290,18,0,4)}
  for(const[a,b,d]of o.shelves){R(c,C.yolkD,a-12,B.y+d,b-a+24,12,0,4);for(const q of[a+6,b-6])G(c,C.yolkD,[[q-7,B.y+d+12],[q+7,B.y+d+12],[q,B.y+d+28]],3)}
  if(!o.tall){const m=1095;R(c,C.yolk,m-108,B.y+20,216,190,14,5);R(c,C.cobL,m-90,B.y+36,180,160,8,4);for(const q of[-60,-20,30])L(c,[[m+q-20,B.y+170],[m+q+30,B.y+60]],6,C.white);T(c,'THE USUAL',m,B.y+72,34,C.white,'center',{out:7});T(c,'IS UNUSUAL',m,B.y+102,30,C.yolk,'center',{out:7});
    E(c,C.tom,2060,640,46,46,5);E(c,C.cream,2060,640,33,33,3.5);E(c,C.tom,2060,640,20,20,3);E(c,C.cream,2060,640,8,8,3);for(const[x,y]of[[2128,600],[2010,560],[2118,694]]){L(c,[[x,y],[x+18,y-9]],4);G(c,C.pink,[[x+14,y-10],[x+28,y-18],[x+26,y-6]],2.5)}T(c,'close enough',2066,712,19,C.ink,'center',{w:400,rot:-.05})}
  // party room
  const f=P.fy,dx=o.doorX;
  R(c,C.white,dx-72,f-268,144,268,0,5);R(c,C.tom,dx-60,f-222,120,222,0,5);R(c,C.sky,dx-44,f-206,88,74,4,4);E(c,C.white,dx-10,f-160,24,8,0);R(c,C.white,dx-56,f-260,112,32,0,3.5);T(c,'OUT, IF YOU MUST',dx,f-238,17,C.tom,'center',{max:102});R(c,C.yolk,dx-26,f-112,52,44,4,4);T(c,'40',dx,f-78,38);E(c,C.steel,dx+45,f-104,7,7);R(c,C.yolkD,dx-50,f-20,100,10,0,3);
  if(!o.tall){
    // banner
    G(c,C.white,[[600,926],[1330,922],[1324,986],[606,990]],4.5);T(c,'HAPPY',640,975,48,C.tom,'left');T(c,'40th',775,975,48,C.cobL,'left');L(c,[[768,960],[868,952]],7,C.tom);T(c,'ANOTHER TUESDAY, GERALD',884,975,46,C.cob,'left',{max:420});
    // photo booth
    R(c,C.cob,1372,f-262,190,262,6,5);R(c,C.yolk,1384,f-250,166,40,4,4);T(c,'PHOTOS OF REGRET',1467,f-223,22,C.ink,'center',{max:150});R(c,C.cream,1462,f-196,86,196,0,4);
    for(const[q,k,fk]of[[1482,SK[1],C.tom],[1506,C.white,C.yolkD],[1530,SK[0],C.pis]]){limb(c,[[q,f-60],[q,f-14]],9,k);E(c,fk,q+5,f-10,fk==C.yolkD?14:11,6)}
    S(c,C.tom,c=>{c.moveTo(1460,f-200);c.lineTo(1552,f-200);c.quadraticCurveTo(1548,f-100,1554,f-58);for(let i=0;i<5;i++)c.quadraticCurveTo(1545-i*18,f-48,1536-i*18,f-58);c.closePath()});for(const q of[1484,1508,1530])L(c,[[q,f-196],[q+2,f-62]],3,C.tomD);
    R(c,C.white,1386,f-196,58,120,2,4);for(let i=0;i<3;i++){R(c,[C.pinkL,C.pisL,C.yolkL][i],1392,f-190+i*38,46,33,0,2.5);E(c,i==1?C.white:SK[i],1415,f-172+i*38,10,11,2.5);if(i==1)G(c,C.yolkD,[[1424,f-138],[1436,f-134],[1424,f-130]],2)}
    // the loo
    R(c,C.white,1986,f-226,112,226,0,5);R(c,C.cobL,1996,f-216,92,216,0,4);R(c,C.white,2012,f-190,60,34,0,3);T(c,'LOO',2042,f-165,25);R(c,C.tom,2010,f-140,66,34,3,3);T(c,'ENGAGED',2043,f-126,14,C.white);T(c,'since 1994',2043,f-112,13,C.white,'center',{w:400});for(const q of[2026,2052])E(c,C.ink,q,f-4,14,6,0);E(c,C.steel,2076,f-96,5,5,3);
    mouseBar(c,1260,f-14);win(c,560,1070,90,96,3);
  }else mouseBar(c,206,f-14);
  // stairs
  o.lv.forEach((l,i)=>{if(l.open)stairs(c,l,o.lv[i+1])});
  // slabs, cut open
  const slab=(y,h,op)=>{const a=op?(op[0]>W/2?[[0,op[0]],[op[1],W]]:[[0,op[0]],[op[1],W]]):[[0,W]];for(const[p,q]of a){R(c,C.cream,p-(p?0:4),y,q-p+(q==W?4:0)+(p?0:4),h,0,5,0);hatch(c,p,y+3,q-p,h-6,12,C.yolkD,3,.8)}};
  o.lv.forEach((l,i)=>{if(l.open){c.fillStyle=o.lv[i+1].k=='bar'?C.pisL:o.lv[i+1].k=='party'?C.pinkL:C.yolk;c.fillRect(l.ox[0]-2,l.fy-6,l.ox[1]-l.ox[0]+4,37)}});
  slab(0,30,null);let slabN=0;
  o.lv.forEach((l,i)=>{if(i<o.lv.length-1){slab(l.fy,30,l.ox);
    const y=l.fy+15,step=o.tall?250:262;for(let q=o.tall?230:380;q<W-120;q+=step){if(l.ox&&q>l.ox[0]-60&&q<l.ox[1]+60)continue;const k=slabN++%12;R(c,C.pinkD,q-46,y-11,92,22,9,3,0);
      if(k==0){for(let m=0;m<4;m++)E(c,C.steel,q-27+m*18,y+3,7,6,2)}
      else if(k==1){E(c,C.steel,q-6,y+2,15,7,2.5);E(c,C.pinkL,q+7,y-4,4,4,2);E(c,C.ink,q+6,y+1,1.6,1.6,0);L(c,[[q-20,y+4],[q-32,y+1]],2.5)}
      else if(k==2)T(c,'nice of you to look',q,y+5,13,C.white,'center',{w:400,max:84});
      else if(k==3){L(c,[[q-36,y+4],[q-18,y-5],[q,y+4],[q+18,y-5],[q+34,y+3]],8);L(c,[[q-36,y+4],[q-18,y-5],[q,y+4],[q+18,y-5],[q+34,y+3]],4,C.pink);E(c,C.ink,q+32,y+1,1.6,1.6,0)}
      else if(k==4){for(let m=0;m<7;m++){E(c,C.ink,q-36+m*12,y+4,3.4,2.6,0);R(c,[C.tom,C.yolk,C.pis][m%3],q-39+m*12,y-4,7,5,0,1)}}
      else if(k==5){L(c,[[q-30,y+2],[q+14,y]],5,C.steel);E(c,C.steel,q+24,y,9,6,2.5)}
      else if(k==6)T(c,'floor (thin bit)',q,y+5,14,C.yolk,'center',{w:400,max:84});
      else if(k==7){R(c,C.tom,q-30,y-2,34,10,3,2.5);R(c,C.tom,q-34,y-7,8,14,3,2.5);R(c,C.tom,q+1,y-7,8,14,3,2.5);E(c,C.steel,q-13,y-4,6,5,2);E(c,C.ink,q-11,y-5,1.2,1.2,0);R(c,C.cobL,q+22,y-7,15,12,0,2.5)}
      else if(k==8){L(c,[[q-34,y+2],[q-10,y+1],[q+4,y-6],[q+26,y-4]],3.5,C.white);for(let m=0;m<4;m++)L(c,[[q-24+m*8,y-3],[q-23+m*8,y+7]],2.5,C.white);E(c,C.white,q+28,y-4,5,4,2);G(c,C.white,[[q+33,y-6],[q+42,y-3],[q+33,y-1]],2)}
      else if(k==9){R(c,C.white,q-24,y-7,48,14,0,2.5);T(c,'£1,994',q,y+4,11,C.ink,'center',{w:700,f:BODYF,max:44})}
      else if(k==10){E(c,C.white,q-14,y,8,8,2.5);E(c,C.white,q+14,y,8,8,2.5);E(c,C.ink,q-12,y+1,3,3,0);E(c,C.ink,q+16,y+1,3,3,0)}
      else T(c,'the other nail',q,y+5,14,C.white,'center',{w:400,max:84});}}});
  slab(o.lv[o.partyL].fy,50,null);
  for(let q=60;q<W;q+=118)E(c,C.steel,q,H-24+J(q,1,5),15+J(q,2,5),9,3);
  T(c,'NOT ATTACHED TO ANYTHING',W/2,H-15,24,C.ink,'center',{out:8,oc:C.cream});
  // side walls
  for(const x of[0,W-WALL]){brick(c,x,0,WALL,H,C.tom,C.pinkD,26,13);L(c,[[x,0],[x,H]],6);L(c,[[x+WALL,0],[x+WALL,H]],5)}
  L(c,[[0,H],[W,H]],6);
}
function bakeCounter(c){const k=LAY.cnt,w=k.x1-k.x0,h=k.h; // origin top left
  R(c,C.tom,6,14,w-12,h-18,0,5);for(let q=20;q<w-60;q+=86){R(c,C.tomD,q,32,66,h-54,6,3.5,0);E(c,C.yolk,q+33,32+(h-54)/2,8,8,3)}
  R(c,C.yolkD,-14,0,w+28,18,7,5);L(c,[[4,6],[w-10,6]],3,C.yolkL);
  L(c,[[10,h-20],[w-10,h-20]],10);L(c,[[10,h-20],[w-10,h-20]],4.5,C.yolk);
  G(c,C.white,[[w*.62,12],[w*.62+52,12],[w*.62+48,64],[w*.62+4,60]],3.5);for(const y of[28,40,50])L(c,[[w*.62+4,y],[w*.62+48,y]],3,C.cob)}
function girder(c,x0,x1){const y=-64;for(let q=x0+60;q<x1;q+=(LAY.tall?220:285)){R(c,C.cob,q-9,y+14,18,52,0,4)}R(c,C.cob,x0,y-4,x1-x0,24,0,5,0);for(let q=x0+14;q<x1;q+=36)E(c,C.cobL,q,y+8,3.5,3.5,0);L(c,[[x0,y-9],[x1,y-9]],7);L(c,[[x0,y-9],[x1,y-9]],2.5,C.steel);for(let q=x0+10;q<x1;q+=22)L(c,[[q,y-5],[q+8,y-5]],4)}
function carriage(c,i){ // 300 x 104, origin bottom middle
  const k=i==0?C.yolk:i==2?C.pis:C.white;for(const x of[-104,-72,72,104])E(c,C.ink,x,-8,9,9,0);
  if(i==0)S(c,k,c=>{c.moveTo(-144,-12);c.lineTo(-144,-100);c.lineTo(96,-100);c.quadraticCurveTo(142,-92,146,-12);c.closePath()});else R(c,k,-146,-100,292,88,8);R(c,C.tom,-142,-34,284,14,0,3);
  for(let q=0;q<5;q++){const x=-128+q*52;if(i==0&&q==4){G(c,C.sky,[[92,-84],[112,-80],[126,-46],[92,-46]],3.5);continue}R(c,C.sky,x,-86,40,38,6,3.5);const z=(q*3+i*2)%5;if(z<4){c.save();c.beginPath();c.rect(x+1,-85,38,36);c.clip();if(z==2){c.translate(x+12,-52);c.scale(.55,.55);goose(c,{})}else{E(c,SK[(q+i)%6],x+20,-58,12,14,3);E(c,C.ink,x+16,-60,1.8,1.8,0);E(c,C.ink,x+24,-60,1.8,1.8,0);E(c,C.tomD,x+20,-52,3,3.6,0)}c.restore()}}
  if(i==0)T(c,'SORRY',-20,-22,13,C.white)}
/* the street */
function tenement(c,x,y,w,h,k,o={}){R(c,k,x,y-h,w,h,0,3.5,0);R(c,C.cream,x-7,y-h-12,w+14,16,0,3.5,0);for(let q=x+16;q<x+w-34;q+=(w-10)/3){R(c,C.tom,q+6,y-h-44,24,34,0,3,0);for(const p of[8,20])R(c,C.yolkD,q+p,y-h-56,8,14,0,2.5,0)}
  const cols=floor(w/72),cw=w/cols;for(let j=0;j*108<h-140;j++)for(let i=0;i<cols;i++){const wx=x+i*cw+cw/2-17,wy=y-h+34+j*108;R(c,h2(wx,wy)<.3?C.yolkL:C.white,wx,wy,34,58,0,3,0);L(c,[[wx,wy+29],[wx+34,wy+29]],2.5);R(c,C.cream,wx-5,wy+58,44,7,0,2.5,0);const z=h2(wy,wx);if(z<.09){c.save();c.translate(wx+13,wy+44);c.scale(.33,.33);LW=7;goose(c,{});LW=4;c.restore()}else if(z<.18){E(c,SK[floor(z*60)%6],wx+17,wy+46,10,12,2.5);E(c,C.ink,wx+14,wy+45,1.5,1.5,0);E(c,C.ink,wx+20,wy+45,1.5,1.5,0)}else if(z<.26)L(c,[[wx+3,wy+3],[wx+9,wy+26]],3,C.pink)}
  R(c,C.cobD,x+w/2-24,y-86,48,86,0,3.5,0)}
function arch(c,x,w,top,H){brick(c,x,top,w,H-top,C.pinkL,C.pink,52,24);const m=46;S(c,null,c=>{c.rect(x,top,w,H-top)},4);c.save();c.globalCompositeOperation='destination-out';c.beginPath();c.moveTo(x+m,H+2);c.lineTo(x+m,top+w*.5);c.arc(x+w/2,top+w*.5,w/2-m,PI,0);c.lineTo(x+w-m,H+2);c.fill();c.restore();S(c,null,c=>{c.moveTo(x+m,H);c.lineTo(x+m,top+w*.5);c.arc(x+w/2,top+w*.5,w/2-m,PI,0);c.lineTo(x+w-m,H)},5);for(let i=0;i<=14;i++){const a=PI+i*PI/14,r=w/2-m;L(c,[[x+w/2+cos(a)*r,top+w*.5+sin(a)*r],[x+w/2+cos(a)*(r+26),top+w*.5+sin(a)*(r+26)]],3)}}
let STREET;
function signpost(c){const W=LAY.W,H=LAY.H;const bx=W+(LAY.tall?150:225);L(c,[[bx,H],[bx,H-330]],14);L(c,[[bx,H],[bx,H-330]],7,C.cob);R(c,C.cob,bx-142,H-352,284,96,6,5,0);T(c,'40 BARROW STREET',bx,H-308,38,C.white,'center',{max:260});T(c,'GLASGOW',bx,H-274,24,C.yolk,'center',{ls:3});
    G(c,C.tom,[[bx-86,H-104],[bx+56,H-104],[bx+30,H-44],[bx-46,H-44]],5);L(c,[[bx+50,H-96],[bx+118,H-112]],9);E(c,C.steel,bx-70,H-22,22,22,5);L(c,[[bx+20,H-44],[bx+36,H-2]],8);for(const[q,k]of[[-52,C.pis],[-20,C.yolk],[12,C.pink]])E(c,k,bx+q,H-114,20,18);}
function bakeStreet(){const W=LAY.W,H=LAY.H,M=LAY.tall?900:1700,top=-120,far=mk(W+2*M,H+140-top,.75,c=>{
    c.translate(M,-top);
    S(c,C.pisL,c=>{c.moveTo(-M,H);c.lineTo(-M,H-420);c.bezierCurveTo(-M*.5,H-640,0,H-560,W*.4,H-470);c.bezierCurveTo(W*.7,H-560,W+M*.4,H-700,W+M,H-480);c.lineTo(W+M,H);c.closePath()},4,0);
    // the big crane
    const kx=W+(LAY.tall?250:560),ky=H-140;for(const q of[-70,70])L(c,[[kx+q,H],[kx+q*.3,ky-760]],12),L(c,[[kx+q,H],[kx+q*.3,ky-760]],6,C.yolk);for(let j=0;j<8;j++){const a=lerp(70,21,j/8),b=lerp(70,21,(j+1)/8),y=lerp(H,ky-760,j/8),z=lerp(H,ky-760,(j+1)/8);L(c,[[kx-a,y],[kx+b,z]],5);L(c,[[kx+a,y],[kx-b,z]],5)}R(c,C.yolk,kx-440,ky-830,620,52,0,5,0);for(let q=-430;q<170;q+=48)L(c,[[kx+q,ky-780],[kx+q+24,ky-828],[kx+q+48,ky-780]],4);R(c,C.tom,kx-60,ky-884,120,66,0,5,0);L(c,[[kx-400,ky-778],[kx-400,ky-560]],4);c.save();c.translate(kx-400,ky-505);goose(c,{tie:1});c.restore();
    const cs=[C.pinkL,C.yolkL,C.cream,C.cobL,C.pisL,'#ffb39c'];let x=-M,i=0;while(x<W+M){const w=230+h2(i,2)*170,h=560+h2(i,5)*330;if(!(x>W+90&&x<W+780&&!LAY.tall))tenement(c,x,H,w,h,cs[i%6]);else tenement(c,x,H,w,380+h2(i,9)*90,cs[(i+2)%6]);x+=w+6;i++}
  },0,0);
  const near=mk(W+2*M,H+140-top,.95,c=>{c.translate(M,-top);
    const aw=LAY.tall?430:560;for(const s of[-1,1])for(let i=0;i<3;i++){const x=s<0?-(i+1)*aw-14:W+14+i*aw;arch(c,x,aw,-44,H)}
    for(const[a,b]of[[-M,-6],[W+6,W+M]]){const y=-64;R(c,C.cobD,a,y-4,b-a,24,0,5,0);L(c,[[a,y-9],[b,y-9]],7);L(c,[[a,y-9],[b,y-9]],2.5,C.steel)}
    // left: the general and his cone
    const sx=LAY.tall?-190:-232;R(c,C.steel,sx-62,H-150,124,150,0,5,0);T(c,'SOMEBODY',sx,H-86,24);T(c,'IMPORTANT',sx,H-62,20);c.save();c.translate(sx,H-152);for(const q of[-38,-14,26,46]){limb(c,[[q,-60],[q+(q==46?14:0),q==46?-34:-2]],10,C.pisD)}S(c,C.pisD,c=>{c.moveTo(-58,-104);c.quadraticCurveTo(0,-88,32,-108);c.lineTo(52,-168);c.lineTo(92,-146);c.lineTo(88,-128);c.lineTo(68,-134);c.quadraticCurveTo(66,-70,44,-52);c.lineTo(-48,-52);c.closePath()},5);L(c,[[-56,-100],[-78,-60]],9);torsoAt(c,-8,-138);c.restore();
    // right side: address, barrow
    for(let i=0;i<4;i++){c.save();c.translate((LAY.tall?-120:-500)-i*96,H-48);goose(c,{f:i%2*.4,tie:i==2});c.restore()}
    // ground
    R(c,C.cream,-M-10,H,W+2*M+20,30,0,5,0);for(let q=-M;q<W+M;q+=110)L(c,[[q,H],[q-10,H+30]],3);
  },0,0);
  STREET={far,near,x:-M,y:top}}
function torsoAt(c,x,y){c.save();c.translate(x,y+20);limb(c,[[2,20],[16,60]],14,C.pisD);torso(c,C.pisD,22,22);limb(c,[[18,-16],[44,-10],[60,-22]],10,C.pisD);E(c,C.pisD,0,-48,20,22);E(c,C.ink,-6,-50,2.5,2.5,0);E(c,C.ink,8,-50,2.5,2.5,0);L(c,[[-5,-38],[6,-38]],3);c.translate(0,-50);HATS.cone(c);c.restore()}
/* what lives underneath: drawn at base y=0, natural height in h */
const UNDER=[
 {u:.06,h:170,d(c){c.translate(0,-75);person(c,{k:'commuter',ph:1},{pose:'stand',t:0,hat:'bowler'});R(c,C.white,-86,-66,54,34,2,3);T(c,'HEALTH',-59,-50,13,C.tom);T(c,'INSPECTOR',-59,-38,11)}},
 {u:.2,h:120,d(c){R(c,C.white,-70,-112,140,70,3,5);T(c,'WE DID',0,-82,28,C.tom);T(c,'ASK NICELY',0,-56,25);L(c,[[0,-42],[0,0]],8)}},
 {u:.36,h:76,d(c){R(c,C.yolk,-64,-34,128,10,3);for(const q of[-50,50])L(c,[[q,-24],[q,0]],7);for(const[q,k]of[[-78,C.pink],[78,C.pinkD],[-20,C.pink],[24,C.pinkD]]){L(c,[[q,0],[q+4,-30],[q-2,-56]],17);L(c,[[q,0],[q+4,-30],[q-2,-56]],11,k);E(c,C.ink,q-5,-54,1.8,1.8,0);E(c,C.ink,q+2,-54,1.8,1.8,0)}R(c,C.white,-8,-46,16,12,2,2.5);R(c,C.cob,-90,-72,20,8,0,2.5)}},
 {u:.52,h:90,d(c){E(c,C.steel,0,-6,9,4);R(c,C.steel,-5,-76,10,70,0,4);E(c,C.steel,0,-78,17,6);T(c,'the only nail',0,-90,19,C.ink,'center',{out:6,oc:C.cream})}},
 {u:.66,h:110,d(c){S(c,C.ink,c=>{c.moveTo(-40,0);c.bezierCurveTo(-46,-110,46,-110,40,0);c.closePath()});E(c,C.pink,0,-66,10,8,3);E(c,null,-13,-78,9,9,3.5);L(c,[[-22,-78],[-13,-78]],2,C.white);for(const s of[-1,1])E(c,C.white,s*13,-78,8,8,2.5);R(c,C.white,-46,-52,92,50,0,3.5);T(c,'MOLE NEWS',0,-33,18);T(c,'IT IS DARK AGAIN',0,-16,12)}},
 {u:.8,h:96,d(c){c.translate(0,-48);for(const[x]of[[-52],[0],[52]]){E(c,C.cream,x,34,14,17)}goose(c,{tie:1})}},
 {u:.93,h:70,d(c){R(c,C.tom,-60,-46,120,32,8);R(c,C.sky,-34,-70,66,26,6);for(const q of[-36,36])E(c,C.ink,q,-10,13,13);T(c,'was parked',0,-24,15,C.white)}}
];
