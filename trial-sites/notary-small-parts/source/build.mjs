import {buildSync} from 'esbuild';import fs from 'node:fs';
const b=(f,m)=>`data:${m};base64,`+fs.readFileSync(f).toString('base64');
const IMG={};for(const f of fs.readdirSync('img'))IMG[f.replace('.webp','')]=b('img/'+f,'image/webp');
let js=buildSync({entryPoints:['src/main.js'],bundle:true,minify:true,write:false,format:'iife',target:'es2022',legalComments:'none'}).outputFiles[0].text;
js=js.replace('__IMG__',()=>JSON.stringify(IMG)).replace(/<\/script/g,'<\\/script');
let css=(fs.readFileSync('src/style.css','utf8')+fs.readFileSync('src/parts.css','utf8')).replace('FONT_BESLEY',()=>b('node_modules/@fontsource-variable/besley/files/besley-latin-wght-normal.woff2','font/woff2')).replace('FONT_ATK',()=>b('node_modules/@fontsource-variable/libre-franklin/files/libre-franklin-latin-wght-normal.woff2','font/woff2'));
const h=fs.readFileSync('src/page.html','utf8').replace('/*CSS*/',()=>css).replace('/*JS*/',()=>js);
fs.writeFileSync('../index.html',h);console.log((h.length/1e6).toFixed(2)+' MB');
