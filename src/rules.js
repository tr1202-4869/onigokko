// ---------- 氷鬼と代わり鬼とけいどろ ----------
// rule: ''=いつもの鬼ごっこ、'ice'=氷鬼、'swap'=代わり鬼、'jail'=けいどろ (oni=警察、run=泥棒、ice=牢屋の中)。time は試合の秒数。どちらも Game の中に置き、対戦の審判 (Ref) も同じものを使う。
const RULE={'':'鬼ごっこ',ice:'氷鬼',swap:'代わり鬼',jail:'けいどろ'},TIMES=[60,120,180,300];
const XR={help:4,safe:3,stun:2,ice:[2,3,4],mate:[2,1,1],oni:[1,2,3],all:8,qo:[1,1.15,1.15],qr:[1,1.15,1.15],ir:[1,1.05,1.1]};
const okRule=r=>r&&typeof r=='string'&&Object.hasOwn(RULE,r)?r:'',okTime=t=>TIMES.includes(t)?t:TIME;
// 走り続けられる長さ。鬼 (人): oni 秒走れて、切れたら歩いて on1 秒、止まって on2 秒で満タン。k=鬼のダッシュの速さ (学生の全力より少しおそく、ふつうの走りより速い)、bo=対戦で鬼が長くつづいた時の上乗せ
// 鬼 (コンピューター): near m より近づくと cpu 秒走り、切れたら rest 秒だけ息をつく。q=走る時の速さ
const ST={oni:24,on1:3,on2:2,k:.95,bo:.08,near:18,cpu:16,rest:1.6,q:1.2};
// 試合の始まりの場所: 毎回ちがう所。外で、まわりが開けていて、建物の入口から70m以内。nav の点はどこも歩いて行き来できる所だけなので、閉じこめられる所は出ない。けいどろは牢屋から140m以内。散歩はいつもの噴水前
function startAt(n,r,rule){const D=IN.B.flatMap(G=>G.doors.filter(d=>!d.f).map(d=>d.p));for(let i=0;i<4000;i++){const c=r()*n.N|0,x=n.X[c],z=n.Z[c];if(n.F[c]||n.T[c]||n.bld(x,z,0)>=0||n.dist(x,z,0)<1.6||!D.some(p=>Math.hypot(p[0]-x,p[1]-z)<70)||rule=='jail'&&(Math.hypot(x-JAIL.x,z-JAIL.z)>140||Math.hypot(x-JAIL.x,z-JAIL.z)<8))continue;let k=0;for(let a=0;a<16;a++)if(n.clear(x,z,x+Math.sin(a*Math.PI/8)*7,z+Math.cos(a*Math.PI/8)*7,.45,0))k++;if(k>10)return[x,z]}return[...START]}
// 始まりの向き: いちばん遠くまで見通せる方
function faceOpen(n,x,z){let b=0,bd=-1;for(let a=0;a<24;a++){const w=a*Math.PI/12,s=Math.sin(w),c=Math.cos(w);let d=0;while(d<44&&n.clear(x+s*d,z+c*d,x+s*(d+4),z+c*(d+4),.45,0))d+=4;let e=0;while(e<8&&n.clear(x-s*e,z-c*e,x-s*(e+4),z-c*(e+4),.3,0))e+=4;if(d+e*1.5>bd){bd=d+e*1.5;b=w}}return b}
// 牢屋: 噴水前の広場。r=さくの大きさ、lock=だれかが入った直後に開かない秒数
const JAIL={x:-13.5,z:65,r:2.7,lock:2,cop:[2,4,6],mate:[3,2,2]};
Object.assign(Game.prototype,{
 // はじめの人のならべ方
 cast(far){const k=XR.oni[this.level],oni=this.mode=='oni',jl=this.rule=='jail',mate=(jl?JAIL.mate:XR.mate)[this.level],cop=(jl?JAIL.cop:XR.ice)[this.level];
  if(this.rule=='swap'){this.qo=XR.qo[this.level];this.qr=XR.qr[this.level];for(let i=oni?1:0;i<k;i++)this.mk(...(oni?far(...this.S0,25,70,20):far(...this.S0,55,110,30)),'oni');for(let i=this.A.length;i<XR.all;i++)this.mk(...far(...this.S0,oni?i<5?22:35:i<5?8:25,oni?i<5?45:130:i<5?25:120,8),'run')}
  else if(oni){if(!jl)this.qr=XR.ir[this.level];for(let i=0;i<mate;i++)this.mk(...far(...this.S0,8,30,4),'oni');for(let i=0;i<8;i++)this.mk(...far(...this.S0,i<2?22:40,i<2?40:140,10),'run')}
  else{for(let i=0;i<cop;i++)this.mk(...far(...this.S0,62,115,30),'oni');for(let i=0;i<7;i++)this.mk(...far(...this.S0,i<3?6:22,i<3?22:100,6),'run')}},
 frozen(){return this.A.filter(a=>a.ice&&!a.gone)},
 team(){return this.rule=='ice'||this.rule=='jail'},
 // 鬼返しなし: 自分をつかまえて鬼にした人 (nb) は、つかまえ返せない。ほかに追える人がいない時 (2人だけの時) は、いつもの3秒の安全だけにする
 can(o,q){return!o.nb||o.nb!=q||!this.A.some(a=>a!=q&&a!=o&&a.kind=='run'&&!a.gone&&!a.conv)},
 // 牢屋に入れる (中の立つ場所は id で決まる) / 中では歩けるが、さくの外へは出られない
 cell(o){const a=o.id*2.4,k=.5+.55*(o.id%4);o.x=JAIL.x+Math.cos(a)*k;o.z=JAIL.z+Math.sin(a)*k;o.f=0;o.y=this.n.y(o.x,o.z,0);o.vx=o.vz=0;o.lift=false;o.li=-1;o.out=o.jm=null;o.stuck=0;o.lx=o.x;o.lz=o.z;o.yaw=Math.atan2(START[0]-o.x,START[1]-o.z);this.n.settle(o)},
 pen(o){const x=o.x-JAIL.x,z=o.z-JAIL.z,d=Math.hypot(x,z),m=JAIL.r-.55;if(d>m){o.x=JAIL.x+x/d*m;o.z=JAIL.z+z/d*m;const v=(o.vx*x+o.vz*z)/d;if(v>0){o.vx-=v*x/d;o.vz-=v*z/d}this.n.settle(o)}},
 atJail(h,s=0){return Math.abs(h.y-this.n.y(JAIL.x,JAIL.z,0))<1.6+s*.4&&Math.hypot(h.x-JAIL.x,h.z-JAIL.z)<JAIL.r+(h.me||h.hu?1.1:.6)+s},
 // 役目が変わったら、前の役目の考えを忘れる
 reset(o){o.path=null;o.goal=null;o.tgt=null;o.sv=null;o.gd=null;o.nb=null;o.fl=o.hold=o.aid=o.wt=false;o.rep=0;o.tt=0;o.wait=0;o.rest=0;o.sprint=1;o.reach=0;for(const a of this.A){if(a.tgt==o)a.tgt=null;if(a.sv==o)a.sv=null}},
 // つかまえた (o=鬼, q=つかまった人)
 tagged(o,q){this.caught++;if(o.me)this.mine=(this.mine||0)+1;if(q.me)this.hit=(this.hit||0)+1;
  if(this.team()){this.reset(q);q.ice=true;q.dash=false;o.tgt=null;o.reach=1;if(this.rule=='jail'){this.cell(q);this.jl=this.t+JAIL.lock}this.ev.push([this.rule,q,o])}
  else{this.reset(o);this.reset(q);o.kind='run';o.safe=XR.safe;o.stun=0;q.kind='oni';q.safe=0;q.stun=XR.stun;q.grow=1;q.nb=o;for(const a of[o,q])if(a.me){a.sta=1;a.tired=false}this.flT=0;this.ev.push(['swap',q,o])}},
 // 牢屋が開くと、中の全員が逃げられる
 open(h){const L=this.frozen(),n=this.ev.length;for(const q of L)this.thaw(q,h);this.ev.length=n;this.ev.push(['out',L,h])},
 thaw(q,h){this.reset(q);q.ice=false;q.safe=XR.safe;q.sta=1;q.tired=false;if(h){h.help=(h.help||0)+1;if(h.me)this.units+=XR.help}this.ev.push(['thaw',q,h])},
 // 凍った人に、動ける仲間がさわったら動けるようになる
 melt(){if(this.rule=='jail'){const L=this.frozen();for(const q of L)this.pen(q);if(L.length&&!(this.t<this.jl))for(const h of this.A)if(h.kind=='run'&&!h.ice&&!h.gone&&!(h.stun>0)&&this.atJail(h)){this.open(h);break}return}
  for(const q of this.frozen())for(const h of this.A)if(h!=q&&h.kind=='run'&&!h.ice&&!h.gone&&!(h.stun>0)&&this.touch(q,h,h.me?1.75:1.4)&&this.see(q,h)){this.thaw(q,h);break}},
 judge(dt){const m=this.me;if(this.team()){this.melt();if(!this.runners().length)this.over={win:m.kind=='oni',all:true};else if(this.left<=0)this.over={win:m.kind=='run'}}
  else{if(m.kind=='oni')this.ot=(this.ot||0)+dt;if(this.left<=0)this.over={win:m.kind=='run'}}if(this.over)this.ev.push(['over'])},
 // 氷鬼の学生とけいどろの泥棒: 鬼が遠い人をえらんで助けに行く。鬼が来たら、いつものように逃げる
 rescue(o,dt){const n=this.n,d=n.F0[n.near(o.x,o.z,o.f,o.y)];o.aid=false;o.rt=(o.rt||0)-dt;
  if(!o.sv||!o.sv.ice||o.rt<=0){o.rt=.7+this.r()*.5;const was=o.sv;o.sv=null;let b=110;for(const q of this.A)if(q.ice&&!q.gone){if(n.F0[n.near(q.x,q.z,q.f,q.y)]<(q==was?6:10))continue;let s=Math.hypot(q.x-o.x,q.z-o.z)+Math.min(3,Math.abs(q.f-o.f))*18;for(const w of this.A)if(w!=o&&w.sv==q)s+=35;if(q.me||q.hu)s-=30;if(q==was)s-=10;if(s<b){b=s;o.sv=q}}}
  const q=o.sv;if(!q)return false;const e=Math.hypot(q.x-o.x,q.z-o.z);if(d<(e<7?5:e<16?9:15))return false;
  o.aid=true;o.near=d;o.fl=o.hold=false;o.goal=null;o.sta=Math.min(1,o.sta+dt/9);o.ty=q.y;this.follow(o,q.x,q.z,q.f,this.L.run*o.sp,dt,22);return true},
 // 氷鬼の鬼とけいどろの警察: 近くに逃げている人がいなければ、凍った人や牢屋のそばで少し待ちぶせる
 guard(o,R,dt){o.wt=false;o.gc=(o.gc??4)-dt;let q=o.gd;const D=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)+Math.abs(a.y-b.y)*3,jl=this.rule=='jail';
  if(!q){if(o.gc>0)return false;o.gc=1;if(jl&&this.A.some(w=>w!=o&&w.gd))return false;/* 牢屋の番は1人まで */if(R.some(r=>D(r,o)<34))return false;let b=48;for(const a of this.A)if(a.ice&&!a.gone&&!this.A.some(w=>w!=o&&w.gd==a)&&D(a,o)<b){b=D(a,o);q=a}if(!q)return false;o.gd=q;o.gt=5+this.r()*4;o.path=null}
  o.gt-=dt;let t=null,b=22;for(const r of R)if(!(r.safe>0)){const d=Math.min(D(r,o),D(r,q)+4);if(d<b){b=d;t=r}}
  if(t||!q.ice||q.gone||o.gt<=0){o.gd=null;o.gc=9;o.path=null;if(t){o.tgt=t;o.tt=1.6}return false}
  o.reach+=(0-o.reach)*Math.min(1,dt*8);const e=D(q,o);if(e>6.5){o.ty=q.y;this.follow(o,q.x,q.z,q.f,this.L.sp*o.sp*.8,dt,19)}else{o.wt=true;this.acc(o,0,0,20,dt)}return true}
});
