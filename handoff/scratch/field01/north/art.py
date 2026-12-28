import sys
sys.path.insert(0,'./vendor')
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import cairosvg,io
import numpy as np
from PIL import Image,ImageFilter
from scipy.ndimage import map_coordinates, gaussian_filter
import random as r
from math import *
r.seed(7)
np.random.seed(42)
def font(name):
 return TTFont(f'node_modules/@fontsource/{name}/files/{name}-latin-400-normal.woff2')
a=font('anton');b=font('shrikhand');c=font('archivo-black');d=font('bowlby-one-sc')
def txt(name,x,y,w,h,F=a,space=0,fun=lambda t:0):
 S=F.getGlyphSet()
 gl=[S[F.getBestCmap()[ord(g)]] for g in name]
 p=SVGPathPen(S,ntos=lambda x:str(round(x,1)))
 H=F['OS/2'].sCapHeight;W=sum(g.width+space for g in gl)-space
 pos=0
 for g in gl:
  dx=(pos+g.width/2)/W
  g.draw(TransformPen(p,(w/W,0,0,-h/H,x+pos*w/W,y+h+fun(dx))))
  pos+=g.width+space
 return p.getCommands()
def path(d,f,s='none',sw=1):
 return f'<path fill="{f}" d="{d}" stroke="{s}" stroke-width="{sw}" stroke-linejoin="round"/>'
def circle(x,y,r,f,s='none',sw=1):
 return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}" stroke="{s}" stroke-width="{sw}"/>'
def star(x,y,r,f,points=4,b=.24):
 return path('M'+' '.join(f'{x+sin(pi*i/points)*r*([1,b][i%2])} {y+cos(pi*i/points)*r*([1,b][i%2])}' for i in range(points*2))+'Z',f)
def group(ds,t):
 return f'<g transform="{t}">{ds}</g>'
