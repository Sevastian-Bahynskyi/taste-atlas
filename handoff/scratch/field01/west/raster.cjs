let { chromium }=require('playwright'),fs=require('fs');
(async()=>{
let b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
let p=await b.newPage({viewport:{width:1200,height:1700}});
for(let name of process.argv.slice(2)){
let css=''
for(let f of ['Heavy:archivo-black','Anton:anton','Lilita:lilita-one','Bodoni:bodoni-moda:900','Fraunces:fraunces:900']){
let [title,font,weight=400]=f.split(':')
css+=`@font-face{font-family:${title};src:url('data:font/woff2;base64,${fs.readFileSync('node_modules/@fontsource/'+font+'/files/'+font+'-latin-'+weight+'-normal.woff2','base64')}')}`
}
await p.setContent('<style>body{margin:0}'+css+'</style>'+fs.readFileSync(name+'.svg','utf8'))
await p.evaluate(()=>document.fonts.ready)
await p.locator('svg').screenshot({path:name+'.png'})
}
await b.close()
})();
