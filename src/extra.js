// ---------- 地図とミッション ----------
// 鬼の位置: 逃げる側の地図には、5秒に1回だけ、その時の場所が点で出て消えていく
const PING={every:5,show:1.6,t:0,g:null,L:[]};
function pingStep(){const g=G;if(!g||g.mode=='walk')return;if(PING.g!=g||g.t<PING.t-6){PING.g=g;PING.t=-9;PING.L=[]}if(g.t-PING.t>=PING.every){PING.t=g.t-(g.t%PING.every);PING.L=g.onis().filter(o=>!o.gone&&o!=g.me).map(o=>({x:o.x,z:o.z,f:o.f}))}}
const pingA=()=>G&&PING.g==G?clamp(1.25*(1-(G.t-PING.t)/PING.show),0,1):0;

// ミッション (ひとりで逃げるときだけ): 荷物を取って、別の建物へ運ぶ
const MIS={r:20,from:8,rest:7,go:null,next:0,n:0,done:0,g:null};
const MLIST=[['gate','tech'],['lib','din2'],['union','gym'],['mini','eng'],['din2','lib'],['agr','hq'],['tech','union'],['gym','gate']];
let MPL=null;
const MNAME={gate:'正門',tech:'技術棟',lib:'図書館',din2:'第二食堂',union:'大学会館',gym:'体育館',mini:'ミニストップ',eng:'工学部',agr:'応用生物科学部',hq:'本部棟'};
function misPlaces(){if(MPL)return MPL;const n=S.nav;MPL={};const snap=(x,z)=>{let b=null,bd=1e9;for(let i=0;i<n.N;i++){if(n.F[i]||n.bld(n.X[i],n.Z[i],0)>=0||n.dist(n.X[i],n.Z[i],0)<1)continue;const d=Math.hypot(n.X[i]-x,n.Z[i]-z);if(d<bd){bd=d;b=[n.X[i],n.Z[i]]}}return b};
 MPL.gate=snap(-127,250);for(const G of IN.B)if(MNAME[G.b.k]){const L=G.doors.filter(d=>!d.f).map(d=>snap(d.p[0]+d.n[0]*4,d.p[1]+d.n[1]*4)).filter(p=>p&&n.path(...START,0,p[0],p[1],0));L.sort((a,b)=>Math.hypot(a[0]-START[0],a[1]-START[1])-Math.hypot(b[0]-START[0],b[1]-START[1]));if(L.length)MPL[G.b.k]=L[0]}
 if(WALK[1].at||(walkSpots(),WALK[1].at))MPL.tech=snap(WALK[1].at[0],WALK[1].at[1]);return MPL}
const misOn=()=>!!G&&!G.vs&&!G.rule&&G.mode=='run'&&save.mis!==false;
function misStep(){const g=G;if(!misOn()){return}if(MIS.g!=g)Object.assign(MIS,{g,go:null,next:MIS.from,n:0,done:0,last:MIS.last||0});const m=g.me;
 if(!MIS.go){if(g.t<MIS.next||g.left<18)return;const P=misPlaces();
  // 1つ目は正門から技術棟。2つ目からは、残り時間で間に合いそうなもの
  let c=null;if(!MIS.n&&Math.hypot(P.gate[0]-m.x,P.gate[1]-m.z)<230)c=MLIST[0];else{const L=MLIST.slice(1).map(q=>[q,Math.hypot(P[q[0]][0]-m.x,P[q[0]][1]-m.z)+Math.hypot(P[q[1]][0]-P[q[0]][0],P[q[1]][1]-P[q[0]][1])]).filter(([,d])=>d*1.35/8.5<g.left-4);if(!L.length){MIS.next=1e9;return}c=L[Math.random()*L.length|0][0]}
  MIS.n++;MIS.go={a:c[0],b:c[1],have:false};say(`ミッション　${MNAME[c[0]]}の荷物を${MNAME[c[1]]}へ`,3.4);snd.fan();return}
 const q=MIS.go,p=MPL[q.have?q.b:q.a];if(Math.abs(m.y)<1.6&&Math.hypot(p[0]-m.x,p[1]-m.z)<2.6){puff(p[0],m.y+1,p[1],18,{s:2.8,up:2.4,m:.6,r:.13,c:q.have?[.4,1,.6]:[1,.8,.3],a:.95,g:0});
  if(!q.have){q.have=true;snd.fan();say(`荷物を取った　${MNAME[q.b]}へ運ぼう`,2.4)}else{g.units+=MIS.r;MIS.done++;MIS.go=null;MIS.next=g.t+MIS.rest;for(let i=0;i<4;i++)setTimeout(()=>snd.coin(i+2),i*90);say(`ミッション成功　+${MIS.r}単位`,2.4)}}
 g.boost=MIS.go&&MIS.go.have?.95:1}
