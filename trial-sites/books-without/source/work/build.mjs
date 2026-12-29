import fs from 'fs';import subset from 'subset-font';
const v=process.argv[2]||'v_6',dev=process.argv.includes('dev');
const r=fs.readFileSync(`${v}/rumple.bin`),nx=673,ny=353,N=nx*ny,f=new Float32Array(r.buffer,r.byteOffset,N*4);
const ZK=1.15;let mx=0;for(let i=0;i<N;i++)for(let j=0;j<3;j++)mx=Math.max(mx,Math.abs(f[i*4+j])*(j==2?ZK:1));const k=mx/32000;
const b=Buffer.alloc(8+N*7);b.writeUInt16LE(nx,0);b.writeUInt16LE(ny,2);b.writeFloatLE(k,4);
for(let j=0;j<3;j++){let p=0;for(let i=0;i<N;i++){if(i%nx==0)p=0;const q=Math.round(f[i*4+j]*(j==2?ZK:1)/k);let d=((q-p)<<16)>>16;b.writeInt16LE(d,8+(j*N+i)*2);p=q;}}
for(let i=0;i<N;i++)b[8+N*6+i]=Math.max(0,Math.min(255,Math.round(f[i*4+3]*255)));
let chars='';for(let i=32;i<383;i++)chars+=String.fromCharCode(i);chars+='‘’“”–—…£€•';
const F=async (n,fam='ysabeau',ch=chars)=>'data:font/woff2;base64,'+(await subset(fs.readFileSync(`node_modules/@fontsource-variable/${fam}/files/${fam}-latin-wght-${n}.woff2`),ch,{targetFormat:'woff2'})).toString('base64');
let css=fs.readFileSync('src/style.css','utf8').replace('/*FONT*/',await F('normal')).replace('/*FONTI*/',await F('italic')).replace('/*FONTO*/',await F('normal','ysabeau-office','0123456789')).replace('/*FONTOI*/',await F('italic','ysabeau-office','0123456789'));
const strip=s=>s.replace(/^\s*\/\*[^\n]*?\*\/\s*$/gm,'').replace(/ \/\* [^\n]*? \*\//g,'').replace(/\/\*DEV\*\/|\/\*HOOK\*\//g,'');
let js=fs.readFileSync('src/cloth.js','utf8')+'\n'+fs.readFileSync('src/main.js','utf8');
if(dev)js=js.replace('/*DEV*/','console.error(e);').replace('/*HOOK*/',`window.__at=(t)=>{seen=false;if(t==='smooth'){settle();T=-1;}else T=t;dirty=true;draw(0);};window.__v=()=>({L,tier,T,smooth,items});window.__set=(o)=>{seen=false;Object.assign(grab,o.grab||{});if(o.hz!==undefined)hz=o.hz;if(o.hx!==undefined)hx=o.hx;dirty=true;draw(0);};`);
js=strip(js);
let h=fs.readFileSync('src/index.html','utf8');const R=(a,c)=>{h=h.split(a).join(c);};
for(const k of 'abcd')R(`/*P${k.toUpperCase()}*/`,fs.existsSync(`pic-${k}.webp`)?fs.readFileSync(`pic-${k}.webp`).toString('base64'):'');R('/*CSS*/',css);R('/*MAP*/',b.toString('base64'));R('/*JS*/',js.replace(/<\/script/g,'<\\/script'));
const out=dev?'dev.html':'../site/index.html';fs.writeFileSync(out,h);console.log(out,(h.length/1e6).toFixed(2)+'MB');
