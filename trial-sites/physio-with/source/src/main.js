"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement,calm=matchMedia("(prefers-reduced-motion:reduce)");
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;

// w: where the sign stands on the wide painting, t: on the tall one, b: middle of the part that thaws
const PLACES=[
 {id:"neck",name:"Neck",n:"2 to 4 visits",flower:"Meadow cranesbill, named after a long neck",
  see:"You woke up and can’t look over one shoulder. Or the headache starts at the back of your skull, or the ache runs down into one arm.",
  back:"What you get back: reversing out of the drive.",
  w:[312,462],wb:[345,485],wp:62,t:[432,408],tb:[430,440],tp:26,side:1,ts:1,s:"92%"},
 {id:"shoulder",name:"Shoulder",n:"4 to 8 visits",flower:"Foxglove, the tallest on the hill, you have to reach up",
  see:"It hurts to reach a shelf, get into a coat or lie on that side. Or it has slowly stopped moving. That is a frozen shoulder, and its three stages really are called freezing, frozen and thawing.",
  back:"What you get back: the top shelf.",
  w:[440,368],wb:[440,430],wp:58,t:[272,520],tb:[320,560],tp:26,side:1,ts:1,s:"100%"},
 {id:"back",name:"Lower back",n:"3 to 5 visits",flower:"Lady’s bedstraw, people used to stuff mattresses with it",
  see:"It locked when you bent for something light. It aches after an hour in a chair, or shoots down one leg. Most sudden back pain settles within six weeks, and moving helps it along.",
  back:"What you get back: tying your own laces.",
  w:[722,448],wb:[700,475],wp:78,t:[730,640],tb:[700,640],tp:26,side:1,ts:0,s:"84%"},
 {id:"hip",name:"Hip",n:"4 to 6 visits",flower:"Dog rose, it ends in hips",
  see:"The outside hurts when you lie on it, or the groin pinches as you get out of the car. Or you have a new hip and would like to trust it.",
  back:"What you get back: a night on that side.",
  w:[950,394],wb:[960,455],wp:52,t:[700,850],tb:[700,840],tp:26,side:0,ts:0,s:"94%"},
 {id:"knee",name:"Knee",n:"4 to 6 visits",flower:"Daisy, the one you kneel for",
  see:"Stairs are worse going down. It swells after a walk, clicks or gives way. Also after an operation on a ligament or meniscus, though that takes longer.",
  back:"What you get back: kneeling in the garden.",
  w:[1180,462],wb:[1180,505],wp:72,t:[205,760],tb:[220,810],tp:26,side:0,ts:1,s:"72%"},
 {id:"foot",name:"Foot and ankle",n:"3 to 5 visits",flower:"Bird’s-foot trefoil, it grows where you tread",
  see:"You rolled an ankle and it never came quite right. The first steps in the morning hurt under the heel, or the Achilles is stiff until noon.",
  back:"What you get back: walking to the shop without thinking about it.",
  w:[1408,490],wb:[1420,535],wp:60,t:[455,1112],tb:[400,1190],tp:26,side:0,ts:1,s:"80%"}];
const side=p=>tall?p.ts:p.side;
const byId=id=>PLACES.find(p=>p.id===id);

/* ---------- the hill ---------- */
const hero=$("#top"),view=$("#view"),bank=$("#bank"),rest=$("#rest"),place=$("#place"),signs=$("#signs"),blooms=$("#blooms");
PLACES.forEach((p,i)=>{
  const d=document.createElement("div");d.className="sign";d.dataset.id=p.id;
  d.innerHTML=`<i class="pole"></i><button type="button"><span class="board">${p.name}<small>${p.n}</small></span></button>`;
  d.firstChild.nextSibling.addEventListener("click",()=>go(p.id));
  signs.append(d);p.el=d;p.a=0;
});
signs.addEventListener("keydown",e=>{
  const k={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!k)return;e.preventDefault();
  const i=PLACES.findIndex(p=>p.el.contains(document.activeElement));$("button",PLACES[(i+k+6)%6].el).focus();
});

let W=0,H=0,bh=200,tall=false,cur=null,cam={s:1,x:0,y:0},from=null,to=null,t0=0,spring=0,dpr=1;
const trail=[];let hand=null;
const IM={w:{W:1536,H:1024,b:[720,450,430,130]},t:{W:1024,H:1536,b:[640,600,330,240]}};
function home(){
  if(tall){const s=clamp((heroH()-bh-190)/1010,W/1024,W/900);return{s,x:clamp(W/2-510*s,W-1024*s,0),y:Math.max(196-284*s,-190*s)}}
  const s=Math.max(W/1536,(H-60)/1024);const y=Math.min((H<760?.60:.56)*H-470*s,H*.16);return{s,x:(W-1536*s)/2,y};
}
function look(p){
  const h=home(),I=tall?IM.t:IM.w,f=tall?p.tb:p.wb,z=h.s*(tall?1.12:1.26),free=heroH()-bankOpen;
  const tx=W*(side(p)?.36:.64),ty=tall?Math.max(free*.52,150):free*.62;
  return{s:z,x:clamp(tx-f[0]*z,W-I.W*z,0),y:Math.min(ty-f[1]*z,free*.45)};
}
let bankOpen=400;const heroH=()=>Math.max(innerHeight,560,cur?bankOpen+(tall?250:300):tall?bh+186+W*.97:bh+Math.max(300,W*.33));
const outc=t=>1-Math.pow(1-t,3),io=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

