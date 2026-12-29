import {createRequire} from 'module';
const {chromium}=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
const U='file:///Users/seva/Developer/personal/taste-atlas/.handoff/side-b/night/runs/physio-2/site/index.html';
const b=await chromium.launch();
for(const [n,w,h,m] of [['d',1440,900,0],['m',390,844,1]].filter(x=>!process.argv[2]||process.argv[2].includes(x[0]))){
 const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:m?2:1,hasTouch:!!m,isMobile:!!m});const p=await c.newPage();
 p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',e=>e.type()==='error'&&console.log('CON',e.text()));
 await p.goto(U);await p.waitForTimeout(4200);await p.screenshot({path:`s-${n}-0.png`});
 const H=await p.evaluate(()=>document.documentElement.scrollHeight);console.log(n,'height',H,'sw',await p.evaluate(()=>document.documentElement.scrollWidth));
 let i=1;for(const id of ['cost','first','who','room','book','find']){await p.evaluate(id=>{document.documentElement.style.scrollBehavior='auto';(document.getElementById(id)||document.querySelector('.'+id)).scrollIntoView()},id);await p.waitForTimeout(id==='cost'?3000:500);await p.screenshot({path:`s-${n}-${i++}-${id}.png`})}
 await c.close();
}
await b.close();
