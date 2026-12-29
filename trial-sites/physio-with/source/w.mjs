import {createRequire} from 'node:module';
const {chromium}=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
const b=await chromium.launch({args:['--use-angle=metal','--enable-gpu']});const p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>console.log('PE',e.message));
await p.goto(process.argv[2]);await p.waitForTimeout(800);
const cur=()=>p.evaluate(()=>document.querySelector('.about h2')?.firstChild.textContent+' '+document.documentElement.className);
await p.mouse.click(1120,540);await p.waitForTimeout(120);await p.screenshot({path:'shots/w0.png'});console.log('hill press',await cur());
// impatient: press five places within a second, then escape
for(const i of ['neck','foot','back','hip','shoulder']){await p.evaluate(i=>document.querySelector(`.ridge [data-go=${i}]`).click(),i);await p.waitForTimeout(150)}
await p.waitForTimeout(2600);console.log('quick',await cur(),'flowers',await p.evaluate(()=>[...document.querySelectorAll('.bloom')].map(x=>x.dataset.id).join()));await p.screenshot({path:'shots/w1.png'});
await p.keyboard.press('Escape');await p.waitForTimeout(5500);console.log('back',await p.evaluate(()=>document.documentElement.className+' '+document.querySelectorAll('.bloom').length));await p.screenshot({path:'shots/w2.png'});
await p.mouse.move(500,460);for(let i=0;i<30;i++){await p.mouse.move(500+i*14,470+Math.sin(i/4)*40);await p.waitForTimeout(16)}await p.screenshot({path:'shots/w3.png'});
await p.click('#still');console.log(await p.innerText('#still'));
await p.click('#nextfree');await p.waitForTimeout(1500);console.log(await p.innerText('#say'),'|',await p.innerText('#open'));await p.screenshot({path:'shots/w4.png'});
await p.click('#frieze [data-go=foot]');await p.waitForTimeout(2800);console.log('frieze',await cur(),await p.evaluate(()=>scrollY));await p.screenshot({path:'shots/w5.png'});
await b.close();
