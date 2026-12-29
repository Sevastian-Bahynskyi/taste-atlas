from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageOps
import numpy as np, math, random as r
from scipy import ndimage as ndi
from math import *
W,H=1200,1680
r.seed(28)
np.random.seed(2)
def blank(v=0,size=(W,H)):return Image.new('L',size,v)
def fontname(f):
 return {'a':'anton-latin-400-normal','h':'archivo-black-latin-400-normal','b':'bodoni-moda-latin-700-normal','c':'bodoni-moda-latin-500-normal','m':'space-mono-latin-700-normal'}[f]+'.ttf'
def text(im,t,x,y,w,h,f='a',v=255,gap=0,italic=0):
 font=ImageFont.truetype(fontname(f),230)
 temp=blank(size=(int(font.getlength(t)+len(t)*abs(gap)*2+400),600))
 d=ImageDraw.Draw(temp)
 tx=100
 for ch in t:
  d.text((tx,0),ch,font=font,fill=255)
  tx+=font.getlength(ch)+gap
 if italic:temp=temp.transform(temp.size,Image.Transform.AFFINE,(1,italic,-60,0,1,0),resample=Image.Resampling.BICUBIC)
 temp=temp.crop(temp.getbbox()).resize((w,h),Image.Resampling.LANCZOS)
 im.paste(v,(x,y,x+w,y+h),temp)
def pt(t):return (t.real,t.imag)
def ellipse(d,c,rx,ry,v=255):
 x,y=pt(c);d.ellipse([x-rx,y-ry,x+rx,y+ry],v)
def star(d,x,y,w,h,n,v=255):
 xy=[(x+cos(i*pi/n)*[w,w*.23][i%2],y+sin(i*pi/n)*[h,h*.23][i%2]) for i in range(2*n)]
 d.polygon(xy,v)
def bez(a,b,c,d):
 return lambda t:a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t**3
def curve(d,a,b,c,e,v=255,w=3,n=32):
 f=bez(a,b,c,e)
 d.line([pt(f(k/n)) for k in range(n+1)],v,w)
 return f
def pill(im,box,s,n=3,f='h',color=255):
 d=ImageDraw.Draw(im);x,y,X,Y=box
 d.rounded_rectangle(box,(Y-y)/2,outline=color,width=n)
 text(im,s,x+20,y+int(.25*(Y-y)),X-x-40,int(.5*(Y-y)),f,color)
def eye(im,x,y,s):
 d=ImageDraw.Draw(im)
 c=complex(x,y)
 for i in range(52):
  a=i*2*pi/52
  l=c+complex(cos(a),sin(a))*s*.9
  d.line((pt(l),pt(c+(l-c)*r.uniform(1,1.35))),0,r.randint(2,5))
 ellipse(d,c,s,s*.86,0)
 ellipse(d,c,s*.91,s*.73,255)
 ellipse(d,c,s*.86,s*.67,0)
 ellipse(d,c,s*.56,s*.61,255)
 ellipse(d,c,s*.46,s*.52,0)
 for i in range(100):
  a=i*2*pi/100
  l=complex(cos(a),sin(a))*s*.5
  d.line((pt(c+l*.66),pt(c+l*r.uniform(.8,1.15))),255,2)
 ellipse(d,c,s*.34,s*.4,255)
 ellipse(d,c-s*(.21+.21j),s*.13,s*.13,0)
 ellipse(d,c-s*(-.18+.26j),s*.055,s*.055,0)
