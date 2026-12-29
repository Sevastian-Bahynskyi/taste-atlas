import { createRequire } from "node:module"; import path from "node:path";
const { chromium } = createRequire("/Users/seva/Developer/personal/Anna/it-takes-2/package.json")("playwright");
const W=path.resolve(new URL("..",import.meta.url).pathname); const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:900}}); await p.goto("file://"+path.resolve(W,"../site/index.html")); await p.waitForTimeout(500);
await p.evaluate(()=>scrollTo({top:1e6,behavior:"instant"})); for(const i of [1,2,3]){ await p.waitForTimeout(260); await p.screenshot({path:`${W}/shots/l${i}.png`}); }
await p.evaluate(()=>scrollTo({top:0,behavior:"instant"})); await p.waitForTimeout(500); await p.hover(".logo"); for(const i of [4,5,6]){ await p.waitForTimeout(200); await p.screenshot({path:`${W}/shots/l${i}.png`,clip:{x:0,y:0,width:480,height:300}}); } await b.close();
