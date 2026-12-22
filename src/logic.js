// ---------- ルール ----------
const LEVELS=[{n:'やさしい',oni:2,sp:6.5,wind:2,help:.92,run:6.2},{n:'ふつう',oni:3,sp:7.2,wind:1,help:.86,run:6.7},{n:'鬼むず',oni:5,sp:8,wind:1,help:.78,run:7.2}];
const TIME=120,COINS=62,RUN=8,DASH=11.4,R0=.45;
class Game{
 constructor(nav,mode,level,rand=Math.random){this.n=nav;this.mode=mode;this.L=LEVELS[level];this.level=level;this.r=rand;this.t=0;this.left=TIME;this.over=null;this.ev=[];this.units=0;this.caught=0;this.flT=0;this.A=[];this.coins=[];this.fans=[];this.wind=this.L.wind;this.id=0;this.gust=0;this.best=0;
  const P=this.me=this.mk(START[0],START[1],0,mode=='run'||mode=='walk'?'run':'oni',true);P.yaw=Math.PI;
  const far=(x,z,a,b,sep=0)=>{for(let i=0;i<400;i++){const c=this.r()*nav.N|0,X=nav.X[c],Z=nav.Z[c],d=Math.hypot(X-x,Z-z);if(d>a&&d<b&&nav.T[c]<2&&nav.dist(X,Z,nav.F[c])>(nav.T[c]?.7:1.2)&&!this.A.some(o=>Math.hypot(o.x-X,o.z-Z)<sep))return[X,Z,nav.F[c]]}const c=this.r()*nav.N|0;return[nav.X[c],nav.Z[c],nav.F[c]]};this.far=far;
  if(mode=='run'){for(let i=0;i<this.L.oni;i++)this.mk(...far(...START,62,115,30),'oni');for(let i=0;i<7;i++)this.mk(...far(...START,i<3?6:25,i<3?22:120,6),'run')}
  else if(mode=='walk'){nav.F0.fill(999);for(let i=0;i<10;i++)this.mk(...far(...START,12,200,14),'run')}
  else for(let i=0;i<8;i++)this.mk(...far(...START,i<2?22:40,i<2?40:160,12),'run');
  if(mode=='run')this.layCoins();if(mode!='walk')for(let i=0;i<5;i++){const p=far(...START,25+i*18,60+i*30);this.fans.push({x:p[0],z:p[1],f:p[2],y:nav.y(...p),on:true,t:0})}}
 mk(x,z,f,kind,me=false){const o={x,z,f,y:this.n.y(x,z,f),vx:0,vz:0,yaw:this.r()*6.28,kind,me,id:this.id++,stun:0,ph:this.r()*6,sta:1,rest:0,path:null,pi:0,rep:this.r()*.5,tgt:null,tt:0,reach:0,conv:0,c:this.A.length,sp:.95+this.r()*.1,wait:this.r()*2,stuck:0,lx:x,lz:z,sprint:1,near:99};this.n.settle(o);this.A.push(o);return o}
 layCoins(){const n=this.n,out=[];let g=0;while(out.length<COINS&&g++<500){const a=this.r()*n.N|0,b=this.r()*n.N|0,ax=n.X[a],az=n.Z[a],bx=n.X[b],bz=n.Z[b],d=Math.hypot(ax-bx,az-bz);if(d<18||d>60||out.some(c=>Math.hypot(c.x-ax,c.z-az)<(g<200?26:12)))continue;const p=n.path(ax,az,n.F[a],bx,bz,n.F[b]);if(!p||p.length>70)continue;let acc=5,k=0;for(let i=1;i<p.length&&k<6&&out.length<COINS;i++){acc+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(acc>=5){if(!out.some(c=>c.f==p[i][2]&&Math.hypot(c.x-p[i][0],c.z-p[i][1])<4)&&!n.stair(p[i][0],p[i][1])){out.push({x:p[i][0],z:p[i][1],f:p[i][2],y:n.y(...p[i]),on:true});k++}acc=0}}}
  while(out.length<COINS){const c=this.r()*n.N|0;out.push({x:n.X[c],z:n.Z[c],f:n.F[c],y:n.y(n.X[c],n.Z[c],n.F[c]),on:true})}this.coins=out}
 runners(){return this.A.filter(a=>a.kind=='run'&&!a.conv)}
 onis(){return this.A.filter(a=>a.kind=='oni'&&!a.conv)}
 blow(){if(this.wind<=0||this.over)return false;this.wind--;const m=this.me;let k=0;for(const o of this.A){if(o==m||o.kind==m.kind||o.conv)continue;const dx=o.x-m.x,dz=o.z-m.z,d=Math.hypot(dx,dz);if(d<26&&Math.abs(o.y-m.y)<2.5){const u=d<.1?[1,0]:[dx/d,dz/d],p=26-d*.5;o.vx=u[0]*p;o.vz=u[1]*p;o.stun=this.mode=='run'?3.4:2.6;o.path=null;k++}}this.gust=1;this.ev.push(['wind',k]);return true}
 // 目的地への動き
 go(o,x,z,sp,dt,acc){let dx=x-o.x,dz=z-o.z;const l=Math.hypot(dx,dz)||1;const wx=dx/l*sp,wz=dz/l*sp;this.acc(o,wx,wz,acc,dt)}
 acc(o,wx,wz,a,dt){const dx=wx-o.vx,dz=wz-o.vz,l=Math.hypot(dx,dz),m=a*dt;if(l<=m){o.vx=wx;o.vz=wz}else{o.vx+=dx/l*m;o.vz+=dz/l*m}}
 follow(o,x,z,f,sp,dt,acc){const n=this.n;if(f==o.f&&Math.hypot(x-o.x,z-o.z)<45&&n.clear(o.x,o.z,x,z,.42,f)){o.path=null;this.go(o,x,z,sp,dt,acc);return}
  o.rep-=dt;if((!o.path||o.rep<=0)&&this.budget>0){this.budget--;o.rep=.55+this.r()*.3;o.path=n.path(o.x,o.z,o.f,x,z,f);o.pi=0}
  const p=o.path;if(!p||!p.length){this.go(o,x,z,sp*.6,dt,acc);return}
  // いちばん先の、まっすぐ行ける点へ
  let k=Math.min(o.pi+7,p.length-1);while(k>o.pi&&(p[k][2]!=o.f||!n.clear(o.x,o.z,p[k][0],p[k][1],.42,o.f)))k--;o.pi=k;if(k<p.length-1&&Math.hypot(p[k][0]-o.x,p[k][1]-o.z)<.8)o.pi++;this.go(o,p[o.pi][0],p[o.pi][1],sp,dt,acc)}
 oniAI(o,R,dt){o.tt-=dt;if(!o.tgt||o.tgt.kind!='run'||o.tgt.conv||o.tt<=0){o.tt=.7+this.r()*.5;let b=null,bs=1e9;const hunters=this.A.filter(a=>a!=o&&a.kind=='oni'&&a.tgt==this.me).length;for(const q of R){let s=Math.hypot(q.x-o.x,q.z-o.z)+(q.f!=o.f?18:0);for(const w of this.A)if(w!=o&&w.kind=='oni'&&w.tgt==q)s+=14;if(q==o.tgt)s-=8;if(q.me)s=hunters<1+(this.t/40|0)?s*.45-20:s*.8;if(s<bs){bs=s;b=q}}o.tgt=b}
  const q=o.tgt;if(!q){this.acc(o,0,0,20,dt);return}const d=Math.hypot(q.x-o.x,q.z-o.z)+Math.abs(q.y-o.y)*3;o.near=d;
  let base=this.L.sp*o.sp*(this.mode=='run'?1+.06*this.t/TIME:this.L.help);
  if(d<15&&o.sprint>0&&!o.rest){base*=1.2;o.sprint-=dt/2.2;if(o.sprint<=0)o.rest=2.6}else if(o.rest>0){o.rest=Math.max(0,o.rest-dt);base*=.84;if(!o.rest)o.sprint=1}
  const k=o.id%2&&d>6?Math.min(1.3,d/14):Math.min(.25,d/30);let x=q.x+q.vx*k,z=q.z+q.vz*k;if(this.n.dist(x,z,q.f)<.5||!this.n.clear(q.x,q.z,x,z,.3,q.f)){x=q.x;z=q.z}
  o.reach+=((d<7?1:0)-o.reach)*Math.min(1,dt*8);this.follow(o,x,z,q.f,base,dt,19)}
 runAI(o,dt){const n=this.n,c=n.near(o.x,o.z,o.f),d=n.F0[c];o.near=d;const scared=d<(o.fl?46:32);
  if(scared){o.fl=true;o.sta=Math.max(0,o.sta-dt/9);let k=c,b=n.F1[c];for(let i=0;i<7;i++){let m=-1;for(let e=n.at[k];e<n.at[k+1];e++){const q=n.to[e];if(n.F1[q]<b){b=n.F1[q];m=q}}if(m<0)break;if(i>0&&(n.F[m]!=o.f||!n.clear(o.x,o.z,n.X[m],n.Z[m],.42,o.f)))break;k=m;if(n.F[m]!=o.f)break}
   const sp=this.L.run*o.sp*(.84+.24*o.sta);if(k==c&&d<9){// 追いつめられたら、わきをすり抜ける
     let q=null,m=1e9;for(const a of this.A)if(a.kind=='oni'){const e=Math.hypot(a.x-o.x,a.z-o.z)+Math.abs(a.y-o.y)*2;if(e<m){m=e;q=a}}if(q){const s=o.id%2?1:-1,ux=(o.x-q.x)/m,uz=(o.z-q.z)/m;o.hold=false;this.go(o,o.x+ux-uz*s*1.5,o.z+uz+ux*s*1.5,sp,dt,26);return}}
   o.hold=k==c;if(k==c)this.acc(o,0,0,14,dt);else this.go(o,n.X[k],n.Z[k],sp,dt,26);o.goal=null}
  else{o.fl=false;o.sta=Math.min(1,o.sta+dt/7);if(o.wait>0){o.wait-=dt;this.acc(o,0,0,12,dt);return}if(!o.goal||Math.hypot(o.goal[0]-o.x,o.goal[1]-o.z)<2){o.goal=this.far(o.x,o.z,12,55);o.path=null;o.wait=this.r()<.6?1+this.r()*3:0}this.follow(o,...o.goal,this.mode=='walk'?1.9:3.4,dt,14)}}
 // 最後の助け: いろいろな向きに動こうとしても2.5秒ほど出られないときだけ、いちばん近い通り道まで歩く速さで出す
 free(m,inp,dt){const n=this.n,b=m.jm||(m.jm={x:m.x,z:m.z,t:0,d:0});if(m.out){const o=m.out,dx=o[0]-m.x,dz=o[1]-m.z,l=Math.hypot(dx,dz);o[2]-=dt;m.vx=m.vz=0;if(l<.12||o[2]<0){if(l<.5){m.x=o[0];m.z=o[1]}m.out=null}else{const k=Math.min(l,3*dt)/l;m.x+=dx*k;m.z+=dz*k;n.settle(m)}b.x=m.x;b.z=m.z;b.t=b.d=0;return}
  if(Math.hypot(m.x-b.x,m.z-b.z)>.4||Math.abs(m.y-(b.y??m.y))>.4){b.x=m.x;b.z=m.z;b.y=m.y;b.t=b.d=0;return}if(b.y==null)b.y=m.y;
  if(Math.hypot(inp.x,inp.z)<.4)return;b.t+=dt;b.d|=1<<((Math.atan2(inp.z,inp.x)/Math.PI*4+8.5|0)%8);let c=0;for(let i=0;i<8;i++)c+=b.d>>i&1;
  if(b.t>2.5&&c>2&&[0,1,2,3].some(i=>(b.d>>i&1)&&(b.d>>i+4&1))){const k=n.near(m.x,m.z,m.f);if(k>=0&&Math.hypot(n.X[k]-m.x,n.Z[k]-m.z)<4){m.out=[n.X[k],n.Z[k],2];this.ev.push(['free'])}b.t=b.d=0}}
 // 人が動かす1人ぶん。 inp: {x,z}=世界座標での向き(長さ0..1), dash
 drive(m,inp,dt){let s=Math.hypot(inp.x,inp.z),dash=inp.dash&&s>.3&&!m.tired;if(dash){m.sta-=dt/3;if(m.sta<=0){m.sta=0;m.tired=true;this.ev.push(['tired'])}}else{m.sta=Math.min(1,m.sta+dt/(s>.3?6:3.6));if(m.sta>.3)m.tired=false}m.dash=dash;const v=(dash?DASH:RUN*(m.tired?.94:1))*(m.kind=='oni'?1.04:1)*(this.boost||1);if(s>1){inp={x:inp.x/s,z:inp.z/s};s=1}this.acc(m,inp.x*v,inp.z*v,s>.05?46:38,dt)}
 // 1人ぶん動かして、壁から押し出す
 phys(o,dt){const n=this.n;if(o.out)return;let L=Math.hypot(o.vx,o.vz)*dt,k=Math.max(1,Math.ceil(L/.3));for(let i=0;i<k;i++){o.x+=o.vx*dt/k;o.z+=o.vz*dt/k;const bx=o.x,bz=o.z;if(n.push(o,R0)){const dx=o.x-bx,dz=o.z-bz,l=Math.hypot(dx,dz);if(l>1e-5){const c=(o.vx*dx+o.vz*dz)/l;if(c<0){o.vx-=c*dx/l;o.vz-=c*dz/l}}}n.settle(o)}
   const v=Math.hypot(o.vx,o.vz);if(v>.6&&!(o.stun>0)){let a=Math.atan2(o.vx,o.vz)-o.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));o.yaw+=a*Math.min(1,dt*(o.me?16:11))}o.v=v;o.ph+=dt*(v*(o.kind=='oni'?1.15:1.42)+(v<.3?1.6:0));
   // 引っかかったら道を選び直す
   if(!o.me){o.stuck+=dt;if(o.stuck>1.2){const moved=Math.hypot(o.x-o.lx,o.z-o.lz);const want=o.kind=='oni'?o.tgt&&!o.stun:o.fl&&!o.hold;if(moved<.7&&want&&!o.conv){o.jam=(o.jam||0)+1;o.path=null;o.rep=0;const c=n.near(o.x,o.z,o.f);o.vx=(n.X[c]-o.x)*4+(this.r()-.5)*6;o.vz=(n.Z[c]-o.z)*4+(this.r()-.5)*6;this.jams=(this.jams||0)+1}else o.jam=0;o.stuck=0;o.lx=o.x;o.lz=o.z}}}
 // 手がとどくか (上と下の階にいるときは、とどかない。s=通信のおくれを見こむゆとり)
 touch(a,b,r,s=0){return Math.abs(a.y-b.y)<1.6+s*.4&&Math.hypot(a.x-b.x,a.z-b.z)<r+s}
 step(dt,inp){if(this.over)return;this.t+=dt;this.left=Math.max(0,TIME-this.t);this.budget=2;const n=this.n,m=this.me;this.gust*=Math.exp(-dt*1.1);
  const R=this.runners(),O=this.onis();this.flT-=dt;if(this.flT<=0&&O.length){this.flT=.45;n.flee(O)}
  for(const o of this.A){
   if(o.conv>0){o.conv-=dt;this.acc(o,0,0,30,dt);if(o.conv<=0){o.conv=0;o.kind='oni';o.tgt=null;o.path=null;o.rest=1.2;this.ev.push(['turn',o])}}
   else if(o.stun>0){o.stun-=dt;this.acc(o,0,0,9,dt)}
   else if(o==m)this.drive(m,inp,dt);
   else if(o.kind=='oni')this.oniAI(o,R,dt);else this.runAI(o,dt)}
  this.free(m,inp,dt);
  // 動かして、壁から押し出す
  for(const o of this.A)this.phys(o,dt);
  // 仲間どうしの間隔
  for(let i=0;i<this.A.length;i++)for(let j=i+1;j<this.A.length;j++){const a=this.A[i],b=this.A[j];if(a.kind!=b.kind||a.me||b.me||a.f!=b.f)continue;const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d<1.7&&d>.01){const p=(1.7-d)*.5*Math.min(1,dt*6);a.x-=dx/d*p;a.z-=dz/d*p;b.x+=dx/d*p;b.z+=dz/d*p}}
  // つかまえる
  for(const o of O){if(o.stun>0)continue;for(const q of R){if(q.conv||q.kind!='run')continue;if(Math.abs(o.y-q.y)<1.5&&Math.hypot(o.x-q.x,o.z-q.z)<(o.me?1.75:1.3)&&(o.f!=q.f||n.clear(o.x,o.z,q.x,q.z,.1,o.f))){if(q.me){this.over={win:false,by:o};o.reach=1;this.ev.push(['over',o]);return}q.conv=1.7;q.tgt=null;q.path=null;o.tgt=null;this.caught++;if(o.me)this.mine=(this.mine||0)+1;this.ev.push(['catch',q,o])}}}
  for(const c of this.coins)if(c.on&&m.kind=='run'&&Math.abs(c.y-m.y)<1.6&&Math.hypot(c.x-m.x,c.z-m.z)<1.7){c.on=false;this.units+=2;this.ev.push(['coin',c])}
  for(const f of this.fans){if(!f.on){f.t-=dt;if(f.t<=0){const p=this.far(m.x,m.z,40,140);f.x=p[0];f.z=p[1];f.f=p[2];f.y=n.y(...p);f.on=true}}else if(this.wind<3&&Math.abs(f.y-m.y)<1.6&&Math.hypot(f.x-m.x,f.z-m.z)<1.8){f.on=false;f.t=14;this.wind++;this.ev.push(['fan',f])}}
  if(this.mode=='run'){if(this.left<=0){this.over={win:true};this.ev.push(['over'])}}
  else if(this.mode!='walk'){const k=this.A.filter(a=>a.kind=='run').length;if(!k){this.over={win:true};this.ev.push(['over'])}else if(this.left<=0){this.over={win:false};this.ev.push(['over'])}}}
 grade(){if(this.mode=='run'){if(!this.over.win)return'不可';const u=this.units;return u>=60?'秀':u>=40?'優':u>=20?'良':'可'}const c=this.caught;if(this.over.win)return this.left>=40?'秀':this.left>=15?'優':'良';return c>=5?'可':'不可'}}
