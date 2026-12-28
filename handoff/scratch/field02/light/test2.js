const {chromium}=require('playwright')
;(async()=>{
let browser=await chromium.launch({executablePath:'/workspace/.taste-tools/browser/tmp/chromium',args:['--no-sandbox']});
await Promise.all([[1440,900,'d'],[390,844,'m']].map(async([width,height,id])=>{
 const page=await browser.newPage({viewport:{width,height},isMobile:id=='m',hasTouch:id=='m'});
 page.on('pageerror',e=>console.log(e));
 await page.goto('file://'+process.cwd()+'/index.html')
 let snap=s=>page.screenshot({path:id+'s'+s+'.png'})
 await page.evaluate(()=>{index=1;scene()});await page.waitForTimeout(1380)
 await snap(0)
 await page.locator('#action').click()
 await page.waitForTimeout(1400)
 await snap(1)
}))
await browser.close()
})().catch(err=>{console.error(err);process.exit(1)})
