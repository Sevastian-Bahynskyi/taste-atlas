import { createRequire } from "node:module"; import path from "node:path";
const { chromium } = createRequire("/Users/seva/Developer/personal/Anna/it-takes-2/package.json")("playwright");
const W=path.resolve(new URL("..",import.meta.url).pathname); const url="file://"+path.resolve(W,"../site/index.html");
const phone=process.argv.includes("phone"); const b=await chromium.launch(); const ctx=await b.newContext(phone?{viewport:{width:390,height:844},deviceScaleFactor:1.5,isMobile:true,hasTouch:true}:{viewport:{width:1440,height:900}});
const p=await ctx.newPage(); p.on("console",m=>console.log("console",m.type(),m.text())); p.on("pageerror",e=>console.log("ERR",e.message));
await p.goto(url); await p.waitForTimeout(2600); const n=phone?"p":"d"; const S=f=>p.screenshot({path:`${W}/shots/${n}-${f}.png`});
await S("top0"); await p.click("#turn"); await p.waitForTimeout(1900); await S("top1");
for(const id of ["juggling","tightrope"]){ await p.evaluate(i=>document.getElementById(i).scrollIntoView({behavior:"instant"}),id); await p.waitForTimeout(2300); await S(id+"0"); await p.click(`#${id} [data-who=kid]`); await p.waitForTimeout(2000); await S(id+"1"); }
await p.evaluate(()=>document.getElementById("trapeze").scrollIntoView({behavior:"instant"})); await p.waitForTimeout(700); await S("trap0"); await p.click("#hang"); await p.waitForTimeout(420); await S("trapm"); await p.waitForTimeout(1900); await S("trap1"); await p.keyboard.press("Escape"); await p.waitForTimeout(2000);
await p.evaluate(()=>document.getElementById("clowning").scrollIntoView({behavior:"instant"})); await p.waitForTimeout(300); for(const i of [0,1,2,3,4].slice(0,process.argv.includes("all")?5:4)) await p.locator(".thing").nth(i).click(); await p.waitForTimeout(1300); await p.mouse.move(5,5); await S("clown");
await p.evaluate(()=>document.getElementById("week").scrollIntoView({behavior:"instant"})); await p.waitForTimeout(300); await S("week"); await p.evaluate(()=>scrollBy({top:innerHeight*.75,behavior:"instant"})); await p.waitForTimeout(300); await S("week2");
await p.evaluate(()=>document.getElementById("trial").scrollIntoView({behavior:"instant"})); await p.waitForTimeout(300); await S("trial0"); await p.locator("input[name=who][value=kid]").click(); await p.waitForTimeout(1200); await p.evaluate(()=>scrollBy({top:innerHeight*.6,behavior:"instant"})); await p.waitForTimeout(300); await S("trial1");
await p.fill("#kid","Ada"); await p.fill("#age","8"); await p.fill("#name","Rosa Lind"); await p.click("#send"); await p.waitForTimeout(1700); await S("letter");
await p.evaluate(()=>scrollTo({top:1e6,behavior:"instant"})); await p.waitForTimeout(2300); await S("foot"); console.log("overflow", await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]));
await b.close();
