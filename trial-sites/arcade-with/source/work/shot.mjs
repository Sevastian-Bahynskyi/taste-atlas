import {createRequire} from 'module';
const {chromium}=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
const [,,url,out,w='1000',h='600',wait='500']=process.argv;
const b=await chromium.launch();const p=await b.newPage({viewport:{width:+w,height:+h}});
p.on('console',m=>console.log(m.type(),m.text()));p.on('pageerror',e=>console.log('ERR',e.stack.split('\n').map(s=>s.replace(/file:.*dev.html/,'')).slice(0,9).join('\n')));
await p.goto(url);await p.waitForTimeout(+wait);await p.screenshot({path:out});await b.close();
