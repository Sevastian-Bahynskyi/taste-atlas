import {readFileSync,writeFileSync} from 'fs';import {build} from 'esbuild';
const F='node_modules/@fontsource';const f=(n,p,w='400',x='')=>`@font-face{font-family:'${n}';font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${readFileSync(p).toString('base64')}) format('woff2')${x}}`;
const fonts=[f('Rubik',F+'-variable/rubik/files/rubik-latin-wght-normal.woff2','300 900'),f('Bowlby One',F+'/bowlby-one/files/bowlby-one-latin-400-normal.woff2'),f('Gravitas One',F+'/gravitas-one/files/gravitas-one-latin-400-normal.woff2'),f('Modak',F+'/modak/files/modak-latin-400-normal.woff2'),f('Tilt Prism',F+'/tilt-prism/files/tilt-prism-latin-400-normal.woff2'),f('Climate Crisis',F+'-variable/climate-crisis/files/climate-crisis-latin-year-normal.woff2')].join('');
const css=readFileSync('style.css','utf8').replace('/*FONTS*/',()=>fonts).replace(/\/\*(?!FONTS)[^*]*\*\//g,'');
const strip={name:'strip',setup(b){b.onLoad({filter:/shaders\.js$/},a=>({loader:'js',contents:readFileSync(a.path,'utf8').replace(/\/\/[^\n]*/g,'').replace(/\n\s+/g,'\n')}))}};
const dbg={name:'dbg',setup(b){b.onLoad({filter:/app\.js$/},a=>({loader:'js',contents:readFileSync(a.path,'utf8')+(process.env.DBG?'\nwindow.__y={choir,bodies,get px(){return px},get avg(){return avg},get ev(){return ev}};':'')}))}};
const js=(await build({plugins:[strip,dbg],entryPoints:['app.js'],bundle:true,minify:true,write:false,target:'es2021',legalComments:'none'})).outputFiles[0].text
  .replace(/<\/script/g,'<\\/script');
let h=readFileSync('page.html','utf8').replace('/*CSS*/',()=>css).replace('/*JS*/',()=>js);
writeFileSync(process.env.DBG?'../shots/dbg.html':'../site/index.html',h);console.log('site',(h.length/1024).toFixed(0)+'KB');
