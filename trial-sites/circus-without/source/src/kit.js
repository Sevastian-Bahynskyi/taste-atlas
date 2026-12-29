import * as T from 'three';
T.ColorManagement.enabled = false;
export const C = { ink:'#2B0F33', pink:'#FF9EC4', hot:'#FF5C9A', red:'#F23A1D', yellow:'#FFCB2E', cobalt:'#2742E6', orange:'#FF8A24', green:'#2FC48D', cream:'#FFF3DC', brown:'#7A3E2A', tan:'#D98A5B', rose:'#FFC0A6', white:'#FFFDF6' };
export const U = { px:{ value:1.5 } };
export const V = (x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
export const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
export const rnd=(s=>()=>{s=Math.imul(s^s>>>15,1|s);s^=s+Math.imul(s^s>>>7,61|s);return((s^s>>>14)>>>0)/4294967296})(77123);

export function gmat({ c='#fff', c2=null, n=0, twist=0, dots=0, vc=false, side=T.FrontSide, flat=false }={}) {
  const m = new T.MeshLambertMaterial({ color:0xffffff, side, vertexColors:vc, flatShading:flat });
  const u = { uC1:{value:new T.Color(c)}, uC2:{value:new T.Color(c2||c)}, uN:{value:n}, uTw:{value:twist}, uDots:{value:dots}, uPx:U.px };
  m.userData.u = u;
  m.defines = { USE_UV:'' };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.fragmentShader = `uniform vec3 uC1,uC2;uniform float uN,uTw,uDots,uPx;
      float gh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*37.17);}
      ` + s.fragmentShader
      .replace('#include <color_fragment>','')
      .replace('#include <opaque_fragment>', `
        vec3 base=uC1;
        #if defined(USE_COLOR)||defined(USE_INSTANCING_COLOR)
          base=vColor.rgb;
        #endif
        if(uN>0.){float q=fract(vUv.y*uN+vUv.x*uTw);float w=fwidth(vUv.y*uN+vUv.x*uTw);if(w>.5)w=.02;base=mix(uC1,uC2,smoothstep(.5-w,.5+w,q)*(1.-smoothstep(1.-w,1.,q)));}
        if(uDots>0.){vec2 g=vec2(vUv.x*uDots,vUv.y*uDots*.72);g.x+=.5*mod(floor(g.y),2.);vec2 f=fract(g)-.5;base=mix(uC2,uC1,smoothstep(.27,.31,length(f)));}
        float l=reflectedLight.directDiffuse.g;
        vec2 gp=floor(gl_FragCoord.xy/uPx);
        float a=gh(gp),b=gh(gp+71.);
        vec3 sh=base*vec3(.80,.50,.66)*.94;
        float k=smoothstep(.02,.56,l);
        vec3 col=mix(sh,base,mix(k,step(a,k),.8));
        float hi=smoothstep(.92,1.08,l)*.4;
        col=mix(col,mix(base,vec3(1.,.97,.88),.5),step(b,hi));
        outgoingLight=col;
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=> 'g'+(vc?1:0);
  return m;
}
export function mesh(geo, mat, par, x=0,y=0,z=0, sx=1,sy=sx,sz=sx){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=m.receiveShadow=true;par&&par.add(m);return m}
export const SPH=new T.SphereGeometry(1,24,18), CYL=new T.CylinderGeometry(1,1,1,16,1), BOX=new T.BoxGeometry(1,1,1);

const _p=V(),_q=V(),_t=V(),_n=V(),_b=V(),_z=V(0,0,1),_x=V(1,0,0),_c=V();
export class Tube {
  constructor(mat, rfn, par, rings=14, sides=12){
    this.R=rings;this.S=sides;this.rfn=rfn;
    const g=this.g=new T.BufferGeometry(), n=(rings+1)*(sides+1);
    this.pos=new Float32Array(n*3);this.nor=new Float32Array(n*3);
    const uv=new Float32Array(n*2), idx=[];
    for(let i=0;i<=rings;i++)for(let j=0;j<=sides;j++){const k=i*(sides+1)+j;uv[k*2]=j/sides;uv[k*2+1]=i/rings;
      if(i<rings&&j<sides){const a=k,b=k+1,c=k+sides+1,d=c+1;idx.push(a,b,c,b,d,c)}}
    g.setAttribute('position',new T.BufferAttribute(this.pos,3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('normal',new T.BufferAttribute(this.nor,3).setUsage(T.DynamicDrawUsage));
    g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(idx);
    this.m=new T.Mesh(g,mat);this.m.frustumCulled=false;this.m.castShadow=this.m.receiveShadow=true;par.add(this.m);
  }
  set(a,mid,b,s=1){
    const {R,S,pos,nor}=this;
    _c.copy(mid).multiplyScalar(2).addScaledVector(a,-.5).addScaledVector(b,-.5);
    const len=a.distanceTo(mid)+mid.distanceTo(b)||1;let k=0;
    for(let i=0;i<=R;i++){
      const t=i/R,u=1-t;
      _p.set(0,0,0).addScaledVector(a,u*u).addScaledVector(_c,2*u*t).addScaledVector(b,t*t);
      _t.set(0,0,0).addScaledVector(a,-2*u).addScaledVector(_c,2*(u-t)).addScaledVector(b,2*t).normalize();
      _n.crossVectors(_t,Math.abs(_t.z)>.92?_x:_z).normalize();_b.crossVectors(_t,_n);
      const r=this.rfn(t)*s,dr=(this.rfn(Math.min(1,t+.01))-this.rfn(Math.max(0,t-.01)))*s/(.02*len);
      for(let j=0;j<=S;j++){const an=j/S*Math.PI*2,cs=Math.cos(an),sn=Math.sin(an);
        const x=_n.x*cs+_b.x*sn,y=_n.y*cs+_b.y*sn,z=_n.z*cs+_b.z*sn;
        pos[k]=_p.x+x*r;pos[k+1]=_p.y+y*r;pos[k+2]=_p.z+z*r;
        const nx=x-_t.x*dr,ny=y-_t.y*dr,nz=z-_t.z*dr,il=1/Math.hypot(nx,ny,nz);
        nor[k]=nx*il;nor[k+1]=ny*il;nor[k+2]=nz*il;k+=3}
    }
    this.g.attributes.position.needsUpdate=true;this.g.attributes.normal.needsUpdate=true;
  }
}
export function ik(a,b,l1,l2,bend,out){
  _q.subVectors(b,a);let d=_q.length();const mx=(l1+l2)*.999;
  if(d>mx){b.copy(a).addScaledVector(_q,mx/d);d=mx;_q.subVectors(b,a)}
  _q.multiplyScalar(1/(d||1));const x=(d*d+l1*l1-l2*l2)/(2*d||1),h=Math.sqrt(Math.max(0,l1*l1-x*x));
  _t.copy(bend).addScaledVector(_q,-bend.dot(_q)).normalize();
  return out.copy(a).addScaledVector(_q,x).addScaledVector(_t,h);
}
export function rod(mat,par,r=.02){const m=mesh(CYL,mat,par);m.frustumCulled=false;m.userData.r=r;return m}
const _up=V(0,1,0);
export function setRod(m,a,b,r=m.userData.r){_p.subVectors(b,a);const l=_p.length();m.position.copy(a).addScaledVector(_p,.5);m.scale.set(r,l,r);m.quaternion.setFromUnitVectors(_up,_p.multiplyScalar(1/(l||1)))}