def moth():
 # The shape of a single wing, repeated curved rows of scales
 m=blank()
 d=ImageDraw.Draw(m)
 for idx in [1,0]:
  if not idx:
   root=604+780j
   top=bez(root-100j,465+567j,380+355j,30+313j)
   def tip(f):
    return 30+313j+complex(68*f+166*f**4,605*f+53*sin(pi*f/2))+complex(-1,.4)*9*sin(f*19*pi)
   def spine(f):
    t=tip(f)
    return bez(root-1j*(1-f)*100,433+628j+f*309j,top(.78)+f*(140+620j)-12*sin(pi*f)*1j,t)
   cnt=16
  else:
   root=610+804j
   def tip(f):
    return 212+749j+complex(254*f-105*sin(f*pi),155*f+270*sin(f*pi*.84))+complex(-.8,1)*18*sin(f*17*pi)+137j*exp(-((f-.62)/.055)**2)
   def spine(f):
    return bez(root,root-146+35j+f*(75+50j),tip(f)*.84+root*.16-80j,tip(f))
   cnt=16
  def point(t,f):return spine(f)(t)
  def patch(t0,t1,f0,f1,v):
   d.polygon([pt(point(t,f)) for f in (f0,f1) for t in (np.linspace(t0,t1,80) if f==f0 else np.linspace(t1,t0,80))]+[pt(point(t0,f)) for f in np.linspace(f1,f0,80)],v)
  d.polygon([pt(point(t,0)) for t in np.linspace(0,1,100)]+[pt(tip(f)) for f in np.linspace(0,1,200)]+[pt(point(t,1)) for t in np.linspace(1,0,100)],255)
  for i in range(18000):
   t=r.random();f=r.random();q=point(t,f)
   if r.random()<.30 and t>.17:
    u=(t*29+sin(pi*f*2)+sin(f*13)*.5)
    col=0 if (.14<sin(u)<.9 or r.random()<.13) else 255
    l=point(t-.014*r.random(),f)
    d.line([pt(q),pt(l)],col,r.randint(1,3))
  for j in range(cnt):
   f0=j/cnt;f1=(j+1)/cnt
   for q in range(80):
    f=f0+(f1-f0)*r.uniform(.10,.90)
    t0=r.uniform(.01,.17)
    mx=sin(pi*((f-f0)*cnt))
    t1=t0+mx**.6*r.uniform(.13,.25)
    d.line([pt(point(t,f)) for t in np.linspace(t0,t1,9)],0,r.randint(1,3))
   for q in range(10):
    t0=.87+q*.012
    d.line([pt(point(t0+.025*sin(i/30*pi),f0+(f1-f0)*i/30)) for i in range(3,28)],0,3 if q%3 else 1)
   for i in range(25):
    a=r.uniform(.14,.86)
    f=f0+(f1-f0)*a
    t0=.7+.043*sin(pi*f*4)+.04*sin(a*pi)
    d.line((pt(point(t0,f)),pt(point(t0-r.random()*.15*sin(pi*a),f))),0,r.randint(2,5))
   for q in range(6):
    f=f0+(q/5-.5)*.022
    d.line([pt(point(t,f)) for t in np.linspace(.22,.96,100)],0 if q==1 else 255,2 if q==1 else 4)
  for i in range(490):
   f=r.random()
   t=r.uniform(.77,.87)
   s=r.uniform(1,4)
   ellipse(d,point(t,f),s,s,0)
  if idx:
   eye(m,355,1058,67)
  else:
   eye(m,299,640,123)
   for i in range(12):
    f=i*.0038
    d.line([pt(point(t,f)) for t in np.linspace(.03,1,100)],0 if i%2 else 255,2)
 # thorax
 for y in range(678,1075,40):
  x=67-((y-725)/56)**2
  ellipse(d,600+y*1j,x,x*.95,255)
  d.arc([600-x,y-x*.95,600+x,y+x*.95],90,180,0,width=3)
 for i in range(1600):
  a=r.uniform(0,pi*2);k=r.random()
  c=600+732j+k*complex(sin(a)*95,cos(a)*208)
  d.line([pt(c),pt(c+r.uniform(12,48)*complex(sin(a),cos(a)))],r.choice([0,255,255,255,255]),r.randint(1,5))
 ellipse(d,600+594j,48,61)
 ellipse(d,563+579j,17,27,0)
 ellipse(d,560+579j,12,23)
 for j in range(2):
  a=curve(d,586+580j,512+507j,532+387j,402+339j,255,7)
  for t in np.linspace(.09,.96,69):
   vec=(a(t+.003)-a(t))
   vec/=abs(vec)
   end=a(t)+vec*(.7+(-1)**j*1j)*sin(t*pi)*44
   d.line((pt(a(t)),pt(end)),255,3)
 m.paste(ImageOps.mirror(m.crop((0,0,600,H))),(600,0))
 return m
