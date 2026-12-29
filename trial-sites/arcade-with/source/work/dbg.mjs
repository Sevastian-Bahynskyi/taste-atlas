import {createRequire} from 'module';
const {chromium}=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
const b=await chromium.launch();const p=await b.newPage();await p.goto('file:///Users/seva/Developer/personal/taste-atlas/.handoff/side-b/night/runs/arcade-2/work/dev.html');await p.waitForTimeout(800);
console.log(await p.evaluate(()=>{const o=[];for(const [w,h] of [[36,54],[103.17,131.15],[103,131],[127.69,131.24],[150,10]]){try{Matter.Bodies.rectangle(1,1,w,h,{});o.push('ok')}catch(e){o.push(w+' '+e.message)}}
const r=[];'L 0 0 L 103.17 0 L 103.17 131.15 L 0 131.15'.replace(/L?\s*([-\d.e]+)[\s,]*([-\d.e]+)*/gi,(e,t,q)=>{r.push([t,q])});o.push(JSON.stringify(r));return o}));await b.close();
