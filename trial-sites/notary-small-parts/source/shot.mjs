import {createRequire} from 'node:module';const {chromium}=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
const b=await chromium.launch({args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});const which=process.argv[2]||'all';
const url='file:///Users/seva/Developer/personal/taste-atlas/.handoff/side-b/trial-3/two/site/index.html';
const mk=async(w,h,m)=>{const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:m?2:1,hasTouch:!!m,isMobile:!!m});const p=await c.newPage();p.on('console',e=>['error','warning'].includes(e.type())&&console.log(e.type(),e.text()));p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(url);await p.waitForTimeout(900);return p};
const run={
 async hero(){const p=await mk(1440,900);await p.screenshot({path:'tmp/h0.png'});await p.click('.undo');for(let i=1;i<5;i++){await p.waitForTimeout(170);await p.screenshot({path:`tmp/h${i}.png`})}await p.waitForTimeout(1500);await p.screenshot({path:'tmp/h5.png'})},
 async objs(){const p=await mk(1440,900);for(const id of ['bouquet','suitcase','books','register','cake']){await p.click(`.tile[data-id=${id}]`);await p.waitForTimeout(2200);await p.screenshot({path:`tmp/o_${id}.png`})}},
 async page(){const p=await mk(1440,900);await p.addStyleTag({content:'html{scroll-behavior:auto!important}'});let i=0;const H=await p.evaluate(()=>document.documentElement.scrollHeight);for(let y=0;y<H;y+=850){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(250);await p.screenshot({path:`tmp/p${i++}.png`})}console.log(i,H)},
 async phone(){const p=await mk(390,844,1);await p.addStyleTag({content:'html{scroll-behavior:auto!important}'});let i=0;const H=await p.evaluate(()=>document.documentElement.scrollHeight);console.log('sw',await p.evaluate(()=>document.documentElement.scrollWidth));for(let y=0;y<H;y+=800){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(250);await p.screenshot({path:`tmp/m${String(i++).padStart(2,'0')}.png`})}console.log(i,H)}
};
for(const k of which.split(','))await run[k]();await b.close();
