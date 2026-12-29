#version 300 es
precision highp float;
out vec4 frag;
const int MS=44;
uniform vec2 uRes; uniform float uDpr,uS,uT; uniform int uSp;
uniform vec4 uSeg[MS]; uniform vec4 uSegB[MS]; uniform vec4 uSegC[MS];
uniform vec4 uBox[4]; uniform vec4 uL[4]; uniform vec4 uL2[4];
uniform vec4 uM[5]; uniform vec4 uM2[5];
uniform vec4 uE[14]; uniform vec4 uE2[14];
uniform vec4 uD[14];
uniform vec3 uG0; uniform vec3 uG1; uniform vec3 uFlood;
uniform float uIn; uniform int uFront; uniform ivec4 uOrd; uniform int uSw; uniform vec4 uO;
const float PI=3.14159265;
const vec3 LD=vec3(-.46,-.62,.635);

float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
uniform sampler2D uN;
float ns(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(uN,(i+f+.5)/256.,0.).r;}
float ss(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}

struct Body{float sd;vec2 n;float u;float v;float r;vec2 d;float e;float k;};

float near_(int L,vec2 p){float mn=1e5;int a1=int(uL2[L].z);
  for(int i=int(uL2[L].y);i<a1;i++){vec4 s=uSeg[i];vec2 ab=s.zw-s.xy,q=p-s.xy;float t=clamp(dot(q,ab)/max(dot(ab,ab),1e-4),0.,1.);q-=ab*t;mn=min(mn,sqrt(dot(q,q))-mix(uSegB[i].x,uSegB[i].y,t*t*(3.-2.*t)));}
  return mn;}
Body body(int L,vec2 p,float mn0){
  Body B;float W=0.,W2=0.,W3=0.,R0=uL2[L].x;float K=uSp==2?26.:uSp==0?12.:9.;
  vec2 N=vec2(0),D=vec2(0);float U=0.,V=0.,R=0.,E=0.,mn=1e5,NM=0.;
  int a0=int(uL2[L].y),a1=int(uL2[L].z);float cut0=R0*(uSp==2?.35:.75);
  for(int i=a0;i<a1;i++){
    vec4 s=uSeg[i],b=uSegB[i];
    {vec2 a_=s.zw-s.xy,q_=p-s.xy;float t_=clamp(dot(q_,a_)/max(dot(a_,a_),1e-4),0.,1.);q_-=a_*t_;if(sqrt(dot(q_,q_))-mix(b.x,b.y,t_*t_*(3.-2.*t_))>mn0+cut0)continue;}
    vec4 c=uSegC[i];
    vec2 ab=s.zw-s.xy;float len=max(length(ab),.01);vec2 dir=ab/len;
    float t=dot(p-s.xy,dir)/len,tc=clamp(t,0.,1.);
    float r=mix(b.x,b.y,tc*tc*(3.-2.*tc));vec2 q=p-(s.xy+ab*tc);
    float dl=length(q);float cut=0.;
    if(uSp==2){vec2 pp=p-s.xy-dir*dot(p-s.xy,dir);float o=max(max(-t*len,(t-1.)*len),0.);
      float lim=(t<0.?(c.y<-.5?r*.86:1e4):(c.z>1.5?r*.86:1e4));
      if(lim<1e3){dl=max(length(pp),o/.86);} }
    float sd=dl-r;mn=min(mn,sd);
    float sn=clamp(sd/R0,-1.4,2.2);float w=exp(-K*sn);
    float bias=t>1.&&c.z>1.5?length(p-s.xy)-len:t<0.&&c.y<-.5?length(p-s.zw)-len:0.;
    float tt=clamp(t,c.y,c.z);
    W+=w;float w2=exp(-min(2.*K,30.)*(sn+.2*bias/R0)),w3=exp(-38.*(sn+.35*bias/R0));W2+=w2;W3+=w3;NM+=w2*dl/max(r,.01);N+=w2*q/max(r,.01);U+=w3*mix(b.z,b.w,tt);
    V+=w3*dot(p-s.xy,vec2(-dir.y,dir.x))/max(r,.01)*c.x;R+=w*r;D+=w3*dir;
    E+=w3*max(max(-t*(c.y<-.5?1.:0.),(t-1.)*(c.z>1.5?1.:0.))*len/max(r,.01),0.);
  }
  if(mn>R0*2.1){B.sd=mn;B.n=vec2(1,0);B.r=R0;B.u=0.;B.v=1.;B.d=vec2(0,1);B.e=0.;B.k=0.;return B;}
  B.sd=-log(W)/K*R0;B.sd=max(B.sd,mn-R0*.12);B.n=N/W2;B.u=U/W3;B.v=V/W3;B.r=R/W;B.d=normalize(D/W3+1e-5);B.e=E/W3;{float m=NM/W2;B.k=(1.-length(N)/max(NM,1e-9))*ss(.25,.6,m)*ss(1.3,.8,m);}return B;
}

