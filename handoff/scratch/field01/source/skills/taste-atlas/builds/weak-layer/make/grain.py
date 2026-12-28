# Computes the grain of each layer, stamp by stamp, as grey tiles that repeat without a seam.
# One tile is 1024 px and stands for 8.5 cm of snow, so a 3 mm star is 36 px wide.
# Far grains are laid first, blurred and pale; near ones last and sharp. That gives the depth of a macro photograph.
import numpy as np, sys
from PIL import Image
from scipy.ndimage import gaussian_filter
N=1024
def wrapblur(a,s): return gaussian_filter(a,s,mode='wrap')
def fbm(seed,k0,p=1.6):
    g=np.random.default_rng(seed); f=np.fft.fftfreq(N)*N; X,Y=np.meshgrid(f,f); K=np.hypot(X,Y)+1e-9
    a=np.where(K>.5,1/(K+k0)**p,0); u=np.fft.ifft2(np.fft.fft2(g.standard_normal((N,N)))*a).real; return u/u.std()
def seg(x,y,ax,ay,bx,by):
    dx,dy=bx-ax,by-ay; t=np.clip(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy+1e-9),0,1); return np.hypot(x-ax-t*dx,y-ay-t*dy)
def poly(x,y,p):  # signed distance to a convex polygon, inside < 0
    d=np.full(x.shape,-1e9)
    for i in range(len(p)):
        a,b=p[i],p[(i+1)%len(p)]; e=b-a; n=np.array([e[1],-e[0]])/np.hypot(*e); d=np.maximum(d,(x-a[0])*n[0]+(y-a[1])*n[1])
    return d
class Sheet:
    def __init__(s,base): s.v=np.full((N,N),base,float)
    def stamp(s,cx,cy,R,fn):  # fn(x,y) -> (alpha,value)
        R=int(R)+3; ix=np.arange(int(cx)-R,int(cx)+R+1); iy=np.arange(int(cy)-R,int(cy)+R+1)
        x,y=np.meshgrid(ix-cx,iy-cy); a,v=fn(x,y); J=np.ix_(iy%N,ix%N); s.v[J]=s.v[J]*(1-a)+v*a
def aa(d,w=1.): return np.clip(.5-d/w,0,1)
def star(g,R,far):
    rot=g.uniform(0,np.pi/3); w=R*.055+.7; sq=g.uniform(.45,1); tilt=g.uniform(0,np.pi); arms=[k for k in range(6) if g.random()>.22]
    br=[(t,g.uniform(.22,.42)*(1.15-t)) for t in np.sort(g.uniform(.3,.95,g.integers(2,5)))]
    c,s=np.cos(tilt),np.sin(tilt); tone=g.uniform(-.05,.1)
    def f(x,y):
        u=(x*c+y*s); v=(-x*s+y*c)/sq; d=np.hypot(u,v)-R*.13
        for k in arms:
            a=rot+k*np.pi/3; ca,sa=np.cos(a),np.sin(a); d=np.minimum(d,seg(u,v,0,0,R*ca,R*sa)-w)
            for t,l in br:
                for sg in(-1,1):
                    b=a+sg*np.pi/3; d=np.minimum(d,seg(u,v,R*t*ca,R*t*sa,R*(t*ca+l*np.cos(b)),R*(t*sa+l*np.sin(b)))-w*.72)
        core=np.clip(-d/w,0,1); return aa(d,1.4)*(.5+.45*far),.60+tone+.34*core
    return f
def stick(g,R,far):
    a=g.uniform(0,np.pi); L=R*g.uniform(.5,1); w=R*g.uniform(.1,.2)+.8; ca,sa=np.cos(a)*L,np.sin(a)*L; tone=g.uniform(-.08,.1)
    def f(x,y):
        d=seg(x,y,-ca,-sa,ca,sa)-w; l=np.clip(-d/w,0,1); return aa(d,1.3)*(.4+.55*far),.5+tone+.4*l-.06*y/R
    return f
