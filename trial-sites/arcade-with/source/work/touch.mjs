import {createRequire} from 'module';
const {chromium}=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
const b=await chromium.launch({args:['--use-angle=metal','--enable-gpu']});const x=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await x.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+process.cwd()+'/dev.html');await p.waitForTimeout(2500);const c=await x.newCDPSession(p);
const T=(type,X,Y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:X,y:Y}]});
await T('touchStart',200,330);for(let i=1;i<14;i++){await T('touchMove',200+i*11,330+i);await p.waitForTimeout(16);}await p.waitForTimeout(900);console.log('sideways',await p.evaluate(()=>[(__ft.S.th*57.3).toFixed(1),scrollY]));await p.screenshot({path:'s-q1.png'});await T('touchEnd');await p.waitForTimeout(1200);await p.screenshot({path:'s-q2.png'});await p.waitForTimeout(16000);
await p.evaluate(()=>__ft.endFlood(true));await p.waitForTimeout(4000);
await T('touchStart',200,500);for(let i=1;i<20;i++){await T('touchMove',200,500-i*20);await p.waitForTimeout(16);}await T('touchEnd');await p.waitForTimeout(1500);console.log('up',await p.evaluate(()=>[(__ft.S.th*57.3).toFixed(1),scrollY,document.documentElement.dataset.at]));await p.screenshot({path:'s-q3.png'});
for(const [n,k] of [['q4','Machines'],['q5','Drinks'],['q6','Party room'],['q7','Hours']]){await p.tap(`#nav a:has-text("${k}")`);await p.waitForTimeout(2200);await p.screenshot({path:`s-${n}.png`});}
await p.tap('#nav a:has-text("Machines")');await p.waitForTimeout(2000);await p.tap('.mbtn:nth-child(2)');await p.waitForTimeout(5200);for(let i=0;i<14;i++){await p.tap('#pads button:nth-child(3)');await p.waitForTimeout(60);}console.log('moth',await p.evaluate(()=>__ft.S.flood&&__ft.S.flood.moths.map(m=>[m.n,m.x.toFixed(2),m.hum])));await p.screenshot({path:'s-q8.png'});
await b.close();
