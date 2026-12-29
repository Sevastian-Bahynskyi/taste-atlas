import {createRequire} from 'module';
const {chromium}=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
const U='file:///Users/seva/Developer/personal/taste-atlas/.handoff/side-b/night/runs/physio-2/site/index.html';
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(U);await p.waitForTimeout(1500);
for(const [i,[t,v]] of [['Neck',null],['Shoulder',165],['Elbow and wrist',null],['Lower back',null],['Lower back',75],['Hip',null],['Hip',110],['Knee',null],['Ankle and foot',null]].entries()){
 await p.click(`.joints button:text-is("${t}")`);if(v!=null)await p.$eval('#range',(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},v);
 await p.waitForTimeout(1800);await p.screenshot({path:`p-${i}.png`,clip:{x:500,y:0,width:940,height:900}});
 if(v==null){await p.evaluate(()=>{document.documentElement.style.scrollBehavior='auto';document.querySelector('.course').scrollIntoView()});await p.waitForTimeout(2600);await p.screenshot({path:`c-${i}.png`,clip:{x:0,y:0,width:1440,height:680}});await p.evaluate(()=>scrollTo(0,0));}
}
await b.close();
