// The water, in five small programs. Page positions are in css px, heights in
// metres. Read COMPOSITE last to first: it is one line of light, from the sun,
// through the surface, to the sand, and back up to the eye.

const HEAD = `#version 300 es
precision highp float; precision highp sampler2D; precision highp sampler2DArray;
`;
export const QUAD = HEAD + `in vec2 a; out vec2 v; void main(){ v=a*.5+.5; gl_Position=vec4(a,0.,1.); }`;

// Sand tile: height, slope in x, slope in y, from one grey picture.
export const SLOPES = HEAD + `
uniform sampler2D uPic; in vec2 v; out vec4 o;
void main(){ vec2 e=1./vec2(textureSize(uPic,0)); float h=texture(uPic,v).r;
  float dx=texture(uPic,v+vec2(e.x,0.)).r-texture(uPic,v-vec2(e.x,0.)).r;
  float dy=texture(uPic,v+vec2(0.,e.y)).r-texture(uPic,v-vec2(0.,e.y)).r;
  o=vec4(h,dx*.5+.5,dy*.5+.5,1.); }`;

// Small waves that repeat without a seam: height, slope x, slope y.
export const WAVES = HEAD + `
uniform float uTime; in vec2 v; out vec4 o;
const float T=6.2831853;
float h1(float n){ return fract(sin(n*91.345)*47453.5453); }
void main(){ vec3 s=vec3(0.);
  for(int i=0;i<30;i++){ float f=float(i);
    float a=(h1(f+1.)-.5)*3.7+.5; float m=1.6+pow(h1(f+7.),1.7)*15.;
    vec2 k=floor(vec2(cos(a),sin(a))*m+.5); if(dot(k,k)<.5) k=vec2(1.,1.);
    float n=length(k), amp=.62/pow(n,1.42), w=sqrt(n)*1.18*(.8+.4*h1(f+3.));
    float ph=dot(k,v)*T+w*uTime+h1(f+13.)*T;
    float e=exp(sin(ph)-1.);                       // sharper on top than below, like real waves
    s+=vec3(e-.42, k*T*e*cos(ph)*.16)*amp; }
  o=vec4(s,1.); }`;

// Light on the bottom: a fine net is bent by the waves; where it bunches up, the light is stronger.
export const NET_V = HEAD + `
uniform sampler2D uWave; uniform float uFocus; in vec2 a; out vec2 vOld; out vec2 vNew;
void main(){ vec2 p=a*1.3-.15; vec2 g=textureLod(uWave,p,0.).yz; vec2 q=p-g*uFocus; vOld=p; vNew=q; gl_Position=vec4(q*2.-1.,0.,1.); }`;
export const NET_F = HEAD + `
in vec2 vOld; in vec2 vNew; out vec4 o;
void main(){ float a=length(cross(vec3(dFdx(vOld),0.),vec3(dFdy(vOld),0.))), b=length(cross(vec3(dFdx(vNew),0.),vec3(dFdy(vNew),0.)));
  o=vec4(vec3(min(a/max(b,1e-9),9.))*.5,1.); }`;

// A sheet of water that answers: rings from your finger, slow swell from the open sea.
export const RINGS = HEAD + `
uniform sampler2D uPrev, uGround; uniform vec2 uShift, uCell, uOrigin, uGridSize; uniform float uLevel, uTime, uWide; uniform vec4 uTouch;
in vec2 v; out vec4 o;
void main(){ vec2 e=1./vec2(textureSize(uPrev,0)); vec2 q=v+uShift;
  vec2 c=texture(uPrev,q).rg; bool gone=q.y<0.||q.y>1.; if(gone) c=vec2(0.);
  vec2 p=uOrigin+v*uCell/e;
  float l=texture(uPrev,q-vec2(e.x,0.)).r, r=texture(uPrev,q+vec2(e.x,0.)).r, d=texture(uPrev,q-vec2(0.,e.y)).r, u=texture(uPrev,q+vec2(0.,e.y)).r;
  float dep=uLevel-texture(uGround,p/uGridSize).r;
  float c2=clamp(dep*.55,.02,.42);
  float vel=(c.g+c2*((l+r+d+u)*.25-c.r)*1.9)*.991, h=c.r+vel;
  h*=.997*smoothstep(-.01,.06,dep);
  vec2 t=p-uTouch.xy; h+=uTouch.z*exp(-dot(t,t)/(uTouch.w*uTouch.w))*smoothstep(.0,.1,dep);
  float side=min(p.x,uWide-p.x);
  h+=.0032*smoothstep(26.,0.,side)*sin(uTime*2.1+p.y*.011+sin(p.y*.004)*3.)*step(.02,dep);
  o=vec4(clamp(h,-.6,.6),clamp(vel,-.5,.5),0.,1.); }`;