function layout(jump){
  const vw=hero.clientWidth;W=vw;tall=vw/innerHeight<.82;
  place.style.width=vw+"px";rest.style.width=vw+"px";
  bh=rest.offsetHeight;if(cur)bankOpen=place.offsetHeight;
  const h=heroH();hero.style.setProperty("--heroh",h+"px");hero.style.setProperty("--bank",(cur?bankOpen:bh)+"px");
  H=h;dpr=Math.min(devicePixelRatio||1,2)*quality;
  const ch=h;if(view.width!==Math.round(W*dpr)||view.height!==Math.round(ch*dpr)){view.width=Math.round(W*dpr);view.height=Math.round(ch*dpr)}
  viewH=ch;pick();
  const goal=cur?look(byId(cur)):home();
  if(jump||calm.matches){cam=goal;to=null}else{from={...cam};to=goal;t0=performance.now()}
  kick();
}
let viewH=0,quality=1;

/* two paintings of the same valley, one shader */
let gl,prog,U={},tex={},ready={},glOK=true;
const VS="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FS=`precision highp float;uniform sampler2D S,N;uniform vec2 R,I,O;uniform float K,Z,D,Q,B,F,C;uniform vec4 M;uniform vec3 P[6];uniform vec3 T[14];
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D;vec2 im=(px-O)/K;
 vec2 e=(im-M.xy)/M.zw;im.y+=B*exp(-dot(e,e));
 vec2 uv=im/I;if(uv.y<0.)uv.y=-uv.y*.42;uv=clamp(uv,.001,.999);
 vec3 s=texture2D(S,uv).rgb,w=texture2D(N,uv).rgb;
 vec2 q=im*Z;float g=(n(q*.011)-.5)*150.+(n(q*.034)-.5)*70.+(n(q*.11)-.5)*26.+(dot(w,vec3(.33))-.72)*70.;
 float f=-999.;
 for(int i=0;i<6;i++){if(P[i].z<=0.)continue;float d=length((im-P[i].xy)*vec2(1.,1.25));f=max(f,mix(-50.,${"REACH"},P[i].z)-d+g*(.25+.75*P[i].z));}
 for(int i=0;i<14;i++){if(T[i].z<=0.)continue;float d=length((im-T[i].xy)*vec2(1.,1.2));f=max(f,mix(-90.,62.,T[i].z)-d+g*.42);}
 float m=smoothstep(-3.,9.,f),edge=smoothstep(-16.,0.,f)*(1.-smoothstep(0.,34.,f));
 float sky=max(smoothstep(-.02,.07,s.b-s.g),smoothstep(.76,.84,dot(s,vec3(.3,.59,.11)))*(1.-smoothstep(M.y-60.,M.y-20.,im.y)))*(1.-smoothstep(M.y-10.,M.y+90.,im.y));
 m=mix(m,Q,sky);edge*=1.-sky;
 vec3 c=mix(w,s,m);c=mix(c,c*vec3(.70,.78,.74),edge*.55*m);c+=(1.-m)*edge*.05;
 if(F>0.)for(int i=0;i<4;i++){float k=float(i),z=34.+k*26.;vec2 p=px/z+vec2(sin(C*.6+k*2.+px.y/160.)*.5+k*3.7,-C*(1.1+k*.12)*60./z*1.6);vec2 id=floor(p),l=fract(p)-.5;float r=h(id+k*17.);vec2 o=vec2(h(id+k+3.1),h(id+k+9.7))*.7-.35;
  c=mix(c,vec3(1.),step(1.-.55*F,r)*smoothstep(.10+.03*r,.03,length(l-o))*min(1.,F*2.)*.95);}
 gl_FragColor=vec4(c,1.);}`;
function initGL(){
  try{gl=view.getContext("webgl",{antialias:false,alpha:false,powerPreference:"low-power",preserveDrawingBuffer:false})}catch(e){}
  if(!gl){glOK=false;return}
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
  prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS.replace("REACH","330.")));gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){glOK=false;gl=null;return}
  gl.useProgram(prog);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const a=gl.getAttribLocation(prog,"a");gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  for(const u of["S","N","R","I","O","K","Z","D","Q","B","F","C","M","P","T"])U[u]=gl.getUniformLocation(prog,u);
  gl.uniform1i(U.S,0);gl.uniform1i(U.N,1);tex={};ready={};
}
view.addEventListener("webglcontextlost",e=>{e.preventDefault();gl=null});
view.addEventListener("webglcontextrestored",()=>{initGL();layout(true)});
function image(src){return new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=src})}
const pics={};
function pick(){
  const k=tall?"t":"w";if(ready[k])return;ready[k]="wait";
  const names=tall?["tall-s","tall-w"]:["wide-s","wide-w"];
  Promise.all(names.map(n=>image(PIC[n]))).then(a=>{
    pics[k]=a;
    if(gl)tex[k]=a.map(im=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);
      for(const[p,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,p,v);return t});
    ready[k]=true;root.classList.add("seen");kick();if(!hinted)hint();
  });
}
const pA=new Float32Array(18),tA=new Float32Array(42);
let still=calm.matches,born=performance.now(),breathT=0,last=0,raf=0,onscreen=true,slow=0;
let fall=0;const active=()=>to||fall>0||trail.length||PLACES.some(p=>Math.abs(p.a-p.goal)>.002)||Math.abs(spring-(root.classList.contains("thaw")?1:0))>.002;
PLACES.forEach(p=>p.goal=0);
function kick(){if(!raf&&onscreen){last=performance.now();raf=requestAnimationFrame(frame)}}
function frame(now){
  raf=0;if(!active()&&now-last<30){raf=requestAnimationFrame(frame);return} // only breathing: thirty pictures a second are plenty
  const dt=Math.min(now-last,60);
  if(gl&&!calm.matches&&now-last>55){if(++slow>14&&quality>.5){quality*=.7;slow=0;layout(true)}}else slow=Math.max(0,slow-.5);
  last=now;const k=tall?"t":"w",I=tall?IM.t:IM.w;
  if(to){const t=clamp((now-t0)/1300,0,1),e=io(t);cam={s:from.s*Math.pow(to.s/from.s,e),x:0,y:0};
    // keep the walk straight while the eye comes closer
    const c0=[(W/2-from.x)/from.s,(H/3-from.y)/from.s],c1=[(W/2-to.x)/to.s,(H/3-to.y)/to.s];
    cam.x=W/2-mix(c0[0],c1[0],e)*cam.s;cam.y=H/3-mix(c0[1],c1[1],e)*cam.s;if(t===1){cam=to;to=null}}
  const sp=root.classList.contains("thaw")?1:0,jump=calm.matches;
  spring=jump?sp:spring+clamp(sp-spring,-dt/1500,dt/1500);
  for(const p of PLACES){const d=p.goal-p.a;p.a=jump?p.goal:p.a+clamp(d,-dt/1700,dt/1500)}
  if(!still)breathT+=dt;
  if(fall>0)fall=Math.max(0,fall-dt/4200);
  const breath=still&&!breathT?0:Math.sin(breathT/1000*Math.PI*2/6.4-1.4)*.5+.5,amp=(tall?9:7)*breath;
  for(let i=trail.length-1;i>=0;i--){const q=trail[i];if(q.hold&&now<q.hold){q.v=Math.min(1,q.v+dt/500)}else{q.hold=0;q.v-=dt/q.life}if(q.v<=0)trail.splice(i,1)}
  if(gl&&tex[k]){
    gl.viewport(0,0,view.width,view.height);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex[k][0]);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex[k][1]);
    PLACES.forEach((p,i)=>{const b=tall?p.tb:p.wb;pA.set([b[0],b[1],outc(p.a)],i*3)});
    for(let i=0;i<14;i++){const q=trail[i];tA.set(q?[q.x,q.y,Math.sin(clamp(q.v,0,1)*Math.PI/2)]:[0,-9999,0],i*3)}
    gl.uniform2f(U.R,view.width,view.height);gl.uniform2f(U.I,I.W,I.H);gl.uniform2f(U.O,cam.x,cam.y);gl.uniform1f(U.K,cam.s);gl.uniform1f(U.Z,tall?1.15:1);gl.uniform1f(U.D,view.width/W);
    gl.uniform1f(U.Q,spring);gl.uniform1f(U.B,amp);gl.uniform1f(U.F,Math.min(1,fall*1.6));gl.uniform1f(U.C,(now%1e6)/1000);gl.uniform4fv(U.M,I.b);gl.uniform3fv(U.P,pA);gl.uniform3fv(U.T,tA);gl.drawArrays(gl.TRIANGLES,0,3);
  }else if(!glOK&&pics[k]){
    const c=view.getContext("2d");if(c){const f=view.width/W;c.setTransform(f,0,0,f,0,0);c.fillStyle="#a9cbe6";c.fillRect(0,0,W,viewH);
      c.globalAlpha=1;c.drawImage(pics[k][1],cam.x,cam.y,I.W*cam.s,I.H*cam.s);c.globalAlpha=spring;c.drawImage(pics[k][0],cam.x,cam.y,I.W*cam.s,I.H*cam.s)}
  }
  const b=I.b,floor=viewH-(cur?bankOpen:bh)-(tall?18:40);
  for(const p of PLACES){
    // the poles stand still, the hill rises round them: a sign is easier to press when it doesn't move
    const a=tall?p.t:p.w,x=a[0]*cam.s+cam.x,y=a[1]*cam.s+cam.y,tf=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    if(p.tf===tf&&p.half)continue;p.tf=tf;p.el.style.transform=tf;
    const half=p.half||(p.half=$(".board",p.el).offsetWidth/2);
    const bl=cur&&(side(byId(cur))?x+half>W*(tall?.6:.685):x-half<W*(tall?.4:.33))&&p.id!==cur;
    const full=tall?p.tp:p.wp,bhgt=tall?40:W>1000?56:46,room=y-bhgt-(cur?66:0),pole=p.id===cur?clamp(room,6,full):full;
    if(p.pole!==pole){p.pole=pole;p.el.style.setProperty("--pole",pole+"px")}
    const off=x<half*.5||x>W-half*.5||y>floor||(cur&&p.id!==cur&&room<full)||bl;p.el.classList.toggle("off",off&&!!ready[k]&&(!!cur||y>floor+60));
    const shift=clamp(x,half+8,W-half-8)-x;$("button",p.el).style.left=shift+"px";
  }
  if(active()||(!still&&glOK))kick();
}
function signPoles(){PLACES.forEach(p=>{p.el.style.setProperty("--pole",(tall?p.tp:p.wp)+"px");p.half=0;p.tf="";p.pole=-1})}
new IntersectionObserver(e=>{onscreen=e[0].isIntersecting;kick()}).observe(hero);

// a warm hand: snow gives a little under the pointer
view.addEventListener("pointermove",e=>{
  if(e.pointerType==="touch"&&!e.isPrimary)return;const r=view.getBoundingClientRect(),x=(e.clientX-r.left-cam.x)/cam.s,y=(e.clientY-r.top-cam.y)/cam.s;
  if(hand&&Math.hypot(hand.x-x,hand.y-y)<26)return void(hand.v=1);
  hand={x,y,v:.85,life:1500};trail.unshift(hand);if(trail.length>14)trail.pop();kick();
});
// press the hill itself and the nearest place answers
view.addEventListener("click",e=>{
  const r=view.getBoundingClientRect(),x=(e.clientX-r.left-cam.x)/cam.s,y=(e.clientY-r.top-cam.y)/cam.s;
  let best=null,bd=1e9;for(const p of PLACES){const b=tall?p.tb:p.wb,d=Math.hypot(b[0]-x,(b[1]-y)*1.2);if(d<bd){bd=d;best=p}}
  if(bd<(tall?230:210))go(best.id);
});
let hinted=false;
function hint(){hinted=true;if(calm.matches)return;setTimeout(()=>{if(cur)return;const b=tall?PLACES[1].tb:PLACES[1].wb;trail.push({x:b[0],y:b[1]-6,v:.01,hold:performance.now()+1500,life:1400},{x:b[0]+46,y:b[1]+16,v:.01,hold:performance.now()+1700,life:1500});kick()},900)}

const clumps=[[1,0,0],[.62,-.17,.16],[.5,.2,.26]];
function flowers(p){
  $$(".bloom",blooms).forEach(b=>{if(b.dataset.id!==(p&&p.id)){b.classList.remove("up");setTimeout(()=>b.remove(),1100)}});
  if(!p||$(`.bloom.up[data-id=${p.id}]`,blooms))return;
  const h=viewH0()-bankOpen,crest=clamp(W*.06,34,84),fh=tall?Math.min(h*.6,250)*(.55+.45*parseFloat(p.s)/100):Math.min(h*1.06,620)*parseFloat(p.s)/100;
  const r=side(p),base=r?(tall?.6:.72):(tall?.01:.045);
  clumps.slice(0,tall?2:3).forEach(([k,dx,d],i)=>{
    const m=new Image;m.src=PIC[p.id];m.alt="";m.className="bloom";m.dataset.id=p.id;
    const st=m.style;st.setProperty("--h",fh*k+"px");st.setProperty("--x",(base+(i?dx*(r?.75:1)*(tall?1.1:.7)+.05:0))*100+"%");st.setProperty("--b",bankOpen-crest*.1-8+"px");
    st.setProperty("--r",(i===1?-5:i===2?6:0)+"deg");st.setProperty("--r0",(i?14:-9)+"deg");st.setProperty("--d",.35+d+"s");if(i===1)st.scale="-1 1";
    i?blooms.prepend(m):blooms.append(m);m.getBoundingClientRect();(m.decode?m.decode().catch(()=>{}):Promise.resolve()).then(()=>requestAnimationFrame(()=>m.classList.add("up")));
  });
}
const viewH0=()=>heroH();
function go(id,opt={}){
  const p=byId(id),was=cur;if(!p)return;
  cur=id;p.goal=1;root.classList.add("open","thaw");
  $("meta[name=theme-color]").content="#a5cff8";
  place.innerHTML=`<div class="ridge" role="group" aria-label="Walk along the ridge">${PLACES.map(q=>`<button type="button" data-go="${q.id}"${q.id===id?' aria-current="true"':""}>${q.name}</button>`).join("")}<button type="button" class="back" data-back>Let it snow</button></div>
  <div class="about"><h2${p.id==="foot"?' class="long"':""}>${p.name}<small>${p.flower}.</small></h2><p>${p.see}</p>
  <div><p class="again">Usually ${p.n}. ${p.back}</p><a class="arrow" href="#book" data-book="${p.id}">Book for ${p.id==="foot"?"a foot or ankle":p.id==="back"?"your lower back":"your "+p.name.toLowerCase()}</a></div></div>`;
  PLACES.forEach(q=>q.el.classList.toggle("on",q.id===id));
  layout();flowers(p);choosePlace(id,true);
  if(!opt.quiet){const b=$(`.ridge [data-go=${id}]`);b&&b.focus({preventScroll:true});if(tall&&b)b.parentNode.scrollLeft=b.offsetLeft-90;if(scrollY>40||opt.scroll)scrollTo({top:0,behavior:calm.matches?"auto":"smooth"})}
}
function snow(){
  if(!calm.matches)fall=1;
  const was=cur;cur=null;root.classList.remove("open","thaw");PLACES.forEach(p=>{p.goal=0;p.el.classList.remove("on")});
  $("meta[name=theme-color]").content="#a9cbe6";flowers(null);layout();if(was)$("button",byId(was).el).focus({preventScroll:true});
}
place.addEventListener("click",e=>{const g=e.target.closest("[data-go]");if(g)return go(g.dataset.go);if(e.target.closest("[data-back]"))snow()});
place.addEventListener("keydown",e=>{
  if(!e.target.dataset.go)return;const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(!k)return;e.preventDefault();
  go(PLACES[(PLACES.findIndex(p=>p.id===cur)+k+6)%6].id);
});
addEventListener("keydown",e=>{if(e.key==="Escape"&&cur&&scrollY<innerHeight*.7)snow()});
$("#still").addEventListener("click",e=>{still=!still;e.currentTarget.setAttribute("aria-pressed",still);e.currentTarget.textContent=still?"Let the hill breathe":"Hold the hill still";kick()});

/* ---------- the frieze ---------- */
$("#frieze").innerHTML=PLACES.map(p=>`<li><button type="button" data-go="${p.id}" style="--s:${p.s}"><span class="fl"><img src="${PIC[p.id]}" alt="" draggable="false"></span><span><b>${p.name}</b><span class="txt">${p.see}</span><span class="n">Usually ${p.n}</span></span></button></li>`).join("");
$("#frieze").addEventListener("click",e=>{const b=e.target.closest("[data-go]");if(b)go(b.dataset.go,{scroll:true})});

/* ---------- days and hours ---------- */
const DAY=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],MON=["January","February","March","April","May","June","July","August","September","October","November","December"];
const now0=()=>{ // the clock in Low Wether, wherever the visitor is
  try{const p=Object.fromEntries(new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/London",year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric",hourCycle:"h23"}).formatToParts(new Date).map(x=>[x.type,+x.value]));return{y:p.year,m:p.month-1,d:p.day,min:p.hour*60+p.minute}}
  catch(e){const d=new Date;return{y:d.getFullYear(),m:d.getMonth(),d:d.getDate(),min:d.getHours()*60+d.getMinutes()}}};
const hm=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
const GRID=[510,590,660,720,810,870,930,990]; // when an hour can start
function dayOf(off){
  const n=now0(),d=new Date(Date.UTC(n.y,n.m,n.d+off)),wd=d.getUTCDay(),dd=d.getUTCDate(),mm=d.getUTCMonth();
  const o={wd,dd,mm,key:off,short:`${DAY[wd].slice(0,3)} ${dd} ${MON[mm].slice(0,3)}`,long:`${DAY[wd]} ${dd} ${MON[mm]}`,free:[]};
  if(mm===0&&dd===1)o.shut="It’s New Year’s Day.";
  else if(mm===11&&(dd===25||dd===26))o.shut="It’s Christmas.";
  else if(wd===0)o.shut="Sundays I’m on the hill myself.";
  else if(wd===1)o.shut="Mondays I work at the cottage hospital.";
  else{const end=wd===6?780:1080;let s=(d/864e5*7919)%9973,lastEnd=0;
    for(const t of GRID){s=(s*137+71)%9973;if(t+60<=end&&t>=lastEnd&&s%100<(off<3?44:56)){o.free.push(t);lastEnd=t+60}}
    for(const t of[600,870,990])if(o.free.length<2&&t+60<=end&&o.free.every(f=>Math.abs(f-t)>=60))o.free.push(t);o.free.sort((a,b)=>a-b);o.end=end;if(!o.free.length)o.shut="That Saturday is full."}
  return o;
}
const days=Array.from({length:10},(_,i)=>dayOf(i+1));
const st={place:null,day:null,time:null};
const A=t=>(t-480)/600;
$("#days").innerHTML=days.map((d,i)=>`<label class="day${d.shut?" shut":""}"><input type="radio" name="day" value="${i}"><b>${d.short}</b><small>${d.shut?"closed":d.free.length+" free"}</small></label>`).join("");
$("#ticks").innerHTML=Array.from({length:11},(_,i)=>`<span style="--a:${i/10}">${i+8}</span>`).join("");
$("#chips").innerHTML=PLACES.map(p=>`<label class="chip"><input type="radio" name="place" value="${p.id}"><img src="${PIC[p.id]}" alt="" draggable="false"><span>${p.name}</span></label>`).join("")+`<label class="chip any"><input type="radio" name="place" value="any"><img src="${PIC.knee}" alt="" draggable="false"><span>I can’t say</span></label>`;

function ragged(seed){ // the edge of melting snow
  let s=seed*91+7;const r=()=>(s=(s*16807)%2147483647)/2147483647,pt=[],N=30;
  for(let i=0;i<N;i++){const a=i/N*Math.PI*2,c=Math.cos(a),q=Math.sin(a),sq=1/Math.max(Math.abs(c),Math.abs(q)),k=mix(1,sq,.72)*(.86+r()*.13);pt.push([50+c*k*48,50+q*k*48])}
  let d="";pt.forEach((p,i)=>{const q=pt[(i+1)%N],m=[(p[0]+q[0])/2,(p[1]+q[1])/2];d+=(i?"Q"+p.map(v=>v.toFixed(1)).join(" ")+" ":"M")+m.map(v=>v.toFixed(1)).join(" ")});
  return`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><path d='${d}Z'/></svg>`)}")`;
}
const say=$("#say"),patches=$("#patches"),strip=$("#strip");
function drawDay(){
  const d=days[st.day];$("#hourslegend").textContent=d.shut?`${d.long}: closed`:`Which hour on ${d.long}?`;
  patches.innerHTML=d.free.map((t,i)=>`<label class="patch" style="--a:${A(t)};--l:.1;--d:${i*.09}s"><input type="radio" name="time" value="${t}" aria-label="${hm(t)} to ${hm(t+60)}"><span class="grass"></span><img src="${PIC[st.place&&st.place!=="any"?st.place:"knee"]}" alt="" draggable="false"><time>${hm(t)}</time></label>`).join("");
  fit();
  say.textContent=d.shut?`${d.shut} The next free hour is ${label(nextFrom(st.day))}.`:"The green patches are free and each is one hour long. The rest of the day is under snow, which means it’s taken.";
}
function fit(){
  const w=strip.offsetWidth,h=strip.offsetHeight,up=h>w,k=up?Math.max(w/840,h/477):Math.max(w/1040,h/150),bw=(up?840:1536)*k,bhh=(up?477:248)*k,ox=up?0:-40*k,oy=up?0:-(bhh-h)*.75,q=up?"t":"";
  $("#snow").style.background=`url(${PIC[`strip-${q}w`]}) ${ox}px ${oy}px/${bw}px ${bhh}px`;
  $$(".patch",patches).forEach((p,i)=>{const g=$(".grass",p),x=p.offsetLeft+g.offsetLeft,y=p.offsetTop+g.offsetTop;g.style.background=`url(${PIC[`strip-${q}s`]}) ${ox-x}px ${oy-y}px/${bw}px ${bhh}px`;const m=ragged(i+3+st.day*5);g.style.webkitMaskImage=m;g.style.maskImage=m});
}
function meltLine(){ // the first hour, from snow to grass
  const m=$("#melt"),w=m.offsetWidth,h=m.offsetHeight,k=h/118,bw=1536*k,bh=248*k,pos=`0px ${-(bh-h)*.6}px/${bw}px ${bh}px`,n=16;let d=`M100 0L100 100`;
  m.style.background=`url(${PIC["strip-w"]}) repeat-x ${pos}`;
  let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=n;i>=0;i--){const y=i/n*100;d+=`Q${(27+r()*6+Math.sin(i*.9)*3).toFixed(1)} ${(y+2).toFixed(1)} ${(29+r()*4+Math.sin(i*.9)*3).toFixed(1)} ${y.toFixed(1)}`}
  let isl="";for(const[x,y,a]of[[24.5,30,1.5],[22.6,70,1],[19.5,46,.7],[25.8,86,.8],[16,78,.4],[20.8,14,.45]]){const p=[],q=w/h*.8;for(let i=0;i<13;i++){const t=i/13*Math.PI*2,j=.5+r()*.75;p.push([x+Math.cos(t)*a*j*1.5,y+Math.sin(t)*a*j*q])}
    isl+="<path d='"+p.map((c,i)=>{const e=p[(i+1)%13];return(i?"Q":"M"+[(p[12][0]+c[0])/2,(p[12][1]+c[1])/2].map(v=>v.toFixed(2)).join(" ")+"Q")+c.map(v=>v.toFixed(2)).join(" ")+" "+[(c[0]+e[0])/2,(c[1]+e[1])/2].map(v=>v.toFixed(2)).join(" ")}).join("")+"Z'/>"}
  const u=`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><path d='${d}Z'/>${isl}</svg>`)}")`,g=m.firstElementChild;
  g.style.background=`url(${PIC["strip-s"]}) repeat-x ${pos}`;g.style.webkitMaskImage=u;g.style.maskImage=u;g.style.webkitMaskSize=g.style.maskSize="100% 100%";
}
const nextFrom=(i=-1)=>{for(let k=i+1;k<days.length;k++)if(days[k].free.length)return{day:k,time:days[k].free[0]};for(let k=0;k<days.length;k++)if(days[k].free.length)return{day:k,time:days[k].free[0]}};
const label=n=>`${days[n.day].short} at ${hm(n.time)}`;
function chooseDay(i){st.day=i;st.time=null;$$("#days input")[i].checked=true;drawDay();write()}
function chooseTime(t){st.time=t;const r=$(`#patches input[value="${t}"]`);if(r)r.checked=true;say.textContent=`${days[st.day].long}, ${hm(t)} to ${hm(t+60)}. One hour, £62.`;write()}
const pressed=$("#pressed");
function choosePlace(id,quiet){if(st.place!==id){pressed.src=PIC[id==="any"?"knee":id];pressed.classList.remove("grow");pressed.getBoundingClientRect();pressed.classList.add("grow")}st.place=id;const r=$(`#chips input[value=${id}]`);if(r)r.checked=true;$$(".patch img").forEach(m=>m.src=PIC[id==="any"?"knee":id]);write()}
$("#days").addEventListener("change",e=>chooseDay(+e.target.value));
$("#chips").addEventListener("change",e=>choosePlace(e.target.value));
patches.addEventListener("change",e=>chooseTime(+e.target.value));
$("#snow").addEventListener("click",e=>{
  const r=strip.getBoundingClientRect(),v=r.height>r.width?(e.clientY-r.top)/r.height:(e.clientX-r.left)/r.width,t=480+v*600,d=days[st.day];
  if(d.shut)return;const h=hm(Math.floor(t/30)*30),n=d.free.find(x=>x>t);
  say.textContent=t>d.end?`I stop at ${hm(d.end)} on Saturdays.`:`${h} is taken. ${n?`The next free hour that day is ${hm(n)}.`:`After that the day is full. ${days[st.day+1]?`Next: ${label(nextFrom(st.day))}.`:""}`}`;
});
const nf=nextFrom();$("#nextfree").textContent=`Next free hour: ${label(nf)}`;
const jump=el=>{const y=el.getBoundingClientRect().top+scrollY-72;scrollTo({top:y,behavior:calm.matches?"auto":"smooth"})};
$("#nextfree").addEventListener("click",()=>{chooseDay(nf.day);chooseTime(nf.time);jump($("#hoursbox"));$("#patches input:checked").focus({preventScroll:true})});