def noct():
 a=blank(255);b=blank();c=moth();d=ImageDraw.Draw(c)
 text(c,'NOCTURNE',22,19,1156,265,gap=-4)
 text(c,'MIDNIGHT FLIGHT',343,1300,514,42,'h',gap=-12)
 text(c,'WORLD TOUR    2026',346,1353,508,21,'m')
 text(c,'OCT 18',21,1451,343,147,gap=-5)
 text(c,'PORTLAND',393,1451,521,147,gap=-5)
 text(c,'OR',937,1451,238,147,'h',gap=-19)
 d.line((23,1426,1177,1426),255,5)
 text(c,'REVOLUTION HALL',24,1624,400,34,'h',gap=-9)
 text(c,'WITH GHOST SIGNAL',484,1624,362,34,'h',gap=-12)
 text(c,'DOORS AT 8PM',898,1624,279,34,'h',gap=-10)
 for dx in [-1,1]:
  star(d,600+dx*443,1300,102,72,8)
  for x,y,s in [(367,345,23),(497,1160,11),(523,1213,8),(463,445,12),(540,370,7),(410,1398,6),(540,492,17),(561,1120,12),(60,941,44),(58,1083,14),(89,1211,17),(112,1005,17),(220,1214,20)]:
   star(d,600+dx*abs(x-600),y,s*.86,s*1.25,4)
  db=ImageDraw.Draw(b)
  for sx,sy,rx,ry in [(301,640,114,100),(245,516,48,34),(355,1058,71,63)]:
   ellipse(db,600+dx*(600-sx)+1j*sy,rx,ry)
 # cream line work on wings
 db.ellipse((536,373,664,500),255)
 db.ellipse((568,349,661,459),0)
 for i in range(27):
  arc=8*i/26*pi
  sp=571-i*2.7
  db.arc((600-sp,829-476+i*2.3,600+sp,829+476-i*2.3),188,353,255,width=3)
 return [a,b,c],['#ffeae1','#d9ff14','#fffde8','#100d11']
def render(k):
 layers,palette=globals()[k]()
 arr=np.stack([np.asarray(a) for a in layers],-1)
 print(k,arr.shape)
 for i in range(3):
  chan=arr[:,:,i].astype(np.float32)
  # slight press wear and screen texture
  noise=np.random.randn(H,W)
  tex=ndi.gaussian_filter(noise,1.3)*.65+noise*.3
  chan[(tex>.758)&(chan>100)]=r.randint(45,180)
  arr[:,:,i]=chan.clip(0,255)
 Image.fromarray(np.concatenate([arr[:,:,i] for i in range(3)],axis=0)).save(k+'.webp',quality=93,method=4,lossless=False)
 im=Image.new('RGB',(W,H),palette[0])
 for i,p in enumerate(palette[1:]):
  im.paste(p,(0,0,W,H),Image.fromarray(arr[:,:,i]))
 im.resize((600,840),Image.Resampling.LANCZOS).save(k+'.png')
