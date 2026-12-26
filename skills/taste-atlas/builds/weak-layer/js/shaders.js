// One material for all snow. Every point knows where it lay in the snowpack and takes its grain and its light from that,
// so a block that breaks off shows the right layers on every side.

const material = /* glsl */`
precision highp float; precision highp sampler2DArray;
uniform sampler2DArray uGrain;
uniform sampler2D uHoar, uTitle;
uniform float uTop[9];      // top of each layer, cm below the surface
uniform float uPx;          // device pixels per cm at the cut
uniform vec2 uSun, uRes;    // where the sun stands behind the snow, device px
uniform float uDim;         // 0 before, 1 after the slide: the light goes a little cooler
uniform vec3 uTitleBox;     // left edge, width, height of the carved name in cm
uniform float uStretch, uGap; // the reading walls are longer than the real layers; uGap: an open crack shows dark
uniform float uTitleOn, uEye; // uEye: 1 once the visitor has been told, the weak layer is then easier to see

float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float n1(float x){ float i=floor(x),f=x-i; f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f)*2.-1.; }
float n2(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y)*2.-1.; }

// the light left at a depth: white at the skin, then blue, then night
vec3 ramp(float d){
  vec3 c=mix(vec3(.985,.99,1.),vec3(.865,.935,.972),smoothstep(0.,15.,d));
  c=mix(c,vec3(.72,.855,.93),smoothstep(12.,36.,d));
  c=mix(c,vec3(.55,.745,.875),smoothstep(34.,62.,d));
  c=mix(c,vec3(.17,.425,.60),smoothstep(68.5,71.5,d));
  c=mix(c,vec3(.06,.245,.425),smoothstep(72.,150.,d));
  return mix(c,vec3(.025,.115,.245),smoothstep(150.,200.,d));
}
float gLamp=0.;                                               // the visitor's lamp: grains stand out where the pointer is
int layerAt(float d){ int k=0; for(int i=1;i<9;i++) if(d>=uTop[i]) k=i; return k; }
float grainOf(int k,vec2 uv){
  float t = k<4?float(k): k==4?3.: k==5?2.: float(k)-2.;
  return texture(uGrain,vec3(uv/8.5,t)).r;
}
// p: along the slope and across it. d: depth. crush: how far the frost has collapsed here
vec3 snow(vec2 p,float d,float crush,out float g){
  float pix=1./uPx;
  float w=.45*n1(p.x*.021+3.)+.22*n1(p.x*.083)+.05*n1(p.x*.6);   // no layer is quite level
  float D=d+w*smoothstep(2.,10.,d)*(1.-smoothstep(56.,62.,d))*1.6+w*smoothstep(64.,72.,d)*2.;
  int k=layerAt(D);
  float near=smoothstep(.10,.03,pix);                            // 1 when single grains can be seen
  g=grainOf(k,p);
  float amp = k==0?.42: k==1?.34: k==2?.55: k<=4?.36: k==5?.62: k==6?.40: k==7?.46: .9;
  amp*=1.+1.5*gLamp*near;
  vec3 c=ramp(D<uTop[6]?D:71.5+(D-uTop[6])*uStretch);
  float s=n1(D*(k==1?1.9:.62)+17.*float(k)+.35*n1(p.x*.013)), s2=n1(D*.23+5.+.2*n1(p.x*.02)); // every snowfall inside a layer
  c*=1.+(.030*s+.045*s2)*(d<62.?.75:1.7)*(k==8?0.:1.);
  if(k==2){ c=mix(c,vec3(.62,.80,.905),.75); c*=1.-.07*smoothstep(1.2*pix+.5,0.,abs(D-uTop[2])); }
  if(k==5){ c=mix(c,vec3(.46,.69,.82),.85)*(1.-.05*s); c+=.13*smoothstep(1.1,0.,D-uTop[5]); }
  if(k==8) c=mix(vec3(.30,.25,.20),vec3(.085,.07,.065),smoothstep(0.,9.,D-uTop[8]));
  // the dark side of a grain takes the blue of its depth, the bright side lets light through
  float q=(g-.5)*amp*mix(.35,1.,near);
  c = q<0. ? c*(1.+q*vec3(1.5,1.05,.72)) : c+q*(vec3(1.02)-c)*vec3(1.,1.02,1.04)*(k>=6?.75:1.25);
  // the weak layer, 3 mm: feathers up close, a grey thread from far away
  float up=uTop[5]-d, hh=uTop[5]-uTop[4];
  if(up>-.4*max(pix,.02) && up<hh+2.*pix){
    vec2 u=vec2(p.x/8.5333,1.-clamp(up/(hh*1.55),0.,1.));
    vec2 t=vec2(texture(uHoar,vec2(u.x,u.y*.5)).r,texture(uHoar,vec2(u.x,.5+u.y*.5)).r);
    vec3 f=mix(vec3(.23,.36,.47),mix(vec3(.38,.52,.62),vec3(.93,.97,1.),smoothstep(.35,.85,t.x)),t.y);
    float cover=clamp((min(up+pix*.5,hh)-max(up-pix*.5,0.))/pix*(1.+uEye*.6),0.,1.);
    vec3 line=mix(vec3(.335,.43,.505),f,smoothstep(.10,.035,pix));
    c=mix(c,line,cover*(1.-crush)*mix(.92,1.,near));
  }
  return c;
}
`;

