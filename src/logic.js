// ---------- ルール ----------
const LEVELS=[{n:'やさしい',oni:2,sp:6,wind:2,help:.92,run:6.2},{n:'ふつう',oni:3,sp:7.2,wind:1,help:.86,run:6.7},{n:'鬼むず',oni:5,sp:7.2,wind:1,help:.78,run:7.2}];
const TIME=120,COINS=62,RUN=8,DASH=11.4,R0=.45;
// ---------- エレベーター ----------
// 前に立つと来て、乗って階をえらぶと動く。閉まっているのは動くあいだだけで、着いた階では乗っている人がいるかぎり開いている。
// 鬼も学生も、自分からは乗らないが、開いていれば中へ入れるし、いっしょに運ばれる。だれも中に閉じこめない。
const EV1=3.8/1.1;
class Lift{
 constructor(E){this.E=E;/* IN.EV の1つ。戸の面が +x を向く向きにそろえて計算する */this.y=0;this.f=0;this.to=null;this.door=0;this.hold=0;this.me=false}
 loc(o){return rotA(o.x,o.z,-this.E.a)}
 put(o,p){const q=rotA(p[0],p[1],this.E.a);o.x=q[0];o.z=q[1]}
 near(o){if(!(o.f<this.E.nf)&&o.f!=null)return null;const p=this.loc(o),{X,Z}=this.E;return p[0]>X-3&&p[0]<X+3&&Math.abs(p[1]-Z)<3?p:null}
 inside(o,p=this.near(o)){const E=this.E;return!!p&&p[0]<E.X-.05&&p[0]>E.r[0]&&Math.abs(p[1]-E.Z)<E.hz&&(o.lift==this||Math.abs((o.y??0)-this.y)<1.2)}
 // 戸が閉まっている階では、壁と同じに通れない
 gate(o){const p=this.near(o),E=this.E;if(!p||Math.abs(p[0]-E.X)>=.52)return;const at=Math.abs(this.y-o.f*FH)<.05;if(at&&this.door>.6)return;if(Math.abs(p[1]-E.Z)>E.hz)return;const s=o.lift==this||at&&p[0]<E.X&&Math.abs((o.y??0)-this.y)<1.2?-1:1;p[0]=E.X+s*.52;this.put(o,p)}
 step(dt,A,ev,who){const at=[],E=this.E;let door=false,call=null;this.me=false;for(const o of A){const p=this.near(o);if(!p){if(o.lift==this)o.lift=false;continue}const inn=this.inside(o,p);if(inn){at.push(o);if(o.me)this.me=true}
   if(inn&&this.to!=null){/* 階をえらんだあとは、戸ぎわの人を中へ寄せて戸を閉める */if(p[0]>E.X-.56){p[0]=Math.max(E.X-.56,p[0]-dt*1.6);this.put(o,p)}}else if(Math.abs((o.y??0)-this.y)<1&&Math.abs(p[0]-E.X)<.6&&Math.abs(p[1]-E.Z)<Math.min(1.1,E.hz))door=true;
   // 遊んでいる人が前に立てば、よんだことになる
   if((o.me||o.hu)&&!inn&&p[0]>E.X&&p[0]<E.X+1.9&&Math.abs(p[1]-E.Z)<1.3&&Math.abs(o.y-o.f*FH)<.3)call=o.f}
  if(this.to!=null&&this.to==this.f&&Math.abs(this.y-this.f*FH)<.01){this.to=null;this.hold=Math.max(this.hold,2)}
  if(this.to==null){this.hold-=dt;const here=call==this.f;if(here)this.hold=Math.max(this.hold,1.2);if(call!=null&&!here&&!at.length&&!door)this.to=call;const want=at.length||door||this.hold>0;this.door=Math.max(0,Math.min(1,this.door+(want?1:-1)*dt*1.7))}
  else if(this.door>0){if(!door)this.door=Math.max(0,this.door-dt*1.9);else this.door=Math.min(1,this.door+dt*1.7)}
  else{const Y=this.to*FH,d=Y-this.y,m=EV1*dt;if(Math.abs(d)<=m+1e-4){this.y=Y;this.f=this.to;this.to=null;this.hold=2.6;ev.push(['lift',this.f,this]);for(const o of at){o.path=null;o.goal=null}}else{this.y+=Math.sign(d)*m;this.f=Math.max(0,Math.min(E.nf-1,Math.round(this.y/FH)))}}
  const ride=this.to!=null||this.door<1;for(const o of A)if(o.lift==this&&!at.includes(o))o.lift=false;for(const o of at){o.lift=ride?this:false;o.y=this.y;o.f=this.f}}
 go(f){if(f<this.E.nf&&(f!=this.f||this.to!=null)){this.to=f;return true}return false}}
