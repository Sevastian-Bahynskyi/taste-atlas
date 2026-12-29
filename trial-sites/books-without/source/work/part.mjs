import {createRequire} from 'module';const pw=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
const [,,spec,...sel]=process.argv;const [w,h,d]=spec.split(',').map(Number);
const b=await pw.chromium.launch({headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:d||1,hasTouch:w<700,isMobile:w<700});
p.on('console',m=>console.log('C',m.text()));p.on('pageerror',e=>console.log('E',e.message));
await p.goto('file://'+process.cwd()+'/dev.html');await p.waitForTimeout(700);let i=0;
for(const s of sel){await p.evaluate(s=>{const e=document.querySelector(s);scrollTo({top:e.getBoundingClientRect().bottom+scrollY-innerHeight,behavior:'instant'});},s);await p.waitForTimeout(700);await p.screenshot({path:`p_${i++}.png`});}
await b.close();