export const snowVert = /* glsl */`#version 300 es
precision highp float; precision highp sampler2D;
layout(location=0) in vec3 aMat;    // where it lay in the snow
layout(location=1) in vec3 aFace;   // which way it faced
layout(location=2) in vec2 aEdge;   // x: 0 on a broken edge, 1 inside. y: which block it belongs to, 0 for snow that stays
uniform sampler2D uBody;            // three texels a block: place, turn, broken / first centre, yaw / drift, size
uniform vec2 uV, uA, uS, uScreen, uRot; uniform float uD, uScale;
uniform mat4 uLight; uniform vec3 uCrack; uniform bool uDepthOnly; // uCrack: where it starts, how far it has run, how deep the slab drops
uniform float uNear;  // things closer than half of this are cut off
uniform float uShear; // how steeply everything rises away from you, for the column test
uniform float uLumps; // from this number on, pieces are small round lumps
out vec3 vPos, vMat, vNor, vFace, vSh; out float vEdge, vLump;
void main(){
  vec3 p=aMat, n=aFace; float e=aEdge.x; int i=int(aEdge.y+.5);
  if(i>0){
    vec4 a=texelFetch(uBody,ivec2(0,i),0), b=texelFetch(uBody,ivec2(1,i),0), c=texelFetch(uBody,ivec2(2,i),0);
    vec3 q=(p-b.xyz)*c.w; float cy=cos(b.w), sy=sin(b.w), ca=cos(a.z), sa=sin(a.z);
    q=vec3(q.x*cy+q.z*sy,q.y,q.z*cy-q.x*sy); n=vec3(n.x*cy+n.z*sy,n.y,n.z*cy-n.x*sy);
    q=vec3(q.x*ca-q.y*sa,q.x*sa+q.y*ca,q.z); n=vec3(n.x*ca-n.y*sa,n.x*sa+n.y*ca,n.z);
    p=q+vec3(a.xy,b.z)+c.xyz;
    p.y-=uCrack.z*smoothstep(uCrack.y,uCrack.y-26.,abs(b.x-uCrack.x+(p.x-a.x)));
    p.z-=(1.-e)*.8*a.w; e=1.-(1.-e)*a.w;
  }
  if(aEdge.x<3.5) p.y-=uShear*p.z;
  vLump=aEdge.y>=uLumps?1.:0.; vPos=p; vMat=aMat; vNor=n; vFace=aFace; vEdge=e;
  vec4 l=uLight*vec4(p,1.); vSh=l.xyz*.5+.5;
  if(uDepthOnly){ gl_Position=l; return; }
  float w=(uD-p.z)/uD;
  vec2 q=uV+(p.xy-uV)/w-uA; q=vec2(q.x*uRot.x+q.y*uRot.y,-q.x*uRot.y+q.y*uRot.x)*uScale;
  vec2 px=uS+vec2(q.x,-q.y);
  gl_Position=vec4((px.x/uScreen.x*2.-1.)*w,(1.-px.y/uScreen.y*2.)*w,w-uNear,w);
}`;

