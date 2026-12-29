import * as T from 'three';
import { C,U,V,gmat,mesh,SPH,CYL,BOX,Tube,ik,rod,setRod,lerp,clamp,smooth,rnd } from './kit.js';
import { Figure,LEN } from './figure.js';
import GLYPHS from './glyphs.json';

const FOV=28, TAN=Math.tan(FOV*Math.PI/360), PI=Math.PI;
const Y={hero:33,tr:26,wire:18,jug:9.3,clown:0,pit:-6.2};
export const ALT=[10,9,5,2.5,0,-2];

function glyph(ch){
  const p=new T.ShapePath();
  for(const c of GLYPHS[ch].d){const [k,...a]=c;k==='M'?p.moveTo(...a):k==='L'?p.lineTo(...a):k==='Q'?p.quadraticCurveTo(...a):k==='C'?p.bezierCurveTo(...a):0}
  return p.toShapes(false);
}
function letterGeo(ch,size){
  const g=new T.ExtrudeGeometry(glyph(ch),{depth:.16,bevelEnabled:true,bevelThickness:.035,bevelSize:.012,bevelSegments:3,curveSegments:8});
  g.scale(size,size,size);return g;
}
const NOTE={};
export function createScene(canvas,{ev,calm}){
  const R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  R.outputColorSpace=T.LinearSRGBColorSpace;R.toneMapping=T.NoToneMapping;
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.autoClear=false;
  const S=new T.Scene(), cam=new T.PerspectiveCamera(FOV,1,.5,60);
  const sun=new T.DirectionalLight(0xffffff,PI*1.08);S.add(sun,sun.target);sun.castShadow=true;
  const sc=sun.shadow;sc.mapSize.set(2048,2048);sc.camera.near=1;sc.camera.far=26;sc.bias=-.0012;sc.normalBias=.02;sc.radius=5;
  const setShadow=w=>{Object.assign(sc.camera,{left:-w,right:w,top:w,bottom:-w});sc.camera.updateProjectionMatrix()};

  /* ------------------------------------------------ tent wall */
  const zc=[[C.pink,'#FF8DB8',C.cream,C.red],[C.yellow,'#FFBE0D',C.cream,C.cobalt],[C.cobalt,'#1E35CC',C.pink,C.yellow],[C.orange,'#FF7B0F',C.cream,C.hot],[C.green,'#24B27F',C.yellow,C.red],[C.red,'#DF2F13',C.yellow,C.cobalt]];
  const UB=[28.7,21.7,13.7,4.9,-1.7];
  const wu={uRes:{value:V()},uCam:{value:new T.Vector4()},uPx:U.px,uB:{value:UB},uGlow:{value:new T.Vector2()},uT:{value:0},
    uA:{value:zc.map(z=>new T.Color(z[0]))},uS:{value:zc.map(z=>new T.Color(z[1]))},uTr:{value:zc.map(z=>new T.Color(z[2]))},uDt:{value:zc.map(z=>new T.Color(z[3]))}};
  const wallS=new T.Scene(), wall=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:wu,depthTest:false,depthWrite:false,
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`uniform vec3 uRes;uniform vec4 uCam;uniform float uPx,uT;uniform float uB[5];uniform vec2 uGlow;uniform vec3 uA[6],uS[6],uTr[6],uDt[6];
    float gh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*37.17);}
    void main(){
      vec2 q=gl_FragCoord.xy/uRes.xy-.5;vec2 p=q*uCam.zw+uCam.xy;
      vec2 gp=floor(gl_FragCoord.xy/uPx);float n=gh(gp),n2=gh(gp+31.);
      float eave=33.4,apex=39.5;
      float cx=uCam.x*.82;
      float k=min(1.,max(.02,(apex-p.y)/(apex-eave)));
      float st=atan((p.x-cx)/(5.2*k))*5.4/3.14159*2.;
      float aa=fwidth(st)+.002;
      vec3 col=uA[5];float shd=0.;bool done=false;float fs=fract(st*.5)*2.;
      float sel=smoothstep(0.,aa,fs)-smoothstep(1.,1.+aa,fs);
      float px=uCam.w/uRes.y;
      for(int i=0;i<6;i++){
        float b=i<5?uB[i]:-999.;
        float w=1.15;float fx=fract(p.x/w+.5)-.5;float wob=.03*sin(uT*1.3+floor(p.x/w+.5)*1.7);
        float sc=.52*sqrt(max(0.,1.-4.*fx*fx))+wob;
        float edge=b-sc;
        if(p.y>edge){
          float d=p.y-b;
          col=mix(uA[i],uS[i],sel);
          if(d<.42){col=uTr[i];}
          if(d<.42&&d>.34){col=uDt[i];}
          float dr=length(vec2(fx*w,d+.14));
          if(d<.3){col=mix(col,uDt[i],1.-smoothstep(.15-px,.15+px,dr));}
          float ed=p.y-edge;if(ed<.05&&d<0.)col=uDt[i];
          done=true;break;
        }
        float under=edge-p.y;shd=max(shd,(1.-smoothstep(0.,.75,under))*.85);
      }
      if(!done)col=mix(uA[5],uS[5],sel);
      float g=length((p-uGlow)*vec2(1.,.92));
      float lit=(1.-smoothstep(.6,3.6,g))*.26;
      col=mix(col,mix(col,vec3(1.,.97,.88),.32),step(n,lit));
      float vg=smoothstep(.34,.86,length(q*vec2(1.,.85)))*.42;
      vec3 sh=col*vec3(.84,.56,.70);
      col=mix(col,sh,step(n2,max(vg,shd)));
      gl_FragColor=vec4(col,1.);
    }`}));wall.frustumCulled=false;wallS.add(wall);

  /* ------------------------------------------------ hanging letters */
  const letters=[],cordM=gmat({c:C.cream});
  function hang(ch,size,color,z,cord=6){
    const g=new T.Group(),gl=GLYPHS[ch],m=mesh(letterGeo(ch,size),gmat({c:color}),g,-gl.adv*size/2,-cord,0);
    const top=gl.top*size;
    const cords=[-.22,.22].map(k=>mesh(CYL,cordM,g,k*gl.adv*size,-cord/2+top/2-.02,.08*size,.011,cord-top+.06,.011));
    S.add(g);const L={g,cords,a:0,v:0,cord,w:gl.adv*size,size,z,drop:0,dv:0,delay:0,x:0,y:0};letters.push(L);return L;
  }
  const title='SOFTLANDING'.split('').map(ch=>hang(ch,1,C.red,-2.6));
  const CX=-2.7, UN=.36;
  const words=[['9',C.red,1,0,Y.tr,-3.1,3.2],['5',C.pink,2,0,Y.wire+1.05,-1.8,3],['2.5',C.yellow,3,0,Y.jug+1.55,-1.8,2.4],['0',C.cream,4,CX,null,-1.6,2.7]].map(([str,col,i,x,y,z,max])=>({str,i,x,y,z,max,L:[...str,'m'].map(ch=>hang(ch,1,col,z,7))}));

  
  /* ------------------------------------------------ trapeze and flyer */
  const flyer=new Figure({skin:C.brown,suit:C.cobalt,suit2:C.cream,stripes:5,leg:{c:C.cream,c2:C.cobalt,n:6},shoe:C.red,cheek:C.red,seed:.1,mouth:C.cream,
    dress(f,h){const ink=gmat({c:C.ink});const cap=mesh(new T.SphereGeometry(.214,24,14,0,PI*2,0,PI*.52),ink,h,0,.02,-.018,1,1.1,1);cap.rotation.x=-.42;mesh(SPH,ink,h,0,.27,-.06,.105,.1,.105);const rb=mesh(new T.TorusGeometry(.06,.022,8,18),gmat({c:C.red}),h,0,.2,-.045);rb.rotation.x=1.35}});
  S.add(flyer.g);
  const bar=rod(gmat({c:C.cream,c2:C.red,n:7}),S,.034),rL=rod(cordM,S,.016),rR=rod(cordM,S,.016);
  const AL=.9,axS=V(Math.cos(AL),0,Math.sin(AL)),axB=V(Math.sin(AL),0,-Math.cos(AL));
  const N=11,fx=new Float64Array(N),fy=new Float64Array(N),ox=new Float64Array(N),oy=new Float64Array(N),ax=new Float64Array(N),ay=new Float64Array(N);
  const [HL,HR,EL,ER,CH,PV,KL,KR,FL,FR,HD]=[0,1,2,3,4,5,6,7,8,9,10];
  const LINK=[[HL,EL,'la'],[HR,ER,'la'],[EL,CH,'ua'],[ER,CH,'ua'],[CH,PV,'torso'],[PV,KL,'ul'],[PV,KR,'ul'],[KL,FL,'ll'],[KR,FR,'ll'],[CH,HD,'neck']];
  const KEEP=[[HD,PV,.8],[CH,KL,.72],[CH,KR,.72],[PV,FL,.62],[PV,FR,.62],[HL,CH,.45],[HR,CH,.45]];
  const bOff=[-.36,.36,-.33,.33,0,0,-.11,.11,-.13,.13,0],bAir=[-.55,.55,-.36,.36,0,0,-.2,.2,-.32,.32,0];
  const F={st:'swing',th:.3,om:0,L:4.6,x:1.4,y:Y.hero,z:0,hold:false,spin:0,turn:0,last:0,bounced:0,hit:{},t:0,air:0,amp:.32,maxA:.85,ride:false,top:0,zb:.6};
  function flyReset(){F.st='swing';F.th=.3;F.om=0;F.ride=false;F.hit={};F.bounced=0;F.air=0;F.hold=false;
    for(let i=0;i<N;i++){const d=[0,0,.4,.4,.75,1.3,1.8,1.8,2.3,2.3,.45][i];fx[i]=ox[i]=0;fy[i]=oy[i]=F.y-d}}
  const s0=()=>flyer.s;
  function flyStep(dt){
    F.t+=dt;const s=s0(),dd=dt*dt;ax.fill(0);ay.fill(0);
    let cx=0,cy=0,vx=0,vy=0;for(let i=0;i<N;i++){cx+=fx[i];cy+=fy[i];vx+=fx[i]-ox[i];vy+=fy[i]-oy[i]}cx/=N;cy/=N;vx/=N*dt;vy/=N*dt;F.cx=cx;F.cy=cy;F.vy=vy;
    if(F.st==='swing'){
      const g=19,E=.5*F.om*F.om+g/(F.L+1)*(1-Math.cos(F.th)),want=F.hold?F.maxA:F.amp,Ew=g/(F.L+1)*(1-Math.cos(want));
      const push=clamp((Ew-E)*4,-1,1)*Math.sign(F.om||1)*(F.hold?1.15:.35);
      F.om+=(-g/(F.L+1)*Math.sin(F.th)+push)*dt;F.th+=F.om*dt;F.energy=Math.acos(clamp(1-E*(F.L+1)/g,-1,1));
      const bx=Math.sin(F.th)*F.L,by=F.y+F.L-Math.cos(F.th)*F.L;
      for(let i=2;i<N;i++){ay[i]-=g}
      ay[HD]+=g*2.1;const kick=clamp(F.om*1.5,-2.2,2.2)*(F.hold?5.5:1);
      ax[FL]+=kick+Math.sin(F.t*2.1)*1.2;ax[FR]+=kick*.75-Math.sin(F.t*1.7)*1.6;ax[KL]+=kick*.7;ax[KR]+=kick*.55;ax[PV]-=kick*.35;
      fx[HL]=fx[HR]=ox[HL]=ox[HR]=bx;fy[HL]=fy[HR]=oy[HL]=oy[HR]=by;
    }else if(F.st==='fall'){
      F.air+=dt;const vt=12.5,g=18,ga=vy<0?g*(1-Math.min(1.2,(vy*vy)/(vt*vt))):g;
      const tx=F.y0<0?0:cy>17?-.5:cy>8?.3:0,st=(tx-cx)*5-vx*2.4;
      for(let i=0;i<N;i++){ay[i]-=ga;ax[i]+=st;
        const rx=fx[i]-cx,ry=fy[i]-cy,ivx=(fx[i]-ox[i])/dt-vx,ivy=(fy[i]-oy[i])/dt-vy;
        ax[i]+=(-F.spin*ry-ivx)*7;ay[i]+=(F.spin*rx-ivy)*7}
      const fl=9;ax[HL]+=Math.sin(F.t*11)*fl;ay[HL]+=Math.cos(F.t*9)*fl;ax[HR]+=Math.cos(F.t*10)*fl;ay[HR]-=Math.sin(F.t*12)*fl;
      ax[FL]+=Math.sin(F.t*8)*fl*.8;ax[FR]-=Math.sin(F.t*8.6)*fl*.8;
      const a=Math.atan2(fy[CH]-fy[PV],fx[CH]-fx[PV]);let da=a-F.last;if(da>PI)da-=2*PI;if(da<-PI)da+=2*PI;F.turn+=da;F.last=a;
      if(!F.bounced&&cy<Y.wire+.35&&F.y0>20){F.bounced=1;kickY(6,dt);F.spin*=1.35;wk.jolt=1;ev('boing')}
      if(!F.hit.j&&cy<Y.jug+2&&F.y0>12){F.hit.j=1;jugDrop();ev('clatter')}
      if(!F.hit.c&&cy<2.4&&F.y0>3){F.hit.c=1;clown.spook=1;ev('honk',1.4);crowd.jump=1}
      if(cy<Y.pit+.25){F.st='pit';F.pt=0;burst(cx*axS.x,6.5,2.4);ev('land',{turns:Math.abs(F.turn)/(2*PI),ride:F.ride});}
    }else{
      F.pt+=dt;const sx=.05,sy=Y.pit+.12,w=Math.sin(F.t*6.5);
      const P=[[sx-.62,sy+1.0],[sx+.74+w*.1,sy+.98],[sx-.45,sy+.72],[sx+.47,sy+.62],[sx-.08,sy+.56],[sx,sy],[sx+.5,sy+.24],[sx+.62,sy+.1],[sx+.98,sy+.46],[sx+1.1,sy+.36],[sx-.1,sy+.9]];
      const k=clamp(F.pt*1.2,.12,1);
      for(let i=0;i<N;i++){ax[i]+=(P[i][0]*s+(1-s)*sx-fx[i])*90*k;ay[i]+=((P[i][1]-sy)*s+sy-fy[i])*90*k;ox[i]=lerp(ox[i],fx[i],.05);oy[i]=lerp(oy[i],fy[i],.05)}
    }
    for(let i=0;i<N;i++){if(F.st==='swing'&&i<2)continue;const dm=F.st!=='swing'?.9985:F.hold?.995:.986,nx=fx[i]+(fx[i]-ox[i])*dm+ax[i]*dd,ny=fy[i]+(fy[i]-oy[i])*dm+ay[i]*dd;ox[i]=fx[i];oy[i]=fy[i];fx[i]=nx;fy[i]=ny}
    for(let it=0;it<7;it++){
      for(const [a,b,l] of LINK){const L=LEN[l]*s,dx=fx[b]-fx[a],dy=fy[b]-fy[a],d=Math.hypot(dx,dy)||1e-4,pin=F.st==='swing',wa=pin&&a<2?0:.5,wb=pin&&a<2?1:.5,k=(d-L)/d;fx[a]+=dx*k*wa;fy[a]+=dy*k*wa;fx[b]-=dx*k*wb;fy[b]-=dy*k*wb}
      for(const [a,b,l] of KEEP){const L=l*s,dx=fx[b]-fx[a],dy=fy[b]-fy[a],d=Math.hypot(dx,dy)||1e-4;if(d<L){const k=(d-L)/d*.25,pin=F.st==='swing'&&a<2;if(!pin){fx[a]+=dx*k;fy[a]+=dy*k}fx[b]-=dx*k;fy[b]-=dy*k}}
    }
  }
  function kickY(v,dt){for(let i=0;i<N;i++)oy[i]=fy[i]-v*dt*(i===PV||i===CH?1.15:.9)}
  let flyA=AL;
  function flyDraw(t,dt){
    const inPit=F.st==='pit',a=flyA=lerp(flyA,inPit?.22:AL,1-Math.exp(-dt*5));axS.set(Math.cos(a),0,Math.sin(a));axB.set(Math.sin(a),0,-Math.cos(a));
    F.z=lerp(F.z,F.st==='swing'?.6:inPit?.7:1.75,1-Math.exp(-dt*(F.st==='fall'?6:4)));
    F.airK=lerp(F.airK||0,F.st==='swing'?0:1,1-Math.exp(-dt*6));
    const j=flyer.j,map=[j.hL,j.hR,j.eL,j.eR,j.C,j.P,j.kL,j.kR,j.fL,j.fR,j.H],s=flyer.s;
    const ox0=F.x*(F.st==='pit'?0:1-F.airK*.999);
    for(let i=0;i<N;i++){const b=lerp(bOff[i],bAir[i],F.airK)*(inPit?.6:1)*(i<2&&F.st==='swing'?1:s);map[i].set(ox0+axS.x*fx[i]+axB.x*b,fy[i],F.z+axS.z*fx[i]*(inPit?.3:1)+axB.z*b)}
    if(F.st==='swing'){j.H.z+=.13;j.H.x+=.02}flyer.side.copy(axB);flyer.fwd.copy(axS);flyer.point=F.st==='swing'?.75:.35;flyer.upMix=F.st==='swing'?.55:inPit?.6:.1;
    flyer.face.set(F.st==='swing'?clamp(F.om*.35,-.6,.6):.25,F.st==='swing'?-.12:0,1);
    flyer.wide=F.st==='fall'?1.35:1;flyer.mouthY=F.hold?1.6:F.st==='fall'?2.2:1.3;
    flyer.update(t);
    const bx=ox0+Math.cos(AL)*Math.sin(F.th)*F.L,sw=F.st==='swing';
    if(!sw){const g=19;F.om+=-g/(F.L+1)*Math.sin(F.th)*dt-F.om*.25*dt;F.th+=F.om*dt}
    const x=F.x+Math.cos(AL)*Math.sin(F.th)*F.L,z=F.zb+Math.sin(AL)*Math.sin(F.th)*F.L,y=F.y+F.L-Math.cos(F.th)*F.L,lx=Math.sin(AL),lz=-Math.cos(AL);
    const A=V(x-lx*.52,y,z-lz*.52),B=V(x+lx*.52,y,z+lz*.52);setRod(bar,A,B);
    const Lx=(1+4/F.L);
    const ex=(p,k)=>{const c=V(F.x+k*lx*.52,F.y+F.L,F.zb+k*lz*.52);return c.clone().sub(p).multiplyScalar(Lx).add(p)};
    setRod(rL,A,ex(A,-1));setRod(rR,B,ex(B,1));
  }

  /* ------------------------------------------------ wire walker */
  const wk={lean:0,om:0,ctl:0,user:0,dist:0,best:0,ph:0,hang:0,st:'walk',t:0,jolt:0,sag:0,sagv:0,on:false};
  const walker=new Figure({skin:C.tan,suit:C.red,suit2:C.cream,stripes:4,leg:{c:C.cream},shoe:C.red,seed:.45,cheek:C.red,belly:.2,
    dress(f,h,g){const ink=gmat({c:C.ink});const cap=mesh(new T.SphereGeometry(.21,24,14,0,PI*2,0,PI*.46),ink,h,0,.02,-.01,1,1.1,1.02);cap.rotation.x=-.3;
      [-1,1].forEach(s=>{const m=mesh(new T.TorusGeometry(.058,.021,8,14,PI),ink,h,s*.062,-.06,.196);m.rotation.set(0,s*.35,PI+s*.12)});f.mouth.visible=false;
      const tut=f.tutu=new T.Group();const tm=gmat({c:C.pink,side:T.DoubleSide}),tm2=gmat({c:C.hot,side:T.DoubleSide});
      const ruf=(r0,r1,y,m,n,am)=>{const geo=new T.RingGeometry(r0,r1,72,3);const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y0=p.getY(i),r=Math.hypot(x,y0),an=Math.atan2(y0,x),k=(r-r0)/(r1-r0);p.setXYZ(i,x,y+Math.sin(an*n)*am*k-k*k*.1,y0)}geo.computeVertexNormals();return mesh(geo,m,tut)};
      ruf(.13,.52,.02,tm,16,.05);ruf(.13,.47,-.05,tm2,14,.055);ruf(.13,.4,.07,tm,12,.05);g.add(tut)}});
  S.add(walker.g);
  const WD=V(-.2,0,1).normalize(),WS=V(1,0,.2).normalize();
  const pole=new Tube(gmat({c:C.yellow,c2:C.ink,n:9}),t=>.026+.03*Math.pow(Math.abs(2*t-1),8),S,26,10);
  const wireM=gmat({c:C.cream}),w1=rod(wireM,S,.02),w2=rod(wireM,S,.02);
  const flags=[...Array(9)].map((_,i)=>{const g=new T.Group();const m=mesh(new T.ConeGeometry(.1,.26,3,1),gmat({c:[C.yellow,C.pink,C.red,C.green][i%4],flat:true}),g,0,-.15,0,1,1,.25);m.rotation.x=PI;mesh(SPH,wireM,g,0,0,0,.03);S.add(g);return g});
  function walkStep(dt,t){
    if(wk.jolt){wk.sagv-=5;wk.om+=(rnd()>.5?1:-1)*1.5;wk.jolt=0}
    wk.sagv+=(-wk.sag*160-wk.sagv*4.5)*dt;wk.sag+=wk.sagv*dt;
    if(wk.st==='walk'){
      const gust=Math.sin(t*.9)*.35+Math.sin(t*2.3+1)*.25;
      const ai=clamp(-wk.lean*2.6-wk.om*1.1+Math.sin(t*1.3)*.18,-1,1);
      wk.on=wk.user>t;const c=wk.on?wk.target||0:ai;wk.ctl=lerp(wk.ctl,c,1-Math.exp(-dt*9));
      wk.om+=(wk.lean*(wk.on?1.9:1.4)+wk.ctl*3.4+gust*(wk.on?1.1:.6)-wk.om*.9)*dt;wk.lean+=wk.om*dt;
      const sp=1.05*(1-Math.min(.8,Math.abs(wk.lean)*1.2));wk.ph+=sp*dt*1.15;if(wk.on){wk.dist+=sp*dt*.6;ev('walk',wk.dist)}else if(wk.dist>0&&t>wk.user+2){wk.dist=0;ev('walk',0)}
      wk.hang=Math.max(0,wk.hang-dt*2.4);wk.slide=(wk.slide||0)+sp*dt*.6;
      if(Math.abs(wk.lean)>.74){wk.st='hang';wk.t=0;wk.sagv-=6;ev('slip',wk.dist);wk.poleV=0;wk.poleY=0}
    }else{wk.t+=dt;wk.hang=Math.min(1,wk.hang+dt*4.5);wk.poleV=(wk.poleV||0)-12*dt;wk.poleY=(wk.poleY||0)+wk.poleV*dt;if(wk.t>1.9){wk.st='walk';wk.lean=0;wk.om=0;wk.dist=0;wk.ctl=0;wk.poleY=0;wk.user=0}}
  }
  function walkDraw(t){
    const s=walker.s,j=walker.j,wy=Y.wire-.1+wk.sag*.5,O=V(0,wy,0),l=wk.lean,h=smooth(wk.hang),un=1-h;
    const up=V().copy(WS).multiplyScalar(Math.sin(l)).add(V(0,Math.cos(l),0)),sd=V().copy(WS).multiplyScalar(Math.cos(l)).add(V(0,-Math.sin(l),0));
    const at=(u,f,b=0)=>V().copy(O).addScaledVector(up,u*s).addScaledVector(WD,f*s).addScaledVector(sd,b*s);
    const bob=Math.abs(Math.sin(wk.ph*PI))*.03;
    const up2=V().copy(WS).multiplyScalar(Math.sin(l*.35)).add(V(0,Math.cos(l*.35),0));
    const P=at(1.0+bob,0),Cc=P.clone().addScaledVector(up2,LEN.torso*s),H=Cc.clone().addScaledVector(up2,LEN.neck*s*.9+.04*(1-s)).addScaledVector(WD,.05);
    const foot=k=>{const p=((wk.ph*.5+k)%1+1)%1;if(p<.62){return at(.05,lerp(.3,-.3,p/.62),k?.02:-.02)}const q=(p-.62)/.38;return at(.05+Math.sin(q*PI)*.26,lerp(-.3,.3,q),(k?1:-1)*Math.sin(q*PI)*.2)};
    const fL=foot(0),fR=foot(.5);
    const hy=wy-.02,HP=V(0,hy-1.32*s,0),sw=Math.sin(t*5)*.12*h;
    const hc={P:HP.clone().add(V(sw,0,0)),C:V(sw*.5,hy-.76*s,0),H:V(sw*.4,hy-.42*s,.1),fL:V(sw*2-.18*s,hy-2.3*s,.05),fR:V(sw*2.4+.2*s,hy-2.22*s,.12)};
    j.P.copy(P).lerp(hc.P,h);j.C.copy(Cc).lerp(hc.C,h);j.H.copy(H).lerp(hc.H,h);j.fL.copy(fL).lerp(hc.fL,h);j.fR.copy(fR).lerp(hc.fR,h);
    const ta=-wk.ctl*.42+l*.25,pd=V().copy(WS).multiplyScalar(Math.cos(ta)).add(V(0,Math.sin(ta),0));
    const pc=Cc.clone().addScaledVector(up2,-.26*s).addScaledVector(WD,.36*s);
    for(const [k,sg] of [['L',-1],['R',1]]){const hd=j['h'+k];hd.copy(pc).addScaledVector(pd,sg*.52*s).lerp(V(sg*.2*s,hy,0),h);
      const sh=j.C.clone().addScaledVector(WS,sg*LEN.sh*s);ik(sh,hd,LEN.ua*s,LEN.la*s,V(sg*.8,-1+h,-.4),j['e'+k]);
      const hp=j.P.clone().addScaledVector(WS,sg*LEN.hip*s);ik(hp,j['f'+k],LEN.ul*s,LEN.ll*s,V(sg*.35,.1,1),j['k'+k])}
    walker.side.copy(WS);walker.fwd.copy(WD);walker.point=h*.7;walker.face.set(-.1+l*.6,h*.5-.05,1);walker.wide=1+h*.5+Math.min(.4,Math.abs(l)*.8);walker.update(t);
    walker.tutu.position.copy(j.P).addScaledVector(V().subVectors(j.C,j.P),.12);walker.tutu.quaternion.setFromUnitVectors(V(0,1,0),V().subVectors(j.C,j.P).normalize());walker.tutu.scale.setScalar(s);
    const py=wk.st==='hang'?wk.poleY:0,a=pc.clone().addScaledVector(pd,-1.75*s),b=pc.clone().addScaledVector(pd,1.75*s);a.y+=py-.16*s;b.y+=py-.16*s;const pm=pc.clone();pm.y+=py;pole.set(a,pm,b,1);
    const f=V(0,wy,0);setRod(w1,V(0,Y.wire+.25,0).addScaledVector(WD,-16),f);setRod(w2,f,V(0,Y.wire+.1,0).addScaledVector(WD,9.5));
    flags.forEach((g,i)=>{const u=((i*1.5+ (wk.slide||0))%13.5)-9;g.position.copy(WD).multiplyScalar(u);g.position.y=lerp(wy,Y.wire+.2,Math.abs(u)/16)-.01;g.rotation.set(Math.sin(t*3+i)*.25,.3,0);g.visible=Math.abs(u)>.42});
  }

  /* ------------------------------------------------ juggler */
  const jug=new Figure({skin:C.rose,suit:C.hot,suit2:C.cobalt,dots:7,leg:{c:C.cobalt},arm:{c:C.cream,c2:C.hot,n:5},shoe:C.yellow,seed:.7,cheek:C.red,belly:.215,chest:.185,
    dress(f,h){const w=gmat({c:C.white});const hp=[[0,.2,-.04,.17],[-.15,.13,-.05,.12],[.15,.13,-.05,.12],[-.2,0,-.07,.09],[.2,0,-.07,.09],[0,.1,-.14,.17],[0,.36,-.03,.11]];hp.forEach(([x,y,z,r])=>mesh(SPH,w,h,x,y,z,r));
      const g=gmat({c:C.ink});[-1,1].forEach(s=>mesh(new T.TorusGeometry(.058,.011,8,22),g,h,s*.076,.03,.196).rotation.y=s*.2);mesh(CYL,g,h,0,.035,.21,.008,.035,.008).rotation.z=PI/2}});
  S.add(jug.g);
  const stage=new T.Group();S.add(stage);
  const colm=[[C.cobalt,C.cream,.62,.6],[C.yellow,C.red,.52,.7],[C.cream,C.hot,.66,.55],[C.green,C.ink,.55,.75],[C.cobalt,C.yellow,.68,.6],[C.red,C.cream,.58,.7],[C.hot,C.yellow,.7,.62]];
  {let y=Y.jug;for(let i=0;y>-0&&i<30;i++){const [a,b,r,h]=colm[i%colm.length];y-=h;const m=new T.Group();mesh(CYL,gmat({c:a}),m,0,h/2,0,r,h*.98,r);mesh(CYL,gmat({c:b}),m,0,h*.94,0,r*1.06,h*.1,r*1.06);mesh(CYL,gmat({c:b}),m,0,h*.06,0,r*1.06,h*.1,r*1.06);
    for(let k=0;k<9;k++){const an=k/9*PI*2;const d=mesh(SPH,gmat({c:b}),m,Math.sin(an)*r*.98,h/2,Math.cos(an)*r*.98,.09,.12,.09)}m.position.set(i?(rnd()-.5)*.13:0,y,-.05);stage.add(m);if(y<0)break}}
  const mk={ball(c,c2){const g=new T.Group();mesh(SPH,gmat({c,c2,n:c2?3:0}),g,0,0,0,.125);return g},
    club(){const g=new T.Group();const pts=[[0,-.26],[.035,-.26],[.03,-.2],[.022,-.1],[.045,.02],[.075,.13],[.062,.24],[0,.27]].map(p=>new T.Vector2(...p));mesh(new T.LatheGeometry(pts,18),gmat({c:C.yellow,c2:C.red,n:4}),g);return g},
    ring(){const g=new T.Group();mesh(new T.TorusGeometry(.17,.03,10,28),gmat({c:C.green}),g);return g},
    boot(){const g=new T.Group(),m=gmat({c:C.red});mesh(CYL,m,g,0,.08,0,.075,.26,.075);mesh(SPH,m,g,.07,-.06,0,.15,.07,.075);mesh(CYL,gmat({c:C.cream}),g,0,.2,0,.085,.045,.085);mesh(BOX,gmat({c:C.ink}),g,.06,-.12,0,.28,.03,.13);return g},
    fish(){const g=new T.Group(),m=gmat({c:C.pink,c2:C.hot,n:4});mesh(SPH,m,g,0,0,0,.2,.1,.05);const t=mesh(new T.ConeGeometry(.1,.14,3),gmat({c:C.hot}),g,-.22,0,0,1,1,.35);t.rotation.z=-PI/2;[-1,1].forEach(s=>mesh(SPH,gmat({c:C.ink}),g,.12,.025,s*.04,.018));return g}};
  const objs=[mk.ball(C.cobalt,C.cream),mk.ball(C.red),mk.ball(C.cream,C.green),mk.club(),mk.ring(),mk.boot(),mk.fish()];objs.forEach(o=>S.add(o));
  const J={n:3,st:'go',b:0,pos:objs.map(()=>V(0,Y.jug+3,0)),vel:objs.map(()=>V()),t:0,mix:1,hp:[V(),V()],last:[]};
  function jugDrop(){if(J.st!=='go')return;J.st='drop';J.t=0;J.pos.forEach((p,i)=>J.vel[i].set((rnd()-.5)*4,1.5+rnd()*3,1.2+rnd()*2.2))}
  function jugSet(n){if(J.st!=='go')return J.n;if(n>7){jugDrop();ev('clatter');return 8}J.n=Math.max(3,n);J.mix=0;return J.n}
  const X_IN=.15,X_OUT=.4,DW=1.25;
  function jugDraw(t,dt){
    const s=jug.s,by=Y.jug+.04,n=J.n,Tb=[.34,.31,.285,.265,.25][n-3],pk=[.8,1.0,1.28,1.45,1.6][n-3];
    if(J.st==='go')J.b+=dt/Tb*(calm?.5:1);else{J.t+=dt;if(J.t>2.6){J.st='go';J.n=3;J.mix=0;ev('jugreset');J.pos.forEach((p,i)=>i<3&&p.set((i-1)*.3,by+1.3*s,.4))}}
    const cy=by+1.18*s,hands=[V(),V()],W=s*.9+.1;
    const hs=(h,ph)=>{const sg=h?1:-1;if(ph<DW){const q=ph/DW;return V(sg*lerp(X_OUT,X_IN,q)*W,cy-Math.sin(q*PI)*.17*s+(q>.7?(q-.7)*.25:0),.36*s)}const q=(ph-DW)/(2-DW);return V(sg*lerp(X_IN,X_OUT,q)*W,cy+Math.sin(q*PI)*.07,.36*s)};
    for(let h=0;h<2;h++){const ph=(((J.b-h+DW)%2)+2)%2;hands[h]=hs(h,ph)}
    let topY=0,top=null;J.mix=Math.min(1,J.mix+dt*2.2);
    objs.forEach((o,i)=>{o.visible=i<n;if(i>=n)return;const p=J.pos[i];
      if(J.st==='go'){
        const k=Math.floor((J.b-i+DW)/n),tau=(J.b-i+DW)-k*n,h=(((i+k*n)%2)+2)%2;let q;
        if(tau<DW)q=hs(h,tau).add(V(0,.13,0));
        else{const f=(tau-DW)/(n-DW),h2=(((i+(k+1)*n)%2)+2)%2,a=(h?1:-1)*X_IN*W,b=(h2?1:-1)*X_OUT*W;q=V(lerp(a,b,f),cy+.13+4*pk*f*(1-f)*(.75+.25*s),.36*s)}
        const m=smooth(J.mix);p.lerp(q,m>.98?1:1-Math.exp(-dt*(6+30*m)));
        if(tau<DW&&J.last[i]!==k){J.last[i]=k;ev('tick',i)}
        o.rotation.z=i===4?0:(J.b*2.1+i)*(i%2?1:-1);o.rotation.x=i===4?0:.3;o.rotation.y=i===4?J.b*1.4:0;
      }else{J.vel[i].y-=13*dt;p.addScaledVector(J.vel[i],dt);if(p.y<Y.jug+.12&&Math.hypot(p.x,p.z)<.7&&J.vel[i].y<0){p.y=Y.jug+.12;J.vel[i].y*=-.45}o.rotation.z+=dt*7}
      o.position.copy(p);if(p.y>topY){topY=p.y;top=p}});
    const j=jug.j,dr=J.st==='drop'?smooth(J.t*4)*(1-smooth((J.t-2.1)*3)):0,sw=Math.sin(J.b*PI/2)*.03,bob=Math.sin(J.b*PI)*.018;
    j.fL.set(-.2*s,by+.05,.02);j.fR.set(.2*s,by+.05,.05);j.P.set(sw,by+(.98+bob)*s,0);j.C.set(sw*.6,by+(1.53+bob)*s,.02);j.H.set(sw*.3,by+(1.53+bob)*s+LEN.neck*s+.04*(1-s),.06);
    for(const [k,h,sg] of [['L',0,-1],['R',1,1]]){j['h'+k].copy(hands[h]).add(V(sw,0,0)).lerp(V(sg*.72*s,by+1.42*s,.3),dr);ik(V(j.C.x+sg*LEN.sh*s,j.C.y,j.C.z),j['h'+k],LEN.ua*s,LEN.la*s,V(sg*.7,-1,-.3),j['e'+k]);ik(V(j.P.x+sg*LEN.hip*s,j.P.y,0),j['f'+k],LEN.ul*s,LEN.ll*s,V(sg*.3,0,1),j['k'+k])}
    jug.toe=.5;jug.face.set(top?clamp(top.x-j.H.x,-.5,.5):0,lerp(.42,-.55,dr),1);jug.wide=1+dr*.5;jug.mouthY=dr>.5?-1:1.2;jug.update(t);
  }

  /* ------------------------------------------------ clown, floor, crowd */
  const cl=new Figure({skin:C.white,suit:C.pink,suit2:C.red,dots:6,leg:{c:C.yellow,c2:C.cobalt,n:0,twist:6},arm:{c:C.pink,c2:C.red,n:0},glove:C.white,shoe:C.cobalt,sole:C.red,foot:.26,footW:1.35,footH:1.25,seed:.2,cheek:C.hot,belly:.25,chest:.19,armR:.08,noseC:C.red,noseR:.07,
    legFn:t=>t<.86?.13+.07*Math.sin(t*2.6):.07,
    dress(f,h,g){const o=gmat({c:C.orange});[-1,1].forEach(s=>{[[.22,.08,.1],[.3,.02,.095],[.27,.16,.085],[.24,-.06,.07]].forEach(([x,y,r])=>mesh(SPH,o,h,s*x,y,-.04,r))});
      const hm=gmat({c:C.ink});const hat=new T.Group();mesh(CYL,hm,hat,0,0,0,.13,.018,.13);mesh(CYL,hm,hat,0,.08,0,.08,.16,.08);mesh(CYL,gmat({c:C.red}),hat,0,.03,0,.084,.04,.084);hat.position.set(.06,.235,0);hat.rotation.z=-.22;h.add(hat);f.hat=hat;
      const b=gmat({c:C.cobalt});[-1,1].forEach(s=>{const m=mesh(SPH,b,h,s*.075,.085,.172,.013,.05,.012)});
      f.ruff=new T.Group();const rm=gmat({c:C.cream,side:T.DoubleSide});const geo=new T.RingGeometry(.05,.27,80,3),p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),r=Math.hypot(x,y),an=Math.atan2(y,x),k=(r-.05)/.22;p.setXYZ(i,x,Math.sin(an*13)*.045*k,y)}geo.computeVertexNormals();mesh(geo,rm,f.ruff);g.add(f.ruff);
      f.mouth.scale.setScalar(1.5);}});
  S.add(cl.g);cl.g.position.x=CX;
  const clown={n:0,r:1,rv:0,h:0,hv:0,rot:0,st:'stand',t:0,spook:0,sq:0};
  function clownPress(){
    if(clown.st==='down')return;
    clown.n++;clown.sq=1;ev('honk',1-clown.n*.09);crowd.jump=Math.max(crowd.jump,.35);
    if(clown.n===6)ev('float');
    if(clown.n>=8){clown.st='down';clown.t=0;clown.n=0;clown.r=.2;clown.rv=0;ev('pop');popBits();}
  }
  const bits=[...Array(16)].map((_,i)=>{const m=mesh(new T.CircleGeometry(.07,5),gmat({c:C.red,side:T.DoubleSide}),S);m.visible=false;return{m,v:V(),t:9}});
  function popBits(){const p=cl.nose.getWorldPosition(V());bits.forEach(b=>{b.t=0;b.m.visible=true;b.m.position.copy(p);b.v.set((rnd()-.5)*6,rnd()*4,(rnd())*4)})}
  const NB=.07;
  function clownDraw(t,dt){
    const s=cl.s,k=clown;k.t+=dt;
    const target=k.st==='down'?1:[1,1.55,2.2,3,3.9,4.9,6,7][k.n];k.rv+=((target-k.r)*90-k.rv*7)*dt;k.r+=k.rv*dt;k.sq=Math.max(0,k.sq-dt*5);
    let rot=0,lie=0;
    if(k.st==='stand'){const lift=k.n>=6?(k.n-5)*.62+Math.sin(t*1.8)*.08:0;k.hv+=((lift-k.h)*7-k.hv*3.2)*dt;k.h+=k.hv*dt;if(k.h<0){k.h=0;k.hv=0}rot=k.h>.05?Math.sin(t*1.5)*.13*clamp(k.h*2):0}
    else{k.hv-=16*dt;k.h+=k.hv*dt;if(k.h<0){if(!k.thud){k.thud=1;ev('thud');crowd.jump=1}k.h=0;k.hv=0}lie=k.thud?1-smooth((k.t-1.7)*2.2):smooth(k.t*3);if(k.t>2.3){k.st='stand';k.thud=0;ev('up')}}
    const fl=clamp(k.h*2.5)*(1-lie),j=cl.j,breath=Math.sin(t*2)*.012,sp=k.spook=Math.max(0,k.spook-dt*.8);
    const sw=Math.sin(t*1.7)*.05*(1-fl),wv=Math.sin(t*5);
    const L={P:[sw,.86+breath,0],C:[sw*.4,1.4+breath,0],H:[-sw*.6,1.4+LEN.neck+breath,.05],fL:[-.27,.07+fl*(.12+.12*Math.sin(t*6)),.02+fl*.1],fR:[.27,.07+fl*(.12-.12*Math.sin(t*6)),.05+fl*.1],
      hL:[lerp(-.52,-.78,fl),lerp(.82+Math.sin(t*2.3)*.04,1.5+.12*Math.sin(t*9),Math.max(fl,sp*1.0)),.25],hR:[lerp(.62+wv*.06,.78,fl),lerp(1.78+wv*.02,1.5-.12*Math.sin(t*9),fl),.22]};
    const a=rot+lie*1.5,ca=Math.cos(a),sa=Math.sin(a),px=0,py=lie>0?.1:.9;
    for(const q in L){let [x,y,z]=L[q];x*=s;y*=s;y-=py*s;const nx=x*ca-y*sa,ny=x*sa+y*ca;j[q].set(nx+px+(lie*.75*s),ny+lerp(py*s,.24*s,lie)+k.h,z*s)}
    const upv=V().subVectors(j.C,j.P).normalize(),sdv=V(upv.y,-upv.x,0);
    for(const [q,sg] of [['L',-1],['R',1]]){ik(j.C.clone().addScaledVector(sdv,sg*LEN.sh*s),j['h'+q],LEN.ua*s,LEN.la*s,V(sg,-.6,-.3),j['e'+q]);ik(j.P.clone().addScaledVector(sdv,sg*LEN.hip*s),j['f'+q],LEN.ul*.92*s,LEN.ll*.9*s,V(sg*.9,0,.8),j['k'+q])}
    cl.side.copy(sdv);cl.toe=.75;cl.fwd.set(0,lie*.5,1).normalize();cl.upMix=.1;cl.face.set(ptr.x*.35,-.02+fl*.15+sp*.4,1);cl.wide=1+fl*.5+sp*.5;cl.mouthY=1.5*(k.sq>.2||fl>.3?-1:1);cl.update(t);
    const nr=NB*k.r*(1-k.sq*.18);cl.nose.scale.set(nr*(1+k.sq*.25),nr,nr);cl.nose.position.set(0,-.012,.17+nr*.8);
    cl.ruff.position.copy(j.C).addScaledVector(upv,.11*s);cl.ruff.quaternion.setFromUnitVectors(V(0,1,0),upv.clone().add(V(0,0,.55)).normalize());cl.ruff.scale.setScalar(s);
    cl.hat.position.y=.235+k.sq*.1;
    bits.forEach(b=>{if(b.t>2)return b.m.visible=false;b.t+=dt;b.v.y-=9*dt;b.m.position.addScaledVector(b.v,dt);b.m.rotation.x+=dt*9;b.m.rotation.y+=dt*7});
  }
  const floor=mesh(BOX,gmat({c:C.yellow}),stage,0,-.2,-4.1,24,.4,10);
  mesh(BOX,gmat({c:C.cream}),stage,0,-.47,.72,24,.14,.3);
  for(let i=-18;i<=18;i++){const m=mesh(new T.ConeGeometry(.33,.55,4,1),gmat({c:[C.cobalt,C.pink,C.cream,C.green][(i+40)%4],flat:true}),stage,i*.62,-.78,.72,1,1,.35);m.rotation.set(PI,0,0)}
  const CN=96,crowdG=new T.InstancedMesh(new T.SphereGeometry(1,16,12),gmat({c:'#fff'}),CN),eyeG=new T.InstancedMesh(new T.SphereGeometry(1,8,6),gmat({c:C.ink}),CN*2),whiteG=new T.InstancedMesh(new T.SphereGeometry(1,10,8),gmat({c:C.white}),CN*2);
  const crowd={p:[],jump:0};{const cols=[C.red,C.cobalt,C.pink,C.orange,C.yellow,C.hot,C.cream,C.ink,C.tan,C.brown];for(let i=0;i<CN;i++){const r=Math.floor(i/24),k=i%24;crowd.p.push({x:CX-1.27+k*.74+(r%2)*.37+(rnd()-.5)*.12,y:.35+r*.62,z:-3.3-r*1.0,s:.27+rnd()*.1,h:1+rnd()*.35,f:rnd()*6});crowdG.setColorAt(i,new T.Color(cols[Math.floor(rnd()*cols.length)]))}}
  for(let r=0;r<4;r++)mesh(BOX,gmat({c:r%2?C.cobalt:C.red}),stage,CX-1.71+12,r*.62-.04,-3.45-r,24,.5,.9);
  [crowdG,eyeG,whiteG].forEach(m=>{m.receiveShadow=true;m.frustumCulled=false;S.add(m)});crowdG.castShadow=true;
  const O3=new T.Object3D();
  function crowdDraw(t,dt){crowd.jump=Math.max(0,crowd.jump-dt*.9);const tx=F.st==='fall'?0:CX+ptr.x*3,ty=F.st==='fall'?clamp(F.cy,-2,8):1.4+clown.h;
    crowd.p.forEach((c,i)=>{const y=c.y+Math.abs(Math.sin(t*7+c.f))*.3*crowd.jump+Math.sin(t*1.6+c.f)*.012;O3.rotation.set(0,0,Math.sin(t*2+c.f)*.05*(1+crowd.jump*3));O3.position.set(c.x,y,c.z);O3.scale.set(c.s,c.s*c.h,c.s);O3.updateMatrix();crowdG.setMatrixAt(i,O3.matrix);
      const dx=clamp((tx-c.x)*.012,-.035,.035),dy=clamp((ty-y)*.014,-.035,.035);
      [-1,1].forEach((s,q)=>{O3.rotation.set(0,0,0);O3.position.set(c.x+s*c.s*.36,y+c.s*c.h*.35,c.z+c.s*.86);O3.scale.set(.075,.085,.04);O3.updateMatrix();whiteG.setMatrixAt(i*2+q,O3.matrix);O3.position.x+=dx;O3.position.y+=dy;O3.position.z+=.03;O3.scale.set(.036,.042,.025);O3.updateMatrix();eyeG.setMatrixAt(i*2+q,O3.matrix)})});
    crowdG.instanceMatrix.needsUpdate=eyeG.instanceMatrix.needsUpdate=whiteG.instanceMatrix.needsUpdate=true}

  /* ------------------------------------------------ foam pit */
  const cubes=[];{for(let l=0;l<3;l++)for(let x=-17;x<=17;x++)for(let z=0;z<9;z++){if(l===2&&z<6)continue;cubes.push({x:x*.45+(rnd()-.5)*.2,y:Y.pit-l*.4-.12+(rnd()-.5)*.3+(z<3?(3-z)*.12:0)-(z>6?(z-6)*.1:0),z:-1.5+z*.45+(rnd()-.5)*.2,r:[rnd()*3,rnd()*3,rnd()*3],o:V(),v:V(),w:0,wv:0,s:.36+rnd()*.12})}}
  const cubeG=new T.InstancedMesh(new T.BoxGeometry(1,1,1),gmat({c:'#fff'}),cubes.length);cubeG.castShadow=cubeG.receiveShadow=true;cubeG.frustumCulled=false;S.add(cubeG);
  {const cols=[C.yellow,C.cobalt,C.pink,C.green,C.orange,C.hot,C.yellow,C.cobalt];cubes.forEach((c,i)=>cubeG.setColorAt(i,new T.Color(cols[Math.floor(rnd()*cols.length)])))}
  mesh(BOX,gmat({c:C.cobalt}),S,0,Y.pit-4.2,1.2,24,6.4,3);mesh(BOX,gmat({c:C.cream}),S,0,Y.pit-1.5,2.72,24,.16,.1);
  function burst(x,p,rad){cubes.forEach(c=>{const d=Math.hypot(c.x-x,(c.z-.7)*.8);if(d<rad&&c.y>Y.pit-.5){const k=1-d/rad;c.v.set((c.x-x)*1.6*k*p*.3+(rnd()-.5)*p*.25,k*p*(.45+rnd()*.9),(rnd()-.35)*p*.25);c.wv=(rnd()-.5)*14*k}})}
  function pitDraw(t,dt){const e=new T.Euler();cubes.forEach((c,i)=>{const act=c.o.lengthSq()>1e-5||c.v.lengthSq()>1e-4;if(act){c.v.y-=13*dt;c.o.addScaledVector(c.v,dt);if(c.o.y<0){c.o.y=0;c.v.set(0,Math.abs(c.v.y)>1.4?-c.v.y*.35:0,0);c.wv*=.5}if(c.o.y===0){c.o.x*=1-dt*1.5;c.o.z*=1-dt*1.5;c.wv*=.8}c.w+=c.wv*dt}
      const near=F.st==='pit'?Math.max(0,1-Math.hypot(c.x-.1,c.z-.9)/.75)*.3:0;
      O3.position.set(c.x+c.o.x,c.y+c.o.y-near,c.z+c.o.z);O3.rotation.set(c.r[0]+c.w,c.r[1]+c.w*.6,c.r[2]);O3.scale.setScalar(c.s);O3.updateMatrix();cubeG.setMatrixAt(i,O3.matrix)});cubeG.instanceMatrix.needsUpdate=true}

  /* ------------------------------------------------ coaches surfacing in the foam */
  const guests={tightrope:{f:walker,x:1.32,z:-.45,y:.1,k:1},juggling:{f:jug,x:-1.04,z:-.55,y:.02,k:2},clowning:{f:cl,x:.56,z:-1.15,y:.62,k:3}};
  for(const k in guests)Object.assign(guests[k],{p:-1.9,v:0,up:false});
  const pit={pick:null,all:false};
  function guestDraw(t,dt){for(const k in guests){const q=guests[k],f=q.f,s=f.s,all=pit.all||st.cheer,want=all||pit.pick===k,j=f.j;
    if(want&&!q.up){q.up=true;q.v=5.5;burst(q.x,3.6,.75)}if(!want)q.up=false;
    const tg=want?(all?Math.abs(Math.sin(t*5+q.k))*.16:Math.sin(t*2+q.k)*.02):-1.9;q.v+=((tg-q.p)*70-q.v*8)*dt;q.p+=q.v*dt;
    const vis=f.g.visible=q.p>-1.7;if(!vis)continue;
    const ox=f===cl?-CX:0,x=q.x+ox,y=Y.pit+q.y+q.p+(1-s)*.25,z=q.z,w=Math.sin(t*(all?9:5)+q.k),sw=Math.sin(t*1.6+q.k)*.04,cheer=all?1:.35;
    j.P.set(x,y-.12,z);j.C.set(x+sw*.5,y+.42*s,z);j.H.set(x+sw,y+(.42+LEN.neck)*s+.04*(1-s),z+.05);
    j.hL.set(x-(.56+w*.05)*s,y+lerp(.45,1.12,cheer)*s+w*.05,z+.22);j.hR.set(x+(.58+w*.09)*s,y+lerp(1.0,1.15,cheer)*s-w*.03,z+.2);
    f.side.set(1,0,0);f.fwd.set(0,0,1);f.point=0;f.upMix=.1;
    for(const [n,sg] of [['L',-1],['R',1]]){ik(V(j.C.x+sg*LEN.sh*s,j.C.y,z),j['h'+n],LEN.ua*s,LEN.la*s,V(sg,-.7,-.2),j['e'+n]);j['k'+n].set(x+sg*.15,y-.4,z+.2);j['f'+n].set(x+sg*.15,y-.9,z)}
    f.face.set((.1-q.x)*.18+ptr.sx*.25,.04,1);f.wide=1;f.mouthY=1.6;f.update(t);
    if(f===walker){f.tutu.position.copy(j.P);f.tutu.quaternion.identity();f.tutu.scale.setScalar(s)}
    if(f===cl){cl.nose.scale.setScalar(NB);cl.nose.position.set(0,-.012,.2);cl.ruff.position.copy(j.C);cl.ruff.position.y+=.1*s;cl.ruff.quaternion.setFromUnitVectors(V(0,1,0),V(0,1,.5).normalize());cl.ruff.scale.setScalar(s)}
  }}

  /* ------------------------------------------------ framing */
  let W=1,H=1,asp=1,land=true,poses=[];const ptr={x:0,y:0,sx:0,sy:0};
  function layout(){
    const pr=Math.min(window.devicePixelRatio||1,land?2:2);W=canvas.clientWidth||innerWidth;H=canvas.clientHeight||innerHeight;asp=W/H;land=asp>1.02;
    R.setPixelRatio(pr);R.setSize(W,H,false);U.px.value=pr*(land?1.25:1.1);wu.uRes.value.set(W*pr,H*pr,1);cam.aspect=asp;cam.updateProjectionMatrix();
    const mkp=(sx,sy,h,axx,ay,minW=0)=>{const hh=Math.max(h,minW/asp),ww=hh*asp;return{x:sx-axx*ww/2,y:sy-ay*hh/2,h:hh}};
    const tight=land&&asp<1.45?.94:1;
    poses=land?[mkp(0,Y.hero,5.05,0,0,7.4),mkp(0,Y.tr,4.7,-.46*tight,.0),mkp(0,Y.wire+.95,4.5,.44*tight,-.02),mkp(0,Y.jug+1.42,4.9,-.45*tight,-.02),mkp(CX,Y.clown+1.28,4.7,.44*tight,-.06),mkp(.2,Y.pit+.75,4.7,-.48*tight,-.16),mkp(.12,Y.pit+.55,5.9,0,-.62,5.4)]
      :[mkp(0,Y.hero,6.7,0,0,3.2),mkp(0,Y.tr-.1,5.7,0,.44,2.9),mkp(0,Y.wire+1.0,5.7,0,.44,2.9),mkp(0,Y.jug+1.5,6.0,0,.44,2.9),mkp(CX,Y.clown+1.35,5.9,0,.44,2.9),mkp(.15,Y.pit+.8,5.8,0,.5,2.9),mkp(.14,Y.pit+.55,6,0,-.7,3.5)];
    const p=poses[0],vw=p.h*asp,dist=p.h/2/TAN,f=(dist+2.6)/dist,rows=land?['SOFT','LANDING']:['SOFT','LAND','ING'];
    const wid=r=>[...r].reduce((a,c)=>a+GLYPHS[c].adv,0),mw=Math.max(...rows.map(wid)),lead=.93;
    const size=Math.min(vw*f*(land?.9:.9)/mw,p.h*f*(land?.74:.5)/(rows.length*lead));
    const top=Y.hero+p.h*f*(land?.365:.40)-.74*size;let li=0;
    rows.forEach((r,ri)=>{let cx=-vw*f*(land?.45:.45);if(land)cx=-mw*size/2;for(const ch of r){const L=title[li++],w=GLYPHS[ch].adv*size;L.g.scale.setScalar(size);L.cords.forEach(c=>c.scale.x=c.scale.z=.012/size);L.x=cx+w/2;L.y=top-ri*lead*size+ (L.cord*(size-1));L.cs=size;cx+=w}});
    for(const w of words){const q=poses[w.i],d=q.h/2/TAN,az=-w.z/d,ds=[...w.str].reduce((a,c)=>a+GLYPHS[c].adv,0),w1=ds+GLYPHS.m.adv*UN+.03,sz=Math.min(q.h*asp*(land?.425:.9)*(1+az)/w1,w.max);
      let cx=w.x-(q.x-w.x)*az-w1*sz/2;const base=w.y===null?.03:w.y-(q.y-w.y)*az-.36*sz;
      w.L.forEach((L,k)=>{const u=k===w.str.length?UN*sz:sz,a=GLYPHS[k===w.str.length?'m':w.str[k]].adv*u;if(k===w.str.length)cx+=.03*sz;L.g.scale.setScalar(u);L.cords.forEach(c=>c.scale.x=c.scale.z=.011/u);L.cs=u;L.x=cx+a/2;L.y=base+L.cord*(u-1);cx+=a})}
    F.heroX=land?-vw*.03:vw*.15;F.heroY=Y.hero+(land?p.h*.165:p.h*.185);F.trY=Y.tr+(land?1.12:.86);F.maxLand=land;
    setShadow(land?5.6:4.4);
  }
  title.forEach((L,i)=>{L.drop=calm?0:7+i*.9;L.delay=calm?0:.15+i*.07});
  flyer.g.visible=true;

  const st={u:0,cx:0,cy:Y.hero,h:5,ride:0,shake:0,kid:0,kidT:0};
  const poseAt=u=>{const i=clamp(Math.floor(u),0,4),f=smooth(clamp(u-i)),a=poses[i],b=poses[i+1];return{x:lerp(a.x,b.x,f),y:lerp(a.y,b.y,f),h:lerp(a.h,b.h,f)+(Math.sin(f*PI)*.5)}};
  layout();st.cx=poses[0].x;st.cy=poses[0].y;st.h=poses[0].h;F.x=F.heroX;F.y=F.heroY;flyReset();
  let acc=0,T0=0,first=true;
  function frame(dt,t){
    dt=Math.min(dt,.05);wu.uT.value=calm?0:t;
    st.kid=lerp(st.kid,st.kidT,1-Math.exp(-dt*7));const pop=Math.sin(st.kid*PI)*.05,ks=lerp(1,.74,st.kid)+pop,hs=lerp(1,1.02,st.kid);
    for(const f of [flyer,walker,jug,cl]){f.s=ks;f.hs=hs}
    const u=st.u;ptr.sx=lerp(ptr.sx,ptr.x,1-Math.exp(-dt*4));ptr.sy=lerp(ptr.sy,ptr.y,1-Math.exp(-dt*4));
    const tu=F.ride||F.st!=='swing'?F.tu||0:smooth(clamp(u));F.tu=tu;const ny=lerp(F.heroY,F.trY,tu),dy=ny-F.y;F.y=ny;F.x=lerp(F.heroX,land?-.38:-.1,tu);
    if(F.st==='swing'&&dy){for(let i=0;i<N;i++){fy[i]+=dy;oy[i]+=dy}}
    const ww=poseAt(u).h*asp;F.maxA=Math.asin(Math.min(.57,Math.max(.3,(land?ww*lerp(.24,.2,tu):ww*.3)/(F.L*Math.cos(AL)))));F.amp=calm?.05:land?lerp(.2,.13,tu):.12;
    if(F.st==='swing'&&u>4.45&&!F.ride){F.st='fall';F.y0=-1;F.spin=4;F.turn=0;const o=-2.6-fy[CH]+(u>4.9?0:0),k=fx[CH];for(let i=0;i<N;i++){fy[i]+=o;fx[i]-=k;oy[i]=fy[i]+.03;ox[i]=fx[i]}F.airK=1;F.z=1.5}
    if(F.st==='pit'&&!F.ride&&u<2.2){F.tu=smooth(clamp(u));F.y=lerp(F.heroY,F.trY,F.tu);flyReset()}
    acc=Math.min(acc+dt,.06);while(acc>=1/120){flyStep(1/120);acc-=1/120}
    const p=st.foot&&!F.ride?{...poses[6]}:poseAt(u);if(st.foot!==st.wasFoot){st.wasFoot=st.foot;stage.visible=!st.foot;wu.uB.value=st.foot?[99,99,99,99,99]:UB;st.cx=p.x;st.cy=p.y;st.h=p.h}
    if(F.ride){F.rt=(F.rt||0)+dt;if(F.st==='pit'&&F.pt>.75){F.ride=false;F.rt=0}const k=1-Math.exp(-dt*(F.st==='pit'?6:9)),b=land?1:1;
      if(F.st==='pit'){st.cx=lerp(st.cx,p.x,k);st.cy=lerp(st.cy,p.y,k);st.h=lerp(st.h,p.h,k)}else{st.cx=lerp(st.cx,F.cx*.5+F.x*(1-(F.airK||0))*.5,1-Math.exp(-dt*3));st.cy=lerp(st.cy,Math.min(F.cy-.35,F.top),k);st.h=lerp(st.h,land?5.4:5.6,k*.4)}
    }else{const k=first?1:1-Math.exp(-dt*14);p.y+=-smooth(wk.hang)*.75*clamp(1-Math.abs(u-2)*2)+clown.h*.4*clamp(1-Math.abs(u-4)*2);st.cx=lerp(st.cx,p.x,k);st.cy=lerp(st.cy,p.y,k*(Math.abs(u-Math.round(u))<.02?.35:1));st.h=lerp(st.h,p.h,k)}
    first=false;
    const dist=st.h/2/TAN,sx=calm?0:ptr.sx*.16,sy=calm?0:ptr.sy*.1;st.shake=Math.max(0,st.shake-dt*2.5);const sk=st.shake*st.shake*.09;
    cam.position.set(st.cx+sx+Math.sin(t*61)*sk,st.cy+sy+Math.cos(t*53)*sk,dist);cam.updateMatrixWorld();
    wu.uCam.value.set(st.cx+sx*.3,st.cy+sy*.3,st.h*asp,st.h);
    const gx=F.ride?st.cx:u<.5?0:0;wu.uGlow.value.set(gx,F.ride?st.cy:[Y.hero,Y.tr,Y.wire+1,Y.jug+1.6,1.3,Y.pit+.9][Math.round(clamp(u,0,5))]);
    sun.target.position.set(st.cx*.4,st.cy,0);sun.position.set(st.cx*.4-3.6,st.cy+7.2,9.5);sun.target.updateMatrixWorld();
    const see=(y,m=3.4)=>Math.abs(st.cy-y)<st.h/2+m;
    letters.forEach((L,i)=>{const vis=L.g.visible=!st.foot&&Math.abs(st.cy-L.y-L.cord*(1-L.cs))<st.h*.7+2.5;if(!vis)return;if(L.delay>0){L.delay-=dt}else if(L.drop!==0||L.dv){L.dv+=(-L.drop*70-L.dv*8.5)*dt;L.drop+=L.dv*dt;if(Math.abs(L.drop)<.001&&Math.abs(L.dv)<.01)L.drop=L.dv=0}
      const wind=calm?0:Math.sin(t*1.1+i*.8)*.012;L.v+=(-(L.a-wind)*26-L.v*1.5)*dt;L.a+=L.v*dt;
      L.g.position.set(L.x,L.y+L.cord+L.drop,L.z);L.g.rotation.z=L.a;L.g.rotation.y=L.a*1.6});
    flyDraw(t,dt);const fv=see(F.st==='swing'?F.y-1:F.cy,3);flyer.g.visible=fv;bar.visible=rL.visible=rR.visible=see(F.y,5);
    const wv=see(Y.wire+1);walker.g.visible=pole.m.visible=w1.visible=w2.visible=wv;flags.forEach(f=>wv||(f.visible=false));if(wv||wk.jolt){walkStep(dt,t);walkDraw(t)}
    const jv=see(Y.jug+1.5);jug.g.visible=jv;if(jv)jugDraw(t,dt);else{objs.forEach(o=>o.visible=false);if(J.st==='drop'&&(J.t+=dt)>2.6){J.st='go';J.n=3;ev('jugreset')}}
    const cv=!st.foot&&see(1.2);cl.g.visible=crowdG.visible=eyeG.visible=whiteG.visible=cv;if(cv){clownDraw(t,dt);crowdDraw(t,dt)}
    const pv=see(Y.pit,3);cubeG.visible=pv;if(pv){pitDraw(t,dt);if(!wv&&!jv&&!cv)guestDraw(t,dt)}
    R.clear();R.render(wallS,cam);R.clearDepth();R.render(S,cam);
  }
  const ray=new T.Raycaster(),v2=new T.Vector2();
  function worldAt(nx,ny,z=0){const h=st.h*(cam.position.z-z)/cam.position.z;return V(cam.position.x+nx*h*asp/2,cam.position.y+ny*h/2,z)}
  return {
    frame,layout,st,F,wk,J,clown,
    pointer(nx,ny,px,py){const dx=nx-ptr.x;ptr.x=nx;ptr.y=ny;
      const w=worldAt(nx,ny,-1.3);letters.forEach(L=>{if(!L.g.visible)return;const d=Math.hypot(w.x-L.x,w.y-(L.y+.36*L.cs-L.cord*(L.cs-1)));if(d<.8*L.cs)L.v+=clamp(dx*14,-.5,.5)});
      if(st.u>4.5&&Math.abs(dx)>.004){const q=worldAt(nx,ny,1);if(Math.abs(q.y-Y.pit)<1)burst(q.x,1.6,.8)}
      if(st.u>1.5&&st.u<2.5&&land&&!F.ride){const q=worldAt(nx,0);wk.target=clamp(q.x/1.4,-1,1);if(q.x>-1.9){wk.user=T0+1.6}}},
    lean(v){wk.target=v;wk.user=T0+2.2},
    tick(t){T0=t},
    hit(nx,ny){v2.set(nx,ny);ray.setFromCamera(v2,cam);const f=(o)=>o.visible&&ray.intersectObject(o,true).length;if(f(cl.g))return'clown';if(f(jug.g))return'juggler';if(f(walker.g))return'walker';
      if(flyer.g.visible){const w=worldAt(nx,ny);if(Math.hypot(w.x-flyer.j.C.x,w.y-flyer.j.C.y)<1.2)return'flyer'}return null},
    hold(on){if(F.st==='swing')F.hold=on},
    letGo(){if(F.st!=='swing')return false;const s=Math.sign(F.om)||1,e=F.energy||.3;F.st='fall';F.hold=false;F.ride=true;F.y0=F.y;F.top=st.cy+.6;F.air=0;F.bounced=0;F.hit={};F.turn=0;F.last=Math.atan2(fy[CH]-fy[PV],fx[CH]-fx[PV]);F.spin=-s*(2.4+e*7.5);for(let i=0;i<N;i++)oy[i]-=.028;return true},
    endRide(){F.ride=false},
    pit,jug:n=>jugSet(n),press:clownPress,kid:v=>st.kidT=v?1:0,burst:(x,p,r)=>burst(x,p,r),
    dispose(){R.dispose()}
  };
}
