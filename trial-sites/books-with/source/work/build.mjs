import fs from 'node:fs';const r=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8'),b=f=>fs.readFileSync(new URL(f,import.meta.url)).toString('base64');
const font=(n,f)=>`@font-face{font-family:"${n}";src:url(data:font/woff2;base64,${b(f)}) format("woff2");font-display:block}`;
const fonts=font('Hedvig Letters Serif','node_modules/@fontsource/hedvig-letters-serif/files/hedvig-letters-serif-latin-400-normal.woff2')+font('Hedvig Letters Sans','node_modules/@fontsource/hedvig-letters-sans/files/hedvig-letters-sans-latin-400-normal.woff2');
let css=r('style.css'),body=r('body.html');
css=css.replace(/url\(img:([\w.-]+)\)/g,(_,f)=>`url(data:image/${f.endsWith('png')?'png':'webp'};base64,${b(f)})`);
body=body.replace(/img:([\w.-]+)/g,(_,f)=>`data:image/${f.endsWith('png')?'png':'webp'};base64,${b(f)}`);
const data=`window.__folds="${b('rumple.i16')}";window.__light="data:image/webp;base64,${b('light.webp')}";`;
let h=r('page.html');for(const[k,v]of[['/*FONTS*/',fonts],['/*CSS*/',css],['<!--BODY-->',body],['/*DATA*/',data],['/*CLOTH*/',r('cloth.js')],['/*MAIN*/',r('main.js')]])h=h.replace(k,()=>v);
fs.writeFileSync(new URL('../site/index.html',import.meta.url),h);console.log((h.length/1e6).toFixed(2)+' MB');