/* ---- mouths ---- */
float ellSd(vec2 q,float a,float b){vec2 ab=vec2(a,max(b,1.));float k0=length(q/ab),k1=length(q/(ab*ab));return k0*(k0-1.)/max(k1,1e-5);}
float mouthSd(vec2 q,float a,float b,float o){
  if(o>.99)return ellSd(q,a,b);
  float x=q.x/a;float ax=abs(x);float d;
  if(ax>=1.)d=length(vec2(abs(q.x)-a,q.y));
  else{float s=1.-x*x;
    float up=b*.72*s*(1.-.3*exp(-x*x*26.)),dn=b*1.28*pow(s,.75);
    d=q.y<0.?-q.y-up:q.y-dn;
    float sl=(1.-ss(0.,.4*a,d))*(q.y<0.?b*.72*2.*ax/a:b*1.28*1.5*ax/a/pow(max(s,.05),.25));
    d=d/sqrt(1.+sl*sl);}
  return o<.01?d:mix(d,ellSd(q,a,b),o);
}
float rbox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+length(max(q,0.))-r;}

vec3 wet(vec3 c,vec3 n,float p,float k){
  vec3 h=normalize(LD+vec3(0,0,1));return c+k*pow(max(dot(n,h),0.),p);
}
vec3 enamel(){return uSp==0?vec3(.96,.88,.66):uSp==1?vec3(1.,.97,.95):uSp==2?vec3(.86,.9,.93):vec3(1.,.95,.88);}

vec3 throat(int M,vec2 q,float dm){
  vec4 m=uM[M],m2=uM2[M];float a=m.z,b=max(m.w,1.);float o=m2.x;float mn=min(a,b);
  float amp=m2.z;float seed=float(M)*7.3+float(uSp)*3.1;
  vec3 gum=uSp==0?vec3(.80,.27,.27):uSp==1?vec3(.86,.10,.24):uSp==2?vec3(.12,.24,.62):vec3(.83,.16,.42);
  vec3 dk=uSp==0?vec3(.13,.02,.03):uSp==1?vec3(.24,.0,.09):uSp==2?vec3(.02,.05,.17):vec3(.17,.0,.13);
  float B0=mix(.72,1.,o),B1=mix(1.28,1.,o);
  vec2 nq=q/vec2(a,b);float rad=length(nq);
  /* gullet: rings going down, each with its own wet edge */
  float ang=atan(nq.y,nq.x);
  float dep=1.-ss(0.,.62,1.-rad);
  float ringk=pow(max(rad,.001),.55)*11.+.22*sin(ang*5.+seed)+.04*sin(ang*13.)-uL[int(m2.y)].z*.5*(1.-uIn);
  float rg=fract(ringk);float ridge=ss(0.,.35,rg)*ss(1.,.62,rg);
  vec3 c=mix(dk,gum*.72,dep*dep);
  c*=.62+.62*ridge*mix(1.,.55,uIn);
  c+=gum*.35*pow(ridge,9.)*ss(.15,.9,rad)*(uIn>.5?.4:1.);
  c*=.9+.16*sin(ang*46.+seed+6.*rad);
  c=mix(c,dk*.5,ss(.42,.0,rad)*.85);
  float tl=uSp==3?1.25:1.;
  float sc=mix(1.,.62,uIn);
  /* uvula */
  if(b>a*.38&&uIn<.9){
    float ut=-b*B0*.98;float ul=min(b*.5,a*.62);float sw=sin(uL[int(m2.y)].y*1.3)*amp*a*.12;
    vec2 u=q-vec2(sw*ss(ut,ut+ul,q.y),0.);
    float wd=a*.055*(1.+.9*ss(ut+ul*.45,ut+ul*.95,q.y));
    float ud=max(abs(u.x)-wd,q.y-(ut+ul));vec2 tip=q-vec2(sw,ut+ul);ud=min(max(abs(u.x)-wd,max(q.y-(ut+ul),ut-q.y)),length(tip)-a*.115);
    if(ud<0.){vec3 n=normalize(vec3(u.x/(a*.13),(q.y>ut+ul*.75?tip.y/(a*.13):-.1),.75));
      c=gum*(.42+.75*max(dot(n,LD),0.));c=wet(c,n,38.,.75);}
    else c*=mix(.55,1.,ss(0.,a*.12,ud));
  }
  /* tongue */
  {
    float ty=b*B1*(.70-.18*amp);vec2 tc=vec2(sin(uL[int(m2.y)].y*.9+seed)*amp*a*.08,ty+uIn*b*.55);vec2 tr=vec2(a*.60*tl,b*B1*.46);
    vec2 t=(q-tc)/tr;float k=dot(t,t);
    float tip=uSp==3?.12*sin(t.x*3.+uL[int(m2.y)].y):0.;
    if(k<1.+tip&&uIn<.95){float z=sqrt(max(1.+tip-k,0.));vec3 n=normalize(vec3(t.x*.8+.25*sign(t.x)*exp(-abs(t.x)*14.),t.y*.8,z+.12));
      vec3 tc2=uSp==0?vec3(.86,.38,.40):uSp==1?vec3(1.,.50,.16):uSp==2?vec3(.90,.18,.13):vec3(.98,.36,.55);
      if(uSp==1)tc2=mix(tc2,vec3(1.,.92,.80),ss(.05,-.05,sin(t.x*17.+t.y*3.)));
      float pap=ns(q/uS*.30+seed);
      vec3 tcl=tc2*(.35+.85*max(dot(n,LD),0.));tcl*=.86+.28*ss(.55,.75,pap);tcl*=mix(.6,1.,ss(0.,.10,abs(t.x+.03*sin(t.y*7.))));
      if(uSp==2){tcl*=.8+.35*step(.5,fract(t.y*4.));}
      c=wet(tcl,normalize(n+vec3(pap-.5,ns(q/uS*.30+9.)-.5,0)*.35),50.,.8);
      c=mix(c*.35,c,ss(.0,.25,z));}
    else c*=mix(.5,1.,ss(1.,1.5,k));
  }
  /* teeth */
  float cnt=uSp==0?7.:uSp==1?6.:uSp==2?9.:11.;if(uIn>.0)cnt=mix(cnt,max(cnt,floor(a/(58.*uS))),uIn);cnt=floor(cnt);
  float W2=a*.95;
  for(int s=0;s<2;s++){
    float nT=s==0?cnt:cnt-1.;float tw=2.*W2/nT;
    float fi=floor((q.x+W2)/tw);
    for(float j=-1.;j<=1.;j++){
      float id=fi+j;if(id<0.||id>=nT)continue;
      float hs=h1(id*3.7+seed+float(s)*17.);float xc=-W2+(id+.5)*tw+(hs-.5)*tw*.16;float xn=xc/a;float s2=max(1.-xn*xn,0.);
      float eT,eB;eT=mix(-b*.72*s2*(1.-.3*exp(-xn*xn*26.)),-b*sqrt(s2),o);eB=mix(b*1.28*pow(s2,.75),b*sqrt(s2),o);
      float gap=eB-eT;float len=min(a*(uSp==3?.30:uSp==2?.36:.40),mix(b,b*.36,uIn*.7)*.9)*(.72+.55*hs)*mix(1.,.8,float(s));
      len=min(len,gap*.52);if(uIn>.0)len=mix(len,(.62+.5*hs)*104.*uS,uIn);
      if(uSp==0&&hs>.86&&uIn<.5)continue;
      float yy=s==0?q.y-eT:eB-q.y;float gm=len*.16;
      vec2 tp=vec2(q.x-xc,yy-len*.5);tp=rot((hs-.5)*.22)*tp;
      float hw=tw*(.47+.05*hs)*(1.-(uSp==2?.0:.16)*clamp(-tp.y/len+.2,0.,1.));
      float td;
      if(uSp==2){float k=clamp(yy/len,0.,1.);td=max(abs(tp.x)-hw*(1.-k*.96),yy-len);td*=.8;}
      else td=rbox(tp,vec2(hw,len*.5+2.),min(hw,len*.5)*.62);
      if(td<0.&&yy>-3.*uS){
        vec2 nn=vec2(tp.x/hw,(s==0?1.:-1.)*max(tp.y/(len*.5)-.3,0.)*1.1);float e=ss(0.,-hw*.55,td);
        vec3 n=normalize(vec3(nn*mix(1.1,.45,e),.8));
        vec3 en=enamel();bool gold=uSp==0&&s==0&&abs(id-4.)<.5;
        if(uSp==1&&mod(id,2.)>.5)en=vec3(1.,.80,.86);
        if(gold)en=vec3(.93,.66,.16);
        float st=ns(vec2(tp.x/uS*1.6,yy/uS*.12)+hs*30.);
        vec3 t=en*(.42+.68*max(dot(n,LD),0.));
        t*=mix(vec3(.70,.50,.28),vec3(1),ss(0.,len*.55,yy+st*len*.2));t*=.9+.16*st;
        if(uSp==2){t=en*(tp.x<0.?1.:.58);t*=.85+.25*step(.5,fract(yy/uS/5.));}
        t=wet(t,n,gold?14.:70.,gold?.9:.85);
        t*=mix(.45,1.,ss(0.,-1.7*uS,td));
        /* gum */
        if(uSp!=2){float g=yy-gm*(1.1-.9*pow(abs(tp.x)/hw,2.));if(g<0.)t=wet(gum*(.62+.5*max(dot(normalize(vec3(nn.x,-g/gm,.8)),LD),0.)),normalize(vec3(nn.x*.7,-.5,.8)),40.,.6);}
        c=t;break;
      } else if(td<5.*uS&&td>0.)c*=mix(.5,1.,td/(5.*uS));
    }
  }
  c*=mix(.35,1.,ss(0.,mn*.10+2.*uS,-dm));
  return c;
}

