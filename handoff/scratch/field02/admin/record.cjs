const {chromium}=require('playwright');
const fs=require('node:fs');
const out='/workspace/Side-B-02';
const clips=__dirname+'/captures';
const capture=async (id,act)=>{
 const folder=clips+'/'+id;
 fs.mkdirSync(folder,{recursive:true});
 const browser=await chromium.launch({executablePath:'/workspace/.taste-tools/browser/tmp/chromium'});
 try{
  const ctx=await browser.newContext({viewport:{width:1152,height:720},offline:true,deviceScaleFactor:1});
  const p=await ctx.newPage(),errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,200))});
  p.setDefaultTimeout(12000);
  const cdp=await ctx.newCDPSession(p);
  const frames=[];
  cdp.on('Page.screencastFrame',async({data,metadata:{timestamp},sessionId})=>{
    cdp.send('Page.screencastFrameAck',{sessionId}).catch(()=>{});
    frames.push({data,timestamp});
  });
  const w=t=>p.waitForTimeout(t);
  const mouse=async(x,y)=>{await p.mouse.move(x,y)};
  const move=async(x,y,time=700)=>{
    const start=performance.now();
    const [ox,oy]=await p.evaluate(()=>[window.demoX||0,window.demoY||0]);
    let v=0;
    do{
      const k=Math.min(1,(performance.now()-start)/time);
      v=.5-.5*Math.cos(Math.PI*k);
      await mouse(ox+(x-ox)*v,oy+(y-oy)*v);await w(14);
    }while(v<1);
  };
  const over=async(sel,t=500)=>{const box=await p.locator(sel).first().boundingBox();if(!box)throw Error('Missing target '+sel);await move(box.x+box.width*.5,box.y+box.height*.5,t)};
  const click=async(sel,t)=>{await over(sel,t);await w(180);await p.mouse.down();await w(88);await p.mouse.up()};
  const scroll=async(amount,t=650)=>{
    const start=performance.now();let y=0;
    for(;;){
      const k=Math.min(1,(performance.now()-start)/t);
      let dist=Math.round(amount*(.5-.5*Math.cos(Math.PI*k)));
      if(y!==dist)await p.mouse.wheel(0,dist-y);
      y=dist;if(k===1)break;await w(14);
    }
  };
  await p.goto('file://'+out+'/'+id+'.html',{waitUntil:'domcontentloaded'});
  await p.evaluate(()=>{
    const pointer=document.createElement('span');
    pointer.style.cssText='position:fixed;left:0;top:0;width:18px;height:18px;border:2px solid white;box-shadow:0 0 3px #000b;border-radius:20px;pointer-events:none;z-index:2147483647;display:none;background:#0002;box-sizing:border-box;transition:background .1s';
    document.body.appendChild(pointer);
    addEventListener('pointermove',ev=>{
      window.demoX=ev.clientX;window.demoY=ev.clientY;
      pointer.style.display='block';pointer.style.transform='translate3d('+(ev.clientX-9)+'px,'+(ev.clientY-9)+'px,0)';
    },true);
    addEventListener('pointerdown',()=>pointer.style.background='#fffc',true);
    addEventListener('pointerup',()=>pointer.style.background='#0002',true);
  });
  await p.evaluate(()=>document.fonts.ready);
  await w(200);
  await mouse(938,580);
  await cdp.send('Page.startScreencast',{format:'jpeg',quality:90,maxWidth:1152,maxHeight:720,everyNthFrame:1});
  await w(780);
  await act({p,w,mouse,move,click,over,scroll});
  await w(950);
  const end=Date.now()/1000;
  await cdp.send('Page.stopScreencast');
  if(frames.length<2)throw Error('No frames');
  const log=[];
  for(let i=0;i<frames.length;i++){
    const name=String(i).padStart(4,'0')+'.jpg';
    fs.writeFileSync(folder+'/'+name,Buffer.from(frames[i].data,'base64'));
    log.push("file '"+name+"'","duration "+Math.max(.001,Math.min(3,(frames[i+1]?.timestamp??end)-frames[i].timestamp)).toFixed(5))
  }
  log.push(log.at(-2));
  fs.writeFileSync(folder+'/list.txt',log.join('\n')+'\n');
  console.log(id,frames.length,'frames',Math.round((end-frames[0].timestamp)*10)/10,'s',errors);
 }finally{await browser.close()}
};
module.exports=capture;
