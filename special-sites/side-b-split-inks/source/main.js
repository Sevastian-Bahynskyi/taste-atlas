(()=>{
"use strict"
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const stock=[
 {name:'Nocturne',edition:150,c:['#d9ff14','#fffde8','#100d11'],inks:['Acid lime','Ivory','Carbon'],url:'EMBED(noct.webp)'},
 {name:'Static',edition:200,c:['#3148ff','#e1efec','#101018'],inks:['Cobalt','Mist','Carbon'],url:'EMBED(static.webp)'},
 {name:'Velvet Crush',edition:100,c:['#ff71b8','#ffcae5','#5e0422'],inks:['Hot pink','Blush','Merlot'],url:'EMBED(velvet.webp)'}
];
const index=n=>((n%3)+3)%3, clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b)),mix=(a,b,t)=>a+(b-a)*t,hex=s=>s.slice(1).match(/../g).map(a=>parseInt(a,16)/255);
const canvas=$('#stage'),room=$('#room'),dialog=$('#contact'),cursor=$('#cursor');
let display=0,target=0,pos=0,speed=0,expanded=false,gap=0,gapGoal=0,gapV=0;
let width,height,centerY,paper,offset,pixel,loaded=false,painter;
let pointer=null,px=0,py=0,mx=0,my=0,breeze=0,drift=0,raf=0,last=0;
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
function measure(){
 const b=$('main').getBoundingClientRect();
 width=room.clientWidth;height=room.clientHeight;centerY=b.top+b.height*.5;
 paper=Math.min(b.height*.68,width*.73);
 offset=Math.min(width*.321,paper*1.345);
 offset=Math.max(offset,paper*.74);
 pixel=Math.min(devicePixelRatio,2.1,2800/width,2750/height);
 canvas.width=Math.round(width*pixel);canvas.height=Math.round(height*pixel);
 request();
}
function update(k){
 display=k;let p=stock[index(k)];
 $('#name').textContent=p.name;
 $('#num').textContent='0'+(index(k)+1);
 $('#spec').innerHTML='18 × 24″ <i></i>Edition of '+p.edition;
 room.style.setProperty('--spot',p.c[0]);
 all('.swatches i').forEach((el,i)=>el.style.background=p.c[i]);
 all('.ink').forEach((el,i)=>el.innerHTML='<i style="background:'+p.c[i]+'"></i>'+p.inks[i]);
 if(!reduce)$('#info').animate([{transform:'translateY(8px)',opacity:.15},{transform:'translateY(0)',opacity:1}],{duration:380,easing:'cubic-bezier(.15,.55,.3,1)'});
}
function split(open){
 if(open){target=Math.round(pos);speed=0}
 expanded=open;gapGoal=+open;
 $('#label').textContent=open?'Stack inks':'Split inks';
 $('#split').setAttribute('aria-pressed',String(open));
 room.classList.toggle('open',open);
 hideCursor();
 request();
}
function turn(n){
 if(expanded)split(false);
 target+=n;request();
}
$('#next').onclick=()=>turn(1);
$('#prev').onclick=()=>turn(-1);
$('#split').onclick=()=>split(!expanded);
function request(){
 if(!raf&&loaded&&!document.hidden)raf=requestAnimationFrame(frame);
}
function frame(now){
 raf=0;
 const dt=clamp((now-last)*.001,.001,.20);last=now;
 if(reduce){
  pos=target;gap=gapGoal;speed=gapV=px=py=0
 }else{
  px=mix(px,mx,1-Math.exp(-dt*8.6));py=mix(py,my,1-Math.exp(-dt*8.6));
  breeze+=dt;
  for(let i=0;i<18;i++) {
   let step=dt/18;
   const a=pointer?33:10.1;
   speed+=step*(a*a*(target-pos)-1.59*a*speed);pos+=step*speed;
   const c=pointer?34:9.55;
   gapV+=step*(c*c*(gapGoal-gap)-1.54*c*gapV);gap+=step*gapV;
  }
 }
 if(Math.abs(speed)+Math.abs(target-pos)<.0008){pos=target;speed=0}
 if(Math.abs(gapV)+Math.abs(gapGoal-gap)<.0008){gap=gapGoal;gapV=0}
 if(display!==Math.round(pos))update(Math.round(pos));
 if(pos===target&&Number.isInteger(pos)&&!pointer&&Math.abs(pos)>300){pos=target=display=index(display)}
 const t=clamp(gap,0,1.08),turning=reduce?0:Math.pow(Math.abs(Math.sin(Math.PI*pos)),1.12);
 const layers=[];
 for(let n=Math.floor(pos)-1;n<=Math.ceil(pos)+1;n++){
  let dst=n-pos,d=Math.abs(dst);
  if(d>1.92)continue;
  let active=display===n?1:0,sel=active*t;
  let s=Math.sign(dst),fall=Math.max(d-1,0);
  let damping=Math.min(1,d*d*(2.5-1.5*d));
  if(d>1)damping=1;
  let z=-(.55*damping+1.6*fall);
  let opacity=clamp(1-fall*1.7);
  let x=dst*offset/paper;
  x+=s*fall*.8;
  if(!active&&t>0){z-=t*.7;x+=s*t*1.05;opacity*=clamp(1-2.6*t)}
  if(opacity<.003)continue;
  let plates=sel>.0001?[0,1,2]:[-1];
  for(let plate of plates){
   let rel=plate<0?0:plate-1;
   let splitX=Math.min(.765,width/paper*.24);
   let narrow=clamp(1.98-width/paper*.63);
   let baseScale=mix(1,1-narrow*.38,sel);
   let sway=reduce?0:1;
   let wave=sway*Math.cos(breeze*.65+index(n)*1.6);
   let cx=x+sel*splitX*rel+.017*px*(1-damping);
   let cy=wave*.008+(py*.014+.009)*damping+.037*turning*s;
   cy+=sel*(narrow?-.16*rel*narrow:-.031*rel);
   let depth=z+sel*(.15*rel-.2);
   let yaw=s*.34*damping+px*.125+.038*wave;
   yaw=mix(yaw,-.45-.18*narrow+.22*px,sel);
   let pitch=-.034+.093*py+.055*turning;
   let roll=s*.019*damping+(wave*.018+.013*py)*(1-damping);
   roll+=(rel*.055-.06)*sel+.126*turning*s;
   let twist=turning*(1.73-damping*.63)+.096*speed+.19*Math.sin(Math.PI*sel)*(1-rel*.65);
   
   let dimple=.5+Math.sin(breeze*.59+index(n))*.5;
   layers.push({key:index(n),dist:dst,plate,sel,opacity,cx,cy,z:depth,yaw,pitch,roll,twist,damping,baseScale,dimple,turning});
  }
 }
 layers.sort((a,b)=>a.z-b.z);
 painter(layers);
 if(!reduce&&!dialog.open&&(pos!==target||gap!==gapGoal||Math.abs(mx-px)+Math.abs(my-py)>.006))request();
}
const vert=`#version 300 es
precision highp float;
layout(location=0) in vec2 a;
uniform vec3 place;
uniform vec3 angles;
uniform vec4 size;
uniform vec4 fold;
uniform vec4 energy;
out vec2 uv;
out vec3 local;
vec2 spin(vec2 a,float angle) {
 return mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*a;
}
void main(){
 uv=a;
 float u=a.x-.5;
 float v=a.y-.5;
 float clock=energy.x;
 float depth=place.z;
 float bend=fold.x;
 float outer=fold.y;
 float split=fold.z;
 float t=fold.w;
 float wave=sin(clock+3.1*v+u*3.);
 float wave2=sin(clock*.71+v*3.1-u*5.);
 float turn=angles.x+bend*sin(v*2.85);
 float theta=outer*.7-.23+.11*wave2+1.12*t;
 float x=sin(u*theta)/max(abs(theta),.00001)*sign(theta);
 float z=(1.-cos(u*theta))/max(abs(theta),.00001)*sign(theta);
 float curl=pow(abs(v)*2.,3.);
 z+=(outer*.058+.044)*(wave*.76+wave2*.38)*curl;
 x+=.023*wave*outer*curl;
 vec3 p=vec3(x,v*1.40,z);
 p.xz=spin(p.xz,-turn);
 p.yz=spin(p.yz,angles.y);
 p.xy=spin(p.xy,angles.z);
 p.x+=.12*bend*(1.-4.*v*v)*sin(clock*.35+1.7);
 p*=energy.y;
 local=p;
 float focal=1.94;
 p.z+=depth;
 p.xy+=place.xy*(focal-depth)/focal;
 float w=1.-p.z/focal;
 p.xy=p.xy*size.xy;
 p.y+=size.z*w;
 gl_Position=vec4(p.xy,-p.z*.2,w);
}`;
const frag=`#version 300 es
precision highp float;
in vec2 uv;
in vec3 local;
uniform sampler2D maskTex;
uniform vec3 ink0,ink1,ink2;
uniform vec4 style;
uniform vec4 fold;
uniform vec4 energy;
out vec4 outColor;
void main(){
 vec3 m=texture(maskTex,uv).rgb;
 float sep=fold.z;
 vec3 base=vec3(.997,.975,.924);
 vec3 albedo=mix(base,ink0,m.r);
 albedo=mix(albedo,ink1,m.g);
 albedo=mix(albedo,ink2,m.b);
 float alpha=1.;
 float layer=style.y;
 float gloss=0.;
 if(layer>=0.){
   if(layer<.5){
     albedo=mix(base,ink0,m.r);
   }else{
     float printed=layer<1.5?m.g:m.b;
     vec3 ink=layer<1.5?ink1:ink2;
     float p=clamp(sep,0.,1.);
     float clearAlpha=layer<1.5?.24:.58;
     float border=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)*1.4);
     float edge=1.-smoothstep(.0008,.003,border);
     vec3 clearTone=vec3(.81,.825,.85);
     float backing=p*(1.-printed)*mix(clearAlpha,1.,edge);
     alpha=printed+backing;
     albedo=(clearTone*backing+ink*printed)/max(.0001,alpha);
     gloss=p*(1.-printed);
   }
 }
 vec3 n=normalize(cross(dFdx(local),dFdy(local)));
 if(n.z<0.)n=-n;
 float diffuse=max(0.,dot(n,normalize(vec3(-.25,-.65,1.25))));
 float light=(.67+.38*diffuse)*mix(1.,.84,fold.y);
 float shine=pow(max(0.,dot(n,normalize(vec3(.24,.23,1.)))),27.);
 float spec=shine*(.04+gloss*.43);
 vec3 rgb=albedo*light+vec3(spec);
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
 rgb+=(grain-.5)*.045;
 alpha*=style.x;
 outColor=vec4(rgb,alpha);
}`;
function initGL(gl){
 function shader(type,src){
  const s=gl.createShader(type);
  gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  return s;
 }
 const prog=gl.createProgram();
 gl.attachShader(prog,shader(gl.VERTEX_SHADER,vert));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,frag));
 gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);
 const loc={};
 for(let i of ['place','angles','size','fold','energy','style','ink0','ink1','ink2'])loc[i]=gl.getUniformLocation(prog,i);
 let pts=[],ids=[],nx=30,ny=30;
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  pts.push(i/nx,j/ny);
  if(j<ny&&i<nx){
   let k=j*(nx+1)+i;
   ids.push(k,k+1,k+nx+1,k+nx+1,k+1,k+nx+2);
  }
 }
 const grid=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,grid);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(pts),gl.STATIC_DRAW);
 gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(0);
 const elem=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elem);
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ids),gl.STATIC_DRAW);
 const tex=stock.map(item=>{
  const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1200,1680,0,gl.RGBA,gl.UNSIGNED_BYTE,item.mask);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
  return tex;
 });
 gl.enable(gl.BLEND);
 gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 gl.enable(gl.DEPTH_TEST);
 gl.depthFunc(gl.LEQUAL);
 gl.clearColor(0,0,0,0);
 return layers=>{
  gl.viewport(0,0,canvas.width,canvas.height);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform4f(loc.size,2*paper/width,-2*paper/height,1-2*centerY/height,0);
  for(let a of layers){
   gl.depthMask(a.plate<0);
   gl.bindTexture(gl.TEXTURE_2D,tex[a.key]);
   gl.uniform3f(loc.place,a.cx,a.cy,a.z);
   gl.uniform3f(loc.angles,a.yaw,a.pitch,a.roll);
   gl.uniform4f(loc.fold,a.twist,a.damping,a.sel,a.turning);
   gl.uniform4f(loc.energy,breeze*.73+a.key*2.7,a.baseScale,px,py);
   gl.uniform4f(loc.style,a.opacity,a.plate,a.dimple,0);
   stock[a.key].c.forEach((v,i)=>gl.uniform3fv(loc['ink'+i],hex(v)));
   gl.drawElements(gl.TRIANGLES,ids.length,gl.UNSIGNED_SHORT,0);
  }
  gl.depthMask(true);
 }
}
function init2D(){
 let ctx=canvas.getContext('2d');
 function material(item,id){
  let pic=document.createElement('canvas');pic.width=1200;pic.height=1680;
  let c=pic.getContext('2d'),im=c.createImageData(1200,1680);
  let a=item.mask,data=im.data,colors=item.c.map(hex);
  for(let i=0;i<a.length;i+=4){
   let black=a[i+2]/255,white=a[i+1]/255;
   for(let j=0;j<3;j++){
    data[i+j]=id===-1?255*mix(mix(colors[0][j],colors[1][j],white),colors[2][j],black):255*mix(.81,colors[id][j],a[i+id]/255);
   }
   data[i+3]=id<=0?255:255*mix(id===1?.26:.58,1,a[i+id]/255);
  }
  c.putImageData(im,0,0);(item.cache??={})[id]=pic;
  return pic;
 }
 return layers=>{
  ctx.setTransform(pixel,0,0,pixel,0,0);ctx.clearRect(0,0,width,height);
  for(let a of layers){
   let item=stock[a.key],pic=item.cache?.[a.plate]||material(item,a.plate);
   let s=paper*a.baseScale/(1-a.z/1.94);
   ctx.save();ctx.translate(width/2+a.cx*paper,centerY+a.cy*paper);
   ctx.rotate(a.roll);ctx.globalAlpha=a.opacity;
   ctx.scale(Math.cos(a.yaw),1);ctx.drawImage(pic,-s*.5,-s*.7,s,s*1.4);ctx.restore();
  }
 };
}
async function unpack(item){
 const image=new Image();
 image.src='data:image/webp;base64,'+item.url;
 await image.decode();
 const c=document.createElement('canvas');c.width=1200;c.height=1680;
 const ctx=c.getContext('2d',{willReadFrequently:true});
 const a=new Uint8Array(1200*1680*4);
 for(let i=0;i<3;i++){
  ctx.drawImage(image,0,1680*i,1200,1680,0,0,1200,1680);
  const bytes=ctx.getImageData(0,0,1200,1680).data;
  for(let j=0;j<bytes.length;j+=4){
   a[j+i]=bytes[j];a[j+3]=255;
  }
 }
 item.mask=a;
}
let timer;
function hideCursor(){
 cursor.classList.remove('on');canvas.style.cursor='';
}
canvas.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 hideCursor();
 pointer={x:e.clientX,y:e.clientY,lastX:e.clientX,t:e.timeStamp,start:pos,moved:false,vx:0,split:expanded};
 canvas.setPointerCapture(e.pointerId);
 request();
};
canvas.onpointermove=e=>{
 if(!e.isPrimary)return;
 const x=e.clientX,y=e.clientY;
 mx=clamp((x-width/2)/paper,-1,1);my=clamp((y-centerY)/paper,-1,1);
 if(pointer){
  let dx=x-pointer.x;
  if(Math.abs(dx)>4||Math.abs(y-pointer.y)>4)pointer.moved=true;
  let dt=e.timeStamp-pointer.t;
  if(dt>0)pointer.vx=mix(pointer.vx,(x-pointer.lastX)/dt,.68);
  pointer.t=e.timeStamp;pointer.lastX=x;
  if(pointer.split){
   gapGoal=clamp(1-Math.abs(dx)/Math.min(width*.34,paper*.73));
  }else{
   target=pointer.start-clamp(dx/Math.min(offset,width*.63),-3,3);
  }
 }else if(e.pointerType==='mouse'&&y>95&&height-y>102){
  cursor.style.translate=(x+16)+'px '+(y+14)+'px';
  if(x+135<width)cursor.classList.add('on');
  else hideCursor();
  clearTimeout(timer);
  timer=setTimeout(hideCursor,1050);
 }else hideCursor();
 request();
};
function release(e){
 if(!e.isPrimary||!pointer)return;
 const p=pointer;pointer=null;
 const x=e.clientX-width/2,y=e.clientY-centerY;
 if(p.split){
  if(!p.moved)split(false);
  else split(gapGoal>.53);
 }else if(!p.moved){
  target=Math.round(p.start);
  if(Math.abs(y)<paper*.75){
   if(Math.abs(x)<paper*.51)split(true);
   else turn(x>0?1:-1);
  }
 }else{
  const v=e.timeStamp-p.t>120?0:clamp(p.vx*170/Math.min(offset,width*.63),-.75,.75);
  target=Math.round(target-v);
 }
 if(e.pointerType!=='mouse'){mx=my=0}
 request();
}
canvas.onpointerup=release;
canvas.onpointercancel=()=>{pointer=null;target=Math.round(target);gapGoal=+expanded;request()};
canvas.onpointerleave=()=>{hideCursor();mx=my=0;request()};
window.addEventListener('keydown',e=>{
 if(dialog.open||pointer)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){turn(e.key==='ArrowRight'?1:-1);e.preventDefault()}
 if(e.key==='Escape'&&expanded)split(false);
 if((e.key==='Enter'||e.key===' ')&&e.target===canvas){e.preventDefault();split(!expanded)}
});
const form=$('#request'),draft=$('#draft'),notes=$('#notes'),mail=$('#mail');
$('#quote').onclick=()=>{hideCursor();dialog.showModal();(form.hidden?mail:$('#band')).focus()};
$('#close').onclick=()=>dialog.close();
dialog.onclose=()=>request();
dialog.onclick=e=>{
 const b=dialog.getBoundingClientRect();
 if(e.target===dialog&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))dialog.close();
};
notes.oninput=()=>notes.setCustomValidity('');
form.onsubmit=e=>{
 e.preventDefault();
 const band=$('#band').value.trim(),qty=$('#qty').value,memo=notes.value.trim();
 if(!memo){notes.setCustomValidity('Add your project notes.');notes.reportValidity();return}
 let subject='Gig poster quote for '+band;
 let body='Hi Side B,\n\nCould you quote this poster run?\n\nBand: '+band+'\nQuantity: '+qty+'\nProject notes: '+memo+'\n\nThanks!';
 mail.href='mailto:hello@sideb.example?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
 $('#emailText').textContent=body;
 $('#modalName').textContent='Email draft';$('#copy').textContent='Copy draft';
 draft.hidden=false;form.hidden=true;dialog.scrollTop=0;mail.focus({preventScroll:true});
};
$('#edit').onclick=()=>{
 form.hidden=false;draft.hidden=true;
 $('#modalName').textContent='Request a quote';$('#band').focus();
};
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('#emailText').textContent);$('#copy').textContent='Copied'}
 catch(e){
  const range=document.createRange(),sel=window.getSelection();
  range.selectNodeContents($('#emailText'));sel.removeAllRanges();sel.addRange(range);
  $('#copy').textContent=document.execCommand('copy')?'Copied':'Select and copy the draft';
 }
};
window.addEventListener('resize',measure);
document.addEventListener('visibilitychange',request);
measure();update(0);
Promise.all(stock.map(unpack)).then(()=>{
 let gl=canvas.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true});
 painter=gl?initGL(gl):init2D();
 loaded=true;
 
 last=performance.now();request();
});
})();
