// The choir: glottal source, breath and five formants per throat. Nothing sampled.
import {clamp,lerp} from './body.js';
const T={ // centre frequencies, level in dB, bandwidth. u, o, a, e
 bass:[[[350,600,2400,2675,2950],[0,-14,-30,-28,-36],[50,80,110,130,130]],[[400,750,2400,2600,2900],[0,-9,-21,-20,-38],[50,80,110,130,130]],[[600,1040,2250,2450,2750],[0,-6,-9,-9,-20],[70,80,120,130,140]],[[400,1620,2400,2800,3100],[0,-12,-9,-12,-18],[50,90,110,130,130]]],
 tenor:[[[350,640,2700,2900,3300],[0,-14,-19,-16,-26],[50,70,110,130,130]],[[420,820,2600,2800,3000],[0,-9,-13,-13,-26],[70,80,110,130,135]],[[650,1080,2650,2900,3250],[0,-6,-8,-9,-22],[80,90,120,130,140]],[[420,1700,2600,3200,3580],[0,-13,-12,-14,-20],[70,90,110,130,130]]],
 alto:[[[340,720,2530,3500,4950],[0,-11,-28,-38,-60],[60,70,150,180,200]],[[450,820,2830,3500,4950],[0,-9,-17,-28,-55],[70,80,110,140,150]],[[800,1150,2800,3500,4950],[0,-4,-18,-32,-58],[80,90,120,140,150]],[[420,1650,2700,3300,4950],[0,-16,-24,-32,-58],[60,90,120,150,200]]],
};
const XS=[0,.36,.72,1];
export function vowel(reg,x,scale){const t=T[reg];x=clamp(x,0,1);let i=0;while(i<2&&x>XS[i+1])i++;const k=(x-XS[i])/(XS[i+1]-XS[i]);const A=t[i],B=t[i+1];const f=[],g=[],q=[];for(let n=0;n<5;n++){const fr=A[0][n]*Math.pow(B[0][n]/A[0][n],k)*scale;f.push(fr);g.push(Math.pow(10,lerp(A[1][n],B[1][n],k)/20));q.push(fr/(lerp(A[2][n],B[2][n],k)*1.25));}return {f,g,q};}
export const mtof=m=>440*Math.pow(2,(m-69)/12);

