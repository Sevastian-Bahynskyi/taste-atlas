const {chromium}=require('playwright');
const fs=require('fs');
(async()=>{
let b=await chromium.launch({executablePath:'/workspace/.taste-tools/browser/tmp/chromium'});
let phone=!!process.env.PHONE;
const W=Number(process.env.W)||(phone?390:1440),H=Number(process.env.H)||(phone?844:900);
let page=await b.newPage({viewport:{width:W,height:H},isMobile:phone,hasTouch:phone,deviceScaleFactor:1});
page.on('pageerror',err=>console.error(err));page.on('console',ev=>console.log(ev.type(),ev.text().slice(0,250)));
await page.goto('file://'+process.cwd()+'/index.html');
const shot=async n=>page.screenshot({path:(phone?'m':'d')+n+'.png',timeout:20000});
await page.waitForTimeout(1500);await shot('start');
if(process.env.FAST){await b.close();return}
await page.click('#split');await page.waitForTimeout(350);await shot('opening');await page.waitForTimeout(1300);await shot('split');
await page.click('#split');await page.waitForTimeout(950);
await page.click('#next');await page.waitForTimeout(195);await shot('turning');await page.waitForTimeout(1050);await shot('next');
await page.click('#next');await page.waitForTimeout(1150);await shot('velvet');
await page.click('#quote');await page.waitForTimeout(460);await shot('quote');
await page.fill('#band','The Chimes & Wood');await page.fill('#qty','250');await page.fill('#notes','Test run\n& <> "é".');await page.click('#review');await page.waitForTimeout(300);await shot('draft');
console.log(await page.getAttribute('#mail','href'));
await b.close()
})().catch(err=>{console.error(err);process.exit(1)});
