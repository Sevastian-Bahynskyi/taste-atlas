from math import *
import base64
s=open('page').read()
s=s.replace('%logo%',open('word.svg').read())
def data(src):
 return 'data:'+('font/woff2' if src.endswith('woff2') else 'image/'+src.split('.')[-1])+';base64,'+base64.b64encode(open(src,'rb').read()).decode()
prints=''
for title,name,inks,alt in [('The Howlers','howlers',3,'A snarling black panther flanked by lightning bolts on orange'),('Luna Veil','luna',3,'Blue mountain peaks silhouetted against the full moon'),('Static Bloom','bloom',2,'A black daisy with a single eye on pink paper')]:
 prints+=f'<button class="print" aria-haspopup="dialog" aria-label="View {title} gig poster"><span class="sheet"><img alt="{alt}" width="1200" height="1800" src="{data(name+".webp")}"></span><span class="row"><span class="title">{title}</span><span class="expand">%arrow%</span></span><span class="mono">16 × 24 in &nbsp; / &nbsp; {inks}-color screen print</span></button>'
s=s.replace('%prints%',prints).replace('%arrow%','<svg class="arrow" aria-hidden="true"><use href="#arrow"/></svg>')
s=s.replace('%star%','M'+' '.join(f'{70+cos(i*pi/15)*[70,52][i%2]:.1f} {70+sin(i*pi/15)*[70,52][i%2]:.1f}' for i in range(30))+'Z')
for k,name,w in [('dm','dm-sans',500),('anton','anton',400),('mono','ibm-plex-mono',600)]:
 s=s.replace('%'+k+'%',data(f'node_modules/@fontsource/{name}/files/{name}-latin-{w}-normal.woff2'))
s=s.replace('%grain%',data('grain.png')).replace('%head%',data('head.webp'))
open('index.html','w').write(s)
