const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:1366,height:900}});
page.on('pageerror',console.log);
await page.setContent(require("fs").readFileSync("index.html","utf8"));await page.evaluate(()=>document.fonts.ready);
await page.screenshot({path:'wide.png',fullPage:true});
await page.setViewportSize({width:390,height:844});await page.screenshot({path:'phone.png'});
await page.locator('.print').first().click();
await page.keyboard.press('ArrowRight');console.log(await page.locator('#viewer').innerText());
await page.keyboard.press('Escape');
for(let [k,v] of Object.entries({Name:'Bob',Email:'bob@example.org',Project:'Test & Co.',Quantity:'42'}))await page.fill('[name='+k+']',v);
await page.click('#prepare');
console.log(await page.locator('#mail').getAttribute('href'));
await browser.close();
})();
