import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const W=.053;           // tape width in object units
const L0=.215,H0=.062;  // loop length and half height
const TAIL=.30,PMAX=.42;

function weave(){
  const c=document.createElement('canvas');c.width=128;c.height=128;const g=c.getContext('2d');
  g.fillStyle='#d3121d';g.fillRect(0,0,128,128);
  const b=document.createElement('canvas');b.width=b.height=128;const h=b.getContext('2d');h.fillStyle='#808080';h.fillRect(0,0,128,128);
  for(let x=0;x<128;x+=8)for(let y=0;y<128;y+=16){ // ribs across the tape, crossed by a flat twill
    const o=(x/8%2)*8;
    g.fillStyle='rgba(255,130,115,.13)';g.beginPath();g.ellipse(x+3.4,y+o+4,2.6,7.2,.12,0,7);g.fill();
    g.fillStyle='rgba(80,0,10,.20)';g.fillRect(x+6.6,y,1.4,16);
    h.fillStyle='#c9c9c9';h.beginPath();h.ellipse(x+3.6,y+o+4,3,7.4,.12,0,7);h.fill();h.fillStyle='#3a3a3a';h.fillRect(x+6.8,y,1.2,16);
  }
  for(const y of [0,116]){g.fillStyle='rgba(120,0,12,.30)';g.fillRect(0,y,128,12);h.fillStyle='#c4c4c4';h.fillRect(0,y+2,128,8)}
  const m=new THREE.CanvasTexture(c),bm=new THREE.CanvasTexture(b);
  for(const t of [m,bm]){t.wrapS=THREE.RepeatWrapping;t.anisotropy=8}
  m.colorSpace=THREE.SRGBColorSpace;return [m,bm];
}
const NU=72,NV=8;
class Strip{
  constructor(mat){
    const n=(NU+1)*(NV+1);const g=this.g=new THREE.BufferGeometry();
    this.pos=new Float32Array(n*3);this.uv=new Float32Array(n*2);
    g.setAttribute('position',new THREE.BufferAttribute(this.pos,3));g.setAttribute('uv',new THREE.BufferAttribute(this.uv,2));
    const ix=[];for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const a=i*(NV+1)+j,b=a+NV+1;ix.push(a,b,a+1,a+1,b,b+1)}
    g.setIndex(ix);this.mesh=new THREE.Mesh(g,mat);this.mesh.castShadow=true;this.mesh.receiveShadow=true;this.mesh.frustumCulled=false;
  }
  // f(s) -> {p,w,k,c}: point, width direction, width scale, crease
  set(f,a,b,notch=0){
    if(b-a<.004){this.mesh.visible=false;return}this.mesh.visible=true;
    const P=[],eps=(b-a)*.004;let vi=0,ui=0;const t=V(),n=V();
    for(let i=0;i<=NU;i++)for(let j=0;j<=NV;j++){
      const v=j/NV*2-1;const a2=a+notch*(1-Math.abs(v))*W*.55;const s=a2+(b-a2)*i/NU;
      const q=(this._s===s&&this._q)?this._q:f(s);this._s=s;this._q=q;
      if(j===0||notch){const q2=f(Math.min(s+eps,b)),q1=f(Math.max(s-eps,a));t.copy(q2.p).sub(q1.p).normalize();n.crossVectors(t,q.w).normalize();if(n.z<0&&!q.flip)n.negate();}
      const hw=W*.5*q.k*v,bow=(1-v*v)*W*.05,cr=q.c?Math.sin(v*7.5+1)*q.c*W*.13:0;
      this.pos[vi++]=q.p.x+q.w.x*hw+n.x*(bow+cr);this.pos[vi++]=q.p.y+q.w.y*hw+n.y*(bow+cr);this.pos[vi++]=q.p.z+q.w.z*hw+n.z*(bow+cr);
      this.uv[ui++]=s/W;this.uv[ui++]=j/NV;
    }
    this._q=null;this.g.attributes.position.needsUpdate=true;this.g.attributes.uv.needsUpdate=true;this.g.computeVertexNormals();
  }
}
export class Tape{
  constructor(canvas){
    this.canvas=canvas;
    const r=this.r=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
    r.setClearColor(0,0);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.NoToneMapping;
    const sc=this.scene=new THREE.Scene();this.cam=new THREE.OrthographicCamera(-1,1,1,-1,-5,5);
    sc.add(new THREE.HemisphereLight(0xffffff,0xc98d8d,1.55));
    const d=this.sun=new THREE.DirectionalLight(0xfff6ea,2.7);d.position.set(-.75,1.05,1.5);d.castShadow=true;d.shadow.mapSize.set(2048,2048);
    Object.assign(d.shadow.camera,{left:-.75,right:.75,top:.75,bottom:-.75,near:-2,far:5});d.shadow.radius=5;d.shadow.bias=-.0012;d.shadow.normalBias=.004;sc.add(d,d.target);
    const [map,bump]=weave();
    const mat=this.mat=new THREE.MeshPhysicalMaterial({map,bumpMap:bump,bumpScale:.7,roughness:.72,sheen:.5,sheenRoughness:.45,sheenColor:new THREE.Color('#ff5a55'),side:THREE.DoubleSide,shadowSide:THREE.DoubleSide});
    this.s={};for(const k of ['hl','hr','vt','vb','lb','la','tb','ta','kn'])sc.add((this.s[k]=new Strip(mat)).mesh);
    const occ=this.occ=new THREE.Mesh(new THREE.PlaneGeometry(12,12),new THREE.MeshBasicMaterial({colorWrite:false}));occ.position.z=-.001;occ.renderOrder=-2;sc.add(occ);
    this.sh=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.6),new THREE.ShadowMaterial({opacity:.36,color:0x140818,depthWrite:false}));this.sh.receiveShadow=true;this.sh.renderOrder=-1;sc.add(this.sh);
    this.T=0;this.E=null;this.k=V();this.time=0;this.dir=V(.82,-.57,0).normalize();
  }
  size(w,h,S,cx,cy){ // px; cx,cy = centre of the object box in the canvas
    this.r.setPixelRatio(Math.min(devicePixelRatio||1,2));this.r.setSize(w,h,false);
    Object.assign(this,{w,h,S,cx,cy});const c=this.cam;c.left=-cx/S;c.right=(w-cx)/S;c.top=cy/S;c.bottom=-(h-cy)/S;c.updateProjectionMatrix();
    this.Q=Math.hypot(w,h)/S+.6;
  }
  spec(o){this.o=o;this.sh.material.opacity=o.shade??.36;this.k.set(o.k[0]-.5,.5-o.k[1],0);this.rest=V(this.k.x+(o.tail?.[0]??.15),this.k.y-(o.tail?.[1]??.235),0)}
  toPx(p){return [this.cx+p.x*this.S,this.cy-p.y*this.S]}
  fromPx(x,y){return V((x-this.cx)/this.S,(this.cy-y)/this.S,0)}
  pullOf(E){return clamp((E.distanceTo(this.k)-TAIL*.95)/PMAX)}
  // pulled from anywhere: the free end runs out the way the hand goes
  tug(a,b){const d=b.clone().sub(a),m=d.length();const far=this.k.clone().addScaledVector(m>1e-4?d.normalize():this.dir,TAIL*.95+m*1.15);return this.rest.clone().lerp(far,ss(0,.16,m))}
  endAt(T){const far=this.k.clone().addScaledVector(this.dir,TAIL*.95+PMAX);const e=1-(1-clamp(T))**1.6;const r=this.rest.clone();r.x+=Math.sin(this.time*1.5)*.004;r.y+=Math.sin(this.time*1.1+1)*.003;return r.lerp(far,e)}
  draw(){
    const {o,k,time}=this;const T=this.T;const E=this.E||this.endAt(T);const pull=this.E?this.pullOf(E):clamp(T);
    const q=T>1?this.Q*Math.pow(T-1,1.9):0,loose=ss(0,.5,q);
    const len=TAIL+PMAX*pull;const dist=E.distanceTo(k);const slack=clamp(1-dist/len)*len;
    const dir=E.clone().sub(k).normalize();const perp=V(-dir.y,dir.x,0);
    const Z=V(0,0,1);
    // way out: tail A, then on past its end
    const c1=k.clone().add(V(.055,-.035-slack*.5,0)),c2=E.clone().add(V(-.045*slack*6,.10*clamp(slack*8)+.02,0));
    const bez=u=>{const v=1-u;return V().addScaledVector(k,v*v*v).addScaledVector(c1,3*v*v*u).addScaledVector(c2,3*v*u*u).addScaledVector(E,u*u*u)};
    const exit=(s,ph=0)=>{let p,t;if(s<=len){const u=clamp(s/len);p=bez(u);t=bez(Math.min(1,u+.01)).sub(bez(Math.max(0,u-.01))).normalize()}else{p=E.clone().addScaledVector(dir,s-len);t=dir.clone()}
      const fl=Math.min(1,q*2)*Math.min(.13,s*.22);p.addScaledVector(perp,fl*Math.sin(s*8-time*16+ph));
      p.z=.030+.012*Math.sin(s*14+ph)+fl*.8*(1+Math.sin(s*8-time*16+ph+1.2));
      const tw=(.42*Math.sin(s*11+.6+ph)*ss(0,.1,s)*(1-.6*pull)+fl*7*Math.sin(s*6-time*12+ph));
      const w=V(-t.y,t.x,0).multiplyScalar(Math.cos(tw)).addScaledVector(Z,Math.sin(tw));
      return {p,w,k:.55+.45*ss(0,.09,s),c:1-ss(0,.12,s)}};
    const join=(f,l,ph)=>s=>{if(s<=l)return f(s/l);const r=exit(s-l,ph*Math.min(1,q));return r};
    const run=(st,f,l,ph,notch)=>st.set(join(f,l,ph),q,q+l,notch);
    // bands
    const band=(ex,ey,sag)=>{const a=V(ex-.5,.5-ey,0);const l=a.distanceTo(k);const d=k.clone().sub(a).normalize();const w=V(-d.y,d.x,0);if(w.y<0||(Math.abs(w.y)<.3&&w.x<0))w.negate();
      return [u=>{const p=a.clone().lerp(k,u);p.addScaledVector(V(0,-1,0),sag*(1-(1-u)*(1-u)));const x=u*l;p.z=.010+.012*ss(.6,1,u)-(x<.012?.03*(1-Math.sqrt(1-(1-x/.012)**2)):0);
        const g=ss(l-.09,l,x);const tw=.10*Math.sin(u*5+ex*9);return {p,w:w.clone().multiplyScalar(Math.cos(tw)).addScaledVector(Z,Math.sin(tw)),k:1-.42*g,c:g}},l]};
    const S=this.s;const sag=o.sag||0;
    const kk=k.clone();
    {let b=band(o.h[0],o.k[1]-(o.tilt||0),sag);run(S.hl,b[0],b[1],1);b=band(o.h[1],o.k[1]+(o.tilt||0),sag);run(S.hr,b[0],b[1],2)}
    if(o.v){let b=band(o.k[0],o.v[0],0);run(S.vt,b[0],b[1],3);b=band(o.k[0],o.v[1],0);run(S.vb,b[0],b[1],4)}else S.vt.mesh.visible=S.vb.mesh.visible=false;
    // loops
    const loop=(side,L,open)=>{const a=(.20-(side>0?pull*.5:0))+Math.sin(time*1.2+side)*.008+Math.sin(time*7+side)*.035*(this._near=(this._near||0)+((this.near||0)-(this._near||0))*.12);const r=V(side*Math.cos(a),Math.sin(a),0),up=V(-side*Math.sin(a),Math.cos(a),0);
      const phi=.74;const n=up.clone().multiplyScalar(Math.sin(phi)).addScaledVector(Z,Math.cos(phi));const w0=up.clone().multiplyScalar(Math.cos(phi)).addScaledVector(Z,-Math.sin(phi));
      const H=H0*Math.pow(L/L0,.7)*open;
      return u=>{const th=u*Math.PI*2;const x=L*Math.pow((1-Math.cos(th))/2,.85);const h=-H*Math.sin(th)*Math.pow(Math.abs(Math.sin(th/2)),.7);
        const p=kk.clone().addScaledVector(r,x).addScaledVector(n,h);p.z+=.034+H*.55;p.y-=.05*(x/L0)*(x/L0)*L0*3;
        const g=1-ss(0,.55*L,x);const tw=side*.22*Math.sin(th*.5);const w=w0.clone().applyAxisAngle(r,tw);
        return {p,w,k:1.04-.5*g,c:g*1.3,flip:true}}};
    const LA=L0*(1-pull);if(LA>.014&&q<.001)S.la.set(loop(1,LA,1),0,1);else S.la.mesh.visible=false;
    if(q<.001)S.lb.set(loop(-1,L0*(1-.08*pull),1),0,1);else{const l=L0*2.2,f=loop(-1,L0,1+loose*.5);run(S.lb,f,l,5)}
    // tail B
    {const b=V(k.x-.13-.03*pull,k.y-.225+.02*Math.sin(pull*3),0);const c=k.clone().add(V(-.05,-.03,0)),d=b.clone().add(V(.05,.09,0));
     const f=u=>{const v=u,m=1-u;const p=V().addScaledVector(b,m*m*m).addScaledVector(d,3*m*m*v).addScaledVector(c,3*m*v*v).addScaledVector(k,v*v*v);
       const u1=Math.min(1,u+.01),u0=Math.max(0,u-.01);const der=x=>{const y=1-x;return V().addScaledVector(b,y*y*y).addScaledVector(d,3*y*y*x).addScaledVector(c,3*y*x*x).addScaledVector(k,x*x*x)};const t=der(u1).sub(der(u0)).normalize();
       p.z=.022+.014*Math.sin(u*6+2+time*.8);const tw=.5*Math.sin(u*4.4+.4);const g=ss(.7,1,u);return {p,w:V(-t.y,t.x,0).multiplyScalar(Math.cos(tw)).addScaledVector(Z,Math.sin(tw)),k:1-.45*g,c:g}};
     run(S.tb,f,.27,6,1)}
    // tail A, its free end first
    {const l=len;S.ta.set(s=>exit(q+l-s),0,l,1)}
    // knot
    {const z=1-ss(.02,.35,q);if(z>.02){const a=-.12-.35*pull;const r=V(Math.cos(a),Math.sin(a),0),up=V(-r.y,r.x,0);const loos=1+.35*Math.sin(pull*Math.PI)+loose*.6;const off=exit(q*.8).p.sub(k);
      S.kn.set(u=>{const th=(u-.5)*Math.PI*1.12;const p=k.clone().add(off).addScaledVector(up,Math.sin(th)*.036*loos*z);p.z=.030+Math.cos(th)*.052*loos*z;return {p,w:r.clone(),k:(.74+.16*Math.cos(th*2+3))*z,c:.7,flip:true}},0,1);
      }else S.kn.mesh.visible=false}
    // light follows the knot
    this.sun.target.position.copy(k);this.sun.position.copy(k).add(V(-.75,1.05,1.5));this.sh.position.set(k.x,k.y,0);
    this.end=q>0?null:E;
    this.r.render(this.scene,this.cam);
  }
}