def velvet():
 # bilaterally fluted petals sweep around an offset heart
 img=blank()
 d=ImageDraw.Draw(img)
 for i in range(52):
  theta=i*2.39996323
  fact=(1-i/52)**.66
  axis=complex(cos(theta),sin(theta))
  perp=axis*1j
  center=600+778j
  phase=3.823*i
  for t in np.linspace(1,.03,270):
   rad=608*fact*t
   half=289*(.12+fact*.88)*np.power(sin(t*pi*.96),.59)*t**.52
   cx=center+axis*rad+perp*sqrt(t)*93*fact
   k=half*.18*sin(t*4.6)
   xy=[]
   for u in np.linspace(-1,1,80):
    q=cx+perp*(u*half+k)+axis*58*(sin(phase+u*7)*.34+u*u*1)*fact*sqrt(t)
    xy.append(pt(q))
   for j in range(len(xy)-1):
    u=-1+2*j/(len(xy)-1)
    ridge=sin(1.63+u*2+t*1.72+sin(phase))
    gloss=max(0,ridge)**6
    interior=sin(t*pi*.76)**1.17*max(0,(1-u*u))**.35
    root=.28*(t-.5)
    v=interior*(.61+gloss*.43+root+.12*cos(phase*1.15)+sin(u*26+phase)*.056+sin(u*74+phase)*.046+sin(u*202)*.03)
    v=v+.2*exp(-((u-.39*sin(t*4+phase))/.042)**2)+.9*exp(-((t-.97)/.012)**2)
    d.line([xy[j],xy[j+1]],int(max(0,min(255,255*v))),6)
 for i in range(600):
  a=i*2.399963
  pos=complex(cos(a),sin(a))*sqrt(i/600)*96
  pos+=600+778j
  ellipse(d,pos,7,9,38)
  ellipse(d,pos-3j,4,5,r.randint(110,255))
 x,y=np.meshgrid(np.arange(W),np.arange(H))
 z=np.array(img,dtype=float)/255
 z=ndi.gaussian_filter(z,1.3)
 tint=.5+(.25*np.sin(.39*x+.91*y)+.25*np.sin(.91*x-.39*y))
 c=Image.fromarray(((tint*.51+.49*np.random.rand(H,W)**.5)>(z*1.12+.125)).astype('uint8')*255)
 a=blank(255);b=blank()
 # Riso rose
 db=ImageDraw.Draw(b)
 c=Image.fromarray((np.array(c)*(z>.007)).astype('uint8'))
 v=z*(.77+.23*np.random.rand(H,W))
 b=Image.fromarray(((v*1.05-.23)>tint*.38).astype('uint8')*255)
 db=ImageDraw.Draw(b)
 for i in range(4):
  x=55 if i%2==0 else 1145;y=365 if i<2 else 1250
  star(db,x,y,44,58,8,255)
 # title and footer
 for t,x,y,w,h in [('Velvet',16,4,1148,298),('Crush',29,1231,1128,310)]:
  temp=blank()
  text(temp,t,x,y,w,h,'c',255,gap=-14,italic=.22)
  c.paste(0,(0,0,W,H),temp.filter(ImageFilter.MaxFilter(13)))
  a.paste(255,(0,0,W,H),temp.filter(ImageFilter.MaxFilter(13)))
  b.paste(0,(0,0,W,H),temp.filter(ImageFilter.MaxFilter(13)))
  c.paste(255,(0,0,W,H),temp)
 d=ImageDraw.Draw(c)
 d.line((27,1575,1173,1575),255,4)
 text(c,'04.12.26',26,1596,254,64,'b',gap=-4)
 text(c,'THE WONDER BALLROOM',316,1605,541,40,'h',gap=-8)
 text(c,'FALL TOUR',897,1597,271,53,'b',gap=-10)
 for i,(l,x,w) in enumerate([]):
  text(c,l,x,1126,w,35,'m')
 return [a,b,c],['#ffeae1','#ff71b8','#ffcae5','#5e0422']
