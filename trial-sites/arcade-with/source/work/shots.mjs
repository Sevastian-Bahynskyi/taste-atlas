import {createRequire} from 'module';
const {chromium}=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
const [,,mode,...steps]=process.argv; // steps: name:js:wait
const ph=mode==='p';const b=await chromium.launch({args:['--use-angle=metal','--enable-gpu']});const x=await b.newContext({viewport:ph?{width:390,height:844}:{width:1440,height:900},deviceScaleFactor:ph?2:1,hasTouch:ph,isMobile:ph});const p=await x.newPage();
p.on('console',m=>console.log(m.type(),m.text().slice(0,300)));p.on('pageerror',e=>console.log('ERR',e.stack.split('\n').slice(0,5).map(s=>s.replace(/file:.*html/,'')).join('\n')));
await p.goto('file://'+process.cwd()+'/dev.html');await p.waitForTimeout(700);
for(const s of steps){const [n,js,w]=s.split('::');if(js)await p.evaluate(js);await p.waitForTimeout(+(w||0));if(n!=='-')await p.screenshot({path:`s-${n}.png`});}
await b.close();
