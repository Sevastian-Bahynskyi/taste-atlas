(async()=>{
let b=await require('playwright').chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
for(let [width,height] of [[1440,900],[390,844]]){
let p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'})
p.on('pageerror',console.error)
p.setDefaultTimeout(6000)
await p.setContent('<iframe sandbox="allow-scripts allow-modals" style="border:none;width:100vw;height:100vh"></iframe>');await p.locator('iframe').evaluate((el,html)=>el.srcdoc=html,require('fs').readFileSync('index.html','utf8'));let f=p.frameLocator('iframe')
await p.evaluate(()=>document.fonts.ready)
await f.locator('.stack').first().click()
await f.locator('.work').first().click()
await f.locator('#next').first().click()
await p.keyboard.press('Escape')
await f.locator('.quote').first().click()
await f.locator('input[name=Band]').fill('A & B')
await f.locator('input[type=email]').fill('band@a.co')
await f.locator('input[type=number]').fill('30')
await f.locator('form button').first().click()
console.log(await f.locator('#mail').getAttribute('href'))
}
await b.close()
})();
