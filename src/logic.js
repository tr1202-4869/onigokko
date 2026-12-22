// ---------- 遊ぶ場所と当たり判定 ----------
const YARD=[[-167,-146],[77,-172],[77,-101],[164,-101],[212,158],[84,190],[-30,205],[-118,226],[-167,150]];
const GX0=-190,GZ0=-190,GS=.5,GW=822,GH=842,NS=2,NW=205,NH=210; // 0.5mの距離マップと2mの道さがしマップ
function polySD(arr,P,R,neg){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of P){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
 const i0=neg?0:Math.max(0,Math.floor((x0-R-GX0)/GS)),i1=neg?GW-1:Math.min(GW-1,Math.ceil((x1+R-GX0)/GS)),j0=neg?0:Math.max(0,Math.floor((z0-R-GZ0)/GS)),j1=neg?GH-1:Math.min(GH-1,Math.ceil((z1+R-GZ0)/GS));if(i1<i0||j1<j0)return;
 const E=P.map((a,i)=>{const b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1];return[a[0],a[1],dx,dz,1/(dx*dx+dz*dz||1)]});
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=GX0+i*GS,z=GZ0+j*GS;let m=1e9;for(const e of E){const px=x-e[0],pz=z-e[1];let t=(px*e[2]+pz*e[3])*e[4];t=t<0?0:t>1?1:t;const qx=px-e[2]*t,qz=pz-e[3]*t,d=qx*qx+qz*qz;if(d<m)m=d}m=Math.sqrt(m);if(inPoly(x,z,P)!=!!neg)m=-m;const k=j*GW+i;if(m<arr[k])arr[k]=m}}
function makeNav(maps,trees,carL){
 const wall=new Float32Array(GW*GH).fill(5);for(const b of D.b)polySD(wall,b[4],5);for(const b of D.s)polySD(wall,b[1],5);
 const sd=wall.slice();
 for(const c of carL){const s=Math.sin(c[3]),k=Math.cos(c[3]);polySD(sd,[[-2.15,-.9],[2.15,-.9],[2.15,.9],[-2.15,.9]].map(([x,z])=>[c[0]+k*x+s*z,c[2]-s*x+k*z]),3)}
 const disc=(x,z,r,R)=>{const i0=Math.max(0,Math.floor((x-R-GX0)/GS)),i1=Math.min(GW-1,Math.ceil((x+R-GX0)/GS)),j0=Math.max(0,Math.floor((z-R-GZ0)/GS)),j1=Math.min(GH-1,Math.ceil((z+R-GZ0)/GS));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=Math.hypot(GX0+i*GS-x,GZ0+j*GS-z)-r,k=j*GW+i;if(d<sd[k])sd[k]=d}};
 for(const t of trees)disc(t[0],t[2],.024*t[3]+.12,3);
 {const f=MX(597,856);disc(f[0],f[1],8.5,13)}
 // 水面
 const wat=(i,j)=>maps.A[(clamp(Math.round((GZ0+j*GS+512)*2-.5),0,NT-1)*NT+clamp(Math.round((GX0+i*GS+512)*2-.5),0,NT-1))*4+2]>127;
 for(let j=1;j<GH-1;j++)for(let i=1;i<GW-1;i++)if(wat(i,j)){const k=j*GW+i;if(wat(i-1,j)&&wat(i+1,j)&&wat(i,j-1)&&wat(i,j+1)){sd[k]=Math.min(sd[k],-.6)}else disc(GX0+i*GS,GZ0+j*GS,.45,3)}
 polySD(sd,YARD,0,true);
 const smp=(a,x,z)=>{let u=(x-GX0)/GS,v=(z-GZ0)/GS;u=u<0?0:u>GW-1.001?GW-1.001:u;v=v<0?0:v>GH-1.001?GH-1.001:v;const i=u|0,j=v|0,f=u-i,g=v-j,k=j*GW+i;return(a[k]*(1-f)+a[k+1]*f)*(1-g)+(a[k+GW]*(1-f)+a[k+GW+1]*f)*g};
 const dist=(x,z)=>smp(sd,x,z),wd=(x,z)=>smp(wall,x,z);
 // 道さがしマップ
 const free=new Uint8Array(NW*NH);for(let j=1;j<NH-1;j++)for(let i=1;i<NW-1;i++)if(dist(GX0+(i+.5)*NS,GZ0+(j+.5)*NS)>.72)free[j*NW+i]=1;
 const cell=(x,z)=>clamp((z-GZ0)/NS|0,0,NH-1)*NW+clamp((x-GX0)/NS|0,0,NW-1),cx=c=>GX0+(c%NW+.5)*NS,cz=c=>GZ0+((c/NW|0)+.5)*NS;
 const near=(x,z)=>{const c=cell(x,z);if(free[c])return c;const ci=c%NW,cj=c/NW|0;let b=-1,bd=1e9;for(let r=1;r<14&&b<0;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(j))!=r)continue;const a=ci+i,q=cj+j;if(a<0||q<0||a>=NW||q>=NH)continue;const k=q*NW+a;if(free[k]){const d=Math.hypot(cx(k)-x,cz(k)-z);if(d<bd){bd=d;b=k}}}return b};
 const NB=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]].map(([a,b,c])=>[b*NW+a,c,a,b*NW]);
 // 離れ小島を消す
 const st=near(-10,70),seen=new Uint8Array(NW*NH),q=[st];seen[st]=1;while(q.length){const c=q.pop();for(const[d,,a,b]of NB)if(free[c+d]&&!seen[c+d]&&(a==0||b==0||free[c+a]&&free[c+b])){seen[c+d]=1;q.push(c+d)}}
 for(let i=0;i<free.length;i++)if(!seen[i])free[i]=0;const cells=[];for(let i=0;i<free.length;i++)if(free[i])cells.push(i);
 // 半径rで a->b をまっすぐ走れるか
 const clear=(ax,az,bx,bz,r=.5)=>{const L=Math.hypot(bx-ax,bz-az);if(L<.01)return true;const ux=(bx-ax)/L,uz=(bz-az)/L;let t=0;while(t<L){const d=dist(ax+ux*t,az+uz*t)-r;if(d<0)return false;t+=Math.max(d,.3)}return true};
 // A*
 const G=new Float32Array(NW*NH),from=new Int32Array(NW*NH),mark=new Int32Array(NW*NH),done=new Int32Array(NW*NH);let stamp=0;const hc=[],hk=[];
 const push=(c,k)=>{let i=hc.length;hc.push(c);hk.push(k);while(i){const p=(i-1)>>1;if(hk[p]<=k)break;hc[i]=hc[p];hk[i]=hk[p];i=p}hc[i]=c;hk[i]=k},pop=()=>{const r=hc[0],c=hc.pop(),k=hk.pop(),n=hc.length;if(n){let i=0;for(;;){let l=2*i+1;if(l>=n)break;if(l+1<n&&hk[l+1]<hk[l])l++;if(hk[l]>=k)break;hc[i]=hc[l];hk[i]=hk[l];i=l}hc[i]=c;hk[i]=k}return r};
 const path=(ax,az,bx,bz)=>{const s=near(ax,az),e=near(bx,bz);if(s<0||e<0)return null;stamp++;hc.length=hk.length=0;G[s]=0;mark[s]=stamp;from[s]=-1;const ex=e%NW,ez=e/NW|0,h=c=>{const a=Math.abs(c%NW-ex),b=Math.abs((c/NW|0)-ez);return Math.max(a,b)+.414*Math.min(a,b)};push(s,h(s));
  while(hc.length){const c=pop();if(c==e)break;if(done[c]==stamp)continue;done[c]=stamp;const g=G[c];for(const[d,w,a,b]of NB){const n=c+d;if(!free[n]||a&&b&&!(free[c+a]&&free[c+b]))continue;const k=g+w;if(mark[n]!=stamp||k<G[n]-1e-6){mark[n]=stamp;G[n]=k;from[n]=c;push(n,k+h(n))}}}
  if(mark[e]!=stamp)return null;const o=[];for(let c=e;c>=0;c=from[c])o.push([cx(c),cz(c)]);o.reverse();return o};
 // 逃げ道マップ: 鬼から遠いほど低い。行き止まりを避けるため、もう一度流す (整数の距離でバケツ方式)
 const N=NW*NH,D0=new Int32Array(N),F0=new Float32Array(N).fill(999),F1=new Float32Array(N),BK=2600,head=new Int32Array(BK),nxt=new Int32Array(N*9),who=new Int32Array(N*9);
 const NBI=NB.map(([d,w,a,b])=>[d,w>1.2?7:5,a,b]);
 const pour=(seed,A)=>{head.fill(-1);let m=0,top=0;const put=(c,v)=>{if(v>=BK||m>=who.length)return;who[m]=c;nxt[m]=head[v];head[v]=m++;if(v>top)top=v};seed(put);
  for(let v=0;v<=top;v++)for(let e=head[v];e>=0;){const c=who[e];e=nxt[e];if(A[c]!=v)continue;for(let q=0;q<8;q++){const T=NBI[q],n=c+T[0];if(!free[n])continue;const k=v+T[1];if(k>=A[n])continue;if(q>3&&!(free[c+T[2]]&&free[c+T[3]]))continue;A[n]=k;put(n,k)}}};
 const flee=on=>{D0.fill(99999);pour(put=>{for(const o of on){const c=near(o.x,o.z);if(c>=0){D0[c]=0;put(c,0)}}},D0);for(const c of cells){F0[c]=D0[c]/5;D0[c]=Math.max(0,440-Math.round(Math.min(D0[c],350)*1.25))}pour(put=>{for(const c of cells)put(c,D0[c])},D0);for(const c of cells)F1[c]=D0[c]};
 const push2=(o,r)=>{for(let i=0;i<3;i++){const d=dist(o.x,o.z);if(d>=r)return i>0;const e=.25;let gx=dist(o.x+e,o.z)-dist(o.x-e,o.z),gz=dist(o.x,o.z+e)-dist(o.x,o.z-e);const l=Math.hypot(gx,gz);if(l<1e-4){const c=near(o.x,o.z);o.x=cx(c);o.z=cz(c);return true}o.x+=gx/l*(r-d);o.z+=gz/l*(r-d)}return true};
 return{dist,wd,free,cell,cx,cz,near,cells,clear,path,flee,F0,F1,NB,push:push2}}

