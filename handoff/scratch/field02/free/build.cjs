const fs=require('fs')
let font=(name,w=400)=>"@font-face{font-family:"+name+";font-weight:"+w+";src:url(data:font/woff2;base64,"+fs.readFileSync("node_modules/@fontsource/"+name+"/files/"+name+"-latin-"+w+"-normal.woff2","base64")+")}"
let fonts=font('anton')+font('shrikhand')+font('dm-sans',500)+font('dm-sans',800)
let licenses=['dm-sans','anton','shrikhand'].map(name=>fs.readFileSync("node_modules/@fontsource/"+name+"/LICENSE","utf8")).join('\n')
let html=fs.readFileSync('site.htm','utf8').replace('FONTS',fonts).replaceAll(/#(tooth|cat|sun|blue)#/g,(_,name)=>'data:image/webp;base64,'+fs.readFileSync(name+'.webp','base64'))
fs.writeFileSync('index.html',html+'\n<!--\n'+licenses+'\n-->')
