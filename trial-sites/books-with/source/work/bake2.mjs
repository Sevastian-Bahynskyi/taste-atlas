import {launch} from './pw.mjs';import fs from 'node:fs';
const b=await launch();const p=await b.newPage();p.on('console',m=>console.log(m.text()));p.on('pageerror',e=>console.log('PE',e.message));
await p.goto('http://127.0.0.1:48731/bake2.html');await p.waitForFunction(()=>window.__out,null,{timeout:200000});const o=await p.evaluate(()=>[window.__out,window.__err]);if(o[0].startsWith('ERR'))console.log(o[0]);else fs.writeFileSync('light2.png',Buffer.from(o[0].split(',')[1],'base64'));console.log('glerr',o[1]);
console.log(await p.evaluate(()=>{const g=document.createElement('canvas').getContext('webgl2');const e=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(e.UNMASKED_RENDERER_WEBGL)}));await b.close();