def knot():
 # lit trefoil tube
 img=blank()
 d=ImageDraw.Draw(img)
 points=[]
 N=1350
 for i in range(N):
  t=i*2*pi/N
  x=(2+.86*cos(3*t))*sin(t*2)
  y=(2+.86*cos(3*t))*cos(t*2)
  z=sin(t*3)*1.13
  x1=x*cos(.3)-z*sin(.3)
  z=x*sin(.3)+z*cos(.3)
  points.append([600+x1*175,846-y*175,z*175])
 points=np.array(points)
 perp=np.roll(points, -1,axis=0)-np.roll(points,1,axis=0)
 perp/=np.linalg.norm(perp,axis=1)[:,None]
 normal=np.cross(perp,np.array([0,0,1.]))
 normal/=np.linalg.norm(normal,axis=1)[:,None]
 binormal=np.cross(normal,perp)
 a=np.linspace(0,pi,179)
 uv=np.cos(a)[None,:,None]*normal[:,None,:]+np.sin(a)[None,:,None]*binormal[:,None,:]
 faces=uv*150+points[:,None,:]
 f=np.stack([faces,np.roll(faces,1,axis=0),np.roll(np.roll(faces,1,axis=0),1,axis=1),np.roll(faces,1,axis=1)],-2)[:,1:,:,:].reshape(-1,4,3)
 n=(uv[:,1:,:]+uv[:,:-1,:])*.5
 def dot(x,y,z):
  return (n[:,:,0]*x+n[:,:,1]*y+n[:,:,2]*z)/sqrt(x*x+y*y+z*z)
 def highlight(x,y,z,w):
  return (np.clip(dot(x,y,z),0,1)**w)
 v=np.clip(.09+dot(-1,-1,.3)*.52+highlight(-1,-1,1.4,64)*1.36+highlight(.4,.1,.25,13)*.86+highlight(-.3,.5,.5,20)*.69+highlight(.1,-1,.1,10)*.32+.25*(1-n[:,:,2])**2,0,1)
 v=v+.26*(np.cos(n[:,:,1]*18+n[:,:,2]*6)+np.sin(n[:,:,2]*24))+.17
 groove=(np.arange(N)[:,None]%10<2)
 v=np.clip(v-np.array(groove)*.28,.001,1)
 z=np.mean(f[:,:,2],axis=1)
 ix=np.argsort(z)
 c=blank()
 dd=ImageDraw.Draw(c)
 v=v.flatten()
 for i in ix:
  val=int(2+v[i]*253)
  dd.polygon([(x,y) for x,y,z in f[i]],val)
 return c
def static():
 img=knot()
 x,y=np.meshgrid(np.arange(W),np.arange(H))
 z=np.array(img,dtype=float)/255
 dots=.5+(.25*np.sin(.39*x+.97*y)+.25*np.sin(.97*x-.39*y))
 a=blank(255)
 b=blank()
 c=blank()
 d=ImageDraw.Draw(b)
 # customized display lettering
 for i in range(13):
  t=i/12
  d.ellipse((118+322*t,428-116*t,1082-322*t,1247+116*t),outline=255,width=6)
 for y in [22,1238]:
  text(b,'STATIC',26,y,1148,417,'h',gap=-22,italic=.135)
 for x,y,w,h,l in [(35,454,158,52,'10.23'),(1020,455,139,52,'2026')]:
  text(b,l,x,y,w,h,'h',gap=-10)
 db=ImageDraw.Draw(b)
 for i in range(10):
  star(db,57,531+i*71,30,31,4)
  star(db,1143,531+i*71,30,31,4)
 inside=z>0
 cover=ndi.binary_dilation(inside,iterations=6)
 b.paste(0,(0,0,W,H),Image.fromarray(cover))
 b.paste(255,(0,0,W,H),Image.fromarray((inside & (z*1.8-1>dots*.68))))
 c.paste(255,(0,0,W,H),Image.fromarray((inside & (z*1.36<dots*.86))))
 return [a,b,c],['#ffeae1','#3148ff','#e1efec','#101018']
import sys
for name in sys.argv[1:]:render(name)
