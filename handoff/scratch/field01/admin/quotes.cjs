const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({executablePath:'/workspace/.taste-tools/browser/tmp/chromium'});
try{
for(const width of [1366,390]){
 const ctx=await browser.newContext({viewport:{width,height:900},isMobile:width<500,hasTouch:width<500,offline:true,reducedMotion:'reduce'});
 const p=await ctx.newPage();
 p.setDefaultTimeout(18000);
 p.on('pageerror',e=>{console.error(e.message);process.exitCode=1});
 await p.goto('file:///workspace/Side-B/Review.html');
 for(const id of 'ABC'){
  try{
    await p.locator('[data-id='+id+']').click();
    const f=p.frameLocator('iframe[title="Site '+id+'"]');
    await f.locator('form').first().waitFor({state:'attached'});
    if(!await f.locator('form').first().isVisible())await f.getByRole('button',{name:/quote/i}).first().click();
    const form=f.locator('form').first();
    await form.locator('button').first().click();
    assert.equal(await f.locator('a[href^="mailto:hello@sideb.example?"]').count(),0);
    for(const input of await form.locator('input,textarea').all()){
      const type=await input.getAttribute('type');
      const name=(await input.getAttribute('name')||'').toLowerCase();
      const value=type==='number'?'100':type==='email'?'visitor@example.invalid':type==='date'?'2030-10-12':name==='timing'?'October':name==='name'?'Sam':name==='band'||name==='project'?'Bugs & Roses':'Black + gold';
      await input.fill(value);
    }
    await form.locator('button').first().click();
    const link=f.locator('a[href^="mailto:hello@sideb.example?"]').first();
    await link.waitFor({state:'visible'});
    const draft=new URL(await link.getAttribute('href'));
    const str=draft.searchParams.get('subject')+' '+draft.searchParams.get('body');
    for(const t of ['100','Bugs & Roses','Black + gold'])assert(str.includes(t),id+' missing '+t);
    console.log(id,width,'empty stopped, draft address and quantity, band and notes OK');
  }catch(e){console.error(id,width,e.message.slice(0,480));process.exitCode=1}
 }
 await ctx.close();
}
}finally{await browser.close()}
})()
