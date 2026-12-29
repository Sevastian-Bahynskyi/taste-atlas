import {launch} from './pw.mjs';const[,,out,w,h]=process.argv;const b=await launch();const p=await b.newPage({viewport:{width:+w,height:+h},deviceScaleFactor:1});p.on('pageerror',e=>console.log('PE',e.stack.slice(0,900)));
await p.goto('file://'+process.cwd()+'/../site/index.html');await p.waitForTimeout(1300);
const hem=await p.evaluate(()=>{const r=document.querySelector('#hem').getBoundingClientRect();return r.top+r.height*.6});
const x=+w*.45;let i=0;const s=n=>p.screenshot({path:`${out}-${String(i++).padStart(2,'0')}-${n}.png`});
await p.mouse.move(x,hem-200);await p.mouse.move(x,hem);await p.waitForTimeout(500);await s('hover');
await p.mouse.down();await p.waitForTimeout(250);await s('grab');for(let k=1;k<=8;k++){await p.mouse.move(x+k*4,hem-k*22);await p.waitForTimeout(20);}await p.waitForTimeout(250);await s('up');
for(let k=1;k<=8;k++){await p.mouse.move(x+30,hem-176+k*30);await p.waitForTimeout(12);}
for(const t of [150,300,300,300,400,500,500,600])0;
const t0=Date.now();for(const n of ['a','b','c','d','e','f'])await s(n+(Date.now()-t0)),await p.waitForTimeout(250);await p.mouse.up();
await p.waitForTimeout(2500);await s('end');
console.log(await p.evaluate(async()=>{ // frame cost while it shakes
 const d=[];let l=performance.now();document.querySelector('#shake').click();await new Promise(r=>setTimeout(r,1800));document.querySelector('#shake').click();l=performance.now();await new Promise(r=>{const f=n=>{d.push(n-l);l=n;d.length<150?requestAnimationFrame(f):r()};requestAnimationFrame(f)});d.sort((a,b)=>a-b);return 'median '+d[75].toFixed(1)+' p95 '+d[142].toFixed(1)+' max '+d[149].toFixed(1)}));
await b.close();
