const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const demo=process.argv.includes('--demo');
const url='file://'+(demo?path.join(__dirname,'test.html'):path.resolve(__dirname,'../../../Side-B-02/Review.html'));
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/workspace/.taste-tools/browser/tmp/chromium'});
try{
const ctx=await browser.newContext({viewport:{width:1440,height:950},offline:true});
const p=await ctx.newPage(), errors=[];
p.on('pageerror',err=>errors.push(err.message));
p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,200))});
p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('external request '+req.url().slice(0,70))});
await p.goto(url);
for(const id of 'DEFA'){
  if(id!=='D')await p.locator('[data-id='+id+']').click();
  await p.waitForSelector('iframe[title="Site '+id+'"]');
  const f=p.frames().find(f=>f.parentFrame());
  await f.waitForFunction(()=>document.body?.innerText.trim().length>0);
  await f.evaluate(()=>document.fonts.ready);
  await p.waitForTimeout(demo?100:2600);
  const info=await f.evaluate(()=>({title:document.title,w:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,textLength:document.body.innerText.trim().length,activeImages:[...document.images].filter(el=>el.hasAttribute("src")&&el.complete&&!el.naturalWidth).length,fonts:[...document.fonts].map(x=>x.status)}));
  console.log(id,info.w,'px,',info.activeImages,'broken images. Font status:',info.fonts.join(', '));
  if(!demo){
    assert.equal(info.activeImages,0);
    assert.equal(info.scrollWidth,info.w);
    assert(!info.fonts.includes('error'));
    assert(await f.getByText(/quote/i).first().isVisible());
    if(id==='A') assert.equal(await f.locator('button.print:visible').count(),3);
    else assert(await f.locator('#next').isVisible());
    await p.locator('iframe').screenshot({path:__dirname+'/'+id+'-desktop.jpg',quality:90});
    await p.locator('#phone').click();
    await p.waitForTimeout(600);
    const narrow=await f.evaluate(()=>[innerWidth,document.documentElement.scrollWidth,innerHeight]);
    console.log(id,'Phone width / content / height',narrow);
    assert.equal(narrow[0],390);assert.equal(narrow[1],390);
    await p.locator('iframe').screenshot({path:__dirname+'/'+id+'-phone.jpg',quality:90});
    await p.locator('#phone').click();
    const [pop]=await Promise.all([ctx.waitForEvent('page'),p.locator('#full').click()]);
    await pop.waitForLoadState('domcontentloaded');
    await pop.waitForFunction(()=>/quote/i.test(document.body?.innerText||""));
    await pop.locator(id==='A'?'button.print':'#next').first().waitFor();
    assert.equal(await pop.title(),info.title);await pop.close();
    const direct=await ctx.newPage();
    direct.on('pageerror',err=>errors.push(err.message));
    direct.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('external request')});
    await direct.goto(new URL(id+'.html',url).href);
    await direct.locator(id==='A'?'button.print':'#next').first().waitFor();
    assert.equal(await direct.title(),info.title);
    await direct.evaluate(()=>document.fonts.ready);
    await direct.close();
    console.log(id,'offline file, sandbox and full tab loaded');
  }
}
await p.locator('#brief').click();await p.locator('#resume').click();
await p.locator('#judge').click();
await p.locator('input[name=keep][value=E]').check();await p.locator('[name=great][value=A]').check();
await p.locator('[name=great][value=None]').check();assert(!await p.locator('[name=great][value=A]').isChecked());
await p.locator('#why').fill('Test feedback.');
await p.locator('#copy').click();await p.waitForFunction(()=>document.getElementById('message').textContent.length);
assert.equal(await p.locator('#receipt').inputValue(),'Side B · 02\nKeep — E\nExceptional — None\nTest feedback.');
await p.setViewportSize({width:375,height:720});
await p.screenshot({path:__dirname+'/ballot.png'});
await p.locator('#back').click();
await p.locator('#judge').click();
assert(await p.locator('[name=great][value=None]').isChecked());
await p.keyboard.press('Escape');
for(const w of [320,375,410,601,650,731,780,801,920,921,1280]){
  await p.setViewportSize({width:w,height:820});
  assert.equal(await p.evaluate(()=>document.querySelector('header').scrollWidth),w,w+'px toolbar layout');
}
console.log('Ballot and toolbar OK. Errors',errors);
if(errors.length)process.exitCode=1;
}finally{await browser.close()}
})()
