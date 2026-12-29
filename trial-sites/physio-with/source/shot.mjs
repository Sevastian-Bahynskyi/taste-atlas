import {createRequire} from 'node:module';
const {chromium}=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
const [,,out,...a]=process.argv; const opt=Object.fromEntries(a.map(x=>x.split('=')));
const vp=(opt.vp||'1440x900').split('x').map(Number);
const b=await chromium.launch({args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:vp[0],height:vp[1]},deviceScaleFactor:+(opt.dpr||1),hasTouch:vp[0]<700,isMobile:vp[0]<700});
p.on('console',m=>m.type()==='error'&&console.log('ERR',m.text())); p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.goto('file:///Users/seva/Developer/personal/taste-atlas/.handoff/side-b/night/runs/physio-1/site/index.html'); await p.waitForTimeout(+(opt.wait||700));
if(opt.go){await p.click(`.sign[data-id=${opt.go}] button`); for(const [i,t] of (opt.at||'2600').split(',').entries()){await p.waitForTimeout(i?+t-+(opt.at.split(',')[i-1]):+t); await p.screenshot({path:`${out}-${t}.png`})}}
else if(opt.sel){await p.locator(opt.sel).scrollIntoViewIfNeeded(); await p.evaluate(s=>document.querySelector(s).scrollIntoView({behavior:'instant',block:'start'}),opt.sel); await p.waitForTimeout(900); await p.screenshot({path:out+'.png'})}
else if(opt.full){await p.screenshot({path:out+'.png',fullPage:true})}
else await p.screenshot({path:out+'.png'});
await b.close();