/* ---------- the email ---------- */
const who=$("#who"),tel=$("#tel"),note=$("#note"),body=$("#body"),openB=$("#open"),again=$("#again"),done=$("#done");let own=false;
const about=()=>st.place==="foot"?"my foot and ankle":st.place==="any"?"something I can’t quite place":st.place?"my "+byId(st.place).name.toLowerCase():"";
const when=()=>st.time!=null?`${days[st.day].long} at ${hm(st.time)}`:"";
function subject(){return`First appointment${st.time!=null?`, ${days[st.day].short} ${hm(st.time)}`:""}${st.place&&st.place!=="any"?`, ${byId(st.place).name.toLowerCase()}`:""}`}
function draft(){
  const n=note.value.trim(),t=tel.value.trim(),w=who.value.trim();
  return["Dear Ruth,","",`I’d like to book a first appointment, one hour for £62, on ${when()||"[choose an hour above]"}.`,about()?`It’s about ${about()}.`:"",n?"\n"+n:"",t?`\nYou can ring me on ${t}.`:"","",w||"[your name]"].filter((l,i,a)=>l!==""||a[i-1]!=="").join("\n");
}
function write(){
  $("#subj").textContent=subject();if(!own)body.value=draft();
  if(!CSS.supports("field-sizing","content")){body.style.height="auto";body.style.height=body.scrollHeight+4+"px"}
  openB.textContent=st.time!=null?`Open the email for ${days[st.day].short}, ${hm(st.time)}`:"Open the email";
  openB.href=`mailto:hello@physio.example?subject=${encodeURIComponent(subject())}&body=${encodeURIComponent(body.value.replace(/\n/g,"\r\n"))}`;
  done.textContent="";
}
body.addEventListener("input",()=>{own=true;again.hidden=false;write()});
again.addEventListener("click",()=>{own=false;again.hidden=true;write();body.focus()});
[who,tel,note].forEach(f=>f.addEventListener("input",()=>{write();if(f.classList.contains("bad"))check(f)}));
const why={who:v=>v.trim().length>1?"":"I need a name for the diary.",tel:v=>!v.trim()||v.replace(/\D/g,"").length>=9?"":"That number looks short. Leave it empty if you’d rather have an email."};
function check(f){const m=why[f.id](f.value);$("#"+f.id+"-e").textContent=m;f.classList.toggle("bad",!!m);f.classList.toggle("good",!m&&!!f.value.trim());f.setAttribute("aria-invalid",!!m);return!m}
who.addEventListener("blur",()=>{who.value=who.value.trim();if(who.value)check(who)});
tel.addEventListener("blur",()=>{tel.value=tel.value.trim().replace(/[^\d+ ]+/g," ").replace(/ +/g," ");check(tel);write()});
function missing(){
  if(st.time==null){jump($("#hoursbox"));say.textContent="Take a green hour first, then the email is ready.";const f=$("#patches input")||$("#days input");f.focus({preventScroll:true});return true}
  if(!check(who)){who.focus({preventScroll:true});jump($(".last"));return true}
  if(!check(tel)){tel.focus();return true}
  return false;
}
openB.addEventListener("click",e=>{if(missing()){e.preventDefault();return}write();done.textContent="Your mail program should now show the draft. Nothing is sent until you press send there. If nothing opened, copy the text and send it to hello@physio.example."});
async function copy(text,field){
  const t=document.createElement("textarea");t.value=text;t.style.cssText="position:fixed;top:0;left:0;opacity:0";document.body.append(t);t.select();let ok=false;try{ok=document.execCommand("copy")}catch(e){}t.remove();
  if(!ok)try{await navigator.clipboard.writeText(text);ok=true}catch(e){}
  if(!ok&&field){field.focus();field.select()}return ok;
}
$("#copy").addEventListener("click",async e=>{if(missing())return;const b=e.currentTarget,ok=await copy(`To: hello@physio.example\nSubject: ${subject()}\n\n${body.value}`,body);
  done.textContent=ok?"Copied with address and subject. Paste it into a new email and send it.":"Copying is blocked here. The text is selected, so press Ctrl or Cmd and C.";b.textContent=ok?"Copied":"Copy the text instead";setTimeout(()=>b.textContent="Copy the text instead",2600)});
