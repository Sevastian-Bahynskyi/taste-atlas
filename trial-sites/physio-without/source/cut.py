import cv2,numpy as np,json
I='/Users/seva/Developer/personal/taste-atlas/.handoff/side-b/night/runs/physio-2/images/'
K=1.4
a=cv2.imread(I+'assembled.png'); H,W=a.shape[:2]
pad=0
up=cv2.resize(a,(int(W*K),int(H*K)),interpolation=cv2.INTER_CUBIC).astype(np.float32)
h,w=up.shape[:2]
G=up[...,1];R=up[...,2];B=up[...,0]
near=((G<112)&(B-R>55)).astype(np.uint8)
# pins inside near: fill
P=dict(neck=(310,285),sho=(318,368),elb=(601,400),wai=(342,673),hip=(296,777),knee=(368,1076),ank=(377,1412))
for p in P.values(): cv2.circle(near,(int(p[0]*K),int(p[1]*K)),int(19*K),1,-1)
near=cv2.morphologyEx(near,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
n,l,st,_=cv2.connectedComponentsWithStats(near); near=(l==1+np.argmax(st[1:,4])).astype(np.uint8)
yy,xx=np.mgrid[0:h,0:w]; X=xx/K;Y=yy/K
def poly(pts,smooth=True):
    p=np.array(pts,np.float32)
    if smooth:
        out=[];N=len(p)
        for i in range(N):
            p0,p1,p2,p3=p[(i-1)%N],p[i],p[(i+1)%N],p[(i+2)%N]
            for t in np.linspace(0,1,14,endpoint=False):
                out.append(.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t**3))
        p=np.array(out)
    m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.round(p*K*16).astype(np.int32)],1,shift=4);return m
disc=lambda x,y,r:((X-x)**2+(Y-y)**2<r*r).astype(np.uint8)
box=lambda x0,y0,x1,y1:((X>=x0)&(X<x1)&(Y>=y0)&(Y<y1)).astype(np.uint8)
M={}
M['head']=(near&box(0,0,460,285))|disc(311,285,50)
chestfront=poly([(300,300),(362,316),(384,345),(410,378),(427,415),(431,440),(427,470),(400,480),(300,480),(260,420),(262,350)])
M['chest']=(near&box(0,285,429,673)&(1-((Y<440)&(X>372)).astype(np.uint8)))|disc(311,287,50)|chestfront|(near&disc(323,672,92))
# waist round
pel=near&box(0,673,418,800)
pel=pel&(1-((Y>790)&(X<262)).astype(np.uint8))
M['pelvis']=pel|(disc(323,676,91)&(near|box(0,676,600,900)))|poly([(236,762),(258,797),(290,846),(330,862),(372,850),(404,806),(416,750),(414,700),(330,690),(250,710)])
thighblob=poly([(258,800),(260,765),(270,738),(290,716),(318,704),(348,702),(375,708),(398,722),(413,742),(424,778),(440,900),(440,1070),(411,1080),(402,1098),(386,1109),(367,1113),(347,1107),(332,1092),(325,1074),(300,1000),(255,860)])
M['thigh']=near&thighblob
M['shin']=(near&box(280,1076,430,1412)&(1-poly([(300,1420),(338,1414),(341,1398),(356,1385),(377,1381),(397,1386),(411,1402),(440,1420),(440,1500),(300,1500)],False)))|disc(367,1078,42)|disc(376,1411,35)|poly([(326,1080),(410,1080),(405,1120),(326,1120)],False)|poly([(339,1370),(406,1370),(410,1412),(342,1412)],False)
foot=near&(poly([(326,1420),(337,1414),(341,1398),(356,1385),(377,1381),(397,1386),(411,1402),(430,1424),(600,1480),(600,1530),(300,1530),(300,1440)],False))
M['foot']=foot
arm=poly([(284,370),(289,348),(302,332),(322,323),(348,321),(380,327),(440,346),(500,350),(560,356),(600,362),(630,380),(640,400),(630,425),(600,441),(560,442),(500,438),(430,435),(380,430),(340,418),(310,402),(292,386)])
M['upper']=(near&arm&box(0,0,602,900))|disc(600,401,40.5)|(arm&box(280,300,440,440))
fore=near&box(566,300,1010,470)&(1-(((X-608)**2/(43**2)+(Y-400)**2/(43.5**2)>1)&(X<606)).astype(np.uint8))
M['fore']=fore
# texture
b=cv2.imread(I+'parts-b.png').astype(np.float32)
src=[b[300:640,345:468],b[870:1180,548:678],b[950:1180,90:158]]
rng=np.random.default_rng(3)
T=512;acc=np.zeros((T,T,3),np.float32);ws=np.zeros((T,T,1),np.float32)
mean=np.mean([s.reshape(-1,3).mean(0) for s in src],0)
s2=[]
for s in src:
    s2.append(s-cv2.GaussianBlur(s,(0,0),22))