export const snowFrag = /* glsl */`#version 300 es
${material}
in vec3 vPos, vMat, vNor, vFace, vSh; in float vEdge, vLump;
uniform mediump sampler2DShadow uShadow; uniform float uHasShadow, uTopY, uCut; uniform vec3 uSunDir, uHaze, uCrack; uniform float uSkin, uShear;
uniform vec4 uCutEdge[20]; uniform int uCuts; uniform vec3 uLook; uniform float uNearCut, uCutEnd; // the first letter as a real hole: its outline, where the eye is, how near we are
uniform vec3 uLamp;
out vec4 o;
bool inCut(vec2 p){ bool on=false; for(int i=0;i<uCuts;i++){ vec4 e=uCutEdge[i]; if((e.y>p.y)!=(e.w>p.y) && p.x<e.x+(p.y-e.y)/(e.w-e.y)*(e.z-e.x)) on=!on; } return on; }
// the way to the nearest edge: distance, and how much that wall looks towards the light
vec2 edgeNear(vec2 p){ vec2 r=vec2(99.,0.); for(int i=0;i<uCuts;i++){ vec4 e=uCutEdge[i]; vec2 a=e.xy,b=e.zw-e.xy; float k=clamp(dot(p-a,b)/dot(b,b),0.,1.), l=distance(p,a+b*k); if(l<r.x) r=vec2(l,dot(normalize(vec2(b.y,-b.x)),vec2(.78,.62))); } return r; }
// what you see in the hole: follow the look until it meets a side wall or the back
vec3 inside(vec2 p){
  const float Z=15.; vec2 v=(p-uLook.xy)*Z/uLook.z; float t=1.; vec2 n=vec2(0.);
  for(int i=0;i<uCuts;i++){ vec4 e=uCutEdge[i]; vec2 b=e.zw-e.xy, w=e.xy-p; float k=v.x*b.y-v.y*b.x; if(abs(k)<1e-5) continue; float s=(w.x*b.y-w.y*b.x)/k, u=(w.x*v.y-w.y*v.x)/k; if(s>0.&&s<t&&u>=0.&&u<=1.){ t=s; n=normalize(vec2(b.y,-b.x)); } }
  vec2 q=p+v*t; float d=uTopY-q.y, g; vec3 c;
  if(t<1.){                                                         // a side wall: the same layers, seen along the cut
    float z=t*Z, l=dot(n,vec2(.78,.62)); c=snow(vec2(z+61.,q.y+q.x*.6),d,0.,g);
    vec3 far=mix(vec3(.10,.38,.60),vec3(.03,.19,.38),smoothstep(0.,62.,d));
    c=mix(c*mix(vec3(.50,.68,.84),vec3(1.06,1.03,.98),smoothstep(-.7,.75,l)),far*(1.1+.8*max(l,0.)),smoothstep(0.,1.,t)*.72);
    c+=vec3(.16,.22,.22)*exp(-z*.8)*(.7+.7*max(l,0.));             // light goes through the thin front of the wall
  } else {
    vec2 e=edgeNear(q); g=texture(uGrain,vec3(q/8.5,d<33.?1.:3.)).r;
    c=mix(vec3(.105,.375,.585),vec3(.03,.185,.37),smoothstep(0.,62.,d))*(.76+.48*g)*(1.+.06*n1(d*.62+3.)+.05*n1(d*1.9));
    c*=mix(.62,1.,smoothstep(0.,7.,e.x)); c+=vec3(.07,.20,.25)*max(e.y,0.)*exp(-e.x/4.5);
    c+=vec3(.05,.13,.17)*exp(-pow((q.x-uLook.x-7.+(q.y-uLook.y)*.35)/7.,2.))*(.7+.6*g);   // daylight on the snow behind
  }
  return c*(1.+.5*gLamp);
}
float lit(){
  if(uHasShadow<.5||any(lessThan(vSh,vec3(0.)))||any(greaterThan(vSh,vec3(1.)))) return 1.;
  float s=0.; for(int i=0;i<4;i++) s+=texture(uShadow,vec3(vSh.xy+(vec2(float(i&1),float(i>>1))-.5)*(2.4+step(vMat.y,1.)*4.)/1024.,vSh.z-.005));
  return s*.25;
}
void main(){
  if(uSkin>.5 && abs(vPos.x-uCrack.x)<uCrack.y-uSkin) discard;            // the unbroken slab, until the crack has passed
  vec3 f=abs(vFace), c, N=normalize(vNor); float g, d=uTopY-vMat.y;
  vec2 fc=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  float back=exp(-dot(fc-uSun,fc-uSun)/(uRes.y*uRes.y*.20));      // the sun, coming through
  gLamp=uLamp.z>0.?exp(-dot(fc-uLamp.xy,fc-uLamp.xy)/(uLamp.z*uLamp.z)):0.;
  float open=1.-smoothstep(0.,1.,vEdge);                           // near a fresh break
  if(vEdge>1.5 && vEdge<3.5){                                       // the shovel
    float n=dot(N,uSunDir); c=vEdge<2.5?vec3(1.,.80,.10):vec3(.10,.16,.22); c*=.62+.45*clamp(n,-.3,1.)*lit()+.12*N.y; c+=pow(max(n,0.),9.)*.18;
  } else if(vLump>.5){                                                     // crumbs
    float n=dot(N,uSunDir)*lit(); g=n2(vMat.xy*1.1)*.5+n2(vMat.yz*2.3)*.3;
    c=mix(vec3(.56,.70,.83),vec3(1.,.975,.945),smoothstep(-.35,.75,n+g*.35))*(1.+.10*N.y);
  } else if(f.z>=f.x && f.z>=f.y){                                         // the cut face
    float crush=vMat.x>uCut?smoothstep(uCrack.y,uCrack.y-10.,abs(vPos.x-uCrack.x)):0.;
    c=snow(vMat.xy,d,crush,g);
    c*=1.+back*(d<70.?.08:.45)*vec3(1.05,1.,.92);
    c=mix(c,vec3(1.,.975,.925),exp(-max(d,0.)/3.2)*.8);
    if(uGap>0.){ float px=1./uPx; c=mix(c,vec3(.03,.13,.25),uGap*crush*(1.-smoothstep(.15+px*.5,.15+px*1.5,abs(d-62.15)))); }
    // the name, cut into the wall: blue inside, shadow under the upper lip, light on the lower one
    if(uTitleOn>.001 && d<62. && vMat.z>-8.){
      vec3 wall=c; vec2 u=vec2((vMat.x-uTitleBox.x)/uTitleBox.y,(d-(62.-uTitleBox.z)*.5)/uTitleBox.z);
      if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){
        vec2 t=texture(uTitle,u).rg, e=vec2(1.1/uTitleBox.y,1.5/uTitleBox.z);
        float above=texture(uTitle,u-vec2(e.x*1.2,e.y*2.)).g, under=texture(uTitle,u+vec2(e.x*.6,e.y*1.2)).g;
        vec3 hole=mix(vec3(.12,.40,.60),vec3(.035,.20,.385),smoothstep(0.,62.,d));
        hole*=(.84+.32*g)*(1.-.34*(1.-above))*(1.+.05*n1(d*.62+3.)); hole+=vec3(.15,.20,.21)*(1.-under)*(1.-u.y*.3); hole*=1.+back*.5;
        c=mix(c,hole,smoothstep(.35,.65,t.r)*uTitleOn);
        if(uNearCut>0. && u.x<uCutEnd){
          vec2 q=vMat.xy+.10*vec2(n1(vMat.y*.9),n1(vMat.x*.8+4.))+.025*vec2(n1(vMat.y*6.),n1(vMat.x*5.+4.)); vec2 e=edgeNear(q); float px=1./uPx; // sawn by hand
          float rim=smoothstep(.22,.03,e.x); vec3 r=inCut(q)?mix(inside(q),mix(wall,vec3(1.),.45),smoothstep(px*1.2,0.,e.x)):mix(wall,vec3(1.,.995,.98),rim*(.30+.35*max(-e.y,0.)));
          c=mix(c,r,uNearCut);
        }
      }
    }
    c=mix(c,vec3(.965,.98,.995),open*(.42+.3*n2(vMat.xy*.8)));
    c*=1.+.22*N.x;
  } else if(f.y>=f.x){                                              // the surface, the bed, and the undersides
    float bed=step(vMat.y,1.)*step(0.,vFace.y)*step(vEdge,3.5), kind=bed>.5?2.:0.;
    vec2 m=vMat.xz; vec3 fine=vec3(1.)-smoothstep(vec3(.15),vec3(.8),fwidth(m.y)*vec3(.09,.26,.9));  // ripples too small to see here are left out
    #define RIPPLE(q) (n2((q)*vec2(.021,.045))*.8+n2((q)*vec2(.05,.09)+3.)*.5*fine.x+n2((q)*vec2(.14,.26)+7.)*.22*fine.y+n2((q)*vec2(.55,.9))*.07*fine.z)
    float r=RIPPLE(m), r2=RIPPLE(m+vec2(2.2,-1.2));
    g=texture(uGrain,vec3(m/8.5,kind)).r;
    float L=lit(), sun=N.y<-.2?0.:L*clamp(dot(N,uSunDir)*(uShear>0.?1.42:2.1)+(r2-r)*(uShear>0.?1.5:2.6),0.,1.25);
    c=mix(mix(vec3(.60,.745,.885),vec3(.50,.68,.835),bed),mix(uShear>0.?vec3(.985,.985,.98):vec3(1.02,.975,.93),vec3(.80,.875,.925),bed),clamp(sun,0.,1.))*(.985+.05*r+(g-.5)*.12);
    if(vFace.y<0.) c=snow(m,d,1.,g)*vec3(.72,.84,.95);
    if(bed>.5){ // a glassy crust: it mirrors the low sun, with crushed frost left on it
      c+=pow(clamp(1.-abs(fc.x-uSun.x)/(uRes.x*.6),0.,1.),2.)*L*.14*vec3(1.,.95,.86);
      c=mix(c,vec3(.97,.985,1.),smoothstep(.60,.72,texture(uGrain,vec3(m/23.,3.)).r)*.35);
    }
    c+=step(.9965,h2(floor(m*2.6)))*L*.5*(1.-bed*.4)*fine.z;
  } else {                                                          // broken faces: crown wall and the ends of blocks
    c=snow(vMat.zy+vec2(31.,0.),d,0.,g);
    float n=max(dot(N,uSunDir),0.)*lit();
    c=mix(c*vec3(.70,.80,.90),mix(c,vec3(1.03,.975,.93),.52),clamp(n*1.9,0.,1.));
    c*=1.+.05*n2(vMat.zy*.35)+.04*n2(vMat.zy*1.7);
  }
  if(uShear>0. && f.y<.5 && vEdge<1.5) c*=mix(vec3(.60,.71,.82),vec3(1.),smoothstep(-36.,-3.,vPos.z)); // the narrow cut behind the column is in shade
  c=mix(c,c*vec3(.86,.915,.985),uDim*.65);
  c=mix(c,uHaze,1.-exp(-max(-vPos.z-20.,0.)/520.));
  o=vec4(c+(h2(fc+.5)-.5)/160.,1.);
}`;

