import{createRequire}from'module';const pw=createRequire('/Users/seva/Developer/personal/Anna/it-takes-2/package.json')('playwright');
const [,,sz='1440x900',name='a',...steps]=process.argv;const[w,h]=sz.split('x').map(Number);
const br=await pw.chromium.launch({headless:true});const p=await br.newPage({viewport:{width:w,height:h},deviceScaleFactor:w<700?2:1,hasTouch:w<700});
p.on('console',m=>{if(m.type()=='error'||m.type()=='warning')console.log('CON',m.text())});p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,400)));p.on('request',r=>{if(!/^(file|data|blob)/.test(r.url()))console.log('NET',r.url())});
await p.goto('file:///Users/seva/Developer/personal/taste-atlas/.handoff/side-b/night/runs/arcade-1/site/index.html#t');await p.waitForTimeout(900);let n=0;
for(const s of steps){const[k,...a]=s.split(':');
 if(k=='s'){await p.screenshot({path:`shots/${name}-${a[0]||n++}.png`})}else if(k=='w')await p.waitForTimeout(+a[0]);else if(k=='d'){await p.mouse.move(+a[0],+a[1]);await p.mouse.down();await p.mouse.move(+a[2],+a[3],{steps:14})}else if(k=='u')await p.mouse.up();else if(k=='c')await p.click(a.join(':'));else if(k=='t')await p.mouse.click(+a[0],+a[1]);else if(k=='e')console.log(JSON.stringify(await p.evaluate(a.join(':'))));else if(k=='k')await p.keyboard.press(a[0]);else if(k=='f')await p.fill(a[0],a[1]);else if(k=='sel')await p.selectOption(a[0],{index:+a[1]})}
await br.close();
