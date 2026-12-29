// node film.cjs <file|url> <out.jpg> [desk|phone] [frames]   a contact sheet of the page, scrolled with the wheel
const {createRequire}=require('module'),fs=require('fs'),path=require('path');
const r=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json');
let pw; try{pw=r('playwright')}catch{pw=r('@playwright/test')}
const [,,src,out,mode='desk',n='12']=process.argv;
const url=/^https?:/.test(src)?src:'file://'+path.resolve(src);
const [w,h]=mode==='phone'?[390,844]:[1440,900];
(async()=>{
 const b=await pw.chromium.launch({args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
 const c=await b.newContext({viewport:{width:w,height:h},hasTouch:mode==='phone',isMobile:mode==='phone',deviceScaleFactor:1});
 const p=await c.newPage(); const errs=[];
 p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
 await p.goto(url); const shots=[];
 const snap=async l=>shots.push([l,(await p.screenshot({type:'jpeg',quality:70})).toString('base64')]);
 await p.waitForTimeout(400); await snap('0.4 s'); await p.waitForTimeout(2600); await snap('3 s');
 const N=+n-2, H=await p.evaluate(()=>document.documentElement.scrollHeight-innerHeight);
 for(let i=1;i<=N;i++){ const to=H*i/N;
  if(mode==='phone') await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),to);
  else { let y=await p.evaluate(()=>scrollY),k=0; while(y<to-4&&k++<60){ await p.mouse.move(w/2,h/2); await p.mouse.wheel(0,Math.min(400,to-y)); await p.waitForTimeout(40); const z=await p.evaluate(()=>scrollY); if(z===y&&k>8)break; y=z; } }
  await p.waitForTimeout(700); await snap(Math.round(100*i/N)+' %'); }
 const cols=mode==='phone'?6:3, cw=mode==='phone'?270:600;
 const s=await b.newPage({viewport:{width:cols*cw,height:800}});
 await s.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},${cw}px);background:#222;font:12px sans-serif;color:#fff">`+shots.map(([l,d])=>`<div>${l}<img src="data:image/jpeg;base64,${d}" style="width:100%;display:block"></div>`).join(''));
 await s.waitForTimeout(300); await s.screenshot({path:out,fullPage:true,type:'jpeg',quality:75});
 console.log(out,'height',H+h,'errors',errs.length,errs.slice(0,3).join(' | ')); await b.close();
})();
