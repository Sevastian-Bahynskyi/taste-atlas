// One material for the whole shop: red lacquer, on a red table, under one lamp. The lamp is cut in the shape of a rabbit,
// so every curved thing carries a small bent rabbit in its shine. That is the honest reflection of the lamp, not a drawing on top.
export const head = `#version 300 es
precision highp float;
out vec4 o; uniform vec2 res, tile; uniform float zoom, turn, only; uniform vec3 look, eye;
#define rot(a) mat2(cos(a),-sin(a),sin(a),cos(a))
float sphere(vec3 p,float r){return length(p)-r;}
float ell(vec3 p,vec3 r){float k=length(p/r),l=length(p/(r*r));return k*(k-1.)/l;}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r;}
float cone(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 ba=b-a;float l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il2=1./l2;vec3 pa=p-a;float y=dot(pa,ba),z=y-l2;vec3 q=pa*l2-ba*y;float x2=dot(q,q),y2=y*y*l2,z2=z*z*l2,k=sign(rr)*rr*rr*x2;if(sign(z)*a2*z2>k)return sqrt(x2+z2)*il2-r2;if(sign(y)*a2*y2<k)return sqrt(x2+y2)*il2-r1;return (sqrt(x2*a2*il2)+y*rr)*il2-r1;}
float cyl(vec3 p,float h,float r,float e){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float tor(vec3 p,float R,float r){return length(vec2(length(p.xz)-R,p.y))-r;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float seg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.));}
float ell2(vec2 p,vec2 r){float k=length(p/r),l=length(p/(r*r));return k*(k-1.)/max(l,1e-4);}
// The lamp: a rabbit's head, one ear bent.
float rabbit(vec2 p){float d=ell2(p-vec2(0.,-.42),vec2(.47,.40));vec2 q=p-vec2(-.21,.10);q.xy*=rot(-.13);d=smin(d,ell2(q-vec2(0.,.34),vec2(.135,.50)),.07);
 q=p-vec2(.20,.05);q.xy*=rot(.16);d=smin(d,ell2(q-vec2(0.,.22),vec2(.135,.36)),.07);q-=vec2(.03,.50);q.xy*=rot(1.05);d=smin(d,ell2(q-vec2(0.,.17),vec2(.12,.26)),.05);return d;}
`;
export const tail = `
vec3 nor(vec3 p){vec2 e=vec2(.0012,-.0012);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
float march(vec3 ro,vec3 rd,float far){float t=.01;for(int i=0;i<180;i++){float d=map(ro+rd*t);if(d<.0006*max(t,.4))return t;t+=d*STEP;if(t>far)break;}return -1.;}
const vec3 L=normalize(vec3(-.50,.86,.72));
vec2 lampAt(vec3 d){vec3 r=normalize(cross(vec3(0,1,0),L)),u=cross(L,r);float z=dot(d,L);return z<=.02?vec2(9.):vec2(dot(d,r),dot(d,u))/z;}
float lamp(vec3 d,float soft){vec2 p=lampAt(d);if(p.x>8.)return 0.;p*=rot(turn);return smoothstep(soft,-soft,rabbit(p/.92+vec2(.02,.12)));}
vec3 room(vec3 d){float up=d.y*.5+.5;vec3 c=mix(vec3(.30,.008,.008),vec3(.95,.07,.05),smoothstep(.2,.56,up));c=mix(c,vec3(.035,.0,.002),smoothstep(.56,.74,up));c+=vec3(.55,.05,.035)*smoothstep(.62,1.,dot(d,L));   // a red room with a dark ceiling
 c+=vec3(1.7,.42,.32)*smoothstep(.86,.95,dot(d,normalize(vec3(.95,.16,-.10))))*smoothstep(-.05,.1,d.y);return c;}                       // and a door open at the back
float soft(vec3 p,vec3 d,float k){float r=1.,t=.03;for(int i=0;i<60;i++){float h=map(p+d*t);r=min(r,k*h/t);t+=clamp(h,.015,.14);if(r<.003||t>5.)break;}r=clamp(r,0.,1.);return r*r*(3.-2.*r);}
float ao(vec3 p,vec3 n){float s=0.,w=1.;for(int i=1;i<6;i++){float h=.07*float(i);s+=w*(h-map(p+n*h));w*=.72;}return clamp(1.-1.5*s,0.,1.);}
float floorAo(vec3 p){float s=0.;for(int i=1;i<9;i++){float h=.085*float(i);s+=max(0.,h-map(p+vec3(0,h,0)))/h/float(i);}return clamp(1.-s*.62,0.,1.);}
vec3 matte(vec3 p,vec3 n){float s=soft(p+n*.01,L,7.),a=ao(p,n);vec3 al=vec3(.74,.012,.010);float w=max(dot(n,L)*.88+.12,0.);return al*(1.75*w*w*mix(.12,1.,s)+.26*(.55+.45*n.y)*a+.20*max(-n.y,0.)*a)+vec3(.10,.0,.0)*(1.-a);}
// Where on the lamp does this pixel look? Two numbers of ten bits and a strength of four, packed in three bytes. The page draws the shine from this, at any angle of the lamp.
vec4 where(vec2 px){
 vec2 uv=(px-.5*res)/res.y*2./zoom;vec3 f=normalize(look-eye),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);vec3 rd=normalize(f*4.2+uv.x*r+uv.y*u);
 float t=march(eye,rd,30.),tf=-eye.y/rd.y;if(t<0.||t>tf&&tf>0.)return vec4(0,0,0,1);
 vec3 p=eye+rd*t,n=nor(p),h=reflect(rd,n);vec2 l=lampAt(h);if(max(abs(l.x),abs(l.y))>1.98||march(p+n*.012,h,6.)>0.)return vec4(0,0,0,1);
 float F=.045+.955*pow(1.-max(dot(n,-rd),0.),5.),s=floor(clamp(.62+F*6.,0.,1.)*15.+.5);vec2 q=floor((l+2.)*256.),hi=floor(q/4.),lo=q-hi*4.;
 return vec4(hi/255.,(lo.x*64.+lo.y*16.+s)/255.,1.);}
vec4 shade(vec2 px){
 vec2 uv=(px-.5*res)/res.y*2./zoom;vec3 f=normalize(look-eye),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f);vec3 rd=normalize(f*4.2+uv.x*r+uv.y*u),ro=eye;
 float t=march(ro,rd,30.);float tf=-ro.y/rd.y;
 if(t<0.||t>tf||GHOST){if(tf<0.)return vec4(0);vec3 p=ro+rd*tf;float away=GROUND;if(away>4.)return vec4(0);float s=soft(p+vec3(0,.004,0),L,4.5),a=floorAo(p);float d=1.-mix(1.,.42,1.-s)*mix(.30,1.,a);d*=smoothstep(3.6,1.8,away)*EDGE;return FLOOR;}
 vec3 p=ro+rd*t,n=nor(p),h=reflect(rd,n);float F=.045+.955*pow(1.-max(dot(n,-rd),0.),5.);
 float tr=march(p+n*.012,h,6.),fl=h.y<0.?-p.y/h.y:1e3;vec3 re;float lit=0.;
 if(tr>0.&&tr<fl){vec3 q=p+n*.012+h*tr,m=nor(q);re=matte(q,m);}
 else if(fl<1e3){vec3 q=p+h*fl;re=mix(vec3(.10,.0,.0),vec3(.75,.022,.016),soft(q+vec3(0,.01,0),L,4.)*floorAo(q));}
 else{re=room(h);lit=lamp(h,.022);}
 
 vec3 c=matte(p,n)*(1.-F)+re*(F*1.25+.075);if(only<-.5)c+=vec3(1.)*lit*(1.1+F*2.);
 c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);return vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}
void main(){if(only>.5){o=where(gl_FragCoord.xy+tile);return;}vec4 s=vec4(0);for(int j=0;j<AA;j++)for(int i=0;i<AA;i++){vec4 c=shade(gl_FragCoord.xy+tile+(vec2(i,j)+.5)/float(AA)-.5);s+=vec4(c.rgb*c.a,c.a);}o=s/float(AA*AA);}
`;
