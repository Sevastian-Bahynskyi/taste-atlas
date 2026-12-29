let c,out,on=true,nb;
const boot=()=>{if(!c){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;c=new A();out=c.createGain();out.gain.value=.5;const k=c.createDynamicsCompressor();out.connect(k);k.connect(c.destination);nb=c.createBuffer(1,c.sampleRate*1.5,c.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(c.state==='suspended')c.resume();return c};
const env=(v,a,d,t=c.currentTime)=>{const g=c.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(out);return g};
const osc=(type,f0,f1,v,a,d,t0=0)=>{const t=c.currentTime+t0,o=c.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+a+d);o.connect(env(v,a,d,t));o.start(t);o.stop(t+a+d+.05);return o};
const noise=(f,q,v,a,d,type='bandpass',t0=0)=>{const t=c.currentTime+t0,s=c.createBufferSource();s.buffer=nb;const b=c.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;s.connect(b);b.connect(env(v,a,d,t));s.start(t,Math.random()*.5);s.stop(t+a+d+.05)};
let roll=null;
const SC=[392,440,523,587,659,784,880];
export const snd={
  get on(){return on},set(v){on=v;if(!v)this.rollStop()},
  ok(){return on&&boot()},ready(){return on&&c&&c.state==='running'},
  rollStart(){if(!this.ok()||roll)return;const t0=performance.now();const hit=()=>{const e=Math.min(1,(performance.now()-t0)/2200);noise(1900+e*900,.7,.05+e*.16,.002,.05);noise(210,1,.05+e*.08,.002,.05);roll=setTimeout(hit,58-e*18)};roll=1;hit()},
  rollStop(){clearTimeout(roll);roll=null},
  crash(){if(!this.ok())return;noise(6500,.4,.3,.003,1.1,'highpass');osc('sine',120,45,.5,.004,.22)},
  whoosh(){if(!this.ok())return;osc('sine',900,170,.12,.05,1.6)},
  boing(){if(!this.ok())return;const o=osc('triangle',130,330,.5,.006,.75);const l=c.createOscillator(),g=c.createGain();l.frequency.value=19;g.gain.value=46;l.connect(g);g.connect(o.frequency);l.start();l.stop(c.currentTime+.8)},
  honk(p=1){if(!this.ok())return;for(const [t,f] of [[0,300],[.13,225]]){const s=c.currentTime+t,o=c.createOscillator(),o2=c.createOscillator(),b=c.createBiquadFilter();o.type='sawtooth';o2.type='square';o.frequency.value=f*p;o2.frequency.value=f*p*1.015;b.type='bandpass';b.frequency.value=950*p;b.Q.value=2.2;o.connect(b);o2.connect(b);b.connect(env(.55,.012,t?.2:.09,s));o.start(s);o2.start(s);o.stop(s+.4);o2.stop(s+.4)}},
  pop(){if(!this.ok())return;noise(1400,.5,.8,.001,.09,'lowpass');osc('sine',620,90,.5,.002,.12)},
  thud(){if(!this.ok())return;osc('sine',130,38,.8,.004,.26);noise(300,.6,.4,.002,.12,'lowpass')},
  foam(){if(!this.ok())return;noise(420,.5,.9,.01,.42,'lowpass');osc('sine',110,42,.7,.005,.32);SC.slice(0,5).forEach((f,i)=>osc('triangle',f,f,.13,.005,.28,.32+i*.075))},
  clatter(){if(!this.ok())return;for(let i=0;i<7;i++)osc('triangle',320+Math.random()*620,190,.17,.002,.09,.12+Math.random()*.6)},
  tick(i){if(!this.ready())return;osc('triangle',SC[i],SC[i]*.98,.12,.003,.12)},
  slip(){if(!this.ok())return;osc('sine',880,210,.25,.02,.5)}
};
