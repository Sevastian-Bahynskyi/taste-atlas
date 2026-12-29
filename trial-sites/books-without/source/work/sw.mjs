import {createRequire} from 'module';const pw=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
for(const [n,args] of [['sw',['--use-angle=swiftshader','--enable-unsafe-swiftshader']],['no',['--disable-gpu','--disable-webgl','--disable-3d-apis']],['def',[]]]){
const b=await pw.chromium.launch({headless:true,args});const p=await b.newPage({viewport:{width:1440,height:900}});p.on('console',m=>console.log('C',m.text().slice(0,160)));p.on('pageerror',e=>console.log('E',e.message));
const t=Date.now();await p.goto('file://'+process.cwd()+'/dev.html');await p.waitForFunction(()=>document.body.classList.contains('lit'),null,{timeout:60000});console.log(n,'ready',Date.now()-t,'ms tier',await p.evaluate(()=>window.__v?__v().tier:null));
await p.waitForTimeout(1200);await p.screenshot({path:`w_${n}0.png`});
await p.click('#shake');const fr=await p.evaluate(()=>new Promise(r=>{let k=0;const s=performance.now();const f=()=>{k++;performance.now()-s<3000?requestAnimationFrame(f):r(k);};f();}));await p.waitForTimeout(2500);await p.screenshot({path:`w_${n}1.png`});console.log(n,'frames in 3s',fr,await p.evaluate(()=>document.body.className));
await p.evaluate(()=>scrollTo(0,99999));await p.waitForTimeout(1500);await p.screenshot({path:`w_${n}2.png`});await b.close();}
