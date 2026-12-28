const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
const page=await browser.newPage({viewport:{width:1366,height:900}});
page.on('pageerror',console.log);
await page.setContent('<iframe sandbox="allow-scripts allow-modals" width="1180" height="800"></iframe>');await page.locator("iframe").evaluate((e,s)=>e.srcdoc=s,require("fs").readFileSync("index.html","utf8"));const f=page.frames()[1];
await f.locator('.print').first().click();
await page.keyboard.press('ArrowRight');console.log(await f.locator('#viewer').innerText());
await page.keyboard.press('Escape');
for(let [k,v] of Object.entries({Name:'Bob',Email:'bob@example.org',Project:'Test & Co.',Quantity:'42'}))await f.fill('[name='+k+']',v);
await f.click('#prepare');
console.log(await f.locator('#mail').getAttribute('href'));
await browser.close();
})();