export const emptyFrag = /* glsl */`#version 300 es
precision mediump float; void main(){}`;

export const skyVert = /* glsl */`#version 300 es
precision highp float; const vec2 q[3]=vec2[3](vec2(-1,-1),vec2(3,-1),vec2(-1,3)); void main(){ gl_Position=vec4(q[gl_VertexID],.9999,1.); }`;
export const skyFrag = /* glsl */`#version 300 es
precision highp float; uniform vec2 uSun,uRes; uniform float uDim; out vec4 o;
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main(){
  vec2 f=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y); float r=length((f-uSun)/uRes.y);
  vec3 c=mix(vec3(.56,.745,.88),vec3(.87,.915,.945),exp(-r*2.));
  c=mix(c,vec3(1.,.95,.89),exp(-r*r*13.)*.9); c+=vec3(1.,.95,.86)*(exp(-r*30.)*.5+smoothstep(.030,.026,r))*(1.-uDim);
  c=mix(c,vec3(.55,.70,.835)+.12*exp(-r*2.),uDim*.6);
  o=vec4(c+(h2(f)-.5)/128.,1.);
}`;

// powder: soft cards that carry their own thickness and light
export const puffVert = /* glsl */`#version 300 es
precision highp float;
layout(location=0) in vec4 aPuff;  // place and size in cm
layout(location=1) in vec4 aLook;  // thickness, turn, picture, how blue
uniform vec2 uV, uA, uS, uScreen, uRot; uniform float uD, uScale;
uniform float uNear; out vec2 vUv; out vec2 vLook; out float vTurn;
void main(){
  vec2 c=vec2(float(gl_VertexID&1),float(gl_VertexID>>1)); vec3 p=aPuff.xyz; float w=(uD-p.z)/uD;
  vec2 q=uV+(p.xy-uV)/w-uA; q=vec2(q.x*uRot.x+q.y*uRot.y,-q.x*uRot.y+q.y*uRot.x)*uScale;
  float s=sin(aLook.y), k=cos(aLook.y); vec2 r=(c-.5)*2.*aPuff.w*uScale/w; r=vec2(r.x*k-r.y*s,r.x*s+r.y*k);
  vec2 px=uS+vec2(q.x,-q.y)+r;
  gl_Position=vec4((px.x/uScreen.x*2.-1.)*w,(1.-px.y/uScreen.y*2.)*w,w-uNear,w);
  vUv=(c+vec2(mod(aLook.z,2.),floor(aLook.z/2.)))*.5; vLook=aLook.xw; vTurn=aLook.y;
}`;
export const puffFrag = /* glsl */`#version 300 es
precision mediump float; uniform sampler2D uPuff; in vec2 vUv; in vec2 vLook; out vec4 o;
void main(){ vec2 t=texture(uPuff,vUv).rg; float a=t.r*vLook.x; vec3 c=mix(vec3(.62,.75,.875),vec3(1.,.985,.955),clamp(t.g*1.25-vLook.y,0.,1.)); o=vec4(c*a,a); }`;

