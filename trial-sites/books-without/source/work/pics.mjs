import {createRequire} from 'module';import fs from 'fs';const pw=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
const b=await pw.chromium.launch({headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
for(const [w,h,k] of [[390,844,'ab'],[1440,900,'cd']]){const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:2});await p.goto('file://'+process.cwd()+'/dev.html');await p.waitForTimeout(800);
for(const [i,t] of [[0,-1],[1,'smooth']]){const u=await p.evaluate(t=>{__set({hz:0});__at(t);const c=document.querySelector('#cloth');const q=c.width>1700?1700/c.width:1,d=document.createElement('canvas');d.width=c.width*q;d.height=c.height*q;d.getContext('2d').drawImage(c,0,0,d.width,d.height);return d.toDataURL('image/webp',.74);},t);const f=Buffer.from(u.split(',')[1],'base64');fs.writeFileSync(`pic-${k[i]}.webp`,f);console.log(k[i],f.length);}await p.close();}
await b.close();
