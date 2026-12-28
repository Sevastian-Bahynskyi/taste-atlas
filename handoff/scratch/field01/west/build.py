import os,base64,random
s=open('code.html').read()
def rep(key,data,mime):
 global s
 s=s.replace(key,'data:'+mime+';base64,'+base64.b64encode(data).decode())
for i,font in enumerate(['dm-sans','dm-sans','fraunces','dm-mono']):
 rep('FONT'+str(1+i),open(f'node_modules/@fontsource/{font}/files/{font}-latin-{[400,700,900,400][i]}-normal.woff2','rb').read(),'font/woff2')
for k,n,t in [('down','right',90),('right','right',0),('left','right',180),('close','close',0),('up','up',0)]:
 s=s.replace('ICON'+k,f'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" style="transform:rotate({t}deg)"><use href="#{n}"/></svg>')
r=random.Random(44)
rep('EDGE',('<svg xmlns="http://www.w3.org/2000/svg" width="360" height="10"><path fill="#181816" d="M0 10L'+' '.join(f'{x} {r.randrange(3)+int(1.7*__import__("math").cos(x/23))+3}' for x in range(361))+'L360 10Z"/></svg>').encode(),'image/svg+xml')
for name in ['logo','swim','soft','honey','grain']:
 f=name+('.webp' if name!='grain' else '.jpg')
 rep(name.upper(),open(f,'rb').read(),'image/'+('webp' if name!='grain' else 'jpeg'))
open('index.html','w').write(s)
