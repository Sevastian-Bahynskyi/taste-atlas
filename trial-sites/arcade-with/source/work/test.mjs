import {createRequire} from 'module';import fs from 'fs';
const {chromium}=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
const b=await chromium.launch({args:['--use-angle=metal','--enable-gpu']});const url='file://'+process.cwd()+'/dev.html';
const mk=async(w,h,o={})=>{const x=await b.newContext({viewport:{width:w,height:h},...o});const p=await x.newPage();p.on('pageerror',e=>console.log('ERR',w,e.message));p.on('console',m=>['error','warning'].includes(m.type())&&console.log(m.type(),m.text().slice(0,200)));await p.goto(url);await p.waitForTimeout(1800);return p};
const st=p=>p.evaluate(()=>({th:+(__ft.S.th*57.3).toFixed(1),mode:__ft.S.mode,flood:__ft.S.flood&&__ft.S.flood.id,ball:__ft.ball.state+__ft.ball.floor,hats:__ft.people.map(q=>q.who+':'+q.hat).join(' ')}));
let p=await mk(1440,900);
// real drag by the mouse
await p.mouse.move(700,100);await p.mouse.down();for(let i=0;i<12;i++){await p.mouse.move(700+i*30,100+i*4);await p.waitForTimeout(16);}await p.waitForTimeout(1500);console.log('dragged',await st(p));await p.screenshot({path:'s-t1.png'});await p.mouse.up();await p.waitForTimeout(400);console.log('let go',await st(p));
await p.waitForTimeout(20000);console.log('later',await st(p));
// keys
await p.keyboard.down('ArrowLeft');await p.waitForTimeout(900);console.log('key',await st(p));await p.keyboard.up('ArrowLeft');await p.waitForTimeout(16000);console.log('after',await st(p));await p.keyboard.press('Escape');await p.waitForTimeout(5000);
// a machine by a click
const bs=await p.$$('.mbtn');const bb=await bs[5].boundingBox();await p.mouse.move(bb.x+60,bb.y+90);await p.waitForTimeout(250);await p.screenshot({path:'s-t2.png'});await p.mouse.click(bb.x+60,bb.y+90);await p.waitForTimeout(500);console.log('machine',await st(p));await p.click('#stop');await p.waitForTimeout(6000);
// poke a regular
await p.mouse.click(1140,480);await p.waitForTimeout(300);console.log('poke',await p.textContent('#live'));await p.screenshot({path:'s-t3.png'});
// drag that starts on a machine must not start it
await p.waitForTimeout(3500);await p.mouse.move(bb.x+60,bb.y+90);await p.mouse.down();for(let i=0;i<8;i++)await p.mouse.move(bb.x+60-i*4,bb.y+90);await p.mouse.up();await p.waitForTimeout(200);console.log('drag on machine',(await st(p)).flood);
// Tip button
await p.click('#tip');await p.waitForTimeout(700);console.log('tip',await st(p));await p.waitForTimeout(16000);await p.evaluate(()=>__ft.endFlood(true));
// booking: too early, wrong, right
await p.click('#bookbtn');await p.waitForTimeout(400);await p.click('#send');await p.waitForTimeout(500);console.log('early focus',await p.evaluate(()=>document.activeElement.name||document.activeElement.className));
await p.check('[name=what][value=machine]',{force:true});await p.check('[name=game][value=dentist]',{force:true});await p.click('#hp');await p.click('.day[aria-label^="Saturday"]');await p.click('.slot:has-text("8pm")');await p.fill('#ppl','44');await p.press('#ppl','Tab');console.log('people',await p.inputValue('#ppl'),await p.textContent('#pnote'));await p.click('#pm');await p.click('#send');await p.waitForTimeout(400);console.log('name err',await p.textContent('#nerr'),await p.textContent('#send'));
await p.fill('#name','  Morag   Fairlie ');await p.press('#name','Tab');await p.evaluate(()=>{HTMLAnchorElement.prototype.click=function(){window.__href=this.href}});await p.click('#send');await p.waitForTimeout(500);console.log(decodeURIComponent(await p.evaluate(()=>window.__href)));await p.screenshot({path:'s-t4.png'});
await p.keyboard.press('Escape');await p.waitForTimeout(300);console.log('closed',await p.evaluate(()=>!document.querySelector('#book').open&&document.activeElement.id));
await p.context().close();
// other shapes
for(const [n,w,h,o] of [['v1',820,1180],['v2',844,390,{hasTouch:true,isMobile:true,deviceScaleFactor:2}],['v3',1920,1080],['v4',320,640,{hasTouch:true,isMobile:true,deviceScaleFactor:2}],['v5',1280,640]]){const q=await mk(w,h,o);await q.waitForTimeout(800);await q.screenshot({path:`s-${n}.png`});console.log(n,await q.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await q.context().close();}
// reduced motion
p=await mk(1440,900,{reducedMotion:'reduce'});await p.click('#tip');await p.waitForTimeout(800);console.log('reduced',await st(p));await p.screenshot({path:'s-r1.png'});await p.waitForTimeout(9000);console.log('reduced after',await st(p));await p.context().close();
// sandboxed frame
fs.writeFileSync('frame.html','<iframe sandbox="allow-scripts allow-forms allow-modals" src="../site/index.html" style="width:1300px;height:800px;border:0"></iframe>');
p=await (await b.newContext({viewport:{width:1320,height:820}})).newPage();p.on('pageerror',e=>console.log('ERR frame',e.message));p.on('console',m=>console.log('frame',m.type(),m.text().slice(0,200)));p.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('data:'))console.log('REQ',r.url())});await p.goto('file://'+process.cwd()+'/frame.html');await p.waitForTimeout(2500);const f=p.frames()[1];await f.click('#bookbtn');await p.waitForTimeout(500);await p.screenshot({path:'s-f1.png'});console.log('frame dialog',await f.evaluate(()=>document.querySelector('#book').open));
await b.close();
