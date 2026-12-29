import { createRequire } from "node:module"; import path from "node:path";
const { chromium } = createRequire("/Users/seva/Developer/personal/Anna/it-takes-2/package.json")("playwright");
const W=path.resolve(new URL("..",import.meta.url).pathname); const b=await chromium.launch();
const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true}); await p.goto("file://"+path.resolve(W,"../site/index.html")); await p.waitForTimeout(500); await p.evaluate(()=>scrollTo({top:1e6,behavior:"instant"}));
for(const t of [100,300,300,300,500,1500]){ await p.waitForTimeout(t); await p.screenshot({path:`${W}/shots/f${t}${Math.random().toString(36).slice(2,4)}.png`}); }
console.log(await p.evaluate(()=>[...document.querySelectorAll(".oho path")].map(e=>getComputedStyle(e).transform+" "+getComputedStyle(e).translate+" "+JSON.stringify(e.getBoundingClientRect())))); await b.close();
