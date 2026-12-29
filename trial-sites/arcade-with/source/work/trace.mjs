import {createRequire} from 'module';
const {chromium}=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
const b=await chromium.launch({args:['--use-angle=metal','--enable-gpu']});
for(const [w,h] of [[1440,900],[390,844]]){const p=await b.newPage({viewport:{width:w,height:h}});await p.goto('file://'+process.cwd()+'/dev.html');await p.waitForTimeout(2000);
await p.evaluate(()=>{__ft.S.next=1e9;__ft.S.push=.37;__ft.S.pushT=1e9});const o=[];const g=()=>p.evaluate(()=>{const q=__ft.ball;return [q.x|0,q.y|0,q.steps,q.floor,q.state[0],q.sp&&+q.sp.toFixed(1)].join(',')});for(let i=0;i<8;i++){await p.waitForTimeout(400);o.push(await g())}await p.evaluate(()=>{__ft.S.push=-.37});o.push('LEFT');for(let i=0;i<10;i++){await p.waitForTimeout(400);o.push(await g())}console.log(w,await p.evaluate(()=>JSON.stringify(__ft.L.rooms.map(r=>r.f|0))+' x0 '+__ft.L.x0+' SW '+__ft.L.SW),o.join(' | '));await p.close();}
await b.close();
