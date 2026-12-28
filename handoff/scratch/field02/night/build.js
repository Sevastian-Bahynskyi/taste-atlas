const fs=require('fs');
function inline(source){return fs.readFileSync(source).toString('base64')}
const data=fs.readFileSync('site.htm','utf8').replace('SCRIPT',()=>fs.readFileSync('main.js','utf8')).replace(/EMBED\(([^)]*)\)/g,(_,s)=>inline(s))
fs.writeFileSync('index.html',data)
