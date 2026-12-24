// ---------- 対戦の画面 ----------
const VCOL=['#e8541e','#2f7fd0','#3f9a50','#c23f86'],VCL=VCOL.map(lin),VSEND=1/20;
let VS=null,vsRes=false,vsMenuOn=false,vsMode=null,vsLast=null; // VS={L:通信,host:部屋主か,watch:部屋主は見るだけ,me,code,ps:遊ぶ人,boss:部屋主の代わりに始められる人,ref,play,...}
const vnow=()=>performance.now()/1000;
const vname=s=>[...String(s??'').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g,'').trim()].slice(0,8).join('')||'ななし';
const VWHY={server:'つなぐためのサーバーに届きませんでした。少し待って、もう一度ためしてください。',rtc:'このブラウザでは対戦の通信が使えません。SafariかChromeの新しい版で開いてください。',none:'その番号の部屋が見つかりません。番号を確かめてください。',p2p:'部屋につながりませんでした。Wi-Fiと携帯の電波を切りかえると、つながることがあります。',full:'この部屋はもう4人います。',ver:'ゲームの版がちがいます。全員がページを読みこみ直してください。',gone:'部屋を作った人との通信が切れました。',bye:'部屋を作った人が部屋を閉じました。',lost:'通信が切れたので、試合から抜けました。'};
const vsMsg=s=>{$('vsmsg').textContent=s||''};
function vsPage(room){show('vshome',!room);show('vsroom',!!room);$('vs').classList.toggle('wide',!!room&&!touchy&&!!VS&&VS.host)}
function vsOpen(){show('title',false);show('vs',true);vsPage(false);vsMsg('');vsRes=false;$('vsname').value=save.name||''}
function vsBusy(b){for(const i of['bvsmake','bvspc','bvsjoin'])$(i).disabled=b}
function vsName(){save.name=vname($('vsname').value);if(save.name=='ななし')save.name='';keep();return vname($('vsname').value)}
function vsStartLink(host,code,watch=false){snd.start();const n=vsName(),v=VS={host,code,watch,ru:ruleSel,tm:timeSel,boss:null,qr:'',me:host?0:null,name:n,ps:[],ref:null,play:false,heard:vnow(),ls:0,lr:-1,tl:0,tw:0,tu:0,th:0,part:false,ready:false};vsBusy(true);vsMsg(host?'部屋を作っています…':'部屋を探しています…');
 const mine=f=>(...a)=>{if(VS==v)f(...a)};
 v.L=new Link({ready:mine(c=>{v.code=c;v.ready=true;v.ps=watch?[]:[{id:0,n,slot:0}];vsBusy(false);vsMsg('');vsPage(true);vsRoom();vsAwake()}),
  join:mine(()=>{v.heard=vnow();if(!host)vsHi()}),leave:mine(id=>{if(host)vsGone(id);else vsLost('gone')}),msg:mine((id,m)=>{v.heard=vnow();host?vsHost(id,m):vsGuest(m)}),fail:mine(w=>vsLost(w))});
 if(host)vsTick(true);host?v.L.host():v.L.join(code)}
const vsHi=()=>VS.L.send(0,{k:'hi',v:NETV,n:VS.name,c:phMine()});
// まとめ役が受けとる
function vsHost(id,m){const v=VS;if(m.k=='u'){if(v.ref)v.ref.input(id,m,vnow());if(document.hidden)vsFrame();return}
 if(m.k=='hi'){let p=v.ps.find(p=>p.id===id);if(m.v!==NETV||!p&&v.ps.length>3){v.L.send(id,{k:'no',r:m.v!==NETV?'ver':'full'});v.L.cut(id);return}if(!p){p={id,n:vname(m.n),slot:vsSlot(v)};v.ps.push(p);vsRoom();snd.fan()}p.at=vnow();p.ch=phC(num(m.c));v.tl=0}
 else if(m.k=='need'){if(v.ref&&v.ref.at(id))v.L.send(id,v.ref.info())}else if(m.k=='go'){if(id===vsBoss(v))vsGo()}else if(m.k=='set'){if(id===vsBoss(v))vsSet(m.ru,m.tm)}else if(m.k=='bye'){v.L.cut(id);vsGone(id)}}
