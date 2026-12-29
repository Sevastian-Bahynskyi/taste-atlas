import {createRequire} from 'module';
const pw=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
const U='file:///Users/seva/Developer/personal/taste-atlas/.handoff/side-b/night/runs/physio-2/site/index.html';
for(const n of ['chromium','webkit','firefox']){let b;try{b=await pw[n].launch()}catch{console.log(n,'not installed');continue}
 const p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>console.log(n,'ERR',e.message));await p.goto(U);await p.waitForTimeout(3500);
 console.log(n,'ms per frame',await p.evaluate(()=>new Promise(r=>{let i=0,t=performance.now();const f=()=>++i<90?requestAnimationFrame(f):r(((performance.now()-t)/90).toFixed(1));requestAnimationFrame(f)})));
 await p.focus('.joints li:nth-child(6) button');await p.keyboard.press('Enter');await p.focus('#range');for(let i=0;i<20;i++)await p.keyboard.press('ArrowRight');await p.waitForTimeout(900);console.log(n,'keyboard',await p.textContent('#stop'));
 await p.screenshot({path:`z-${n}.png`});
 await p.evaluate(()=>{document.documentElement.style.scrollBehavior='auto';document.querySelector('.ruler').scrollIntoView({block:'center'})});await p.waitForTimeout(500);await p.screenshot({path:`z-${n}-ruler.png`});
 await p.evaluate(()=>document.querySelector('#book').scrollIntoView());await p.click('#fJoint label:has-text("Something else")');await p.waitForTimeout(400);console.log(n,await p.textContent('#noteL'),await p.isVisible('#fSideW'),await p.isVisible('#fGo'),await p.isVisible('#fShowWrap'));
 await b.close()}
const s=(await import('fs')).readFileSync(new URL(U),'utf8');console.log('http refs',(s.match(/https?:\/\/[^"' )]+/g)||[]),'comments',(s.match(/<!--/g)||[]).length,'storage',/localStorage|sessionStorage/.test(s));
