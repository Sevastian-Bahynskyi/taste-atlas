import sys,numpy as np,cv2
from PIL import Image
sys.argv=['x',sys.argv[1],sys.argv[2]]
src=open('prep.py').read().split("hb=load('hill-b.png')")[0]; exec(src)
a=np.asarray(Image.open(f'{R}/images/hill-a.png').convert('RGB')); y0,y1=620,940
c=a[y0:y1].copy(); h,w=c.shape[:2]
# where the near meadow begins, read off the painting
line=np.interp(np.arange(w),[0,150,330,520,720,860,980,1150,1290,1536],[752,740,729,725,731,742,772,790,800,790])-y0
yy=np.arange(h)[:,None]*np.ones((1,w))
m=np.full((h,w),cv2.GC_BGD,np.uint8); m[yy>line]=cv2.GC_PR_FGD; m[yy>line+26]=cv2.GC_FGD
box=np.zeros((h,w),bool); box[640-y0:830-y0,1140:]=True
m[box&(yy<=line+26)]=cv2.GC_PR_BGD
hsv=cv2.cvtColor(c,cv2.COLOR_RGB2HSV); dark=hsv[...,2]<118
m[box&dark&(yy<=line+26)]=cv2.GC_PR_FGD
poly=np.array([[1296,790],[1296,748],[1345,703],[1468,703],[1510,752],[1510,790]])-[0,y0]; f=np.zeros((h,w),np.uint8); cv2.fillPoly(f,[poly],1); m[f>0]=cv2.GC_FGD
m[674-y0:704-y0,1341:1360]=cv2.GC_FGD
m[box&(yy<648-y0)&(np.arange(w)<1400)[None]]=cv2.GC_BGD
bg=np.zeros((1,65));fg=np.zeros((1,65)); cv2.grabCut(cv2.cvtColor(c,cv2.COLOR_RGB2BGR),m,None,bg,fg,6,cv2.GC_INIT_WITH_MASK)
al=((m==1)|(m==3)).astype(np.uint8)
left=np.arange(w)<970; al[:,left]=(yy>line)[:,left]
n,lab,st,_=cv2.connectedComponentsWithStats(al); k=1+np.argmax(st[1:,4]); al=(lab==k).astype(np.uint8)
al=cv2.morphologyEx(al,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
A=cv2.GaussianBlur(al.astype(np.float32),(0,0),.8)
fade=np.clip((h-1-yy)/95,0,1); fade=fade*fade*(3-2*fade); A=A*fade
W3=winter(load('hill-a.png'),.42)[y0:y1]
for q,p in (('s',c.astype(np.float32)/255),('w',W3)):
    Image.fromarray((np.dstack([p,A])*255+.5).astype(np.uint8),'RGBA').save(f'{O}/house-{q}.webp',quality=80,method=6)
o=Image.new('RGB',(w,h*2),(188,214,233))
for i,q in enumerate('ws'):
    im=Image.open(f'{O}/house-{q}.webp'); o.paste(im,(0,h*i),im)
o.save('p.png')
