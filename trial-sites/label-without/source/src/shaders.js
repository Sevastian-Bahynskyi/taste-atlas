const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
`;
const NOISE=`
uniform sampler2D uNoise;
vec4 nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture(uNoise,(i+f+.5)/256.);}
float n1(vec2 p){return nz(p).r;}
float fbm(vec2 p){return n1(p)*.5+nz(p*2.03+7.).g*.27+nz(p*4.1+3.).b*.15+nz(p*8.2).a*.08;}
float h1(float x){return fract(sin(x*127.1+3.7)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 h22(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
float tri(float x){return abs(fract(x)-.5)*2.;}
float sat(float x){return clamp(x,0.,1.);}
`;
const BODYU=`
uniform vec4 uSegA[29];uniform vec4 uSegB[29];uniform ivec4 uStart;uniform ivec4 uCount;
uniform vec4 uMA[8];uniform vec4 uMB[8];uniform vec4 uEA[12];uniform vec4 uEB[12];
uniform vec4 uVo[4];uniform vec4 uR;uniform ivec4 uSp;
`;
export const QUAD=HEAD+`void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;

export const GPASS=HEAD+NOISE+BODYU+`
layout(location=0) out vec4 g0;layout(location=1) out vec4 g1;
uniform vec2 uRes;uniform float uPx;uniform vec4 uBox[4];uniform vec4 uBias;uniform vec4 uDrop[18];uniform int uDropSp;
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
void main(){
 vec2 P=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uPx;
 float bestZ=-1e5;g0=vec4(0,1e3,0,0);g1=vec4(0);float near=1e3;
 for(int i=0;i<4;i++){
  vec4 bx=uBox[i];if(P.x<bx.x||P.y<bx.y||P.x>bx.z||P.y>bx.w)continue;
  int sp=uSp[i];float R=uR[i];vec4 vo=uVo[i];float seed=float(i)*13.;
  vec2 p=P;float lv=vo.x;
  // the voice shakes the edge
  p+=R*.030*lv*vec2(sin(P.y/R*vo.y*1.3+vo.z*9.),cos(P.x/R*vo.y*1.1-vo.z*8.));
  p+=R*.012*lv*vec2(sin(P.y/R*vo.y*4.+vo.z*23.),cos(P.x/R*vo.y*3.7-vo.z*21.));
  float k=R*(sp==2?.10:i==2?.40:.44);float d=1e4,ws=0.,rr=0.;vec2 uv=vec2(0);
  int s0=uStart[i];
  for(int s=0;s<uCount[i];s++){
   vec4 A=uSegA[s0+s],B=uSegB[s0+s];vec2 pa=p-A.xy,ba=B.xy-A.xy;float L2=max(dot(ba,ba),1e-3);float hu=dot(pa,ba)/L2;float h=sat(hu);
   float r=mix(A.z,B.z,h);vec2 c=pa-ba*h;float di=length(c)-r;vec2 t=ba/sqrt(L2);
   float w=exp(-clamp(di*7./R,-12.,30.));float lat=dot(pa,vec2(-t.y,t.x));
   float ex=r/sqrt(L2);float uu=mix(A.w,B.w,clamp(hu,-ex,1.+ex));
   if(sp==2){float nf=uu*(i==2?1.02:1.5)+seed;di+=r*(.10*tri(nf)-.03);}
   if(sp==3){di-=r*.045*sin(uu*2.6+seed+lat/r*2.);}
   uv+=w*vec2(uu,lat/r);rr+=w*r;ws+=w;d=smin(d,di,k);
  }
  uv/=ws;rr/=ws;
  if(sp==1)d+=R*.02*sin(uv.x*6.3+uv.y*2.);
  near=min(near,d);
  float x=sat(1.+d/rr);float zb;
  if(sp==2)zb=rr*(1.-x)*1.05;else zb=rr*sqrt(max(0.,1.-x*x));
  float z=zb;int part=0;vec4 q=vec4(0);
  if(d<0.){part=1;
   // surface relief
   if(sp==0){z+=R*.06*(nz(vec2(uv.x*1.2,uv.y*16.)+seed).r-.5);}
   if(sp==1){float tw=uv.x*2.2+asin(clamp(uv.y,-1.,1.))*1.1;z+=R*.045*sin(tw*3.14159)*(1.-x*x)+R*.03*(fbm(uv*1.6+seed)-.5);}
   if(sp==2){float pl=uv.x*(i==2?1.02:1.5)+seed;float cell=floor(pl*2.);float side=uv.y>0.?1.:-1.;z+=R*.34*(1.-tri(pl))*(1.-x)+R*.10*(h2(vec2(cell,side))-.5)*uv.y*2.;
     z+=R*.05*(nz(uv*2.3+seed).g-.5);}
   if(sp==3){float vv=uv.y+.22*sin(uv.x*1.15+seed)+.05*sin(uv.x*4.+uv.y*5.);float b=vv*(i==2?2.3:3.2)+seed;float bf=abs(sin(3.14159*b));
     z+=R*.21*(pow(bf,.55)-.6)*(1.-x*x);z+=R*.010*sin(b*26.+n1(uv*vec2(2.,9.))*6.);
     z+=R*.05*lv*sin(uv.x*5.-vo.z*3.);
     float ve=abs(nz(vec2(uv.x*.9,uv.y*2.2)+seed*3.).b-.5);z+=R*.05*smoothstep(.035,.0,ve);}
  }
  // eyes
  for(int e=0;e<3;e++){vec4 E=uEA[i*3+e];float r=E.z;if(r<1.)continue;vec2 l=(p-E.xy)/r;float dd=length(l);if(dd>1.42)continue;
   float ec=zb*.35+R*.55;
   if(dd<1.){float ez=ec+r*.80*sqrt(1.-dd*dd);float lid=E.w;float ly=l.y+.16*l.x*l.x+uEB[i*3+e].w*l.x;
     float up=-1.06+2.05*lid,lo=.96-.42*lid;
     if(ly<up||l.y-.18*l.x*l.x>lo){part=8;z=ez+r*.13;q=vec4(l,ly<up?up-ly:l.y-lo,float(e));}
     else{part=7;z=ez;q=vec4(l,min(ly-up,lo-l.y),float(e));}
   }else if(d<R*.12){float t=(dd-1.)/.42;float ring=sin(3.14159*min(1.,t))*(1.+.35*sin(t*19.));z=max(z,mix(ec,z,smoothstep(0.,1.,t))+ring*r*.13);if(part==0){part=1;}q=vec4(l,t,1.);}
  }
  // mouths
  for(int m=0;m<2;m++){vec4 A=uMA[i*2+m],B=uMB[i*2+m];if(A.z<2.)continue;
   float ca=cos(B.x),sa=sin(B.x);vec2 o=p-A.xy;o=vec2(ca*o.x+sa*o.y,-sa*o.x+ca*o.y);vec2 ab=A.zw;
   if(B.y<.5)o.y+=ab.y*.16*(o.x*o.x)/(ab.x*ab.x)-ab.y*.06;
   float k0=length(o/ab),k1=length(o/(ab*ab));float md=k0<.02?-min(ab.x,ab.y):k0*(k0-1.)/k1;
   float an=atan(o.y/ab.y,o.x/ab.x);float lw=B.w*R*min(1.,uVo[i].w);
   md+=lw*.10*sin(an*7.+seed)+lw*.05*sin(an*17.);
   if(sp==2)md+=lw*.35*(tri(an*2.2)-.5);
   if(md>lw)continue;
   if(md>0.){if(d>lw*.6)continue;float t=md/lw;float pr=sp==2?1.-abs(2.*t-1.):sqrt(max(0.,1.-(2.*t-1.)*(2.*t-1.)));
     z=max(zb,R*.55)*.9+lw*(.35+.75*pr);if(sp!=2)z+=lw*.09*sin(an*(sp==0?58.:36.)+3.*sin(t*4.))*pr;part=2;q=vec4(an,t,o/R);continue;}
   float dep=-md;part=3;z=R*(.30-1.1*smoothstep(0.,R*.9,dep));q=vec4(dep/R,an,o/R);
   float ax=ab.x,ay=ab.y;
   // tongue
   if(ay>R*.34){vec2 tc=vec2(ax*.10*sin(vo.z*2.+seed),ay*(B.y>.5?.80:.70));vec2 ts=vec2(ax*(B.y>.5?.72:.68),B.y>.5?ay*.34:ay*.60);vec2 tq=(o-tc)/ts;float tt=length(tq);
     if(tt<1.){z=R*(.02+.42*sqrt(1.-tt*tt))-R*.06*exp(-tq.x*tq.x*90.);part=6;q=vec4(tq,tt,0.);}}
   if(ay>R*.52){float ul=smoothstep(R*.52,R*.8,ay);float vib=sin(vo.z*31.)*lv*R*.05;vec2 e0=vec2(0.,-ay),e1=vec2(vib,B.y>.5?-ay*.72:-ay*.34);vec2 pa=o-e0,ba=e1-e0;float h=sat(dot(pa,ba)/dot(ba,ba));float ud=length(pa-ba*h)-R*ul*mix(.055,.125,smoothstep(.55,1.,h));
     if(ud<0.&&part!=6){part=9;z=R*.12+sqrt(max(0.,-ud*R*.3));q=vec4(o/R,h,0.);}}
   // teeth: two rows that meet when the mouth is shut
   vec2 tp=o,ta=ab;if(B.y>.5){tp=o.yx;ta=ab.yx;}
   float tw=R*(B.y>.5?.215:.235);if(i==3)tw=R*.31;
   for(int row=0;row<2;row++){float sg=row==0?1.:-1.;vec2 a=vec2(tp.x,tp.y*sg);float xi=a.x/tw+(row==0?.5:.08);float id=floor(xi);float f=xi-id-.5;float xc=(id+(row==0?0.:.42))*tw;
     float rn=h1(id*3.1+float(row)*17.+seed+float(m)*5.);float cx=xc/ta.x;if(abs(cx)>.985)continue;
     float hy=ta.y*sqrt(1.-cx*cx);float hl=ta.y*sqrt(max(0.,1.-a.x*a.x/(ta.x*ta.x)));
     float T=min(B.z*R*(.74+.55*rn)*(row==0?1.:.86),hy*1.02);if(sp==3)T=min(T,R*.26*(.8+.4*rn));if(sp==2)T=min(T*1.2,hy*1.05);
     bool gone=(sp==0&&rn>.90)||(sp==1&&rn>.95);
     float yl=-hy+T;float fx=f+(rn-.5)*.24*(a.y+hy)/tw;float cr=tw*.24;
     float dx=abs(fx)*tw-tw*.475+cr;float dy=a.y-yl+cr;
     if(sp==2){dx=abs(fx)*tw-tw*.5*sat((yl-a.y)/T)+0.;dy=a.y-yl;cr=0.;}
     float ds=length(max(vec2(dx,dy),0.))+min(max(dx,dy),0.)-cr;
     if(ds<0.&&!gone){part=4;z=R*(.50+.13*(1.-4.*fx*fx)-.22*cx*cx)-R*.05*sat((a.y-yl)/T+1.)+R*.05*smoothstep(0.,-tw*.16,ds);q=vec4(fx,(a.y+hl)/T,rn,ds/R);}
     float gy=-hl+R*(.075+.13*4.*f*f*(gone?.3:1.));if(a.y<gy&&sp!=2){part=5;z=R*(.56+.10*sqrt(sat((gy-a.y)/(R*.12))));q=vec4(f,(gy-a.y)/R,rn,0.);}
   }
  }
  if(part>0&&z+uBias[i]>bestZ){bestZ=z+uBias[i];g0=vec4(max(z,-R*.9)+uBias[i],d,uv);g1=vec4(float(i*16+part),q.xyz);if(part==4||part==7||part==2)g1.w=q.z;}
 }
 for(int j=0;j<18;j++){vec4 D=uDrop[j];if(D.z<.5)continue;vec2 o=P-D.xy;vec2 dir=normalize(vec2(D.w,1.));float dd=length(o)-D.z;if(dd<0.){float z=sqrt(max(0.,-dd*(2.*D.z+dd)))+20.;if(z>bestZ){bestZ=z;g0=vec4(z,dd,o/D.z);g1=vec4(10.+16.*float(j%4),o/D.z,0.);}}}
 if(g1.x<.5)g0.y=near;
}`;

const PAL=`
// four species, four singers each: deep, mid, light
void pal(int sp,int li,out vec3 a,out vec3 b,out vec3 c){
 if(sp==0){if(li==0){a=vec3(.075,.045,.05);b=vec3(.21,.13,.12);c=vec3(.56,.42,.36);}else if(li==1){a=vec3(.36,.10,.02);b=vec3(.82,.33,.06);c=vec3(1.,.71,.33);}else if(li==2){a=vec3(.36,.22,.08);b=vec3(.80,.60,.27);c=vec3(1.,.90,.62);}else{a=vec3(.21,.055,.04);b=vec3(.52,.16,.09);c=vec3(.90,.47,.30);}}
 else if(sp==1){if(li==0){a=vec3(.62,.02,.13);b=vec3(.95,.17,.27);c=vec3(1.,.93,.80);}else if(li==1){a=vec3(.80,.30,.0);b=vec3(1.,.62,.08);c=vec3(1.,.97,.86);}else if(li==2){a=vec3(.30,.05,.36);b=vec3(.62,.20,.62);c=vec3(.98,.86,.93);}else{a=vec3(.12,.40,.10);b=vec3(.53,.76,.18);c=vec3(1.,.99,.80);}}
 else if(sp==2){if(li==0){a=vec3(.10,.16,.24);b=vec3(.16,.36,.62);c=vec3(.95,.93,.84);}else if(li==1){a=vec3(.12,.14,.16);b=vec3(.97,.75,.18);c=vec3(.98,.95,.86);}else if(li==2){a=vec3(.10,.17,.17);b=vec3(.13,.50,.42);c=vec3(.95,.92,.80);}else{a=vec3(.13,.12,.18);b=vec3(.96,.92,.82);c=vec3(.20,.32,.60);}}
 else{if(li==0){a=vec3(.42,.02,.07);b=vec3(.90,.26,.32);c=vec3(1.,.74,.70);}else if(li==1){a=vec3(.52,.05,.17);b=vec3(.98,.42,.50);c=vec3(1.,.83,.80);}else if(li==2){a=vec3(.36,.01,.09);b=vec3(.80,.17,.27);c=vec3(1.,.66,.64);}else{a=vec3(.50,.07,.10);b=vec3(.96,.45,.42);c=vec3(1.,.86,.78);}}
}
vec3 inkOf(int sp){return sp==0?vec3(.13,.05,.10):sp==1?vec3(.36,.02,.15):sp==2?vec3(.06,.08,.12):vec3(.24,.01,.07);}
`;

export const SPASS=HEAD+NOISE+BODYU+PAL+`
out vec4 o0;uniform sampler2D uG0,uG1;uniform vec2 uRes;uniform float uPx;uniform ivec2 uBg;uniform vec3 uFlood;uniform vec4 uSway;uniform float uBigR;uniform vec4 uPuck;
const vec3 LD=normalize(vec3(-.46,-.62,.62));
float zz(ivec2 c){return texelFetch(uG0,clamp(c,ivec2(0),ivec2(uRes)-1),0).x;}
float code(ivec2 c){return texelFetch(uG1,clamp(c,ivec2(0),ivec2(uRes)-1),0).x;}
vec3 backdrop(int sp,vec2 p){
 float R=uBigR;vec2 q=p/R;vec3 c;
 if(sp==0){c=vec3(.735,.61,.80);float w=n1(q*.7)*1.6+uSway.x*.2*sin(q.y*2.+uSway.y);float l=tri(q.x*3.3+w);c=mix(c,vec3(.60,.46,.69),smoothstep(.40,.52,l)*.75);
   float l2=tri(q.x*26.+w*9.+.2*sin(q.y*4.));c*=1.-.07*smoothstep(.55,.9,l2);
   float st=fbm(q*.55+4.);float ring=smoothstep(.018,.0,abs(st-.60));c=mix(c,vec3(.66,.55,.52),smoothstep(.55,.61,st)*.45);c=mix(c,vec3(.47,.33,.45),ring*.45);}
 else if(sp==1){c=vec3(.80,.915,.845);vec2 g=q*1.55;vec2 f=abs(fract(g)-.5);float e=max(f.x,f.y);vec2 id=floor(g);float r=h2(id);c=mix(c,vec3(.72,.875,.80),step(.72,r)*.8);c=mix(c,vec3(.985,.90,.80),step(.955,r));
   vec2 fg=fract(g);c+=.05*(1.-fg.y)*(1.-fg.x);c=mix(c,vec3(.62,.80,.72),smoothstep(.455,.472,e));c=mix(c,vec3(1.),.7*smoothstep(.05,.03,abs(fg.x-.13))*step(.12,fg.y)*step(fg.y,.42)*step(e,.45));}
 else if(sp==2){c=vec3(.90,.29,.18);float w=.62,hgt=.36;float st=floor(q.x/w);float fx=fract(q.x/w);float y=q.y+st*hgt;float per=2.16;float b=fract(y/per);float by=b*per;
   vec3 dk=vec3(.70,.13,.10);float tread=step(by,.86);c=mix(c,dk,tread);
   float hh=tri((q.x*.9+q.y)*13.);c=mix(c,vec3(.50,.07,.07),tread*smoothstep(.55,.75,hh)*.55*smoothstep(.0,.8,by));
   float line=min(abs(by-.0),abs(by-.86));line=min(line,per-by);float riser=min(fx,1.-fx);float yl=mod(y,per);float nx=fx<.5?hgt:-hgt;float b2=fract((y-nx)/per);float edgeR=step(.5,abs(step(b2*per,.86)-tread));
   c=mix(c,vec3(.40,.04,.06),1.-smoothstep(.014,.030,line));c=mix(c,vec3(.40,.04,.06),edgeR*(1.-smoothstep(.014,.030,riser*w)));
   c=mix(c,vec3(1.,.62,.36),smoothstep(.02,.0,abs(by-.93))*.8);}
 else{c=vec3(.82,.83,.36);float y=q.y+.22*sin(q.x*.95+uSway.y*.5)+.10*sin(q.x*2.1-uSway.y*.8)+uSway.x*.25*sin(uSway.y);float b=fract(y*.95);c=mix(c,vec3(.55,.69,.36),smoothstep(.47,.49,b)*smoothstep(1.,.98,b));
   c=mix(c,vec3(.93,.91,.60),smoothstep(.035,.02,abs(b-.40)));c=mix(c,vec3(.25,.45,.35),smoothstep(.022,.010,abs(b-.49))+smoothstep(.020,.008,abs(b-.985)));
   float l=tri(y*17.);c*=1.-.06*smoothstep(.5,.9,l);}
 return c;}
vec3 skyEnv(vec3 n,vec3 bg){float t=n.y*.5+.5+n.x*.18;vec3 c=mix(vec3(.99,.97,.92),vec3(.62,.69,.76),smoothstep(.05,.42,t));c=mix(c,vec3(.10,.13,.18),smoothstep(.45,.50,t));c=mix(c,vec3(.42,.46,.52),smoothstep(.55,.72,t));c=mix(c,bg*1.02,smoothstep(.72,.95,t));return c;}
void main(){
 ivec2 ip=ivec2(gl_FragCoord.xy);vec2 P=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uPx;
 vec4 a=texelFetch(uG0,ip,0),b=texelFetch(uG1,ip,0);int cd=int(b.x+.5);int part=cd%16,li=cd/16;
 float z=a.x;float R=part==0?uBigR:uR[li];if(part==10)R=uBigR;
 float fl=length((P-uFlood.xy)*vec2(1.,1.))+uBigR*.35*(n1(P/uBigR*1.3)-.5)+uBigR*.12*sin(atan(P.y-uFlood.y,P.x-uFlood.x)*11.);
 int bs=fl<uFlood.z?uBg.y:uBg.x;
 // normal, taking the calmer side at a cliff
 float zl=z-zz(ip-ivec2(1,0)),zr=zz(ip+ivec2(1,0))-z,zu=z-zz(ip+ivec2(0,1)),zd=zz(ip-ivec2(0,1))-z;
 float gx=abs(zl)<abs(zr)?zl:zr,gy=abs(zu)<abs(zd)?zu:zd;
 vec3 N=normalize(vec3(-gx*uPx,-gy*uPx,1.));
 // occlusion and cast shadow from the height field
 float ao=0.;for(int k=0;k<12;k++){float an=float(k)*2.399+.4;float rr=R*(.05+.055*float(k));vec2 of=vec2(cos(an),sin(an))*rr;float zs=zz(ip+ivec2(of*uPx));ao+=sat((zs-z-1.)/rr*.8);}ao=1.-ao/12.;ao=ao*ao;
 float sh=0.;for(int k=1;k<14;k++){float t=float(k)/13.;t=t*t*R*1.5+2.;float zs=zz(ip+ivec2(vec2(LD.x,-LD.y)*t*uPx));sh=max(sh,sat((zs-z-t*LD.z*.95)/(R*.10+t*.16)));}
 float lit=max(0.,dot(N,LD))*(1.-sh*.8);
 vec3 bg0=backdrop(bs,P);vec3 col;vec3 ink=inkOf(part==0?bs:uSp[li]);
 float jw=(1.05+1.1*n1(P*.045)+.5*n1(P*.2))*clamp(uBigR/70.,.6,1.25);
 if(part==0){
  col=bg0;vec3 sc=bs==0?vec3(.33,.17,.42):bs==1?vec3(.23,.48,.45):bs==2?vec3(.33,.02,.05):vec3(.13,.30,.27);
  float s=sat(sh*.95+(1.-ao)*.55);col=mix(col,col*mix(vec3(1.),sc*1.25,.82),s*.88);
  if(uFlood.z>1.){float e=abs(fl-uFlood.z);if(uBg.x!=uBg.y){col=mix(inkOf(uBg.y),col,smoothstep(2.,5.,e));col+=.25*smoothstep(uBigR*.12,0.,abs(fl-uFlood.z+uBigR*.14))*step(fl,uFlood.z);}}
  if(uPuck.z>1.){vec2 q=P-uPuck.xy;float r=length(q)/uPuck.z;float an=atan(q.y,q.x);float wr=.5+.5*sin(an*17.+sin(r*7.)*1.2);float rg=smoothstep(1.25,.25,r);
    vec3 pk=bs==0?vec3(.60,.33,.42):bs==1?vec3(.95,.38,.45):bs==2?vec3(.62,.10,.08):vec3(.90,.36,.42);float body=smoothstep(1.02,.98,r+.05*sin(an*17.));vec3 pc=pk*(.55+.6*wr*smoothstep(.12,.6,r))*(.7+.5*sat(-q.y/uPuck.z*.6-q.x/uPuck.z*.4+.6));pc=mix(pc,vec3(.10,.0,.04),smoothstep(uPuck.w+.10,uPuck.w,r));pc=mix(pc,vec3(1.),smoothstep(.93,.98,wr)*smoothstep(.75,.5,r)*smoothstep(.28,.4,r)*.6);
    col=mix(col,ink,.6*smoothstep(1.35,1.,r));col=mix(col,pc,body);}
 }else if(part==10){pal(uBg.y,li,col,col,col);vec3 pa,pb,pc;pal(uBg.y,li,pa,pb,pc);if(uBg.y==0){pb=vec3(.86,.84,.66);pa=vec3(.52,.46,.30);}if(uBg.y==2){pb=vec3(.80,.12,.12);pa=vec3(.4,.02,.05);}float rr=length(a.zw);col=mix(pb,pa,smoothstep(.3,1.,rr+a.w*.4));col+=vec3(1.)*smoothstep(.22,.16,length(a.zw+vec2(.32,.38)));col=mix(col,ink,smoothstep(.80,.92,rr));}
 else{
  int sp=uSp[li];vec2 uv=a.zw;float d=a.y;float seed=float(li)*13.;vec3 c0,c1,c2;pal(sp,li,c0,c1,c2);
  vec3 Hh=normalize(LD+vec3(0,0,1));float nh=max(0.,dot(N,Hh));float th=sat(z/R);
  float tone=lit*.85+.22*ao;
  if(part==1||part==8){
   if(sp==0){float s=nz(vec2(uv.x*1.3,uv.y*20.)+seed).r;col=mix(c0,c1,sat(s*1.2-.2)*(.35+.75*tone));
     if(part==8){float s2=tri(b.y*7.+b.z*2.);col=mix(vec3(.55,.33,.33),vec3(.80,.55,.50),tone);col=mix(col,ink,.35*smoothstep(.7,.95,tri(b.z*9.+b.y*b.y*3.)));if(b.w<.10)col=mix(ink,col,smoothstep(.04,.09,b.w));}
   }else if(sp==1){
     vec2 suv=part==8?vec2(b.z*1.4,b.y*.7):uv;
     float tw=suv.x*1.1+asin(clamp(suv.y,-1.,1.))*.55+.06*(n1(suv*3.+seed)-.5);float s=fract(tw+seed*.37);
     col=mix(c1*1.08+.06,c0,smoothstep(.25,1.05,th*.85+.15*(1.-tone)));
     float str=smoothstep(.0,.03,s)*smoothstep(.34,.31,s);float th2=smoothstep(.46,.47,s)*smoothstep(.53,.52,s)+smoothstep(.60,.61,s)*smoothstep(.64,.63,s);
     vec3 cream=c2*(.72+.36*tone);cream=mix(cream,c1,.16);col=mix(col,cream,str*.94+th2*.8);
     float thr=tri(tw*34.);col=mix(col,mix(c0,c1,.35),str*.28*smoothstep(.62,.9,thr));
     // light through the far side
     float far=sat(dot(N.xy,-LD.xy)*1.35);col=mix(col,c1*1.25+vec3(.16,.13,.05),far*far*.75*(1.-str*.5));
     col*=.62+.42*ao;
     // bubbles
     for(int k=0;k<2;k++){vec2 g=suv*(k==0?vec2(3.6,4.2):vec2(8.,9.))+seed+float(k)*5.;vec2 id=floor(g);vec2 o=h22(id)*.6+.2;float r=.07+.17*h2(id+3.);if(h2(id+9.)>.42){vec2 e=fract(g)-o;float l=length(e);col=mix(col,c1*1.3+.12,smoothstep(r,r*.8,l)*.45);col=mix(col,c0*.8,smoothstep(.028,.0,abs(l-r))*.6);col+=smoothstep(r*.35,r*.2,length(e+r*.4))*.8;}}
     // shine
     float win=pow(nh,70.);col=mix(col,vec3(1.,.995,.97),smoothstep(.30,.42,win));col+=vec3(1.,.96,.9)*.30*pow(nh,14.)*(1.-sh);
     col+=.28*vec3(1.,.95,.85)*smoothstep(.55,.8,sat(dot(N,normalize(vec3(.6,.62,.42)))));
     // fluff and sugar
     float su=h2(floor(P*.55+seed));col=mix(col,vec3(1.),step(.992,su)*step(.56,fbm(uv*1.3+seed))*.9);
     if(part==8&&b.w<.12)col=mix(ink,col,smoothstep(.05,.10,b.w));
   }else if(sp==2){
     vec2 suv=part==8?vec2(b.z*1.1,b.y*.8):uv;float pl=suv.x*(li==2?1.02:1.5)+seed;float cell=floor(pl*2.);float side=suv.y>0.?1.:0.;float hc=h2(vec2(cell,side)+seed);
     vec3 rN=reflect(vec3(0,0,-1),N);float br=nz(vec2(suv.x*2.,suv.y*46.)+seed).g;vec3 met=skyEnv(normalize(rN+vec3(0.,(br-.5)*.16,0.)),bg0);met*=.90+.16*br;met=mix(met,c0,(1.-ao)*.55);
     // printed side of the tin
     vec3 pr=hc<.40?c1:c2;float pat=0.;vec2 tuv=vec2(fract(pl*2.),abs(suv.y));
     if(hc<.14)pat=step(length(fract(vec2(pl*6.,suv.y*4.))-.5),.27);else if(hc<.40)pat=step(.5,fract(suv.y*5.+pl*1.));else if(hc<.62)pat=step(.62,fract(pl*8.));else pat=step(length(fract(vec2(pl*3.+.5*side,suv.y*2.))-.5),.36)-step(length(fract(vec2(pl*3.+.5*side,suv.y*2.))-.5),.22);
     vec3 pr2=hc<.40?c2:(hc<.62?vec3(.86,.20,.14):c1);pr=mix(pr,pr2,pat);pr*=.42+.78*tone;pr+=.32*pow(nh,26.);
     float scr=nz(suv*vec2(5.,7.)+seed).r*.65+nz(suv*vec2(17.,3.)).b*.35;float edgew=min(tri(pl*2.+.0),1.-tri(pl*2.));float keep=smoothstep(.66,.62,scr)*smoothstep(.05,.09,tri(pl*2.+.5)*.5)*smoothstep(.04,.07,abs(suv.y));
     float printed=step(h2(vec2(cell*3.1,side+seed)),.72);col=mix(met,pr,keep*printed);
     // folds
     float cr=abs(fract(pl*2.+.5)-.5)/2./1.5;col=mix(ink,col,smoothstep(.004,.013,cr));col=mix(col,vec3(1.,.99,.94),smoothstep(.03,.014,abs(cr-.022))*.55*tone);
     float mid=abs(suv.y);col=mix(ink,col,smoothstep(.008,.026,mid));col=mix(col,vec3(1.),smoothstep(.03,.0,abs(suv.y+.045))*.6*tone);
     float ha=tri((suv.y*13.+pl*2.));col=mix(col,ink,.65*smoothstep(.55,.75,ha)*smoothstep(.42,.12,tone));
     // rivets
     vec2 rv=vec2(fract(pl*2.)-.5,abs(suv.y)-.60)*vec2(.34,1.);float rl=length(rv);if(rl<.062){col=mix(vec3(.93,.92,.87),vec3(.30,.34,.40),sat(.5+(rv.x+rv.y)*11.));col=mix(col,ink,smoothstep(.046,.060,rl));}
     if(part==8&&b.w<.12)col=mix(ink,col,smoothstep(.05,.10,b.w));
   }else{
     vec2 suv=part==8?vec2(b.z*1.2,b.y*.8):uv;float vv=suv.y+.22*sin(suv.x*1.15+seed)+.05*sin(suv.x*4.+suv.y*5.);float bb=vv*(li==2?2.3:3.2)+seed;float bf=abs(sin(3.14159*bb));
     float fib=nz(vec2(suv.x*1.6,vv*44.)+seed).r;col=mix(c0,c1,sat(pow(bf,.6)*(.52+.85*tone)+.12*(fib-.5)));
     col=mix(col,c2,sat(tone*1.6-.55)*.92*pow(bf,.5));
     // fibres, cross bands
     float fl2=tri(bb*7.+.5*n1(suv*vec2(2.,7.)));col=mix(col,c0,(li==2?.34:.42)*smoothstep(.66,.92,fl2)*(1.1-tone*.6));
     float cb=tri(suv.x*13.+.35*sin(bb*6.283)+n1(suv*4.)*.6);col=mix(col,c0,.17*smoothstep(.60,.9,cb)*bf);
     // fat and fascia
     float ft=abs(nz(vec2(suv.x*.75,vv*2.6)+seed*2.).g-.5)+.10*(n1(suv*7.)-.5);vec3 fat=vec3(1.,.93,.80)*(.62+.48*tone);col=mix(col,fat,smoothstep(.050,.026,ft)*.93);
     float gr=smoothstep(.16,.02,bf);col=mix(col,mix(fat,c0,.35),gr*.72);
     // veins
     float ve=abs(nz(vec2(suv.x*.9,suv.y*2.2)+seed*3.).b-.5);col=mix(col,vec3(.36,.16,.42)*(.7+.6*tone),smoothstep(.030,.012,ve)*.62);
     col*=.50+.55*ao;
     // wet
     vec3 Nw=normalize(N+vec3(nz(suv*vec2(4.,11.)+seed).rg-.5,0.)*.55);float w=pow(max(0.,dot(Nw,Hh)),30.);col=mix(col,vec3(1.,.985,.97),smoothstep(.25,.38,w)*(1.-sh));col+=vec3(1.,.80,.80)*.26*pow(nh,9.)*(1.-sh);
     col+=.22*vec3(.78,.95,.55)*smoothstep(.55,.85,sat(dot(Nw,normalize(vec3(.62,.60,.42)))));
     if(part==8&&b.w<.12)col=mix(ink,col,smoothstep(.05,.10,b.w));
   }
   if(part==1&&sp!=0){col=mix(col,ink,smoothstep(jw*1.9,jw*.7,-d));}
  }else if(part==2){ // lips
   vec3 l0,l1;if(sp==0){l0=vec3(.40,.12,.16);l1=vec3(.86,.45,.44);}else if(sp==1){l0=c0;l1=mix(c1,vec3(1.,.35,.42),.35);}else if(sp==2){l0=vec3(.18,.22,.28);l1=vec3(.93,.93,.90);}else{l0=vec3(.55,.03,.14);l1=vec3(1.,.42,.50);}
   if(sp==2){vec3 rN=reflect(vec3(0,0,-1),N);col=skyEnv(rN,bg0);col=mix(col,l0,(1.-ao)*.5);}
   else{col=mix(l0,l1,sat(tone*1.15));float wr=tri(b.y*(sp==0?13.:7.)+.25*sin(b.z*9.));col=mix(col,l0,.55*smoothstep(.70,.95,wr)*(sp==1?.0:1.));
    if(sp==1){float s=fract(b.y*1.91);col=mix(col,vec3(1.,.97,.9)*(.7+.4*tone),step(.62,s)*.85);}
    float w=pow(nh,sp==0?26.:60.);col=mix(col,vec3(1.,.98,.96),smoothstep(.30,.46,w)*(sp==0?.45:1.)*(1.-sh));
    if(sp==0){float cs=step(.965,n1(vec2(b.y*9.,b.z*3.)));col=mix(col,vec3(.55,.07,.10),cs);}}
   col=mix(col,ink,smoothstep(.10,.02,b.z)*.9+smoothstep(.93,.99,b.z)*.8);
  }else if(part==3){ // throat
   vec3 t0=sp==0?vec3(.09,.01,.04):sp==1?vec3(.26,.0,.09):sp==2?vec3(.04,.04,.07):vec3(.20,.0,.05);vec3 t1=sp==0?vec3(.46,.13,.18):sp==1?vec3(.93,.20,.34):sp==2?vec3(.72,.14,.12):vec3(.80,.14,.24);
   float dp=b.y;float rg=fract(dp*5.6-uVo[li].z*.55);float k=.20+.80*smoothstep(.80,.0,dp);col=mix(t0,t1,k*(.35+.65*smoothstep(.0,.35,rg)*smoothstep(1.,.7,rg)));col=mix(col,t0,smoothstep(.10,.0,rg)*.8);col*=.55+.5*ao;
  }else if(part==4){ // teeth
   vec3 e0,e1;if(sp==0){e0=vec3(.50,.33,.12);e1=vec3(.98,.92,.72);}else if(sp==1){e0=vec3(.80,.58,.62);e1=vec3(1.,.985,.96);}else if(sp==2){e0=vec3(.18,.22,.28);e1=vec3(.97,.97,.94);}else{e0=vec3(.72,.42,.34);e1=vec3(1.,.96,.86);}
   float g=b.z;float rn=b.w;col=mix(e0,e1,sat(tone*1.05+.12)*(sp==0?.55+.5*smoothstep(-.1,.75,g):1.));
   if(sp==0){float st=nz(vec2(b.y*7.,g*1.3)+rn*50.).r;col=mix(col,vec3(.50,.36,.16),smoothstep(.55,.85,st)*.55);col=mix(col,ink,.35*smoothstep(.85,.97,tri(b.y*6.+g*.4)));}
   if((sp==0&&rn>.70&&rn<.82)||(sp==3&&rn>.93)){vec3 go=mix(vec3(.55,.30,.02),vec3(1.,.83,.28),sat(tone*1.2));col=go;}
   if(sp==1){float cu=step(.5,fract(b.y*4.))*.0;col=mix(col,vec3(1.,.55,.64),smoothstep(.35,.0,g)*.4);}
   if(sp==2){vec3 rN=reflect(vec3(0,0,-1),N);col=mix(skyEnv(rN,vec3(.8,.2,.15)),col,.45);}
   col=mix(col,vec3(1.),smoothstep(.55,.75,pow(nh,34.))*.9);col=mix(col*.42,col,ao*.75+.25);
  }else if(part==5){vec3 g0c=sp==0?vec3(.36,.06,.12):sp==1?vec3(.80,.14,.28):vec3(.60,.05,.16);vec3 g1c=sp==0?vec3(.78,.32,.36):sp==1?vec3(1.,.52,.58):vec3(1.,.47,.52);col=mix(g0c,g1c,sat(tone));col=mix(col,vec3(1.),smoothstep(.35,.5,pow(nh,40.)));
  }else if(part==6){ // tongue
   vec3 g0c=sp==0?vec3(.34,.08,.18):sp==1?vec3(.75,.02,.16):sp==2?vec3(.45,.03,.05):vec3(.62,.06,.20);vec3 g1c=sp==0?vec3(.86,.47,.52):sp==1?vec3(1.,.36,.40):sp==2?vec3(.93,.22,.16):vec3(1.,.50,.56);
   col=mix(g0c,g1c,sat(tone*1.1));vec2 tq=b.yz;vec2 gg=tq*vec2(9.,8.);vec2 id=floor(gg);float pd=length(fract(gg)-.5-.2*(h22(id)-.5));if(sp!=2){col=mix(col,g0c,.5*smoothstep(.09,.0,abs(pd-.26)));col=mix(col,vec3(1.,.92,.86),.55*smoothstep(.13,.05,pd));}
   if(sp==0)col=mix(col,vec3(.86,.82,.62),.45*smoothstep(.40,.75,n1(tq*4.+seed))*step(tq.y,.3));
   col=mix(col,g0c*.6,smoothstep(.05,.0,abs(tq.x))*.8);col=mix(col,vec3(1.),smoothstep(.35,.5,pow(nh,38.)));col*=.5+.55*ao;
  }else if(part==9){vec3 g0c=sp==0?vec3(.45,.10,.17):sp==2?vec3(.4,.03,.05):vec3(.72,.08,.20);vec3 g1c=sp==2?vec3(.95,.30,.2):vec3(1.,.55,.56);col=mix(g0c,g1c,sat(tone*1.2));col=mix(col,vec3(1.),smoothstep(.35,.5,pow(nh,30.)));
  }else if(part==7){ // eyes
   vec2 l=b.yz;float cov=b.w;int ei=0;float bd=1e9;for(int e=0;e<3;e++){vec4 E=uEA[li*3+e];float dd=E.z<1.?1e9:distance(P,E.xy)/E.z;if(dd<bd){bd=dd;ei=e;}}
   vec4 G=uEB[li*3+ei];vec2 il=l-G.xy*.46*(1.-.25*dot(l,l));float rl=length(l);float ir=length(il);float an=atan(il.y,il.x);float IR=sp==3?.50:sp==1?.56:.47;float es=seed+float(ei)*7.;
   vec3 sc=sp==0?vec3(.95,.89,.74):sp==1?vec3(1.,.985,.95):sp==2?vec3(.95,.94,.90):vec3(1.,.95,.87);
   col=sc*(.66+.42*sat(.75-l.y*.4-l.x*.3));
   if(sp==0||sp==3){float vn=abs(n1(vec2(atan(l.y,l.x)*5.+es,rl*3.))-.5);col=mix(col,vec3(.82,.13,.14),smoothstep(.055,.0,vn)*smoothstep(.45,1.,rl)*.85);col=mix(col,vec3(.90,.42,.36),smoothstep(.70,1.05,rl)*.5);}
   if(sp==1){float s=fract((atan(l.y,l.x)/6.2832)*6.+rl*.9);col=mix(col,c1,step(.5,s)*smoothstep(.52,.60,rl)*.9);}
   vec3 i0=sp==0?(li==1?vec3(.20,.38,.30):vec3(.32,.42,.52)):sp==1?c0:sp==2?vec3(.86,.18,.12):vec3(.86,.62,.05);vec3 i1=sp==0?vec3(.72,.82,.70):sp==1?c1*1.2:sp==2?vec3(1.,.62,.25):vec3(.98,.90,.40);
   float ry=n1(vec2(an*9.,ir*3.+es));vec3 ic=mix(i0,i1,sat(ry*1.3-.25)*smoothstep(IR,IR*.4,ir)+.12);if(sp==2)ic=mix(i0,i1,step(.5,fract(ir*7.)));
   col=mix(col,ic,smoothstep(IR,IR-.03,ir));col=mix(col,ink,smoothstep(.045,.015,abs(ir-IR)));
   float pr=IR*G.z;float pd=sp==3?max(abs(il.x)-IR*.62,abs(il.y)-pr*.42*(1.-.3*il.x*il.x/(IR*IR)))+.0:sp==2?max(abs(il.x*.7+il.y*.7),abs(il.x*.7-il.y*.7))-pr*.78:ir-pr;col=mix(col,vec3(.03,.01,.03),smoothstep(.02,-.02,pd));
   col=mix(col,vec3(1.),smoothstep(.17,.13,length(l-vec2(-.30,-.36))));col=mix(col,vec3(1.),smoothstep(.08,.05,length(l-vec2(.26,.30)))*.7);
   col*=mix(.45,1.,smoothstep(.0,.30,cov));col=mix(col,ink,smoothstep(.90,.97,rl));
  }
  // drawn line wherever one part meets another
  float cnt=0.;for(int k=0;k<8;k++){float an=float(k)*.7854;float c=code(ip+ivec2(round(vec2(cos(an),sin(an))*jw*uPx*1.15)));if(int(c+.5)!=cd)cnt+=1.;}
  float ln=smoothstep(.5,3.2,cnt);if(part==4)ln*=.85;if(sp==0&&part==1)ln*=.3;col=mix(col,ink,ln*.95);
 }
 // print grain
 float g=nz(P*1.7).a-.5;col*=1.+.035*g;
 o0=vec4(clamp(col,0.,1.),1.);
}`;

export const HAIRV=HEAD+NOISE+BODYU+`
layout(location=0) in vec4 aI;layout(location=1) in vec4 aJ;uniform vec2 uRes;uniform float uPx;uniform float uKind;uniform float uThin;
out vec4 vA;flat out ivec2 vL;out float vE;
vec2 push(vec2 p,int li,vec2 rt){
 for(int m=0;m<8;m++){vec4 A=uMA[m],B=uMB[m];if(A.z<2.)continue;vec2 ab=A.zw+B.w*uR[m/2]*.86;vec2 q=(p-A.xy)/ab;float k=length(q);if(k<1.){float sd=rt.x<A.x?-1.:1.;q.x=sd*max(abs(q.x),.35*(1.-abs(q.y)));k=length(q);p=A.xy+q/max(k,.05)*ab*(k<1.?1.:k);}}
 for(int e=0;e<3;e++){vec4 E=uEA[li*3+e];if(E.z<1.)continue;vec2 q=(p-E.xy)/(E.z*1.05);float k=length(q);if(k<1.)p=E.xy+q/max(k,.05)*E.z*1.05;}
 return p;}
const int NS=9;
void main(){
 int si=int(aI.x);vec4 A=uSegA[si],B=uSegB[si];int li=si<uStart.y?0:si<uStart.z?1:si<uStart.w?2:3;
 float R=uR[li];int sp=uSp[li];
 float h=aI.y,th=aI.z,rn=aI.w;
 vec2 ba=B.xy-A.xy;vec2 T=ba/max(length(ba),.01);vec2 N=vec2(-T.y,T.x);float r=mix(A.z,B.z,sat(h));float u=mix(A.w,B.w,h);vec4 vo=uVo[li];{float ov=max(-h,h-1.)*length(ba)/r;if(ov>0.)r*=sqrt(max(.02,1.-ov*ov));}
 float st=sin(th);vec2 root=A.xy+ba*h+N*st*r*.99;
 float kill=0.;for(int m=0;m<2;m++){vec4 M=uMA[li*2+m];if(M.z>2.&&length((root-M.xy)/(M.zw+uMB[li*2+m].w*R*.75))<1.)kill=1.;}
 for(int e=0;e<3;e++){vec4 E=uEA[li*3+e];if(E.z>1.&&distance(root,E.xy)<E.z*.98)kill=1.;}
 if(uKind<.5&&sp!=0)kill=1.;if(uKind>.5&&(sp==0||sp==2||(sp==1&&rn>.16)||rn>.62))kill=1.;if(r<R*.12)kill=1.;
 float wave=n1(vec2(u*1.1+float(li)*9.,st*1.6+5.))-.5;float wave2=nz(vec2(u*2.7,st*3.+float(li)*5.)).g-.5;
 float len=r*(uKind<.5?mix(.62,1.25,aJ.x):mix(.7,1.7,aJ.x));
 if(li==1)len*=1.25;if(li==0)len*=1.1;if(li==2)len*=.86;
 vec2 dir=normalize(T*1.+N*(st*.30+wave*(li==3?1.1:.62))+(uKind>.5?N*(aJ.y-.5)*3.:vec2(0)));
 float curl=(li==2?.17:li==3?.07:.02)*(uKind>.5?1.6:1.);
 int vi=gl_VertexID;float t=float(vi/2)/float(NS);float side=float(vi%2)*2.-1.;
 vec2 ps[2];for(int k=0;k<2;k++){float tt=t+float(k)*.04;
  vec2 q=root+dir*len*tt+N*st*r*.30*tt*tt+vec2(0.,1.)*len*.16*tt*tt;
  vec2 nd=vec2(-dir.y,dir.x);float ph=u*6.2+wave*1.5+(uKind>.5?aJ.y*20.:aJ.y*.5);q+=nd*len*curl*sin(tt*7.5+ph)*tt;q+=nd*len*(wave2*.35+(aJ.y-.5)*(rn>.95?1.5:.14))*tt*tt;
  q+=nd*R*.09*vo.x*tt*sin(vo.z*9.+u*5.+aJ.y*4.+tt*3.);
  ps[k]=push(q,li,root);}
 vec2 tg=ps[1]-ps[0];tg/=max(length(tg),1e-3);vec2 pn=vec2(-tg.y,tg.x);
 float w=(uKind<.5?mix(.75,1.75,aJ.z)*uThin:1.0)*clamp(R/62.,.62,1.3)*(1.-.72*t*t)*smoothstep(0.,.08,t+.03);
 vec2 P=ps[0]+pn*side*w;
 vec2 c=P*uPx/uRes*2.-1.;gl_Position=kill>.5?vec4(5,5,0,1):vec4(c.x,-c.y,0,1);
 // light sits across the tube
 float lit=.5+.5*dot(normalize(vec3(N*st*.95,cos(th))),normalize(vec3(-.46,-.62,.62)));
 vA=vec4(t,lit,rn,u*.8+wave*1.2+st*.25);vL=ivec2(li,sp);vE=side;
}`;
export const HAIRF=HEAD+NOISE+PAL+`
in vec4 vA;flat in ivec2 vL;in float vE;out vec4 o0;uniform float uKind;
void main(){vec3 a,b,c;pal(vL.y,vL.x,a,b,c);float t=vA.x,lit=vA.y,rn=vA.z;
 vec3 col=mix(a,b,sat(lit*1.55-.55+.42*(rn-.5)+t*.22));
 float ring=tri(vA.w*1.15+.12);float s=smoothstep(.62,.95,ring+.25*(rn-.5))*smoothstep(.45,.85,lit);col=mix(col,c,s*.80*(1.-.4*t));
 col*=.55+.52*smoothstep(0.,.35,t);if(rn>.93)col=mix(col,c,.5);
 if(uKind>.5)col=vec3(.10,.04,.05);
 float al=smoothstep(1.,.45,abs(vE));al*=smoothstep(1.,.86,t);o0=vec4(col*al,al);}`;
