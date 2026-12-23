// ---------- 一人称視点と散歩 ----------
// game.js からは、名前が fp・walk で始まる関数だけを呼ぶ。視点は save.fp に覚える。試合を映すだけのとき (G.spec) は使わない。
const FP={eh:1.5,tv:0,fall:0,sy:9,bk:false,b:null,lock:false,own:false,no:false,ever:false,esc:-999,place:0};
const fpOn=()=>!!(save.fp&&G&&!G.spec);
const fpYaw=()=>cam.yaw+(FP.bk?Math.PI:0); // 画面に映っている向き (うしろを見ているあいだは反対)
const fpPitch=()=>fpOn()?[-1.2,1.2]:[-.12,.95];
const TURN={ArrowLeft:'tl',ArrowRight:'tr',KeyQ:'bk',KeyC:'bk'};
const fpKey=c=>fpOn()?TURN[c]:null;
// ---- カメラ: 目の高さ。酔いにくいように、歩くゆれは付けない
function fpCamera(dt){const m=G.me,n=S.nav,as=innerWidth/innerHeight,cut=cam.cut,ease=k=>cut?1:Math.min(1,dt*k),live=state=='play'||state=='count';
 FP.tv=mix(FP.tv,live?(key.tr?1:0)-(key.tl?1:0):0,ease(12));cam.yaw-=FP.tv*2.6*dt;
 // 左の丸を横にたおしているあいだは、向きも少しずつ変わる (右の指がふさがっていても曲がれる)
 if(state=='play'&&stick&&!lookP&&!FP.dl){const x=stick.dx,a=Math.abs(x);if(a>.3)cam.yaw-=Math.sign(x)*(a-.3)*1.7*dt}
 FP.bk=state=='play'&&!!key.bk&&G.mode!='walk';
 const lose=state=='over'&&G.over&&!G.over.win&&G.over.by&&!calm;FP.fall=cut?0:mix(FP.fall,lose?1:0,Math.min(1,dt*3.5));
 cam.by=cut||cam.by==null||m.lift?m.y:mix(cam.by,m.y,ease(14));FP.eh=mix(FP.eh,m.kind=='oni'?1.64:1.5,ease(6));
 const q=calm?0:cam.shake*=Math.exp(-dt*4),x=m.x,z=m.z,y=cam.by+FP.eh-FP.fall*.55+Math.sin(clock*61)*q*.03;
 if(state=='over'&&G.over&&G.over.by){const o=G.over.by,d=Math.hypot(o.x-x,o.z-z);if(d>.05){cam.yaw+=angd(Math.atan2(o.x-x,o.z-z),cam.yaw)*Math.min(1,dt*7);cam.pitch+=(-Math.atan2(o.y+1.75-y,Math.max(d,.8))-cam.pitch)*Math.min(1,dt*6)}}
 const a=fpYaw(),p=FP.bk?.02:cam.pitch,c=Math.cos(p);cam.eye=[x,y,z];cam.tgt=[x+Math.sin(a)*c*2,y-Math.sin(p)*2,z+Math.cos(a)*c*2];lens(m.f);cam.near=cam.b>=0?.08:n.wd(x,z,m.f)<1.8?.1:.2;
 // 速くふり向いても、木が欠けないように並べ直す
 if(Math.abs(angd(a,FP.sy))>.18){S.q=0;FP.sy=a}
 const f=(as>=1.4?62:as>=1?66:mix(84,72,clamp((as-.46)/.4,0,1)))+(calm?0:m.dash?2:0);cam.fov=cut?f:mix(cam.fov,f,Math.min(1,dt*7));cam.ik=null}
// 自分の体は描かず、足もとの影だけ残す。目の前に重なった人も描かない
function fpBody(o,a,r){if(!fpOn())return false;if(a.me){FP.b=[o,r];return true}return Math.hypot(a.x-G.me.x,a.z-G.me.z)<.6&&Math.abs(a.y-G.me.y)<1.5}
function fpBodyEnd(){S.hu.hid=S.on.hid=0;if(FP.b){const[o,r]=FP.b;push12(o,...r);o.hid=1;FP.b=null}}
// 壁のむこうの相手は、画面の中にいても矢印で知らせる
function fpSees(o){const n=S.nav,m=G.me,f=m.f;if(o.f!=f)return false;const dx=o.x-m.x,dz=o.z-m.z,L=Math.hypot(dx,dz);for(let t=.3;t<L-.3;){const d=n.wd(m.x+dx/L*t,m.z+dz/L*t,f);if(d<.02)return false;t+=clamp(d,.12,2.9)}return true}
// ---- 切りかえ
function fpSet(v,quiet){if(G&&G.spec)return;save.fp=!!v;keep();for(const k of['tl','tr','bk',...(v?['l','r']:[])])key[k]=false;FP.tv=0;FP.bk=false;cam.cut=true;cam.pitch=v?0:.24;cam.shake=0;lastLook=clock;if(!v)fpUnlock();fpView();if(!quiet)say(v?'一人称視点':'いつもの視点',1.1)}
function fpView(){const on=!!save.fp,w=mode=='walk';$('hud').classList.toggle('fp',on);$('hud').classList.toggle('walk',w);$('bview').setAttribute('aria-pressed',on);$('vtp').setAttribute('aria-pressed',!on);$('vfp').setAttribute('aria-pressed',on);
 put('keys',(w?'歩く ':'走る ')+(on?`WASD　見まわす ${FP.no?'ドラッグ':'マウス'}か ←→　`:'WASD・矢印　見まわす ドラッグ　')+(w?'急ぐ Space　':'ダッシュ Space　突風 E　')+(on&&!w?'うしろ Q　':'')+'視点 V　地図 T　休けい P');put('bagain2',w?'はじめの場所にもどる':'はじめからやり直す')}