def ball(g,R,far,glass=0.):
    e=g.uniform(.72,1); a=g.uniform(0,np.pi); c,s=np.cos(a),np.sin(a); tone=g.uniform(-.09,.09)
    def f(x,y):
        u,v=(x*c+y*s),(-x*s+y*c)/e; r=np.hypot(u,v)/R; d=(r-1)*R; h=np.sqrt(np.clip(1-r*r,0,1))
        lit=(-.35*x-.8*y)/R; val=.44+tone+.30*h+.17*lit
        if glass: val=val-glass*np.exp(-((r-.88)/.12)**2)*.42+glass*.5*np.exp(-(((x+.3*R)/R)**2+((y+.38*R)/R)**2)/.035)+glass*.24*np.exp(-(((x-.2*R)/R)**2+((y-.5*R)/R)**2)/.06)
        return aa(d,1.3)*(.55+.4*far),val
    return f
def facet(g,R,far,n=(4,7),flat=.4,cup=False):
    k=g.integers(*n); an=np.sort(np.linspace(0,2*np.pi,k,endpoint=False)+g.uniform(-.28,.28,k)+g.uniform(0,6)); sq=g.uniform(.6,1); rr=R*g.uniform(.78,1,k)
    p=np.stack([np.cos(an)*rr,np.sin(an)*rr*sq],1); q=np.array([g.uniform(-.25,.25)*R,g.uniform(-.25,.25)*R]); tone=g.uniform(-.09,.12); fs=g.uniform(-1,1,k)*(.75 if not cup else 1); tl=g.uniform(0,2*np.pi)
    def f(x,y):
        d=poly(x,y,p); A=np.arctan2(y-q[1],x-q[0]); pa=np.arctan2(p[:,1]-q[1],p[:,0]-q[0]); o=np.argsort(pa); ps=pa[o]; idx=(np.searchsorted(ps,A)%k); w=fs[o][idx]
        ins=np.clip(-d/(R*.5),0,1); val=.5+tone+.22*w*(1 if not cup else .55)+.12*(np.cos(tl)*x+np.sin(tl)*y)/R
        if cup:
            rings=np.cos(-d/(R*.115)*np.pi); val=val+.085*rings*np.clip(1.25-ins,0,1)-.16*ins
        val=val+(.2 if cup else .24)*np.exp(-(d/1.5)**2)-.08*np.exp(-((d+3.6)/2.)**2)
        return aa(d,1.2)*(.5+.45*far),val
    return f
def lay(name,seed,base,sets,strata=0,soft=.6,contrast=1.):
    g=np.random.default_rng(seed); s=Sheet(base)
    big=fbm(seed+90,3,1.5)
    for i,(mk,R0,R1,n,blur,haze) in enumerate(sets):
        far=i/max(1,len(sets)-1)
        for _ in range(n):
            R=R0*(R1/R0)**g.random(); cx,cy=g.uniform(0,N,2)
            s.stamp(cx,cy,R*1.05,mk(g,R,far))
        if blur: s.v=wrapblur(s.v,blur)
        if haze: s.v=s.v*(1-haze)+base*haze
    v=s.v+.035*big
    if strata:
        r=fbm(seed+7,2,1.2)[:, :1]; y=np.arange(N)[:,None]; l=wrapblur(np.random.default_rng(seed+3).standard_normal((N,1))*np.ones((1,N)),(2.2,0)); l=l/l.std()
        X=np.arange(N)[None,:]; sh=(6*np.sin(X/N*2*np.pi+1)+3*np.sin(3*X/N*2*np.pi)).astype(int); l=np.stack([np.roll(l[:,0],sh[0,i]) for i in range(N)],1); v=v+strata*l
    v=wrapblur(v,soft); lo=wrapblur(v,120); v=.5+(v-lo-(v-lo).mean())*contrast   # flat over a distance, so words keep their contrast
    v=np.clip(v,0,1); Image.fromarray((v*255).astype('uint8')).save(f'img/{name}.webp',quality=58,method=6); print(name,round(v.std(),3))