class Game{
 // 自分が乗っているか、いちばん近いエレベーター
 get lift(){const m=this.me;let b=null,d=1e9;for(const l of this.lifts){if(l.me)return l;const p=l.loc(m),e=Math.hypot(p[0]-l.E.X,p[1]-l.E.Z);if(e<d){d=e;b=l}}return b}
 constructor(nav,mode,level,rand=Math.random,rule='',time=TIME){this.rule=rule;this.time=time;this.n=nav;this.mode=mode;this.L=LEVELS[level];this.level=level;this.r=rand;this.t=0;this.left=time;this.over=null;this.ev=[];this.units=0;this.caught=0;this.flT=0;this.A=[];this.coins=[];this.fans=[];this.wind=this.L.wind;this.id=0;this.gust=0;this.best=0;this.lifts=IN.EV.map(E=>new Lift(E));
  this.S0=mode=='walk'?START:startAt(nav,rand,rule);const P=this.me=this.mk(...this.S0,0,mode=='run'||mode=='walk'?'run':'oni',true);P.yaw=mode=='walk'?Math.PI:faceOpen(nav,P.x,P.z);
  const far=(x,z,a,b,sep=0)=>{for(let i=0;i<400;i++){const c=this.r()*nav.N|0,X=nav.X[c],Z=nav.Z[c],d=Math.hypot(X-x,Z-z);if(nav.F[c]>1&&this.r()<.8)continue;/* 上の階ばかりにならないように */if(d>a&&d<b&&nav.T[c]<2&&nav.dist(X,Z,nav.F[c])>(nav.T[c]?.7:1.2)&&!this.A.some(o=>Math.hypot(o.x-X,o.z-Z)<sep))return[X,Z,nav.F[c]]}const c=this.r()*nav.N|0;return[nav.X[c],nav.Z[c],nav.F[c]]};this.far=far;
  if(rule)this.cast(far);else if(mode=='run'){for(let i=0;i<this.L.oni;i++)this.mk(...far(...this.S0,62,115,30),'oni');for(let i=0;i<7;i++)this.mk(...far(...this.S0,i<3?6:25,i<3?22:120,6),'run')}
  else if(mode=='walk'){nav.F0.fill(999);for(let i=0;i<10;i++)this.mk(...far(...this.S0,12,200,14),'run')}
  else for(let i=0;i<8;i++)this.mk(...far(...this.S0,i<2?22:40,i<2?40:160,12),'run');
  if(mode=='run'||rule=='swap')this.layCoins();if(mode!='walk')for(let i=0;i<5;i++){const p=far(...this.S0,25+i*18,60+i*30);this.fans.push({x:p[0],z:p[1],f:p[2],y:nav.y(...p),on:true,t:0})}}
 mk(x,z,f,kind,me=false){const o={x,z,f,y:this.n.y(x,z,f),vx:0,vz:0,yaw:this.r()*6.28,kind,me,id:this.id++,stun:0,ph:this.r()*6,sta:1,rest:0,path:null,pi:0,rep:this.r()*.5,tgt:null,tt:0,reach:0,conv:0,c:this.A.length,sp:.95+this.r()*.1,wait:this.r()*2,stuck:0,lx:x,lz:z,sprint:1,near:99};this.n.settle(o);this.A.push(o);return o}
 layCoins(){const n=this.n,out=[];let g=0;while(out.length<COINS&&g++<500){const a=this.r()*n.N|0,b=this.r()*n.N|0,ax=n.X[a],az=n.Z[a],bx=n.X[b],bz=n.Z[b],d=Math.hypot(ax-bx,az-bz);if((n.F[a]>1||n.F[b]>1)&&this.r()<.85)continue;if(d<18||d>60||out.some(c=>Math.hypot(c.x-ax,c.z-az)<(g<200?26:12)))continue;const p=n.path(ax,az,n.F[a],bx,bz,n.F[b]);if(!p||p.length>70)continue;let acc=5,k=0;for(let i=1;i<p.length&&k<6&&out.length<COINS;i++){acc+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(acc>=5){if(!out.some(c=>c.f==p[i][2]&&Math.hypot(c.x-p[i][0],c.z-p[i][1])<4)&&!n.stair(p[i][0],p[i][1],p[i][2]*FH)){out.push({x:p[i][0],z:p[i][1],f:p[i][2],y:n.y(...p[i]),on:true});k++}acc=0}}}
  while(out.length<COINS){const c=this.r()*n.N|0;out.push({x:n.X[c],z:n.Z[c],f:n.F[c],y:n.y(n.X[c],n.Z[c],n.F[c]),on:true})}this.coins=out}
 runners(){return this.A.filter(a=>a.kind=='run'&&!a.conv&&!a.ice)}
 onis(){return this.A.filter(a=>a.kind=='oni'&&!a.conv)}
 blow(){if(this.wind<=0||this.over||this.me.ice)return false;this.wind--;const m=this.me;let k=0;for(const o of this.A){if(o==m||o.kind==m.kind||o.conv||o.ice)continue;const dx=o.x-m.x,dz=o.z-m.z,d=Math.hypot(dx,dz);if(d<26&&Math.abs(o.y-m.y)<2.5){const u=d<.1?[1,0]:[dx/d,dz/d],p=26-d*.5;o.vx=u[0]*p;o.vz=u[1]*p;o.stun=m.kind=='run'?3.4:2.6;o.path=null;k++}}this.gust=1;this.ev.push(['wind',k]);return true}
 // 目的地への動き
 go(o,x,z,sp,dt,acc){let dx=x-o.x,dz=z-o.z;const l=Math.hypot(dx,dz)||1;const wx=dx/l*sp,wz=dz/l*sp;this.acc(o,wx,wz,acc,dt)}
 acc(o,wx,wz,a,dt){const dx=wx-o.vx,dz=wz-o.vz,l=Math.hypot(dx,dz),m=a*dt;if(l<=m){o.vx=wx;o.vz=wz}else{o.vx+=dx/l*m;o.vz+=dz/l*m}}
 follow(o,x,z,f,sp,dt,acc){const n=this.n,ty=o.ty;if(f==o.f&&(ty==null||Math.abs(ty-o.y)<2.2)&&Math.hypot(x-o.x,z-o.z)<45&&n.clear(o.x,o.z,x,z,.42,f)){o.path=null;this.go(o,x,z,sp,dt,acc);return}
  o.rep-=dt;if((!o.path||o.rep<=0)&&this.budget>0){this.budget--;o.rep=.55+this.r()*.3;const nr=f==o.f&&(ty==null||Math.abs(ty-o.y)<.5)&&Math.hypot(x-o.x,z-o.z)<9;o.path=nr&&n.local(o.x,o.z,x,z,f)||n.path(o.x,o.z,o.f,x,z,f,o.y,ty);o.pi=0}
  const p=o.path;if(!p||!p.length){this.go(o,x,z,sp*.6,dt,acc);return}
  // いちばん先の、まっすぐ行ける点へ
  let k=Math.min(o.pi+7,p.length-1);while(k>o.pi&&(p[k][2]!=o.f||p[k][3]!=null&&Math.abs(p[k][3]-o.y)>2.2||!n.clear(o.x,o.z,p[k][0],p[k][1],.42,o.f)))k--;o.pi=k;if(k<p.length-1&&Math.hypot(p[k][0]-o.x,p[k][1]-o.z)<(p.fine?.3:.8))o.pi++;this.go(o,p[o.pi][0],p[o.pi][1],sp,dt,acc)}
 oniAI(o,R,dt){if(this.team()&&this.guard(o,R,dt))return;o.tt-=dt;if(!o.tgt||o.tgt.kind!='run'||o.tgt.conv||o.tgt.ice||o.tgt.safe>0||o.tt<=0){o.tt=.7+this.r()*.5;let b=null,bs=1e9;const hunters=this.A.filter(a=>a!=o&&a.kind=='oni'&&a.tgt==this.me).length;for(const q of R){if(q.safe>0||!this.can(o,q))continue;let s=Math.hypot(q.x-o.x,q.z-o.z)+Math.min(3,Math.abs(q.f-o.f))*18;for(const w of this.A)if(w!=o&&w.kind=='oni'&&w.tgt==q)s+=14;if(q==o.tgt)s-=8;if(q.me)s=hunters<1+(this.t*(TIME/this.time)/40|0)?s*.45-20:s*.8;if(s<bs){bs=s;b=q}}o.tgt=b}
  const q=o.tgt;if(!q){this.acc(o,0,0,20,dt);return}const d=Math.hypot(q.x-o.x,q.z-o.z)+Math.abs(q.y-o.y)*3;o.near=d;
  let base=this.L.sp*o.sp*(this.mode=='run'||this.rule=='swap'?1+.06*this.t/this.time:this.L.help)*(this.qo||1);
  if(d<ST.near&&o.sprint>0&&!o.rest){base*=ST.q;o.sprint-=dt/ST.cpu;if(o.sprint<=0)o.rest=ST.rest}else if(o.rest>0){o.rest=Math.max(0,o.rest-dt);base*=.84;if(!o.rest)o.sprint=1}
  const k=o.id%2&&d>6?Math.min(1.3,d/14):Math.min(.25,d/30);let x=q.x+q.vx*k,z=q.z+q.vz*k;if(this.n.dist(x,z,q.f)<.5||!this.n.clear(q.x,q.z,x,z,.3,q.f)){x=q.x;z=q.z}
  o.reach+=((d<7?1:0)-o.reach)*Math.min(1,dt*8);o.ty=q.y;this.follow(o,x,z,q.f,base,dt,19)}
 runAI(o,dt){if(this.team()&&this.rescue(o,dt))return;const n=this.n,c=n.near(o.x,o.z,o.f,o.y),d=n.F0[c];o.near=d;const scared=d<(o.fl?46:32);
  if(scared){o.fl=true;o.sta=Math.max(0,o.sta-dt/9);let k=c,b=n.F1[c];for(let i=0;i<7;i++){let m=-1;for(let e=n.at[k];e<n.at[k+1];e++){const q=n.to[e];if(n.F1[q]<b){b=n.F1[q];m=q}}if(m<0)break;if(i>0&&(n.F[m]!=o.f||!n.lvl(m,o.y)||!n.clear(o.x,o.z,n.X[m],n.Z[m],.42,o.f)))break;k=m;if(n.F[m]!=o.f)break}
   const sp=this.L.run*o.sp*(.84+.24*o.sta)*(this.qr||1);if(k==c&&d<9){// 追いつめられたら、わきをすり抜ける
     let q=null,m=1e9;for(const a of this.A)if(a.kind=='oni'){const e=Math.hypot(a.x-o.x,a.z-o.z)+Math.abs(a.y-o.y)*2;if(e<m){m=e;q=a}}if(q){const s=o.id%2?1:-1,ux=(o.x-q.x)/m,uz=(o.z-q.z)/m;o.hold=false;this.go(o,o.x+ux-uz*s*1.5,o.z+uz+ux*s*1.5,sp,dt,26);return}}
   o.hold=k==c;if(k==c)this.acc(o,0,0,14,dt);else this.go(o,n.X[k],n.Z[k],sp,dt,26);o.goal=null}
  else{o.fl=false;o.sta=Math.min(1,o.sta+dt/7);if(o.wait>0){o.wait-=dt;this.acc(o,0,0,12,dt);return}if(!o.goal||Math.hypot(o.goal[0]-o.x,o.goal[1]-o.z)<2){o.goal=this.far(o.x,o.z,12,55);o.path=null;o.wait=this.r()<.6?1+this.r()*3:0}o.ty=null;this.follow(o,...o.goal,this.mode=='walk'?1.9:3.4,dt,14)}}
 // 最後の助け: いろいろな向きに動こうとしても2.5秒ほど出られないときだけ、いちばん近い通り道まで歩く速さで出す
 free(m,inp,dt){if(m.lift){m.jm=null;m.out=null;return}const n=this.n,b=m.jm||(m.jm={x:m.x,z:m.z,t:0,d:0});if(m.out){const o=m.out,dx=o[0]-m.x,dz=o[1]-m.z,l=Math.hypot(dx,dz);o[2]-=dt;m.vx=m.vz=0;if(l<.12||o[2]<0){if(l<.5){m.x=o[0];m.z=o[1]}m.out=null}else{const k=Math.min(l,3*dt)/l;m.x+=dx*k;m.z+=dz*k;n.settle(m)}b.x=m.x;b.z=m.z;b.t=b.d=0;return}
  if(Math.hypot(m.x-b.x,m.z-b.z)>.4||Math.abs(m.y-(b.y??m.y))>.4){b.x=m.x;b.z=m.z;b.y=m.y;b.t=b.d=0;return}if(b.y==null)b.y=m.y;
  if(Math.hypot(inp.x,inp.z)<.4)return;b.t+=dt;b.d|=1<<((Math.atan2(inp.z,inp.x)/Math.PI*4+8.5|0)%8);let c=0;for(let i=0;i<8;i++)c+=b.d>>i&1;
  if(b.t>2.5&&c>2&&[0,1,2,3].some(i=>(b.d>>i&1)&&(b.d>>i+4&1))){const k=n.near(m.x,m.z,m.f,m.y);if(k>=0&&Math.hypot(n.X[k]-m.x,n.Z[k]-m.z)<4){m.out=[n.X[k],n.Z[k],2];this.ev.push(['free'])}b.t=b.d=0}}
 // 人が動かす1人ぶん。 inp: {x,z}=世界座標での向き(長さ0..1), dash
 drive(m,inp,dt){let s=Math.hypot(inp.x,inp.z),dash=inp.dash&&s>.3&&!m.tired;if(dash){m.sta-=dt/(m.kind=='oni'?ST.oni:3);if(m.sta<=0){m.sta=0;m.tired=true;this.ev.push(['tired'])}}else{m.sta=Math.min(1,m.sta+dt/(m.kind=='oni'?s>.3?ST.on1:ST.on2:s>.3?6:3.6));if(m.sta>=1)m.tired=false}m.dash=dash;const v=(dash?DASH*(m.kind=='oni'?ST.k:1):RUN*(m.tired?.94:1))*(m.kind=='oni'?1.04:1)*(this.boost||1);if(s>1){inp={x:inp.x/s,z:inp.z/s};s=1}this.acc(m,inp.x*v,inp.z*v,s>.05?46:38,dt)}
 // 1人ぶん動かして、壁から押し出す
 phys(o,dt){const n=this.n;if(o.out)return;let L=Math.hypot(o.vx,o.vz)*dt,k=Math.max(1,Math.ceil(L/.3));for(let i=0;i<k;i++){o.x+=o.vx*dt/k;o.z+=o.vz*dt/k;const bx=o.x,bz=o.z;if(n.push(o,R0)){const dx=o.x-bx,dz=o.z-bz,l=Math.hypot(dx,dz);if(l>1e-5){const c=(o.vx*dx+o.vz*dz)/l;if(c<0){o.vx-=c*dx/l;o.vz-=c*dz/l}}}for(const l of this.lifts)l.gate(o);n.settle(o)}
   const v=Math.hypot(o.vx,o.vz);if(v>.6&&!(o.stun>0)){let a=Math.atan2(o.vx,o.vz)-o.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));o.yaw+=a*Math.min(1,dt*(o.me?16:11))}o.v=v;o.ph+=dt*(v*(o.kind=='oni'?1.15:1.42)+(v<.3?1.6:0));
   // 引っかかったら道を選び直す
   if(!o.me){o.stuck+=dt;if(o.stuck>1.2){const moved=Math.hypot(o.x-o.lx,o.z-o.lz);const want=o.kind=='oni'?o.tgt&&!o.stun&&!o.wt:(o.fl||o.aid)&&!o.hold&&!o.stun&&!o.ice;if(moved<.7&&want&&!o.conv){o.jam=(o.jam||0)+1;o.path=null;o.rep=0;const c=n.near(o.x,o.z,o.f,o.y);if(c>=0){o.vx=(n.X[c]-o.x)*4+(this.r()-.5)*6;o.vz=(n.Z[c]-o.z)*4+(this.r()-.5)*6;/* 3回つづけて動けなければ、見えている近い道の点まで歩く速さで出す */if(o.jam>2&&!o.lift&&Math.hypot(n.X[c]-o.x,n.Z[c]-o.z)<3&&n.clear(o.x,o.z,n.X[c],n.Z[c],.3,o.f)){o.out=[n.X[c],n.Z[c],2];o.jam=0}}this.jams=(this.jams||0)+1}else o.jam=0;o.stuck=0;o.lx=o.x;o.lz=o.z}}}
 // 手がとどくか (上と下の階にいるときは、とどかない。s=通信のおくれを見こむゆとり)
 touch(a,b,r,s=0){return Math.abs(a.y-b.y)<1.6+s*.4&&Math.hypot(a.x-b.x,a.z-b.z)<r+s}
 // 間に壁や閉まったエレベーターの戸がないか。階がちがうときは、同じ1本の階段の上にいるか、どちらの階でも壁がないときだけとどく
 see(a,b){const n=this.n,E=a.lift||b.lift;if(E&&a.lift!=b.lift&&E.door<.5)return false;const c=f=>n.clear(a.x,a.z,b.x,b.z,.1,f);if(a.f==b.f)return c(a.f);const s=n.stair(a.x,a.z,a.y),t=n.stair(b.x,b.z,b.y);return!!s&&!!t&&s[0]==t[0]||c(a.f)&&c(b.f)}
 step(dt,inp){if(this.over)return;if(this.rule||this.mode!='oni'||this.A.some(a=>a.kind=='run'&&!a.conv))this.t+=dt;/* 最後の1人をつかまえたら時計を止める */this.left=Math.max(0,this.time-this.t);this.budget=2;const n=this.n,m=this.me;this.gust*=Math.exp(-dt*1.1);
  const R=this.runners(),O=this.onis();this.flT-=dt;if(this.flT<=0&&O.length){this.flT=.45;n.flee(O)}
  for(const o of this.A){if(o.safe>0)o.safe=Math.max(0,o.safe-dt);
   if(o.ice){o.stun=0;if(o==m&&this.rule=='jail')this.drive(m,{x:inp.x*.45,z:inp.z*.45},dt);else{this.acc(o,0,0,30,dt);if(o==m)m.sta=Math.min(1,m.sta+dt/3.6)}}
   else if(o.conv>0){o.conv-=dt;o.stun=Math.max(0,Math.min(o.stun-dt,o.conv));this.acc(o,0,0,30,dt);if(o.conv<=0){o.conv=0;o.kind='oni';o.tgt=null;o.path=null;o.rest=1.2;this.ev.push(['turn',o])}}
   else if(o.stun>0){o.stun=Math.max(0,o.stun-dt);this.acc(o,0,0,9,dt)}
   else if(o==m)this.drive(m,inp,dt);
   else if(o.kind=='oni')this.oniAI(o,R,dt);else this.runAI(o,dt)}
  this.free(m,m.ice?{x:0,z:0}:inp,dt);for(const o of this.A)if(o!=m&&o.out)this.free(o,inp,dt);
  for(const l of this.lifts)l.step(dt,this.A,this.ev);
  // 動かして、壁から押し出す
  for(const o of this.A)this.phys(o,dt);
  // 仲間どうしの間隔
  for(let i=0;i<this.A.length;i++)for(let j=i+1;j<this.A.length;j++){const a=this.A[i],b=this.A[j];if(a.kind!=b.kind||a.me||b.me||a.f!=b.f)continue;const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d<1.7&&d>.01){const p=(1.7-d)*.5*Math.min(1,dt*6);a.x-=dx/d*p;a.z-=dz/d*p;b.x+=dx/d*p;b.z+=dz/d*p;a.nud=b.nud=true}}
  // はなした先が壁の中なら、もう一度押し出す
  for(const o of this.A)if(o.nud){o.nud=false;n.push(o,R0);for(const l of this.lifts)l.gate(o);n.settle(o)}
  // つかまえる
  for(const o of O){if(o.stun>0)continue;for(const q of R){if(q.conv||q.ice||q.safe>0||q.kind!='run'||!this.can(o,q))continue;if(Math.abs(o.y-q.y)<1.5&&Math.hypot(o.x-q.x,o.z-q.z)<(o.me?1.75:1.3)&&this.see(o,q)){if(this.rule){this.tagged(o,q);if(o.kind!='oni')break;continue}if(q.me){this.over={win:false,by:o};o.reach=1;this.ev.push(['over',o]);return}q.conv=1.7;q.tgt=null;q.path=null;o.tgt=null;this.caught++;if(o.me)this.mine=(this.mine||0)+1;this.ev.push(['catch',q,o])}}}
  for(const c of this.coins)if(c.on&&m.kind=='run'&&!m.ice&&Math.abs(c.y-m.y)<1.6&&Math.hypot(c.x-m.x,c.z-m.z)<1.7){c.on=false;this.units+=2;this.ev.push(['coin',c])}
  for(const f of this.fans){if(!f.on){f.t-=dt;if(f.t<=0){const p=this.far(m.x,m.z,40,140);f.x=p[0];f.z=p[1];f.f=p[2];f.y=n.y(...p);f.on=true}}else if(this.wind<3&&!m.ice&&Math.abs(f.y-m.y)<1.6&&Math.hypot(f.x-m.x,f.z-m.z)<1.8){f.on=false;f.t=14;this.wind++;this.ev.push(['fan',f])}}
  if(this.rule)this.judge(dt);else if(this.mode=='run'){if(this.left<=0){this.over={win:true};this.ev.push(['over'])}}
  else if(this.mode!='walk'){const k=this.A.filter(a=>a.kind=='run').length;if(!k){this.over={win:true};this.ev.push(['over'])}else if(this.left<=0&&this.A.some(a=>a.kind=='run'&&!a.conv)){this.over={win:false};this.ev.push(['over'])}}}
 grade(){const h=this.time/TIME;/* 成績の線は、試合の時間に合わせて動かす */if(this.mode=='run'||this.rule=='swap'){if(!this.over.win)return'不可';const u=this.units/Math.min(1.5,h);return u>=60?'秀':u>=40?'優':u>=20?'良':'可'}const c=this.rule?this.frozen().length:this.caught;if(this.over.win)return this.left>=40*h?'秀':this.left>=15*h?'優':'良';return c>=5?'可':'不可'}}