const addr=$("#addr");addr.addEventListener("click",async()=>{const ok=await copy("hello@physio.example");addr.textContent=ok?"Copied, hello@physio.example":"hello@physio.example";if(!ok){const r=document.createRange();r.selectNodeContents(addr);getSelection().removeAllRanges();getSelection().addRange(r)}setTimeout(()=>addr.textContent="hello@physio.example",2600)});
$("#form").addEventListener("submit",e=>{e.preventDefault();openB.click()});

/* ---------- the rest ---------- */
(function hours(){
  const n=now0(),wd=new Date(Date.UTC(n.y,n.m,n.d)).getUTCDay(),end=wd===6?780:wd>1?1080:0,hol=(n.m===0&&n.d===1)||(n.m===11&&(n.d===25||n.d===26));
  const nowTxt=!hol&&end&&n.min>=480&&n.min<end?`Open now, until ${hm(end)}.`:!hol&&end&&n.min<480?"Opens today at 08:00.":(()=>{for(let i=0;i<days.length;i++)if(days[i].wd>1||days[i].wd===6)if(!days[i].shut||days[i].shut.includes("full"))return`Closed now, opens ${i===0?"tomorrow":DAY[days[i].wd]} at 08:00.`})();
  $("#openhours").innerHTML=`<b>${nowTxt}</b><br>Tue to Fri 08:00 to 18:00<br>Saturday 08:00 to 13:00`;
})();
$$(".arm").forEach((a,i)=>{const s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("class","cap");s.setAttribute("viewBox","0 0 400 30");s.setAttribute("preserveAspectRatio","none");s.setAttribute("aria-hidden","true");
  s.innerHTML=["<path d='M2 14C6 4 40 9 80 5s70-6 120-2 90 6 130 2 60 0 68 9c2 6-20 5-30 5-12 0-13 7-24 6s-12-7-40-6-40 6-62 5-30-5-60-5-32 8-46 8-12-7-30-8-30 5-50 4-22-6-36-5S0 20 2 14z'/>","<path d='M2 15C8 6 60 4 120 7s110-8 170-3 100 2 108 10c2 7-30 4-48 6s-16 8-28 7-20-8-60-7-50 4-80 4-34 6-50 5-20-7-46-6-30 3-52 2S0 21 2 15z'/>"][i%2];a.append(s)});
