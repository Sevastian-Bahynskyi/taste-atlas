const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const review=pathToFileURL(path.resolve(__dirname,'../../../Side-B-02/Review.html')).href;
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/workspace/.taste-tools/browser/tmp/chromium'});
try{
for(const width of [1366,390]){
 const touch=width<500;
 const ctx=await browser.newContext({viewport:{width,height:900},isMobile:touch,hasTouch:touch,offline:true,reducedMotion:'no-preference'});
 const p=await ctx.newPage(), activate=target=>touch?target.tap():target.click();
 p.setDefaultTimeout(17500);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('External request')});
 await p.goto(review);
 for(const id of process.argv[2]||'DEFA'){
  try{
    if(await p.locator('[data-id='+id+']').getAttribute('aria-pressed')!=='true')
      await activate(p.locator('[data-id='+id+']'));
    const currentFrame=async()=>{
      await p.waitForSelector('iframe[title="Site '+id+'"]');
      const frame=p.frames().find(frame=>frame.parentFrame()===p.mainFrame());
      assert(frame);
      await frame.waitForLoadState('domcontentloaded');
      return frame;
    };
    let f=await currentFrame();
    const loc=selector=>f.locator(selector).first();
    if(id==='A'){
      await activate(loc('button.print'));
      await loc('dialog#viewer').waitFor();
      const names=[];
      for(let i=0;i<4;i++){
        names.push(await loc('#viewer #band').innerText());
        if(i!==3)await activate(f.getByRole('button',{name:'Next print'}));
      }
      assert.equal(new Set(names).size,3);
      assert.equal(names[0],names[3]);
      await activate(f.getByRole('button',{name:'Close preview'}));
      assert.equal(errors.length,0,errors.join(', '));
      console.log(id,width,'all three prints and return OK');
      continue;
    }
    await loc('#next').waitFor();
    await loc('body').evaluate(()=>document.fonts.ready);
    await p.waitForTimeout(1450);
    const shot=phase=>p.screenshot({path:path.join(__dirname,id+'-'+width+'-'+phase+'.jpg'),quality:83});
    const checkPrint=async n=>loc('body').evaluate((body,n)=>new Promise((resolve,reject)=>{
      const start=performance.now();
      function read(){
        if(body.querySelector('#num,.row b')?.textContent.trim().startsWith('0'+n))return resolve();
        if(performance.now()-start>8500)return reject(Error('Print '+n+' failed to appear'));
        setTimeout(read,75);
      }read();
    }),n);
    await checkPrint(1);
    const before=await shot('start');
    const panels=await loc('.panel.top').isVisible();
    if(panels)await activate(loc('.panel.top'));
    const control=loc('#action,#split,#view .ink');
    await control.waitFor();
    const attr=await control.getAttribute('aria-expanded')!==null?'aria-expanded':'aria-pressed';
    const initial=await control.getAttribute(attr);assert(['true','false'].includes(initial));
    await activate(control);
    await p.waitForTimeout(240);
    const during=await shot('during');
    await p.waitForTimeout(1400);
    const after=await shot('end');
    assert(!before.equals(after)&&!during.equals(before));
    assert.equal(await control.getAttribute(attr),String(initial!=='true'));
    if(await loc('#press').isVisible()){
      await activate(loc('#press'));
      await loc('#press .replay').filter({hasText:/Stop press/i}).waitFor();
      await p.waitForTimeout(1000);
      await shot('replay');
      await loc('#press .replay').filter({hasText:/Run press/i}).waitFor();
    }
    if(await loc('#split').isVisible()){
      const ink=loc('button.ink');
      const color=await ink.getAttribute('aria-label');
      await activate(ink);
      assert.notEqual(await ink.getAttribute('aria-label'),color);
      await p.waitForTimeout(440);
      await shot('replay');
    }
    await activate(control);
    await p.waitForTimeout(1450);
    assert.equal(await control.getAttribute(attr),initial);
    if(panels)await activate(loc('#view .close'));
    for(const n of [2,3,1]){
      await activate(loc('#next'));
      await checkPrint(n);
      await p.waitForTimeout(1080);
    }
    await activate(p.locator(touch?'[data-id='+id+']':'#restart'));
    f=await currentFrame();
    await loc('#next').waitFor();
    await checkPrint(1);
    assert.equal(errors.length,0,errors.join(', '));
    console.log(id,width,'action, reversal, all three prints and replay OK');
  }catch(e){console.error(id,width,e.message.slice(0,320));process.exitCode=1}
 }
 await ctx.close();
}
}finally{await browser.close()}
})()
