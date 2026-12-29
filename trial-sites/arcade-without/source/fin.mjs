import{createRequire}from'module';const pw=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
const b=await pw.chromium.launch();for(const[w,h,n]of[[1440,900,'d'],[390,844,'m']]){const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:w<700?2:1});let net=0,err=0;p.on('pageerror',e=>{err++;console.log('ERR',e.message)});p.on('request',r=>{if(!/^(file|data|blob)/.test(r.url()))net++});await p.goto('file://'+process.cwd()+'/site/index.html');await p.waitForTimeout(900);
const say=()=>p.textContent('#say');const D=w>700;
await p.mouse.click(...(D?[650,520]:[115,560]));await p.waitForTimeout(350);await p.screenshot({path:`shots/fin-${n}0.png`});
await p.mouse.click(...(D?[343,270]:[95,215]));await p.waitForTimeout(1500);console.log(n,await say());await p.screenshot({path:`shots/fin-${n}1.png`});
await p.mouse.click(...(D?[482,300]:[155,215]));await p.waitForTimeout(3300);for(let i=0;i<40;i++){await p.keyboard.press('p');await p.waitForTimeout(110)}await p.waitForTimeout(700);console.log(n,await say());await p.screenshot({path:`shots/fin-${n}2.png`});
await p.click('#bookbtn');await p.waitForTimeout(700);console.log(n,'book open in one tap',await p.isVisible('#sheet'),'FT',await p.evaluate(()=>typeof FT),'net',net,'err',err);await p.close()}await b.close();
