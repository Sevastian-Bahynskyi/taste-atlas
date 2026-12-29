import {createRequire} from 'module';const pw=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
const [,,spec,...rest]=process.argv; // w,h,dpr name:t ...
const [w,h,d]=spec.split(',').map(Number);
const b=await pw.chromium.launch({headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:d||1,hasTouch:w<700,isMobile:w<700});
p.on('console',m=>console.log('C',m.text()));p.on('pageerror',e=>console.log('E',e.message));
await p.goto('file://'+process.cwd()+'/dev.html');await p.waitForTimeout(900);
for(const r of rest){const [n,t,g]=r.split(':');if(g){await p.evaluate(g=>{const a=g.split(',').map(Number);__at(-1);__set({grab:{x:a[0],dx:a[1],dy:a[2],z:a[3]},hz:a[4]||0,hx:a[0]});},g);await p.screenshot({path:`s_${n}.png`});continue;}await p.evaluate(t=>__at(t==='smooth'?t:parseFloat(t)),t);await p.screenshot({path:`s_${n}.png`});}
console.log(await p.evaluate(()=>JSON.stringify({t:__v().tier,L:__v().L})));
await b.close();
