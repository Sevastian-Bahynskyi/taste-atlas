import {createRequire} from 'module';
const {chromium}=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
const b=await chromium.launch({args:['--use-angle=metal','--enable-gpu']});
for(const [w,h] of [[1440,900],[390,844]]){const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file://'+process.cwd()+'/dev.html');await p.waitForTimeout(2000);
const fl=[];await p.evaluate(()=>{__ft.S.next=1e9;__ft.S.push=.37;__ft.S.pushT=1e9});for(let i=0;i<10;i++){await p.waitForTimeout(400);fl.push(await p.evaluate(()=>__ft.ball.floor))}await p.evaluate(()=>{__ft.S.push=-.37});for(let i=0;i<14;i++){await p.waitForTimeout(400);fl.push(await p.evaluate(()=>__ft.ball.floor))}console.log(w,'ball floors',fl.join(''));
await p.evaluate(()=>{__ft.S.push=0;__ft.S.next=0});
for(let i=0;i<14;i++){await p.evaluate(i=>{const r=Math.random();if(r<.5){__ft.S.push=(r-.25)*1.6;__ft.S.pushT=__ft.S.t+1}else __ft.startFlood(__ft.machines[i%6]);if(r>.9)__ft.endFlood(true);},i);await p.waitForTimeout(1300);}
await p.evaluate(()=>__ft.endFlood(true));await p.waitForTimeout(8000);
console.log(await p.evaluate(()=>[__ft.S.mode,__ft.S.flood&&__ft.S.flood.id,__ft.items.filter(o=>o.state!=='home').map(o=>o.kind+o.state),'no hat '+__ft.people.filter(o=>!o.hat).length,'loose hats '+__ft.hats.length,__ft.items.filter(o=>Math.abs(o.x-o.home.x)>40).length,__ft.ball.state]));await p.close();}
await b.close();
