// ---------- 音 (その場で合成する。最初のボタンを押したときに始まる) ----------
class Sound{
 constructor(){this.c=null;this.mute=false;this.bt=0;this.beat=0;this.on=false;this.dg=0}
 start(){try{if(!this.c){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const c=this.c=new A();const m=this.m=c.createGain();m.gain.value=this.mute?0:.8;const k=c.createDynamicsCompressor();m.connect(k);k.connect(c.destination);
   const n=c.sampleRate*2,b=this.nb=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
   const s=c.createBufferSource();s.buffer=b;s.loop=true;const f=this.wf=c.createBiquadFilter();f.type='bandpass';f.frequency.value=420;f.Q.value=.7;const g=this.wg=c.createGain();g.gain.value=.05;s.connect(f);f.connect(g);g.connect(m);s.start()}
  if(this.c.state!='running')this.c.resume().catch(()=>{})}catch(e){this.c=null}}
 setMute(v){this.mute=v;if(this.c)this.m.gain.setTargetAtTime(v?0:.8,this.c.currentTime,.02)}
 tone(f0,f1,d,v,type='sine',at=0){const c=this.c;if(!c)return;const t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(this.m);o.start(t);o.stop(t+d+.02)}
 hiss(f,q,d,v,at=0,type='bandpass',f1){const c=this.c;if(!c)return;const t=c.currentTime+at,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;b.type=type;b.frequency.setValueAtTime(f,t);if(f1)b.frequency.exponentialRampToValueAtTime(f1,t+d);b.Q.value=q;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b);b.connect(g);g.connect(this.m);s.start(t,Math.random()*1.5);s.stop(t+d+.02)}
 don(v=.6,at=0){this.tone(150,52,.34,v,'sine',at);this.hiss(900,.6,.05,v*.35,at)}
 ka(v=.2,at=0){this.tone(820,610,.06,v,'triangle',at);this.hiss(2600,1.5,.03,v*.5,at)}
 step(dash,grass){this.hiss(grass?1500:760,grass?.6:1.1,.055,dash?.13:.075)}
 coin(k){const s=[523,587,659,784,880,1047][k%6];this.tone(s*2,s*2,.09,.13,'triangle');this.tone(s*3,s*3,.22,.10,'sine',.05)}
 fan(){[659,784,988,1319].forEach((f,i)=>this.tone(f,f,.16,.12,'triangle',i*.055))}
 gust(){this.hiss(260,.5,1.5,.9,0,'bandpass',1500);this.hiss(2200,.7,.9,.25,.08);this.don(.7)}
 caught(me){this.don(me?.95:.5);this.don(me?.8:.35,.13);if(me)this.tone(310,120,.7,.25,'sawtooth',.02)}
 turn(){this.tone(95,60,.5,.4,'sawtooth');this.hiss(420,.8,.4,.3)}
 tick(){this.ka(.35)}
 go(){this.don(.9);this.hiss(1700,8,.55,.35);this.tone(1760,1680,.5,.12,'square')}
 win(){[523,659,784,1047,784,1047,1319].forEach((f,i)=>{this.tone(f,f,.24,.16,'triangle',i*.12);this.tone(f/2,f/2,.2,.10,'sine',i*.12)});for(let i=0;i<4;i++)this.don(.5,i*.24)}
 lose(){[392,349,311,262].forEach((f,i)=>this.tone(f,f*.98,.34,.16,'triangle',.35+i*.22));this.don(.7,1.25)}
 stamp(){this.don(.9);this.hiss(500,.7,.1,.5)}
 // 毎フレーム: 太鼓のはやさが鬼の近さで変わる
 run(dt,playing,danger,w){const c=this.c;if(!c)return;this.wg.gain.setTargetAtTime(.03+.05*w,c.currentTime,.25);this.wf.frequency.setTargetAtTime(300+260*w,c.currentTime,.3);if(!playing)return;this.dg+=(danger-this.dg)*Math.min(1,dt*2);this.bt-=dt;if(this.bt>0)return;const d=this.dg,b=this.beat++%8;this.bt=60/(118+58*d)/2;const v=.12+.30*d;
  if(b==0)this.don(v+.08);else if(b==3||b==6)this.don(v*.7);if(b==4)this.ka(.07+.10*d);if(d>.45&&(b==5||b==7))this.ka(.05+.08*d);if(d>.75&&b%2)this.don(v*.45)}
}
