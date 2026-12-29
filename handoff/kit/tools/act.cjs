// node act.cjs <file> <out dir> <steps.json|inline json> [phone]   steps: ["shot","name"],["click","css"],["drag","css",dx,dy,hold],["dragxy",x,y,dx,dy,hold],["wait",ms],["scroll",y],["key","Tab"],["fill","css","text"],["hover","css"],["to",0.5]
const {createRequire}=require('module'),path=require('path'),fs=require('fs');
const r=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json');
let pw; try{pw=r('playwright')}catch{pw=r('@playwright/test')}
const [,,src,out,st,mode]=process.argv; fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await pw.chromium.launch({args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
 const ph=mode==='phone'; const c=await b.newContext(ph?{viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2}:{viewport:{width:1440,height:900}});
 const p=await c.newPage(); p.on('pageerror',e=>console.log('ERR',e.message)); p.on('console',m=>m.type()==='error'&&console.log('CON',m.text()));
 await p.goto(/^https?:/.test(src)?src:'file://'+path.resolve(src)); await p.waitForTimeout(2500);
 for(const s of JSON.parse(st)){ try{
  if(s[0]==='shot') await p.screenshot({path:`${out}/${s[1]}.jpg`,type:'jpeg',quality:80});
  if(s[0]==='click') await p.locator(s[1]).first().click({timeout:4000});
  if(s[0]==='hover') await p.locator(s[1]).first().hover({timeout:4000});
  if(s[0]==='fill') await p.locator(s[1]).first().fill(s[2],{timeout:4000});
  if(s[0]==='wait') await p.waitForTimeout(s[1]);
  if(s[0]==='key') await p.keyboard.press(s[1]);
  if(s[0]==='scroll') {await p.mouse.move(700,450);for(let i=0;i<Math.ceil(s[1]/200);i++){await p.mouse.wheel(0,200);await p.waitForTimeout(30)}}
  if(s[0]==='to') {await p.evaluate(k=>scrollTo({top:k*(document.documentElement.scrollHeight-innerHeight),behavior:'instant'}),s[1]);await p.waitForTimeout(900)}
  if(s[0]==='sel') await p.evaluate(q=>document.querySelector(q)?.scrollIntoView({block:'center',behavior:'instant'}),s[1]);
  if(s[0]==='text') console.log((await p.evaluate(()=>document.body.innerText)).slice(0,s[1]||3000));
  if(s[0]==='eval') console.log(await p.evaluate(s[1]));
  if(s[0]==='drag'||s[0]==='dragxy'){ let x,y,o; if(s[0]==='drag'){const q=await p.locator(s[1]).first().boundingBox();x=q.x+q.width/2;y=q.y+q.height/2;o=2}else{x=s[1];y=s[2];o=3}
   await p.mouse.move(x,y);await p.mouse.down();for(let i=1;i<=20;i++){await p.mouse.move(x+s[o]*i/20,y+s[o+1]*i/20);await p.waitForTimeout(25)} if(s[o+2]){await p.waitForTimeout(s[o+2]);await p.screenshot({path:`${out}/held.jpg`,type:'jpeg',quality:80})} await p.mouse.up();}
 }catch(e){console.log('FAIL',JSON.stringify(s),e.message.split('\n')[0])} }
 await b.close();
})();