import os; os.makedirs('img',exist_ok=True)
part=lambda *a,**k:(lambda g,R,far:facet(g,R,far,*a,**k))
def mix(*fs): return lambda g,R,far: fs[g.integers(len(fs))](g,R,far)
def melt(name,seed,n,R0,R1,k=2.6,contrast=1.):
    # refrozen snow: grains have grown together, so heights are blended before the light falls on them
    g=np.random.default_rng(seed); out=np.full((N,N),.5)
    for layer,(cnt,scale,mix) in enumerate([(n,1.25,1.),(int(n*.8),1.,.86)]):
        E=np.full((N,N),1e-6)
        for _ in range(cnt):
            R=R0*(R1/R0)**g.random()*scale; cx,cy=g.uniform(0,N,2); r=int(R*1.25)+2; ix=np.arange(int(cx)-r,int(cx)+r+1); iy=np.arange(int(cy)-r,int(cy)+r+1); x,y=np.meshgrid(ix-cx,iy-cy)
            a=g.uniform(0,np.pi); e=g.uniform(.65,1); u,v=x*np.cos(a)+y*np.sin(a),(-x*np.sin(a)+y*np.cos(a))/e; q=np.clip(1-(u*u+v*v)/(R*R*1.4),0,None); h=R*np.sqrt(q)+g.uniform(-.35,.35)*R
            E[np.ix_(iy%N,ix%N)]+=np.where(q>0,np.exp(h/k),0)
        H=wrapblur(k*np.log(E+1),1.1); gy,gx=(np.roll(H,-1,0)-np.roll(H,1,0))/2,(np.roll(H,-1,1)-np.roll(H,1,1))/2; nz=1/np.sqrt(1+gx*gx+gy*gy); nx,ny=-gx*nz,-gy*nz
        L=np.array([-.38,-.62,.69]); d=np.clip(nx*L[0]+ny*L[1]+nz*L[2],0,1); sp=np.clip(2*d*nz-L[2],0,1)**22*np.clip((H-4)/5,0,1)
        back=np.clip(-(nx*L[0]+ny*L[1])*1.1,0,1)*(1-nz)  # light that came through and leaves on the far side
        occ=np.clip((H-wrapblur(H,14))/12,-1,.5); v=.40+.16*d+.42*sp+.38*back+.20*occ
        out=out*(1-mix)+v*mix if layer else wrapblur(v,2.5)*.7+.15
    v=out+.03*fbm(seed+90,3,1.5); lo=wrapblur(v,120); v=np.clip(.5+(v-lo-(v-lo).mean())*contrast,0,1)
    Image.fromarray((v*255).astype('uint8')).save(f'img/{name}.webp',quality=58,method=6); print(name,round(v.std(),3))
def hoar(seed=11,H=64):
    # one strip of frost feathers standing on the crust: upper half the light in them, lower half their outline
    g=np.random.default_rng(seed); v=np.full((H,N),.4); al=np.zeros((H,N)); y,x=np.mgrid[0:H,0:N].astype(float)
    for i in range(520):
        cx=g.uniform(0,N); far=i/520; L=g.uniform(20,46)*(.8+.2*far); t=g.normal(0,.42); w=L*g.uniform(.2,.42); dx=(x-cx+N/2)%N-N/2; dy=H-3-y
        u=dx*np.cos(t)-dy*np.sin(t); q=(dx*np.sin(t)+dy*np.cos(t))/L; half=w*np.clip(q,0,1)**.8; top=1-.35*np.abs(u)/w
        d=np.maximum(np.abs(u)-half,(q-top)*L); a=np.clip(.5-d/1.1,0,1)*(q>0); rib=.5+.5*np.cos((np.abs(u)*.9+q*L*1.0)*1.35)
        c=.42+.16*far+g.uniform(-.12,.12)+.16*rib*(np.abs(u)>1)+.26*np.exp(-(u/.9)**2)+.3*np.exp(-(d/1.1)**2)+.08*np.sign(u)
        a=a*(.45+.5*far); v=v*(1-a)+c*a; al=np.maximum(al,a)
    o=np.concatenate([np.clip(v,0,1),np.clip(al,0,1)]); Image.fromarray((o*255).astype('uint8')).save('img/hoar.webp',quality=70,method=6)
