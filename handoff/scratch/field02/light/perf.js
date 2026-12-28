const {chromium}=require('playwright')
;(async()=>{
let browser=await chromium.launch({executablePath:'/workspace/.taste-tools/browser/tmp/chromium',args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 page.on('pageerror',e=>console.log(e));
 await page.goto('file://'+process.cwd()+'/index.html')
 let perf=await page.evaluate(async()=>{
 let dt=[],start=performance.now(),now=start;
 await new Promise(resolve=>requestAnimationFrame(function tick(t){
 dt.push(t-now);now=t;if(t-start>4000)resolve();else requestAnimationFrame(tick)
 }))
 return dt.map(t=>Math.round(t));
 })
 console.log(perf);
 console.log(await page.evaluate(async()=>{
 toggle();let dt=[],start=performance.now(),now=start;
 await new Promise(resolve=>requestAnimationFrame(function tick(t){dt.push(t-now);now=t;if(t-start>1650)resolve();else requestAnimationFrame(tick)}));return dt.map(t=>Math.round(t))}))
 await browser.close()
})().catch(err=>{console.error(err);process.exit(1)})
