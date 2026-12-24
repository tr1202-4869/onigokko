// ---------- 対戦のルール ----------
// Ref=まとめ役の審判 (部屋を作った端末だけで動く。その端末の人は、遊ばずに見るだけでもよい)、VsGame=それぞれの端末の画面。
// 自分の動きは自分の端末で決め、鬼・単位・時間は審判が決める。送るのはいつも「今の状態」なので、途中がぬけても直る。
const VR={tag:10,hit:6,coin:2,stun:2.5,safe:3,hStun:2,hSafe:7,gStun:2.2,gStunO:1.7,back:25,delay:.1,slack:4,quiet:10,lead:3.4,warm:10,cpu:[0,0,2,1,0]};
const r2=v=>Math.round(v*100)/100,num=(v,d=0)=>typeof v=='number'&&isFinite(v)?v:d,arr=v=>Array.isArray(v)?v:[],fl=v=>clamp(Math.round(num(v)),0,6),inY=v=>clamp(num(v),-2,30),liN=v=>Number.isInteger(v)&&!!IN.EV[v]?v:-1; // fl=階 (0=1階と外 〜 6=7階)。階段が上下に重なる建物があるので、高さも送る。liN=乗っているエレベーターの番号 (-1=乗っていない)
const bitsOut=a=>{let s='';for(let i=0;i<a.length;i+=4)s+=((a[i]?1:0)|(a[i+1]?2:0)|(a[i+2]?4:0)|(a[i+3]?8:0)).toString(16);return s},bitAt=(s,i)=>(parseInt(s[i>>2]||'0',16)>>(i&3)&1)==1;
const inX=v=>clamp(num(v),GX0,GX0+GW*GS),inZ=v=>clamp(num(v),GZ0,GZ0+GH*GS),inV=v=>clamp(num(v),-40,40);

// それぞれの端末のエレベーター。動かすのは審判で、ここでは届いた状態を今の時刻まで進めて映し、乗っている人を運ぶ
class NetLift extends Lift{
 constructor(E,g,i){super(E);this.g=g;this.i=i;this.net=null;this.bell=false}
 take(q,T){const f=Math.min(fl(q[1]),this.E.nf-1),to=num(q[2],-1)<0?null:Math.min(fl(q[2]),this.E.nf-1);if(this.net&&this.net.to!=null&&to==null)this.bell=true;this.net={y:inY(q[0]),f,to,door:clamp(num(q[3]),0,1),T}}
 sync(dt,T){const s=this.net;if(!s)return;const age=clamp(T-s.T,0,.6),shut=s.door/1.9;let y=s.y,d=s.door;if(s.to!=null){d=Math.max(0,d-1.9*age);const e=s.to*FH-y;y+=Math.sign(e)*Math.min(Math.abs(e),EV1*Math.max(0,age-shut))}
  const e=y-this.y,m=EV1*1.6*dt;this.y=Math.abs(e)>1.5?y:this.y+clamp(e,-m,m);this.door+=clamp(d-this.door,-2.6*dt,2.6*dt);this.to=s.to;this.f=clamp(Math.round(this.y/FH),0,this.E.nf-1);if(this.bell&&this.to==null&&Math.abs(this.y-this.f*FH)<.02){this.bell=false;this.g.ev.push(['lift',this.f,this])}}
 get riding(){return this.to!=null||this.door<1||Math.abs(this.y-this.f*FH)>.02}
 carry(o){o.li=this.i;o.lift=this.riding?this:false;o.y=this.y;o.f=this.f}
 // 自分が中にいるか。箱が行ってしまった後の穴に残っていたら、戸の前へもどす
 mine(o){const p=this.near(o),E=this.E;if(!p)return false;if(this.inside(o,p)){this.carry(o);return true}if(p[0]<E.X-.05&&p[0]>E.r[0]&&Math.abs(p[1]-E.Z)<E.hz){p[0]=E.X+.6;this.put(o,p)}return false}
 go(f){const g=this.g;if(g.spec||g.over||!super.go(f))return false;this.to=this.net?this.net.to:null;g.ln++;g.lq=[g.ln,this.i,f];g.rush=true;return true}}

