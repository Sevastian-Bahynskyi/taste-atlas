import {createRequire} from 'node:module'; import fs from 'node:fs';
const {chromium}=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
const html=fs.readFileSync(process.argv[2],'utf8');
fs.writeFileSync('host.html','<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh;display:block}</style><iframe id=f sandbox="allow-scripts allow-forms allow-modals"></iframe>');
const b=await chromium.launch({args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
for(const [name,vp] of [['desk',{width:1440,height:900}],['phone',{width:390,height:844}]]){
 const c=await b.newContext({viewport:vp,hasTouch:name==='phone',isMobile:name==='phone'}); const p=await c.newPage();
 const net=[],err=[]; p.on('request',r=>{if(!/^(data|file|about|blob):/.test(r.url()))net.push(r.url())}); p.on('console',m=>['error','warning'].includes(m.type())&&err.push(m.text())); p.on('pageerror',e=>err.push('PE '+e.message));
 await p.goto('file://'+process.cwd()+'/host.html'); await p.evaluate(h=>{document.getElementById('f').srcdoc=h},html); await p.waitForTimeout(2500);
 const f=p.frames()[1]; const T=s=>f.locator(s).innerText(); const press=async s=>name==='phone'?f.tap(s):f.click(s);
 // too early
 await f.evaluate(()=>document.querySelector('#open').scrollIntoView({block:'center',behavior:'instant'})); await p.waitForTimeout(300);
 await press('#open'); await p.waitForTimeout(1200); console.log(name,'early:',await T('#say'),'| focus',await f.evaluate(()=>document.activeElement.name+' '+document.activeElement.value));
 // hill
 await f.evaluate(()=>scrollTo({top:0,behavior:'instant'})); await p.waitForTimeout(500); await press('.sign[data-id=shoulder] button'); await p.waitForTimeout(2200);
 await p.screenshot({path:`shots/flow-${name}-1.png`}); await press('[data-back]'); await p.waitForTimeout(1000); await p.screenshot({path:`shots/flow-${name}-5.png`}); await press('.sign[data-id=shoulder] button'); await p.waitForTimeout(1800); await press('.place .arrow'); await p.waitForTimeout(1500);
 console.log(name,'place kept:',await f.evaluate(()=>document.querySelector('#chips :checked').value),'scroll',await f.evaluate(()=>Math.round(document.querySelector('#book').getBoundingClientRect().top)));
 await f.locator('.day:not(.shut)').nth(3).click(); await p.waitForTimeout(900);
 await f.locator('.day.shut').first().click(); await p.waitForTimeout(300); console.log(name,'shut:',await T('#say')); await f.locator('.day:not(.shut)').nth(3).click(); await p.waitForTimeout(1000);
 await f.locator('#snow').click({position:name==='phone'?{x:150,y:8}:{x:20,y:20}}); await p.waitForTimeout(200); console.log(name,'snow:',await T('#say'));
 await f.locator('.patch').nth(1).click(); await p.waitForTimeout(900); console.log(name,'hour:',await T('#say'));
 await press('#open'); await p.waitForTimeout(900); console.log(name,'no name:',await T('#who-e'),'| focus',await f.evaluate(()=>document.activeElement.id));
 await f.fill('#who','  Test Person '); await f.fill('#tel','123'); await f.locator('#note').click(); await p.waitForTimeout(100); console.log(name,'bad tel:',await T('#tel-e'));
 await f.fill('#tel','(07700) 900-123'); await f.fill('#note','Since October.\nWorse at night & on "stairs", 50%.'); await p.waitForTimeout(200);
 await f.evaluate(()=>document.querySelector('.last').scrollIntoView({block:'center',behavior:'instant'})); await p.waitForTimeout(700); await p.screenshot({path:`shots/flow-${name}-2.png`});
 const href=await f.getAttribute('#open','href'); console.log(name,decodeURIComponent(href)); console.log(await T('#open'));
 await press('#open'); await p.waitForTimeout(500); console.log(name,'done:',await T('#done'),'| still here:',await f.evaluate(()=>!!document.querySelector('#h1')));
 await press('#copy'); await p.waitForTimeout(300); console.log(name,'copy:',await T('#done'));
 await f.evaluate(()=>document.querySelector('#valley').scrollIntoView({block:'end',behavior:'instant'})); await p.waitForTimeout(500); await p.screenshot({path:`shots/flow-${name}-3.png`});
 await f.evaluate(()=>document.querySelector('#prices').scrollIntoView({block:'start',behavior:'instant'})); await p.waitForTimeout(500); await p.screenshot({path:`shots/flow-${name}-4.png`});
 console.log(name,'net',net,'err',[...new Set(err)],'overflow',await f.evaluate(()=>document.documentElement.scrollWidth-innerWidth)); await c.close();
}
await b.close();
