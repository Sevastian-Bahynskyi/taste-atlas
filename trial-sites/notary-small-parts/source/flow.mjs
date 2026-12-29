import {createRequire} from 'node:module';const {chromium}=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
const b=await chromium.launch({args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
const url='file:///Users/seva/Developer/personal/taste-atlas/.handoff/side-b/trial-3/two/site/index.html';
for(const [n,w,h] of [['d',1440,900],['m',390,844]]){const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:n=='m'?2:1});const p=await c.newPage();p.on('console',e=>['error','warning'].includes(e.type())&&console.log(e.type(),e.text()));p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(url);await p.waitForTimeout(800);
 // drag the tape part way and let go, then all the way
 const mid=async()=>{const r=await p.locator('.hero .grab').boundingBox();return [r.x+r.width/2,r.y+r.height/2]};
 let [x,y]=await mid();await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+30,y-40,{steps:5});await p.waitForTimeout(80);await p.screenshot({path:`tmp/${n}_f0.png`});await p.mouse.up();await p.waitForTimeout(700);console.log(n,'let go',await p.getAttribute('.hero','data-state'));
 [x,y]=await mid();await p.mouse.move(x,y);await p.mouse.down();for(let i=1;i<30;i++){await p.mouse.move(Math.min(w-4,x+i*14),y+i*(n=='m'?9:2));await p.waitForTimeout(12)}await p.mouse.up();await p.waitForTimeout(260);await p.screenshot({path:`tmp/${n}_f1.png`});await p.waitForTimeout(1300);console.log(n,'pulled',await p.getAttribute('.hero','data-state'));
 // sign
 await p.locator('.signbox').scrollIntoViewIfNeeded();await p.waitForTimeout(700);const s=await p.locator('.sign').boundingBox();await p.mouse.move(s.x+30,s.y+s.height*.6);await p.mouse.down();for(let i=0;i<50;i++)await p.mouse.move(s.x+30+i*4.5,s.y+s.height*.6+Math.sin(i*.8)*24*(1-i/70));await p.mouse.up();await p.screenshot({path:`tmp/${n}_f2.png`});await p.waitForTimeout(1050);await p.screenshot({path:`tmp/${n}_f3.png`});
 // empty submit, then book
 await p.locator('.extras .check').first().click();await p.locator('.checks .check').nth(1).click();await p.locator('form button[type=submit]').click();console.log(n,await p.textContent('.err'));
 await p.locator('.day').nth(2).click();await p.locator('.time').nth(3).click();await p.fill('[name=name]','Test Person');await p.fill('[name=country]','Portugal');await p.locator('form button[type=submit]').click();await p.waitForTimeout(700);await p.screenshot({path:`tmp/${n}_f4.png`});await p.waitForTimeout(1400);await p.screenshot({path:`tmp/${n}_f5.png`});
 console.log(await p.textContent('.subj'),'|',await p.textContent('.body'));console.log(decodeURIComponent(await p.getAttribute('.mail','href')).slice(0,120));
 await p.click('.copy');console.log(await p.textContent('.done'));
 const g=await p.locator('.g2').boundingBox();await p.mouse.move(g.x+38,g.y+38);await p.mouse.down();for(let i=1;i<30;i++){await p.mouse.move(Math.min(w-4,g.x+38+i*14),g.y+38+i*(n=='m'?9:2));await p.waitForTimeout(10)}await p.mouse.up();await p.waitForTimeout(1500);console.log(n,'reopened',await p.getAttribute('.book','data-state'),'sw',await p.evaluate(()=>document.documentElement.scrollWidth));}
await b.close();