// あいている色の番号
const vsSlot=v=>{let s=0;while(v.ps.some(q=>q.slot==s))s++;return s};
// 部屋主が見るだけのときは、最初に入った人も試合を始められる (PCから離れていても遊べるように)
const vsBoss=v=>v.watch&&v.ps.length?Math.min(...v.ps.map(p=>p.id)):null;
function vsGone(id){const v=VS;v.ps=v.ps.filter(p=>p.id!==id);if(v.ref)v.ref.drop(id);v.tl=0;vsRoom()}
// 参加した人が受けとる
function vsGuest(m){const v=VS;if(m.k=='no')vsLost(m.r=='full'?'full':'ver');else if(m.k=='bye')vsLost('bye');
 else if(m.k=='l'){if(!(num(m.s)>v.lr))return;v.lr=m.s;v.me=m.y;v.play=!!m.p;v.watch=!!m.w;v.boss=typeof m.b=='number'?m.b:null;if(!(vnow()<v.sw)){v.ru=okRule(m.ru);v.tm=okTime(m.tm)}v.ps=arr(m.ps).slice(0,4).map(p=>({id:p[0],n:vname(p[1]),slot:num(p[2])&3}));if(!v.ready){v.ready=true;vsBusy(false);vsMsg('');vsPage(true)}vsRoom();const t=vnow(),q=G&&G.vs&&t-G.at>4;if(!q)v.st=0;else if(!v.st)v.st=t;/* 部屋主が起きた直後は、名簿が先にとどく。続きを3秒待つ */if(G&&G.vs&&state!='end'&&G.T>5&&!G.over&&(!v.play||q&&t-v.st>3))vsBack(v.play?VWHY.lost:'通信が切れて、試合の結果を受けとれませんでした。')}
 else if(m.k=='g')vsBegin(m);
 else if(m.k=='w'){if(G&&G.vs&&G.mid===m.i){G.recv(m,vnow());if(document.hidden)vsFrame()}else if(m.i!==v.old&&arr(m.p).some(p=>p[0]===v.me&&!p[10])&&!m.o&&vnow()-v.th>.4){v.th=vnow();v.L.send(0,{k:'need'})}}}
function vsRoom(){const v=VS;if(!v||!v.ready)return;put('vscode',v.code);const ul=$('vslist');ul.textContent='';for(let i=0;i<4;i++){const p=v.ps[i],li=document.createElement('li'),d=document.createElement('i'),s=document.createElement('span');d.style.background=p?VCOL[p.slot]:'transparent';s.textContent=p?p.n:'あいています';if(p&&(p.id===v.me||p.id===0)){const t=document.createElement('small');t.textContent=p.id===v.me?'あなた':'部屋主';s.append(t)}li.className=p?'':'no';li.append(d,s);ul.append(li)}
 const few=v.ps.length<2,can=v.host||v.boss===v.me,b=v.ps.find(p=>p.id===v.boss);show('bvsgo',can);vsRuleView(can);$('bvsgo').disabled=few||(v.host?!!v.ref:v.play);
 put('vswait',v.host&&v.ref?'前の試合を片づけています…':v.play?'いま試合中です。終わったら、いっしょに遊べます。':few&&(can||v.watch)?(v.watch?'2人そろうと始められます（4人まで）':'友だちが入ると始められます（2〜4人）'):can?v.ps.length+'人で始められます':v.watch&&b?`${b.n}さんか、サーバー役のPCが始めるのを待っています`:'部屋を作った人が始めるのを待っています');
 const pc=v.host&&!touchy;show('vsrole',pc);show('vswarn',v.host);show('vsqrbox',pc);if(v.host)put('vswarn',touchy?'このページを閉じたり、ほかのアプリに切りかえたりすると、試合が止まります。':'このページを閉じたり、PCがスリープしたりすると、部屋が終わります。');
 if(pc){for(const[i,w]of[['bvsplay',false],['bvswatch',true]]){$(i).setAttribute('aria-pressed',v.watch==w);$(i).disabled=!!v.ref}const u=vsUrl();if(v.qr!=u){v.qr=u;v.qk=qrDraw($('vsqr'),u,150)}show('vsqrbox',v.qk)}}
