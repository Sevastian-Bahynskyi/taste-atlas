import {Choir,SONGS} from './audio.js';
window.render=async(sp,sec,opt={})=>{const c=new OfflineAudioContext(2,44100*sec,44100);const ch=new Choir();ch.sp=sp;let T=0;ch.now=()=>T;ch.live=true;const st=window.setTimeout;window.setTimeout=()=>0;ch.build(c);window.setTimeout=st;ch.w0=0;ch.c0=0;
 (opt.on||[0,1,2,3]).forEach(i=>ch.join(i,0));ch.start(.05);const solo=opt.solo;ch.lab=solo!=null;if(solo!=null)ch.parts.forEach((p,i)=>{if(i!==solo){p.dk.gain.value=0;}});
 if(opt.hold){ch.running=true;const s=ch.state[opt.hold.i];s.held=true;s.x=opt.hold.x;s.off=opt.hold.off;s.on=true;ch.parts[opt.hold.i].th.forEach(h=>h.cut(.1));ch.reHold(opt.hold.i,SONGS[sp].chords[0],.1,true);}
 const lim=sec-.3;while(T<lim){ch.pump();T+=.05;}
 const b=await c.startRendering();const L=b.getChannelData(0),R=b.getChannelData(1);const o=new Float32Array(L.length*2);for(let i=0;i<L.length;i++){o[i*2]=L[i];o[i*2+1]=R[i];}
 let s='';const u=new Uint8Array(o.buffer);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s);};
