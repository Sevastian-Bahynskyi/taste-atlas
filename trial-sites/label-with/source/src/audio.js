/* the voices */
const VOW={
 bass:{u:[[350,600,2400,2675,2950],[0,-16,-30,-28,-36],[50,80,100,120,120]],o:[[400,750,2400,2600,2900],[0,-9,-21,-20,-40],[45,80,100,120,120]],a:[[620,1060,2300,2500,2800],[0,-5,-10,-10,-20],[65,75,110,120,130]],e:[[420,1620,2400,2800,3100],[0,-11,-10,-12,-18],[45,80,100,120,120]],w:[[780,1350,2500,2900,3300],[0,-4,-9,-12,-18],[80,90,120,130,140]]},
 tenor:{u:[[350,620,2700,2900,3300],[0,-15,-20,-18,-26],[45,65,100,120,120]],o:[[430,820,2600,2800,3000],[0,-8,-15,-14,-26],[50,80,100,120,120]],a:[[680,1100,2650,2900,3250],[0,-5,-8,-9,-20],[80,90,120,130,140]],e:[[420,1700,2600,3200,3580],[0,-12,-12,-14,-20],[70,80,100,120,120]],w:[[840,1450,2750,3150,3600],[0,-4,-9,-12,-20],[90,100,120,130,140]]},
 alto:{u:[[340,720,2530,3500,4950],[0,-11,-28,-38,-60],[55,65,170,180,200]],o:[[460,820,2830,3500,4950],[0,-7,-16,-26,-50],[70,80,100,130,135]],a:[[790,1160,2800,3500,4950],[0,-4,-17,-30,-50],[80,90,120,130,140]],e:[[420,1650,2700,3300,4950],[0,-15,-22,-32,-56],[65,90,120,150,200]],w:[[900,1550,2900,3700,4950],[0,-4,-14,-24,-46],[95,110,130,140,150]]}
};
const OPEN={u:.24,o:.52,a:.88,e:.52,w:1};const WIDE={u:.10,o:.32,a:.72,e:.95,w:1};
const REL=[
 {bpm:60,spb:12,step:1/3,bars:4,ch:[[2,5,9,0,7],[7,10,2,5],[2,5,9,0,7],[9,1,4,7]],vib:[4.7,34],glide:.055,wet:.42,rev:[3.4,2.2,3600],pipe:0,growl:1,breath:.9,eq:[240,3,2600,1],drift:0,
  y:[[0,5,38,'a','u'],[6,2,41,'o'],[9,1,43,'o'],[10,2,45,'a'],[12,5,43,'a','u'],[18,2,41,'o'],[21,3,38,'u','o'],[24,4,38,'a','u'],[29,1,36,'o'],[30,3,38,'o','a'],[33,3,41,'a','u'],[36,5,33,'a','u'],[42,2,37,'o'],[45,3,40,'a','o']],
  o:[[0,11,57,'o','a'],[12,11,58,'o','a'],[24,11,62,'a','o'],[36,11,61,'o','u']],
  w:[[3,1,62,'a'],[4,1,65,'a'],[5,3,67,'a','u'],[9,1,65,'o'],[10,2,62,'o','u'],[15,2,70,'a'],[17,1,69,'a'],[18,3,67,'a','u'],[22,2,65,'o'],[27,1,68,'a'],[28,1,67,'a'],[29,1,65,'a'],[30,4,62,'a','u'],[39,1,64,'o'],[40,1,67,'a'],[41,1,69,'w'],[42,4,64,'a','u']],
  l:[[0,'b',1],[3,'k',.9],[4,'h',.5,2],[6,'b',.6],[8,'t',.4],[9,'k',1],[11,'h',.8,1]]},
 {bpm:80,spb:6,step:.375,bars:8,ch:[[5,9,0,7],[0,4,7,2],[2,5,9,0],[10,2,5,0],[5,9,0,7],[7,10,2,5],[0,4,7,10],[5,9,0,7]],vib:[5.6,17],glide:.07,wet:.50,rev:[2.8,2.6,5200],pipe:.20,growl:0,breath:1.15,eq:[420,2,3000,-3],drift:0,soft:1,
  y:[[0,5,41,'u','o'],[6,5,40,'o'],[12,5,38,'u'],[18,5,34,'o','u'],[24,5,45,'o'],[30,5,43,'u'],[36,5,36,'o','u'],[42,5,41,'u']],
  o:[[0,11,60,'u','o'],[12,5,62,'o'],[18,5,62,'o','a'],[24,5,60,'o'],[30,5,58,'u'],[36,5,58,'o','u'],[42,5,57,'u']],
  w:[[0,3,69,'o','u'],[3,1,67,'u'],[4,2,65,'o'],[6,3,67,'o','u'],[9,3,64,'u'],[12,3,65,'o'],[15,1,64,'u'],[16,2,62,'u'],[18,4,65,'a','u'],[22,2,62,'u'],[24,3,69,'a','o'],[27,1,70,'o'],[28,2,72,'o'],[30,3,70,'a','u'],[33,3,67,'u'],[36,2,67,'o'],[38,2,65,'u'],[40,2,64,'u'],[42,5,65,'o','u']],
  l:[[0,'b',.35],[1,'h',.5,2],[2,'t',.35],[4,'t',.28],[5,'h',.35,1]]},
 {bpm:150,spb:8,step:.2,bars:8,ch:Array(8).fill([9,1,4,6,11]),vib:[6.2,8],glide:.014,wet:.22,rev:[.75,5,7000],pipe:0,growl:.25,breath:.5,eq:[950,7,2300,6],drift:0,short:.72,
  y:[45,47,49,52,52,50,49,47].map((n,i)=>[i*4,3,n,i%2?'e':'a']).concat([45,47,49,50,52,54,56,57].map((n,i)=>[32+i*2,2,n,i%2?'o':'a']),[57,52,49,45].map((n,i)=>[48+i*4,3,n,'a'])),
  o:[69,71,73,76,76,74,73,71].map((n,i)=>[i*8,7,n,i%2?'e':'o',i%2?'u':'a']),
  w:[0,32].flatMap(b=>[57,59,61,64,64,62,61,59].map((n,i)=>[b+i*2,2,n,i%2?'e':'a']).concat([57,59,61,62,64,66,68,69].map((n,i)=>[b+16+i,1,n,i%2?'e':'a']),[69,64,61,57].map((n,i)=>[b+24+i*2,2,n,i%2?'o':'a']))),
  l:[[0,'b',.7],[0,'k',.8],[2,'t',.6],[3,'t',.5],[4,'k',.7],[4,'b',.4],[5,'h',.4,1],[6,'t',.6],[7,'h',.6,1]]},
 {bpm:116,spb:16,step:60/116/4,bars:4,ch:[[0,3,7,10,2],[8,0,3,7],[5,8,0,3],[7,11,2,5]],vib:[5,26],glide:.045,wet:.26,rev:[1.5,3.4,4200],pipe:.04,growl:.4,breath:.8,eq:[180,4,1500,2],drift:30,duck:.55,
  y:[36,32,29,31].flatMap((r,b)=>[[b*16,1,r,'o'],[b*16+2,2,r,'o','a'],[b*16+6,2,r+12,'a','u'],[b*16+10,3,r,'o','a'],[b*16+14,2,r+(b==3?4:7),'a','u']]),
  o:[[0,14,63,'o','a'],[16,14,63,'a','o'],[32,14,60,'o','a'],[48,14,62,'a','u']],
  w:[[3,2,67,'a','u'],[6,3,70,'w','u'],[10,1,67,'o'],[12,3,65,'a','u'],[19,2,68,'a','u'],[22,3,72,'w','u'],[28,3,67,'a','u'],[35,2,68,'a','u'],[38,3,65,'w','u'],[42,1,68,'o'],[44,3,63,'a','u'],[51,2,67,'a','u'],[54,3,65,'w','u'],[58,1,62,'o'],[60,3,59,'a','u']],
  l:[[0,'b',1],[2,'h',.7,1],[4,'b',1],[4,'k',.7],[6,'h',.7,1],[7,'t',.4],[8,'b',1],[10,'h',.7,1],[12,'b',1],[12,'k',.7],[14,'h',.8,1],[15,'t',.45]]}
];
const KEYS='yowl';
const mtof=m=>440*2**((m-69)/12);
class Choir{
  constructor(){this.on=false;this.rel=0;this.muted=false;this.awake=[0,0,0,0];this.held=[null,null,null,null];this.vq=[[],[],[],[]];this.shape=[0,1,2,3].map(()=>({open:0,wide:.3}));this.joins=[];this.run=false;this.cur=[null,null,null,null]}
  start(AC){
    if(this.on)return;AC=AC||window.AudioContext||window.webkitAudioContext;if(!AC)return;
    try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
    const c=this.c=typeof AC==='function'?new AC({latencyHint:'interactive'}):AC;this.on=true;
    const g=(v,to)=>{const n=c.createGain();n.gain.value=v;if(to)n.connect(to);return n};this.g=g;
    this.master=g(0);this.master.gain.setTargetAtTime(this.muted?0:.95,c.currentTime,.02);
    const lim=c.createDynamicsCompressor();lim.threshold.value=-5;lim.ratio.value=20;lim.attack.value=.002;lim.release.value=.12;lim.knee.value=2;
    const comp=c.createDynamicsCompressor();comp.threshold.value=-20;comp.ratio.value=3;comp.attack.value=.02;comp.release.value=.22;
    this.muf=c.createBiquadFilter();this.muf.type='lowpass';this.muf.frequency.value=15000;this.muf.Q.value=.4;
    this.eq1=c.createBiquadFilter();this.eq1.type='peaking';this.eq1.Q.value=.9;this.eq2=c.createBiquadFilter();this.eq2.type='peaking';this.eq2.Q.value=1.1;
    this.bus=g(.62,this.eq1);this.eq1.connect(this.eq2);this.eq2.connect(this.muf);this.muf.connect(comp);comp.connect(lim);lim.connect(this.master);this.master.connect(c.destination);
    this.send=g(.4);this.rv=[g(1,this.eq1),g(0,this.eq1)];this.cv=[null,null];this.rvi=0;
    const N=c.sampleRate*2,nb=this.nb=c.createBuffer(1,N,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<N;i++)d[i]=Math.random()*2-1;
    const sb=this.slow=c.createBuffer(1,N*2,c.sampleRate),e=sb.getChannelData(0);let x=0,y=0;for(let i=0;i<N*2;i++){if(i%2400===0)y=Math.random()*2-1;x+=(y-x)*.0006;e[i]=x*Math.min(1,i/4000,(N*2-i)/4000)}
    const re=new Float32Array(72),im=new Float32Array(72);for(let n=1;n<72;n++){im[n]=(n%2?1:.88)/n**1.12*(1-.25*Math.exp(-((n-2)**2)))}
    this.wave=c.createPeriodicWave(re,im);
    this.drift=c.createOscillator();this.drift.frequency.value=.23;this.driftG=g(0);this.drift.connect(this.driftG);this.drift.start();
    this.duck=g(1,this.bus);this.v=['bass','alto','tenor','alto'].map((k,i)=>this.voice(k,i));
    this.clicks=[[1150,2050,.010],[1900,3300,.006],[760,1500,.016]].map(([a,b,t])=>{const n=c.sampleRate*.09|0,q=c.createBuffer(1,n,c.sampleRate),o=q.getChannelData(0);for(let i=0;i<n;i++){const s=i/c.sampleRate;o[i]=(Math.sin(6.283*a*s*(1+.4*Math.exp(-s*300)))*.8+Math.sin(6.283*b*s)*.45+(Math.random()*2-1)*.9*Math.exp(-s*900))*Math.exp(-s/t)*Math.min(1,i/8)}return q});
    this.fx(this.rel);
  }
  voice(kind,i){
    const c=this.c,g=this.g,V={kind,i};V.out=g([.60,1.22,1.0,1.12][i]);const pan=c.createStereoPanner?c.createStereoPanner():g(1);if(pan.pan)pan.pan.value=[-.34,-.08,.16,.38][i];
    V.out.connect(pan);pan.connect(i===3?this.bus:this.duck);V.sd=g(1,this.send);pan.connect(V.sd);V.an=c.createAnalyser();V.an.fftSize=1024;V.out.connect(V.an);V.buf=new Float32Array(1024);
    V.env=g(0);V.trem=g(1);V.env.connect(V.trem);
    const sh=c.createWaveShaper(),cu=new Float32Array(1025);const k=i===0?2.4:1.1;for(let j=0;j<1025;j++){const x=j/512-1;cu[j]=(Math.tanh(x*k+(i===0?.12:0))-(i===0?Math.tanh(.12):0))/Math.tanh(k)}sh.curve=cu;V.trem.connect(sh);sh.connect(V.out);
    const sum=g(1);V.src=g(.34,sum);V.br=g(.05,sum);
    V.vib=c.createOscillator();V.vib.frequency.value=5+i*.17;V.vd=g(0);V.vib.connect(V.vd);V.vib.start();
    const jit=c.createBufferSource();jit.buffer=this.slow;jit.loop=true;jit.playbackRate.value=1+i*.13;V.jd=g(26);jit.connect(V.jd);jit.start(0,i*.7);
    V.osc=[-7,0,8].map((ct,j)=>{const o=c.createOscillator();o.setPeriodicWave(this.wave);o.frequency.value=110;o.detune.value=ct;V.vd.connect(o.detune);V.jd.connect(o.detune);this.driftG.connect(o.detune);const m=g([.55,1,.55][j],V.src);o.connect(m);o.start();return o});
    V.gr=c.createOscillator();V.gr.type='sine';V.gr.frequency.value=55;V.vd.connect(V.gr.detune);V.jd.connect(V.gr.detune);this.driftG.connect(V.gr.detune);V.gd=g(0);V.gr.connect(V.gd);V.gd.connect(V.src.gain);V.gr.start();
    V.pi=[1,2,4].map((m,j)=>{const o=c.createOscillator();o.frequency.value=110;V.vd.connect(o.detune);const q=g(0,V.env);o.connect(q);o.start();return[o,m,q,[1,.45,.16][j]]});
    const nz=c.createBufferSource();nz.buffer=this.nb;nz.loop=true;nz.start(0,i*.4);const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=500;nz.connect(hp);hp.connect(V.br);
    V.f=[0,1,2,3,4].map(()=>{const f=c.createBiquadFilter();f.type='bandpass';const q=g(0,V.env);sum.connect(f);f.connect(q);return[f,q]});
    const ch=c.createBiquadFilter();ch.type='lowpass';ch.frequency.value=i===0?210:300;const cg=g(i===0?.42:.24,V.env);sum.connect(ch);ch.connect(cg);
    this.vow(V,'u',c.currentTime,.001);return V;
  }
  spec(V,v){const T=VOW[V.kind];if(typeof v==='string')return T[v];const k=['u','o','a','w'],p=[0,.34,.72,1];let j=0;while(j<2&&v>p[j+1])j++;const t=Math.min(1,Math.max(0,(v-p[j])/(p[j+1]-p[j])));return[0,1,2].map(x=>T[k[j]][x].map((q,n)=>q+(T[k[j+1]][x][n]-q)*t))}
  vow(V,v,t,tau){const[s,d,b]=this.spec(V,v);const bright=this.rel===1?-5:this.rel===2?4:0;for(let n=0;n<5;n++){const[f,q]=V.f[n];f.frequency.setTargetAtTime(s[n],t,tau);f.Q.setTargetAtTime(s[n]/b[n]*.72,t,tau);q.gain.setTargetAtTime(2.6*10**((d[n]+(n>1?bright:0))/20),t,tau)}}
  pitch(V,m,t,tau){const f=mtof(m);V.osc.forEach(o=>o.frequency.setTargetAtTime(f,t,tau));V.gr.frequency.setTargetAtTime(f/2,t,tau);V.pi.forEach(([o,k])=>o.frequency.setTargetAtTime(f*k,t,tau))}
  hold_(p,t){try{p.cancelAndHoldAtTime?p.cancelAndHoldAtTime(t):(p.cancelScheduledValues(t),p.setValueAtTime(p.value,t))}catch(e){}}
  clear(V,t){[V.env.gain,V.vd.gain,V.osc[0].frequency,V.osc[1].frequency,V.osc[2].frequency,V.gr.frequency,V.br.gain,...V.pi.map(p=>p[0].frequency),...V.f.flatMap(([f,q])=>[f.frequency,f.Q,q.gain])].forEach(p=>this.hold_(p,t))}
  say(i,t,o,w){this.vq[i].push([t,o,w])}
  sing(i,t,dur,m,v,v2,a=1){
    const V=this.v[i],R=REL[this.rel];const d=dur*(R.short||.93),att=R.soft?.07:i===0?.03:.035;const ct=(Math.random()-.5)*.06;t+=Math.random()*.008;
    this.pitch(V,m-(dur>.5?.6:.25)+ct,t-.01,.004);this.pitch(V,m+ct,t+.012,R.glide);
    this.vow(V,i===0?'e':i===2?'u':'o',t-.01,.006);this.vow(V,v,t+(R.short?.03:.055),R.short?.022:.05);if(v2)this.vow(V,v2,t+d*.55,d*.16);
    const lv=[.80,.62,.66,.5][i]*a*(R.soft?.8:1);V.env.gain.setTargetAtTime(lv,t,att);V.env.gain.setTargetAtTime(lv*.8,t+.2,.25);V.env.gain.setTargetAtTime(0,t+d,R.soft?.09:.045);
    V.br.gain.setTargetAtTime(.30*R.breath,t-.01,.004);V.br.gain.setTargetAtTime(.055*R.breath,t+.05,.05);V.br.gain.setTargetAtTime(.16*R.breath,t+d*.9,.06);
    V.vd.gain.setTargetAtTime(0,t,.01);V.vd.gain.setTargetAtTime(R.vib[1]*(i===2?1.5:1),t+Math.min(.35,d*.4),.18);
    this.say(i,t,OPEN[v],WIDE[v]);if(v2)this.say(i,t+d*.55,OPEN[v2],WIDE[v2]);this.say(i,t+d,.05,.3);
  }
  hit(t,k,a,dur=.1,i=3){
    const c=this.c,V=this.v[i],g=this.g;
    if(k==='b'){const o=c.createOscillator(),q=g(0,V.out);o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(47,t+.09);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(a*.85,t+.004);q.gain.exponentialRampToValueAtTime(.001,t+.26);o.connect(q);o.start(t);o.stop(t+.3);this.puff(t,.05,a*.35,420,V);
      if(REL[this.rel].duck){this.duck.gain.setTargetAtTime(1-REL[this.rel].duck,t,.008);this.duck.gain.setTargetAtTime(1,t+.07,.075)}this.say(i,t,.75*a,.4);this.say(i,t+.12,.05,.3)}
    else if(k==='h'){[[700,.8],[1250,.6],[2700,.45]].forEach(([f,m])=>this.puff(t,dur,a*m*.80,f*(1+Math.random()*.15),V,1));this.say(i,t,.42,.55);this.say(i,t+dur,.04,.3)}
    else{const s=c.createBufferSource();s.buffer=this.clicks[k==='k'?(Math.random()<.35?2:0):1];s.playbackRate.value=.94+Math.random()*.12;const q=g(a*1.3,V.out);s.connect(q);s.start(t);this.say(i,t,k==='k'?.95:.5,k==='k'?.9:.4);this.say(i,t+.07,.06,.3)}
  }
  puff(t,d,a,f,V,soft){const c=this.c,s=c.createBufferSource();s.buffer=this.nb;const b=c.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=2.2;const q=this.g(0,V.out||V);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(a,t+(soft?d*.35:.004));q.gain.linearRampToValueAtTime(0,t+d);s.connect(b);b.connect(q);s.start(t,Math.random()*1.5);s.stop(t+d+.02)}
  fx(r){
    const c=this.c,R=REL[r],t=c.currentTime;this.eq1.frequency.setTargetAtTime(R.eq[0],t,.05);this.eq1.gain.setTargetAtTime(R.eq[1],t,.05);this.eq2.frequency.setTargetAtTime(R.eq[2],t,.05);this.eq2.gain.setTargetAtTime(R.eq[3],t,.05);
    this.send.gain.setTargetAtTime(R.wet,t,.05);this.driftG.gain.setTargetAtTime(R.drift,t,.1);this.duck.gain.cancelScheduledValues(t);this.duck.gain.setTargetAtTime(1,t,.02);
    const[s,dc,lp]=R.rev,n=c.sampleRate*s|0,b=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let y=0;for(let i=0;i<n;i++){const x=i/n,k=1-Math.exp(-6.283*lp*(1-x*.75)/c.sampleRate);y+=((Math.random()*2-1)-y)*k;d[i]=y*(1-x)**dc*Math.min(1,i/300);if(r===2){const m=i/c.sampleRate;d[i]=d[i]*.7+.12*(Math.sin(6.283*(911+ch*7)*m)+Math.sin(6.283*(1733+ch*11)*m)*.7+Math.sin(6.283*3127*m)*.4)*Math.exp(-m*11)*Math.min(1,i/200)}}}
    const cv=c.createConvolver();cv.buffer=b;const j=1-this.rvi;if(this.cv[j]){try{this.send.disconnect(this.cv[j]);this.cv[j].disconnect()}catch(e){}}this.send.connect(cv);cv.connect(this.rv[j]);this.cv[j]=cv;this.rv[j].gain.setTargetAtTime(1,t,.05);this.rv[1-j].gain.setTargetAtTime(0,t,.25);this.rvi=j;
    this.v.forEach((V,i)=>{V.vib.frequency.setTargetAtTime(R.vib[0]+i*.19,t,.05);V.gd.gain.setTargetAtTime(i===0?.30*R.growl:i===2?.03*R.growl:0,t,.05);V.pi.forEach(p=>p[2].gain.setTargetAtTime(R.pipe*p[3],t,.05))});
  }
  play(t){this.t0=t;this.n=0;this.run=true;if(!this.tm&&this.c.state!==undefined&&this.c instanceof (window.AudioContext||window.webkitAudioContext))this.tm=setInterval(()=>this.tick(),25);this.tick()}
  tick(until){
    if(!this.run)return;const R=REL[this.rel],end=until||this.c.currentTime+.13,L=R.spb*R.bars;
    while(this.t0+this.n*R.step<end){
      const t=this.t0+this.n*R.step,s=this.n%L,b=Math.floor(s/R.spb);
      if(t<this.c.currentTime-.1&&!until){this.n++;continue}
      for(let i=0;i<4;i++){const j=this.joins.find(q=>q[0]===i&&t>=q[1]&&this.n%(R.spb/ (R.spb===6?6:2))===0);if(j){this.joins.splice(this.joins.indexOf(j),1);if(!this.awake[i]&&!this.held[i]){this.awake[i]=1;this.fresh&&this.fresh(i)}}}
      if(s%R.spb===0){this.held.forEach((h,i)=>{if(h){const m=this.near(i,h.want,b);if(m!==h.m){h.m=m;this.pitch(this.v[i],m,t,.05)}}})}
      for(let i=0;i<3;i++)for(const e of R[KEYS[i]])if(e[0]===s){this.cur[i]={t,end:t+e[1]*R.step,e};if(this.awake[i]&&!this.held[i])this.sing(i,t,e[1]*R.step,e[2],e[3],e[4])}
      if(this.awake[3]||this.held[3])for(const e of R.l)if(e[0]===s%R.spb&&!(this.held[3]&&e[1]==='h'))this.hit(t,e[1],e[2]*(this.held[3]?.7:1),(e[3]||1)*R.step*.9);
      this.n++;
    }
  }
  bar(){if(!this.run)return 0;const R=REL[this.rel];const n=Math.max(0,Math.floor((this.c.currentTime-this.t0)/R.step));return Math.floor(n%(R.spb*R.bars)/R.spb)}
  near(i,w,b){const pc=REL[this.rel].ch[b===undefined?this.bar():b];let best=0,bd=99;for(let m=Math.floor(w)-7;m<=w+7;m++)if(pc.includes(((m%12)+12)%12)&&Math.abs(m-w)<bd){bd=Math.abs(m-w);best=m}return best}
  grab(i){
    if(!this.on)return;const c=this.c,t=c.currentTime+.005,V=this.v[i];
    if(!this.run){this.play(t+.05)}
    const e=this.cur[i],base=i===3?[53,58,57,60][this.rel]:e?e.e[2]:REL[this.rel][KEYS[i]][0][2];
    const h=this.held[i]={base,want:base,m:this.near(i,base),vw:.55};
    this.clear(V,t);const R=REL[this.rel];this.pitch(V,h.m-1.2,t,.003);this.pitch(V,h.m,t+.02,.05);this.vow(V,h.vw,t,.05);
    V.env.gain.setTargetAtTime([.85,.70,.74,.40][i],t,.04);V.br.gain.setTargetAtTime(i===3?.34:.09*R.breath,t,.03);V.vd.gain.setTargetAtTime(0,t,.01);V.vd.gain.setTargetAtTime(R.vib[1]*1.25,t+.35,.25);this.vq[i]=[];
    if(!this.first){this.first=true;let k=1;[1,2,0,3].forEach(j=>{if(j!==i&&!this.awake[j]){this.joins.push([j,c.currentTime+1.3*k]);k++}})}
    this.joins=this.joins.filter(q=>q[0]!==i);
  }
  bend(i,up,wide){const h=this.held[i];if(!h||!this.on)return;h.want=h.base+up;const m=this.near(i,h.want),t=this.c.currentTime+.006;if(m!==h.m){h.m=m;const V=this.v[i];[...V.osc.map(o=>o.frequency),V.gr.frequency,...V.pi.map(p=>p[0].frequency)].forEach(p=>this.hold_(p,t));this.pitch(V,m,t,.032)}
    if(Math.abs(wide-h.vw)>.012){h.vw=wide;const V=this.v[i];this.vow(V,wide,t,.025)}}
  drop(i,hush){
    if(!this.on)return;const h=this.held[i];this.held[i]=null;const V=this.v[i],t=this.c.currentTime+.005;this.clear(V,t);V.env.gain.setTargetAtTime(0,t,.05);V.vd.gain.setTargetAtTime(0,t,.05);
    this.awake[i]=hush?0:1;const e=this.cur[i];if(!hush&&e&&i<3&&e.end-t>.22)this.sing(i,t+.03,e.end-t-.03,e.e[2],e.e[3],e.e[4]);else if(h&&!hush)this.say(i,t,.1,.3)
  }
  hush(i){if(!this.on)return;this.awake[i]=0;this.joins=this.joins.filter(q=>q[0]!==i);const V=this.v[i],t=this.c.currentTime+.005;this.clear(V,t);V.env.gain.setTargetAtTime(0,t,.05);this.vq[i]=[]}
  mute(m){this.muted=m;if(this.on)this.master.gain.setTargetAtTime(m?0:.95,this.c.currentTime,.03)}
  inside(on){if(this.on){this.muf.frequency.cancelScheduledValues(0);this.muf.frequency.setTargetAtTime(on?520:15000,this.c.currentTime,on?.16:.08)}}
  level(i){if(!this.on||this.muted||this.c.state!=='running')return 0;const V=this.v[i];V.an.getFloatTimeDomainData(V.buf);let s=0,m=0;for(let k=0;k<1024;k+=2){s+=V.buf[k]*V.buf[k];m+=V.buf[k]}m/=512;return Math.sqrt(Math.max(0,s/512-m*m))}
  frame(i){const q=this.vq[i];if(this.on)while(q.length&&q[0][0]<=this.c.currentTime){const e=q.shift();this.shape[i].open=e[1];this.shape[i].wide=e[2]}return this.shape[i]}
  /* the change: down, silence, out */
  swallow(to,T){
    this.next=to;if(!this.on){this.rel=to;return}const c=this.c,t=c.currentTime+.01;this.run=false;this.held=[null,null,null,null];this.joins=[];this.first=true;
    this.v.forEach((V,i)=>{this.clear(V,t);const g=T.gulp[i];const f=V.osc[1].frequency.value||110;[...V.osc.map(o=>o.frequency)].forEach(p=>p.setTargetAtTime(f*.38,t+g*.4,.18));V.env.gain.setTargetAtTime(this.awake[i]?.6:0,t,.03);this.vow(V,'u',t+g*.5,.12);V.env.gain.setTargetAtTime(0,t+g,.03);this.vq[i]=[];
      this.glug(t+g+.02,i===1?.9:.7,i===1?.62:1+i*.12)});
    this.awake=[0,0,0,0];
    T.cough.forEach((q,k)=>this.cough(t+q,k?1:.5));
    setTimeout(()=>{this.rel=this.next;this.fx(this.rel)},T.dark*1000+60);
    clearTimeout(this.swt);this.swt=setTimeout(()=>{this.awake=[1,1,1,1];this.cur=[null,null,null,null];this.play(c.currentTime+.04)},T.sing*1000);
  }
  glug(t,a,k){const c=this.c,o=c.createOscillator(),q=this.g(0,this.bus),q2=this.g(1,q);o.connect(q2);q.connect(this.send);[0,.07,.15].forEach((d,j)=>{o.frequency.setValueAtTime(150*k,t+d);o.frequency.exponentialRampToValueAtTime((420-j*90)*k,t+d+.045);q.gain.setValueAtTime(0,t+d);q.gain.linearRampToValueAtTime(a*(.62-j*.15),t+d+.012);q.gain.linearRampToValueAtTime(0,t+d+.055)});o.start(t);o.stop(t+.3);this.puff(t,.12,a*.3,600*k,this.bus)}
  cough(t,a){[[650,1],[1150,.8],[2500,.5],[3600,.25]].forEach(([f,m])=>{this.puff(t,.16,a*m*1.1,f,this.bus);this.puff(t+.10,.20,a*m*.4,f*.8,this.send)});const c=this.c,o=c.createOscillator(),q=this.g(0,this.bus);o.setPeriodicWave(this.wave);o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(70,t+.17);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(a*.35,t+.008);q.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(q);o.start(t);o.stop(t+.22)}
  hum(on){if(!this.on||this.muted)return;const c=this.c,t=c.currentTime;if(!this.hm){const o=c.createOscillator();o.setPeriodicWave(this.wave);const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=330;f.Q.value=3;this.hg=this.g(0,this.master);o.connect(f);f.connect(this.hg);this.hm=o;o.start()}if(on)this.hm.frequency.setTargetAtTime(mtof(this.near(1,57)),t,.02);this.hg.gain.setTargetAtTime(on?.11:0,t,.06)}
}
