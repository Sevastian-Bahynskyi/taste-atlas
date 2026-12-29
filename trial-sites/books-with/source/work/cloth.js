/* One sheet of linen. Heights and folds come from uP, the rest is light. */
function Cloth(cv, o) {
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!o.keep });
  if (!gl) return null;
  const GW = 720, GH = 480; let step = o.step || 1;
  const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform sampler2D uP; uniform vec4 uW, uB, uH; uniform vec4 uR; uniform float uTime;
const float PI=3.14159265;
float smax(float a,float b,float k){float h=clamp(.5+.5*(a-b)/k,0.,1.);return mix(b,a,h)+k*h*(1.-h);}
vec4 sheet(ivec2 c){
  vec2 m=vec2(c); vec3 d=texelFetch(uP,clamp(c,ivec2(0),ivec2(719,479)),0).xyz;
  float q=(m.x-uW.w)/300., front=uW.x-q*q*52., s=m.y-front;
  float r=uR.x*smoothstep(-34.,96.,s+13.*sin(m.x*.021+1.)+8.*sin(m.x*.057+m.y*.03));
  float hx=(m.x-uH.x)/uH.w, hg=exp(-hx*hx)*exp(-m.y*m.y/(uH.w*uH.w*1.3));
  r*=1.-.45*clamp(abs(uH.y)/60.+abs(uH.z)/60.,0.,1.)*hg;
  float k=max(r,uR.y*(.6+.4*sin(m.x*.013+m.y*.017)));
  vec3 P=vec3(m+d.xy*k,d.z*k);
  float g=exp(-s*s/(uW.z*uW.z));
  P.z+=uW.y*g; P.y+=uW.y*.30*s/uW.z*g;
  float beh=1.-smoothstep(-70.,70.,s);
  float dome=(.50+.50*smoothstep(-10.,230.,m.y))*(.72+.28*cos(q*1.8));
  float und=.125*sin(m.y*.031-uB.y*2.3+q*1.1)+.085*sin(m.x*.024+m.y*.013+uB.y*1.7)+.04*sin(m.y*.066+m.x*.021-uB.y*3.1);
  float air=smax(0.,uB.x*(dome+und)-uB.z,7.)-1.75;
  P.z+=max(air,0.)*beh; P.y+=uB.x*.20*beh*exp(-m.y/150.);
  P.z+=uB.w*(sin(m.y*.075-uB.y*5.)+.6*sin(m.y*.05+m.x*.03-uB.y*4.))*exp(-m.y/420.);
  P.z+=uH.y*hg; P.y+=uH.z*hg;
  return vec4(P,k);
}
`;
  const CAM = `uniform vec4 uV; uniform vec4 uC; /* uV: view x0,y0,w,h in units; uC: foot x,y, height */
vec4 proj(vec3 P){ float k=uC.z/(uC.z-P.z); vec2 s=uC.xy+(P.xy-uC.xy)*k; vec2 n=(s-uV.xy)/uV.zw*2.-1.; float w=(uC.z-P.z)/uC.z; return vec4(n*w,(-P.z/260.+.2)*w,w);} `;
  const LIGHT = `uniform mat4 uL; `;
  const VS = COMMON + CAM + LIGHT + `uniform int uStep; uniform vec2 uGrid;
out vec3 vP,vN; out vec2 vM; out float vK;
void main(){ int cols=int(uGrid.x); ivec2 c=ivec2(gl_VertexID%cols,gl_VertexID/cols)*uStep;
  vec4 p=sheet(c); vec3 a=sheet(c+ivec2(1,0)).xyz-sheet(c-ivec2(1,0)).xyz,b=sheet(c+ivec2(0,1)).xyz-sheet(c-ivec2(0,1)).xyz;
  if(c.x==0)a=sheet(c+ivec2(1,0)).xyz-p.xyz; if(c.y==0)b=sheet(c+ivec2(0,1)).xyz-p.xyz;
  vN=normalize(cross(a,b)); vP=p.xyz; vM=vec2(c); vK=p.w; gl_Position=proj(p.xyz); }`;
  const VSH = COMMON + LIGHT + `uniform int uStep; uniform vec2 uGrid; void main(){ int cols=int(uGrid.x); ivec2 c=ivec2(gl_VertexID%cols,gl_VertexID/cols)*uStep; gl_Position=uL*vec4(sheet(c).xyz,1.); }`;
  const FSH = `#version 300 es
