from math import *
import random
r=random.Random(343)
k="#17161a"; c="#ffedc4"; o="#ff502e"
def line(s):
 global a
 a+=s
def start(col,w=600,h=850):
 global a
 a=f'<svg xmlns="http://www.w3.org/2000/svg" width="{w*2}" height="{h*2}" viewBox="0 0 {w} {h}"><rect fill="{col}" width="{w}" height="{h}"/>'
def save(name):
 open(name+'.svg','w').write(a+'</svg>')
def p(d,f=k,b='none',s=1):
 line(f'<path d="{d}" fill="{f}" stroke="{b}" stroke-width="{s}" stroke-linecap="round" stroke-linejoin="round"/>')
def e(x,y,w,h,f=k,s=0,b=k):
 line(f'<ellipse cx="{x}" cy="{y}" rx="{w}" ry="{h}" fill="{f}" stroke="{b}" stroke-width="{s}"/>')
def g(x,y,t=0,w=1,h=None):
 line(f'<g transform="translate({x} {y}) rotate({t}) scale({w} {h or w})">')
def end():
 line('</g>')
def star(x,y,w,col=c,h=1.28):
 g(x,y,0,w,h*w)
 p('M-1 0Q0 -.05 0 -1Q.08 -.1 1 0Q.06 .09 0 1Q-.06 .07 -1 0',col)
 end()
def txt(x,y,l,h,s,col=k,font='Anton',spacing=0):
 line(f'<text x="{x}" y="{y}" font-family="{font}" font-size="{h/.86}" fill="{col}" lengthAdjust="spacingAndGlyphs" textLength="{l}" letter-spacing="{spacing}">{s}</text>')
start(o)
txt(20,179,560,171,'NIGHT SWIM',k,'Lilita',-2)
# tail
p('M416 406C548 340 402 239 471 214C535 190 631 307 509 432L449 508Z')
p('M482 218 Q503 217 510 230Q494 223 482 218M525 245Q568 299 519 368Q562 289 525 245',o)
e(117,317,76,76,c)
star(201,249,21,k)
star(43,220,10,k)
star(48,414,21)
star(416,263,18)
star(293,242,9)
star(254,288,23,k)
star(563,409,21)
for x,y in [(67,234),(208,289),(181,223),(377,257),(267,230),(35,379),(550,369),(562,449),(324,272)]:
 e(x,y,4,4,c)
# water
for x,y,w in [(72,530,61),(153,566,136),(475,490,93),(358,578,158),(496,559,83),(512,620,74),(39,687,19),(278,702,89),(529,667,54),(82,611,57),(179,626,24)]:
 g(x,y,0,w,5)
 p('M-1 0 Q-.6 -1 -.16 -.45 Q0 -1 1 0 Q.75 .5 .25 .34 Q-.3 1 -1 0',k)
 end()
# body
p('M143 544 Q247 271 363 295 C460 301 522 423 523 501 Q520 526 472 531 L550 537 Q516 548 405 546L368 553Q216 561 143 544')
p('M330 321Q392 275 460 367 Q388 302 330 321M504 476Q503 441 485 415Q494 446 504 476M344 337Q387 302 422 346Q382 314 344 337',o)
# paw bent
p('M317 432Q449 396 450 493Q451 559 362 583C348 593 318 621 279 622C220 627 213 572 256 553L320 519',k,o,6)
p('M262 614 Q235 603 268 568Q242 602 262 614M293 617Q275 602 302 571Q285 604 293 617',o)
# face
g(201,458,-13)
p('M-119 9Q-152 -42 -118 -161Q-84 -146 -40 -86 Q-7 -91 38 -83 Q98 -144 129 -143 Q140 -61 118 -16 C146 116 -120 145 -119 9',k,o,5)
p('M-119 9Q-152 -42 -118 -161Q-84 -146 -40 -86 Q-7 -91 38 -83 Q98 -144 129 -143 Q140 -61 118 -16 C146 116 -120 145 -119 9')
p('M-111 -136Q-89 -116 -75 -81Q-104 -80 -121 -46 Q-124 -89 -111 -136 M113 -120Q123 -80 109 -50Q95 -68 67 -81Q94 -112 113 -120',o)
for x,t in [(-55,18),(43,-20)]:
 g(x,-9,t)
 p('M-43 0 Q-8 -54 42 -6 Q13 52 -43 0',c)
 e(-6,0,13,22)
 e(-9,-7,4,5,c)
 end()
