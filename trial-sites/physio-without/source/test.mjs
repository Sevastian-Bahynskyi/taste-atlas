import {createRequire} from 'module';import http from 'http';import fs from 'fs';
const {chromium}=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
const F='/Users/seva/Developer/personal/taste-atlas/.handoff/side-b/night/runs/physio-2/site/index.html',U='file://'+F;
const b=await chromium.launch();const errs=[];const watch=(p,t)=>{p.on('pageerror',e=>errs.push(t+' '+e.message));p.on('console',e=>['error'].includes(e.type())&&errs.push(t+' C '+e.text()));p.on('request',r=>{if(!/^(file|data|blob|mailto|about)/.test(r.url()))errs.push(t+' NET '+r.url().slice(0,80))})};
const stop=p=>p.textContent('#stop');
{ // desktop drag
 const p=await b.newPage({viewport:{width:1440,height:900}});watch(p,'desk');await p.goto(U);await p.waitForTimeout(4500);
 const drag=async(x0,y0,pts,n)=>{await p.mouse.move(x0,y0);await p.waitForTimeout(100);console.log(n,'cursor',await p.$eval('#fig',e=>e.style.cursor));await p.mouse.down();for(const[x,y]of pts)await p.mouse.move(x,y,{steps:14});await p.waitForTimeout(250);await p.screenshot({path:`t-${n}.png`});await p.mouse.up();await p.waitForTimeout(700);console.log(n,'->',await stop(p))};
 await p.screenshot({path:'t-start.png'});
 await drag(1000,303,[[960,180],[870,90],[730,40]],'hand-up');
 await drag(735,580,[[840,560],[880,480]],'thigh');
 await drag(720,190,[[760,220]],'head');
 await p.mouse.move(735,740);await p.waitForTimeout(400);await p.screenshot({path:'t-hover.png'});
 // form
 await p.click('#bookFor');await p.waitForTimeout(900);
 console.log('fj',await p.$eval('#fJoint input:checked',e=>e.value),'| show',await p.textContent('#fShowT'));
 await p.click('#open');await p.waitForTimeout(500);console.log('err visible',await p.isVisible('#nameErr'),'focus',await p.evaluate(()=>document.activeElement.id));
 await p.screenshot({path:'t-err.png'});
 await p.click('#fJoint label:has-text("Shoulder")');await p.click('#fSide label:has-text("Right")');
 await p.click('#when .day:nth-child(1) .chip:nth-of-type(1)');await p.click('#when .day:nth-child(3) .chip:nth-of-type(3)');
 await p.fill('#fName','Tom Ashdown');await p.fill('#fNote','I fell off a ladder in October & had an X-ray. Nothing broken?');
 await p.evaluate(()=>document.querySelector('#book').scrollIntoView());await p.waitForTimeout(900);await p.screenshot({path:'t-form.png'});
 console.log(decodeURIComponent((await p.getAttribute('#open','href'))));
 await p.click('#copy');await p.waitForTimeout(200);console.log(await p.textContent('#status'));
 await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(1300);await p.screenshot({path:'t-back.png'});
 await p.close();}
{ // sandboxed iframe
 const p=await b.newPage({viewport:{width:1300,height:820}});watch(p,'frame');
 await p.goto('about:blank');await p.setContent('<iframe id=f sandbox="allow-scripts allow-forms allow-modals" style="width:1280px;height:790px;border:0"></iframe>');
 await p.evaluate(h=>{document.getElementById('f').srcdoc=h},fs.readFileSync(F,'utf8'));await p.waitForTimeout(4500);await p.screenshot({path:'t-frame.png'});
 const f=p.frames()[1];await f.fill('#fName','A');await f.click('#copy');await p.waitForTimeout(300);console.log('frame copy:',await f.textContent('#status'));await f.click('#open');await p.waitForTimeout(300);console.log('frame open:',await f.textContent('#status'));await p.close();}
{ // phone touch
 const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true});const p=await c.newPage();watch(p,'phone');await p.goto(U);await p.waitForTimeout(4200);
 const cd=await c.newCDPSession(p);const T=(t,x,y)=>cd.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y}]});
 const box=await p.locator('#fig').boundingBox();console.log('stage',box);
 await T('touchStart',280,536);for(let i=1;i<=16;i++){await T('touchMove',280-i*5,536-i*9);await p.waitForTimeout(16)}await T('touchEnd');await p.waitForTimeout(600);console.log('touch',await stop(p),'scroll',await p.evaluate(()=>scrollY));
 await p.screenshot({path:'t-m1.png'});
 await T('touchStart',350,700);for(let i=1;i<=16;i++){await T('touchMove',350,700-i*20);await p.waitForTimeout(16)}await T('touchEnd');await p.waitForTimeout(700);console.log('scroll after swipe on wall',await p.evaluate(()=>scrollY));
 await p.screenshot({path:'t-m2.png'});
 await p.evaluate(()=>{document.documentElement.style.scrollBehavior='auto';document.querySelector('.course').scrollIntoView()});await p.waitForTimeout(3000);await p.screenshot({path:'t-m3.png'});
 await p.click('#fJoint label:has-text("Knee")');await p.waitForTimeout(500);console.log('knee letter',await p.textContent('#lBody'));await p.evaluate(()=>document.querySelector('#book').scrollIntoView());await p.waitForTimeout(700);await p.screenshot({path:'t-m4.png'});
 await p.evaluate(()=>document.querySelector('.letterwrap').scrollIntoView());await p.waitForTimeout(500);await p.screenshot({path:'t-m5.png'});
 await p.selectOption('.courseline select','neck');await p.evaluate(()=>document.querySelector('.row').scrollIntoView());await p.waitForTimeout(2600);await p.screenshot({path:'t-m7.png'});await p.evaluate(()=>document.querySelector('.find').scrollIntoView());await p.waitForTimeout(500);await p.screenshot({path:'t-m8.png'});await p.evaluate(()=>document.querySelector('.room').scrollIntoView());await p.waitForTimeout(500);await p.screenshot({path:'t-m6.png'});
 console.log('overflow',await p.evaluate(()=>document.documentElement.scrollWidth));await c.close();}
for(const[w,h]of[[1280,720],[1920,1080],[820,1180],[1100,800],[1180,760],[360,640]]){const p=await b.newPage({viewport:{width:w,height:h}});watch(p,w);await p.goto(U);await p.waitForTimeout(4200);await p.screenshot({path:`t-w${w}.png`});console.log(w,'sw',await p.evaluate(()=>document.documentElement.scrollWidth));await p.close()}
{const c=await b.newContext({viewport:{width:1280,height:800},reducedMotion:'reduce'});const p=await c.newPage();watch(p,'rm');await p.goto(U);await p.waitForTimeout(900);await p.click('.joints button:text-is("Knee")');await p.waitForTimeout(200);await p.screenshot({path:'t-rm.png'});await c.close()}
console.log('errors',errs);await b.close();