const misGoal=()=>misOn()&&MIS.g==G&&MIS.go&&MPL?MPL[MIS.go.have?MIS.go.b:MIS.go.a]:null;
// 荷物の箱と、目印の光の柱
function misDraw(){const B=S.bx;if(!B)return;B.i=0;if(G&&G.rule=='jail')jailDraw(B);const p=misGoal();if(!p)return;const h=MIS.go.have,add=(x,y,z,a,w,ht,d,c)=>B.d.set([x,y,z,a,w,ht,d,0,...c,0],B.i++*12),box=(x,y,z,a)=>{add(x,y,z,a,.52,.40,.42,[.62,.42,.22]);add(x,y+.001,z,a,.10,.403,.424,[.85,.72,.45])};
 if(h){const m=G.me;box(m.x-Math.sin(m.yaw)*.12,m.y+1.98,m.z-Math.cos(m.yaw)*.12,m.yaw)}else box(p[0],.5+Math.sin(clock*2.4)*.1,p[1],clock*1.2);
 const c=h?[.35,1,.62]:[1,.78,.25],P=S.parts,k=P.d;for(let i=0;i<16&&P.i<P.max-2;i++){const y=(i+(clock*.9%1))*.85;k.set([p[0],y,p[1],.55,...c,.42*(1-y/14.5)],P.i++*8)}if(P.i<P.max)k.set([p[0],.05,p[1],1.5,...c,.5],P.i++*8)}
function misHud(){const e=$('mis'),p=misGoal();if(!p){if(!e.hidden)e.hidden=true;return}e.hidden=false;const m=G.me,q=MIS.go;put('mist',`${q.have?MNAME[q.b]+'へ運ぶ':MNAME[q.a]+'の荷物を取る'}　${Math.round(Math.hypot(p[0]-m.x,p[1]-m.z))}m`);const a=(-angd(Math.atan2(p[0]-m.x,p[1]-m.z),fpOn()?fpYaw():cam.yaw)*57.3).toFixed(0);if(e.dg!=a){e.dg=a;$('misa').style.transform=`rotate(${a}deg)`}}