// 部屋主が、いっしょに遊ぶか見るだけかを選ぶ
function vsRole(watch){const v=VS;if(!v||!v.host||v.ref||v.watch==watch)return;if(!watch&&v.ps.length>3){vsMsg('もう4人いるので、観戦だけになります。');return}vsMsg('');v.watch=watch;if(watch)v.ps=v.ps.filter(p=>p.id);else v.ps.unshift({id:0,n:v.name,slot:vsSlot(v)});v.tl=0;vsRoom()}
function vsGo(){const v=VS;if(!v)return;if(!v.host){if(v.boss===v.me)v.L.send(0,{k:'go'});return}if(v.ref||v.ps.length<2)return;for(const p of v.ps)if(!p.id)p.ch=phMine();v.ref=new Ref(S.nav,v.ps,vnow(),vsLast,Math.random,v);vsLast=v.ref.first;v.endAt=0;const g=v.ref.info();for(const p of v.ps)if(p.id)v.L.send(p.id,g);v.tl=0;vsBegin(JSON.parse(JSON.stringify(g)))}
function vsBegin(g){const v=VS;if(!v||G&&G.vs&&G.mid===g.i||v.old===g.i||!(v.host&&v.watch)&&!arr(g.p).some(p=>p[0]===v.me))return;if(vsMode==null)vsMode=mode;v.old=g.i;vsRes=false;const n=new VsGame(S.nav,g,v.host&&v.watch?null:v.me);mode=n.me.kind;begin(null,n);cam.yaw=n.me.yaw;$('say').classList.add('v');$('lift').classList.add('v');$('hud').classList.toggle('watch',n.spec);if(n.spec)vsWatchOn();put('bvsquit',v.host?'部屋を閉じる':'試合をぬける');show('vs',false);vsMenu(false);show('rank',true);show('names',true);for(const l of VLB){l.id=null;l.e.hidden=true}for(const r of VRW)r.k='?'
 say(n.rule=='jail'?jailHead(n):(n.rule?RULE[n.rule]+'　':'')+(!n.spec&&n.me.kind=='oni'?'あなたが最初の鬼':'鬼は '+(n.P.find(p=>p.kind=='oni')||{n:''}).n),3)}
