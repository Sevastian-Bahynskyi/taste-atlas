import {createRequire} from 'module';const pw=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
const b=await pw.chromium.launch({headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
for(const [n,w,h] of [['w',1920,1080],['t',820,1180],['s',320,568]]){
const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:n=='s'?2:1,hasTouch:n=='s',isMobile:n=='s'});
p.on('console',m=>console.log('C',m.text()));p.on('pageerror',e=>console.log('E',e.message));
await p.goto('file://'+process.cwd()+'/dev.html');await p.waitForTimeout(700);
await p.click('#shake');
// frame timing during wave
console.log(n,await p.evaluate(()=>new Promise(r=>{const a=[];let l=performance.now();const f=t=>{a.push(performance.now()-l);l=performance.now();a.length<150?requestAnimationFrame(f):r({avg:a.reduce((x,y)=>x+y)/a.length,max:Math.max(...a),tier:__v().tier});};requestAnimationFrame(f);})));
await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth,h:document.documentElement.scrollHeight,sm:__v().smooth})));
await p.screenshot({path:`f_${n}0.png`});
const H=await p.evaluate(()=>document.documentElement.scrollHeight);let i=1;
for(let y=h;y<H;y+=h){await p.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),y);await p.waitForTimeout(150);await p.screenshot({path:`f_${n}${i++}.png`});}
await p.close();}
await b.close();
