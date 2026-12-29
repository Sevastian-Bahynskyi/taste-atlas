const fs=require('fs');const read=f=>fs.readFileSync(f,'utf8');
fs.writeFileSync('index.html',read('template.html').replace('FONT_GOES_HERE',fs.readFileSync('node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2').toString('base64')).replace('ART_GOES_HERE',()=>read('art.js')).replace('APP_GOES_HERE',()=>read('app.js')).replace('TYPE_GOES_HERE',()=>read('type.json')))

