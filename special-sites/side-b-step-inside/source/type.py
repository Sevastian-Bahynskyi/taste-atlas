from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
from fontTools.pens.boundsPen import BoundsPen
import math,glob,json,os,shutil
os.makedirs('licenses',exist_ok=True)
class Path(BasePen):
 def __init__(self,gs,warp):
  super().__init__(gs);self.warp=warp;self.d=''
 def dot(self,p):
  return (','.join(('%0.1f'%v).rstrip('0').rstrip('.') for v in self.warp(*p)))
 def _moveTo(self,p):
  self.d+='M'+self.dot(p)
 def _lineTo(self,p):
  a,b=self._getCurrentPoint()
  x,y=p
  n=max(1,int(math.hypot((a-x),(b-y))/55))
  self.d+='L'+' '.join(self.dot([a+(x-a)*j/n,b+(y-b)*j/n]) for j in range(1,n+1))
 def _curveToOne(self,p,q,r): self.d+='C'+self.dot(p)+' '+self.dot(q)+' '+self.dot(r)
 def _qCurveToOne(self,p,q):self.d+='Q'+self.dot(p)+' '+self.dot(q)
 def _closePath(self):self.d+='Z'
def font(name,content,w,h,track=0,mode=0,line=0,weight=400):
 path='node_modules/@fontsource/'+name+'/'
 ff=TTFont(glob.glob(path+'files/*-latin-'+str(weight)+'-normal.woff2')[0]); gs=ff.getGlyphSet()
 shutil.copy(path+'LICENSE','licenses/'+name+'.txt')
 glyphs=[gs[ff.getBestCmap()[ord(c)]] for c in content]
 left=1e6; right=0; bottom=1e6;top=0;positions=[]
 start=0
 for gl in glyphs:
  pp=BoundsPen(gs);gl.draw(pp);positions.append(start)
  if pp.bounds:
   x,y,X,Y=pp.bounds; left=min(left,x+start);right=max(right,X+start);bottom=min(bottom,y);top=max(top,Y)
  start+=gl.width + track*ff['head'].unitsPerEm/1000
 def warp(x,y):
  u=(x+off-left)/(right-left);v=1-(y-bottom)/(top-bottom)
  x=(u-.5)*w;y=(v+line-1)*h
  if mode==1:
   # flag
   y=y*(1-.07*math.sin(5.9*u-.4)) - 111*(u-.5) + 35*math.sin(6.88*u+0.1)
   return x-.128*y,y
  if mode==2:
   y=y*(1+.14*math.cos(6.28*u))+25*math.sin(6.28*u-.55)
   return x-.06*y,y
  if mode==3:
   y=y+98*(u-.5)**2-50
   return x+.25*(u-.5)*y,y
  if mode==4:return x-.05*y,y+h*.5-x*.094
  return x,y+h*.5
 pen=Path(gs,warp)
 for glyph,off in zip(glyphs,positions):glyph.draw(pen)
 return pen.d
tt={}
tt['logo']=font('shrikhand','Side B',166,52,-55,4)
for i,(family,words,tracking,height) in enumerate([('bowlby-one',['WILD','BLUE'],-47,194),('lilita-one',['LOW','TIDE'],-28,191),('ultra',['MOON','MILK'],-40,182)]):
 for k,tx in enumerate(words):
  tt[tx]=font(family,tx,560,height,tracking,i+1,k)
for idx,(where,when) in enumerate([('THE CRYSTAL ROOM','FRI   JUNE 14'),('SOUND HALL','SAT   SEPT 21'),('THE ORBIT','THU   MAR 06')]):
 tt['hall'+str(idx)]=font('barlow-condensed',where,305,47,5,weight=700)
 tt['date'+str(idx)]=font('barlow-condensed',when,232,47,5,weight=700)
 tt['city'+str(idx)]=font('barlow-condensed',['PORTLAND, OR    +   WITH SLOW ECHO    +    DOORS AT 7','SEATTLE, WA    +   WITH SUN ROOM   +    DOORS AT 8','BOISE, ID     +    WITH COOL HONEY    +    DOORS AT 7'][idx],605,24,80,weight=700)
json.dump(tt,open('type.json','w'))
shutil.copy('node_modules/@fontsource-variable/dm-sans/LICENSE','licenses/dm-sans.txt')
