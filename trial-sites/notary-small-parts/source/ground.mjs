import {execFileSync} from 'node:child_process';import fs from 'node:fs';
const N=64,W=96,H=64;const out={};const MEAN={house:[105,189,242],bouquet:[249,159,191],suitcase:[252,195,37],books:[193,166,245],register:[253,155,80],cake:[114,205,147],notary:[102,181,232]};
for(const n of ['house','bouquet','suitcase','books','register','cake','notary']){
 const raw=execFileSync('ffmpeg',['-loglevel','error','-i',`../images/${n}.png`,'-vf',`scale=${N}:${N}:flags=area`,'-f','rawvideo','-pix_fmt','rgb24','-']);
 const px=(x,y,c)=>raw[(y*N+x)*3+c];
 // smooth edge samples
 const edge=(side,t,c,sig)=>{let s=0,w=0;for(let i=0;i<N;i++){const g=Math.exp(-((i/(N-1)-t)**2)/(2*sig*sig));const v=side=='L'?px(0,i,c):side=='R'?px(N-1,i,c):side=='T'?px(i,0,c):px(i,N-1,c);s+=v*g;w+=g}return s/w};
 const buf=Buffer.alloc(W*H*3);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const u=-1+3*(i+.5)/W,v=-.5+2*(j+.5)/H;const cu=Math.min(1,Math.max(0,u)),cv=Math.min(1,Math.max(0,v));const d=Math.max(Math.abs(u-cu),Math.abs(v-cv));const sig=.04+d*.6;
  for(let c=0;c<3;c++){const L=edge('L',cv,c,sig),R=edge('R',cv,c,sig),T=edge('T',cu,c,sig),B=edge('B',cu,c,sig);
   const wl=1/(cu+.02),wr=1/(1.02-cu),wt=1/(cv+.02),wb=n=='notary'?0:1/(1.02-cv);const f=Math.min(1,d/.42),e=f*f*(3-2*f);buf[(j*W+i)*3+c]=Math.round((L*wl+R*wr+T*wt+B*wb)/(wl+wr+wt+wb)*(1-e)+MEAN[n][c]*e);}}
 fs.writeFileSync('tmp/g.raw',buf);execFileSync('ffmpeg',['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',`${W}x${H}`,'-i','tmp/g.raw',`tmp/g_${n}.png`]);
 execFileSync('cwebp',['-quiet','-lossless',`tmp/g_${n}.png`,'-o',`img/g_${n}.webp`]);
 const mid=(j)=>[0,1,2].map(c=>buf[(j*W+2)*3+c]);out[n]=mid(30);
}
console.log(out);