// Foam: born where the edge moves, carried along, thins out.
export const FOAM = HEAD + `
uniform sampler2D uPrev, uGround, uRings, uSand; uniform vec2 uShift, uOrigin, uSize, uGridSize; uniform float uLevel, uRate, uTime, uDt;
in vec2 v; out vec4 o;
SWASH
void main(){ vec2 p=uOrigin+v*uSize; vec2 e=vec2(14.)/uGridSize; vec2 g=p/uGridSize;
  float h=texture(uGround,g).r;
  vec2 up=vec2(texture(uGround,g+vec2(e.x,0.)).r-texture(uGround,g-vec2(e.x,0.)).r, texture(uGround,g+vec2(0.,e.y)).r-texture(uGround,g-vec2(0.,e.y)).r);
  float sw=swash(p,uTime), sv=(sw-swash(p,uTime-.12))/.12;
  float dep=uLevel+sw+(texture(uSand,p/900.).r-.5)*.03-h;
  vec2 dir=up/(length(up)+.02);
  float run=clamp(uRate*.9+sv*22.,-1.6,1.6);
  vec2 q=v+uShift-(dir*run*46.*uDt*smoothstep(.9,.0,dep)+vec2(5.,2.)*uDt)/uSize;
  float f=(q.y<0.||q.y>1.)?0.:texture(uPrev,q).r;
  f*=exp(-uDt*(.22+.42*smoothstep(.35,.0,dep)+3.*step(dep,-.015)));
  float px=dep*28./(length(up)+.004);                    // how far inside the edge this is, so flat sand gets a line of foam and no carpet
  float edge=smoothstep(-3.,1.,px)*smoothstep(22.,3.,px);
  f+=edge*uDt*(.9*max(0.,sv*26.)+1.8*clamp(abs(uRate),0.,1.4)+.26);
  float w=texture(uRings,v).r; f+=uDt*3.*smoothstep(.05,.16,w)*smoothstep(.5,.05,dep)*step(0.,dep);
  o=vec4(min(f,1.),0.,0.,1.); }`;

// The edge breathes: a few centimetres up and down, never everywhere at once.
const SWASH = `
float swash(vec2 p,float t){ return .021*sin(t*.86+p.x*.0061+2.3*sin(p.y*.0047+p.x*.0021))+.012*sin(t*1.43-p.x*.0113+p.y*.0087)+.006*sin(t*2.7+p.x*.031+p.y*.023); }`;

