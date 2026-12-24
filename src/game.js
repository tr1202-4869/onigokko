// ---------- 画面と操作 ----------
const cv=$('view'),mapC=$('map');const TAU=Math.PI*2;const angd=(a,b)=>{const d=(a-b)%TAU;return d>Math.PI?d-TAU:d<-Math.PI?d+TAU:d};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const touchy=navigator.maxTouchPoints>0&&matchMedia('(pointer:coarse)').matches;document.body.classList.toggle('pc',!touchy);
const snd=new Sound();
let save={best:{},mute:false};try{save={...save,...JSON.parse(localStorage.getItem('onigokko:save')||localStorage.getItem('gifu-oni')||'{}')};if(!save.best||typeof save.best!='object')save.best={}}catch(e){}
const keep=()=>{try{localStorage.setItem('onigokko:save',JSON.stringify(save));localStorage.removeItem('gifu-oni')}catch(e){}};
let gl=null,S=null,G=null,mode='run',level=1,state='load',dead=false;
const show=(id,v)=>{$(id).hidden=!v};
const txt={};const put=(id,s)=>{if(txt[id]!==s){txt[id]=s;$(id).textContent=s}};
function fail(m){dead=true;state='fail';show('load',true);show('loadbar',false);$('loadtext').textContent=m;show('breload',true)}
$('breload').addEventListener('click',()=>location.reload());

