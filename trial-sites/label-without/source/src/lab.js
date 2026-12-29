import {Body,arrange} from './body.js';import {Painter} from './gl.js';
const c=document.querySelector('canvas');const P=new Painter(c);const B=[0,1,2,3].map(i=>new Body(i));
window.shot=(W,H,sp,o={})=>{const G=arrange(B,W,H,{t:o.t??0,b:o.b??84});P.plant(B,o.n??30000);B.forEach((b,i)=>{b.sp=sp;b.open=o.open?o.open[i]:0;b.wide=o.wide?o.wide[i]:0;b.level=o.lv?o.lv[i]:0;b.phase=3+i;b.freq=3;b.lid=o.lid?o.lid[i]:.22;b.gaze=o.gaze||[.2,.3];for(let k=0;k<200;k++)b.step(1/120,0);});
 c.style.width=W+'px';c.style.height=H+'px';const t=performance.now();P.draw(B,{w:W,h:H,px:o.px??2,bg:[sp,sp],flood:[0,0,0],sway:[0,0],bigR:G.R});const g=P.g;g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));return performance.now()-t;};