// ---------- ルール ----------
const LEVELS=[{n:'やさしい',oni:2,sp:6.5,wind:2,help:.92,run:6.2},{n:'ふつう',oni:3,sp:7.2,wind:1,help:.86,run:6.7},{n:'鬼むず',oni:5,sp:8,wind:1,help:.78,run:7.2}];
const TIME=120,COINS=62,RUN=8,DASH=11.4,R0=.45;
const START=[-8,72];
class Game{
 constructor(nav,mode,level,rand=Math.random){this.n=nav;this.mode=mode;this.L=LEVELS[level];this.level=level;this.r=rand;this.t=0;this.left=TIME;this.over=null;this.ev=[];this.units=0;this.caught=0;this.flT=0;this.A=[];this.coins=[];this.fans=[];this.wind=this.L.wind;this.id=0;this.gust=0;this.best=0;
  const P=this.me=this.mk(START[0],START[1],mode=='run'?'run':'oni',true);P.yaw=Math.PI;
  const far=(x,z,a,b,sep=0)=>{for(let i=0;i<400;i++){const c=nav.cells[this.r()*nav.cells.length|0],X=nav.cx(c),Z=nav.cz(c),d=Math.hypot(X-x,Z-z);if(d>a&&d<b&&nav.dist(X,Z)>1.2&&!this.A.some(o=>Math.hypot(o.x-X,o.z-Z)<sep))return[X,Z]}const c=nav.cells[this.r()*nav.cells.length|0];return[nav.cx(c),nav.cz(c)]};this.far=far;
  if(mode=='run'){for(let i=0;i<this.L.oni;i++)this.mk(...far(...START,62,115,30),'oni');for(let i=0;i<7;i++)this.mk(...far(...START,i<3?6:25,i<3?22:120,6),'run')}
  else for(let i=0;i<8;i++)this.mk(...far(...START,i<2?22:40,i<2?40:190,12),'run');
  if(mode=='run')this.layCoins();for(let i=0;i<5;i++){const p=far(...START,25+i*18,60+i*30);this.fans.push({x:p[0],z:p[1],on:true,t:0})}}
 mk(x,z,kind,me=false){const o={x,z,vx:0,vz:0,yaw:this.r()*6.28,kind,me,id:this.id++,stun:0,ph:this.r()*6,sta:1,rest:0,path:null,pi:0,rep:this.r()*.5,tgt:null,tt:0,reach:0,conv:0,c:this.A.length,sp:.95+this.r()*.1,wait:this.r()*2,stuck:0,lx:x,lz:z,sprint:1,near:99};this.A.push(o);return o}
 layCoins(){const n=this.n,out=[];let g=0;while(out.length<COINS&&g++<500){const a=n.cells[this.r()*n.cells.length|0],b=n.cells[this.r()*n.cells.length|0],ax=n.cx(a),az=n.cz(a),bx=n.cx(b),bz=n.cz(b),d=Math.hypot(ax-bx,az-bz);if(d<18||d>60||out.some(c=>Math.hypot(c.x-ax,c.z-az)<(g<200?26:12)))continue;const p=n.path(ax,az,bx,bz);if(!p)continue;let acc=5,k=0;for(let i=1;i<p.length&&k<6&&out.length<COINS;i++){acc+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(acc>=5){if(!out.some(c=>Math.hypot(c.x-p[i][0],c.z-p[i][1])<4)){out.push({x:p[i][0],z:p[i][1],on:true});k++}acc=0}}}
  while(out.length<COINS){const c=n.cells[this.r()*n.cells.length|0];out.push({x:n.cx(c),z:n.cz(c),on:true})}this.coins=out}
 runners(){return this.A.filter(a=>a.kind=='run'&&!a.conv)}
 onis(){return this.A.filter(a=>a.kind=='oni'&&!a.conv)}
 blow(){if(this.wind<=0||this.over)return false;this.wind--;const m=this.me;let k=0;for(const o of this.A){if(o==m||o.kind==m.kind||o.conv)continue;const dx=o.x-m.x,dz=o.z-m.z,d=Math.hypot(dx,dz);if(d<26){const u=d<.1?[1,0]:[dx/d,dz/d],p=26-d*.5;o.vx=u[0]*p;o.vz=u[1]*p;o.stun=this.mode=='run'?3.4:2.6;o.path=null;k++}}this.gust=1;this.ev.push(['wind',k]);return true}
 // 目的地への動き
 go(o,x,z,sp,dt,acc){let dx=x-o.x,dz=z-o.z;const l=Math.hypot(dx,dz)||1;const wx=dx/l*sp,wz=dz/l*sp;this.acc(o,wx,wz,acc,dt)}
 acc(o,wx,wz,a,dt){const dx=wx-o.vx,dz=wz-o.vz,l=Math.hypot(dx,dz),m=a*dt;if(l<=m){o.vx=wx;o.vz=wz}else{o.vx+=dx/l*m;o.vz+=dz/l*m}}
 follow(o,x,z,sp,dt,acc){const n=this.n;if(Math.hypot(x-o.x,z-o.z)<45&&n.clear(o.x,o.z,x,z,.42)){o.path=null;this.go(o,x,z,sp,dt,acc);return}
  o.rep-=dt;if((!o.path||o.rep<=0)&&this.budget>0){this.budget--;o.rep=.55+this.r()*.3;o.path=n.path(o.x,o.z,x,z);o.pi=0}
  const p=o.path;if(!p||!p.length){this.go(o,x,z,sp*.6,dt,acc);return}
  // いちばん先の、まっすぐ行ける点へ
  let k=Math.min(o.pi+7,p.length-1);while(k>o.pi&&!n.clear(o.x,o.z,p[k][0],p[k][1],.42))k--;o.pi=k;if(k<p.length-1&&Math.hypot(p[k][0]-o.x,p[k][1]-o.z)<.8)o.pi++;this.go(o,p[o.pi][0],p[o.pi][1],sp,dt,acc)}
 oniAI(o,R,dt){o.tt-=dt;if(!o.tgt||o.tgt.kind!='run'||o.tgt.conv||o.tt<=0){o.tt=.7+this.r()*.5;let b=null,bs=1e9;const hunters=this.A.filter(a=>a!=o&&a.kind=='oni'&&a.tgt==this.me).length;for(const q of R){let s=Math.hypot(q.x-o.x,q.z-o.z);for(const w of this.A)if(w!=o&&w.kind=='oni'&&w.tgt==q)s+=14;if(q==o.tgt)s-=8;if(q.me)s=hunters<1+(this.t/40|0)?s*.45-20:s*.8;if(s<bs){bs=s;b=q}}o.tgt=b}
  const q=o.tgt;if(!q){this.acc(o,0,0,20,dt);return}const d=Math.hypot(q.x-o.x,q.z-o.z);o.near=d;
  let base=this.L.sp*o.sp*(this.mode=='run'?1+.06*this.t/TIME:this.L.help);
  if(d<15&&o.sprint>0&&!o.rest){base*=1.2;o.sprint-=dt/2.2;if(o.sprint<=0)o.rest=2.6}else if(o.rest>0){o.rest=Math.max(0,o.rest-dt);base*=.84;if(!o.rest)o.sprint=1}
  const k=o.id%2&&d>6?Math.min(1.3,d/14):Math.min(.25,d/30);let x=q.x+q.vx*k,z=q.z+q.vz*k;if(this.n.dist(x,z)<.5){x=q.x;z=q.z}
  o.reach+=((d<7?1:0)-o.reach)*Math.min(1,dt*8);this.follow(o,x,z,base,dt,19)}
 runAI(o,dt){const n=this.n,c=n.near(o.x,o.z),d=n.F0[c]*NS;o.near=d;const scared=d<(o.fl?46:32);
  if(scared){o.fl=true;o.sta=Math.max(0,o.sta-dt/9);let k=c,b=n.F1[c];for(let i=0;i<7;i++){let m=-1;for(const[e,,a,z]of n.NB){const q=k+e;if(n.free[q]&&(!a||!z||n.free[k+a]&&n.free[k+z])&&n.F1[q]<b){b=n.F1[q];m=q}}if(m<0)break;if(i>0&&!n.clear(o.x,o.z,n.cx(m),n.cz(m),.42))break;k=m}
   const sp=this.L.run*o.sp*(.84+.24*o.sta);if(k==c&&d<9){// 追いつめられたら、わきをすり抜ける
     let q=null,m=1e9;for(const a of this.A)if(a.kind=='oni'){const e=Math.hypot(a.x-o.x,a.z-o.z);if(e<m){m=e;q=a}}if(q){const s=o.id%2?1:-1,ux=(o.x-q.x)/m,uz=(o.z-q.z)/m;o.hold=false;this.go(o,o.x+ux-uz*s*1.5,o.z+uz+ux*s*1.5,sp,dt,26);return}}
   o.hold=k==c;if(k==c)this.acc(o,0,0,14,dt);else this.go(o,n.cx(k),n.cz(k),sp,dt,26);o.goal=null}
  else{o.fl=false;o.sta=Math.min(1,o.sta+dt/7);if(o.wait>0){o.wait-=dt;this.acc(o,0,0,12,dt);return}if(!o.goal||Math.hypot(o.goal[0]-o.x,o.goal[1]-o.z)<2){o.goal=this.far(o.x,o.z,12,55);o.path=null;o.wait=this.r()<.6?1+this.r()*3:0}this.follow(o,o.goal[0],o.goal[1],3.4,dt,14)}}
 // 人が動かす1人ぶん。 inp: {x,z}=世界座標での向き(長さ0..1), dash
 drive(m,inp,dt){let s=Math.hypot(inp.x,inp.z),dash=inp.dash&&s>.3&&!m.tired;if(dash){m.sta-=dt/3;if(m.sta<=0){m.sta=0;m.tired=true;this.ev.push(['tired'])}}else{m.sta=Math.min(1,m.sta+dt/(s>.3?6:3.6));if(m.sta>.3)m.tired=false}m.dash=dash;const v=(dash?DASH:RUN*(m.tired?.94:1))*(m.kind=='oni'?1.04:1)*(this.boost||1);if(s>1){inp={x:inp.x/s,z:inp.z/s};s=1}this.acc(m,inp.x*v,inp.z*v,s>.05?46:38,dt)}
 // 1人ぶん動かして、壁から押し出す
 phys(o,dt){const n=this.n;let L=Math.hypot(o.vx,o.vz)*dt,k=Math.max(1,Math.ceil(L/.3));for(let i=0;i<k;i++){o.x+=o.vx*dt/k;o.z+=o.vz*dt/k;const bx=o.x,bz=o.z;if(n.push(o,R0)){const dx=o.x-bx,dz=o.z-bz,l=Math.hypot(dx,dz);if(l>1e-5){const c=(o.vx*dx+o.vz*dz)/l;if(c<0){o.vx-=c*dx/l;o.vz-=c*dz/l}}}}
   const v=Math.hypot(o.vx,o.vz);if(v>.6&&!(o.stun>0)){let a=Math.atan2(o.vx,o.vz)-o.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));o.yaw+=a*Math.min(1,dt*(o.me?16:11))}o.v=v;o.ph+=dt*(v*(o.kind=='oni'?1.15:1.42)+(v<.3?1.6:0));
   // 引っかかったら道を選び直す
   if(!o.me){o.stuck+=dt;if(o.stuck>1.2){const moved=Math.hypot(o.x-o.lx,o.z-o.lz);const want=o.kind=='oni'?o.tgt&&!o.stun:o.fl&&!o.hold;if(moved<.7&&want&&!o.conv){o.jam=(o.jam||0)+1;o.path=null;o.rep=0;const c=n.near(o.x,o.z);o.vx=(n.cx(c)-o.x)*4+(this.r()-.5)*6;o.vz=(n.cz(c)-o.z)*4+(this.r()-.5)*6;this.jams=(this.jams||0)+1}else o.jam=0;o.stuck=0;o.lx=o.x;o.lz=o.z}}}
 touch(a,b,r){return Math.hypot(a.x-b.x,a.z-b.z)<r}
 step(dt,inp){if(this.over)return;this.t+=dt;this.left=Math.max(0,TIME-this.t);this.budget=2;const n=this.n,m=this.me;this.gust*=Math.exp(-dt*1.1);
  const R=this.runners(),O=this.onis();this.flT-=dt;if(this.flT<=0&&O.length){this.flT=.45;n.flee(O)}
  for(const o of this.A){
   if(o.conv>0){o.conv-=dt;this.acc(o,0,0,30,dt);if(o.conv<=0){o.conv=0;o.kind='oni';o.tgt=null;o.path=null;o.rest=1.2;this.ev.push(['turn',o])}}
   else if(o.stun>0){o.stun-=dt;this.acc(o,0,0,9,dt)}
   else if(o==m)this.drive(m,inp,dt);
   else if(o.kind=='oni')this.oniAI(o,R,dt);else this.runAI(o,dt)}
  // 動かして、壁から押し出す
  for(const o of this.A)this.phys(o,dt);
  // 仲間どうしの間隔
  for(let i=0;i<this.A.length;i++)for(let j=i+1;j<this.A.length;j++){const a=this.A[i],b=this.A[j];if(a.kind!=b.kind||a.me||b.me)continue;const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d<1.7&&d>.01){const p=(1.7-d)*.5*Math.min(1,dt*6);a.x-=dx/d*p;a.z-=dz/d*p;b.x+=dx/d*p;b.z+=dz/d*p}}
  // つかまえる
  for(const o of O){if(o.stun>0)continue;for(const q of R){if(q.conv||q.kind!='run')continue;if(Math.hypot(o.x-q.x,o.z-q.z)<(o.me?1.75:1.3)){if(q.me){this.over={win:false,by:o};o.reach=1;this.ev.push(['over',o]);return}q.conv=1.7;q.tgt=null;q.path=null;o.tgt=null;this.caught++;if(o.me)this.mine=(this.mine||0)+1;this.ev.push(['catch',q,o])}}}
  for(const c of this.coins)if(c.on&&m.kind=='run'&&Math.hypot(c.x-m.x,c.z-m.z)<1.7){c.on=false;this.units+=2;this.ev.push(['coin',c])}
  for(const f of this.fans){if(!f.on){f.t-=dt;if(f.t<=0){const p=this.far(m.x,m.z,40,140);f.x=p[0];f.z=p[1];f.on=true}}else if(this.wind<3&&Math.hypot(f.x-m.x,f.z-m.z)<1.8){f.on=false;f.t=14;this.wind++;this.ev.push(['fan',f])}}
  if(this.mode=='run'){if(this.left<=0){this.over={win:true};this.ev.push(['over'])}}
  else{const k=this.A.filter(a=>a.kind=='run').length;if(!k){this.over={win:true};this.ev.push(['over'])}else if(this.left<=0){this.over={win:false};this.ev.push(['over'])}}}
 grade(){if(this.mode=='run'){if(!this.over.win)return'不可';const u=this.units;return u>=60?'秀':u>=40?'優':u>=20?'良':'可'}const c=this.caught;if(this.over.win)return this.left>=40?'秀':this.left>=15?'優':'良';return c>=5?'可':'不可'}}