// ---------- 入力 ----------
const key={},inp={x:0,z:0,dash:false};let stick=null,lookP=null,lastLook=-9,dashB=false;const cam={yaw:Math.PI,pitch:.26,d:5.2,eye:[0,3,0],tgt:[0,1,0],fov:60,shake:0,cut:true};
const knob=(x,y)=>{$('knob').style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`};
const freeStick=()=>{stick=null;knob(0,0);const s=$('stick');s.classList.remove('free');s.style.left='';s.style.top=''};
cv.addEventListener('pointerdown',e=>{if(state!='play'&&state!='count')return;e.preventDefault();if(e.pointerType=='mouse')fpLock();if(FP.lock)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}
 if(e.pointerType!='mouse'&&e.clientX<innerWidth*.5&&!stick){stick={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};const s=$('stick');s.classList.add('free');s.style.left=e.clientX+'px';s.style.top=e.clientY+'px'}
 else if(!lookP)lookP={id:e.pointerId,x:e.clientX,y:e.clientY}});
cv.addEventListener('pointermove',e=>{if(stick&&e.pointerId==stick.id){let x=e.clientX-stick.x,y=e.clientY-stick.y;const l=Math.hypot(x,y),R=46;if(l>R){// 指が離れすぎたら、丸のほうがついてくる
   if(l>R*1.9){const k=(l-R*1.9)/l;stick.x+=x*k;stick.y+=y*k;const s=$('stick');s.style.left=stick.x+'px';s.style.top=stick.y+'px'}x*=R/l;y*=R/l}stick.dx=x/R;stick.dy=y/R;knob(x,y)}
 else if(lookP&&e.pointerId==lookP.id){const k=e.pointerType=='mouse'?.0048:.0075;cam.yaw-=(e.clientX-lookP.x)*k;cam.pitch=clamp(cam.pitch+(e.clientY-lookP.y)*k*(fpOn()?.8:.6),...fpPitch());lookP.x=e.clientX;lookP.y=e.clientY;lastLook=clock}});
const up=e=>{if(stick&&e.pointerId==stick.id)freeStick();if(lookP&&e.pointerId==lookP.id)lookP=null};for(const t of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(t,up);
cv.addEventListener('contextmenu',e=>e.preventDefault());for(const t of['gesturestart','dblclick'])document.addEventListener(t,e=>e.preventDefault());
const bd=$('bdash');bd.addEventListener('pointerdown',e=>{e.preventDefault();try{bd.setPointerCapture(e.pointerId)}catch(_){}dashB=true});for(const t of['pointerup','pointercancel','lostpointercapture'])bd.addEventListener(t,()=>{dashB=false});bd.addEventListener('contextmenu',e=>e.preventDefault());
const blow=()=>{if(state=='play'&&G&&mode!='walk'&&!G.blow()&&G.wind<=0)say('うちわがない')};
$('bwind').addEventListener('pointerdown',e=>{e.preventDefault();blow()});$('bwind').addEventListener('click',e=>{if(e.detail===0)blow()});$('bwind').addEventListener('contextmenu',e=>e.preventDefault());
const KM={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',Space:'j',ShiftLeft:'j',ShiftRight:'j'};
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||vsMenuOn&&!['KeyP','Escape','KeyM'].includes(e.code))return;const k=fpKey(e.code)||KM[e.code];if(state=='play'&&G.lift&&G.lift.me&&/^(Digit|Numpad)[1-7]$/.test(e.code)){liftGo(+e.code.slice(-1)-1);e.preventDefault()}else if(state=='play'||state=='count'){if(k){key[k]=true;e.preventDefault()}else if(e.code=='KeyE'||e.code=='KeyF'){if(!e.repeat)blow();e.preventDefault()}else if((e.code=='KeyP'||e.code=='Escape')&&!e.repeat){pause();e.preventDefault()}else if(e.code=='KeyM'&&!e.repeat)mute();else if(e.code=='KeyV'&&!e.repeat){fpSet(!save.fp);fpLock()}}
 else if(state=='pause'&&(e.code=='KeyP'||e.code=='Escape'&&performance.now()-FP.esc>400)&&!e.repeat){resume();e.preventDefault()}});
addEventListener('keyup',e=>{const k=KM[e.code],t=TURN[e.code];if(t)key[t]=false;if(k&&!(t&&fpOn()))key[k]=false});
const letGo=()=>{for(const k in key)key[k]=false;dashB=false;lookP=null;fpUnlock();if(stick)freeStick()};addEventListener('blur',letGo);
function readInput(){let x=0,y=0;if(stick){x=stick.dx;y=stick.dy;const l=Math.hypot(x,y);if(l<.16)x=y=0;else{const m=Math.min(1,(l-.16)/.6)/l;x*=m;y*=m}}x+=(key.r?1:0)-(key.l?1:0);y+=(key.d?1:0)-(key.u?1:0);const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}
 const s=Math.sin(cam.yaw),c=Math.cos(cam.yaw);inp.x=-y*s-x*c;inp.z=-y*c+x*s;inp.dash=dashB||!!key.j;return inp}

// ---------- 場面の切りかえ ----------
let clock=0,cnt=0,endT=0,sayT=0,atk=null;const parts=[];
function say(s,t=1.6){const e=$('say');e.textContent=s;e.classList.add('on');sayT=t}
const RC=['#2f7fd0','#4aa35a','#d9468f','#8a5bd1','#e0b02a','#20a3a0','#f3f1ea','#c9622b'].map(lin),MEC=lin('#e8541e'),OC=[lin('#c8281e'),lin('#2c62b8'),lin('#3d8a3f'),lin('#7a3fa0'),lin('#c9861c')];
function menu(){bigMap(false);vsLeave();state='title';if(G&&!G.vs)mode=G.mode;G=null;letGo();show('hud',false);show('pause',false);show('result',false);show('title',true);attract();best()}
function best(){const b=save.best[bkey(mode,level,mode=='walk'?'':ruleSel,mode=='walk'?TIME:timeSel)];put('bestline',b?(ruleSel&&mode!='walk'?`最高記録　${b.g}`+(b.c==null?`　${b.u}単位`:`　${b.c}人${b.left?`　残り${b.left}秒`:''}`):mode=='run'?(b.g=='不可'?`いちばん長く逃げた時間　${b.s}秒`:`最高記録　${b.g}　${b.u}単位`):`最高記録　${b.g}　${b.c}人${b.left?`　残り${b.left}秒`:''}`):'まだ記録はありません');
 $('brun').setAttribute('aria-pressed',mode=='run');$('boni').setAttribute('aria-pressed',mode=='oni');for(let i=0;i<3;i++)$('b'+i).setAttribute('aria-pressed',i==level);walkTitle();misView();ruleView()}
$('brun').addEventListener('click',()=>{mode='run';best()});$('boni').addEventListener('click',()=>{mode='oni';best()});for(let i=0;i<3;i++)$('b'+i).addEventListener('click',()=>{level=i;best()});
function begin(e,g){if(!g&&vsAgain())return;snd.start();letGo();if(!g&&G&&!G.vs)mode=G.mode;/* 代わり鬼では、遊んでいる間に mode が変わる */G=g||(mode=='walk'?new Game(S.nav,mode,level):new Game(S.nav,mode,level,Math.random,ruleSel,timeSel));phCast();parts.length=0;state='count';cnt=3.2;endT=goT=danger=0;cam.yaw=G.me?G.me.yaw:Math.PI;cam.pitch=.24;cam.cut=true;lastLook=-9;coinK=0;lastN=null;
 for(const id of['title','pause','result'])show(id,false);show('hud',true);show('count',true);show('bwind',true);txt.count=null;$('say').classList.remove('on');cv.focus({preventScroll:true});if(document.activeElement&&document.activeElement!=cv)document.activeElement.blur();fpBegin();hud(0)}
for(const id of['bstart','bagain','bagain2'])$(id).addEventListener('click',begin);for(const id of['btitle','bquit'])$(id).addEventListener('click',()=>{snd.start();menu()});
let before='play';function pause(){if(state!='play'&&state!='count')return;bigMap(false);if(G.vs){if(vsMenuOn&&performance.now()-FP.esc<400)return;if(!document.hidden)vsMenu(!vsMenuOn);else if(!G.spec)vsMenu(true);return}before=state;state='pause';letGo();show('pause',true);$('bresume').focus()}
function resume(){if(state!='pause')return;snd.start();state=before;show('pause',false);$('bresume').blur();last=0;fpLock()}
$('bpause').addEventListener('click',pause);$('bresume').addEventListener('click',resume);document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();if(snd.c)snd.c.suspend().catch(()=>{})}else if(snd.c)snd.c.resume().catch(()=>{})});
function mute(){save.mute=!save.mute;keep();snd.start();snd.setMute(save.mute);muteView()}
function muteView(){const b=$('bmute');b.setAttribute('aria-pressed',save.mute);b.setAttribute('aria-label',save.mute?'音を出す':'音を消す');$('wave').setAttribute('d',save.mute?'M16 9l5 6M21 9l-5 6':'M17 9q2 3 0 6')}
snd.mute=save.mute;muteView();$('bmute').addEventListener('click',mute);
function finish(){bigMap(false);if(G.vs){vsFinish();return}state='end';mode=G.mode;letGo();show('hud',false);const g=G.grade(),w=G.over.win,run=mode=='run'||G.rule=='swap',id=bkey(mode,level,G.rule,G.time),hh=G.time/TIME,o=save.best[id],R=['不可','可','良','優','秀'];const sec=Math.min(G.time,Math.round(G.t)),left=Math.floor(G.left);const rec=run?{g,u:w?G.units:0,s:sec}:{g,c:G.rule?G.frozen().length:G.caught,left};
 const sc=r=>r?R.indexOf(r.g)*1e4+(run?(r.u||0)*10+(r.s||0)/100:r.c*200+(r.left||0)):-1,nw=sc(rec)>sc(o);if(nw){save.best[id]=rec;keep()}
 $('stamp').textContent=g;$('stamp').classList.toggle('long',g.length>1);$('stamp').classList.remove('hit');void $('stamp').offsetWidth;$('stamp').classList.add('hit');
 $('verdict').textContent=G.rule?ruleVerdict(G,w):run?(w?tspan(G.time)+'、逃げきった':'鬼につかまった'):(w?'全員つかまえた':'時間切れ');
 const left2=G.A.filter(a=>a.kind=='run'&&!a.me&&!a.conv).length,lvn=LEVELS[level].n+(G.time!=TIME?'　'+tname(G.time):''),rows=G.rule?ruleRows(G,sec,left):run?[['生きのびた時間',sec+' 秒'],['集めた単位',G.units+' 単位'],['逃げている仲間',left2+' 人'],...(misOn()?[['ミッション',MIS.done+' 回成功']]:[]),['むずかしさ',lvn]]:[['つかまえた人数',G.caught+' / 8 人'],['自分でつかまえた',(G.mine||0)+' 人'],['残り時間',left+' 秒'],['むずかしさ',lvn]];
 const dl=$('rows');dl.textContent='';for(const[a,b]of rows){const t=document.createElement('dt'),d=document.createElement('dd');t.textContent=a;d.textContent=b;dl.append(t,d)}
 const need=run?(w?(g=='秀'?'これ以上ない成績です。鬼むずにも挑戦できます。':`あと${Math.ceil({'可':20,'良':40,'優':60}[g]*Math.min(1.5,hh))-G.units}単位でひとつ上の成績です。`):G.rule?ruleHint(G):(G.wind>0?'突風がまだ残っていました。囲まれたら早めに使うと逃げられます。':'建物の角を曲がると、鬼は見失いやすくなります。')):(w?`残り${40*hh}秒より早く終えると秀です。`:G.rule?ruleHint(G):'つかまえた学生と、はさみうちにすると早くつかまります。');$('rnote').textContent=(nw&&g!='不可'?'最高記録です。':'')+need;
 show('result',true);snd.stamp();$('bagain').focus()}

// ---------- けむりなどの粒 ----------
function puff(x,y,z,n,o={}){for(let i=0;i<n&&parts.length<250;i++){const a=Math.random()*TAU,s=(o.s||1)*(.4+Math.random());parts.push({x,y:y+Math.random()*(o.h||.2),z,vx:Math.cos(a)*s+(o.vx||0),vy:(o.up||.5)*Math.random(),vz:Math.sin(a)*s+(o.vz||0),t:0,m:(o.m||.6)*(.6+.6*Math.random()),r:(o.r||.3)*(.7+.6*Math.random()),g:o.g??1,c:o.c||[.62,.56,.48],a:o.a||.5})}}
function drawParts(dt){const P=S.parts;P.i=0;for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt;if(p.t>=p.m){parts[i]=parts[parts.length-1];parts.pop();continue}const k=p.t/p.m;p.x+=p.vx*dt;p.y=Math.max(.05,p.y+p.vy*dt);p.z+=p.vz*dt;p.vx*=1-2*dt;p.vz*=1-2*dt;if(P.i<P.max-20&&!(fpOn()&&Math.hypot(p.x-G.me.x,p.z-G.me.z)<1.1))P.d.set([p.x,p.y,p.z,p.r*(1+p.g*k),...p.c,p.a*(1-k)],P.i++*8)}
 // 噴水のしぶき。池のふちの内がわから、まん中へ向けて低く上がる12本
 const e=cam.eye;if(e&&Math.hypot(FX[0]-e[0],FX[1]-e[2])<80)for(let i=0;i<72&&P.i<P.max-6;i++){const u=(wT*1.05+i/6+(i%12)*.37)%1,t=u*.96,a=(i%12)/12*TAU+.2,r=3.6-1.1*t;P.d.set([FX[0]+Math.cos(a)*r,.08+4.6*t-4.8*t*t,FX[1]+Math.sin(a)*r,.05+.09*u,.80,.88,.92,.6*(1-u*.5)],P.i++*8)}}
const inB=(x,z,f)=>S&&S.nav.bld(x,z,f)>=0;

// ---------- 人と鬼を並べる ----------
const push12=(o,...a)=>{if(o.i<o.max)o.d.set(a,o.i++*12)};
function drawActor(a,t){if(a.ice&&G.rule=='ice'){if(a.iph==null)a.iph=a.ph;a.ph=a.iph;iceFog(a)}else a.iph=null;const run=clamp((a.v||0)/7,0,1.15);let fall=0,ch=a.reach||0;
 if(a.conv>0)fall=ss(1.7,1.45,a.conv)*(1-ss(.35,.05,a.conv));if(a.stun>0)fall=Math.max(fall,Math.min(1,a.stun*2.4)*(a.fallT=Math.min(1,(a.fallT||0)+.12)));else a.fallT=0;if(a.cheer)ch=-1;if(a.down)fall=1;
 const o=a.kind=='oni'?S.on:S.hu;const c=a.kind=='oni'?G&&G.rule=='jail'?COPC:(a.me||a.pid!=null?OC[0]:OC[a.c%5]):a.ice&&G.rule=='ice'?ICEC:a.slot!=null?VCL[a.slot]:(a.me?MEC:RC[a.c%8]);const s=a.kind=='oni'?(a.me?1.02:1.14)*(a.grow?1-.5*a.grow:1):.97+((a.id||0)*37%10)*.008;const r=[a.x,a.y||0,a.z,a.yaw,a.ph,run*(1-fall),ch*(1-fall),fall,...c,s+(inB(a.x,a.z,a.f)?10:0)];if(!phActor(a,r)&&!fpBody(o,a,r))push12(o,...r)}
function actors(dt){S.ph.list.length=0;S.hu.i=S.on.i=S.co.i=S.fa.i=0;if(G){for(const a of G.A){if(a.grow)a.grow=Math.max(0,a.grow-dt*2.5);if(!(a.safe>0&&!calm&&clock*7%1<.35))drawActor(a)}fpBodyEnd();
  const near=[];for(const c of G.coins)if(c.on&&S.co.i<S.co.max)S.co.d.set([c.x,c.y+.85+Math.sin(clock*2.4+c.x)*.08,c.z,clock*2.2+c.z,1,0,0,c.in??(c.in=inB(c.x,c.z,c.f)?1:0)],S.co.i++*8);
  for(const f of G.fans)if(f.on){const h=inB(f.x,f.z,f.f);S.fa.d.set([f.x,f.y+1.15+Math.sin(clock*2+f.x)*.1,f.z,clock*1.6,1.05,0,0,h?1:0],S.fa.i++*8);if(!h&&S.parts.i<S.parts.max)S.parts.d.set([f.x,0,f.z,.75,1,.55,.30,1.55],S.parts.i++*8)}}
 else if(atk){for(const a of atk.A)drawActor(a);fpBodyEnd()}}

// ---------- タイトルの後ろで走る人たち ----------
function attract(){const y=0;atk={A:[{kind:'run',me:true,c:0,id:0,yaw:Math.PI},{kind:'oni',c:0,id:1,reach:1},{kind:'oni',c:1,id:2,reach:.6},{kind:'run',c:1,id:3}].map((a,i)=>({ph:i,yaw:Math.PI,v:0,f:0,y,x:START[0]+[0,2,4,-1][i],z:START[1]+[0,3,6,2][i],...a})),P:[],i:0,T:[]};cam.cut=true;cam.ay=null;phCast()}
const TOUR=[[-60,78],[-45,112],[-20,100],[24,94],[45,70],[26,33],[56,74],[0,95],[-75,75],[-80,30],[-36,62],[20,60]];
function attractStep(dt){const n=S.nav,a=atk,T=a.T;const me=a.A[0];if(!a.P.length){const t=TOUR[a.i++%TOUR.length];const p=n.path(me.x,me.z,me.f,...t,0);a.P=p?p.slice(1):[]}
 while(a.P.length>1&&a.P[0][2]==me.f&&(Math.hypot(a.P[0][0]-me.x,a.P[0][1]-me.z)<1.2||a.P[1][2]==me.f&&n.clear(me.x,me.z,a.P[1][0],a.P[1][1],.6,me.f)))a.P.shift();if(a.P.length&&Math.hypot(a.P[0][0]-me.x,a.P[0][1]-me.z)<1.2)a.P.shift();
 const go=(o,x,z,sp)=>{const d=Math.hypot(x-o.x,z-o.z)||1,y=Math.atan2(x-o.x,z-o.z);o.yaw+=angd(y,o.yaw)*Math.min(1,dt*5);o.v+=(sp-o.v)*Math.min(1,dt*4);const k=Math.min(o.v*dt,d);o.x+=Math.sin(o.yaw)*k;o.z+=Math.cos(o.yaw)*k;n.push(o,.45);n.settle(o);o.ph+=o.v*dt*(o.kind=='oni'?1.15:1.42)};
 if(a.P.length)go(me,a.P[0][0],a.P[0][1],7);if(!T.length||Math.hypot(T[0][0]-me.x,T[0][1]-me.z)>.35){T.unshift([me.x,me.z,me.f]);if(T.length>40)T.pop()}
 // うしろの人たちは、先頭の足あとを追う
 a.A.forEach((o,i)=>{if(!i)return;const b=[0,3.2,5.4,1.7][i],c=[0,.9,-1.2,-1.3][i];let q=0,k=0;while(k+1<T.length&&q<b){q+=Math.hypot(T[k+1][0]-T[k][0],T[k+1][1]-T[k][1]);k++}const p=T[k],e=T[Math.max(0,k-2)],l=Math.hypot(e[0]-p[0],e[1]-p[1])||1,ux=(e[0]-p[0])/l,uz=(e[1]-p[1])/l;let x=p[0],z=p[1];if(n.clear(x,z,x+uz*c,z-ux*c,.5,p[2])){x+=uz*c;z-=ux*c}
  const d=Math.hypot(x-o.x,z-o.z);if(d>14||p[2]!=o.f&&d>3){o.x=x;o.z=z;o.f=p[2];o.y=n.y(x,z,p[2]);n.settle(o);return}const s=(x-o.x)*ux+(z-o.z)*uz;go(o,x+ux*3,z+uz*3,clamp(7+s*1.4,3.5,11))});
 const s=Math.sin(me.yaw),c=Math.cos(me.yaw),p=innerHeight>innerWidth;const w=me.yaw+(calm?.5:.5*Math.sin(clock*.13)+.12);cam.ay=cam.ay==null?w:cam.ay+angd(w,cam.ay)*Math.min(1,dt*1.3);const D=p?7.6:7,ux=Math.sin(cam.ay),uz=Math.cos(cam.ay);const sh=p?0:2.1;const f=[uz*sh,-ux*sh];let F=D;for(let t=.5;t<=D;t+=.25)if(n.wd(me.x+ux*t,me.z+uz*t,me.f)<.45){F=Math.max(1.2,t-.3);break}
 a.D=cam.cut||!a.D||F<a.D?F:mix(a.D,F,Math.min(1,dt*2));const e=[me.x+ux*a.D,me.y+1.25+(1-ss(2,5,a.D))*.7,me.z+uz*a.D];cam.eye=e;cam.tgt=[me.x-s*1.2+f[0],me.y+(p?.85:1.5),me.z-c*1.2+f[1]];cam.fov=p?56:46;lens(me.f)}
// 建物の中では近くまで映す
function lens(f){const b=S.nav.bld(cam.eye[0],cam.eye[2],f);cam.b=b;cam.near=b>=0?.09:.3;cam.in=b>=0}

// ---------- カメラ ----------
function camera(dt){if(fpOn()){fpCamera(dt);return}const m=G.me,n=S.nav;const port=innerHeight>innerWidth;const v=Math.hypot(m.vx,m.vz);
 if(state=='play'&&v>1.5&&clock-lastLook>.9&&!lookP){const d=angd(Math.atan2(m.vx,m.vz),cam.yaw);const k=Math.abs(d)>2.5?.25:1;cam.yaw+=Math.sin(clamp(d,-1.57,1.57))*k*(stick||touchy?1.9:1.7)*(1+.6*(cam.ik||0))*dt*Math.min(1,v/7);cam.pitch+=(.24-cam.pitch)*Math.min(1,dt*.8)}
 if(state=='over'&&G.over.by){cam.yaw+=angd(Math.atan2(G.over.by.x-m.x,G.over.by.z-m.z)+.5,cam.yaw)*Math.min(1,dt*3);cam.pitch+=(.12-cam.pitch)*Math.min(1,dt*3)}
 const ins=n.bld(m.x,m.z,m.f)>=0,f0=m.f,by=cam.cut||cam.by==null||m.lift?m.y:mix(cam.by,m.y,Math.min(1,dt*12));cam.by=by;cam.ik=cam.cut||cam.ik==null?+ins:mix(cam.ik,+ins,Math.min(1,dt*4));const ik=cam.ik,gap=mix(.32,.2,ik);
 let D=mix(port?6:5.2,port?3.7:3.4,ik)*(G.spec?mix(1.6,1.1,ik):1)*(state=='over'?.8:1);const s=Math.sin(cam.yaw),c=Math.cos(cam.yaw),pit=mix(cam.pitch,Math.min(cam.pitch,.5)*.7,ik),cp=Math.cos(pit),sp=Math.sin(pit);let free=D;for(let t=.3;t<=D;t+=.15)if(n.wd(m.x-s*cp*t,m.z-c*cp*t,f0)<gap){free=Math.max(.5,t-.15);break}
 // カメラが通りぬけてよい戸は1つまで。ろうかの向かいの戸口に入って、画面が壁だけになるのを防ぐ
 {const T=[];for(const d of S.leaves)if(d.f==f0){const k=-(s*d.n[0]+c*d.n[1])*cp;if(Math.abs(k)<.2)continue;const x=d.x-m.x,z=d.z-m.z,t=(x*d.n[0]+z*d.n[1])/k;if(t>.05&&t<free+.4&&Math.hypot(x+s*cp*t,z+c*cp*t)<d.l.w/2+.3)T.push(t)}if(T.length>1){const a=Math.min(...T);for(const t of T)if(t>a+.8)free=Math.min(free,Math.max(.5,t-.45))}}
 // 中で壁に近づきすぎたら、うしろが広い向きへ少しずつ回す
 if(ins&&state=='play'&&free<1.9&&!lookP&&clock-lastLook>.9&&!n.stair(m.x,m.z)){const len=a=>{const S=Math.sin(cam.yaw+a),C=Math.cos(cam.yaw+a);let t=.3;while(t<2.6&&n.wd(m.x-S*t,m.z-C*t,f0)>=gap)t+=.2;return t};let q=0,b=free+.5;for(const a of[.4,-.4,.8,-.8,1.2,-1.2]){const l=len(a)-Math.abs(a)*.4;if(l>b){b=l;q=Math.sign(a)}}cam.tw=mix(cam.tw||0,q*1.9,Math.min(1,dt*6))}else cam.tw=(cam.tw||0)*Math.exp(-dt*6);cam.yaw+=cam.tw*dt;
 cam.d=cam.cut?free:free<cam.d?mix(cam.d,free,Math.min(1,dt*16)):mix(cam.d,free,Math.min(1,dt*3));D=cam.d;const near=1-ss(1,mix(4,2.4,ik),D);const bx=cam.cut||cam.bx==null?m.x:mix(cam.bx,m.x,Math.min(1,dt*mix(22,90,ik))),bz=cam.cut||cam.bz==null?m.z:mix(cam.bz,m.z,Math.min(1,dt*mix(22,90,ik)));cam.bx=bx;cam.bz=bz;
 cam.shake*=Math.exp(-dt*4);const q=calm?0:cam.shake,sx=Math.sin(clock*47)*q*.12,sy=Math.sin(clock*61)*q*.10;
 const e=cam.eye=[bx-s*cp*D+sx,0,bz-c*cp*D];for(let k=0;k<12&&n.wd(e[0],e[2],f0)<gap-.05;k++){e[0]=mix(e[0],m.x,.2);e[2]=mix(e[2],m.z,.2)}
 const evIn=G.lift&&G.lift.me;if(evIn){/* エレベーターの中では、箱の中から写す */const p=G.lift.loc({x:e[0],z:e[2]}),r=G.lift.E.r;p[0]=clamp(p[0],r[0]+.3,m.lift?r[2]-.3:r[2]+2);p[1]=clamp(p[1],r[1]+.3,r[3]-.3);const q=rotA(p[0],p[1],G.lift.E.a);e[0]=q[0];e[2]=q[1]}
 // 高さ: 階段ではカメラの足もとの高さも見て、床と天井のあいだに入れる
 const st=n.stair(m.x,m.z,m.y),es=n.stair(e[0],e[2],by);let ey=by+1.45+near*mix(.9,.55,ik)+sp*D+sy;const fl=st||es?Math.min(by,n.y(e[0],e[2],f0)):by;if(st&&es)ey=Math.max(ey,n.y(e[0],e[2],f0)+1.3);const kb=n.bld(e[0],e[2],f0),oh=f0?0:n.ov(m.x,m.z)||n.ov(e[0],e[2]),kc=kb>=0?IN.cellAt(kb,e[0],e[2],f0):null,top=m.lift||evIn?m.y+2.33:es?(IN.B[kb]&&IN.B[kb].nf>2?f0*FH+2.9:FH*2-.45):f0*FH+Math.min(CH,kc?kc.top:CH)-.2;e[1]=clamp(ey,Math.max(fl,0)+.45,ins||kb>=0?top:oh?oh-.3:99);
 // 戸ごしに写すときは、戸の上の壁にかくれないようにカメラを下げる
 {const h=e[1]-by;let cp=h;const x=e[0]-m.x,z=e[2]-m.z,l=x*x+z*z;if(l>.04)for(const d of S.leaves)if(d.f==f0){const q=((d.x-m.x)*x+(d.z-m.z)*z)/l;if(q>.12&&q<1&&Math.hypot(m.x+x*q-d.x,m.z+z*q-d.z)<.75)cp=Math.min(cp,1.2+.6/q)}cam.dr=cam.cut||cam.dr==null?h-cp:mix(cam.dr,h-cp,Math.min(1,dt*9));e[1]-=cam.dr}
 cam.tgt=[bx+s*2.2+sx,by+1.45+sy-(port?.25:.1),bz+c*2.2];lens(f0);
 const f=(port?70:60)+(calm?0:(m.dash?5:0)+G.gust*7);cam.fov=cam.cut?f:mix(cam.fov,f,Math.min(1,dt*7))}

// ---------- 地図・矢印・数字 ----------
const base=document.createElement('canvas'),BS=2.2;
const FLP=[];
function mapBase(){base.width=Math.round(GW*GS*BS);base.height=Math.round(GH*GS*BS);const g=base.getContext('2d'),q=(P)=>{g.beginPath();P.forEach(([x,z],i)=>g[i?'lineTo':'moveTo']((x-GX0)*BS,(z-GZ0)*BS));g.closePath()};
 const{A,B,C}=S.maps,w=base.width,h=base.height,im=g.createImageData(w,h),px=im.data,hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),K={w:hex('#5fa9c4'),r:hex('#8c9490'),b:hex('#b9694f'),p:hex('#d9cfb4'),t:hex('#5a8f86'),d:hex('#356148'),g:hex('#5b8f5c'),s:hex('#b3a98f'),o:hex('#17463a')};const E=YARD.map((a,i)=>[a,YARD[(i+1)%YARD.length]]);
 for(let j=0;j<h;j++){const z=GZ0+j/BS,xs=[];for(const[a,b]of E)if(a[1]>z!=b[1]>z)xs.push(a[0]+(z-a[1])*(b[0]-a[0])/(b[1]-a[1]));xs.sort((a,b)=>a-b);let v=0;for(let i=0;i<w;i++){const x=GX0+i/BS;while(v<xs.length&&xs[v]<x)v++;const k=(clamp((z+512)*2|0,0,NT-1)*NT+clamp((x+512)*2|0,0,NT-1))*4,c=v%2==0?K.o:A[k+2]>127?K.w:C[k+3]>127?K.t:C[k]>127?K.b:C[k+1]>127||B[k]>127?K.p:A[k]>127?K.r:C[k+2]>127?K.d:A[k+1]>127?K.g:K.s,o=(j*w+i)*4;px[o]=c[0];px[o+1]=c[1];px[o+2]=c[2];px[o+3]=255}}g.putImageData(im,0,0);
 g.fillStyle='#f3ecd9';g.strokeStyle='#6d5f49';g.lineWidth=1.2;for(const P of[...D.b,...D.o].map(b=>b[4]).concat(IN.B.flatMap(G=>G.poly))){q(P);g.fill();g.stroke()}g.fillStyle='#5fa9c4';g.beginPath();g.arc((FX[0]-GX0)*BS,(FX[1]-GZ0)*BS,5*BS,0,TAU);g.fill();g.stroke();g.fillStyle='#e8541e';for(const G of IN.B)for(const d of G.doors)if(!d.f){g.beginPath();g.arc((d.m[0]-GX0)*BS,(d.m[1]-GZ0)*BS,2.6,0,TAU);g.fill()}g.strokeStyle='#f6b91e';g.lineWidth=4;q(YARD);g.stroke();
 // 建物の中の図: 階ごとの壁と階段
 IN.B.forEach((G,b)=>{FLP[b]=G.lines.map((L,f)=>{const p=new Path2D();for(const[a,c]of L){p.moveTo(a[0]-GX0,a[1]-GZ0);p.lineTo(c[0]-GX0,c[1]-GZ0)}const t=new Path2D();for(const s of G.segs||[])for(let k=.5;k<s.L;k+=1){const x=s.o[0]+s.u[0]*k-GX0,z=s.o[1]+s.u[1]*k-GZ0,X=-s.u[1]*s.hw,Z=s.u[0]*s.hw;t.moveTo(x-X,z-Z);t.lineTo(x+X,z+Z)}const o=new Path2D();for(const P of G.poly)P.forEach(([x,z],i)=>o[i?'lineTo':'moveTo'](x-GX0,z-GZ0));return{p,t,o}})})}
let mq=0,mz=62;function minimap(){const R=112,dp=Math.min(2,devicePixelRatio||1),W=R*dp;if(mapC.width!=W){mapC.width=mapC.height=W}const g=mapC.getContext('2d'),m=G.me,b=S.nav.bld(m.x,m.z,m.f);mz+=((b>=0?30:62)-mz)*.12;const z=W/2/mz,u=mz/62;g.setTransform(1,0,0,1,0,0);g.fillStyle='#17463a';g.fillRect(0,0,W,W);g.translate(W/2,W*.58);g.rotate(cam.yaw+Math.PI);g.scale(z,z);
 g.drawImage(base,GX0-m.x,GZ0-m.z,base.width/BS,base.height/BS);if(b>=0){const q=FLP[b][m.f]||FLP[b][0];g.save();g.translate(GX0-m.x,GZ0-m.z);g.fillStyle='#fffaf0';g.fill(q.o);g.strokeStyle='#e0941a';g.lineWidth=.45;g.stroke(q.t);g.strokeStyle='#4a4033';g.lineWidth=.5;g.stroke(q.p);g.restore()}
 const dot=(o,r,c)=>{g.globalAlpha=o.f==m.f?1:.4;g.fillStyle=c;g.beginPath();g.arc(o.x-m.x,o.z-m.z,r*u,0,TAU);g.fill();g.globalAlpha=1};for(const c of G.coins)if(c.on)dot(c,1.6,b>=0?'#d99a00':'#ffd23a');for(const f of G.fans)if(f.on){dot(f,3.6,'#fff');dot(f,2.5,'#d3301c')}
 if(G.rule=='jail')jailMark(g,m,u);const hide=m.kind=='run',al=hide?pingA():0;if(al>0)for(const o of PING.L){g.globalAlpha=al;g.fillStyle='#1d1a16';g.beginPath();g.arc(o.x-m.x,o.z-m.z,5*u,0,TAU);g.fill();g.fillStyle='#ff3b1f';g.beginPath();g.arc(o.x-m.x,o.z-m.z,3.9*u,0,TAU);g.fill();g.globalAlpha=1}{const p=misGoal();if(p){const dx=p[0]-m.x,dz=p[1]-m.z,l=Math.hypot(dx,dz),k=Math.min(1,mz*.72/l);g.strokeStyle='#fff';g.lineWidth=3.4*u;g.beginPath();g.arc(dx*k,dz*k,5*u,0,TAU);g.stroke();g.strokeStyle=MIS.go.have?'#1f9a5a':'#e08a00';g.lineWidth=2*u;g.stroke()}}
 for(const a of G.A){if(a.me||hide&&a.kind=='oni')continue;if(G.rule=='jail'&&a.ice)continue;if(!G.can(m,a)){dot(a,3.6,'#1d1a16');dot(a,2.7,'#8d948f');continue}if(a.kind=='oni'){dot(a,4.6,'#1d1a16');dot(a,3.6,'#ff9a3a')}else if(a.ice){dot(a,4.8,'#1a4fa0');dot(a,3.4,'#eafaff')}else{dot(a,3.6,'#1d1a16');dot(a,2.7,'#7fd0ff')}}
 g.setTransform(dp,0,0,dp,W/2,W*.58);g.fillStyle='#fff';g.strokeStyle='#1d1a16';g.lineWidth=1.5;g.rotate(-angd(m.yaw,cam.yaw));g.beginPath();g.moveTo(0,-8);g.lineTo(5.5,6);g.lineTo(0,3);g.lineTo(-5.5,6);g.closePath();g.fill();g.stroke()}
// いまいる場所の名前
const HERE={stairs:'階段'};function placeName(m){const n=S.nav,b=n.bld(m.x,m.z,m.f);if(b<0){const a=areaAt(m.x,m.z);return a?a+' のあたり':''}const G=IN.B[b],sr=n.stair(m.x,m.z,m.y),k=sr?null:IN.cellAt(b,m.x,m.z,m.f);let r=sr?'階段':k?(k.n||TN[k.t]||''):'';r=r.replace(/^[12]階 ?/,'');return(k&&G.b.tw&&G.b.tw(k)?'地域科学部':G.n)+' '+(G.nf>1?(m.f+1)+'階 ':'')+r}
const AR=[];for(let i=0;i<5;i++){const e=document.createElement('div');e.className='arrow';e.innerHTML='<svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="15" fill="#d3301c" stroke="#fff" stroke-width="2.5"/><path d="M23 -1l7 9h-14z" fill="#fff"/></svg>';const b=document.createElement('b');e.append(b);$('arrows').append(e);AR.push({e,b,s:e.firstChild||e,on:0,t:''})}
function arrows(){const m=G.me,W=innerWidth,H=innerHeight;const D=l=>l.filter(a=>!a.me).map(a=>({a,d:Math.hypot(a.x-m.x,a.z-m.z)+Math.abs((a.y||0)-m.y)*2})).sort((p,q)=>p.d-q.d);const L=G.team()&&mode=='run'?iceArrows(m,D):(mode=='walk'?[]:mode=='run'?G.onis():G.runners()).filter(a=>!a.me&&G.can(m,a)).map(a=>({a,d:Math.hypot(a.x-m.x,a.z-m.z)+Math.abs((a.y||0)-m.y)*2})).filter(o=>mode=='oni'||o.d<55).sort((p,q)=>p.d-q.d).slice(0,mode=='oni'?2:5);const M=S.VP;
 AR.forEach((r,i)=>{const o=L[i];let on=0;if(o&&M){const x=o.a.x,y=(o.a.y||0)+1.1,z=o.a.z,w=M[3]*x+M[7]*y+M[11]*z+M[15],X=(M[0]*x+M[4]*y+M[8]*z+M[12])/w,Y=(M[1]*x+M[5]*y+M[9]*z+M[13])/w;if(!(w>0&&Math.abs(X)<.96&&Math.abs(Y)<.98)||mode=='oni'&&o.d>40||fpOn()&&o.d<35&&!fpSees(o.a)){const a=angd(fpOn()?fpYaw():cam.yaw,Math.atan2(x-m.x,z-m.z)),sx=Math.sin(a),sy=-Math.cos(a),rx=W/2-34,ry=H*.30,k=1/Math.max(Math.abs(sx)/rx,Math.abs(sy)/ry),px=W/2+sx*k,py=H*.47+sy*k;on=1;if(r.ic!=!!o.a.ice){r.ic=!!o.a.ice;r.e.classList.toggle('ice',r.ic)}r.e.style.transform=`translate(${px.toFixed(0)}px,${py.toFixed(0)}px)`;const dg=(Math.atan2(sx,-sy)*57.3).toFixed(0);if(r.dg!=dg){r.dg=dg;r.s.style.transform=`rotate(${dg}deg)`}const t=Math.round(o.d)+(o.a.f>m.f?'上':o.a.f<m.f?'下':'');if(r.t!=t){r.t=t;r.b.textContent=t}}}if(on!=r.on){r.on=on;r.e.style.opacity=on}})}
// エレベーターの行き先ボタン: 乗っているあいだだけ出す
const LIFT0=IN.EV.map(E=>({E,y:0,f:0,to:null,door:0}));let lfS='';function liftGo(f){if(G&&G.lift&&G.lift.me&&G.lift.go(f))snd.tick()}
function liftHud(){const L=G.lift,on=!!(L&&L.me&&state=='play'&&!bigOn),s=on?L.E.nf+':'+L.f+'/'+L.to:'';if(s==lfS)return;lfS=s;show('lift',on);if(on)for(let i=0;i<7;i++){const b=$('lf'+i);b.hidden=i>=L.E.nf;b.classList.toggle('on',L.to==i);b.classList.toggle('here',L.to==null&&L.f==i)}}
for(let i=0;i<7;i++)$('lf'+i).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();liftGo(i)}),$('lf'+i).addEventListener('click',e=>{if(!e.detail)liftGo(i)});
let lastN=null,plT=0,danger=0,coinK=0;
function hud(dt){if(G.spec){vsWatchHud(dt);return}const g=G,left=Math.ceil(g.left);put('time',String(left));$('time').classList.toggle('last',left<=20);$('hud').classList.toggle('iced',!!g.me.ice&&g.rule=='ice');const sc=g.rule?ruleScore(g):g.vs?`${mode=='run'?'逃げる':'鬼'}　${g.units}単位`:mode=='run'?g.units+' 単位':`あと ${g.A.filter(a=>a.kind=='run').length} 人`;put('score',sc);plT-=dt;if(plT<=0){plT=.4;put('place',placeName(g.me))}
 put('windn','あと'+g.wind);if($('bwind').disabled!=(g.wind<=0))$('bwind').disabled=g.wind<=0;const st=g.me.sta.toFixed(2);if(txt.sta!=st){txt.sta=st;$('bdash').style.setProperty('--sta',st)}$('bdash').classList.toggle('tired',!!g.me.tired);$('bdash').classList.toggle('on',!!g.me.dash);
 let nd=99;if(mode=='run'&&!g.me.ice)for(const o of g.onis())if(!(o.stun>0))nd=Math.min(nd,Math.hypot(o.x-g.me.x,o.z-g.me.z)+(o.f!=g.me.f?9:0));danger+=((state=='play'?1-ss(4,20,nd):0)-danger)*Math.min(1,dt*5);const dv=(danger*(calm?.6:.62+.3*Math.sin(clock*9))).toFixed(2);if(txt.dv!=dv){txt.dv=dv;$('danger').style.opacity=dv}
 liftHud();if(mq++%3==0)minimap();arrows();extraHud();if(g.vs)vsHud()}

// ---------- 出来事 ----------
function events(){for(const e of G.ev){const k=e[0];if(k=='vs')vsEvent(e);
  else if(G.rule&&!G.vs&&ruleEvent(e));
  else if(k=='coin'){snd.coin(coinK++);puff(e[1].x,e[1].y+.9,e[1].z,7,{s:2.2,up:2.4,m:.45,r:.10,c:[1,.78,.22],a:.95,g:0})}
  else if(k=='fan'){snd.fan();say('うちわを拾った');puff(e[1].x,e[1].y+1,e[1].z,12,{s:2.6,up:2,m:.5,r:.13,c:[1,.5,.35],a:.9,g:0})}
  else if(k=='wind'){snd.gust();cam.shake=1;say(e[1]?`突風で${e[1]}人ふき飛ばした`:'突風');const m=G.me,u=inB(m.x,m.z,m.f)?.45:1;for(let i=0;i<46*u;i++){const a=i/(46*u)*TAU,s=(15+Math.random()*7)*u;parts.push({x:m.x+Math.cos(a),y:m.y+.3+Math.random()*1.4,z:m.z+Math.sin(a),vx:Math.cos(a)*s,vy:.6,vz:Math.sin(a)*s,t:0,m:.9+Math.random()*.4,r:.7,g:2.4,c:[.86,.80,.68],a:.42})}}
  else if(k=='tired')say(G.me.kind=='oni'?'息切れ　すぐ走れるようになる':'息切れ　満タンになるまで走れない',1.6);
  else if(k=='lift'){const l=e[2];if(l.me||Math.abs(G.me.y-l.y)<1&&l.near(G.me)){snd.coin(2);if(l.me)say((e[1]+1)+'階',1.1)}}
  else if(k=='catch'){snd.caught(e[2].me);puff(e[1].x,e[1].y+.7,e[1].z,10,{s:2,m:.5,r:.35});if(mode=='run')say(`ひとりつかまった。鬼が${G.A.filter(a=>a.kind=='oni'||a.conv>0).length}人に`);else{const n=G.runners().length;say(e[2].me?(n?`つかまえた。あと${n}人`:'全員つかまえた'):(n?`仲間がつかまえた。あと${n}人`:'全員つかまえた'));if(e[2].me)cam.shake=.5}}
  else if(k=='turn'){snd.turn();e[1].grow=1;puff(e[1].x,e[1].y+.5,e[1].z,20,{s:2.4,up:2,h:1.6,m:.8,r:.55,c:[.42,.12,.10],a:.75})}
  else if(k=='over'){state='over';endT=G.over.win?2.1:1.7;letGo();show('stick',false);if(G.over.win){snd.win();for(const a of G.A)if(a.kind==(mode=='run'?'run':'oni'))a.cheer=true;say(mode=='run'?'逃げきった！':'全員つかまえた！',3)}else{if(mode=='run'){snd.caught(true);G.me.down=true;puff(G.me.x,G.me.y+.6,G.me.z,16,{s:2.4,m:.7,r:.5});say('つかまった',3)}else say('時間切れ',3);snd.lose();cam.shake=calm?0:1}}}
 G.ev.length=0}
let stepPh=0;function steps(){const m=G.me;const k=Math.floor(m.ph/Math.PI);if(k!=stepPh){stepPh=k;if(m.v>2){const S2=S.maps.A,q=(clamp((m.z+512)*2|0,0,NT-1)*NT+clamp((m.x+512)*2|0,0,NT-1))*4,ins=inB(m.x,m.z,m.f),gr=!ins&&S2[q+1]>127;snd.step(m.dash,gr);if(m.dash&&!ins)puff(m.x,m.y+.08,m.z,3,{s:.7,vx:-m.vx*.15,vz:-m.vz*.15,m:.5,r:.22,g:1.6,c:gr?[.48,.44,.26]:[.66,.62,.56],a:.42})}}}

// ---------- 毎フレーム ----------
let last=0,wT=0,trav=900,gustV=0,scale=0,cap=1,low=false,ms=0,msN=0,adj=0;
function size(){const dp=devicePixelRatio||1;cap=Math.min(dp,low?1.5:1.75);if(!scale)scale=Math.min(cap,low?1.25:1.5);scale=Math.min(scale,cap);const w=Math.max(1,Math.round(cv.clientWidth*scale)),h=Math.max(1,Math.round(cv.clientHeight*scale));if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}}
// 重ければ画質を下げ、軽ければ戻す
function tune(raw){if(raw>.25)return;ms+=raw;msN++;if(ms<1.2)return;const f=ms/msN*1000;ms=0;msN=0;if(f>23&&scale>.62){scale=Math.max(.6,scale*(f>34?.75:.87));adj=clock;size()}else if(f<17.5&&scale<cap&&clock-adj>9){scale=Math.min(cap,scale*1.08);adj=clock;size()}}
function frame(now){if(dead)return;requestAnimationFrame(frame);if(state=='load'){loadStep();last=now;return}const raw=last?(now-last)/1000:0;last=now;const dt=clamp(raw,0,.05);if(gl.isContextLost())return;if(VS)vsFrame();if(cv.width!=Math.round(cv.clientWidth*scale)||cv.height!=Math.round(cv.clientHeight*scale))size();tune(raw);
 if(state!='pause'){clock+=dt;wT+=dt;
  if(sayT>0&&(sayT-=dt)<=0)$('say').classList.remove('on');
  if(state=='title')attractStep(dt);
  else if(state=='count'){const a=Math.ceil(cnt-.2);cnt-=dt;const b=Math.ceil(cnt-.2);const s=b>0?String(Math.min(3,b)):'';if(txt.count!=s&&s){$('count').classList.remove('word');put('count',s);snd.tick()}for(const q of G.A){q.ph+=dt*1.6}if(b<=0){state='play';show('stick',true);$('count').classList.add('word');put('count',G.spec?'スタート':mode=='run'?'逃げろ':'追え');goT=.8;snd.go()}}
  else if(state=='play'){const i=walkInput(readInput());let r=dt;while(r>1e-5&&state=='play'){const h=Math.min(r,1/60);G.step(h,i);if(G.rule=='swap'&&!G.vs)mode=G.me.kind;r-=h;if(G.over)break}misStep();steps();events()}
  else if(state=='over'){const sl=dt*.35;for(const a of G.A){if(!a.down&&!a.cheer){a.v=0;a.ph+=dt*1.6}if(a.cheer){a.v=0;a.ph+=dt*7}}endT-=dt;if(endT<=0)finish()}
  if(goT>0&&(goT-=dt)<=0)show('count',false);
  if(G){camera(dt);if(state!='end')hud(dt)}}
 const g=G?G.gust:0;gustV=mix(gustV,g,Math.min(1,dt*7));const w=.05+gustV*1.7;/* 風はふかせない。突風ボタンのときだけ少しの間ゆれる */if(state!='pause')trav+=dt*(1+28*gustV);snd.run(dt,state=='play'&&mode!='walk',danger);
 drawParts(state=='pause'?0:dt);actors(state=='pause'?0:dt);misDraw();const m=G?G.me:atk?atk.A[0]:{x:0,z:0};S.render(cv.width,cv.height,cam,{t:wT,w,travel:trav,dust:gustV*.35,flash:0,cloud:clock*2,leaves:cam.in?0:gustV*3400,focus:[m.x,fpOn()?0:1,m.z],lod:low?45:70,tuft:scale<.75||cam.in?0:1,streak:0,act:G?G.A:atk?atk.A:[],lifts:G?G.lifts:LIFT0,dt:state=='pause'?0:dt});if(state!='pause')cam.cut=false}
let goT=0;
// ---------- 読みこみ ----------
let gen=null,ls=0;function loadStep(){try{if(!gen){if(ls++<2)return;gl=cv.getContext('webgl2',{antialias:true,alpha:false,stencil:true,powerPreference:'high-performance'});if(!gl){fail('この端末のブラウザでは3Dの画面を出せませんでした。');return}size();gen=createScene(gl,{low})}const r=gen.next();if(!r.done)$('loadfill').style.transform=`scaleX(${r.value})`;else{S=r.value;mapBase();show('load',false);menu();vsAuto();window.oni={get G(){return G},get S(){return S},get state(){return state},cam}}}catch(e){console.error(e);fail('読みこみに失敗しました。もう一度ためしてください。')}}
low=touchy&&Math.min(screen.width,screen.height)<700;
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('画面の描画が止まりました。読みこみ直すと、また遊べます。')});
addEventListener('resize',()=>{if(gl&&S)size()});
Promise.race([document.fonts?Promise.all([document.fonts.load('84px "Dela Gothic One"','単位風図書館'),document.fonts.load('700 16px "Zen Kaku Gothic New"','単位')]):0,new Promise(r=>setTimeout(r,4000))]).then(()=>{const t=()=>{if(S)S.redrawAtlas();else if(!dead)setTimeout(t,200)};t()}).catch(()=>{});
requestAnimationFrame(frame);