class Ref extends Game{
 // ps:[{id,n,slot}] now:秒 last:前の試合で最初に鬼だった人のid
 constructor(nav,ps,now,last=null,rand=Math.random,opt={}){super(nav,'run',0,rand);this.rule=okRule(opt.ru);this.time=this.left=okTime(opt.tm);if(this.rule)this.L=LEVELS[1];if(this.rule=='jail'){this.S0=startAt(nav,rand,'jail');for(const f of this.fans){const p=this.far(...this.S0,20,150);f.x=p[0];f.z=p[1];f.f=p[2];f.y=nav.y(...p)}}this.me=null;this.A=[];this.id=0;this.e0=now+VR.lead;this.T=-VR.lead;this.now=now;this.mid=(rand()*1e9|0)+1;this.s=0;this.en=0;this.el=[];this.over=null;
  const pool=ps.length>1?ps.filter(p=>p.id!==last):ps;this.first=pool[rand()*pool.length|0].id;
  this.P=ps.map(p=>{const oni=p.id===this.first,[x,z,f]=oni?[...this.S0,0]:this.spot(20,46,11),o=this.mk(x,z,f,oni?'oni':'run');Object.assign(o,{pid:p.id,hu:true,li:-1,ln:0,n:p.n,slot:p.slot,ch:p.ch|0,u:0,w:1,su:0,sa:0,q:0,qx:0,qz:0,g:0,ot:0,tags:0,heard:now,seq:-1,off:null,smp:null,x0:x,z0:z});return o});
  this.C=[];if(this.rule)this.fill(ps.length);else for(let i=0;i<VR.cpu[ps.length];i++)this.C.push(this.mk(...this.far(...this.S0,62,115,30),'oni'));
  for(const f of this.fans){f.on=true}for(const c of this.coins)c.back=0}
 // 選手は外から始める
 spot(a,b,sep){let p;for(let i=0;i<60;i++){p=this.far(...this.S0,a,b,sep);if(!p[2]&&this.n.bld(p[0],p[1],0)<0)break}return p}
 info(){return{k:'g',i:this.mid,ru:this.rule,tm:this.time,p:this.P.map(o=>[o.pid,o.n,o.slot,r2(o.x0),r2(o.z0),o.kind=='oni'?1:0,o.ch|0]),c:this.C.map(o=>[r2(o.x),r2(o.z),o.f,o.kind=='oni'?1:0]),o:this.coins.map(c=>[r2(c.x),r2(c.z),c.f]),f:this.fans.map(f=>[r2(f.x),r2(f.z),f.f])}}
 at(id){return this.P.find(o=>o.pid===id&&!o.gone)}
 note(...e){this.el.push([++this.en,...e]);if(this.el.length>10)this.el.shift()}
 runners(){return this.P.filter(o=>!o.gone&&o.kind=='run'&&!(o.sa>this.T))}
 onis(){return[...this.P.filter(o=>!o.gone&&o.kind=='oni'),...this.C]}
 // 端末から届いた状態と申し出
 input(id,m,now){const o=this.at(id);if(!o||!m||m.i!==this.mid)return;o.heard=now;if(!(num(m.s,-1)>o.seq))return;o.seq=m.s;const p=this.held(o,arr(m.a)),t=num(m.t),lag=now-t;o.off=o.off==null?lag:Math.min(o.off+.002,lag);
  o.x=inX(p[0]);o.z=inZ(p[1]);o.vx=inV(p[2]);o.vz=inV(p[3]);o.yaw=num(p[4]);o.dash=p[5]?1:0;o.f=fl(p[6]);o.li=liN(p[7]);const E=this.lifts[o.li];if(E){if(o.lift!=E)o.lift=false;o.y=E.y;o.f=E.f}else{o.lift=false;o.y=inY(p[8]);this.n.settle(o)}o.smp=[r2(t+o.off-this.e0),r2(o.x),r2(o.z),r2(o.vx),r2(o.vz),r2(o.yaw),o.dash,o.f,o.li,r2(o.y)];
  const T=now-this.e0;if(this.over||T<0)return;
  const q=arr(m.l);if(num(q[0])>o.ln){o.ln=q[0];const l=this.lifts[liN(q[1])];if(l&&l.inside(o))l.go(fl(q[2]))}
  if(num(m.g)>o.g){o.g=m.g;if(o.w>0&&!(o.su>T)&&!o.ice)this.gustBy(o,T)}
  if(o.su>T||o.ice)return;const S=VR.slack;
  if(o.kind=='run'){for(const i of arr(m.o).slice(0,12)){const c=this.coins[i];if(c&&c.on&&this.touch(c,o,1.7,S)){c.on=false;c.back=T+VR.back;o.u+=VR.coin;this.note('coin',o.pid,i)}}
   if(this.rule)this.claim(o,m,T);else if(m.h!=null&&!(o.sa>T)){const c=this.C[m.h];if(c&&!(c.stun>0)&&this.touch(c,o,1.3,S)){o.u=Math.max(0,o.u-VR.hit);o.su=T+VR.hStun;o.sa=T+VR.hSafe;c.stun=1.4;c.tgt=null;this.note('hit',o.pid,m.h)}}}
  for(const i of arr(m.f).slice(0,5)){const f=this.fans[i];if(f&&f.on&&o.w<3&&this.touch(f,o,1.8,S)){f.on=false;f.t=14;o.w++;this.note('fan',o.pid,i)}}
  if(this.rule){if(o.kind=='oni')this.claim(o,m,T)}else if(o.kind=='oni'&&m.c!=null){const q=this.at(m.c);if(q&&q!=o&&q.kind=='run'&&!(q.sa>T)&&this.can(o,q)&&Math.abs(q.y-o.y)<2.9/* 上と下の階ではつかまえない。地面が高い所では階の差が3.2mほどになる */&&this.touch(q,o,1.75,S)){q.u=Math.max(0,q.u-VR.tag);o.u+=VR.tag;o.tags++;this.swap(o,q,T);this.note('tag',o.pid,q.pid)}}}
 swap(o,q,T){q.nb=o;q.ice=false;if(o){o.nb=null;o.kind='run';o.sa=T+VR.safe;o.su=0}q.kind='oni';q.su=T+VR.stun;q.sa=0;for(const c of this.C)if(c.tgt==q)c.tgt=null}
 // ---- 氷鬼と代わり鬼とけいどろ ----
 // 人が少ない分は、コンピューターを足す。氷鬼=鬼は人1とコンピューター1、逃げるのは6人。代わり鬼=ぜんぶで6人で鬼は2人。4人そろったら人だけで鬼は1人 (最後にかならずだれかが負ける)。けいどろ=警察2人と泥棒6人。4人なら警察は人2人、2〜3人なら人1人とコンピューター1つ
 fill(n){const ice=this.team();if(this.rule=='jail'&&n>3){const L=this.P.filter(p=>p.kind!='oni'),q=L[this.r()*L.length|0];q.kind='oni';const w=this.spot(2,9,1.5);q.x=q.x0=w[0];q.z=q.z0=w[1];q.f=0;q.y=this.n.y(q.x,q.z,0);this.n.settle(q);for(let i=0;i<4;i++)this.C.push(this.mk(...this.far(...this.S0,14,60,8),'run'));return}if(!ice&&n>3)return;this.C.push(this.mk(...this.far(...this.S0,62,115,30),'oni'));for(let i=ice?n-1:n+1;i<6;i++)this.C.push(this.mk(...this.far(...this.S0,14,60,8),'run'))}
 who(id){return typeof id=='string'?this.C[+id.slice(1)]:this.at(id)}
 idOf(o){return o.pid??'c'+this.C.indexOf(o)}
 // 牢屋の中の人の場所は、端末がまだ外にいると言ってきても、牢屋の中とみなす
 held(o,p){return o.ice&&this.rule=='jail'&&Math.hypot(inX(p[0])-JAIL.x,inZ(p[1])-JAIL.z)>JAIL.r+.3?[o.x,o.z,0,0,o.yaw,0,0,-1,o.y]:p}
 cell(o){super.cell(o);if(o.pid!=null)o.smp=[r2(this.T),r2(o.x),r2(o.z),0,0,r2(o.yaw),0,0,-1,r2(o.y)]}
 // 端末からの申し出: h=コンピューターの鬼にぶつかった、c=つかまえた、r=凍った仲間にさわった
 claim(o,m,T){const S=VR.slack;if(o.kind=='run'){if(m.r!=null&&this.rule=='jail'){if(this.frozen().length&&!(T<this.jl)&&this.atJail(o,S))this.open(o)}else if(m.r!=null){const q=this.who(m.r);if(q&&q!=o&&q.ice&&this.touch(q,o,1.75,S))this.thaw(q,o)}
   if(m.h!=null&&!(o.sa>T)){const c=this.C[m.h];if(c&&c.kind=='oni'&&!(c.stun>0)&&this.can(c,o)&&this.touch(c,o,1.3,S))this.tagged(c,o)}}
  else if(m.c!=null){const q=this.who(m.c);if(q&&q!=o&&q.kind=='run'&&!q.ice&&!(q.sa>T)&&!(q.safe>0)&&this.can(o,q)&&Math.abs(q.y-o.y)<2.9&&this.touch(q,o,1.75,S))this.tagged(o,q)}}
 // 人の無敵と気絶は時刻 (sa・su) で持つので、変わったところを写す
 stamp2(...L){for(const a of L)if(a.pid!=null){a.sa=a.safe>0?this.T+a.safe:0;a.su=a.stun>0?this.T+a.stun:0}}
 tagged(o,q){super.tagged(o,q);this.ev.length=0;if(o.pid!=null)o.tags++;if(this.team()&&o.pid!=null)o.u+=XR.help;this.stamp2(o,q);this.note(this.rule,this.idOf(o),this.idOf(q))}
 open(h){const L=this.frozen();super.open(h);this.ev.length=0;this.note('out',this.idOf(h),L.map(q=>this.idOf(q)))}
 thaw(q,h){super.thaw(q,h);this.ev.length=0;this.stamp2(q);if(h&&h.pid!=null)h.u+=XR.help;if(this.rule=='ice')this.note('thaw',this.idOf(h),this.idOf(q))}
 play(T,dt){const n=this.n,on=this.P.filter(o=>!o.gone),A=[...on,...this.C],M=this.onis();for(const o of on){o.safe=Math.max(0,o.sa-T);o.stun=Math.max(0,o.su-T)}
  if((this.flT-=dt)<=0&&M.length){this.flT=.45;n.flee(M)}const R=this.runners();
  for(const o of this.C){if(o.safe>0)o.safe=Math.max(0,o.safe-dt);if(o.ice){o.stun=0;this.acc(o,0,0,30,dt);o.out=null}else if(o.stun>0){o.stun=Math.max(0,o.stun-dt);this.acc(o,0,0,9,dt);o.out=null}else if(o.kind=='oni')this.oniAI(o,R,dt);else{o.reach=0;this.runAI(o,dt)}if(o.out)this.free(o,{x:0,z:0},dt);this.phys(o,dt)}
  // コンピューターどうし
  for(const o of this.C)if(o.kind=='oni'&&!(o.stun>0))for(const q of this.C)if(q.kind=='run'&&!q.ice&&!(q.safe>0)&&this.can(o,q)&&Math.abs(o.y-q.y)<1.5&&Math.hypot(o.x-q.x,o.z-q.z)<1.3&&this.see(o,q)){this.tagged(o,q);break}
  if(this.team()){this.melt();if(!A.some(o=>o.kind=='run'&&!o.ice))this.end('ice')}}
 ruleRank(why){const ice=this.team(),w=o=>why=='left'||(ice?(o.kind=='oni')==(why=='ice'):o.kind!='oni')?1:0,L=this.P.filter(a=>!a.gone).sort((a,b)=>w(b)-w(a)||b.u-a.u||a.ot-b.ot);this.over={y:why,r:L.map((a,i)=>[a.pid,a.u,Math.round(a.ot),a.tags,i+1,w(a),a.help||0,a.kind=='oni'?1:0])}}
 gustBy(o,T){o.w--;let k=0;const oni=o.kind=='oni';for(const a of this.A){if(a==o||a.gone||a.kind==o.kind||a.sa>T||a.ice)continue;const dx=a.x-o.x,dz=a.z-o.z,d=Math.hypot(dx,dz);if(d>26||Math.abs(a.y-o.y)>2.5)continue;const u=d<.1?[1,0]:[dx/d,dz/d],p=(26-d*.5)*(oni?.55:1);if(a.pid==null){a.vx=u[0]*p;a.vz=u[1]*p;a.stun=oni?1.7:3.4;a.path=null}else{a.q++;a.qx=r2(u[0]*p);a.qz=r2(u[1]*p);a.su=Math.max(a.su,T+(oni?VR.gStunO:VR.gStun))}k++}this.note('gust',o.pid,k)}
 drop(id){const o=this.at(id);if(!o)return;o.gone=true;const T=this.T,L=this.P.filter(a=>!a.gone);this.note('gone',id);for(const c of this.C)if(c.tgt==o)c.tgt=null;if(this.over)return;const was=o.kind;for(const a of this.A)if(a.nb==o)a.nb=null;if(this.rule){this.reset(o);o.ice=false;o.kind='out'}if(L.length<2)this.end('left');else if(this.rule?was=='oni'&&!this.onis().some(a=>a.kind=='oni')/* this.C には逃げるコンピューターもいる */:o.kind=='oni'&&!L.some(a=>a.kind=='oni')){const q=L.reduce((a,b)=>b.u>a.u?b:a);this.swap(null,q,Math.max(0,T));this.note('newoni',q.pid)}}
 end(why){if(this.rule){this.ruleRank(why);return}const L=this.P.filter(a=>!a.gone).sort((a,b)=>b.u-a.u||a.ot-b.ot);let k=0;this.over={y:why,r:L.map((a,i)=>{if(!i||a.u!=L[i-1].u||Math.abs(a.ot-L[i-1].ot)>.5)k=i+1;return[a.pid,a.u,Math.round(a.ot),a.tags,k]})}}
 step(now){let r=Math.min(1.5,now-this.now);this.now=now;while(r>1e-6){const dt=Math.min(r,1/40);r-=dt;this.tick(now-r-this.e0,dt)}
  for(const o of this.P)if(!o.gone&&now-o.heard>VR.quiet)this.drop(o.pid)}
 tick(T,dt){this.T=T;if(T<0||this.over)return;this.t=T;this.left=Math.max(0,this.time-T);this.budget=2;const R=this.runners();
  for(const o of this.P)if(!o.gone&&o.kind=='oni')o.ot+=dt;
  {const A=[...this.P.filter(o=>!o.gone),...this.C];for(const l of this.lifts)l.step(dt,A,[])}
  if(this.rule){this.play(T,dt);if(this.over)return}else for(const o of this.C){if(o.stun>0){o.stun=Math.max(0,o.stun-dt);this.acc(o,0,0,9,dt);o.out=null}else this.oniAI(o,R,dt);/* 引っかかって抜けられない学生を、近い道まで歩かせる (Game.step と同じ) */if(o.out)this.free(o,{x:0,z:0},dt);this.phys(o,dt)}
  for(const c of this.coins)if(!c.on&&T>c.back)c.on=true;
  for(const f of this.fans)if(!f.on&&(f.t-=dt)<=0){const p=this.far(...this.S0,10,150);f.x=p[0];f.z=p[1];f.f=p[2];f.y=this.n.y(...p);f.on=true}
  if(T>=this.time)this.end('time')}
 snap(){return{k:'w',i:this.mid,s:++this.s,T:r2(this.now-this.e0),p:this.P.map(o=>[o.pid,o.kind=='oni'?1:0,o.u,o.w,r2(o.su),r2(o.sa),o.q,o.qx,o.qz,o.g,o.gone?1:0,o.ice?1:0,o.kind=='oni'&&o.nb?this.idOf(o.nb):null]),m:this.P.filter(o=>!o.gone&&o.smp).map(o=>[o.pid,...o.smp]),
  c:this.C.map(o=>[r2(o.x),r2(o.z),r2(o.vx),r2(o.vz),r2(o.yaw),r2(Math.max(0,o.stun)),r2(o.reach),o.f,o.lift?this.lifts.indexOf(o.lift):-1,r2(o.y),...(this.rule?[o.kind=='oni'?1:0,o.ice?1:0,r2(o.safe||0)]:[])]),l:this.lifts.map(l=>[r2(l.y),l.f,l.to==null?-1:l.to,r2(l.door)]),b:bitsOut(this.coins.map(c=>c.on)),f:this.fans.map(f=>[r2(f.x),r2(f.z),f.on?1:0,f.f]),e:this.el,o:this.over}}}