// 毎フレーム: 審判を進め、状態を送りあう
function vsFrame(){const v=VS;if(!v||!v.ready&&v.host)return;const t=vnow();if(t-(v.ft||t)>2){const q=t-Math.min(6,VR.quiet-2);v.heard=Math.max(v.heard,q);for(const p of v.ps)if(p.at)p.at=Math.max(p.at,q);if(v.ref)for(const p of v.ref.P)p.heard=Math.max(p.heard,q);if(G&&G.vs)G.at=Math.max(G.at,t-2)}v.ft=t; // 眠っていた端末は、起きてから少し待つ
 if(v.ref){v.ref.step(t);if(G&&G.vs&&!G.spec&&G.mid===v.ref.mid)v.ref.input(0,G.out(t),t);if(v.ref.over&&!v.endAt)v.endAt=t+3;if(t-v.tw>=VSEND){v.tw=t;const m=v.ref.snap();for(const p of v.ref.P)if(p.pid&&(!p.gone||t-p.heard<VR.quiet+3))v.L.send(p.pid,m,true);if(G&&G.vs)G.recv(JSON.parse(JSON.stringify(m)),t)}
  for(const p of v.ref.P)if(p.gone&&p.pid&&t-p.heard>VR.quiet&&v.ps.some(q=>q.id===p.pid&&!(t-q.at<4))){v.ps=v.ps.filter(q=>q.id!==p.pid);v.tl=0}
  if(v.endAt&&t>v.endAt){v.ref=null;v.tl=0;vsRoom()}}
 if(v.host){if(t-v.tl>1){v.tl=t;for(const p of v.ps)if(p.id)v.L.send(p.id,{k:'l',s:++v.ls,y:p.id,p:v.ref?1:0,w:v.watch?1:0,b:vsBoss(v),ru:v.ru,tm:v.tm,ps:v.ps.map(q=>[q.id,q.n,q.slot])});if(!v.ref){const n=v.ps.length;v.ps=v.ps.filter(p=>!p.id||t-p.at<VR.quiet);if(v.ps.length!=n)vsRoom()}}}
 else{if(t-v.heard>12&&(v.ready||v.L.cs.size)){vsLost('gone');return}if(v.L.cs.size&&t-v.tu>=(G&&G.vs&&state!='end'?VSEND:1.5)||G&&G.vs&&G.rush){v.tu=t;if(G&&G.vs&&state!='end'){G.rush=false;v.L.send(0,G.out(t),true)}if(t-(v.thi||0)>1.5){v.thi=t;vsHi()}}}
 if(!G||!G.vs)return;G.clock(t);if(G.lost){vsBack(VWHY.lost);return}if(state=='count'||state=='play'){if(G.over&&state=='count')state='play';if(state=='count')cnt=.2-G.T;const k=G.me.kind;mode=k;if(vsMenuOn)letGo()}
 if(G.spec&&!document.hidden){vsDirect(t);if(state=='end'&&v.backAt&&t>v.backAt){vsBack('');return}}
 if(document.hidden&&G.ev.length>40)G.ev=G.ev.filter(e=>e[1]=='over'); // 裏にいる間の出来事はためない
 put('vsnet',state=='play'&&t-G.at>2?'通信を待っています…':'')}
// 画面が裏にあるときは描く合図が来ないので、別の時計で審判を進める。ブラウザは裏の時計を遅くするので、遅くされにくい Worker を先に使う
let vsW=null;const vsHidden=()=>{if(VS&&document.hidden){vsFrame();if(VS&&VS.L)VS.L.beat()}};setInterval(vsHidden,400);
function vsTick(on){if(on&&!vsW&&typeof Worker!='undefined')try{const u=URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),50)'],{type:'text/javascript'}));vsW=new Worker(u);vsW.onmessage=vsHidden;vsW.onerror=()=>{vsW=null};setTimeout(()=>URL.revokeObjectURL(u),9000)}catch(e){vsW=null}else if(!on&&vsW){vsW.terminate();vsW=null}}
// 部屋主の画面が、ひとりでに消えないようにする
let vsLock=null;async function vsAwake(){const v=VS;if(!v||!v.host||vsLock||document.hidden||!navigator.wakeLock)return;try{const l=vsLock=await navigator.wakeLock.request('screen');l.addEventListener('release',()=>{if(vsLock==l)vsLock=null});if(VS!=v){if(vsLock==l)vsLock=null;l.release().catch(()=>{})}}catch(e){vsLock=null}}
const vsSleep=()=>{const l=vsLock;vsLock=null;if(l)l.release().catch(()=>{})};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)vsAwake()});
const vsOff=()=>{vsTick(false);vsSleep()};
function vsClear(){vsMenuOn=false;show('vsquit',false);put('vsnet','');bigMap(false);show('rank',false);show('names',false);$('say').classList.remove('v');$('lift').classList.remove('v');$('say').classList.remove('lf');if(VS)VS.lf=null;$('hud').classList.remove('watch');if(vsMode!=null){mode=vsMode;vsMode=null}put('bagain','もう一度')}
// 部屋を出る (タイトルへ戻るときも通る)
function vsLeave(){const v=VS;VS=null;vsOff();vsRes=false;show('vs',false);vsBusy(false);if(v){if(v.L){v.host?v.L.all({k:'bye'}):v.L.send(0,{k:'bye'});v.L.close()}}vsClear()}
function vsLost(w){const end=state=='end';const v=VS;VS=null;vsOff();if(v&&v.L)v.L.close();vsBusy(false);if(end&&vsRes){vsRes=VWHY[w]||'';show('vsquit',false);return}
 if(G&&G.vs){G=null;vsClear();for(const i of['hud','pause','result'])show(i,false);letGo();state='title';attract()}if(state!='title')return;vsOpen();vsMsg(VWHY[w]||VWHY.gone)}
