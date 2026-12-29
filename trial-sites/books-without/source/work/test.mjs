import {createRequire} from 'module';import fs from 'fs';const pw=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
const gpu=['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist'],site='file://'+process.cwd().replace(/work$/,'site/index.html');
const b=await pw.chromium.launch({headless:true,args:gpu});
const mk=async(o,url=site)=>{const c=await b.newContext(o);const p=await c.newPage();p.on('console',m=>console.log('  C',m.type(),m.text().slice(0,200)));p.on('pageerror',e=>console.log('  E',e.message));p.on('request',r=>{if(!/^(file|data|blob|about)/.test(r.url()))console.log('  NET',r.url());});await p.goto(url);await p.waitForTimeout(900);return p;};
const st=p=>p.evaluate(()=>({smooth:document.body.classList.contains('smooth'),btn:document.querySelector('#shake').textContent,say:document.querySelector('#say').textContent}));
// 1 mouse drag
{const p=await mk({viewport:{width:1440,height:900}});await p.mouse.move(1000,780);await p.waitForTimeout(500);await p.screenshot({path:'t_hover.png'});await p.mouse.down();await p.mouse.move(990,730,{steps:6});await p.waitForTimeout(250);await p.screenshot({path:'t_pull.png'});await p.mouse.move(985,700,{steps:4});await p.mouse.up();await p.waitForTimeout(1500);await p.screenshot({path:'t_air.png'});await p.waitForTimeout(2300);console.log('drag',await st(p));await p.mouse.move(700,400);await p.waitForTimeout(700);await p.screenshot({path:'t_done.png'});
 // form
 await p.click('#shake');await p.waitForTimeout(1300);console.log('focus',await p.evaluate(()=>[document.activeElement.id,scrollY]));
 await p.click('#copy');console.log('errs',await p.evaluate(()=>[...document.querySelectorAll('.err')].map(e=>e.textContent)),await p.evaluate(()=>document.activeElement.id));
 await p.waitForTimeout(400);await p.screenshot({path:'t_err.png'});
 await p.fill('#q-name','Sam Reed');await p.fill('#q-work','illustrator & <b>printer</b>');await p.click('text=I’d rather not say');await p.waitForTimeout(400);
 console.log(await p.evaluate(()=>[document.querySelector('#m-body').innerText,decodeURIComponent(document.querySelector('#open').href)]));
 await p.click('#copy');console.log(await p.evaluate(()=>document.querySelector('#after').textContent));await p.waitForTimeout(400);await p.screenshot({path:'t_form.png'});
 await p.context().close();}
// 2 keyboard
{const p=await mk({viewport:{width:1280,height:720}});for(let i=0;i<8;i++){await p.keyboard.press('Tab');const id=await p.evaluate(()=>document.activeElement.id||document.activeElement.textContent.trim());if(id==='shake')break;}await p.waitForTimeout(400);await p.screenshot({path:'t_focus.png'});await p.keyboard.press('Enter');await p.waitForTimeout(3600);console.log('kbd',await st(p));await p.screenshot({path:'t_1280.png'});await p.context().close();}
// 3 touch
{const p=await mk({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});const c=await p.context().newCDPSession(p);const T=(t,x,y)=>c.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y}]});await T('touchStart',200,730);for(let i=1;i<9;i++){await T('touchMove',200-i,730-i*7);await p.waitForTimeout(20);}await p.waitForTimeout(150);await p.screenshot({path:'t_touch.png'});await T('touchEnd');await p.waitForTimeout(3600);console.log('touch',await st(p),await p.evaluate(()=>scrollY));await p.screenshot({path:'t_touch2.png'});await p.context().close();}
// 4 reduced motion
{const p=await mk({viewport:{width:1280,height:800},reducedMotion:'reduce'});await p.click('#shake');await p.waitForTimeout(1300);console.log('reduced',await st(p));await p.screenshot({path:'t_red.png'});await p.context().close();}
// 5 sandbox iframe
{fs.writeFileSync('frame.html',`<body style="margin:0"><iframe sandbox="allow-scripts allow-forms allow-modals" src="../site/index.html" style="border:0;width:100vw;height:100vh"></iframe>`);const p=await mk({viewport:{width:1200,height:800}},'file://'+process.cwd()+'/frame.html');const f=p.frames()[1];await f.click('#shake');await p.waitForTimeout(3600);console.log('sandbox',await f.evaluate(()=>document.body.className));
 await f.fill('#q-name','Sam');await f.fill('#q-work','cook');await f.click('text=A few months');await f.click('#copy');console.log(await f.evaluate(()=>document.querySelector('#after').textContent));await f.click('#open');await p.waitForTimeout(400);console.log(await f.evaluate(()=>document.querySelector('#after').textContent));await p.screenshot({path:'t_sand.png'});await p.context().close();}
await b.close();
