import base64,json,sys,os,subprocess
S=os.path.dirname(os.path.abspath(__file__)); O=S+'/out/'; F=S+'/npm/node_modules/@fontsource-variable/'
mini=lambda f:subprocess.run([S+'/npm/node_modules/.bin/esbuild',S+'/src/'+f,'--minify','--charset=utf8','--target=es2020,safari16,chrome111,firefox113'],capture_output=True,text=True,check=True).stdout.strip()
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
h=open(S+'/src/index.html').read()
fonts=''.join("@font-face{font-family:'%s';src:url(data:font/woff2;base64,%s) format('woff2');font-weight:%s;font-display:block}"%(n,b(F+p),w) for n,p,w in [
 ('National Park Variable','national-park/files/national-park-latin-wght-normal.woff2','200 800'),
 ('Andada Pro Variable','andada-pro/files/andada-pro-latin-wght-normal.woff2','400 840')])
pics={n:'data:image/webp;base64,'+b(O+n+'.webp') for n in 'wide-s wide-w tall-s tall-w strip-s strip-w strip-ts strip-tw neck shoulder back hip knee foot'.split()}
h=h.replace('/*FONTS*/',fonts).replace('/*CSS*/',mini('style.css')).replace('/*JS*/',mini('main.js')).replace('/*PICS*/',json.dumps(pics))
for n in ('room','gone','house-s','house-w'): h=h.replace('@@%s@@'%n,'data:image/webp;base64,'+b(O+n+'.webp'))
open(sys.argv[1],'w').write(h); print(round(len(h)/1e6,2),'MB')
