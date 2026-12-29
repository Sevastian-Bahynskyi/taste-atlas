import sys, numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter as G, uniform_filter as U, binary_opening, label
R=sys.argv[1]; O=sys.argv[2]
def load(n): return np.asarray(Image.open(f'{R}/images/{n}').convert('RGB')).astype(np.float32)/255
def save(a,n,q=82): Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(f'{O}/{n}',quality=q,method=6)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def hexc(h): return np.array([int(h[i:i+2],16) for i in (0,2,4)],np.float32)/255
def ramp(x,stops):
    xs=[s[0] for s in stops]; cs=np.array([hexc(s[1]) for s in stops])
    return np.stack([np.interp(x,xs,cs[:,i]) for i in range(3)],-1)
def guided(I,r,eps):
    m=U(I,2*r+1); v=U(I*I,2*r+1)-m*m; a=v/(v+eps); b=m-a*m
    return U(a,2*r+1)*I+U(b,2*r+1)
def winter(a,horizon):
    h,w,_=a.shape
    r,g,b=a[...,0],a[...,1],a[...,2]
    L=.299*r+.587*g+.114*b
    yy=np.linspace(0,1,h)[:,None]*np.ones((1,w))
    blue=ss(-.02,.10,b-g)*ss(0,.03,horizon+.30-yy)          # sky and far hills
    sat=(a.max(-1)-a.min(-1))/(a.max(-1)+1e-3)
    hill=ss(.30,.40,G(sat,3))*ss(horizon-.075,horizon-.035,yy)
    sky=blue*ss(.52,.60,L)*ss(0,.03,horizon+.06-yy)*(1-hill)
    stone=ss(.42,.26,sat)*(1-blue)*ss(.035,.0,g-np.maximum(r,b))
    stone=G(stone,1.0)
    # snow follows the big form, keeps a little of the brush
    form=guided(L,10,.004); form=.8*form+.2*G(L,14)
    det=L-guided(L,6,.0004)
    x=form+.55*det
    snow=ramp(x,[(.10,'20404a'),(.20,'3e6678'),(.29,'769cb9'),(.38,'a0bfd7'),(.47,'cfe0ec'),(.56,'ecf2f5'),(.66,'fdf8f1'),(1,'ffffff')])
    # firs and leaves: dark, dusted on the lit side
    dark=ss(.30,.17,G(L,2.2))
    dust=ss(.02,.10,L-G(L,5))
    tree=ramp(L,[(0,'12282f'),(.15,'1f414b'),(.3,'4c7486'),(.45,'c9dbe7'),(.6,'ffffff')])
    tree=tree*(1-dust[...,None]*.75)+hexc('eef5fa')*dust[...,None]*.75
    out=snow*(1-dark[...,None])+tree*dark[...,None]
    st=np.clip(a*np.array([.86,.95,1.08])*1.06+.03,0,1)
    out=out*(1-stone[...,None]*.75)+st*stone[...,None]*.75
    far=ramp(L,[(.35,'93b2cc'),(.5,'b9cfe0'),(.62,'dbe6ee'),(.8,'f3efea')])
    out=out*(1-blue[...,None])+far*blue[...,None]
    t=np.clip(yy/horizon,0,1)
    sk=ramp(t,[(0,'a9cbe6'),(.45,'c6dcec'),(.8,'e9eaea'),(1,'fbe6d2')])+ (L-G(L,12))[...,None]*.5
    out=out*(1-sky[...,None])+sk*sky[...,None]
    return np.clip(out,0,1)
def up(a,w):
    im=Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)); h=round(im.height*w/im.width)
    return np.asarray(im.resize((w,h),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.4,55,2))).astype(np.float32)/255
hb=load('hill-b.png'); W=winter(hb,.42); save(up(hb,2200),'wide-s.webp',80); save(up(W,2200),'wide-w.webp',82)
tb=load('tall-b.png'); W2=winter(tb,.125); save(up(tb,1400),'tall-s.webp',78); save(up(W2,1400),'tall-w.webp',80)
ha=load('hill-a.png'); W3=winter(ha,.42); save(ha[752:1000],'strip-s.webp',80); save(W3[752:1000],'strip-w.webp',80)
for q,a in (('s',ha),('w',W3)):
    c=a[752:1000,60:760]; e=a[760:1000,270:970]; n=90; t=np.linspace(0,1,n)[:,None,None]; t=t*t*(3-2*t)
    save(up(np.vstack([c[:-n],c[-n:]*(1-t)+e[:n]*t,e[n:]]),840),f'strip-t{q}.webp',76)
save(load('gone.png'),'gone.webp',84); save(load('room.png'),'room.webp',84)
fa,fb=load('flowers-a.png'),load('flowers-b.png')
def cut(a,x0,x1,name):
    c=a[:,x0:x1]; bg=np.median(a[5:60,500:620].reshape(-1,3),0) if a is fa else np.median(a[5:60,480:560].reshape(-1,3),0)
    d=np.sqrt(((c-bg)**2).sum(-1)); al=ss(.07,.24,d)
    # drop loose specks
    lab,n=label(al>.3); 
    if n:
        sz=np.bincount(lab.ravel()); keep=sz>250; keep[0]=True
        for e in set(np.unique(lab[:,:2]))|set(np.unique(lab[:,-2:])): keep[e]=(e==0) or sz[e]>40000
        al=al*np.where(keep[lab],1,0)
    f=np.where(al[...,None]>.02,(c-(1-al[...,None])*bg)/np.maximum(al[...,None],.05),c); f=np.clip(f,0,1)
    im=np.dstack([f,al]); Image.fromarray((im*255+.5).astype(np.uint8),'RGBA').save(f'{O}/{name}.webp',quality=82,method=6)
    print(name,im.shape,'bg',(bg*255).astype(int))
cut(fa,15,578,'neck'); cut(fa,505,955,'shoulder'); cut(fa,980,1536,'hip')
cut(fb,15,455,'back'); cut(fb,455,990,'knee'); cut(fb,1030,1510,'foot')
Image.fromarray((W*255).astype(np.uint8)).save(f'{O}/prev-w.png'); Image.fromarray((W2*255).astype(np.uint8)).save(f'{O}/prev-t.png'); Image.fromarray((W3*255).astype(np.uint8)).save(f'{O}/prev-a.png')