$('vtp').addEventListener('click',()=>fpSet(false,true));$('vfp').addEventListener('click',()=>fpSet(true,true));
$('bview').addEventListener('click',()=>{fpSet(!save.fp);$('bview').blur()});
{const b=$('bback');b.addEventListener('pointerdown',e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}key.bk=true});for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,()=>{key.bk=false});b.addEventListener('contextmenu',e=>e.preventDefault())}
function fpLook(dx,dy,k){cam.yaw-=dx*k;cam.pitch=clamp(cam.pitch+dy*k*.8,...fpPitch());lastLook=clock}
// ダッシュを押したまま指をすべらせても見まわせる
bd.addEventListener('pointerdown',e=>{if(fpOn())FP.dl={id:e.pointerId,x:e.clientX,y:e.clientY}});bd.addEventListener('pointermove',e=>{const d=FP.dl;if(!d||e.pointerId!=d.id||!fpOn())return;if(state=='play')fpLook(e.clientX-d.x,e.clientY-d.y,.0075);d.x=e.clientX;d.y=e.clientY});for(const t of['pointerup','pointercancel','lostpointercapture'])bd.addEventListener(t,()=>{FP.dl=null});
// ---- パソコン: 画面をクリックするとマウスだけで見まわせる。使えない所 (うめこみのページなど) では、ドラッグのまま
function fpLock(){if(touchy||FP.no||FP.lock||!fpOn()||!cv.requestPointerLock||!FP.ever&&navigator.userActivation&&!navigator.userActivation.isActive)return;try{const p=cv.requestPointerLock();if(p&&p.catch)p.catch(e=>{if(!FP.ever){FP.no=true;fpView()}})}catch(e){if(!FP.ever){FP.no=true;fpView()}}}
function fpUnlock(){if(!FP.lock)return;FP.own=true;try{document.exitPointerLock()}catch(e){}}
document.addEventListener('pointerlockchange',()=>{const v=document.pointerLockElement==cv,was=FP.lock;FP.lock=v;if(v){FP.own=false;FP.ever=true;lookP=null;if(state!='play'&&state!='count')fpUnlock()}else{if(was&&!FP.own&&(state=='play'||state=='count')){FP.esc=performance.now();pause()}FP.own=false}});
document.addEventListener('mousemove',e=>{if(FP.lock&&(state=='play'||state=='count')&&fpOn())fpLook(clamp(e.movementX||0,-250,250),clamp(e.movementY||0,-250,250),.0023)});
// ---- 散歩: 鬼も時間も単位もない。歩く場所をえらんで始める
const WALK=[{n:'噴水の前'},{n:'技術棟の前'},{n:'図書館の前'}];
function walkSpots(){const n=S.nav,at=(G,d,s)=>{const x=d.p[0]+d.n[0]*s,z=d.p[1]+d.n[1]*s;return[x,z,Math.atan2(-d.n[0],-d.n[1])]};
 WALK[0].at=[...START,Math.atan2(FX[0]-START[0],FX[1]-START[1])];
 [[1,G=>G.man],[2,G=>/図書館/.test(G.n)]].forEach(([i,f])=>{const B=IN.B.find(f);let b=null,bs=-1;for(const d of B?B.doors:[]){if(d.f)continue;for(const s of[7,6,5,4]){const p=at(B,d,s);if(n.bld(p[0],p[1])<0&&n.dist(p[0],p[1],0)>.8&&n.clear(p[0],p[1],d.p[0],d.p[1],.3,0)){const v=(d.w||1)+s*.05+(B.man&&Math.hypot(d.p[0]-TENT[0],d.p[1]-TENT[1])<2?9:0);if(v>bs){bs=v;b=p}break}}}WALK[i].at=b||WALK[0].at})}
const TENT=(()=>{const B=IN.B.find(G=>G.man);return B?rotA(-122.4,-152.6,B.a):[0,0]})();
function walkTitle(){const w=mode=='walk';$('bwalk').setAttribute('aria-pressed',w);show('lvrow',!w);show('sprow',w);for(let i=0;i<3;i++)$('p'+i).setAttribute('aria-pressed',i==FP.place);if(w)put('bestline','鬼も時間制限もなし。好きなだけ歩けます。');fpView()}
$('bwalk').addEventListener('click',()=>{mode='walk';best()});for(let i=0;i<3;i++)$('p'+i).addEventListener('click',()=>{FP.place=i;best()});
// begin() のさいごに呼ぶ。視点をそろえ、散歩なら秒読みなしで始める
function fpBegin(){FP.fall=0;FP.bk=false;FP.tv=0;FP.dl=null;FP.sy=9;if(fpOn())cam.pitch=0;fpView();fpLock();if(G.mode!='walk')return;if(!WALK[0].at)walkSpots();const[x,z,a]=WALK[FP.place].at,m=G.me;Object.assign(m,{x,z,f:0,vx:0,vz:0,yaw:a});S.nav.settle(m);cam.yaw=a;state='play';show('count',false);show('stick',true);say('自由に歩けます',1.8)}
// ゆっくり歩き、ダッシュで小走り。つかれない
function walkInput(i){if(G.mode!='walk')return i;G.me.sta=1;const k=i.dash?.78:.46;i.x*=k;i.z*=k;return i}
