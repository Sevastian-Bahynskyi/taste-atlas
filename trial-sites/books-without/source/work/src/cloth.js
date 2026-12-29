const VERT_COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D uMap;
uniform ivec4 uGrid;
uniform float uCell;
uniform vec4 uCrest;
uniform vec4 uBill;
uniform vec4 uFront;
uniform vec4 uRoll;
uniform vec4 uGrab;
uniform vec4 uHem;
uniform float uT;
uniform float uDrift;
vec4 mapAt(ivec2 g){ return texelFetch(uMap, clamp(g, ivec2(0), uGrid.xy-1), 0); }
float ease(float a,float b,float x){ return smoothstep(a,b,x); }
float creaseAt(vec2 f){
  float wob = .07*sin(f.x*3.1+1.3)+.04*sin(f.x*7.7+f.y*3.);
  return uFront.y*ease(uFront.x-.10, uFront.x+.20, f.y+wob);
}
vec3 clothAt(ivec2 g, out float crease){
  vec2 f = vec2((float(g.x)-float(uGrid.x-1)*.5)*uCell, float(g.y)*uCell);
  vec4 d = mapAt(g);
  float k = creaseAt(f);
  float gw = exp(-pow((f.x-uGrab.x)/.26,2.))*exp(-f.y/.30);
  float pull = length(uGrab.yz);
  k *= 1. - clamp(pull*3.2,0.,.62)*gw;
  crease = k;
  vec3 p = vec3(f,0.) + d.xyz*k;
  float bow = .05*sin(f.x*1.7+.6)+.03*sin(f.x*4.1-1.);
  float yc = f.y - uCrest.x + bow;
  float e = exp(-pow(yc/uCrest.z,2.));
  float z = uCrest.y*e*(1.+.10*sin(f.x*6.3+1.)+.05*sin(f.x*13.+2.));
  float behind = 1.-ease(-.25,.22,yc);
  float air = uBill.x*behind;
  float fold = sin(f.x*15.+1.8*sin(f.y*2.6+.4)+1.2*sin(f.x*3.3)) + .55*sin(f.x*27.-f.y*4.+2.*sin(f.y*3.1));
  float swell = .72+.28*sin(f.y*4.6-uT*2.1+f.x*1.3)+.12*sin(f.x*2.9+uT*1.3);
  z += air*swell + air*uBill.y*fold*(.45+.55*exp(-f.y*2.2));
  z += uBill.z*fold*behind*exp(-f.y*1.2);
  float rr = f.y-uRoll.x+.06*sin(f.x*2.3)+.025*sin(f.x*6.1);
  z += uRoll.y*exp(-pow(rr/uRoll.z,2.))*(.75+.25*sin(f.x*5.+uT));
  p.y += uCrest.w*(1.-ease(-1.5,1.5,yc/uCrest.z));
  p.y += uCrest.y*.55*(yc/uCrest.z)*e*-1.*.5;
  float br = exp(-pow((f.x-uHem.x)/uHem.y,2.));
  float curl = exp(-f.y/.045);
  p.y += uHem.z*br*exp(-f.y/.09)*.75;
  z += uHem.z*br*(curl*.75+.25*exp(-f.y/.16))*(1.+.16*sin(f.x*31.));
  z += uHem.w*curl*(.5+.5*sin(f.x*9.+uDrift*.7))*.5;
  p.xy += uGrab.yz*gw;
  z += uGrab.w*gw*(.55+.45*exp(-f.y/.08));
  z += .0011*(sin(f.x*5.3+uDrift*.31+2.*sin(f.y*3.))+sin(f.y*7.1-uDrift*.23+f.x*2.));
  p.z += max(z,0.);
  return p;
}`;

const VS = VERT_COMMON + `
layout(location=0) in vec2 aG;
uniform vec4 uView;
uniform vec3 uEye;
uniform vec2 uPx;
out vec3 vP; out vec3 vN; out vec2 vC; out vec2 vK;
void main(){
  ivec2 g = ivec2(aG); float c, q; int st = uGrid.z;
  vec3 p = clothAt(g,c);
  vec3 a = clothAt(g+ivec2(st,0),q)-clothAt(g-ivec2(st,0),q);
  vec3 b = clothAt(g+ivec2(0,st),q)-clothAt(g-ivec2(0,st),q);
  vN = normalize(cross(a,b));
  vP = p; vK = vec2(c, mix(1.,mapAt(g).w,c));
  vC = vec2((aG.x-float(uGrid.x-1)*.5)*uCell, aG.y*uCell)*uPx.x;
  float w = 1.-p.z/uEye.z;
  vec2 foot = uEye.xy;
  gl_Position = vec4((foot*uView.xy+uView.zw)*w+(p.xy-foot)*uView.xy, -p.z*.8, w);
}`;

const NOISE = `
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }`;

const SHADOW = `
uniform highp sampler2D uShadow;
uniform vec4 uSh;
uniform vec3 uL;
uniform float uTaps;
float sunAt(vec3 p, float bias, float seed){
  vec2 q = (p.xy - uL.xy/uL.z*p.z)*uSh.xy+uSh.zw;
  float a = seed*6.2831853; float n = uTaps; float blk=0., cnt=0.;
  vec2 as = uSh.xy;
  for(float i=0.;i<n;i++){ float r=sqrt((i+.5)/n)*.030; float t=a+i*2.399963; vec2 o=vec2(cos(t),sin(t))*r;
    float z=-(texture(uShadow,q+o*as).r*2.-1.); if(z>p.z+bias+r*.25){ blk+=z; cnt+=1.; } }
  if(cnt<.5) return 1.;
  float pen = clamp((blk/cnt-p.z)*.20,.0016,.034);
  float s=0.; float m=n*1.5;
  for(float i=0.;i<m;i++){ float r=sqrt((i+.5)/m)*pen; float t=a*1.7+i*2.399963; vec2 o=vec2(cos(t),sin(t))*r;
    float z=-(texture(uShadow,q+o*as).r*2.-1.); s += z>p.z+bias+r*.35?0.:1.; }
  return s/m;
}`;

const FS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
in vec3 vP; in vec3 vN; in vec2 vC; in vec2 vK;
out vec4 o;
uniform sampler2D uInk;
uniform vec4 uInkBox;
uniform vec4 uStripe;
uniform vec4 uHemPx;
uniform vec4 uWin;
uniform vec4 uTone;
uniform vec2 uPx;
${NOISE}
${SHADOW}
float pane(vec2 q){
  vec2 w = vec2(dot(q,vec2(.94,-.34)), dot(q,vec2(.26,.97)));
  w = (w-uWin.xy)/uWin.zw;
  float s = .035;
  float r = smoothstep(-s*2.,s*2.,w.x)*smoothstep(1.+s*2.,1.-s*2.,w.x)*smoothstep(-s*3.,s*3.,w.y)*smoothstep(1.+s*3.,1.-s*3.,w.y);
  float bx = min(abs(w.x-.335),abs(w.x-.668));
  float by = abs(w.y-.52);
  r *= mix(.42,1.,smoothstep(.004,.034,bx))*mix(.38,1.,smoothstep(.006,.05,by));
  return r;
}
void main(){
  vec3 N = normalize(vN);
  bool back = !gl_FrontFacing;
  float pitch = uPx.y;
  vec2 t = vC/pitch;
  vec2 fw = fwidth(t);
  float lod = 1.-smoothstep(.38,.95,max(fw.x,fw.y));
  vec2 id = floor(t), fr = fract(t)-.5;
  float over = mod(id.x+id.y,2.);
  float sx = n2(vec2(id.x*7.31, vC.y*.021+id.x*3.7));
  float sy = n2(vec2(vC.x*.019+id.y*5.1, id.y*9.17));
  float slubX = smoothstep(.70,.98,n2(vec2(floor(vC.x/pitch/1.)*3.3+40., vC.y*.011+id.x*1.9)));
  float slubY = smoothstep(.68,.98,n2(vec2(vC.x*.010+id.y*2.3, id.y*4.7+90.)));
  float px = cos(fr.x*3.14159), py = cos(fr.y*3.14159);
  float bulgeX = px*(over>.5?1.:.45), bulgeY = py*(over>.5?.45:1.);
  float hgt = max(bulgeX,bulgeY);
  vec2 gn = over>.5 ? vec2(sin(fr.x*3.14159),.35*sin(fr.y*6.283)) : vec2(.35*sin(fr.x*6.283),sin(fr.y*3.14159));
  vec3 T = normalize(vec3(1,0,0)-N*N.x), B = cross(N,T);
  vec3 Nw = normalize(N + (T*gn.x+B*gn.y)*.30*lod);
  float yarn = over>.5?sx:sy;
  vec3 alb = vec3(.735,.826,.905);
  float grain = (sx+sy-1.)*.085 + (slubX+slubY)*.055;
  alb *= 1.+grain;
  alb *= mix(1.,.86+.18*hgt,lod);
  vec2 jag = vec2((h21(vec2(id.y,3.))-.5),(h21(vec2(id.x,8.))-.5))*pitch*.34;
  vec2 cq = mix(vC, (id+.5)*pitch, .45*lod*uTone.w);
  float str = smoothstep(-.8,.8,uStripe.y*.5-abs(vC.x+jag.x*1.2-uStripe.x));
  vec3 mari = vec3(.90,.43,.035)*(1.+grain*1.4);
  mari *= mix(1.,(over>.5?1.06:.80)+.10*hgt-.05,lod);
  alb = mix(alb, mari, str*.96);
  vec2 iu = (cq+jag*.8*uTone.w-uInkBox.xy)/uInkBox.zw;
  float ink = texture(uInk, iu, -.5).r;
  ink = smoothstep(.10,.62,ink);
  float thread = mix(1.,(over>.5?.95:1.)-.04*(1.-hgt)+.06*(yarn-.5),lod);
  if(back) ink*=.28;
  alb = mix(alb, vec3(.018,.036,.095), min(ink*.985*thread,1.));
  float hy = vC.y;
  float hw = uHemPx.x;
  float inHem = 1.-smoothstep(hw-1.2,hw+1.2,hy);
  alb *= 1.-.045*inHem;
  float ridge = exp(-pow((hy-hw-1.2)/2.1,2.));
  float lit = exp(-pow((hy-hw+2.4)/1.8,2.));
  float sp = uHemPx.y;
  float cell = floor(vC.x/sp); float sf = (fract(vC.x/sp)-.5)*sp;
  float stl = sp*.30; float syy = (hy-(hw-uHemPx.z)) + .5*sin(cell*2.3);
  float dst = length(vec2(max(abs(sf)-stl,0.),syy));
  float st = 1.-smoothstep(uHemPx.w-.55,uHemPx.w+.55,dst);
  float sts = 1.-smoothstep(uHemPx.w,uHemPx.w+2.2,length(vec2(max(abs(sf)-stl,0.),syy+1.3)));
  alb *= 1.-.24*ridge-.22*sts*(1.-st);
  alb = mix(alb, vec3(.035,.066,.16)*(1.+.8*smoothstep(1.,-1.,syy/uHemPx.w)), st*.92);
  alb *= 1.+.10*lit;
  if(back){ Nw=-Nw; N=-N; }
  vec3 L = uL;
  float nl = dot(Nw,L), ng = dot(N,L);
  float seed = ign(gl_FragCoord.xy);
  float vis = ng>-.05 ? sunAt(vP, .0022+.004*(1.-clamp(ng,0.,1.)), seed) : 0.;
  vec2 qg = vP.xy-L.xy/L.z*vP.z;
  float win = mix(uTone.z,1.,pane(qg));
  float sun = max(nl,0.)/L.z*vis*win;
  sun = sun/(1.+.22*sun);
  float ao = vK.y;
  float up = clamp(N.z,0.,1.);
  vec3 sky = vec3(.60,.735,.93)*(.355+.36*max(dot(Nw,normalize(vec3(-.55,.45,.70))),0.)+.12*up);
  sky *= mix(.32,1.,ao*ao);
  vec3 bounce = vec3(.62,.70,.80)*.17*(1.-ao)*1.4;
  float thru = max(-nl,0.)*.55 + smoothstep(.03,.30,vP.z)*.12;
  vec3 col = alb*(sky+bounce + vec3(1.06,.93,.775)*(sun*uTone.x + thru*win*.55));
  col *= uTone.y;
  col = col*(1.+col*.10)/(1.+col*.36)*1.21;
  col = pow(clamp(col,0.,1.),vec3(1./2.2));
  col += (h21(gl_FragCoord.xy)-.5)/255.;
  o = vec4(col,1.);
}`;