// Four releases: tempo, harmony, who sings what. Notes: [step, length, contour, vowel, weight]
const rep=(n,len,f)=>{const o=[];for(let b=0;b<n;b++)for(const e of f(b))o.push([e[0]+b*len,...e.slice(1)]);return o;};
export const SONGS=[
 {bpm:57,sub:3,len:48,chord:6,swing:0,
  chords:[[2,[2,5,9,0]],[2,[2,5,9,0]],[7,[7,11,2,5]],[7,[7,11,2,5]],[10,[10,2,5,9]],[7,[7,10,2,5]],[9,[9,1,4,7]],[9,[9,1,4,7]]],
  Y:rep(4,12,b=>[[0,4.4,0,.72,1],[5,.8,1,.4,.8],[6,2.6,0,.6,.95],[9,1.6,-1,.3,.8],[11,.8,b%2?1:-2,.5,.8]]),
  O:[[0,8.4,0,.72,.9],[9,14.6,1,.6,.95],[24,8.4,1,.8,1],[33,8.6,2,.72,1],[42,5.6,1,.36,.8]],
  W:[[2,.9,1,.3,.7],[3,2.6,2,.75,.95],[6,.9,3,.8,.9],[7,.9,2,.6,.8],[8,1.9,1,.4,.8],[14,.9,1,.3,.7],[15,2.4,3,.8,1],[18,2.8,2,.6,.9],[21,.9,1,.4,.8],[22,.9,2,.6,.85],[23,2.6,3,.8,.95],[26,.9,2,.4,.8],[27,1.8,4,.85,1],[29,.9,3,.7,.85],[30,2.8,2,.6,.85],[35,.8,1,.4,.7],[36,2.8,3,.8,1],[39,.9,4,.9,.9],[40,.9,3,.7,.85],[41,.9,2,.6,.85],[42,3.6,1,.35,.85]],
  L:rep(4,12,b=>[[0,'stomp',1],[2,'click',.35],[3,'clap',.95],[5,'click',.5],[6,'stomp',.8],[8,'click',.35],[9,'clap',1],[10,'in',.7],[11,'click',.6]]),
  mid:{Y:38,O:60,W:55,L:65},room:[3.4,.32,2400],
  v:{wave:1.0,scale:.93,det:9,breath:.10,vr:4.9,vd:26,att:.055,rel:.13,drive:2.6,scoop:.92,growl:.85,wob:.30,wr:1/3,dry:.86,lp:5200}},
 {bpm:78,sub:2,len:48,chord:6,swing:0,
  chords:[[5,[5,9,0,7]],[9,[9,0,4,7]],[10,[10,2,5,9]],[0,[10,0,2,5]],[2,[2,5,9,0]],[7,[7,10,2,5]],[0,[0,5,7,10]],[5,[5,9,0,7]]],
  Y:rep(8,6,b=>[[0,5.2,0,.3,.85]]),
  O:[[0,8.6,1,.5,.8],[9,14.5,2,.45,.8],[24,8.6,2,.62,.85],[33,8.6,1,.5,.8],[42,5.5,1,.3,.7]],
  W:[[0,1.9,2,.5,.8],[2,.95,3,.62,.8],[3,.95,4,.72,.85],[4,1.8,3,.6,.8],[6,3.8,2,.5,.8],[10,1.7,1,.3,.7],[12,1.9,2,.5,.8],[14,.95,3,.6,.8],[15,2.8,5,.75,.9],[18,3.4,4,.6,.8],[24,1.9,3,.5,.8],[26,.95,4,.62,.8],[27,.95,5,.75,.85],[28,1.8,4,.6,.8],[30,3.8,3,.5,.8],[34,1.7,2,.4,.7],[36,1.9,3,.5,.8],[38,1.9,2,.45,.75],[40,1.7,1,.3,.7],[42,4.6,2,.3,.75]],
  L:rep(8,6,b=>b%2?[[0,'out',.55],[2,'tick',.35],[4,'tick',.3],[5,'in',.45]]:[[0,'out',.7],[2,'click',.28],[4,'tick',.35]]),
  mid:{Y:41,O:65,W:58,L:72},room:[2.6,.42,4200],
  v:{wave:'organ',air:.085,lv:1.35,scale:1.04,det:5,breath:.055,vr:5.6,vd:13,att:.075,rel:.16,drive:1.05,scoop:.992,growl:.08,wob:.10,wr:1/2,dry:.8,lp:9000}},
 {bpm:170,sub:2,len:64,chord:8,swing:0,
  chords:[[2,[2,5,9,7]],[0,[0,4,7,2]],[2,[2,5,9,7]],[0,[0,4,7,9]],[2,[2,5,9,7]],[0,[0,4,7,2]],[10,[10,2,5,7]],[0,[0,4,7,2]]],
  round:[[0,.7,0,.72],[1,.7,0,.4],[2,.7,1,.72],[3,.7,2,.9],[4,1.4,3,.8],[6,.7,2,.4],[7,.7,1,.6],[8,.7,4,.9],[9,.7,3,.5],[10,1.4,2,.72],[12,.7,3,.9],[13,.7,2,.5],[14,1.5,1,.4],[16,.7,5,1],[17,.7,5,.72],[18,.7,4,.6],[19,.7,3,.72],[20,1.4,4,.9],[22,.7,3,.5],[23,.7,2,.72],[24,1.5,1,.8],[26,1.5,2,.4],[28,2.8,0,.72]],
  L:rep(8,8,b=>[[0,'kick',.9],[1,'tick',.45],[2,'click',.6],[2.5,'tick',.3],[3,'kick',.55],[4,'clap',.8],[5,'tick',.5],[6,'click',.7],[6.5,'click',.4],[7,'in',.35]]),
  mid:{Y:45,O:62,W:57,L:69},room:[1.25,.30,7600],
  v:{wave:.82,scale:1.10,det:12,breath:.07,vr:6.6,vd:9,att:.012,rel:.045,drive:1.9,scoop:.97,growl:.42,wob:.22,wr:1/2,dry:.9,lp:9500,comb:.0042}},
 {bpm:111,sub:4,len:64,chord:16,swing:.16,
  chords:[[5,[5,8,0,3]],[1,[1,5,8,0]],[8,[8,0,3,7]],[10,[10,1,5,8]]],
  Y:rep(4,16,b=>[[2,1.5,0,.45,1],[5,.8,1,.7,.7],[6,1.5,0,.45,1],[10,1.5,0,.5,1],[13,.8,-1,.3,.8],[14,1.6,b%2?1:0,.72,.95]]),
  O:rep(4,16,b=>[[0,14.4,[1,1,2,2][b],[.5,.72,.62,.9][b],.85]]),
  W:rep(4,16,b=>[[0,2.7,2,.7,1],[3,2.7,b%2?3:1,.6,.9],[6,1.7,2,.8,.9],[8,2.7,b>1?4:3,.75,1],[11,2.7,2,.5,.9],[14,1.6,1,.6,.85]]),
  L:rep(4,16,b=>[[0,'kick',1],[2,'tick',.55],[3,'click',.3],[4,'kick',1],[4,'clap',.75],[6,'tick',.6],[7,'in',.4],[8,'kick',1],[10,'tick',.55],[11,'click',.45],[12,'kick',1],[12,'clap',.8],[14,'tick',.65],[15,b%2?'click':'glug',.5]]),
  mid:{Y:41,O:63,W:56,L:68},room:[1.7,.27,3600],
  v:{wave:.95,scale:.98,det:16,breath:.09,vr:4.2,vd:34,att:.02,rel:.07,drive:2.1,scoop:.94,growl:.6,wob:.62,wr:2/3,dry:.9,lp:7200,sway:46,pump:.55}},
];
// a true round: the same tune in three throats, one bar apart, O at half speed
{const s=SONGS[2],bar=8,w=(x,n)=>((x%n)+n)%n;const two=k=>[0,1].flatMap(c=>s.round.map(n=>[w(n[0]+k*bar+c*32,64),n[1],n[2],n[3],n[0]%8===0?1:.8]));
 s.Y=two(0).filter(n=>n[0]%2===0).map(n=>[n[0],n[1]*1.25,Math.min(n[2],3)-1,n[3],n[4]]);s.W=two(1);s.O=s.round.map(n=>[w(n[0]*2+16,64),n[1]*2+.6,Math.max(0,n[2]-1),n[3],n[0]%8===0?1:.85]);}