export const COMPOSITE = HEAD + `
uniform sampler2D uGround,uSand,uLace,uWave,uNet,uRings,uFoam,uSince,uSprite;
uniform sampler2DArray uMask,uPaint;
uniform vec2 uOrigin,uSize,uGridSize,uRipple; uniform float uLevel,uTime,uTile,uLayers,uHalf,uRoadEnd,uGrain,uCalm;
uniform vec3 uSun,uSky,uGlass; uniform vec4 uLight; // towards the light x, y; how low it is; night
uniform vec4 uPoles[14]; uniform vec4 uCar; uniform float uCarOn,uTall;
in vec2 v; out vec4 o;
SWASH
vec3 lin(vec3 c){ return c*c*(c*.305+.695); }
vec3 at(sampler2DArray s,vec2 p){ float t=p.y/uTile,l=floor(t); return texture(s,vec3(p.x/uSize.x,t-l,mod(l,uLayers))).rgb; }
vec4 at4(vec2 p){ float t=p.y/uTile,l=floor(t); return texture(uPaint,vec3(p.x/uSize.x,t-l,mod(l,uLayers))); }
float h21(vec2 p){ p=mod(p,vec2(1021.,1013.)); p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }

// what is on the bottom at p: colour of the ground there, lit
struct Bed{ float h; float smoothH; vec3 col; float ink; float dig; };
float digAt(vec2 p){ return at(uMask,p).g; }

// only the height at p, for finding out how deep the water is
float heightAt(vec2 p, vec4 g, float dug){
  float road=p.y>uRoadEnd+uHalf*.2?0.:1.-smoothstep(uHalf-1.2,uHalf+.6,abs(g.g));
  vec2 w=vec2(sin(p.y*.0031+p.x*.0012),sin(p.x*.0043+1.))*uRipple.y;
  float s=texture(uSand,(p+w)/uRipple.x).r, big=textureLod(uSand,(p*vec2(1.,1.7)+w)/(uRipple.x*2.7),4.5).r;
  float rough=(1.-.80*g.b)*(1.-road)*smoothstep(.30,.56,big);
  return g.r+(s-.5)*.050*rough+(texture(uSand,p/173.).r-.5)*.012*(1.-road)-smoothstep(.30,.92,dug)*.200+smoothstep(.02,.22,dug)*(1.-smoothstep(.22,.45,dug))*.014; }

Bed bed(vec2 p, vec4 g){
  Bed b; b.smoothH=g.r;
  vec3 m=at(uMask,p);
  float road=1.-smoothstep(uHalf-1.2,uHalf+.6,abs(g.g)); if(p.y>uRoadEnd+uHalf*.2) road=0.;
  if(p.y>uRoadEnd-uHalf*4.5) road*=smoothstep(.40,.60,clamp((uRoadEnd-p.y)/(uHalf*4.5),0.,1.)*1.5+(texture(uLace,p/190.).r-.5)*1.3);   // grass takes the last stones
  float turf=smoothstep(5.05,5.5,g.r+(texture(uLace,p/420.).r-.45)*.55)*(1.-road);
  // ripple marks turn slowly with the place
  vec2 w=vec2(sin(p.y*.0031+p.x*.0012),sin(p.x*.0043+1.))*uRipple.y;
  vec4 s=texture(uSand,(p+w)/uRipple.x), s2=textureLod(uSand,(p*vec2(1.,1.7)+w)/(uRipple.x*2.7),4.5);
  float rough=(1.-.80*g.b)*(1.-turf)*(1.-road)*smoothstep(.30,.56,s2.r);
  vec2 sl=(s.gb-.5)*rough;
  // the letter: a trench with a low rim of thrown-up sand
  float e=2.2; float dl=digAt(p-vec2(e,0.)),dr=digAt(p+vec2(e,0.)),du=digAt(p-vec2(0.,e)),dd=digAt(p+vec2(0.,e));
  float dig=smoothstep(.30,.92,m.g), rim=smoothstep(.02,.22,m.g)*(1.-smoothstep(.22,.45,m.g));
  vec2 dg=vec2(dr-dl,dd-du);
  b.dig=dig; b.ink=m.r;
  b.h=g.r+(s.r-.5)*.050*rough+(texture(uSand,p/173.).r-.5)*.012*(1.-road)-dig*.200+rim*.014;
  vec2 grad=sl*3.4-dg*2.9*min(1.,uHalf/32.);
  // hills
  vec2 ge=vec2(9.)/uGridSize, gp=p/uGridSize;
  vec2 hill=vec2(texture(uGround,gp+vec2(ge.x,0.)).r-texture(uGround,gp-vec2(ge.x,0.)).r,texture(uGround,gp+vec2(0.,ge.y)).r-texture(uGround,gp-vec2(0.,ge.y)).r);
  grad+=hill*.95*(1.-road);
  float grain=h21(floor(p*uGrain)), speck=texture(uLace,p/231.).r;
  vec3 sand=mix(vec3(.690,.645,.630),vec3(.800,.770,.755),s2.r*1.1);
  sand*=.93+.14*grain;
  sand=mix(sand,vec3(.36,.29,.29),smoothstep(.985,1.,h21(floor(p*uGrain*.5)+7.))*.6*(1.-g.b));    // bits of shell and stone
  sand=mix(sand,vec3(.93,.90,.86),smoothstep(.988,1.,h21(floor(p*uGrain*.5)+31.))*.8);
  sand*=1.-.10*dig;
  // short salt grass, only where the sea hardly comes
  if(turf>0.){
    vec2 gw=p+vec2(sin(p.y*.021),sin(p.x*.017))*14.;
    float tuft=texture(uLace,gw/173.).r, tuft2=texture(uLace,gw.yx/67.+.3).r, patchy=textureLod(uLace,p/1900.,4.5).r, blade=texture(uSand,vec2(gw.y*1.7,gw.x*.5)/180.).r;
    vec3 grass=mix(vec3(.255,.315,.205),vec3(.50,.53,.37),clamp(tuft*.55+tuft2*.35+blade*.35-.12,0.,1.));
    grass=mix(grass,vec3(.60,.565,.42),smoothstep(.40,.62,patchy+tuft*.12)*.62)*(.90+.2*grain);           // dry patches
    vec2 fc=floor(p/7.); float fl=step(.985,h21(fc+3.))*smoothstep(.36,.28,patchy)*smoothstep(3.2,1.4,length(fract(p/7.)*7.-3.5)); grass=mix(grass,vec3(.80,.42,.55),fl*(1.-g.b));   // thrift
    grass=mix(grass,vec3(.65,.68,.51)*(.88+.16*tuft+.08*grain),g.b*.55);                                   // cut short and pale where words lie
    sand=mix(sand,grass,turf); grad+=vec2(tuft-.5,tuft2-.5)*.42*turf*(1.-.7*g.b); }
  if(road>0.){
    float dS=texture(uGround,(p+vec2(0.,8.))/uGridSize).g-g.g;           // which way the road runs
    float pitch=uHalf*1.05, al=(p.y+g.g*dS/8.*-1.)/pitch, id=floor(al), f=fract(al);
    float lane=step(0.,g.g), tone=h21(vec2(id,lane));
    float joint=min(min(f,1.-f)*pitch, abs(g.g));
    float kerb=smoothstep(uHalf*.86,uHalf*.90,abs(g.g));
    vec3 slab=mix(vec3(.70,.68,.63),vec3(.82,.80,.75),tone)*(.92+.10*grain)*(.94+.12*s2.r);
    slab*=mix(.55,1.,smoothstep(.3,1.5,joint)); slab=mix(slab,vec3(.80,.78,.73)*(.9+.12*h21(vec2(floor(al*2.6),3.))),kerb);
    slab*=mix(1.,.62,smoothstep(1.6,.2,abs(abs(g.g)-uHalf*.88)));
    float worn=smoothstep(uHalf*.13,.0,abs(abs(g.g)-uHalf*.42)); slab*=1.+.07*worn;
    // weed grows on the stones the sea covers most
    float low=smoothstep(3.6,1.9,g.r), weed=smoothstep(.62-.34*low,.80-.30*low,speck*.55+.45*smoothstep(uHalf*.35,uHalf,abs(g.g)))*low;
    slab=mix(slab,vec3(.20,.25,.10)*(.7+.6*speck),weed*.85);
    float drift=smoothstep(.56,.70,s2.r+.12*smoothstep(uHalf*.5,uHalf,abs(g.g))); slab=mix(slab,sand,drift*.75);
    sand=mix(sand,slab,road); grad=mix(grad,vec2(s.g-.5,s.b-.5)*.2,road);
  }
  vec4 pt=m.b<.02?at4(p):vec4(0.);
  sand=mix(sand,lin(pt.rgb/max(pt.a,.004)),pt.a);
  // edge of the road throws a little shade
  float lee=smoothstep(uHalf*1.22,uHalf,abs(g.g))*(1.-road)*step(p.y,uRoadEnd)*step(0.,-g.g*uLight.x); sand*=1.-.34*lee;
  vec3 n=normalize(vec3(-grad,1.)), L=normalize(vec3(uLight.xy*(.55+uLight.z),1.25));
  float lam=max(dot(n,L),0.)/L.z;
  b.col=sand*(uSky*.62+uSun*.60*mix(1.,lam,1.25));
  b.col*=1.-.16*dig;
  return b; }

// Foam is a net of bubbles: whole when it is new, then the holes open and only the walls are left.
float walls(vec2 p){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.;
  for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 o=vec2(x,y), c=i+o, r=o+vec2(h21(c+.5),h21(c+17.5))*.9-f; float q=dot(r,r); if(q<a){ b=a; a=q; } else if(q<b) b=q; }
  return sqrt(b)-sqrt(a); }
float froth(vec2 p,float la,float f){ vec2 w=p+(la-.5)*vec2(34.,-26.); float t=f*(.55+.9*la), a=walls(w/27.), b=walls(w/10.+7.);
  return max(smoothstep(t*.52+.05,t*.52-.07,a)*smoothstep(.04,.20,t),smoothstep(t*t*.85+.07,t*t*.85-.10,b)*smoothstep(.18,.42,t)); }

float shadow(vec2 p){                       // long shadows of tall things, thrown by the low sun
  float s=0., reach=14.+74.*uLight.z; if(uTall>0.){
  float dit=fract(52.9829*fract(dot(floor(p*uGrain),vec2(.06711,.00584))));
  for(int i=0;i<11;i++){ float k=(float(i)+dit+.1)/11.; float t=at(uMask,p+uLight.xy*reach*k).b; s=max(s,smoothstep(k-.02,k+.05,t)); } }
  for(int i=0;i<14;i++){ vec4 q=uPoles[i]; if(q.z<=0.) break; vec2 d=p-q.xy, a=-uLight.xy; float l=clamp(dot(d,a),0.,q.z*(.4+uLight.z)); float w=q.w*(1.+l*.006);
    s=max(s,(1.-smoothstep(w*.55,w*1.1,length(d-a*l)))*(1.-.35*l/(q.z*1.4))); }
  return s; }

void main(){
  vec2 p=uOrigin+vec2(v.x,1.-v.y)*uSize, gp=p/uGridSize;
  vec4 g=texture(uGround,gp); vec3 mk=at(uMask,p);
  vec4 pt=at4(p);
  // 1. the surface
  float sw=swash(p,uTime)*uCalm;
  vec2 vv=vec2(v.x,1.-v.y);
  vec3 rg=texture(uRings,vv).rgb; vec2 re=1./vec2(textureSize(uRings,0));
  vec2 rs=vec2(texture(uRings,vv+vec2(re.x,0.)).r-texture(uRings,vv-vec2(re.x,0.)).r, texture(uRings,vv+vec2(0.,re.y)).r-texture(uRings,vv-vec2(0.,re.y)).r);
  float h0=heightAt(p,g,mk.g);
  // three sizes of wave, each turned another way, so the eye finds no pattern
  mat2 r0=mat2(.94,.342,-.342,.94), r1=mat2(-.24,.97,-.97,-.24), r2=mat2(.71,-.704,.704,.71);
  vec3 w0=texture(uWave,r0*p/430.).xyz, w1=texture(uWave,r1*p/247.+.31).xyz, w2=texture(uWave,r2*p/1370.+.7).xyz;
  float gust=.55+.95*smoothstep(.30,.60,textureLod(uLace,(p-vec2(uTime*11.,uTime*5.))/1700.,5.).r);          // wind comes in patches
  vec2 sl=((w0.yz*r0)*.36+(w1.yz*r1)*.19)*gust+(w2.yz*r2)*.13;
  float since=texture(uSince,vec2(clamp(g.r/6.4,0.,1.),.5)).r;                       // hours since the sea was here
  float flatness=1.;
  float pool=g.r-.018-.010*since-step(13.,since)*9.; 
  float sea=uLevel+sw+w0.x*.010;
  float S=max(sea,pool), open=smoothstep(-.02,.10,uLevel-g.r);                       // open: true sea; else a pool left behind
  float d=S-h0;
  float live=mix(.16,1.,open)*smoothstep(0.,.22,d+.05);
  vec2 slope=(sl*live+rs*2.6*open);
  vec2 e3=vec2(2.5,0.); vec2 brim=(vec2(digAt(p+e3.xy)-digAt(p-e3.xy),digAt(p+e3.yx)-digAt(p-e3.yx)))*(1.-open);     // water in a letter curves up at the bank
  float deep=max(d,0.);
  // 2. the bottom, seen through it
  vec2 bend=-slope*min(deep,.95)*uRipple.z0;
  vec3 col;
  Bed b; if(d>0.){ vec2 q=p+bend; b=bed(q,texture(uGround,q/uGridSize)); } else b=bed(p,g);
  vec3 floorC=b.col;
  float wet=exp(-since/1.7)*.75+.25*step(since,11.); wet=max(wet,smoothstep(-.045,.0,d)); wet*=1.-smoothstep(5.0,5.4,g.r)*step(d,0.);
  floorC*=mix(vec3(1.),vec3(.56,.54,.57),wet);
  floorC=mix(floorC,vec3(.006,.020,.020)*(.6+uSky)*.5,min(1.,b.ink*1.08)*.98);
  float sh=shadow(p+bend*.6); floorC*=1.-sh*vec3(.62,.56,.46)*(1.-.45*uLight.w);
  // 3. light on the bottom
  if(d>0.){
    float focus=smoothstep(.015,.45,deep), lod=mix(4.2,.3,smoothstep(.0,.5,deep))+smoothstep(1.2,3.,deep)*2.;
    vec2 cq=(p+bend*1.5+uLight.xy*deep*16.)/430.;
    float ca=textureLod(uNet,cq,lod).r*2., cb=textureLod(uNet,vec2(cq.y,-cq.x)*1.74+.31,lod).r*2.;
    float c=ca*.50+cb*.22+ca*cb*.30;
    floorC*=mix(1.,.40+c*.66,focus*mix(.35,1.,open)*(1.-.5*uLight.w)*(1.-sh*.8));
  }
  // 4. the water itself takes red first, then blue, and keeps green
  float facing=dot(slope,uLight.xy);
  deep*=mix(3.4,1.,open);                       // pools left on the sand are clear but dark
  vec3 T=exp(-deep*vec3(1.75,.36,.62));
  vec3 body=vec3(.006,.140,.118)*(uSky*.95+uSun*.55)*(1.+clamp(facing*1.7,-.45,.9))*(.86+.3*gust*.6);
  float murk=1.-exp(-deep*deep*.42-deep*.34);
  col=floorC*T*(1.-murk*.8)+body*murk;
  // 5. what the surface throws back
  if(d>0.){
    float film=smoothstep(0.,.012,d);
    float cloud=textureLod(uLace,(p+vec2(uTime*3.,0.))/2100.,5.).r;
    vec3 n=normalize(vec3(-slope*1.15-brim*1.5,1.));
    float still=(1.-open)*film;
    vec3 sky=uGlass*(.55+1.1*smoothstep(.30,.62,cloud+dot(n.xy,vec2(.3,-.5))));
    float fr=film*(.030+.11*smoothstep(.10,.50,-facing)*smoothstep(0.,.5,d))+still*(.13+.20*smoothstep(.34,.60,cloud+n.y*.4));
    col=mix(col,sky,clamp(fr,0.,.75));
    col+=uSun*still*smoothstep(.10,.55,dot(-brim,uLight.xy))*.42+uGlass*still*smoothstep(.12,.6,dot(brim,uLight.xy))*.05;
    vec2 fine=texture(uWave,p/97.+vec2(uTime*.02,0.)).yz*.42+slope;
    vec3 H=normalize(vec3(uLight.xy*.46,1.)); float gl=pow(max(dot(normalize(vec3(-fine*1.1,1.)),H),0.),420.);
    float field=smoothstep(.44,.66,textureLod(uLace,(p-vec2(uTime*9.,uTime*4.))/1300.,4.).r+slope.x*.3);
    col+=uSun*gl*(.10+1.1*field)*film*mix(.0,1.,open)*smoothstep(.02,.3,d)*(1.-.5*uLight.w);
    // the skin of the water climbs a little at its edge and catches light
    float lip=smoothstep(.0,.003,d)*smoothstep(.012,.004,d); col+=uGlass*lip*.16;
  }
  // 6. foam
  float f=texture(uFoam,vv).r; 
  if(f>.004){ vec2 fp=p+slope*22.+vec2(uTime*2.2,uTime*.9)*open; float la=textureLod(uLace,fp/420.,3.2).r, z=clamp(uHalf/40.,.62,1.);
    float k=froth(fp/z,la,f)*smoothstep(-.006,.004,d+.004);
    float under=froth((fp+uLight.xy*5.)/z,la,f)*.9; 
    col*=1.-.16*under*(1.-k);
    col=mix(col,(uSky*.72+uSun*.62)*vec3(.93,.95,.93)*(.84+.18*la),k*.92); }
  // 7. things that stand above the sea
  if(mk.b>.02){ vec3 c=lin(pt.rgb/max(pt.a,.004)); float sh2=0.; 
    for(int i=1;i<=6;i++){ float kk=(float(i)-1.+fract(52.98*fract(dot(floor(p*uGrain),vec2(.0671,.00584)))))/6.; float t=at(uMask,p+uLight.xy*60.*kk*(.4+uLight.z)).b; sh2=max(sh2,smoothstep(kk*.7+mk.b,kk*.7+mk.b+.06,t)); }
    c*=(uSky*.62+uSun*.60*(1.-.7*sh2)); c=mix(c,vec3(.006,.020,.020)*(.6+uSky),mk.r*.95); col=mix(col,c,pt.a); }
  if(uCarOn>0.&&distance(p,uCar.xy)<70.*uCar.w){ vec2 r=p-uCar.xy; float cs=cos(uCar.z),sn=sin(uCar.z); r=mat2(cs,-sn,sn,cs)*r/uCar.w; vec2 t=r/vec2(30.,52.)+.5;
    vec2 r2=p+uLight.xy*(5.+9.*uLight.z)-uCar.xy; r2=mat2(cs,-sn,sn,cs)*r2/uCar.w; vec2 t2=r2/vec2(30.,52.)+.5;
    if(all(greaterThan(t2,vec2(0.)))&&all(lessThan(t2,vec2(1.)))) col*=1.-.5*texture(uSprite,t2).a;
    if(all(greaterThan(t,vec2(0.)))&&all(lessThan(t,vec2(1.)))){ vec4 s=texture(uSprite,t); col=mix(col,lin(s.rgb/max(s.a,.004))*(uSky*.62+uSun*.62),s.a); } }
  col=max(mix(vec3(dot(col,vec3(.3,.5,.2))),col,1.16),0.); col=mix(col,col*col*(3.-2.*min(col,1.)),.42)*1.10;
  col=col/(1.+max(col-.80,0.)*.62);
  o=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1.); }`.replace("uRipple.z0", "uBend").replace("uniform vec4 uCar;", "uniform vec4 uCar; uniform float uBend;");

export const withSwash = (src) => src.replace("SWASH", SWASH);
