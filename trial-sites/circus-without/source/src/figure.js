import * as T from 'three';
import { C,V,gmat,mesh,SPH,Tube,lerp,clamp } from './kit.js';
const cap=(p=2.6)=>t=>Math.pow(Math.max(0,1-Math.pow(Math.abs(2*t-1),p)),.5);
const M=new T.Matrix4(),X=V(),Y=V(),Z=V(),A=V(),B=V(),D=V(),m0=V();
export const LEN={ua:.4,la:.4,ul:.52,ll:.52,torso:.56,neck:.33,sh:.17,hip:.085};
export class Figure{
  constructor(o){
    this.o=o;const g=this.g=new T.Group();
    this.s=1;this.hs=1;this.side=V(1,0,0);this.fwd=V(0,0,1);this.face=V(0,0,1);this.point=0;this.blink=0;this.upMix=.5;
    this.j={};for(const k of ['P','C','H','eL','hL','eR','hR','kL','fL','kR','fR'])this.j[k]=V();
    const skin=this.skin=gmat({c:o.skin}), belly=o.belly||.17;
    const suit=gmat({c:o.suit,c2:o.suit2,n:o.stripes||0,twist:o.twist||0,dots:o.dots||0});
    const leg=o.leg?gmat(o.leg):suit, arm=o.arm?gmat(o.arm):skin;
    const cp=cap(3.2);
    this.torso=new Tube(suit,t=>cp(t)*lerp(belly,o.chest||.165,t),g,22,18);
    this.neck=new Tube(skin,t=>.065,g,4,10);
    const ar=o.armR||.062, lr=o.legR||.09;
    this.aL=new Tube(arm,t=>lerp(ar,ar*.72,t),g);this.aR=new Tube(arm,t=>lerp(ar,ar*.72,t),g);
    const lf=o.legFn||(t=>lerp(lr,lr*.58,t));
    this.lL=new Tube(leg,lf,g,18,14);this.lR=new Tube(leg,lf,g,18,14);
    const hm=o.glove?gmat({c:o.glove}):skin;
    const hand=()=>{const h=new T.Group();mesh(SPH,hm,h,0,0,0,.085,.1,.06);mesh(SPH,hm,h,.075,.02,.01,.032,.055,.03).rotation.z=-.6;g.add(h);return h};
    this.hL=hand();this.hR=hand();this.hR.scale.x=-1;
    const sm=gmat({c:o.shoe}),so=gmat({c:o.sole||o.shoe});const fl=o.foot||.15;
    const foot=()=>{const f=new T.Group();mesh(SPH,sm,f,0,.0,fl*.55,.075*(o.footW||1),.06*(o.footH||1),fl);mesh(SPH,sm,f,0,.02,0,.07,.075,.075);if(o.sole)mesh(SPH,so,f,0,.02,fl*1.25,.085*(o.footW||1),.085,.1);g.add(f);return f};
    this.ftL=foot();this.ftR=foot();
    const h=this.head=new T.Group();g.add(h);
    mesh(SPH,skin,h,0,0,0,.2,.225,.2);
    const ink=gmat({c:C.ink});
    this.eyes=[-1,1].map(s=>mesh(SPH,ink,h,s*.072,.035,.178,.021,.034,.02));
    const ck=gmat({c:o.cheek||C.hot});[-1,1].forEach(s=>{const e=mesh(SPH,ck,h,s*.118,-.042,.142,.042,.036,.018);e.rotation.y=s*.62});
    this.nose=mesh(SPH,gmat({c:o.noseC||o.skin}),h,0,-.012,.212,o.noseR||.036,o.noseR||.034,o.noseR||.05);
    [-1,1].forEach(s=>mesh(SPH,skin,h,s*.2,-.005,0,.032,.052,.036));
    const mo=mesh(new T.TorusGeometry(.055,.011,8,16,Math.PI),gmat({c:o.mouth||'#8E1B2E'}),h,0,-.075,.176);mo.rotation.set(.25,0,Math.PI);this.mouth=mo;
    o.dress&&o.dress(this,h,g);
  }
  update(t){
    const j=this.j,s=this.s,o=this.o;
    Y.subVectors(j.C,j.P).normalize();
    A.copy(j.P).addScaledVector(Y,-.13*s);B.copy(j.C).addScaledVector(Y,.1*s);m0.addVectors(A,B).multiplyScalar(.5);
    if(this.bend)m0.add(this.bend);
    this.torso.set(A,m0,B,s);
    m0.addVectors(j.C,j.H).multiplyScalar(.5);this.neck.set(j.C,m0,j.H,s);
    for(const [k,sg] of [['L',-1],['R',1]]){
      A.copy(j.C).addScaledVector(this.side,sg*LEN.sh*s).addScaledVector(Y,-.02*s);
      this['a'+k].set(A,j['e'+k],j['h'+k],s);
      const h=this['h'+k];h.position.copy(j['h'+k]);
      D.subVectors(j['h'+k],j['e'+k]).normalize();h.quaternion.setFromUnitVectors(X.set(0,1,0),D);h.scale.set(-sg*s,s,s);
      A.copy(j.P).addScaledVector(this.side,sg*LEN.hip*s).addScaledVector(Y,-.04*s);
      this['l'+k].set(A,j['k'+k],j['f'+k],s);
      const f=this['ft'+k];f.position.copy(j['f'+k]);
      D.subVectors(j['f'+k],j['k'+k]).normalize();
      Z.copy(this.fwd).addScaledVector(D,-this.fwd.dot(D)).normalize().lerp(D,this.point).normalize();
      if(this.toe)Z.addScaledVector(this.side,sg*this.toe).normalize();
      X.copy(D).negate();X.addScaledVector(Z,-X.dot(Z)).normalize();if(X.lengthSq()<.5)X.set(0,1,0);
      A.crossVectors(X,Z);M.makeBasis(A,X,Z);f.quaternion.setFromRotationMatrix(M);f.scale.setScalar(s);
    }
    const h=this.head;h.position.copy(j.H);
    D.subVectors(j.H,j.C).normalize().lerp(X.set(0,1,0),this.upMix).normalize();
    Z.copy(this.face).addScaledVector(D,-this.face.dot(D)).normalize();X.crossVectors(D,Z);M.makeBasis(X,D,Z);
    h.quaternion.setFromRotationMatrix(M);h.scale.setScalar(this.hs);
    const bl=(t*.37+(o.seed||0))%1>.975?.12:1;this.eyes.forEach(e=>e.scale.y=.034*bl*(this.wide||1));
    this.mouth.scale.set(1,this.mouthY??1,1);
  }
}
