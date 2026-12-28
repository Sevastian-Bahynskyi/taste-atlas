const {chromium}=require('playwright');
const fs=require('node:fs');
const out='/workspace/Side-B';
(async()=>{
const browser=await chromium.launch({executablePath:'/workspace/.taste-tools/browser/tmp/chromium'});
try{
 const page=await browser.newPage({viewport:{width:1376,height:862}});
 const src=f=>'data:image/jpeg;base64,'+fs.readFileSync(__dirname+'/'+f).toString('base64');
 const html='<!doctype html><meta charset="utf-8"><title>Side B · Blind review 01</title><style>@page{size:1376px 862px;margin:0}*{box-sizing:border-box}body{margin:0;color:#171719;background:#ececeb;font:16px/1.3 sans-serif;print-color-adjust:exact;-webkit-print-color-adjust:exact}section{width:1376px;height:862px;padding:32px 38px;break-after:page}header{display:flex;align-items:center;gap:15px;margin-bottom:26px}header b{font-size:32px;font-weight:600;letter-spacing:-.03em}span{margin-left:auto;font-size:15px;color:#444}main{display:grid;grid-template-columns:965px 278px;column-gap:57px}img{width:100%;display:block;box-shadow:0 2px 6px #0001}p{margin:18px 0;color:#555;font-size:14px}</style>'+Array.from('ABC',id=>'<section><header><b>'+id+'</b> &nbsp; / &nbsp; Side B <span>Blind review 01 &nbsp; · &nbsp; Opening views</span></header><main><div><img src="'+src(id+'-desktop.jpg')+'"><p>Desktop &nbsp; · &nbsp; 1440 px</p></div><div><img src="'+src(id+'-phone.jpg')+'"><p>Phone width &nbsp; · &nbsp; 390 px</p></div></main></section>').join('');
 await page.setContent(html);
 await page.pdf({path:out+'/First-look.pdf',preferCSSPageSize:true,printBackground:true});
}finally{await browser.close()}
})()