// 「もう一度」を押したとき: 対戦なら部屋へ戻る
function vsAgain(){if(!VS&&vsRes===false)return false;vsBack(VS||vsRes===true?'':vsRes);return true}
function vsBack(msg){for(const i of['result','hud'])show(i,false);letGo();G=null;vsClear();state='title';attract();vsOpen();if(VS){vsPage(true);vsRoom()}vsMsg(msg)}
function vsMenu(on){const was=vsMenuOn;vsMenuOn=on;show('vsquit',on);if(on){letGo();$('bvsback').focus()}else{$('bvsback').blur();if(was&&state=='play')fpLock()}}
function vsEvent(e){const P=id=>G.P.find(p=>p.pid===id)||{n:'',x:0,z:0},me=G.pid,k=e[1],a=P(e[2]),b=P(e[3]);
 if(k=='spark')puff(e[2].x,.9+e[2].y,e[2].z,5,{s:1.8,up:2,m:.4,r:.09,c:[1,.78,.22],a:.8,g:0});
 else if(k=='tag'){if(G.spec)VCM.hold=Math.max(VCM.hold,vnow()+2.5);puff(b.x,.8+(b.y||0),b.z,18,{s:2.6,up:2,h:1.4,m:.7,r:.5,c:[.42,.12,.10],a:.7});if(e[2]===me){snd.caught(true);cam.shake=.5;say(`${b.n}をつかまえた！ 逃げろ`,2.4)}else if(e[3]===me){snd.turn();cam.shake=1;say(G.me.nb?`${a.n}につかまった。次は鬼　${a.n}には返せない`:`${a.n}につかまった。次は鬼`,2.8)}else{snd.caught(false);say(`${a.n}が${b.n}をつかまえた`,2.4)}}
 else if(k=='jailed')cam.cut=true;
 else if(k=='out'){const o=G.who(e[2]);if(o)ruleSay(k,o,arr(e[3]).map(i=>G.who(i)).filter(Boolean))}
 else if(k=='ice'||k=='swap'||k=='thaw'||k=='jail'){const o=G.who(e[2]),q=G.who(e[3]);if(o&&q)ruleSay(k,o,q)}
 else if(k=='hit'){puff(a.x,.7+(a.y||0),a.z,12,{s:2.2,m:.6,r:.4});if(e[2]===me){snd.caught(true);cam.shake=.9;say(`鬼にぶつかった。${VR.hit}単位へった`,2.2)}}
 else if(k=='gust'){if(e[2]!==me){if(Math.hypot(a.x-G.me.x,a.z-G.me.z)<45)snd.gust();puff(a.x,.8+(a.y||0),a.z,24,{s:13,m:.9,r:.7,g:2.4,c:[.86,.80,.68],a:.4})}}
 else if(k=='blown'){cam.shake=1;say('突風で飛ばされた',1.4)}
 else if(k=='gone')say(`${a.n}が抜けました`,2);
 else if(k=='newoni'){snd.turn();{const w=G.rule=='jail'?'警察':'鬼';say(e[2]===me?`${w}が抜けた。次はあなたが${w}`:`${w}が抜けた。次の${w}は${a.n}`,2.6)}}
 else if(k=='over'){state='over';endT=2.2;letGo();show('stick',false);vsMenu(false);const w=G.over.win;for(const p of G.P)if(G.over.r.some(r=>r[0]===p.pid&&(G.rule?r[5]&&!p.ice:r[4]==1))){p.cheer=true;p.stun=0}w||G.spec?snd.win():snd.lose();say(G.over.y=='left'?'相手がいなくなりました':'そこまで！',3)}}