p('M-21 25Q-10 21 5 26L-8 39Z',o)
p('M-7 35 Q-6 63 -33 57 M-7 35 Q-8 58 16 53','none',o,4)
for i in [-1,1]:
 g(-4,30,0,i,1)
 for z in range(3):
  p(f'M{48-6*z} {3+7*z}Q{104+5*z} {-16+13*z} {169-z*3} {-7+28*z}Q{102} {-12+14*z} {48-6*z} {6+7*z}', c)
 end()
end()
# fish
g(365,667,-7)
p('M-106 -24Q-45 -12 -140 -55 Q-65 -74 -26 -37 Q21 -61 57 -62L44 -36 Q96 -33 131 10Q86 50 -11 31L-8 50 Q-56 46 -46 18Q-79 -1 -131 36Q-131 1 -106 -24',c)
e(90,1,11,11)
p('M56 -27Q37 0 61 24Q26 2 56 -27M33 8Q18 7 -14 -18Q-6 12 33 8')
for i in range(5):
 for j in range(2):
  g(13-i*16,-21+28*j)
  p('M0 0Q-9 5 0 11Q-16 5 0 0')
  end()
end()
for x,y,v in [(530,631,7),(548,598,11),(125,642,9),(89,652,12)]:e(x,y,v,v,'none',4,c)
star(142,688,17)
txt(23,785,554,52,'REVOLUTION HALL')
txt(23,827,554,25,'MAY  16    ✦    PORTLAND, OR    ✦    8 PM',k,'Heavy')
save('swim')
b='#213acc'; m='#ffbcd1'
start(b)
# concentric rose
for i in range(25):
 radius=330-10*i
 line('<path fill="'+(m if i%2==0 else b)+'" d="M'+' '.join(f'{300+radius*cos(t*.01)*(.95+.22*sin(t*.06+i*.29)):.1f} {415+radius*sin(t*.01)*(.69+.16*sin(t*.06+i*.29)):.1f}' for t in range(630))+'Z"/>')
e(300,415,135,135,m)
for t in range(36):
 a1=pi*t/18
 g(300+80*cos(a1),415+80*sin(a1),t*10)
 p('M0 0 L50 -5 L8 11Z',b)
 end()
e(300,415,93,93,b)
p('M213 415 Q298 305 387 415 Q298 525 213 415',m)
e(300,415,55,55,b)
star(300,415,38,m)
for x,y,s in [(44,81,18),(550,86,24),(69,711,10),(535,721,17),(235,802,10)]:star(x,y,s,m)
txt(89,172,431,128,'Soft',m,'Bodoni',-4)
txt(24,777,552,136,'Static',m,'Bodoni',-6)
txt(24,827,552,25,'JUL  2     ◆    THE  GET  DOWN    ◆    PDX',m,'Heavy')
save('soft')
y='#ffde3d'; t='#ff6b99'
start(y)
for x in range(0,601,150):
 for j in [248,397,546,695]:
  g(x,j,21)
  for s in range(8):
   g(0,0,s*45)
   e(44,0,42,18,t)
   end()
  e(0,0,26,26,y)
  end()
txt(22,145,556,126,'HONEY',k,'Fraunces',-5)
txt(103,264,394,117,'BUZZ',k,'Fraunces',-5)
# moth
for s in [-1,1]:
 g(300,485,0,s,1)
 p('M0 0Q126 -222 282 -189Q284 -40 149 40C257 73 183 211 115 205Q20 185 0 42Z')
 p('M29 -23 Q139 -191 254 -171 Q166 -175 29 -23 M34 19Q191 10 238 -111Q184 2 34 19M33 54 Q157 45 169 105 Q138 54 33 54 M41 69Q79 169 129 178Q69 188 41 69M140 -113Q222 -163 257 -154 Q251 -109 212 -70L224 -119Z',y)
 e(123,-56,49,49,y)
 e(123,-56,38,38)
 star(123,-56,35,t)
 e(112,114,35,35,y)
 e(112,114,22,22,t)
 for m1 in range(6):
  e(71+m1*16,36-2*m1,5,5,y)
 p('M6 -46Q24 -176 153 -185Q37 -182 6 -46')
 e(148,-185,15,7)
 end()
e(300,516,34,120)
e(300,441,24,24)
for i in range(5):p(f'M271 {498+i*23}q28 25 58 0q-20 40 -58 0', y)
txt(25,803,550,70,'THE ALADDIN • AUG 11')
txt(25,831,550,17,'PORTLAND   //   WITH   SPECIAL   GUESTS',k,'Heavy')
save('honey')
start('#f6f2e7',800,355)
txt(11,290,757,276,'Side B',k,'Fraunces',-19)
save('logo')