/* ---- skins ---- */
vec3 ramp4(vec3 a,vec3 b,vec3 c,vec3 d,float t){t=clamp(t,0.,1.)*3.;return t<1.?mix(a,b,t):t<2.?mix(b,c,t-1.):mix(c,d,t-2.);}

void strand(Body B,float sd0,out float c,out float wv,out float u){
  float seed=sd0*5.17;float ang=asin(clamp(B.v,-.995,.995));u=B.u/uS;
  wv=u*.040+seed+.5*sin(u*.011+seed);
  c=ang+.30*sin(wv+.9*ns(vec2(u*.012,ang*1.2+seed)));
}
vec3 hair(Body B,vec2 p,float sd0,float lip){
  float c,wv,u;strand(B,sd0,c,wv,u);
  float nz=sqrt(max(1.-dot(B.n,B.n),0.));vec3 n=vec3(B.n,nz);
  float lock=ns(vec2(c*4.6+sd0*9.,u*.006));
  float cg=.5+.5*cos(c*34.+lock*2.);
  float st=ns(vec2(c*62.,u*.016+lock*3.));float fi=ns(vec2(c*170.,u*.035));
  float dif=clamp(dot(n,LD)*.75+.25,0.,1.);
  float cr=pow(.5+.5*sin(wv*1.+1.9+(st-.5)*1.5+(fi-.5)*.5),5.);
  float cv=pow(.5-.5*sin(wv+1.9+(st-.5)*.9),4.);
  float t=dif*.50+.10+(lock-.5)*.22+(st-.5)*.34+(fi-.5)*.26-(1.-cg)*.13;
  t+=cr*.42*ss(.25,.9,dif)*(.35+.65*fi)-cv*.16;
  t*=mix(.45,1.,ss(0.,.42,nz));
  vec3 col=ramp4(vec3(.17,.035,.03),vec3(.50,.13,.045),vec3(.86,.36,.08),vec3(1.,.83,.50),t);
  /* the parting */
  float pl=abs(c+.38)-.055-.02*st;
  if(B.e<.2&&sd0>0.&&(lip>.5)){float sc=ss(.03,.0,pl)*ss(.62,.40,abs(B.d.x));col=mix(col,vec3(1.,.76,.64)*(.72+.42*dif)*(.9+.2*step(.75,ns(vec2(u*.5,c*60.)))),sc);col*=1.-.45*ss(.10,.03,abs(pl-.03))*ss(.62,.40,abs(B.d.x));}
  return col;
}
vec3 sugar(Body B,vec2 p,int L,float sd0){
  float nz=sqrt(max(1.-dot(B.n,B.n),0.));vec3 n=vec3(B.n,nz);float u=B.u/uS;
  vec3 b0=L==0?vec3(.93,.07,.20):L==1?vec3(1.,.50,.02):L==2?vec3(.30,.66,.13):vec3(.52,.10,.55);
  vec3 b1=L==0?vec3(1.,.93,.90):L==1?vec3(1.,.94,.70):L==2?vec3(.99,.97,.72):vec3(1.,.86,.95);
  float ang=asin(clamp(B.v,-.995,.995));
  float an=ang*.86-B.v*.12;
  float lump=ns(vec2(u*.03+sd0*4.,ang*1.4+sd0));
  vec3 nn=normalize(n+vec3(ns(p/uS*.028)-.5,ns(p/uS*.028+7.)-.5,0)*.22);
  float thick=nz;
  vec3 c=mix(b0*1.12+.08,b0*b0*.72+b0*.10,thick*.72);
  float back=ss(-.2,1.,dot(B.n,-LD.xy)*1.25);
  c+=b0*back*back*.75+vec3(.22,.14,.08)*back*back*back;
  /* twisted stripes, wide then hairline, sunk inside */
  float tw=an*1.05+u*.0165+lump*.25;float f=abs(fract(tw)-.5);
  float wide=ss(.145,.125,f),thin=ss(.025,.012,abs(f-.21))+ss(.018,.008,abs(f-.262));
  float dif=max(dot(nn,LD),0.);
  vec3 cream=b1*(.62+.46*dif)+b0*.10;
  float pull=.93+.07*sin(ang*90.+u*.35);
  c=mix(c,cream*pull,clamp(wide*.93+thin*.75,0.,1.)*ss(.05,.4,nz));
  /* trapped air */
  for(int k=0;k<2;k++){float g=k==0?26.:13.;vec2 q=vec2(u,ang*56.)/g+float(k)*13.7+sd0;vec2 id=floor(q);float h=h2(id+3.);
    if(h>.72){vec2 o=fract(q)-.5-(vec2(h2(id+9.),h2(id+5.))-.5)*.5;float r=.10+.16*h2(id+1.);float d=length(o)/r;
      if(d<1.){c=mix(c,c*.72,ss(.55,1.,d));c+=.75*ss(.42,.2,length(o/r-vec2(-.35,-.35)))+.22*ss(.7,1.,d)*step(0.,o.x+o.y);}}}
  /* a shop window in the glaze */
  vec3 r=reflect(vec3(0,0,-1),nn);
  vec2 w=(r.xy-vec2(-.52,-.62))/vec2(.30,.26);w=rot(-.25)*w;
  float win=ss(1.,.9,max(abs(w.x),abs(w.y)))*ss(.05,.10,abs(w.x))*ss(.05,.10,abs(w.y));
  c+=win*vec3(.95,.92,.9);
  c+=.30*ss(.86,.97,r.x*.55+r.y*.82)*vec3(1.,.95,.9);
  c*=mix(.62,1.,ss(.0,.30,nz));
  return c;
}
float metalEnv(float t){t=fract(t);return t<.18?mix(.20,.40,t/.18):t<.34?mix(.72,1.,(t-.18)/.16):t<.55?mix(.92,.62,(t-.34)/.21):t<.60?.24:t<.82?mix(.42,.74,(t-.60)/.22):mix(.74,.24,(t-.82)/.18);}
vec3 tin(Body B,vec2 p,int L,float sd0,out float fold){
  float u=B.u/uS;float P=34.;float k=u/P+.5;float id=floor(k),f=fract(k);float up=mod(id,2.)*2.-1.;fold=abs(f-.5)*2.;
  float v=B.v+.04*up*(f-.5);float fa=v<-.50?-1.:v>.50?1.:0.;
  vec2 perp=vec2(-B.d.y,B.d.x);float side=sign(dot(perp,B.n)+1e-4)*sign(v+1e-5);
  vec3 n=normalize(vec3(B.d*up*.42+perp*side*fa*.95,.9));
  float dent=ns(p/uS*.045+sd0);
  float br=ns(vec2(dot(p,B.d)*.02,dot(p,perp)*1.3)/uS);
  float e=metalEnv(n.y*.55+n.x*.38+dent*.34+(p.y+p.x*.4)/uS*.0009+v*.08+.12);
  vec3 bare=mix(vec3(.20,.25,.34),vec3(.98,.99,1.),e)*(.94+.10*br);
  float li=clamp(dot(n,LD)*.72+.42,0.,1.2);
  vec3 c=bare*(.72+.4*li);
  /* printed panels, rolled before they were folded */
  vec3 cr=vec3(.98,.92,.76),bl=vec3(.09,.25,.66),ye=vec3(.98,.76,.09),bk=vec3(.08,.08,.13);
  float pid=floor((k)/2.);float hp=h1(pid*1.7+sd0*11.);vec2 g=vec2(v*62.,u);
  if(fa==0.){
    vec3 pr;
    if(hp<.26){vec2 q=abs(fract(g/vec2(24.,34.))-.5);float s=ss(-.03,.03,(q.x-.25)*(q.y-.25)*8.);pr=mix(bl,cr,s);}
    else if(hp<.50){float st=ss(-.8,.8,mod(g.y+abs(g.x)*.0+floor(g.x/11.)*8.5,34.)-17.);pr=mix(ye,bk,st);}
    else if(hp<.72){vec2 q=fract(g/17.+vec2(.5*mod(floor(g.y/17.),2.),0.))-.5;pr=mix(cr,vec3(.86,.16,.10),ss(.33,.27,length(q)));}
    else if(hp<.86){float s=ss(.17,.11,abs(fract(g.x/12.)-.5));pr=mix(bl,ye,s);}
    else {float s=abs(fract((abs(g.x)+g.y)/24.)-.5);pr=mix(vec3(.10,.48,.42),cr,ss(.22,.28,s));}
    float wear=ss(.80,.88,ns(vec2(u*.11,v*7.)+sd0*3.)+.36*pow(abs(f-.5)*2.,9.)*ns(vec2(v*18.,id)));
    pr*=.42+.70*li;pr+=.18*pow(e,3.);
    c=mix(pr,c,wear);
  }
  /* creases */
  float cd=min(f,1.-f)*P;c=mix(c*(mod(id+(f>.5?1.:0.),2.)>.5?1.55:.30),c,ss(0.6,2.2,cd));
  float vd=abs(abs(v)-.50)*B.r/uS;c=mix(c*(v<0.?1.45:.5),c,ss(.4,1.8,vd));
  /* rivets on the bevel */
  if(fa!=0.&&mod(id,2.)<.5){vec2 q=vec2((f-.5)*P,(abs(v)-.75)*B.r/uS);float d=length(q);if(d<4.6){vec2 m=q/4.6;c=mix(vec3(.25,.28,.36),vec3(1.),clamp(.5+.6*dot(normalize(vec3(-m.x-m.y,m.y-m.x,1.)),vec3(.3,.3,.7))-.35*dot(m,m),0.,1.));}else if(d<6.4)c*=.55;}
  /* rust in the folds */
  float ru=ss(.60,.78,ns(p/uS*.05+31.)*.7+.42*pow(fold,3.)*ns(p/uS*.3));c=mix(c,vec3(.55,.22,.06)*(.6+.6*br),ru*.75);
  return c;
}
vec3 meat(Body B,vec2 p,int L,float sd0,float mouthd){
  float nz=sqrt(max(1.-dot(B.n,B.n),0.));float u=B.u/uS;float ang=asin(clamp(B.v,-.995,.995));
  float sw=.22*sin(u*.021+sd0*3.)+.10*sin(u*.05+sd0);
  float wp=ns(vec2(u*.010+sd0*5.,ang*1.3));
  float c=(ang+sw)*1.55+wp*1.5;
  float bf=fract(c);float bid=floor(c);float dome=bf*2.-1.;
  float gr=ss(1.,.72,abs(dome));
  float c2=fract(c*4.+.3*sin(u*.05+bid*2.));float d2=c2*2.-1.;
  float fib=ns(vec2(c*46.,u*.02+bid*7.)),fin=ns(vec2(c*120.,u*.05));
  float cross_=.5+.5*sin(u*1.25+c*9.+ns(p/uS*.05)*6.);
  vec2 perp=vec2(-B.d.y,B.d.x);
  vec3 n=normalize(vec3(B.n+perp*(pow(dome,3.)*.55+d2*.14)*sign(dot(perp,B.n)*B.v+1e-4)+(vec2(ns(p/uS*.09),ns(p/uS*.09+5.))-.5)*.35,nz*.9+.12));
  float dif=clamp(dot(n,LD)*.7+.32,0.,1.);
  float t=dif*.86+(fib-.5)*.34+(fin-.5)*.14+(cross_-.5)*.05*ss(.3,.8,nz);
  t*=mix(.35,1.,gr);
  vec3 col=ramp4(vec3(.28,.0,.13),vec3(.80,.07,.28),vec3(1.,.38,.50),vec3(1.,.74,.74),t);
  /* fat, in the seams and marbled along */
  float fat=ss(.60,.70,ns(vec2(c*2.3+3.,u*.020+sd0*3.))*.75+.32*pow(abs(dome),4.)*ns(vec2(u*.05,bid)));
  vec3 fc=vec3(1.,.90,.76)*(.52+.6*dif)*(.9+.2*ns(p/uS*.35));col=mix(col,fc,fat*.92);
  /* tendon at the ends */
  float te=ss(.15,.85,B.e+(fib-.5)*.7);col=mix(col,vec3(.98,.93,.95)*(.40+.75*dif)*(.75+.35*ns(vec2(c*70.,u*.02))),te);
  /* veins */
  float vn=abs(ns(vec2(ang*1.6+sd0*8.,u*.017))-.5);float ve=ss(.030,.012,vn)*(1.-te);col=mix(col,vec3(.36,.16,.52)*(.55+.8*dif),ve*.85);col+=.35*ss(.006,.0,abs(vn-.007))*ve*dif;
  /* wet */
  vec3 h=normalize(LD+vec3(0,0,1));float sp=max(dot(n,h),0.);
  vec3 n2=normalize(vec3(B.n+(vec2(ns(p/uS*.035+uT*.05),ns(p/uS*.035+9.))-.5)*.75,nz));float s2=max(dot(n2,h),0.);
  col+=.75*ss(.965,.985,s2)+.50*pow(sp,42.);
  float rim=ss(.55,.12,nz)*ss(-.1,.8,dot(B.n,-LD.xy));col+=rim*vec3(.10,.42,.42)*.75;
  col*=mix(.55,1.,ss(0.,.28,nz));
  return col;
}
vec3 lips(int L,int M,vec2 q,float dm,float lw,vec2 g){
  float x=dm/lw;float z=sin(clamp(x,0.,1.)*PI);float sl=cos(clamp(x,0.,1.)*PI);
  float an=atan(q.y/max(uM[M].w,4.),q.x/uM[M].z);
  float wr=ns(vec2(an*(uSp==3?15.:22.),x*1.2+float(M)*3.));
  vec3 n=normalize(vec3(-g*sl*1.05+vec2(-g.y,g.x)*(wr-.5)*.55,z+.28));
  float dif=clamp(dot(n,LD)*.75+.30,0.,1.);
  vec3 b=uSp==0?vec3(.72,.20,.24):uSp==1?(L==0?vec3(.80,.0,.16):L==1?vec3(.93,.30,.0):L==2?vec3(.12,.48,.12):vec3(.36,.02,.42)):uSp==2?vec3(.80,.85,.92):vec3(.66,.06,.38);
  vec3 c;
  if(uSp==2){float e=metalEnv(n.y*.5+n.x*.35+.2);c=mix(vec3(.18,.22,.32),vec3(1.),e);c*=.75+.35*step(.08,fract(an*7.));}
  else{c=b*(.30+1.0*dif);c*=.78+.4*wr;c+=b*.35*ss(.5,1.,dif);c=wet(c,n,uSp==0?26.:46.,uSp==0?.55:.95);}
  c*=mix(.4,1.,ss(0.,.16,x))*mix(.5,1.,ss(1.,.82,x));
  return c;
}
vec4 eye(int i,vec2 p){
  vec4 e=uE[i];if(e.z<1.)return vec4(0);vec2 q=p-e.xy;float r=e.z;float d=length(q);
  float ro=r*1.30;if(d>ro)return vec4(0,0,0,.45*ss(ro*1.25,ro,d));
  vec3 lidc=uSp==0?vec3(.93,.62,.52):uSp==1?vec3(1.,.90,.72):uSp==2?vec3(.72,.78,.88):vec3(.95,.45,.60);
  vec2 qn=q/r;float open=e.w;
  float lidU=-1.05+(1.-open)*1.55+.28*qn.x*qn.x,lidD=1.05-(1.-open)*.55-.25*qn.x*qn.x;
  vec3 c;
  bool in_=d<r&&qn.y>lidU&&qn.y<lidD;
  if(in_){
    vec3 n=vec3(qn,sqrt(max(1.-dot(qn,qn),0.)));
    c=vec3(.99,.96,.90)*(.50+.6*max(dot(n,LD),0.));
    float an=atan(qn.y,qn.x);float vv=ss(.045,.01,abs(ns(vec2(an*2.6+e.x*.0,d/r*2.+float(i)*4.))-.5))*ss(.45,1.,d/r);c=mix(c,vec3(.80,.10,.12),vv*.7);
    vec2 iq=qn-uE2[i].xy*.42;float id=length(iq)/.52;
    vec3 ic=uSp==0?vec3(.20,.50,.62):uSp==1?vec3(.45,.16,.05):uSp==2?vec3(.95,.70,.05):vec3(.98,.80,.10);
    if(id<1.){float ia=atan(iq.y,iq.x);c=ic*(.55+.65*ns(vec2(ia*9.,id*2.5)))*mix(1.25,.55,id)*mix(1.,.35,ss(.84,1.,id));
      float pu=uSp==3?length(iq*vec2(1.,2.6))/.36:length(iq)/(.24+.04*uE2[i].w);c=mix(vec3(.03,.01,.03),c,ss(.92,1.04,pu));}
    c*=mix(.45,1.,ss(lidU,lidU+.38,qn.y));
    c+=.95*ss(.20,.13,length(qn-vec2(-.34,-.38)))+.45*ss(.10,.05,length(qn-vec2(.30,.32)));
  }else{
    float dd=d/ro;vec3 n=normalize(vec3(q/ro*1.05,sqrt(max(1.-dd*dd,0.))+.15));
    c=lidc*(.36+.80*max(dot(n,LD),0.));
    float fold=sin((qn.y-(qn.y<0.?lidU:lidD))*22.);c*=.88+.14*fold;
    if(uSp==2)c=mix(vec3(.3,.35,.45),vec3(1),metalEnv(n.y*.5+n.x*.3+.1));
    else c=wet(c,n,30.,.5);
    float le=min(abs(qn.y-lidU),abs(qn.y-lidD));if(d<r)c=mix(vec3(.12,.02,.04),c,ss(.0,.10,le));
    c*=mix(.45,1.,ss(1.,.86,dd));
  }
  return vec4(c,1.);
}

