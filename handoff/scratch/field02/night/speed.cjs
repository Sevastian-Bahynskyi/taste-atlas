const {chromium}=require('playwright');
(async()=>{
let b=await chromium.launch({executablePath:'/workspace/.taste-tools/browser/tmp/chromium'});
let page=await b.newPage({viewport:{width:1280,height:720}});
let start=Date.now();
page.on('pageerror',err=>console.error(err));page.on('console',ev=>console.log(ev.type(),ev.text().slice(0,250)));
await page.goto('file://'+process.cwd()+'/index.html');
console.log('load',Date.now()-start)
await page.waitForTimeout(900);console.log('900ms',Date.now()-start);
await page.screenshot({path:'start.png'});console.log('shot',Date.now()-start);
for(let id of ['next','prev','split']){
 await page.click('#'+id);console.log('click',Date.now()-start)
 let result=await page.evaluate(async()=>{let arr=[],start=performance.now(),p=start;while(p-start<1200){await new Promise(r=>requestAnimationFrame(r));let t=performance.now();arr.push(Math.round(t-p));p=t;}return arr;})
 console.log(result,Date.now()-start);
 await page.screenshot({path:id+'.png'});console.log('shot',Date.now()-start);
}
await b.close()
})().catch(err=>{console.error(err);process.exit(1)});
