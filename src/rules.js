// ---------- 氷鬼と代わり鬼 ----------
// rule: ''=いつもの鬼ごっこ、'ice'=氷鬼、'swap'=代わり鬼。time は試合の秒数。どちらも Game の中に置き、対戦の審判 (Ref) も同じものを使う。
const RULE={'':'鬼ごっこ',ice:'氷鬼',swap:'代わり鬼'},TIMES=[60,120,180,300];
const XR={help:4,safe:3,stun:2,ice:[2,3,4],mate:[2,1,1],oni:[1,2,3],all:8,qo:[1,1.15,1.15],qr:[1,1.15,1.15]};
const okRule=r=>r=='ice'||r=='swap'?r:'',okTime=t=>TIMES.includes(t)?t:TIME;
Object.assign(Game.prototype,{
 // はじめの人のならべ方
 cast(far){const k=XR.oni[this.level],oni=this.mode=='oni';
  if(this.rule=='swap'){this.qo=XR.qo[this.level];this.qr=XR.qr[this.level];for(let i=oni?1:0;i<k;i++)this.mk(...(oni?far(...START,25,70,20):far(...START,55,110,30)),'oni');for(let i=this.A.length;i<XR.all;i++)this.mk(...far(...START,oni?i<5?22:35:i<5?8:25,oni?i<5?45:130:i<5?25:120,8),'run')}
  else if(oni){for(let i=0;i<XR.mate[this.level];i++)this.mk(...far(...START,8,30,4),'oni');for(let i=0;i<8;i++)this.mk(...far(...START,i<2?22:40,i<2?40:140,10),'run')}
  else{for(let i=0;i<XR.ice[this.level];i++)this.mk(...far(...START,62,115,30),'oni');for(let i=0;i<7;i++)this.mk(...far(...START,i<3?6:22,i<3?22:100,6),'run')}},
 frozen(){return this.A.filter(a=>a.ice&&!a.gone)},
 // 役目が変わったら、前の役目の考えを忘れる
 reset(o){o.path=null;o.goal=null;o.tgt=null;o.sv=null;o.gd=null;o.fl=o.hold=o.aid=o.wt=false;o.rep=0;o.tt=0;o.wait=0;o.rest=0;o.sprint=1;o.reach=0;for(const a of this.A){if(a.tgt==o)a.tgt=null;if(a.sv==o)a.sv=null}},
 // つかまえた (o=鬼, q=つかまった人)
 tagged(o,q){this.caught++;if(o.me)this.mine=(this.mine||0)+1;if(q.me)this.hit=(this.hit||0)+1;
  if(this.rule=='ice'){this.reset(q);q.ice=true;q.dash=false;o.tgt=null;o.reach=1;this.ev.push(['ice',q,o])}
  else{this.reset(o);this.reset(q);o.kind='run';o.safe=XR.safe;o.stun=0;q.kind='oni';q.safe=0;q.stun=XR.stun;q.grow=1;for(const a of[o,q])if(a.me){a.sta=1;a.tired=false}this.flT=0;this.ev.push(['swap',q,o])}},
 thaw(q,h){this.reset(q);q.ice=false;q.safe=XR.safe;q.sta=1;q.tired=false;if(h){h.help=(h.help||0)+1;if(h.me)this.units+=XR.help}this.ev.push(['thaw',q,h])},
 // 凍った人に、動ける仲間がさわったら動けるようになる
 melt(){for(const q of this.frozen())for(const h of this.A)if(h!=q&&h.kind=='run'&&!h.ice&&!h.gone&&!(h.stun>0)&&this.touch(q,h,h.me?1.75:1.4)&&this.see(q,h)){this.thaw(q,h);break}},
 judge(dt){const m=this.me;if(this.rule=='ice'){this.melt();if(!this.runners().length)this.over={win:m.kind=='oni',all:true};else if(this.left<=0)this.over={win:m.kind=='run'}}
  else{if(m.kind=='oni')this.ot=(this.ot||0)+dt;if(this.left<=0)this.over={win:m.kind=='run'}}if(this.over)this.ev.push(['over'])},
 // 氷鬼の学生: 鬼が遠い人をえらんで助けに行く。鬼が来たら、いつものように逃げる
 rescue(o,dt){const n=this.n,d=n.F0[n.near(o.x,o.z,o.f,o.y)];o.aid=false;o.rt=(o.rt||0)-dt;
  if(!o.sv||!o.sv.ice||o.rt<=0){o.rt=.7+this.r()*.5;const was=o.sv;o.sv=null;let b=110;for(const q of this.A)if(q.ice&&!q.gone){if(n.F0[n.near(q.x,q.z,q.f,q.y)]<(q==was?6:10))continue;let s=Math.hypot(q.x-o.x,q.z-o.z)+Math.min(3,Math.abs(q.f-o.f))*18;for(const w of this.A)if(w!=o&&w.sv==q)s+=35;if(q.me||q.hu)s-=30;if(q==was)s-=10;if(s<b){b=s;o.sv=q}}}
  const q=o.sv;if(!q)return false;const e=Math.hypot(q.x-o.x,q.z-o.z);if(d<(e<7?5:e<16?9:15))return false;
  o.aid=true;o.near=d;o.fl=o.hold=false;o.goal=null;o.sta=Math.min(1,o.sta+dt/9);o.ty=q.y;this.follow(o,q.x,q.z,q.f,this.L.run*o.sp,dt,22);return true},
 // 氷鬼の鬼: 近くに逃げている人がいなければ、凍った人のそばで少し待ちぶせる
 guard(o,R,dt){o.wt=false;o.gc=(o.gc??4)-dt;let q=o.gd;const D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)+Math.abs(a.y-b.y)*3;
  if(!q){if(o.gc>0)return false;o.gc=1;if(R.some(r=>D(r,o)<34))return false;let b=48;for(const a of this.A)if(a.ice&&!a.gone&&!this.A.some(w=>w!=o&&w.gd==a)&&D(a,o)<b){b=D(a,o);q=a}if(!q)return false;o.gd=q;o.gt=5+this.r()*4;o.path=null}
  o.gt-=dt;let t=null,b=22;for(const r of R)if(!(r.safe>0)){const d=Math.min(D(r,o),D(r,q)+4);if(d<b){b=d;t=r}}
  if(t||!q.ice||q.gone||o.gt<=0){o.gd=null;o.gc=9;o.path=null;if(t){o.tgt=t;o.tt=1.6}return false}
  o.reach+=(0-o.reach)*Math.min(1,dt*8);const e=D(q,o);if(e>6.5){o.ty=q.y;this.follow(o,q.x,q.z,q.f,this.L.sp*o.sp*.8,dt,19)}else{o.wt=true;this.acc(o,0,0,20,dt)}return true}
});