function vsFinish(){if(G.spec){vsWatchEnd();return}state='end';letGo();show('hud',false);const r=G.over.r,me=r.find(q=>q[0]===G.pid)||[0,0,0,0,4],top=r.filter(q=>q[4]==1),nm=id=>(G.P.find(p=>p.pid===id)||{n:''}).n,left=G.over.y=='left';vsRes=true;if(G.rule&&!left){ruleEnd();put('bagain','部屋にもどる');show('result',true);snd.stamp();$('bagain').focus();return}
 const s=$('stamp');s.textContent=me[4]+'位';s.classList.add('long');s.classList.remove('hit');void s.offsetWidth;s.classList.add('hit');$('verdict').textContent=top.length>1&&me[4]==1?'引き分け':me[4]==1?(left?'最後まで残った':'あなたの勝ち'):top.map(q=>nm(q[0])).join('と')+'の勝ち';
 const dl=$('rows');dl.textContent='';for(const q of r){const t=document.createElement('dt'),d=document.createElement('dd');t.textContent=`${q[4]}位　${nm(q[0])}${q[0]===G.pid?'（あなた）':''}`;d.textContent=`${q[1]} 単位`;dl.append(t,d)}
 $('rnote').textContent=left?'相手がいなくなったので、試合を終わりました。':`つかまえた回数 ${me[3]}回、鬼だった時間 ${me[2]}秒。${r.length>1&&r[0][1]==r[1][1]?'単位が同じときは、鬼だった時間が短い人が上です。':'つかまえると、相手から10単位もらえます。'}`;
 put('bagain','部屋にもどる');show('result',true);snd.stamp();$('bagain').focus()}

// ---------- 名前と順位 ----------
const VLB=[];for(let i=0;i<4;i++){const e=document.createElement('div');e.className='nm';e.hidden=true;$('names').append(e);VLB.push({e,t:'',id:null})}
const VRW=[];for(let i=0;i<4;i++){const e=document.createElement('div'),c=document.createElement('i'),n=document.createElement('span'),u=document.createElement('b');e.append(c,n,u);e.hidden=true;$('rank').append(e);VRW.push({e,c,n,u,k:''})}
function vsHud(){const g=G,M=S.VP,m=g.me,R=[],fs=g.spec?18:14;let i=0;for(const p of g.P){if(p==m&&!g.spec)continue;const l=VLB[i++];if(!l)break;let on=false;if(M&&!p.gone&&p.buf.length){const x=p.x,y=(p.y||0)+2.25,z=p.z,w=M[3]*x+M[7]*y+M[11]*z+M[15],X=(M[0]*x+M[4]*y+M[8]*z+M[12])/w,Y=(M[1]*x+M[5]*y+M[9]*z+M[13])/w;if(w>.5&&w<95&&Math.abs(X)<.95&&Math.abs(Y)<.95){on=true;const nx=(X*.5+.5)*innerWidth;let ny=(.5-Y*.5)*innerHeight,W=Math.min(g.spec?220:150,(vsWd(p))*fs+16);/* 名札が重なったら、上へずらして両方読めるようにする */for(let k=0;k<3;k++)for(const q of R)if(Math.abs(q[0]-nx)<(q[2]+W)/2&&Math.abs(q[1]-ny)<fs*1.5+4)ny=q[1]-fs*1.5-6;R.push([nx,ny,W]);l.e.style.transform=`translate(${nx.toFixed(0)}px,${ny.toFixed(0)}px) translate(-50%,-100%)`}const t=vsTag(p)+p.n+(p.quiet>2?' …':'');if(l.t!=t){l.t=t;l.e.textContent=t;l.e.classList.toggle('oni',p.kind=='oni')}if(l.id!==p.pid){l.id=p.pid;l.e.style.borderColor=VCOL[p.slot]}}if(l.e.hidden==on)l.e.hidden=!on}
 for(;i<VLB.length;i++)if(!VLB[i].e.hidden)VLB[i].e.hidden=true;
 const lf=!$('lift').hidden;if(VS&&VS.lf!==lf){VS.lf=lf;$('say').classList.toggle('lf',lf)}/* 階のボタンが出ている間は、お知らせを下へよける */const L=g.P.filter(p=>!p.gone).sort((a,b)=>b.u-a.u||a.slot-b.slot);VRW.forEach((r,j)=>{const p=L[j],k=p?[p.pid,p.u,vsTag(p)].join():'';if(r.k==k)return;r.k=k;r.e.hidden=!p;if(p){r.c.style.background=VCOL[p.slot];r.n.textContent=vsTag(p)+p.n;r.u.textContent=p.u;r.e.classList.toggle('me',p==m&&!g.spec);r.e.classList.toggle('oni',p.kind=='oni')}})}