precision highp float; out vec4 o; void main(){o=vec4(1.);}`;
  const SHADE = `uniform highp sampler2DShadow uS; uniform sampler2D uSd; uniform mat4 uL; uniform vec3 uSun; uniform float uSoft;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float shadow(vec3 P,float bias,float amt){ vec4 l=uL*vec4(P,1.); vec3 s=l.xyz*.5+.5; if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)return 1.;
  float a0=ign(gl_FragCoord.xy)*6.2831; float bl=0.,n=0.; 
  for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*uSoft*9.,a=a0+float(i)*2.39996;float d=texture(uSd,s.xy+vec2(cos(a),sin(a))*r).r;if(d<s.z-bias){bl+=s.z-d;n+=1.;}}
  if(n<.5)return 1.; float pen=clamp(bl/n*34.,.6,12.)*uSoft; float v=0.;
  for(int i=0;i<20;i++){float r=sqrt((float(i)+.5)/20.)*pen,a=a0+float(i)*2.39996;v+=texture(uS,vec3(s.xy+vec2(cos(a),sin(a))*r,s.z-bias));}
  return v/20.; }
float bar(float x,float a,float b,float s){return smoothstep(a-s,a+s,x)-smoothstep(b-s,b+s,x);}
uniform vec4 uGo; /* window light: origin x,y scale, on */
float gobo(vec3 P){ vec2 g=P.xy-uSun.xy/uSun.z*P.z; g=(g-uGo.xy)/uGo.z; g.x+=g.y*.42; g.y-=g.x*.10;
  float w=bar(g.x,-.62,-.045,.035)+bar(g.x,.045,.66,.045); float h=bar(g.y,-.62,.02,.04)+bar(g.y,.10,1.4,.05); return mix(1.,w*h,uGo.w); }`;
  const FS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
in vec3 vP,vN; in vec2 vM; in float vK; out vec4 o;
uniform sampler2D uT,uBk; uniform vec4 uTr; /* text rect in units x0,y0,w,h */ uniform vec4 uSt; /* stripe x, half width, months, figure */
uniform float uPitch, uSnap, uBaked, uAlbedo; uniform vec4 uHd;
${SHADE}
float h1(float n){return fract(sin(n*127.1)*43758.5453);} 
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec3 tone(vec3 c){c*=1.02;return c/(1.+max(max(c.r,c.g),c.b)*.0);} 
void main(){
  vec3 N=normalize(vN); if(N.z<0.&&vK<.02)N=-N; vec2 m=vM;
  vec2 q=m/uPitch, id=floor(q), f=fract(q)-.5; float par=mod(id.x+id.y,2.);
  vec2 fw=fwidth(q); float vis=1.-smoothstep(.34,.72,max(fw.x,fw.y));
  float warp=1.-par; float across=par>.5?f.y:f.x, along=par>.5?f.x:f.y; float tid=par>.5?id.y+900.:id.x;
  float run=par>.5?q.x:q.y; float slub=n1(run*.055+h1(tid)*90.); slub=smoothstep(.72,1.,slub)*step(.45,h1(tid+7.));
  float tint=(h1(tid*1.7)-.5)*.10+(n1(run*.17+h1(tid+3.)*50.)-.5)*.08+slub*.07;
  float yl=(h1(id.x*3.1)-.5)*.022+(h1(id.y*5.3+40.)-.5)*.022;
  float prof=1.-across*across*2.6; float dip=.62+.38*cos(along*PIx);
  float occ=mix(1.,.80+.24*prof*dip,vis);
  vec2 bn=par>.5?vec2(along*.55,across*1.15):vec2(across*1.15,along*.55);
  // broad unevenness of a washed cloth
  vec2 lo=vec2(n2(m*.05+3.)-n2(m*.05+vec2(4.,3.)),n2(m*.05+9.)-n2(m*.05+vec2(9.,10.)))*.035;
  N=normalize(N+vec3(bn*.34*vis+lo,0.));
  // hem: folded double, one row of stitches
  float he=8.5, hemIn=smoothstep(he+.5,he-.5,m.y); float ridge=exp(-pow((m.y-he)/1.1,2.)); 
  float st=m.x/5.2, sf=fract(st)-.5; float stitch=smoothstep(.36,.28,abs(sf))*smoothstep(.85,.45,abs(m.y-he+1.6));
  float pk=exp(-pow((m.y-he+1.6)/4.5,2.)); N=normalize(N+vec3(sin(st*6.2831)*.07*pk,-.32*ridge+.10*pk*cos(st*6.2831),0.)); 
  N=normalize(N+vec3(0.,-.55*smoothstep(1.6,0.,m.y),0.));
  float back=N.z<0.?1.:0.;
  vec3 alb=vec3(.775,.842,.905)*(1.+tint*vis+yl);
  // woven colour
  float sx=abs(m.x-uSt.x); float sb=smoothstep(uSt.y+.35,uSt.y-.35,mix(sx,abs((id.x+.5)*uPitch-uSt.x),vis*.8));
  vec3 mar=vec3(.88,.285,.005)*(1.+tint*1.2*vis);
  alb=mix(alb,mar,sb*(warp>.5?.97:mix(.93,.80,vis)));
  vec2 tm=mix(m,(id+.5)*uPitch,vis*uSnap); vec2 tu=(tm-uTr.xy)/uTr.zw; vec3 tx=vec3(0.);
  if(tu.x>0.&&tu.x<1.&&tu.y>0.&&tu.y<1.){tx=texture(uT,vec2(tu.x,1.-tu.y)).rgb;}
  float sweep=smoothstep(0.,.12,uSt.z*1.25-tu.x*.55-(1.-tu.y)*.55);
  float ink=max(tx.r,max(tx.g*sweep,tx.b*smoothstep(0.,.2,uSt.w*1.2-tu.x)));
  ink=smoothstep(.15,.60,ink); { vec2 a=smoothstep(uHd.xy-uHd.zw*vec2(.04,.10),uHd.xy+vec2(1.),gl_FragCoord.xy)*(1.-smoothstep(uHd.xy+uHd.zw,uHd.xy+uHd.zw*vec2(1.05,1.12),gl_FragCoord.xy)); ink*=1.-.93*a.x*a.y; } ink*=mix(.97,par>.5?1.:mix(.96,.84,smoothstep(.45,.25,max(fw.x,fw.y))),vis);
  alb=mix(alb,vec3(.0085,.020,.058)*(1.+tint*3.*vis),ink);
  alb=mix(alb,vec3(.93,.95,.97),stitch*.85);
  alb*=uAlbedo;
  float nl=dot(N,uSun);
  vec2 bu=(m+.5)/vec2(720.,960.); vec2 bk=vec2(texture(uBk,bu).r,texture(uBk,bu+vec2(0.,.5)).r);
  float kb=uBaked*smoothstep(.55,1.,vK);
  float dyn=kb<.995?shadow(vP,.0022+.004*(1.-abs(nl)),1.):1.;
  float sv=mix(dyn,bk.r,kb); float ao=mix(mix(1.,.86,smoothstep(0.,40.,vP.z)*0.),bk.g,kb);
  float go=gobo(vP);
  vec3 sunC=vec3(1.0,.93,.82)*2.26, skyC=vec3(.46,.665,1.0)*.49, bnc=vec3(.86,.90,.95);
  float d=max(nl,0.), t=max(-nl,0.);
  vec3 light=sunC*sv*go*(d+t*.34)*mix(1.,.0,back*.0);
  float up=.5+.5*N.z; vec3 a3=vec3(ao); a3=max(a3,((a3*(2.04*.8-.33)-(4.8*.8-.64))*a3+(2.76*.8+.69))*a3);
  light+=skyC*a3*(.55+.45*up)*(.86+.28*(-N.x*.5+.5));
  light+=bnc*.20*(1.-a3)*(.25+sv*0.+.75*go)*1.; 
  light+=sunC*.035*go; light+=vec3(1.,.93,.80)*.16*smoothstep(12.,70.,vP.z)*(.35+go);
  vec3 c=alb*light*occ;
  c=c*(1.+.05); c=1.-exp(-c*1.42); c=pow(c,vec3(1./2.2));
  c=mix(c,c*c*(3.-2.*c),.22);
  o=vec4(c+(ign(gl_FragCoord.xy)-.5)/255.,1.);
}`.replace(/PIx/g, '3.14159265');
  const VFL = COMMON + CAM + `out vec3 vP; const vec2 Q[4]=vec2[4](vec2(0,0),vec2(1,0),vec2(0,1),vec2(1,1)); void main(){vec2 p=mix(vec2(-60.,-150.),vec2(780.,480.),Q[gl_VertexID]); vP=vec3(p,-1.2); gl_Position=proj(vP);}`;
  const FFL = `#version 300 es
precision highp float; precision highp sampler2D; in vec3 vP; out vec4 o; uniform float uFloor;
${SHADE}
void main(){ float s=shadow(vP,.0015,1.); float g=gobo(vP); float a=(1.-s)*uFloor; vec3 c=vec3(.05,.12,.26); o=vec4(c*a,a); }`;
  function prog(v, f) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h) + s.split('\n').map((l, i) => (i + 1) + ' ' + l).join('\n').slice(0, 0)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; }
  const P1 = prog(VS, FS), P2 = prog(VSH, FSH), P3 = prog(VFL, FFL);
  // folds
  const tex = (unit, w, h, inf, fmt, type, data, filt) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, inf, w, h, 0, fmt, type, data); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, filt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  const f = new Float32Array(GW * GH * 4); for (let i = 0; i < GW * GH; i++) { f[i * 4] = o.folds[i * 3] / (o.scale || 160); f[i * 4 + 1] = o.folds[i * 3 + 1] / (o.scale || 160); f[i * 4 + 2] = o.folds[i * 3 + 2] / (o.scale || 160); }
  const T = {}; T.P = tex(0, GW, GH, gl.RGBA32F, gl.RGBA, gl.FLOAT, f, gl.NEAREST);
  T.T = tex(1, 1, 1, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4), gl.LINEAR);
  T.B = tex(2, 1, 1, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]), gl.LINEAR);
  const SZ = o.shadow || 2048;
  const dt = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT32F, SZ, SZ); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  gl.activeTexture(gl.TEXTURE3); T.S = dt(); 
  const sCmp = gl.createSampler(), sRaw = gl.createSampler();
  gl.samplerParameteri(sCmp, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.samplerParameteri(sCmp, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  gl.samplerParameteri(sCmp, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.samplerParameteri(sCmp, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.samplerParameteri(sRaw, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.samplerParameteri(sRaw, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, T.S, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  // mesh
  let cols = Math.floor((GW - 1) / step) + 1, rows = Math.floor((GH - 1) / step) + 1; let ibuf = gl.createBuffer(), count = 0;
  function mesh(x0, x1, y1) { const a = Math.max(0, Math.floor(x0 / step)), b = Math.min(cols - 1, Math.ceil(x1 / step)), d = Math.min(rows - 1, Math.ceil(y1 / step)); const ix = new Uint32Array((b - a) * d * 6); let k = 0; for (let j = 0; j < d; j++) for (let i = a; i < b; i++) { const p = j * cols + i; ix[k++] = p; ix[k++] = p + 1; ix[k++] = p + cols; ix[k++] = p + 1; ix[k++] = p + cols + 1; ix[k++] = p + cols; } count = k; gl.bindVertexArray(null); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); }
  const norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function lightM(L, box) { const z = L, x = norm(cross([0, 0, 1], z)), y = cross(z, x); let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const X of [box[0], box[1]]) for (const Y of [box[2], box[3]]) for (const Z of [box[4], box[5]]) { const p = [X, Y, Z], q = [dot(p, x), dot(p, y), dot(p, z)]; q.forEach((v, i) => { lo[i] = Math.min(lo[i], v); hi[i] = Math.max(hi[i], v); }); } const s = [2 / (hi[0] - lo[0]), 2 / (hi[1] - lo[1]), -2 / (hi[2] - lo[2])], t = [-(hi[0] + lo[0]) / (hi[0] - lo[0]), -(hi[1] + lo[1]) / (hi[1] - lo[1]), (hi[2] + lo[2]) / (hi[2] - lo[2])]; const A = [x, y, z], m = new Float32Array(16); for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) m[c * 4 + r] = A[r][c] * s[r]; m[12] = t[0]; m[13] = t[1]; m[14] = t[2]; m[15] = 1; return { m, span: hi[0] - lo[0] }; }
  const SUN = norm(o.sun || [-.80, .34, .47]);
  const S = { view: [80, -40, 560, 360], cam: [360, -330, 640], W: [-400, 0, 80, 360], B: [0, 0, 0, 0], H: [360, 0, 0, 70], R: [1, 0, 0, 0], text: [80, 0, 560, 360], stripe: [420, 5, 0, 0], pitch: .9, baked: 1, gobo: [330, 120, 260, 1], floor: .44, albedo: 1, snap: .55, head: [-10, -10, 1, 1] };
  function common(p) { const u = p.u; gl.useProgram(p.p); const v4 = (n, a) => u[n] && gl.uniform4f(u[n], a[0], a[1], a[2], a[3] || 0); v4('uW', S.W); v4('uB', S.B); v4('uH', S.H); v4('uR', S.R); v4('uV', S.view); v4('uC', S.cam); v4('uTr', S.text); v4('uSt', S.stripe); v4('uGo', S.gobo); v4('uHd', S.head); const i1 = (n, i) => u[n] && gl.uniform1i(u[n], i); i1('uP', 0); i1('uT', 1); i1('uBk', 2); i1('uS', 3); i1('uSd', 4); i1('uStep', step); u.uGrid && gl.uniform2f(u.uGrid, cols, rows); u.uL && gl.uniformMatrix4fv(u.uL, false, LM.m); u.uSun && gl.uniform3f(u.uSun, ...SUN); u.uSoft && gl.uniform1f(u.uSoft, 1 / LM.span); u.uPitch && gl.uniform1f(u.uPitch, S.pitch); u.uBaked && gl.uniform1f(u.uBaked, S.baked); u.uFloor && gl.uniform1f(u.uFloor, S.floor); u.uAlbedo && gl.uniform1f(u.uAlbedo, S.albedo); u.uSnap && gl.uniform1f(u.uSnap, S.snap); }
  let LM = lightM(SUN, [S.view[0] - 90, S.view[0] + S.view[2] + 40, -50, 470, 0, 150]);
  return {
    gl, S, SUN, T, P2, lightM, common, fb, SZ, mesh, get count() { return count; }, get step() { return step; }, setLM(m) { LM = m; }, prog, COMMON, tex, sRaw, sCmp,
    fit() { LM = lightM(SUN, [Math.max(0, S.view[0] - 110), Math.min(720, S.view[0] + S.view[2] + 50), -50, Math.min(480, S.view[1] + S.view[3] + 90), 0, 150]); mesh(S.view[0] - 110, S.view[0] + S.view[2] + 110, S.view[1] + S.view[3] + 150); },
    text(c) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T.T); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); },
    light(img) { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, T.B); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img); },
    draw() {
      gl.bindVertexArray(null); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      for (const i of [3, 4]) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, null); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SZ, SZ); gl.clear(gl.DEPTH_BUFFER_BIT); common(P2); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0); gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, T.S); gl.bindSampler(3, sCmp); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, T.S); gl.bindSampler(4, sRaw);
      common(P3); gl.depthMask(false); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true);
      common(P1); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0);
    },
    coarser() { step = 2; cols = Math.floor((GW - 1) / 2) + 1; rows = Math.floor((GH - 1) / 2) + 1; this.fit(); },
    lost: () => gl.isContextLost()
  };
}