// the cloud of powder, over the whole picture: two depths of billows that rise, hang and settle
export const cloudFrag = /* glsl */`#version 300 es
precision highp float; uniform vec2 uRes, uSun; uniform float uCover, uTime; uniform vec3 uFront; out vec4 o; // uFront: how high a point is above the ground of the cloud
float h2(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*43.7); }
float n2(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y)*2.-1.; }
const mat2 R=mat2(.8,.6,-.6,.8);
float soft(vec2 p){ return n2(p)*.6+n2(R*p*2.1+4.)*.3; }
float puffs(vec2 p){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*abs(n2(p)); p=R*p*2.03+7.1; a*=.52; } return s; }        // round lobes with creases between them
vec4 bank(vec2 uv,float size,float late,float dark){
  float h=dot(uv,uFront.xy)+uFront.z; vec2 q=uv*size+vec2(-uTime*.045,-uTime*.03-uCover*.55)*size*.5+late*9.;
  q+=.22*vec2(soft(q*.8+uTime*.03),soft(q*.8+11.-uTime*.025)); vec2 d=uSun/uRes.y-uv, s=d/(length(d)+.45)*.13;
  float n=puffs(q), m=puffs(q+s*size), a=smoothstep(0.,.34,uCover*1.6-late-h*1.02+(n-.30)*1.5);
  float l=clamp(.46+(n-m)*1.55+(n-.33)*.95+soft(q*.55+20.)*.28,0.,1.);                  // the tops of the lobes and the side to the sun are bright
  vec3 c=mix(vec3(.56,.69,.815),vec3(1.,.985,.955),smoothstep(.02,1.,l)); c=mix(c,c*vec3(.87,.925,.97),dark);
  return vec4(c,a);
}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes.y; vec4 a=bank(uv,2.1,0.,1.), b=bank(uv+vec2(.3,0.),1.25,.34,0.);
  vec3 c=mix(a.rgb,b.rgb,b.a); float f=1.-(1.-a.a)*(1.-b.a); vec2 s=vec2(uSun.x,uSun.y)/uRes.y; c+=vec3(.10,.075,.03)*exp(-dot(uv-s,uv-s)*5.);
  o=vec4(min(c,1.)*f,f);
}`;
export const layFrag = /* glsl */`#version 300 es
precision mediump float; uniform sampler2D uPic; out vec4 o; void main(){ o=texture(uPic,gl_FragCoord.xy/2./vec2(textureSize(uPic,0))); }`;
