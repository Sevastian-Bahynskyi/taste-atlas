import fs from 'fs';
const b=(f,m)=>`data:${m};base64,${fs.readFileSync(f).toString('base64')}`,w=n=>b(`out/${n}.webp`,'image/webp');
const meta=JSON.parse(fs.readFileSync('out/meta.json'));
const src={};for(const n of ['head','chest','pelvis','thigh','shin','foot','upper','fore','thigh_f','shin_f','foot_f','upper_f','fore_f','pin'])src[n]=w(n);
let css=fs.readFileSync('src/style.css','utf8').replace('{{font}}',b('f/node_modules/@fontsource-variable/ysabeau-office/files/ysabeau-office-latin-wght-normal.woff2','font/woff2')).replace('{{wall}}',w('wall'));
// one copy of the pin
css=css.replaceAll('url({{pin}})','var(--pin)').replace(':root{',`:root{--pin:url(${src.pin});`);
let js=fs.readFileSync('src/app.js','utf8').replace('/*SRC*/{}',()=>JSON.stringify(src)).replace('/*META*/{}',()=>JSON.stringify(meta)).replace(/\/\*[^]*?\*\/\n?/g,'').replace(/ \/\/ .*$/gm,'');
let h=fs.readFileSync('src/index.html','utf8').replace(/\{\{(\w+)\}\}/g,(_,n)=>w(n)).replace('/*CSS*/',()=>css.replace(/\/\*[^]*?\*\/\n?/g,'')).replace('/*JS*/',()=>js);
const o='/Users/seva/Developer/personal/taste-atlas/.handoff/side-b/night/runs/physio-2/site/index.html';fs.writeFileSync(o,h);console.log((h.length/1e6).toFixed(2)+' MB');