def fields(h,w,k):
 return np.asarray(Image.fromarray(np.random.randn(h//k,w//k).astype('f')).resize((w,h),Image.Resampling.BICUBIC))
def save(ds,bg,name,width=600,height=900,q=2):
 data=cairosvg.svg2png(bytestring=f'<svg xmlns="http://www.w3.org/2000/svg" width="{width*q}" height="{height*q}" viewBox="0 0 {width} {height}"><rect width="100%" height="100%" fill="{bg}"/>{ds}</svg>'.encode())
 arr=np.array(Image.open(io.BytesIO(data))).astype('f')
 h,w=arr.shape[:2]
 yy,xx=np.indices((h,w))
 coords=[v+fields(h,w,12)*.55+fields(h,w,3)*.51+fields(h,w,1)*.49 for v in [yy,xx]]
 for ch in range(arr.shape[2]):
  arr[:,:,ch]=map_coordinates(arr[:,:,ch],coords,order=1,mode='nearest')
 grain=fields(h,w,1)*7+fields(h,w,3)*5+fields(h,w,8)*2+fields(h,w,28)*2
 m=fields(h,w,7)*.55+fields(h,w,2)*.7+fields(h,w,1)*.47+fields(h,w,20)*.4+fields(h,w,53)*.31
 arr+=grain[...,None]
 arr+=(235-arr)*np.clip((m-1.94)*.85,0,1)[...,None]
 im=Image.fromarray(np.uint8(arr.clip(0,255)))
 im.save(name+'.webp',quality=84)
 im.thumbnail((600,900));im.save(name+'.png')
K='#19171a';W='#ffe9b7';R='#fa441d'
def panther():
 s=path(txt('THE',237,25,126,37,c,20),K)
 s+=path('M18 72L226 36V54Z M582 72L374 36V54Z',K)
 D=txt('HOWLERS',16,72,568,146,a,-3,lambda x:247*(x-.5)**2)
 for j in range(13,0,-2):
  s+=group(path(D,K,K,7),f'translate({j*.33} {j})')
 s+=path(D,W,K,4)
 for t in ['','translate(600 0) scale(-1 1)']:
  s+=group(path('M34 311L132 294 56 455 117 430 17 645 57 486 12 504Z',K)+path('M36 304L124 287 47 448 108 423 24 605 65 471 7 493Z',W),t)
  s+=group(star(86,679,43,K,4,.3)+star(53,729,15,K)+star(129,594,15,W)+star(162,712,12,W),t)
 # head
 s+=path('M220 303C170 191 80 265 143 380L115 373 132 406 102 421 133 428 90 534 131 528 106 568 155 557 152 606 189 583 172 642 212 627C207 692 257 774 347 749 439 760 438 672 417 641L413 580C508 581 526 472 462 423L474 396 447 392 465 363 438 363C483 262 415 214 362 291Q288 254 220 303Z',K,K,4)
 s+=path('M162 361C120 261 181 246 204 315Q166 297 172 343L158 320Z M381 299Q448 218 428 342L417 318 406 352 401 307Z',R)
 s+=path('M143 292Q148 272 171 277Q160 266 143 292M397 279Q437 239 436 301Q429 265 397 279M198 360Q244 286 311 293L278 301 300 308 262 311 272 315Q230 319 198 360 M153 452L200 423 163 461 178 457 134 508 162 458Z',W)
 # eyebrows and eyes
 s+=path('M191 383Q245 297 330 420C277 386 215 354 191 383M356 408Q383 336 411 356L397 357Z',R)
 s+=path('M205 385Q253 379 318 429L286 422Q235 433 228 393Z M368 422Q403 368 427 378L410 392Q411 416 380 416Z',W)
 s+=path('M262 389L272 393 269 421Z M389 389L397 390 392 414Z',K)
 # mouth
 s+=path('M245 509C226 553 264 583 262 636 270 725 393 708 391 644Q375 556 416 519Q373 535 339 489Q283 531 245 509Z',R)
 s+=path('M253 526Q287 561 280 601C266 702 395 693 368 630Q367 582 401 527L344 508Z',K)
 s+=path('M309 677C259 594 355 617 322 559Q367 570 379 668Z',R)
 s+=path('M253 538Q284 538 292 557L295 533 312 553 315 524 332 547 343 522 354 546 365 523 374 551 397 529 379 560 361 563 332 555 300 564Z',W,K,3)
 s+=path('M251 514Q254 581 303 618L283 520Z M408 514Q403 569 363 601L378 519Z',W,K,4)
 s+=path('M281 646L300 654 320 680 329 661 341 674 353 654 363 663 372 638 388 650Q368 707 287 674Z M261 620Q248 658 299 688Z M402 605L378 678Q420 646 402 605Z',W,K,3)
 s+=path('M182 490C187 423 281 408 340 471C389 421 466 410 459 490C461 531 397 561 348 507C296 588 177 553 182 490Z',K)
 s+=path('M194 487 Q205 416 307 459 Q222 438 194 487M223 529 Q279 561 344 485 Q320 563 223 529M353 482Q388 545 449 508Q401 561 353 482',W)
 s+=path('M296 448Q308 423 337 439Q388 415 399 455Q372 444 345 488Q331 455 296 448',R)
 s+=path('M310 445L331 449 340 463Z M382 440L362 448 352 469Z',K)
 for t in ['','translate(690 0) scale(-1 1)']:
  s+=group(path('M249 483Q170 441 104 466Q183 451 249 483M264 497Q169 464 81 520Q172 478 264 497M267 512Q187 496 123 578Q200 503 267 512',W)
   +''.join(circle(x,y,3.8,W) for x,y in [(264,470),(280,483),(286,465),(307,481),(298,499)]),t)
 s+=path('M273 700Q329 731 393 685L376 709 344 718 359 725 318 722 327 728Z',W)
 s+=path(txt('THE EMPTY BOTTLE',19,778,562,62,a,20),K)
 s+=path(txt('FRIDAY   MAY 16    •    CHICAGO, IL    •    8 PM',22,857,556,22,c),K)
 save(s,R,'howlers')
if '1' in sys.argv:panther()
def moon():
 N='#142358';B='#629ded';I='#fff5cf'
 s=''
 s+=path(txt('A N   E V E N I N G   W I T H',150,27,300,16,c),N)
 j=txt('Luna Veil',18,61,561,120,b,-32,lambda t:70*(t-.5)**2)
 for i in range(12,1,-2):s+=group(path(j,N,N,6),f'translate(0 {i})')
 s+=path(j,I,N,3)
 for i in range(170):
  x=r.randrange(590);y=r.randrange(225,540)
  s+=star(x,y,r.uniform(1,6),I)
 for x,y,z in [(51,282,29),(531,311,45),(115,245,21),(123,353,34),(464,234,25),(251,220,10),(58,391,12)]:
  s+=star(x,y,z,I)+star(x,y,z*.45,I,4,.27).replace('<path',f'<path transform="rotate(45 {x} {y})"')
 s+=circle(300,392,155,I)
 for i in range(3):s+=circle(300,392,164+i*6,'none',I,1.3)
 for i in range(140):
  y=r.randint(370,483)
  x=r.randint(0,600)
  s+=path('M%d %d q62 -4 %d 0Z'%(x-80,y,r.randint(50,200)),I)
 # fractal mountain range
 def fract(x,y,u,v,amp):
  if u-x<2:return [(x,y)]
  w=(x+u)/2;z=(y+v)/2+r.uniform(-1,1)*amp
  return fract(x,y,w,z,amp*.63)+fract(w,z,u,v,amp*.63)
 def line(points):
  return 'M'+' '.join('%.1f,%.1f'%v for v in points)
 def ridge(pts,col):
  q=sum([fract(x,y,u,v,(u-x)*.21) for (x,y),(u,v) in zip(pts,pts[1:])],[])
  return path(line(q)+'L605 686H-5Z',col)
 s+=ridge([(-5,404),(70,461),(112,438),(142,455),(236,397),(254,420),(309,331),(348,400),(368,388),(439,482),(518,425),(624,459)],N)
 for x,y,l in [(233,400,80),(307,337,155),(366,393,115),(111,442,56),(518,425,66)]:
  for i in range(80):
   u=x-r.random()*l*.85;v=y+1.23*(x-u)+r.uniform(0,l*.24)
   s+=path(line(fract(u,v,u+r.uniform(1,11),v-10,4)+[(u+r.uniform(-32,14),v+r.uniform(5,74))])+'Z',I if i%3 else B)
   s+=path(line([(x+5+abs(u-x)*.5,v),(x+18+abs(u-x)*.45,v+22),(x+35+abs(u-x)*.6,v+49)])+'Z',B if i%3 else N)
 for j in range(41):
  for i in range(91):
   s+=circle(i*7+(j%2)*3.5,454+j*5,j*.142,B)
 s+=ridge([(-12,465),(155,527),(268,611),(359,577),(462,503),(602,441)],N)
 s+=path('M0 614H600V790H0Z',B)
 for i in range(450):
  x=r.uniform(0,600);y=r.uniform(618,771)
  s+=path(f'M{x-41} {y} l{r.uniform(6,123)} -1 -26 {r.uniform(1,4)}Z',I if abs(x-300)<r.uniform(10,110) else N)
 def tree(x,y,h):
  t=path(f'M{x} {y-h}l{-h*.025} {h}h{.05*h}Z',N)
  for i in range(60):
   q=r.uniform(.09,.92);f=x+r.uniform(.06,.24)*q*h*r.choice([-1,1])
   t+=path(line([(x,y-(1-q)*h),(f,y-(1-q)*h+.08*h),(x,y-(1-q)*h+h*.055)])+'Z',N)
  return t
 for i in range(60):
  x=r.choice([0,600]);w=r.uniform(-200,200)
  s+=tree(x+w,719-abs(w)*.36,(213-abs(w))*r.uniform(.35,1.45))
 s+=tree(44,715,346)+tree(553,692,352)+tree(125,712,220)+tree(481,688,230)
 s+=ridge([(-5,619),(185,701),(278,726),(397,674),(607,614)],N)
 s+=path('M0 685H600V900H0Z',N)
 s+=star(300,707,33,I)
 s+=path(txt('The Salt Shed',57,744,486,65,b),I)+path(txt('JUNE 21     •     CHICAGO, IL     •     7 PM',60,842,480,22,c),I)
 save(s,B,'luna')
if '2' in sys.argv:moon()
def daisy():
 P='#ffa6c7';K='#19171b';W='#fff7e2'
 s=''
 s+=group(path(txt('STATIC',40,45,539,126,c,-100),K)+path(txt('BLOOM',40,175,544,119,c,-100),K),'translate(24 -2) skewX(-9) rotate(-6 300 150)')
 x=300;y=526
 s+=circle(x,y,130,K)
 for i in range(13):
  t=path('M-16 -84 C-150 -235 81 -318 53 -180 Q53 -156 10 -74Z',K,P,3)
  for j in range(21):
   k=r.uniform(-46,44)
   t+=path(f'M{k*.5} {-r.uniform(75,169)} Q{k*.92} -185 {k*.86+8} {-r.uniform(175,223)}Q{k*.96+4} -190 {k*.5} -120',P)
  s+=group(t,f'translate({x} {y}) rotate({(i-.75)*360/13}) scale(1 {r.uniform(.9,1.015)})')
 s+=circle(x,y,122,K)
 s+=circle(x,y,108,P)
 s+=path('M198 534Q278 410 399 533Q300 630 198 534',W,K,6)
 s+=circle(300,528,49,K)
 for j in range(82):
  s+=group(path(f'M0 -45L3 -42 2 {-r.randrange(15,41)}',P),f'translate(300 528) rotate({j*360/82})')
 s+=circle(300,528,28,K)+circle(282,507,13,W)+circle(322,537,6,W)
 s+=path('M208 511Q302 390 390 511Q296 419 208 511M246 575Q300 601 355 574Q294 618 246 575',K)
 for x,y,z in [(76,389,45),(536,352,62),(61,702,49),(497,714,42),(541,669,18),(112,731,22),(552,412,16),(40,442,22)]:
  s+=star(x,y,z,K,5,.36)
 s+=path(txt('METRO',17,777,323,96,a),K)+path(txt('AUG. 09',357,779,222,58,c,-69),K)+path(txt('CHICAGO    /    8PM',358,848,222,24,c,-23),K)
 save(s,P,'bloom')
if '3' in sys.argv:daisy()
if '4' in sys.argv:
 logo=group(path(txt('Side B',0,12,249,61,b,-51),'#171615'),'rotate(-6 125 43)')
 open('word.svg','w').write(f'<svg viewBox="-4 -9 266 106" xmlns="http://www.w3.org/2000/svg">{logo}</svg>')
 save(path(txt('GIG POSTERS',0,8,965,158,a,-15),'#11100f'),'#ffffff','head',968,174)
 z=Image.open('head.webp').convert('L')
 z=Image.fromarray(np.uint8(np.clip((np.asarray(z).astype('f')-33)*1.3,0,255)));z.save('head.webp',quality=84)
 z=fields(500,500,1)*18+fields(500,500,2)*4+fields(500,500,7)*3
 z+=fields(500,500,18)*1.5
 Image.fromarray(np.uint8(np.clip(z+128,0,255))).save('grain.png')