document.addEventListener("click",e=>{
  const a=e.target.closest('a[href^="#"]');if(!a)return;const el=$(a.getAttribute("href"));if(!el)return;e.preventDefault();
  if(a.dataset.book)choosePlace(a.dataset.book);
  if(el.id==="top")scrollTo({top:0,behavior:calm.matches?"auto":"smooth"});else jump(el);
  const h=$("h1,h2",el);if(h){h.tabIndex=-1;h.style.outline="none";h.focus({preventScroll:true})}
});
const bar=$("#bar"),links=$$(".bar nav a"),secs=links.map(a=>$(a.getAttribute("href")));
let sy=0;
function where(){const y=scrollY,low=y>hero.offsetHeight-90;bar.classList.toggle("down",low);if(Math.abs(y-sy)>6||!low){bar.classList.toggle("away",low&&y>sy);sy=y}let on=-1;secs.forEach((s,i)=>{const r=s.getBoundingClientRect();if(r.top<innerHeight*.4&&r.bottom>innerHeight*.2)on=i});links.forEach((a,i)=>i===on?a.setAttribute("aria-current","true"):a.removeAttribute("aria-current"))}
addEventListener("scroll",where,{passive:true});
// on a phone the last picture is wider than the screen: scrolling walks from the hollow along the footprints
const valley=$("#valley");
function walk(){if(!tall||calm.matches)return;const r=valley.getBoundingClientRect(),t=clamp((innerHeight*.72-r.top)/(innerHeight*.72-innerHeight+r.height+60),0,1);valley.style.setProperty("--walk",(4+io(t)*64).toFixed(1)+"%")}
addEventListener("scroll",walk,{passive:true});

chooseDay(nf.day);
initGL();
let lastW=0,lastH=0;
function sized(){const w=innerWidth,h=innerHeight;if(w===lastW&&Math.abs(h-lastH)<120&&lastH)return;lastW=w;lastH=h;tall=hero.clientWidth/h<.82;signPoles();layout(true);if(cur){$$(".bloom",blooms).forEach(b=>b.remove());flowers(byId(cur))}fit();meltLine();where()}
addEventListener("resize",sized);sized();
document.fonts&&document.fonts.ready.then(()=>{lastH=0;sized()});