vec4 letter(int L,vec2 p,float mn0,out float sdOut,out bool inside){
  inside=false;sdOut=mn0;Body B=body(L,p,mn0);float oe=0.;float amp=uL[L].x,ph=uL[L].y,seed=float(L)*1.37+float(uSp)*.71+.2;
  if(L==1){vec4 m=uM[1];vec2 e=normalize((p-m.xy)/max(uO.xy*uO.xy,vec2(1.))+1e-7);float side=mn0>uL2[1].x*2.?-1.:dot(B.n,e);
    float dmo=max(ellSd(p-m.xy,m.z,m.w),0.);float oel=-ellSd(p-m.xy,uO.x,uO.y);float outd=mix(max(-B.sd,0.),max(oel,0.),side<0.?1.:ss(0.,.55*uL2[1].x,-B.sd));
    if((side<0.||m.z<.5)&&length((p-m.xy)/max(uO.xy,vec2(1.)))<.93)B.sd=min(B.sd,-B.r);
    float vv=clamp((dmo-outd)/max(dmo+outd,1.),-1.,1.2);vec2 el=(p-m.xy)/max(uO.xy,vec2(1.));float th=abs(atan(el.x,el.y))/PI;
    B.v=vv;B.n=e*vv*.985;B.u=th*uO.z+40.;B.d=normalize(vec2(-e.y,e.x));B.r=max(12.*uS,(dmo+outd)*.5);B.e=0.;B.k=0.;}
  float sd=B.sd;
  /* the voice shivers the edge */
  float au=B.u/uS;sd+=amp*uS*(2.2*sin(au*.13+ph*9.)+1.3*sin(au*.29-ph*13.+B.v*3.))*(uSp==2?.6:uSp==1?.45:1.);
  if(sd<-14.*uS||sd>60.*uS){}
  else if(uSp==0){float c,wv,u;strand(B,seed,c,wv,u);float s1=ns(vec2(c*30.,u*.02)),s2=ns(vec2(au*.10+B.v*2.,seed*9.));
    float s3=ns(vec2(c*9.+3.,au*.035));sd-=(s1*3.+s3*9.*ss(.45,.9,s2+.25)-3.+clamp(B.e,0.,1.2)*(ns(vec2(c*24.,3.))*46.-12.))*uS;
  }else if(uSp==2){float k=fract(au/34./2.+.25);float z=abs(k-.5)*2.;sd-=(z*5.-2.5)*uS;}
  else if(uSp==3){float wp=ns(vec2(au*.03+seed*7.,B.v));sd-=(wp*8.-4.)*uS;}
  else {float wp=ns(vec2(au*.028+seed*7.,B.v*.7));sd-=(wp*6.-3.)*uS;}
  sdOut=B.sd;
  float dm=1e5;int mi=-1;vec2 mq;
  for(int m=0;m<5;m++){if(int(uM2[m].y)!=L||uM[m].z<.5)continue;vec2 q=rot(uM2[m].w)*(p-uM[m].xy);float d=mouthSd(q,uM[m].z,uM[m].w,uM2[m].x);if(d<dm){dm=d;mi=m;mq=q;}}
  float lw=1.;if(mi>=0)lw=clamp(uM[mi].z*(uM2[mi].x>.5?.20:.17),4.*uS,30.*uS)*(1.+.25*amp);
  if(mi>=0&&dm<0.){inside=true;sdOut=min(B.sd,dm);return vec4(throat(mi,mq,dm),1.);}
  sdOut=min(B.sd,dm-lw);float al=ss(.7,-.7,min(sd,mi>=0?dm-lw:1e5)/1.0);
  if(al<=0.)return vec4(0);
  vec3 c;float fold=0.;
  if(mi>=0&&dm<lw){vec2 e=vec2(1.2*uS,0);vec4 M=uM[mi];float o=uM2[mi].x;
    vec2 g=vec2(mouthSd(mq+e.xy,M.z,M.w,o)-dm,mouthSd(mq+e.yx,M.z,M.w,o)-dm);g=normalize(g+1e-5);g=g*rot(uM2[mi].w);
    c=lips(L,mi,mq,dm,lw,g);
  }else{
    B.n=clamp(B.n,-.999,.999);float nl=length(B.n);if(nl>.995)B.n*=.995/nl;
    c=uSp==0?hair(B,p,seed,L==3?1.:0.):uSp==1?sugar(B,p,L,seed):uSp==2?tin(B,p,L,seed,fold):meat(B,p,L,seed,dm);
    c*=1.-.62*B.k;
    if(mi>=0)c*=mix(.42,1.,ss(lw,lw+16.*uS,dm));
    if(uSp==2)c*=mix(.4,1.,ss(0.,-2.2*uS,sd));else if(uSp==0)c*=mix(.6,1.,ss(0.,-5.*uS,sd));
  }
  for(int i=0;i<14;i++){if(int(uE2[i].z)!=L||uE[i].z<1.)continue;vec4 e=eye(i,p);c=mix(c,e.rgb,e.a);}
  return vec4(c,al);
}