for _ in range(900):
    s=s2[rng.integers(2)];q=96
    y=rng.integers(0,s.shape[0]-q);x=rng.integers(0,s.shape[1]-q)
    t=s[y:y+q,x:x+q]
    if rng.random()<.5:t=t[:,::-1]
    g=np.outer(np.hanning(q),np.hanning(q))**3
    g=g[...,None].astype(np.float32)
    Y0,X0=rng.integers(0,T,2);iy=(np.arange(q)+Y0)%T;ix=(np.arange(q)+X0)%T
    k=np.ix_(iy,ix); 
    # winner-ish blending keeps grain contrast
    acc[k]=acc[k]*(1-g)+t*g; ws[k]+=g
tex=acc*1.15+mean
print('mean BGR',mean)
cv2.imwrite('out/tex.png',np.clip(tex,0,255))
tl=np.tile(tex,(h//T+1,w//T+1,1))[:h,:w]
meta={}
names=list(M)
for i,n in enumerate(names):
    m=M[n].astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3)))
    c,l,st,_=cv2.connectedComponentsWithStats(m);m=(l==1+np.argmax(st[1:,4])).astype(np.uint8)
    inv=(1-m).astype(np.uint8);c,l,st,_=cv2.connectedComponentsWithStats(inv)
    for j in range(1,c):
        if st[j,4]<900 and n!='fore': m[l==j]=1
    if n in('chest','pelvis','shin','thigh','upper'):
        m=(cv2.GaussianBlur(m.astype(np.float32),(0,0),9)>.5).astype(np.uint8)
    if n=='head':
        mm=(cv2.GaussianBlur(m.astype(np.float32),(0,0),9)>.5).astype(np.uint8); m=np.where(Y>250,mm,m).astype(np.uint8)
    if n in('foot','fore'):
        mm=(cv2.GaussianBlur(m.astype(np.float32),(0,0),6)>.5).astype(np.uint8); m=np.where((X<(440 if n=='foot' else 700)),mm,m).astype(np.uint8)
    al=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.5); al=np.clip((al-.5)*2.1+.5,0,1)
    t=np.roll(tl,(i*131,i*67),(0,1)).copy()
    d=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,5)
    rim=np.exp(-((d-1.6)/1.3)**2)[...,None]*16
    inner=np.exp(-d/9)[...,None]*-5
    t=t+rim*np.array([1.2,1,.8])+inner
    ys,xs=np.where(al>.01);x0,x1,y0,y1=xs.min()-2,xs.max()+3,ys.min()-2,ys.max()+3
    x0=max(x0,0);y0=max(y0,0);x1=min(x1,w);y1=min(y1,h)
    def save(col,suf):
        o=np.dstack([np.clip(col,0,255),al*255])[y0:y1,x0:x1].astype(np.uint8);cv2.imwrite(f'out/{n}{suf}.png',o)
    save(t,'')
    # far paper: powder blue
    lum=(t-mean); far=np.array([224,176,134],np.float32)+lum*1.15
    if n in('thigh','shin','foot','upper','fore'): save(far,'_f')
    meta[n]=dict(x=round(x0/K,2),y=round(y0/K,2),w=round((x1-x0)/K,2),h=round((y1-y0)/K,2))
meta={k:{a:float(b) for a,b in v.items()} for k,v in meta.items()}
json.dump(dict(parts=meta,pins=P),open('out/meta.json','w'));print(meta)
# pin
p=cv2.imread(I+'pin.png');gray=p.min(2)
Hh=p.shape[0];cy,cx,r=628,623,424
sz=96;crop=p[cy-440:cy+440,cx-440:cx+440]
crop=cv2.resize(crop,(sz,sz),interpolation=cv2.INTER_AREA).astype(np.float32)
yy,xx=np.mgrid[0:sz,0:sz];dd=np.hypot(xx-47.5,yy-47.5);al=np.clip(sz/2*(424/440)-.6-dd+.5,0,1)
crop=crop*0.94+12
cv2.imwrite('out/pin.png',np.dstack([np.clip(crop,0,255),al*255]).astype(np.uint8))
# contact sheet
sheet=np.full((1500,1900,3),(220,213,200),np.uint8);x=10;y=10;mh=0
for n in names:
    o=cv2.imread(f'out/{n}.png',-1);o=cv2.resize(o,None,fx=.8,fy=.8,interpolation=cv2.INTER_AREA)
    if x+o.shape[1]>1890:x=10;y+=mh+10;mh=0
    aa=o[...,3:]/255.;reg=sheet[y:y+o.shape[0],x:x+o.shape[1]];reg[:]=reg*(1-aa)+o[...,:3]*aa;x+=o.shape[1]+20;mh=max(mh,o.shape[0])
cv2.imwrite('out/sheet.png',sheet)