const VS_SH = VERT_COMMON + `
layout(location=0) in vec2 aG; uniform vec4 uSh; uniform vec3 uL;
void main(){ float c; vec3 p = clothAt(ivec2(aG),c); vec2 q=(p.xy-uL.xy/uL.z*p.z)*uSh.xy+uSh.zw; gl_Position=vec4(q*2.-1.,-p.z,1.); }`;
const FS_SH = `#version 300 es
precision mediump float; void main(){}`;

const VS_UN = `#version 300 es
precision highp float; layout(location=0) in vec2 aP; uniform vec4 uView; uniform vec4 uBox; out vec3 vP;
void main(){ vec2 p=mix(uBox.xy,uBox.zw,aP); vP=vec3(p,0.); gl_Position=vec4(p*uView.xy+uView.zw,.02,1.); }`;
const FS_UN = `#version 300 es
precision highp float; precision highp sampler2D; in vec3 vP; out vec4 o; uniform float uEnd; uniform float uContact;
${NOISE}
${SHADOW}
void main(){ float s=1.-sunAt(vP,.0008,ign(gl_FragCoord.xy)); 
 float near=exp(-max(-vP.y,0.)/.016)*.30*uContact;
 float a=clamp(s*.36+near,0.,.6)*smoothstep(uEnd,uEnd+.03,vP.y);
 o=vec4(vec3(.075,.155,.30)*a,a); }`;

