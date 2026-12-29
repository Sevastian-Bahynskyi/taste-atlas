import {QUAD,GPASS,SPASS,HAIRV,HAIRF} from './shaders.js';
import {SEG_TOTAL} from './body.js';
function sh(g,t,s){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);return o;}
function prog(g,v,f){const p=g.createProgram();const a=sh(g,g.VERTEX_SHADER,v),b=sh(g,g.FRAGMENT_SHADER,f);g.attachShader(p,a);g.attachShader(p,b);g.linkProgram(p);
  if(!g.getProgramParameter(p,g.LINK_STATUS)){throw new Error((g.getProgramInfoLog(p)||'')+(g.getShaderInfoLog(a)||'')+(g.getShaderInfoLog(b)||''));}
  const u={};const n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const x=g.getActiveUniform(p,i);u[x.name.replace('[0]','')]=g.getUniformLocation(p,x.name);}return {p,u};}
export class Painter{
  constructor(canvas){this.c=canvas;const g=this.g=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
    if(!g)throw new Error('no webgl2');
    this.fmt=g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float');if(!this.fmt)throw new Error('no float target');
    this.P={g:prog(g,QUAD,GPASS),s:prog(g,QUAD,SPASS),h:prog(g,HAIRV,HAIRF)};
    this.noise=g.createTexture();const n=new Uint8Array(256*256*4);let s=1234567;for(let i=0;i<n.length;i++){s=(s*1103515245+12345)&0x7fffffff;n[i]=(s>>>16)&255;}
    g.bindTexture(g.TEXTURE_2D,this.noise);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,256,256,0,g.RGBA,g.UNSIGNED_BYTE,n);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
    this.vao=g.createVertexArray();this.t0=g.createTexture();this.t1=g.createTexture();this.fb=g.createFramebuffer();this.w=this.h=0;
    this.hair=null;this.density=1;
    this.A=new Float32Array(SEG_TOTAL*4);this.B=new Float32Array(SEG_TOTAL*4);this.MA=new Float32Array(32);this.MB=new Float32Array(32);this.EA=new Float32Array(48);this.EB=new Float32Array(48);
  }
  size(w,h){const g=this.g;if(this.w===w&&this.h===h)return;this.w=w;this.h=h;this.c.width=w;this.c.height=h;
    for(const t of [this.t0,this.t1]){g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA16F,w,h,0,g.RGBA,g.HALF_FLOAT,null);for(const k of [g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);}
    g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.t0,0);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT1,g.TEXTURE_2D,this.t1,0);g.drawBuffers([g.COLOR_ATTACHMENT0,g.COLOR_ATTACHMENT1]);}
  // plant the hair: denser where there is more body, wide partings, inner strands laid last
  plant(bodies,count){const g=this.g;const segs=[];let off=0;bodies.forEach(b=>{b.segs.forEach(([a,c],k)=>{const A=b.nodes[a],C=b.nodes[c];segs.push({i:off+k,w:Math.hypot(A.bx-C.bx,A.by-C.by)*(A.br+C.br)*.5/(b.R*b.R)+.25,li:b.i,lo:b.segs.some(q=>q[1]===a)||(b.i===1)||(b.i===2&&a===4&&k===4)?0:-.95*A.br/Math.hypot(A.bx-C.bx,A.by-C.by),hi:b.segs.some(q=>q[0]===c)||b.segs.filter(q=>q[1]===c).length>1?1:1+.9*C.br/Math.hypot(A.bx-C.bx,A.by-C.by),u0:b.u[k][0],u1:b.u[k][1]});});off+=b.segs.length;});
    const tot=segs.reduce((s,x)=>s+x.w,0);let seed=99;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
    const make=(N)=>{const rows=[];for(const s of segs){const n=Math.round(N*s.w/tot);const A=s.lo,Z=s.hi;for(let j=0;j<n;j++){const h=A+(Z-A)*(j+rnd())/n;let th=(rnd()+rnd()*.0)*2-1;th=th*1.55;rows.push([s.i,h,th,rnd(),rnd(),rnd(),rnd(),0,-(s.u0+(s.u1-s.u0)*h)*1.0-Math.abs(th)*1.1+rnd()*.35]);}}
      rows.sort((a,b)=>a[8]-b[8]);const d=new Float32Array(rows.length*8);rows.forEach((r,i)=>{for(let k=0;k<8;k++)d[i*8+k]=r[k];});
      const vao=g.createVertexArray(),buf=g.createBuffer();g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,buf);g.bufferData(g.ARRAY_BUFFER,d,g.STATIC_DRAW);for(let k=0;k<2;k++){g.enableVertexAttribArray(k);g.vertexAttribPointer(k,4,g.FLOAT,false,32,k*16);g.vertexAttribDivisor(k,1);}g.bindVertexArray(null);return {vao,buf,n:rows.length};};
    if(this.hair)for(const x of this.hair){g.deleteVertexArray(x.vao);g.deleteBuffer(x.buf);}
    this.hair=[make(count),make(170)];}
  common(u,bodies){const g=this.g;g.uniform4fv(u.uSegA,this.A);g.uniform4fv(u.uSegB,this.B);const st=[],ct=[];let o=0;bodies.forEach(b=>{st.push(o);ct.push(b.segs.length);o+=b.segs.length;});g.uniform4iv(u.uStart,st);if(u.uCount)g.uniform4iv(u.uCount,ct);
    g.uniform4fv(u.uMA,this.MA);if(u.uMB)g.uniform4fv(u.uMB,this.MB);g.uniform4fv(u.uEA,this.EA);if(u.uEB)g.uniform4fv(u.uEB,this.EB);
    const vo=[];bodies.forEach(b=>vo.push(b.level,b.freq,b.phase,b.scaleNow()));g.uniform4fv(u.uVo,vo);g.uniform4fv(u.uR,bodies.map(b=>b.R));g.uniform4iv(u.uSp,bodies.map(b=>b.sp));}
  draw(bodies,S){ // S:{w,h,px,bg:[a,b],flood:[x,y,r],sway:[amt,ph],bigR,drops,puck,front}
    const g=this.g;const W=Math.max(2,Math.round(S.w*S.px)),H=Math.max(2,Math.round(S.h*S.px));this.size(W,H);
    let o=0;const box=[];this.MA.fill(0);this.MB.fill(0);this.EA.fill(0);this.EB.fill(0);
    bodies.forEach((b,i)=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;b.segs.forEach(([a,c],k)=>{const A=b.nodes[a],C=b.nodes[c];this.A.set([A.x,A.y,A.r,b.u[k][0]],(o+k)*4);this.B.set([C.x,C.y,C.r,b.u[k][1]],(o+k)*4);});o+=b.segs.length;
      for(const n of b.nodes){const m=n.r*1.14+b.R*.32;x0=Math.min(x0,n.x-m);x1=Math.max(x1,n.x+m);y0=Math.min(y0,n.y-m);y1=Math.max(y1,n.y+m);}
      if(b.hidden)x0=y0=x1=y1=-1e4;box.push(x0,y0,x1,y1);
      if(!b.hidden){b.mouths().forEach((m,j)=>{this.MA.set(m.slice(0,4),(i*2+j)*4);this.MB.set(m.slice(4),(i*2+j)*4);});b.eyes().forEach((e,j)=>{this.EA.set(e,(i*3+j)*4);this.EB.set([b.gaze[0],b.gaze[1],b.pupil??.5,(j%2?-1:1)*(b.brow??.1)],(i*3+j)*4);});}});
    g.disable(g.BLEND);g.disable(g.DEPTH_TEST);g.viewport(0,0,W,H);g.bindVertexArray(this.vao);
    let P=this.P.g;g.useProgram(P.p);g.bindFramebuffer(g.FRAMEBUFFER,this.fb);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.noise);g.uniform1i(P.u.uNoise,0);this.common(P.u,bodies);g.uniform2f(P.u.uRes,W,H);g.uniform1f(P.u.uPx,S.px);g.uniform4fv(P.u.uBox,box);g.uniform4fv(P.u.uBias,bodies.map(b=>S.front===b.i?b.R*1.6:b.i*.5));
    const dr=new Float32Array(72);(S.drops||[]).slice(0,18).forEach((d,i)=>dr.set([d.x,d.y,d.r,0],i*4));g.uniform4fv(P.u.uDrop,dr);g.drawArrays(g.TRIANGLES,0,3);
    P=this.P.s;g.useProgram(P.p);g.bindFramebuffer(g.FRAMEBUFFER,null);g.uniform1i(P.u.uNoise,0);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,this.t0);g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,this.t1);g.uniform1i(P.u.uG0,1);g.uniform1i(P.u.uG1,2);
    this.common(P.u,bodies);g.uniform2f(P.u.uRes,W,H);g.uniform1f(P.u.uPx,S.px);g.uniform2i(P.u.uBg,S.bg[0],S.bg[1]);g.uniform3f(P.u.uFlood,...S.flood);g.uniform4f(P.u.uSway,S.sway[0],S.sway[1],0,0);g.uniform1f(P.u.uBigR,S.bigR);g.uniform4f(P.u.uPuck,...(S.puck||[0,0,0,0]));g.drawArrays(g.TRIANGLES,0,3);
    if(this.hair){P=this.P.h;g.useProgram(P.p);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.uniform1i(P.u.uNoise,0);this.common(P.u,bodies);g.uniform2f(P.u.uRes,W,H);g.uniform1f(P.u.uPx,S.px);
      const h=this.hair;const any0=bodies.some(b=>b.sp===0&&!b.hidden);if(any0){g.uniform1f(P.u.uKind,0);g.uniform1f(P.u.uThin,1/Math.sqrt(this.density)*.92);g.bindVertexArray(h[0].vao);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,20,Math.round(h[0].n));}
      if(bodies.some(b=>(b.sp===3||b.sp===1)&&!b.hidden)){g.uniform1f(P.u.uKind,1);g.uniform1f(P.u.uThin,1);g.bindVertexArray(h[1].vao);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,20,h[1].n);}
      g.bindVertexArray(null);}
  }
}
