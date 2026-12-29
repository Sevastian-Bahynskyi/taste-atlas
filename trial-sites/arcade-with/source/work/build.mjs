import fs from 'fs';
const r=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8'),b=f=>'data:font/woff2;base64,'+fs.readFileSync(new URL(f,import.meta.url)).toString('base64');
const rep=(s,k,v)=>s.split(k).join(v);
let css=r('src/page.css');css=rep(css,'/*F1*/',b('node_modules/@fontsource/bowlby-one/files/bowlby-one-latin-400-normal.woff2'));css=rep(css,'/*F2*/',b('node_modules/@fontsource-variable/grandstander/files/grandstander-latin-wght-normal.woff2'));
const js='(()=>{"use strict";\n'+['01-kit','02-people','03-building','04-things','05-world','06-floods','07-draw','08-ui'].map(f=>r(`src/${f}.js`).replace(/\/\*[\s\S]*?\*\//g,'').replace(/(^|[\s;{}])\/\/[^\n]*/g,'$1').replace(/\n\s*\n+/g,'\n')).join('\n')+(process.argv.includes('--dev')?'\nwindow.__ft={S,items,get L(){return L},get machines(){return machines},get ball(){return ball},get geese(){return geese},startFlood,endFlood,cam,get people(){return people},get hats(){return hats},get ST(){return ST},K};':'')+'\n})();';
css=css.replace(/\/\*[\s\S]*?\*\//g,'');let h=r('src/page.html');h=rep(h,'/*CSS*/',css);h=rep(h,'/*MATTER*/',r('node_modules/matter-js/build/matter.min.js').replace(/<\/script/g,'<\\/script'));h=rep(h,'/*JS*/',js);
const out=process.argv.includes('--dev')?'dev.html':'../site/index.html';fs.writeFileSync(new URL(out,import.meta.url),h);console.log(out,(h.length/1024|0)+' KB');