void main(){
  vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr;
  float near=1e4,sh=1e4,nA=0.;int nl=0;
  vec4 top=vec4(0);bool ins;float sd;
  /* O swallows: its flesh is in front of the others, the others are in front of its throat */
  vec4 o=vec4(0);bool oi=false;
  vec4 col=vec4(0);
  if(uFront>=0){vec4 f=letter(uFront,p,near_(uFront,p),sd,ins);if(f.a>.99){frag=vec4(pow(clamp(f.rgb,0.,1.),vec3(.94)),1.);return;}}
  float shade=1.;vec4 acc=vec4(0);
  if(uSw==1){
    for(int k=0;k<4;k++){
      int L=uOrd[k];if(uL2[L].w<.01)continue;vec4 b=uBox[L];if(length(max(max(b.xy-p,p-b.zw),0.))>150.*uS)continue;
      float m=near_(L,p);if(m<near){near=m;nl=L;nA=uL[L].x;}
      if(b.x>p.x||b.y>p.y||b.z<p.x||b.w<p.y)continue;
      vec4 c=letter(L,p,m,sd,ins);if(sd<near){near=sd;nl=L;nA=uL[L].x;}
      if(L==1){o=c;oi=ins;if(oi)col=c;}else col=mix(col,vec4(c.rgb,1.),c.a);
    }
    if(!oi&&o.a>0.)col=mix(col,vec4(o.rgb,1.),o.a);
  }else{
    /* from the front to the back, and stop as soon as nothing shows through */
    for(int k=3;k>=0;k--){
      int L=uOrd[k];if(uL2[L].w<.01)continue;vec4 b=uBox[L];float bd=length(max(max(b.xy-p,p-b.zw),0.));if(bd>150.*uS)continue;
      float m=near_(L,p);if(m<near){near=m;nl=L;nA=uL[L].x;}
      if(bd>0.)continue;
      vec4 c=letter(L,p,m,sd,ins);if(sd<near){near=sd;nl=L;nA=uL[L].x;}
      acc.rgb+=(1.-acc.a)*c.a*c.rgb*shade;acc.a+=(1.-acc.a)*c.a;
      if(acc.a>.995)break;shade*=mix(.42,1.,ss(-1.,26.*uS,sd));
    }
    col=acc.a>0.?vec4(acc.rgb/acc.a,acc.a):vec4(0);
  }
  if(col.a<.995){
    /* ground: contour lines ring outward from the bodies, thick where the voice is loud */
    float fl=length(p-uFlood.xy)-uFlood.z+min(14.*uS,uFlood.z*.07)*sin(atan(p.y-uFlood.y,p.x-uFlood.x)*9.)+min(7.*uS,uFlood.z*.03)*sin(atan(p.y-uFlood.y,p.x-uFlood.x)*23.);
    vec3 g=mix(uG1,uG0,ss(-.7,.7,fl));
    vec3 gd=g*g*.80+g*.02;
    float ph=uL[nl].y;float gs=9.5*uS;
    float dd=near+nA*uS*5.*sin(p.y/uS*.06+ph*4.)*ss(0.,40.*uS,near);
    float f=abs(fract(dd/gs-uL[nl].z*.35)-.5)*2.;float wd=mix(.17,.62,clamp(nA*1.25,0.,1.))*ss(150.*uS,6.*uS,near);
    float ln=ss(wd+.10,wd-.10,1.-f)*step(near,900.);
    vec3 c=mix(g,gd,ln*.70*ss(140.*uS,20.*uS,near));
    /* cast shadow */
    float s=1e4;for(int L=0;L<4;L++){vec4 b=uBox[L];vec2 q=p-vec2(9.,14.)*uS;if(uL2[L].w<.01||length(max(max(b.xy-q,q-b.zw),0.))>1.)continue;s=min(s,near_(L,q));}
    c=mix(c,gd*gd*.55,ss(5.*uS,-5.*uS,s)*.72);
    col=vec4(mix(c,col.rgb,col.a),1.);
  }
  for(int i=0;i<14;i++){vec4 d=uD[i];if(d.z<.5)continue;vec2 q=p-d.xy;float r=d.z;float k=length(q)/r;
    if(k<1.){vec3 n=vec3(q/r,sqrt(1.-k*k));vec3 b=uSp==0?vec3(.93,.86,.62):uSp==1?vec3(1.,.55,.10):uSp==2?vec3(.80,.86,.95):vec3(1.,.55,.66);
      vec3 c=mix(col.rgb*.8+b*.25,b*(.4+.7*max(dot(n,LD),0.)),.62);c=wet(c,n,40.,1.);c+=b*.4*ss(.3,1.,dot(n.xy,-LD.xy));c*=mix(.5,1.,ss(1.,.82,k));col.rgb=mix(col.rgb,c,ss(1.,.93,k));}}
  frag=vec4(pow(clamp(col.rgb,0.,1.),vec3(.94)),1.);
}
