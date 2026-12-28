const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const review=pathToFileURL(path.resolve(__dirname,'../../../Side-B-02/Review.html')).href;
const draftSelector='a[href^="mailto:hello@sideb.example?"]';
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/workspace/.taste-tools/browser/tmp/chromium'});
try{
for(const width of [1366,390]){
 const touch=width<500;
 const ctx=await browser.newContext({viewport:{width,height:900},isMobile:touch,hasTouch:touch,offline:true,reducedMotion:'reduce'});
 const p=await ctx.newPage(), activate=target=>touch?target.tap():target.click();
 p.setDefaultTimeout(14000);
 p.on('pageerror',e=>{console.error(e.message);process.exitCode=1});
 p.on('request',req=>{if(/^https?:/.test(req.url())){console.error('Remote resource attempted');process.exitCode=1}});
 await p.goto(review);
 for(const id of process.argv[2]||'DEFA'){
  try{
    await activate(p.locator('[data-id='+id+']'));
    const f=p.frameLocator('iframe[title="Site '+id+'"]');
    await f.locator('body').waitFor();
    const form=f.locator('form').first();
    await form.waitFor({state:'attached'});
    if(!await form.isVisible())await activate(f.getByRole('button',{name:/quote/i}).first());
    await form.waitFor({state:'visible'});
    const submit=form.getByRole('button',{name:/draft|email|preview|prepare|quote|request|continue|review/i}).last();
    await activate(submit);
    await p.waitForTimeout(100);
    assert.equal(await f.locator(draftSelector+':visible').count(),0);
    for(const input of await form.locator('input:visible,textarea:visible').all()){
      const type=await input.getAttribute('type');
      if(['hidden','submit','button','checkbox','radio'].includes(type))continue;
      const name=[await input.getAttribute('name'),await input.getAttribute('id'),await input.getAttribute('placeholder')].join(' ').toLowerCase();
      const value=await input.evaluate(el=>el.tagName==='TEXTAREA')?'Black + gold':type==='number'||/qty|quantity|count|number of/.test(name)?'100':type==='email'?'visitor@example.invalid':type==='date'?'2030-10-12':/timing|due|date|deadline/.test(name)?'October':/band|group|project name|artist/.test(name)||name.trim()==='project'?'Bugs & Roses':/your name|^name /.test(name)?'Sam':'Black + gold';
      await input.fill(value);
    }
    await activate(submit);
    const link=f.locator(draftSelector).first();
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