const VS_INK = `#version 300 es
precision highp float; layout(location=0) in vec4 aV; layout(location=1) in float aA; uniform vec4 uInkBox; out vec2 vU; out float vA;
void main(){ vU=aV.zw; vA=aA; gl_Position=vec4((aV.xy-uInkBox.xy)/uInkBox.zw*2.-1.,0.,1.); }`;
const FS_INK = `#version 300 es
precision mediump float; in vec2 vU; in float vA; out vec4 o; uniform sampler2D uAtlas;
void main(){ float a=texture(uAtlas,vU).a*vA; o=vec4(a,0.,0.,a); }`;

function makeCloth(canvas, mapData){
  const gl = canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'});
  if(!gl) return null;
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x;};
  const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
    const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name);}return {p,u};};
  const P={main:prog(VS,FS),sh:prog(VS_SH,FS_SH),un:prog(VS_UN,FS_UN),ink:prog(VS_INK,FS_INK)};
  const {nx,ny,cell,data}=mapData;
  const tex=(f)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t;};
  const mapT=tex(gl.NEAREST);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,nx,ny,0,gl.RGBA,gl.FLOAT,data);
  let shT=null,shF=gl.createFramebuffer(),SW=0,SH=0;
  function sizeShadow(w,h){ if(w===SW&&h===SH)return; SW=w;SH=h; if(shT)gl.deleteTexture(shT); shT=tex(gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,shF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shT,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null); }
  const quadB=gl.createBuffer(),quadV=gl.createVertexArray();gl.bindVertexArray(quadV);gl.bindBuffer(gl.ARRAY_BUFFER,quadB);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const gridV=gl.createVertexArray(),gridB=gl.createBuffer(),gridI=gl.createBuffer();let count=0,gkey='',step=1;
  function grid(half,st){ const c=(nx-1)/2,a=Math.max(0,Math.floor(c-half/cell)),b=Math.min(nx-1,Math.ceil(c+half/cell)),key=[a,b,st].join();if(key===gkey)return;gkey=key;step=st;
    const X=[],Y=[];for(let i=a;i<=b;i+=st)X.push(i);for(let j=0;j<ny;j+=st)Y.push(j);
    const v=new Float32Array(X.length*Y.length*2);let k=0;for(const y of Y)for(const x of X){v[k++]=x;v[k++]=y;}
    const w=X.length,id=new Uint32Array((w-1)*(Y.length-1)*6);k=0;
    for(let j=0;j<Y.length-1;j++)for(let i=0;i<w-1;i++){const q=j*w+i;id[k++]=q;id[k++]=q+1;id[k++]=q+w;id[k++]=q+1;id[k++]=q+w+1;id[k++]=q+w;}
    gl.bindVertexArray(gridV);gl.bindBuffer(gl.ARRAY_BUFFER,gridB);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gridI);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,id,gl.STATIC_DRAW);count=id.length;gl.bindVertexArray(null);}
  let atlasT=null,inkT=null,inkF=gl.createFramebuffer(),IW=0,IH=0;const inkV=gl.createVertexArray(),inkB=gl.createBuffer();
  gl.bindVertexArray(inkV);gl.bindBuffer(gl.ARRAY_BUFFER,inkB);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,1,gl.FLOAT,false,20,16);gl.bindVertexArray(null);
  return {
    gl,
    maxTex:gl.getParameter(gl.MAX_TEXTURE_SIZE),
    grid, sizeShadow,
    atlas(cv){ if(atlasT)gl.deleteTexture(atlasT);atlasT=tex(gl.LINEAR);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false); },
    ink(verts,box,w,h){
      if(w!==IW||h!==IH){IW=w;IH=h;if(inkT)gl.deleteTexture(inkT);inkT=tex(gl.LINEAR);const lv=1+Math.floor(Math.log2(Math.max(w,h)));gl.texStorage2D(gl.TEXTURE_2D,lv,gl.R8,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4);
        gl.bindFramebuffer(gl.FRAMEBUFFER,inkF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,inkT,0);}
      gl.bindFramebuffer(gl.FRAMEBUFFER,inkF);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(P.ink.p);gl.uniform4fv(P.ink.u.uInkBox,box);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atlasT);gl.uniform1i(P.ink.u.uAtlas,0);
      gl.bindVertexArray(inkV);gl.bindBuffer(gl.ARRAY_BUFFER,inkB);gl.bufferData(gl.ARRAY_BUFFER,verts,gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,verts.length/5);
      gl.bindVertexArray(null);gl.bindTexture(gl.TEXTURE_2D,inkT);gl.generateMipmap(gl.TEXTURE_2D);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.BLEND);
    },
    draw(s){
      const set=(pr)=>{const u=pr.u;gl.useProgram(pr.p);
        for(const k in s.u){const n=u[k];if(n===undefined)continue;const v=s.u[k];if(typeof v==='number')gl.uniform1f(n,v);else if(v.length===2)gl.uniform2fv(n,v);else if(v.length===3)gl.uniform3fv(n,v);else gl.uniform4fv(n,v);}
        if(u.uGrid!==undefined)gl.uniform4i(u.uGrid,nx,ny,step,0);if(u.uCell!==undefined)gl.uniform1f(u.uCell,cell);
        if(u.uMap!==undefined){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,mapT);gl.uniform1i(u.uMap,1);}
        if(u.uShadow!==undefined){gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,shT);gl.uniform1i(u.uShadow,2);}
        if(u.uInk!==undefined){gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,inkT);gl.uniform1i(u.uInk,3);}};
      gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,null);
      gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
      gl.bindFramebuffer(gl.FRAMEBUFFER,shF);gl.viewport(0,0,SW,SH);gl.clear(gl.DEPTH_BUFFER_BIT);set(P.sh);gl.bindVertexArray(gridV);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      set(P.main);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0);
      set(P.un);gl.bindVertexArray(quadV);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindVertexArray(null);
    }
  };
}