// 全体の地図: 丸い地図を押すと開き、もう一度押すと閉じる。開いていても試合は止まらない
let bigOn=false;const bigC=$('bigc');
function bigMap(v){bigOn=v&&!!G&&(state=='play'||state=='count')&&!G.spec;show('big',bigOn);if(bigOn)bigDraw()}
const LAB=()=>[...IN.B.map(G=>[G.n,(G.bb[0]+G.bb[2])/2,(G.bb[1]+G.bb[3])/2]),['正門',-128,268],['丸池',...FX],['OKBプラザ',-87,253],['駐車場A',42,228],['駐車場D',-155,120]];let LBS=null;
function bigDraw(){const bx=$('big').getBoundingClientRect(),dp=Math.min(2,devicePixelRatio||1),x0=-200,z0=-496,ww=520,hh=802,z=Math.min((bx.width-16)/ww,(bx.height-52)/hh),W=Math.round(ww*z*dp),H=Math.round(hh*z*dp);if(!(z>0))return;if(bigC.width!=W||bigC.height!=H){bigC.width=W;bigC.height=H;bigC.style.width=W/dp+'px';bigC.style.height=H/dp+'px'}
 const g=bigC.getContext('2d'),k=z*dp,X=x=>(x-x0)*k,Y=y=>(y-z0)*k,m=G.me,dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(X(x),Y(y),r*dp,0,TAU);g.fill()};g.setTransform(1,0,0,1,0,0);g.fillStyle='#17463a';g.fillRect(0,0,W,H);g.drawImage(base,X(GX0),Y(GZ0),GW*GS*k,GH*GS*k);
 const run=m.kind=='run';for(const c of G.coins)if(c.on)dot(c.x,c.z,1.5,'#ffd23a');for(const f of G.fans)if(f.on){dot(f.x,f.z,3.6,'#fff');dot(f.x,f.z,2.5,'#d3301c')}
 if(!LBS){const s=new Set;LBS=LAB().filter(l=>!s.has(l[0])&&s.add(l[0]))}g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';const fs=Math.max(9,Math.min(12,z*17));g.font=`700 ${fs*dp}px "Zen Kaku Gothic New",sans-serif`;const used=[];for(const[t,x,y]of LBS){const w=g.measureText(t).width/2,q=[clamp(X(x),w+3,W-w-3),Y(y)];if(used.some(u=>Math.abs(u[0]-q[0])<u[2]+w&&Math.abs(u[1]-q[1])<fs*dp*1.05))continue;used.push([...q,w]);g.lineWidth=3*dp;g.strokeStyle='#fffaf0';g.fillStyle='#2a2620';g.strokeText(t,...q);g.fillText(t,...q)}
 for(const a of G.A){if(a==m||a.gone||a.kind=='oni'&&run||a.ice&&G.rule=='jail')continue;if(a.ice){dot(a.x,a.z,5.2,'#1a4fa0');dot(a.x,a.z,3.8,'#eafaff');continue}dot(a.x,a.z,4.4,'#1d1a16');dot(a.x,a.z,3.2,a.kind=='oni'?'#ff9a3a':G.can(m,a)?'#7fd0ff':'#8d948f')}
 if(G.rule=='jail')jailBig(g,X,Y,dp,fs);if(run){const al=pingA();if(al>0){g.globalAlpha=al;for(const o of PING.L){dot(o.x,o.z,6.6,'#1d1a16');dot(o.x,o.z,5,'#ff3b1f')}g.globalAlpha=1}}
 const p=misGoal();if(p){const r=7+2*Math.sin(clock*5);g.strokeStyle='#fff';g.lineWidth=5*dp;g.beginPath();g.arc(X(p[0]),Y(p[1]),r*dp,0,TAU);g.stroke();g.strokeStyle=MIS.go.have?'#1f9a5a':'#e08a00';g.lineWidth=3*dp;g.stroke()}
 g.save();g.translate(X(m.x),Y(m.z));g.scale(dp*1.25,dp*1.25);g.rotate(Math.PI-m.yaw);g.fillStyle='#e8541e';g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(0,-9);g.lineTo(6,6.5);g.lineTo(0,3.4);g.lineTo(-6,6.5);g.closePath();g.stroke();g.fill();g.restore()}
$('mapbox').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();bigMap(!bigOn)});$('big').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();bigMap(false)});
$('mapbox').addEventListener('keydown',e=>{if(e.code=='Enter'||e.code=='Space'){e.preventDefault();e.stopPropagation();bigMap(!bigOn)}});
addEventListener('keydown',e=>{if(e.code=='KeyT'&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&(state=='play'||state=='count'))bigMap(!bigOn)});
// 毎こまの仕事
function extraHud(){pingStep();misHud();if(bigOn&&mq%4==0)bigDraw()}
const misView=()=>{const on=save.mis!==false;$('m1').setAttribute('aria-pressed',on);$('m0').setAttribute('aria-pressed',!on);show('misrow',mode=='run')};
$('m1').addEventListener('click',()=>{save.mis=true;keep();misView()});$('m0').addEventListener('click',()=>{save.mis=false;keep();misView()});misView();
