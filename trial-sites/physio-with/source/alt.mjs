import {createRequire} from 'node:module';
const {chromium}=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
const U=process.argv[2];
for(const [n,args,o] of [['nogl',['--disable-3d-apis'],{}],['calm',['--use-angle=metal','--enable-gpu'],{reducedMotion:'reduce'}]]){
 const b=await chromium.launch({args}); const p=await b.newPage({viewport:{width:1440,height:900},...o}); p.on('console',m=>m.type()==='error'&&console.log(n,m.text())); p.on('pageerror',e=>console.log(n,'PE',e.message));
 await p.goto(U); await p.waitForTimeout(1200); await p.screenshot({path:`shots/${n}-0.png`}); 
 // keyboard only
 for(let i=0;i<9;i++)await p.keyboard.press('Tab'); console.log(n,'focus',await p.evaluate(()=>document.activeElement.textContent.trim().slice(0,30)));
 await p.evaluate(()=>document.querySelector('.sign button').focus()); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('Enter'); await p.waitForTimeout(n==='calm'?250:2600); 
 console.log(n,await p.evaluate(()=>document.querySelector('.about h2').firstChild.textContent+' | '+document.activeElement.textContent)); await p.screenshot({path:`shots/${n}-1.png`});
 await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300); console.log(n,await p.evaluate(()=>document.querySelector('.about h2').firstChild.textContent)); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
 console.log(n,await p.evaluate(()=>document.activeElement.textContent+' open:'+document.documentElement.className)); await b.close();}