class Throat{ // one singer
  constructor(A,out,o){const c=A.ctx;this.A=A;this.o=o;this.nodes=[];const G=v=>{const g=c.createGain();g.gain.value=v;return g;};
    const osc=(det)=>{const x=c.createOscillator();x.setPeriodicWave(A.wave(o.wave));x.detune.value=det;x.frequency.value=o.f0;this.nodes.push(x);return x;};
    this.o1=osc(-o.det);this.o2=osc(o.det);this.env=G(0);this.am=G(1);const mix=G(.5);this.o1.connect(mix);this.o2.connect(mix);mix.connect(this.am);this.am.connect(this.env);
    // growl: the false folds, half and a third as fast
    this.sub=c.createOscillator();this.sub.type='sine';this.sub.frequency.value=o.f0/2;this.sg=G(0);this.sub.connect(this.sg);this.sg.connect(this.am.gain);this.sub3=c.createOscillator();this.sub3.type='triangle';this.sub3.frequency.value=o.f0/3;this.sg3=G(0);this.sub3.connect(this.sg3);this.sg3.connect(this.am.gain);this.nodes.push(this.sub,this.sub3);
    // vibrato and the small unsteadiness of a real throat
    this.vib=c.createOscillator();this.vib.frequency.value=o.vr*(1+(Math.random()-.5)*.14);this.vg=G(0);this.vib.connect(this.vg);this.nodes.push(this.vib);const jit=G(A.jitAmt??9);A.drift().connect(jit);
    for(const x of [this.o1,this.o2]){this.vg.connect(x.detune);jit.connect(x.detune);A.sway.connect(x.detune);}
    this.breath=G(0);A.noiseSrc().connect(this.breath);const inn=G(1);this.env.connect(inn);this.breath.connect(inn);
    const sum=G(1);this.bp=[];this.bg=[];this.wg=G(0);this.wo=c.createOscillator();this.wo.frequency.value=o.wobHz||3;this.wo.connect(this.wg);this.nodes.push(this.wo);
    for(let i=0;i<5;i++){const b=c.createBiquadFilter();b.type='bandpass';const g=G(0);inn.connect(b);b.connect(g);g.connect(sum);if(i<3)this.wg.connect(b.detune);this.bp.push(b);this.bg.push(g);}
    this.low=c.createBiquadFilter();this.low.type='lowpass';this.low.frequency.value=o.f0*1.6;this.lg=G(o.low??.16);this.env.connect(this.low);this.low.connect(this.lg);this.lg.connect(sum);
    const p=c.createStereoPanner?c.createStereoPanner():G(1);if(p.pan)p.pan.value=o.pan||0;sum.connect(p);p.connect(out);this.pan=p;
    this.tone(0,.3,.001);this.nodes.forEach(n=>n.start());}
  tone(t,x,tc,f){const v=vowel(this.o.reg,x,this.o.scale),loud=x<.72?lerp(.62,1.3,x/.72):lerp(1.3,1.02,(x-.72)/.28);for(let i=0;i<5;i++){let fr=v.f[i];if(i===0&&f)fr=Math.max(fr,f*1.03);this.bp[i].frequency.setTargetAtTime(Math.min(fr,15000),t,tc);this.bp[i].Q.setTargetAtTime(clamp(v.q[i],1.5,30),t,tc);this.bg[i].gain.setTargetAtTime(v.g[i]*(i%2?-1:1)*Math.pow(v.f[i]/v.f[0],.62)*loud,t,tc);}}
  pitch(t,f,tc){this.o1.frequency.setTargetAtTime(f,t,tc);this.o2.frequency.setTargetAtTime(f,t,tc);this.sub.frequency.setTargetAtTime(f/2,t,tc);this.sub3.frequency.setTargetAtTime(f/3,t,tc);this.low.frequency.setTargetAtTime(f*1.5,t,tc);}
  note(t,dur,f,x0,x1,vel){const o=this.o,lag=(o.lag||0)*Math.random();t+=lag;vel*=o.gain;
    this.pitch(t-.004,f*o.scoop,.004);this.pitch(t+.012,f,o.scoop<.98?.045:.012);
    this.tone(t-.004,x0,.006,f);this.tone(t+.03,x1,Math.min(.09,dur*.2+.012),f);
    this.env.gain.setTargetAtTime(vel,t,o.att);this.env.gain.setTargetAtTime(vel*.82,t+Math.min(dur*.4,.5),.3);this.env.gain.setTargetAtTime(0,t+dur,o.rel);
    this.breath.gain.setTargetAtTime(vel*o.breath*1.9,t-.02,.012);this.breath.gain.setTargetAtTime(vel*o.breath*.8,t+.07,.07);this.breath.gain.setTargetAtTime(vel*o.breath*1.3,t+dur-.02,.03);this.breath.gain.setTargetAtTime(0,t+dur+.05,o.rel*1.5);
    this.vg.gain.setTargetAtTime(0,t,.02);this.vg.gain.setTargetAtTime(o.vd,t+Math.min(.28,dur*.45),.16);
    this.sg.gain.setTargetAtTime(o.growl*.42,t,.03);this.sg3.gain.setTargetAtTime(o.growl*.26,t+.05,.05);
    this.wg.gain.setTargetAtTime(o.wob*900,t+.02,.05);}
  cut(t){for(const p of [this.env.gain,this.breath.gain,this.vg.gain,this.o1.frequency,this.o2.frequency,this.sub.frequency,this.sub3.frequency,this.low.frequency,this.sg.gain,this.sg3.gain,this.wg.gain,...this.bp.flatMap(b=>[b.frequency,b.Q]),...this.bg.map(g=>g.gain)])p.cancelScheduledValues(t);}
  hold(t,f,x,vel,first){const o=this.o;vel*=o.gain;this.pitch(t,f,first?.02:.045);this.tone(t,x,first?.03:.05,f);this.env.gain.setTargetAtTime(vel,t,first?Math.min(o.att,.04):.06);this.breath.gain.setTargetAtTime(vel*o.breath*1.2,t,.05);if(first){this.vg.gain.setTargetAtTime(0,t,.02);this.vg.gain.setTargetAtTime(o.vd*1.15,t+.32,.22);this.sg.gain.setTargetAtTime(o.growl*.5,t,.03);this.sg3.gain.setTargetAtTime(o.growl*.32,t,.05);this.wg.gain.setTargetAtTime(o.wob*900,t+.12,.08);}}
  quiet(t,rel){this.env.gain.setTargetAtTime(0,t,rel??this.o.rel);this.breath.gain.setTargetAtTime(0,t+.04,(rel??this.o.rel)*1.6);}
  stop(t){for(const n of this.nodes){try{n.stop(t)}catch(e){}}setTimeout(()=>{try{this.pan.disconnect()}catch(e){}},Math.max(0,(t-this.A.ctx.currentTime)*1000+100));}
}