// ---------- ボタン ----------
const vsUrl=()=>location.origin+location.pathname+'?room='+(VS?VS.code:'');
$('bvs').addEventListener('click',()=>{snd.start();vsOpen()});$('bvsmake').addEventListener('click',()=>{if(!VS)vsStartLink(true)});$('bvspc').addEventListener('click',()=>{if(!VS)vsStartLink(true,undefined,true)});$('bvsplay').addEventListener('click',()=>vsRole(false));$('bvswatch').addEventListener('click',()=>vsRole(true));
const vsJoin=()=>{const c=$('vsin').value.replace(/[０-９]/g,d=>String.fromCharCode(d.charCodeAt(0)-65248)).replace(/\D/g,'');if(c.length!=4){vsMsg('部屋番号は4けたの数字です。');return}if(!VS)vsStartLink(false,c)};$('bvsjoin').addEventListener('click',vsJoin);$('vsin').addEventListener('keydown',e=>{if(e.key=='Enter'&&!e.isComposing)vsJoin()});
$('bvsgo').addEventListener('click',vsGo);$('bvsout').addEventListener('click',()=>{if(VS){vsLeave();vsOpen()}});$('bvsclose').addEventListener('click',()=>menu());
$('bvsback').addEventListener('click',()=>vsMenu(false));$('bvsquit').addEventListener('click',()=>menu());
$('bvslink').addEventListener('click',async()=>{const u=vsUrl(),n=navigator;try{if(touchy&&n.share){await n.share({title:'岐阜大学 鬼ごっこ',text:`部屋番号は ${VS.code}`,url:u});return}await n.clipboard.writeText(u);vsMsg('リンクをコピーしました。')}catch(e){if(e&&e.name=='AbortError')return;vsMsg('コピーできませんでした。部屋番号を伝えてください。')}});
// 友だちがいる部屋のページを閉じようとしたら、ブラウザに確かめてもらう
addEventListener('beforeunload',e=>{if(VS&&VS.host&&VS.ps.some(p=>p.id)){e.preventDefault();e.returnValue=''}});
addEventListener('pagehide',e=>{if(VS&&!e.persisted){VS.host?VS.L.all({k:'bye'}):VS.L.send(0,{k:'bye'})}});
function vsAuto(){const m=/[?&]room=(\d{4})\b/.exec(location.search||'');if(m){vsOpen();$('vsin').value=m[1];vsMsg('名前を入れて「入る」を押してください。')}}