class VsGame extends Game{
 // pid が試合にいなければ観戦 (spec)。me は映している人になり、自分では何も動かさない
 constructor(nav,g,pid){super(nav,'run',0);this.vs=true;this.rule=okRule(g.ru);this.time=okTime(g.tm);this.pid=pid;this.lifts=IN.EV.map((E,i)=>new NetLift(E,this,i));this.ln=0;this.lq=null;this.mid=g.i;this.A=[];this.id=0;this.T=-9;this.off=null;this.now=0;this.s=0;this.os=0;this.en=0;this.gn=0;this.ga=0;this.wind=1;this.lat={};this.lost=false;this.oniAt=0;this.at=0;
  this.P=arr(g.p).slice(0,4).map(([id,n,slot,x,z,k,ch])=>{const o=this.mk(inX(x),inZ(z),0,k?'oni':'run',id===pid);Object.assign(o,{pid:id,n:String(n).slice(0,10),slot:num(slot)&3,skin:phC(num(ch)),u:0,su:0,sa:0,q:0,buf:[],yaw:id===pid||k?faceOpen(nav,inX(x),inZ(z)):Math.atan2(START[0]-x,START[1]-z)});return o});this.me=this.P.find(o=>o.pid===pid);this.spec=!this.me;if(this.spec)this.me=this.P.find(o=>o.kind=='oni')||this.P[0];
  this.C=arr(g.c).slice(0,8).map(([x,z,f,k],i)=>Object.assign(this.mk(inX(x),inZ(z),fl(f),k===0?'run':'oni'),{buf:[],c:1+i}));const at=([x,z,f])=>{x=inX(x);z=inZ(z);f=fl(f);return{x,z,f,y:nav.y(x,z,f),on:true}};this.coins=arr(g.o).slice(0,99).map(at);this.fans=arr(g.f).slice(0,9).map(at);for(const a of this.A)a.v=0}
 runners(){return this.A.filter(a=>a.kind=='run'&&!a.ice)}
 who(id){return typeof id=='string'?this.C[+id.slice(1)]:this.P.find(p=>p.pid===id)}
 onis(){return this.A.filter(a=>a.kind=='oni')}
 clock(now){this.now=now;if(this.off!=null)this.T=Math.max(this.T,now+this.off);this.t=Math.max(0,this.T);this.left=clamp(this.time-this.T,0,this.time)}
 // 審判からの状態
 recv(m,now){if(m.i!==this.mid||!(num(m.s)>this.s)||this.lost)return;this.s=m.s;this.at=now;const d=num(m.T)-now;this.off=this.off==null?d:Math.max(this.off-.0005,d);this.clock(now);const T=this.T,me=this.spec?null:this.me;
  for(const p of arr(m.p)){const o=this.P.find(a=>a.pid===p[0]);if(!o)continue;if(p[10]){if(o==me){this.lost=true;return}const i=this.A.indexOf(o);if(i>=0)this.A.splice(i,1);o.gone=true;continue}
   const k=p[1]?'oni':'run';if(k!=o.kind){o.kind=k;if(k=='oni'){o.grow=1;if(o==me)this.oniAt=T}o.path=null;if(o==me){me.sta=1;me.tired=false;this.lat={}}}o.nb=p[12]!=null?this.who(p[12]):null;if(!!p[11]!=!!o.ice){o.ice=!!p[11];if(o==me){me.sta=1;me.tired=false;this.lat={};if(o.ice&&this.rule=='jail'){this.cell(me);this.ev.push(['vs','jailed'])}}}o.u=num(p[2]);o.su=num(p[4]);o.sa=num(p[5]);
   if(num(p[6])>o.q){o.q=p[6];if(o==me){me.vx=inV(p[7]);me.vz=inV(p[8]);this.ev.push(['vs','blown'])}}if(o==me){this.units=o.u;this.wind=clamp(num(p[3])-(this.gn-num(p[9])),0,3)}}
  for(const q of arr(m.m)){const o=this.P.find(a=>a.pid===q[0]);if(o&&o!=me&&!o.gone)this.keep(o,num(q[1]),q.slice(2))}
  arr(m.l).forEach((q,i)=>{const l=this.lifts[i];if(l)l.take(arr(q),num(m.T))});
  arr(m.c).forEach((q,i)=>{const o=this.C[i];if(o){this.keep(o,num(m.T),[q[0],q[1],q[2],q[3],q[4],0,...q.slice(7)]);o.stun=num(q[5]);o.reach=clamp(num(q[6]),0,1);if(this.rule){const k=q[10]?'oni':'run';if(k!=o.kind){o.kind=k;if(k=='oni')o.grow=1}o.ice=!!q[11];o.safe=k=='run'?num(q[12]):0}}});
  const b=String(m.b||'');this.coins.forEach((c,i)=>{const on=bitAt(b,i);if(on){if(!c.on&&!(now-c.pre<1.2)){c.on=true;c.pre=0}}else if(c.on){c.on=false;if(Math.hypot(c.x-this.me.x,c.z-this.me.z)<60)this.ev.push(['vs','spark',c])}});
  arr(m.f).forEach((q,i)=>{const f=this.fans[i];if(!f)return;const x=inX(q[0]),z=inZ(q[1]),k=fl(q[3]);if(x!=f.x||z!=f.z||k!=f.f){f.x=x;f.z=z;f.f=k;f.y=this.n.y(x,z,k)}f.on=!!q[2]&&!(now-f.pre<1.2)});
  for(const e of arr(m.e)){if(!(e[0]>this.en))continue;this.en=e[0];this.ev.push(['vs',...e.slice(1)])}
  if(m.o&&!this.over){this.over={y:m.o.y,r:arr(m.o.r)};const w=this.over.r.find(r=>r[0]===this.pid);this.over.win=!!w&&(this.rule?w[5]==1:w[4]==1);this.ev.push(['vs','over'])}}
 keep(o,t,a){const b=o.buf,l=b[b.length-1];if(l&&t<=l.t)return;b.push({t,x:inX(a[0]),z:inZ(a[1]),vx:inV(a[2]),vz:inV(a[3]),yaw:num(a[4]),dash:!!a[5],f:fl(a[6]),li:liN(a[7]),y:inY(a[8])});if(b.length>40)b.shift()}
 // ほかの人は少し前の時刻で、なめらかに動かす
 ghost(o,dt){const b=o.buf;if(!b.length)return;const t=this.T-VR.delay;while(b.length>2&&b[1].t<=t)b.shift();const p=b[0],q=b[1]||p;let k=q.t>p.t?(t-p.t)/(q.t-p.t):1;const far=Math.hypot(q.x-p.x,q.z-p.z)>14;
  if(k>=1||far){const e=clamp(t-q.t,0,.25);o.x=q.x;o.z=q.z;o.vx=q.vx;o.vz=q.vz;o.yaw=q.yaw;o.f=q.f;o.li=q.li;o.y=q.y;/* 通信がおくれた分だけ先へ進める。30cmずつ押し出して、手すりや壁をつきぬけないように */if(e>0)for(let i=0,c=Math.max(1,Math.ceil(Math.hypot(q.vx,q.vz)*e/.3));i<c;i++){o.x+=q.vx*e/c;o.z+=q.vz*e/c;this.n.push(o,R0)}if(t-q.t>.6)o.vx=o.vz=0}
  else{k=clamp(k,0,1);o.x=mix(p.x,q.x,k);o.z=mix(p.z,q.z,k);o.vx=mix(p.vx,q.vx,k);o.vz=mix(p.vz,q.vz,k);let a=q.yaw-p.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));o.yaw=p.yaw+a*k;const s=k<.5?p:q;o.f=s.f;o.li=s.li;o.y=p.li<0&&q.li<0?mix(p.y,q.y,k):s.y}
  // エレベーターの中の人は、いつも箱といっしょに映す
  const E=this.lifts[o.li];if(E){E.carry(o);if(o==this.me)E.me=true}else{o.lift=false;this.n.settle(o)}
  o.dash=q.dash;o.quiet=t-b[b.length-1].t;o.v=Math.hypot(o.vx,o.vz);o.ph+=dt*(o.v*(o.kind=='oni'?1.15:1.42)+(o.v<.3?1.6:0))}
 blow(){if(this.spec)return true;if(this.wind<=0||this.over||this.T<0||this.me.stun>0||this.me.ice)return false;this.wind--;this.gn++;this.gust=1;const m=this.me;let k=0;for(const o of this.A)if(o!=m&&o.kind!=m.kind&&!(o.sa>this.T)&&!o.ice&&Math.abs(o.y-m.y)<2.5&&Math.hypot(o.x-m.x,o.z-m.z)<26)k++;this.ev.push(['wind',k]);return true}
 step(dt,inp){if(this.over||this.lost)return;const T=this.T,m=this.me,L=this.lat,now=this.now;this.gust*=Math.exp(-dt*1.1);for(const o of this.P){o.stun=Math.max(0,o.su-T);o.safe=o.kind=='run'?Math.max(0,o.sa-T):0}
  for(const l of this.lifts){l.me=false;l.sync(dt,T)}
  if(this.spec){for(const o of this.A)this.ghost(o,dt);this.reachOut(dt);return}
  if(m.ice){if(this.rule=='jail')this.drive(m,{x:inp.x*.45,z:inp.z*.45},dt);else this.acc(m,0,0,30,dt);m.dash=false;m.out=null}else if(m.stun>0){this.acc(m,0,0,9,dt);m.dash=false;m.out=null}else {this.boost=m.kind=='oni'&&!this.team()?1+clamp((T-this.oniAt-VR.warm)*.01,0,ST.bo):1;this.drive(m,inp,dt);this.free(m,inp,dt)}this.phys(m,dt);if(m.ice&&this.rule=='jail')this.pen(m);m.li=-1;const was=m.lift;m.lift=false;for(const l of this.lifts){if(was==l)m.lift=l;if(l.mine(m)){l.me=true;break}m.lift=false}if(!m.lift&&m.li<0)this.n.settle(m);for(const o of this.A)if(o!=m)this.ghost(o,dt);
  this.reachOut(dt);
  if(m.stun>0||m.ice)return;
  if(this.rule)this.reachRule(m,L,now,T);else if(m.kind=='oni'){for(const q of this.P)if(q.kind=='run'&&!q.gone&&!(q.sa>T)&&this.can(m,q)&&this.reachable(q,m,1.75)){if(!L.c||now-L.c[1]>.5)this.rush=true;L.c=[q.pid,now];break}}
  if(m.kind=='run'){if(!this.rule&&!(m.sa>T))for(let i=0;i<this.C.length;i++){const c=this.C[i];if(!(c.stun>0)&&this.reachable(c,m,1.3)){if(!L.h||now-L.h[1]>.5)this.rush=true;L.h=[i,now];break}}
   this.coins.forEach((c,i)=>{if(c.on&&this.touch(c,m,1.7)){c.on=false;c.pre=now;(L.o=L.o||[]).push([i,now]);this.ev.push(['coin',c])}})}
  if(this.wind<3)this.fans.forEach((f,i)=>{if(f.on&&this.touch(f,m,1.8)){f.on=false;f.pre=now;(L.f=L.f||[]).push([i,now]);this.ev.push(['fan',f])}})}
 // 氷鬼と代わり鬼で、手がとどいた相手を申し出る
 reachRule(m,L,now,T){const put=(k,v)=>{if(!L[k]||now-L[k][1]>.5)this.rush=true;L[k]=[v,now]},id=q=>q.pid??'c'+this.C.indexOf(q);
  if(m.kind=='oni'){for(const q of this.A)if(q.kind=='run'&&!q.ice&&!q.gone&&!(q.safe>0)&&this.can(m,q)&&this.reachable(q,m,1.75)){put('c',id(q));break}}
  else{if(this.rule=='jail'){const q=this.frozen()[0];if(q&&this.atJail(m))put('r',id(q))}else for(const q of this.A)if(q!=m&&q.ice&&!q.gone&&this.reachable(q,m,1.75)){put('r',id(q));break}
   if(!(m.sa>T))for(let i=0;i<this.C.length;i++){const c=this.C[i];if(c.kind=='oni'&&!(c.stun>0)&&this.reachable(c,m,1.3)){put('h',i);break}}}}
 // はさまったときの助け (Game.free) は、どの向きにも本当に動けないときだけ。広い所で小きざみに動いて、ずるに使えないようにする
 free(m,inp,dt){const was=m.out;super.free(m,inp,dt);if(!was&&m.out&&!this.wedged(m)){m.out=null;this.ev=this.ev.filter(e=>e[0]!='free')}}
 wedged(m){for(let i=0;i<16;i++){const o={x:m.x,z:m.z,f:m.f,y:m.y},a=i*Math.PI/8;for(let k=0;k<12;k++){o.x+=Math.cos(a)*.13;o.z+=Math.sin(a)*.13;this.n.push(o,R0);this.n.settle(o);if(Math.hypot(o.x-m.x,o.z-m.z)>.9)return false}}return true}
 // 壁ごしにはつかまえられない
 reachable(a,b,r){const E=this.lifts[a.li]||this.lifts[b.li];if(E&&a.li!=b.li&&E.door<.5)return false;/* 閉まったエレベーターの内と外 */return this.touch(a,b,r)&&this.see(a,b)}
 // 鬼は近くに人がいると手をのばす
 reachOut(dt){for(const o of this.A)if(o.kind=='oni'&&o.pid!=null){let d=99;for(const q of this.rule?this.A:this.P)if(!q.gone&&q.kind=='run'&&!q.ice)d=Math.min(d,Math.hypot(q.x-o.x,q.z-o.z)+Math.abs(q.y-o.y)*3);o.reach+=((d<7?1:0)-o.reach)*Math.min(1,dt*8)}else if(o.kind=='run')o.reach=0}
 // 審判へ送る自分の状態。申し出は少しの間くり返す
 out(now){const m=this.me,L=this.lat,ok=e=>e&&now-e[1]<.7,o={k:'u',i:this.mid,s:++this.os,t:Math.round(now*1000)/1000,a:[r2(m.x),r2(m.z),r2(m.vx),r2(m.vz),r2(angd(m.yaw,0)),m.dash?1:0,m.f,m.li??-1,r2(m.y)],g:this.gn};if(this.lq)o.l=this.lq;
  if(ok(L.c))o.c=L.c[0];if(ok(L.h))o.h=L.h[0];if(ok(L.r))o.r=L.r[0];if(L.o){L.o=L.o.filter(ok);if(L.o.length)o.o=L.o.map(e=>e[0])}if(L.f){L.f=L.f.filter(ok);if(L.f.length)o.f=L.f.map(e=>e[0])}return o}}