def ground(seed=12):
    # last summer's grass, pressed flat, over stones and soil
    g=np.random.default_rng(seed); s=Sheet(.3); s.v=s.v+.05*fbm(seed,30,1.1)
    for i in range(260): s.stamp(*g.uniform(0,N,2),46,ball(g,g.uniform(5,30),.6))
    s.v=wrapblur(s.v,1.2)*.8+.05*fbm(seed+1,60,1.)
    for i in range(2600):
        L=g.uniform(30,110); a=g.normal(0,.35); b=g.uniform(-.012,.012); w=g.uniform(1.,2.6); tone=g.uniform(.32,.75); far=i/2600; ca,sa=np.cos(a),np.sin(a)
        def f(x,y,L=L,ca=ca,sa=sa,b=b,w=w,tone=tone,far=far):
            u,vv=x*ca+y*sa,-x*sa+y*ca; vv=vv-b*u*u; k=w*np.clip(1-(u/L)**2,0,1)**.6; d=np.maximum(np.abs(vv)-k,np.abs(u)-L); return np.clip(.5-d,0,1)*(.35+.55*far),tone*(.6+.4*far)+.16*vv/w*-1
        s.stamp(*g.uniform(0,N,2),L*1.15,f)
    v=np.clip(.5+(s.v-wrapblur(s.v,140))*1.1,0,1); Image.fromarray((v*255).astype('uint8')).save('img/ground.webp',quality=56,method=6)
def puff(seed=21,M=256):
    # four clouds of powder: red is how thick, green is how much sun reaches that spot
    from PIL import Image as I
    out=np.zeros((M*2,M*2,3))
    for i in range(4):
        n=fbm(seed+i,6,1.75)[:M*2:2,:M*2:2]; n2=fbm(seed+9+i,16,1.6)[:M,:M]; y,x=np.mgrid[-1:1:M*1j,-1:1:M*1j]; r=np.hypot(x+.10*n,y+.10*n2)
        d=np.clip(1.05-r*1.22+.17*n+.13*n2,0,1); d=d*d*(3-2*d)*np.clip((1-np.hypot(x,y))*6,0,1)
        a=np.zeros((M,M)); q=d.copy()
        for k in range(26): q=np.roll(np.roll(q,-0-1,1),1,0); a+=q*.05
        l=np.exp(-a*1.7); oy,ox=(i//2)*M,(i%2)*M; out[oy:oy+M,ox:ox+M,0]=d; out[oy:oy+M,ox:ox+M,1]=l; out[oy:oy+M,ox:ox+M,2]=l
    I.fromarray((out*255).astype('uint8')).save('img/puff.webp',quality=80,method=6)
T={
 'puff':puff,
 'hoar':hoar,'ground':ground,
 'new':lambda:lay('new',1,.62,[(star,20,38,650,3.2,.35),(star,18,36,760,1.2,.22),(star,14,34,700,0,0)],contrast=.9),
 'slab':lambda:lay('slab',2,.55,[(ball,3,5,26000,1.2,.2),(ball,2.6,4.6,26000,0,0)],strata=.028,contrast=.85),
 'crust':lambda:melt('crust',3,3400,9,20,k=2.,contrast=1.05),
 'settled':lambda:lay('settled',4,.55,[(mix(stick,ball),6,13,6200,2.,.25),(mix(stick,ball,stick),4,12,11000,0,0)],strata=.012,contrast=.85),
 'firm':lambda:lay('firm',5,.5,[(mix(part(),ball),8,15,5200,1.6,.2),(mix(part(),ball,part()),6,14,8200,0,0)],strata=.014,contrast=.85),
 'cups':lambda:lay('cups',6,.45,[(part((6,8),cup=True),26,50,900,2.6,.25),(part((6,8),cup=True),22,48,900,.7,.1),(part((6,8),cup=True),16,44,560,0,0)],contrast=.85),
}
if __name__=='__main__':
    for k in (sys.argv[1:] or T): T[k]()