export class Choir{
  constructor(){this.ctx=null;this.muted=false;this.sp=0;this.state=[0,1,2,3].map(()=>({on:false,held:false,off:0,x:null,ev:[],midi:0,hx:.5}));this.running=false;this.playFrom=0;}
  get ready(){return !!this.ctx;}
  wake(){if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume();return;}
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;let c;try{c=new C({latencyHint:'interactive'});}catch(e){return;}this.build(c);if(c.resume)c.resume().catch?.(()=>{});this.w0=performance.now()/1000;this.c0=c.currentTime;}
  build(c){this.ctx=c;const G=v=>{const g=c.createGain();g.gain.value=v;return g;};this.G=G;
    const n=c.createBuffer(1,c.sampleRate*3,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.noise=n;
    const jb=c.createBuffer(1,c.sampleRate*6,c.sampleRate),jd=jb.getChannelData(0);{let a=0,b=0,k=0;const st=Math.floor(c.sampleRate/14);const pts=Math.ceil(jd.length/st)+1;const ps=Array.from({length:pts},()=>Math.random()*2-1);ps[pts-1]=ps[0];for(let i=0;i<jd.length;i++){const u=i/st,q=Math.floor(u),f=u-q,s=f*f*(3-2*f);jd[i]=ps[q]*(1-s)+ps[Math.min(q+1,pts-1)]*s;}}this.jb=jb;
    this.sway=G(1);this.swayOsc=c.createOscillator();this.swayG=G(0);this.swayOsc.connect(this.swayG);this.swayG.connect(this.sway);this.swayOsc.frequency.value=.2;this.swayOsc.start();this.bend=c.createConstantSource?c.createConstantSource():null;if(this.bend){this.bend.offset.value=0;this.bend.connect(this.sway);this.bend.start();}
    this.master=G(.40);this.mute=G(this.muted?0:1);this.dry=G(1);this.send=G(.3);this.duck=G(1);
    const lim=c.createDynamicsCompressor();lim.threshold.value=-13;lim.ratio.value=4;lim.attack.value=.006;lim.release.value=.18;lim.knee.value=10;const top=c.createWaveShaper();{const N=2048,cv=new Float32Array(N);for(let i=0;i<N;i++){const x=i/(N-1)*2-1;cv[i]=Math.tanh(x*1.15)/Math.tanh(1.15)*.96;}top.curve=cv;}
    const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=32;const air=c.createBiquadFilter();air.type='highshelf';air.frequency.value=5200;air.gain.value=3;
    this.dry.connect(this.master);this.wet=G(1);this.wet.connect(this.master);this.master.connect(hp);hp.connect(air);air.connect(lim);lim.connect(top);top.connect(this.mute);this.mute.connect(c.destination);
    this.meter=c.createAnalyser();this.meter.fftSize=1024;top.connect(this.meter);this.set(this.sp,c.currentTime);}
  noiseSrc(){const s=this.ctx.createBufferSource();s.buffer=this.noise;s.loop=true;s.start(0,Math.random()*2.5);(this.loops??=[]).push(s);return s;}
  drift(){const s=this.ctx.createBufferSource();s.buffer=this.jb;s.loop=true;s.start(0,Math.random()*5);(this.loops??=[]).push(s);return s;}
  wave(k){this.waves??={};if(this.waves[k])return this.waves[k];const N=k==='organ'?48:80;const re=new Float32Array(N),im=new Float32Array(N);for(let n=1;n<N;n++){let a;if(k==='organ'){a=(({1:1,2:.85,3:.55,4:.6,5:.12,6:.32,8:.42,10:.10,12:.16,16:.14})[n]||0)+.24/n;}else{a=1/Math.pow(n,k)*(1+.25*Math.cos(n*.9));}const ph=n*n*.17;re[n]=a*Math.sin(ph);im[n]=a*Math.cos(ph);}return this.waves[k]=this.ctx.createPeriodicWave(re,im,{disableNormalization:false});}
  impulse([len,amt,lp],sp){const c=this.ctx,N=Math.floor(c.sampleRate*len),b=c.createBuffer(2,N,c.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let y=0,y2=0;const pre=Math.floor(c.sampleRate*(sp===0?.028:.012));for(let i=pre;i<N;i++){const t=(i-pre)/c.sampleRate;const k=Math.exp(-t*6.4/len);const a=1-Math.exp(-2*Math.PI*lp*(.25+.75*k)/c.sampleRate);y+=((Math.random()*2-1)-y)*a;y2+=(y-y2)*Math.min(1,a*1.6);let v=y2*k;if(sp===2)v*=1+.9*Math.cos(2*Math.PI*t*31*(ch?1.03:1));if(sp===3)v*=1+.5*Math.sin(2*Math.PI*t*5.3+ch);d[i]=v;}for(let r=0;r<7;r++){const i=pre+Math.floor(c.sampleRate*(.006+.009*r*(1+.4*Math.random())+ch*.002));if(i<N)d[i]+=(Math.random()>.5?1:-1)*.35/(1+r*.5);}}return b;}
  set(sp,t){const c=this.ctx;this.sp=sp;if(!c)return;const S=this.S=SONGS[sp],v=S.v,G=this.G;const old=this.v;
    if(old){old.bus.gain.setTargetAtTime(0,t,.05);old.t.flat().forEach(x=>x.stop(t+.5));const lp=old.loops;setTimeout(()=>{lp.forEach(s=>{try{s.stop()}catch(e){}});try{old.bus.disconnect();old.conv.disconnect()}catch(e){}},Math.max(0,(t-c.currentTime+3)*1000));}
    this.loops=[];const bus=G(1);const conv=c.createConvolver();conv.buffer=this.impulse(S.room,sp);const send=G(S.room[1]*1.5);bus.connect(this.dry);const sEq=c.createBiquadFilter();sEq.type='highpass';sEq.frequency.value=170;send.connect(sEq);sEq.connect(conv);conv.connect(this.wet);
    this.swayG.gain.setTargetAtTime(v.sway||0,t,.1);const barS=60/S.bpm*(S.sub===3?4:S.len===48?3:4);this.swayOsc.frequency.setTargetAtTime(1/(barS*2),t,.01);
    const beat=60/S.bpm;const mk=(i,list,drive,lvl)=>{const sum=G(1);const sh=c.createWaveShaper();const N=1024,cv=new Float32Array(N);for(let k=0;k<N;k++){const x=k/(N-1)*2-1;cv[k]=Math.tanh(x*drive+(sp===0?.12:0))/Math.tanh(drive)-(sp===0?.05:0);}sh.curve=cv;sh.oversample='2x';const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=v.lp;const lv=G(lvl);sum.connect(sh);sh.connect(lp);const an=c.createAnalyser();an.fftSize=512;lp.connect(an);lp.connect(lv);
        const dk=G(1);lv.connect(dk);dk.connect(bus);dk.connect(send);
        // one body is many throats: two slow delays, left and right
        for(const [side,ms,hz] of [[-1,.013,.31],[1,.019,.23]]){const dl=c.createDelay(.08);dl.delayTime.value=ms;const lf=c.createOscillator();lf.frequency.value=hz*(1+i*.13);const lg=G(.0022);lf.connect(lg);lg.connect(dl.delayTime);lf.start(t);this.loops.push(lf);const p=c.createStereoPanner?c.createStereoPanner():G(1);if(p.pan)p.pan.value=side*.8;lv.connect(dl);const w=G(.34);dl.connect(w);w.connect(p);p.connect(dk);}
        if(v.comb){const dl=c.createDelay(.05);dl.delayTime.value=v.comb*(1+i*.21);const fb=G(.52),w=G(.38);lv.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(w);w.connect(dk);}
        const th=list.map(o=>new Throat(this,sum,{...v,det:v.det,...o,low:o.low}));return {sum,an,th,dk,lvl:lv};};
    const m=S.mid,f=x=>mtof(x);const P=this.parts=[
      mk(0,[{reg:'bass',f0:f(m.Y),gain:.95,pan:-.12,low:.34,wob:v.wob*.12,deg:0},{reg:'bass',f0:f(m.Y),gain:.42,pan:.2,scale:v.scale*.96,growl:v.growl*1.1,low:.1,wob:0,deg:0,oct:12,lag:.012}],v.drive*1.25,.58*(v.lv||1)),
      mk(1,[{reg:'alto',f0:f(m.O),gain:.62,pan:-.35,growl:v.growl*.10,wob:0,deg:0,lag:.02},{reg:'tenor',f0:f(m.O),gain:.44,pan:.4,growl:v.growl*.1,wob:0,deg:-2,lag:.03},{reg:'alto',f0:f(m.O),gain:.34,pan:.05,growl:0,wob:0,deg:2,lag:.035,breath:v.breath*1.8}],v.drive*.7,1.28*(v.lv||1)),
      mk(2,[{reg:'tenor',f0:f(m.W),gain:.74,pan:-.28,growl:v.growl*.2,wob:v.wob,wobHz:1/(beat*v.wr),deg:0,vd:v.vd*1.7},{reg:'tenor',f0:f(m.W),gain:.40,pan:.34,growl:v.growl*.15,wob:v.wob*.8,wobHz:1/(beat*v.wr),deg:1,lag:.018,vd:v.vd*1.5}],v.drive*.85,.98*(v.lv||1)),
      mk(3,[{reg:'alto',f0:f(m.L),gain:.40,pan:.18,growl:v.growl*.7,breath:Math.max(.5,v.breath*5),wob:0,deg:0},{reg:'tenor',f0:f(m.L),gain:.22,pan:-.3,growl:0,breath:.5,wob:0,deg:2}],1.1,sp===2?.68:sp===1?1.2:.86)];
    this.v={bus,conv,t:P.map(p=>p.th),loops:this.loops};this.bus=bus;}
  now(){const c=this.ctx,p=performance.now()/1000;if(!c){this.live=false;return p;}const w=p-this.w0;
    if(c.currentTime-this.c0<.02){if(w>.45){this.live=false;this.vt=w+this.c0;return this.vt;}return c.currentTime;}
    if(this.live===false&&this.vt){const d=c.currentTime-this.vt;this.t0+=d;for(const s of this.state){s.from=(s.from||0)+d;s.gulp=null;s.heldAt=(s.heldAt||0)+d;for(const e of s.ev){e.t+=d;e.end+=d;}}this.vt=0;}
    this.live=true;return c.currentTime;}
  step(){const S=SONGS[this.sp];return 60/S.bpm/S.sub;}
  timeOf(n){const S=SONGS[this.sp],s=this.step();return this.t0+n*s+((Math.floor(n)%2)?S.swing*s:0);}
  start(t){this.state.forEach(s=>s.gulp=null);this.t0=t;this.next=0;this.running=true;}
  chordAt(t){const S=SONGS[this.sp];if(!this.running)return S.chords[0];const n=Math.max(0,Math.floor((t-this.t0)/this.step()+.02));return S.chords[Math.floor((n%S.len)/S.chord)%S.chords.length];}
  ladder(ch,mid,off,root,lo=33,hi=84){const set=ch[1],L=[];for(let m=lo;m<=hi;m++)if(set.includes(m%12))L.push(m);let bi=0,bd=99;L.forEach((m,i)=>{const d=Math.abs(m-mid)+(root&&m%12!==ch[0]?20:0);if(d<bd){bd=d;bi=i}});return {L,i:clamp(bi+off,0,L.length-1)};}
  sing(i,t,dur,midiOf,x0,x1,vel){this.parts[i].th.forEach(h=>h.note(t,dur,mtof(midiOf(h.o)),x0,x1,vel));}
  pitchFor(i,ch,off){const k='YOWL'[i],mid=SONGS[this.sp].mid[k];return o=>{const l=this.ladder(ch,mid,off,i===0,[33,50,43,55][i],[62,81,74,84][i]);return l.L[clamp(l.i+(o.deg||0),0,l.L.length-1)]+(o.oct||0);};}
  x(i,nx){const s=this.state[i];return s.x==null?nx:clamp(nx*.38+s.x*.72-.05,0,1);}
  // look a little ahead and write the next notes down
  pump(){if(!this.running)return;const T=this.now(),S=SONGS[this.sp],ahead=.14;if(this.timeOf(this.next)<T-.4){this.next=Math.ceil((T-this.t0)/this.step());}
    while(this.timeOf(this.next)<T+ahead){const n=this.next,p=n%S.len,t=Math.max(this.timeOf(n),T+.002),st=this.step();const ch=S.chords[Math.floor(p/S.chord)%S.chords.length];
      if(p%S.chord===0)this.state.forEach((s,i)=>{if(s.held)this.reHold(i,ch,t);});
      ['Y','O','W'].forEach((k,i)=>{const s=this.state[i];if(!s.on||s.held||t<s.from)return;for(const e of S[k])if(e[0]===p){const dur=e[1]*st*.96,pf=this.pitchFor(i,ch,e[2]+s.off),x1=this.x(i,e[3]),x0=clamp(x1-(i===1?.12:i===2?.55:.4),0,1);const vel=e[4];if(this.live!==false)this.sing(i,t,dur,pf,x0,x1,vel);s.ev.push({t,end:t+dur,m:pf({}),x:x1,v:vel});this.inhale(i,S[k],p,t+e[1]*st,st);}});
      const s=this.state[3];if(s.on&&!s.held&&t>=s.from)for(const e of S.L)if(Math.floor(e[0])===p){const tt=t+(e[0]-p)*st;this.mouth(e[1],tt,e[2],s);s.ev.push({t:tt,end:tt+({in:.3,out:.42,clap:.13,stomp:.2,kick:.16,glug:.2}[e[1]]||.075),m:60+s.off*2+(e[1]==='click'?6:e[1]==='tick'?10:0),x:clamp((s.x??.5)+(e[1]==='out'?.2:0),0,1),v:e[2],k:e[1]});if(S.v.pump&&!this.lab&&e[1]==='kick'){[0,1,2].forEach(q=>{const g=this.parts[q].dk.gain;g.setTargetAtTime(1-S.v.pump,tt,.012);g.setTargetAtTime(1,tt+.10,.085);});}}
      this.next++;}
    this.state.forEach((s,i)=>{const g=s.gulp;if(g&&g.t<T+ahead){s.gulp=null;if(s.on&&!s.held&&g.t>T-.05){this.air(Math.max(g.t,T+.002),g.d,.16*(i===0?1.3:1),i,true);s.ev.push({t:g.t,end:g.t+g.d-.02,inh:1,m:50,x:.35,v:.4});}}
      while(s.ev.length>40||(s.ev.length&&s.ev[0].end<T-1.5))s.ev.shift();});}
  inhale(i,part,p,tEnd,st){ // a gulp of air when the phrase leaves room for one
    const S=SONGS[this.sp];let best=1e9;for(const e of part){let d=(e[0]-p+S.len)%S.len;if(d===0)d=S.len;best=Math.min(best,d);}const nx=this.timeOf(this.next)+best*st;const gap=nx-tEnd;if(gap>.16&&S.v.breath>.04){const d=Math.min(.34,gap*.9);this.state[i].gulp={t:nx-d,d};}}
  burst(t,dur,f,q,vel,type='bandpass',to){const c=this.ctx,s=c.createBufferSource();s.buffer=this.noise;const b=c.createBiquadFilter();b.type=type;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+dur);b.Q.value=q;const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel,t+.002);g.gain.exponentialRampToValueAtTime(.0004,t+dur);s.connect(b);b.connect(g);s.start(t,Math.random()*2);s.stop(t+dur+.02);return g;}
  blip(t,dur,f0,f1,vel){const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur*.7);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel,t+.003);g.gain.exponentialRampToValueAtTime(.0004,t+dur);o.connect(g);o.start(t);o.stop(t+dur+.02);return g;}
  air(t,dur,vel,i,inn,x){ // breath through a mouth shape
    const c=this.ctx;if(!c||this.live===false)return;const v=vowel(i===0?'bass':'tenor',x??.45,SONGS[this.sp].v.scale*(inn?1.12:1));const s=c.createBufferSource();s.buffer=this.noise;s.loop=true;const g=c.createGain();g.gain.setValueAtTime(0,t);if(inn){g.gain.linearRampToValueAtTime(vel,t+dur*.8);g.gain.linearRampToValueAtTime(0,t+dur);}else{g.gain.linearRampToValueAtTime(vel,t+.03);g.gain.setTargetAtTime(0,t+.05,dur*.32);}
    v.f.forEach((f,k)=>{const b=c.createBiquadFilter();b.type='bandpass';b.frequency.value=f*(k?1:1.3);b.Q.value=4;const h=c.createGain();h.gain.value=[1,.8,.5,.3,.18][k]*2.2;s.connect(b);b.connect(h);h.connect(g);});g.connect(this.parts[i].sum);s.start(t,Math.random());s.stop(t+dur*2+.1);}
  mouth(k,t,vel,s){if(this.live===false)return;const out=this.parts[3].sum;const up=Math.pow(2,clamp(s.off,-7,9)/9),wd=.75+(s.x??.5)*.6;const sc=SONGS[this.sp].v.scale;
    if(k==='click'){this.burst(t,.035,1150*up*wd*sc,9,vel*3.2).connect(out);this.blip(t,.055,1500*up*sc,620*up*sc,vel*.62).connect(out);}
    else if(k==='tick'){this.burst(t,.045,6400*wd,1.4,vel*.55).connect(out);this.burst(t,.018,2800*up,5,vel*.7).connect(out);}
    else if(k==='clap'){this.burst(t,.10,1500*wd*sc,1.6,vel*1.25).connect(out);this.burst(t+.012,.14,2300*wd*sc,2.4,vel*.9).connect(out);this.blip(t,.09,330*up,170*up,vel*.35).connect(out);}
    else if(k==='stomp'){this.blip(t,.30,118,43,vel*.95).connect(out);this.burst(t,.09,260,1.2,vel*.7,'lowpass').connect(out);}
    else if(k==='kick'){this.blip(t,.20,185,47,vel*.95).connect(out);this.burst(t,.04,700*wd,2,vel*.9).connect(out);}
    else if(k==='glug'){this.blip(t,.09,260*up,520*up,vel*.5).connect(out);this.blip(t+.07,.08,320*up,680*up,vel*.4).connect(out);}
    else this.air(t,k==='in'?.3:.42,vel*(SONGS[this.sp].v.air??.2),3,k==='in',(s.x??.5)*.8+.1);}
  // the hand
  grab(i,off,x){const s=this.state[i];s.held=true;s.off=off;s.x=x;s.on=true;s.from=0;s.heldAt=this.now();s.ev=s.ev.filter(e=>e.t<=s.heldAt);if(!this.ctx)return;const t=this.ctx.currentTime+.004;this.parts[i].th.forEach(h=>{h.cut(t);});this.reHold(i,this.chordAt(t),t,true);}
  reHold(i,ch,t,first){const s=this.state[i];const pf=this.pitchFor(i,ch,s.off+(i===0?0:1));s.midi=pf({});s.hx=s.x;if(!this.ctx)return;this.parts[i].th.forEach(h=>h.hold(t,mtof(pf(h.o)),s.x,i===3?1.25:1.05,first));}
  drag(i,off,x){const s=this.state[i];if(!s.held)return;if(s.off===off&&Math.abs(x-s.x)<.012)return;s.off=off;s.x=x;if(this.ctx)this.reHold(i,this.chordAt(this.now()),this.ctx.currentTime);}
  release(i){const s=this.state[i];if(!s.held)return;s.held=false;const T=this.now();if(!this.running)return;const S=SONGS[this.sp],st=this.step(),n=Math.ceil((T-this.t0)/st+.1);s.from=this.timeOf(n)-.01;if(this.ctx){const t=this.ctx.currentTime;this.parts[i].th.forEach(h=>h.quiet(t+.02,Math.max(.05,S.v.rel)));}
    // drop back in mid-phrase rather than wait for the next long note
    const k='YOWL'[i];if(i<3){const p=((n%S.len)+S.len)%S.len;for(const e of S[k]){const d=(p-e[0]+S.len)%S.len;if(d>0&&d<e[1]-1){const ch=S.chords[Math.floor(p/S.chord)%S.chords.length],dur=(e[1]-d)*st*.96,pf=this.pitchFor(i,ch,e[2]+s.off),x1=this.x(i,e[3]);const t=Math.max(this.timeOf(n),T+.01);if(this.ctx&&this.live!==false)this.sing(i,t,dur,pf,clamp(x1-.3,0,1),x1,e[4]);s.ev.push({t,end:t+dur,m:pf({}),x:x1,v:e[4]});break;}}}}
  hush(i){const s=this.state[i];s.on=false;s.held=false;s.ev=[];if(this.ctx){const t=this.ctx.currentTime+.003;this.parts[i].th.forEach(h=>{h.cut(t);h.quiet(t,.05);});}}
  join(i,t){const s=this.state[i];s.on=true;s.from=t;}
  setMute(m){this.muted=m;if(this.ctx)this.mute.gain.setTargetAtTime(m?0:1,this.ctx.currentTime,.03);}
  sound(i,T){ // what this throat is doing right now, for the drawing
    const s=this.state[i];if(s.held)return {v:1,x:s.x,m:s.midi+(i===3?0:0),inh:0,since:T-s.heldAt};let r=null;for(const e of s.ev)if(T>=e.t&&T<e.end+.02&&!(r&&e.inh))r=e;return r?(r.inh?{v:0,x:r.x,m:r.m,inh:1,since:T-r.t}:{v:r.v,x:r.x,m:r.m,inh:r.k==='in'?1:0,since:T-r.t,k:r.k}):null;}
  rms(i){if(!this.parts||this.live===false)return null;const a=this.parts[i].an;this.buf??=new Float32Array(512);a.getFloatTimeDomainData(this.buf);let s=0;for(const v of this.buf)s+=v*v;return Math.sqrt(s/512);}
  // the event
  swallow(t){const c=this.ctx;if(!c||this.live===false)return;this.state.forEach((s,i)=>{s.held=false;s.gulp=null;s.ev=[];this.parts[i].th.forEach(h=>{h.cut(t);h.wg.gain.setTargetAtTime(0,t,.05);h.tone(t,.72,.1);h.tone(t+.35,0,.22);if(s.on){h.env.gain.setTargetAtTime(h.o.gain*.8,t,.08);h.env.gain.setTargetAtTime(0,t+.62+i*.10,.10);}else h.env.gain.setTargetAtTime(0,t,.05);h.breath.gain.setTargetAtTime(.02,t,.1);h.breath.gain.setTargetAtTime(0,t+.9,.06);});});
    if(this.bend){const b=this.bend.offset;b.cancelScheduledValues(t);b.setTargetAtTime(120,t,.12);b.setTargetAtTime(-2600,t+.35,.42);b.setValueAtTime(0,t+2.2);}
    const o=this.dry;const glug=(tt,f,v)=>{this.blip(tt,.13,f,f*.42,v).connect(o);this.blip(tt+.10,.10,f*.5,f*1.35,v*.6).connect(this.parts[1].sum);this.burst(tt,.08,f*3,3,v*.6).connect(o);};
    glug(t+.62,210,.5);glug(t+.86,170,.6);glug(t+1.10,240,.5);glug(t+1.42,130,.95);}
  cough(t,big){const c=this.ctx;if(!c||this.live===false)return;const p=this.parts[0].sum;const v=big?1:.75;this.burst(t,.05,900,.8,v*1.6).connect(p);this.air(t+.01,.22,v*1.5,0,false,.72);this.air(t+.02,.18,v*1.1,1,false,.8);this.blip(t,.24,big?150:190,62,v*.8).connect(this.dry);this.burst(t+.03,.16,3100,1,v*.35).connect(this.dry);for(let k=0;k<4;k++)this.blip(t+.06+k*.035*(1+Math.random()),.04,500+Math.random()*900,300,v*.12).connect(this.dry);}
  smack(){const c=this.ctx;if(!c||this.muted||this.live===false)return;const t=c.currentTime+.002;this.burst(t,.03,1900,3,.35).connect(this.dry);this.blip(t+.012,.05,420,880,.16).connect(this.dry);}
  hum(on,el){const c=this.ctx;if(!c||!this.S)return;const t=c.currentTime;if(!this.hm){const o=c.createOscillator();o.setPeriodicWave(this.wave(1.0));const l=c.createBiquadFilter();l.type='lowpass';l.frequency.value=420;l.Q.value=2;const g=this.G(0);const v=c.createOscillator();v.frequency.value=5.4;const vg=this.G(10);v.connect(vg);vg.connect(o.detune);o.connect(l);l.connect(g);g.connect(this.dry);o.start();v.start();this.hm={o,g};}
    if(on){const l=this.ladder(this.chordAt(this.now()),58,Math.floor(Math.random()*4));this.hm.o.frequency.setTargetAtTime(mtof(l.L[l.i]),t,.01);}this.hm.g.gain.setTargetAtTime(on?.14:0,t,on?.05:.12);}
}
