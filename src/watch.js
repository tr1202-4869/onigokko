// ---------- 観戦の画面 ----------
// 部屋を作ったPCが遊ばずに見るだけのとき、大きな画面に試合を映す
const VCM={pick:null,t:0,hold:0,drag:0,last:0,l:-1},WM=300,wmap=$('wmap');
const VCB=[];for(let i=0;i<5;i++){const b=document.createElement('button');b.type='button';if(!i)b.textContent='おまかせ';$('vscam').append(b);b.addEventListener('click',()=>{vsPick(i);b.blur()});VCB.push({b,k:''})}
function vsWatchOn(){Object.assign(VCM,{pick:null,t:vnow(),hold:vnow()+3,drag:0,last:0});cam.pitch=.4;put('wcode',VS.code);vsCamView()}
// 0=おまかせ 1〜4=その人を追う
function vsPick(i){if(!G||!G.spec)return;const p=i?G.P[i-1]:null;if(i&&(!p||p.gone))return;VCM.pick=p?p.pid:null;VCM.hold=0;vsCamView()}
function vsCamView(){VCB.forEach((r,i)=>{const p=i?G.P[i-1]:null,k=[i&&!p?0:1,p?p.n+p.gone:'',VCM.pick===(p?p.pid:null),p==G.me].join();if(r.k==k)return;r.k=k;r.b.hidden=!!i&&!p;if(p){r.b.textContent=p.n;r.b.disabled=!!p.gone;r.b.style.borderColor=VCOL[p.slot]}r.b.setAttribute('aria-pressed',VCM.pick===(p?p.pid:null)&&(!i||!!p));r.b.classList.toggle('on',!!p&&p==G.me)})}
addEventListener('keydown',e=>{if(!G||!G.spec||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;const m=/^(?:Digit|Numpad)([0-4])$/.exec(e.code);if(m)vsPick(+m[1])});
// カメラ: いちばん近い鬼と逃げる人の組を、鬼のうしろから映す。すぐには切りかえず、長く同じ人なら別の人も映す
function vsDirect(t){const g=G,L=g.P.filter(p=>!p.gone),dt=Math.min(.1,Math.max(0,t-VCM.last));VCM.last=t;if(!L.length||state=='end')return;const o0=g.me,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)+Math.abs(a.y-b.y)*3,foe=p=>{let b=null,bd=1e9;for(const q of p.kind=='oni'?g.runners():g.onis())if(q!=p&&!q.gone){const d=dist(p,q);if(d<bd){bd=d;b=q}}return[b,bd]};
 let want=o0;const pk=VCM.pick!=null&&L.find(p=>p.pid===VCM.pick),win=g.over&&g.over.r.find(r=>r[4]==1);
 if(state=='over'&&win)want=L.find(p=>p.pid===win[0])||o0;else if(pk)want=pk;
 else if(o0.gone||t>VCM.hold){let b=null,bs=1e9;for(const p of L){const s=foe(p)[1]+(p.kind=='oni'?0:7)+(p==o0?Math.max(0,t-VCM.t-12)*1.5-4:0);if(s<bs){bs=s;b=p}}if(b&&b!=o0){want=b;VCM.hold=t+5}}
 const cut=want!=o0;if(cut){g.me=want;VCM.t=t;cam.cut=true}
 const ins=inB(want.x,want.z,want.f)&&state!='over';if(lookP)VCM.drag=t;if(!ins||t-VCM.drag<3)lastLook=clock; // 外では、ふつうの自動の向き直りは使わない。建物の中では、遊ぶ人と同じカメラにまかせる
 if(!cut&&(ins||!(t-VCM.drag>3)))return;const[f,d]=foe(want),v=Math.hypot(want.vx,want.vz);let y=null;
 if(state=='over')y=want.yaw+Math.PI-.4;else if(f&&d<45&&!ins)y=Math.atan2(f.x-want.x,f.z-want.z)+(want.kind=='oni'?.12:.45);else if(v>1.5||cut)y=want.yaw;
 if(y!=null)cam.yaw+=angd(y,cam.yaw)*(cut?1:Math.min(1,dt*1.5));cam.pitch+=((state=='over'?.16:.4)-cam.pitch)*(cut?1:Math.min(1,dt))}
function vsWatchHud(dt){const g=G,left=Math.ceil(g.left);put('time',String(left));$('time').classList.toggle('last',left<=20);vsHud();if((plT-=dt)<=0){plT=.4;put('place',g.me.n+'　'+placeName(g.me))}if(mq++%4==0){vsMap();vsCamView()}}
// キャンパス全体の地図 (上が北)
function vsMap(){const dp=Math.min(2,devicePixelRatio||1),W=Math.round(WM*dp);if(wmap.width!=W)wmap.width=wmap.height=W;const g=wmap.getContext('2d'),z=W/(GH*GS),ox=(W-GW*GS*z)/2;g.setTransform(1,0,0,1,0,0);g.fillStyle='#0f3329';g.fillRect(0,0,W,W);g.drawImage(base,ox,0,GW*GS*z,W);
 const X=x=>ox+(x-GX0)*z,Y=y=>(y-GZ0)*z,dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(X(x),Y(y),r*dp,0,TAU);g.fill()};for(const c of G.coins)if(c.on)dot(c.x,c.z,1.3,c.f?'#b98f1c':'#ffd23a');for(const f of G.fans)if(f.on){dot(f.x,f.z,3.6,'#fff');dot(f.x,f.z,2.4,'#d3301c')}
 if(G.rule=='jail')dot(JAIL.x,JAIL.z,9,'#fff'),dot(JAIL.x,JAIL.z,7,'#1d3f9a');for(const a of G.C)if(a.kind=='run'){if(!(a.ice&&G.rule=='jail'))dot(a.x,a.z,4.4,'#1d1a16'),dot(a.x,a.z,3.2,a.ice?'#eafaff':'#7fd0ff')}else dot(a.x,a.z,5,'#1d1a16'),dot(a.x,a.z,3.6,'#ff3b1f');
 for(const p of G.P)if(!p.gone){dot(p.x,p.z,p.kind=='oni'?10:8,p.kind=='oni'?'#ff3b1f':'#fff');dot(p.x,p.z,p.kind=='oni'?7:6,VCOL[p.slot]);if(p.f){g.font=`700 ${12*dp}px "Zen Kaku Gothic New",sans-serif`;g.textAlign='center';g.lineWidth=3*dp;g.strokeStyle='#0f3329';g.fillStyle='#fff';g.strokeText(p.f+1+'階',X(p.x),Y(p.z)-13*dp);g.fillText(p.f+1+'階',X(p.x),Y(p.z)-13*dp)}if(p==G.me){g.strokeStyle='#fff';g.lineWidth=2*dp;g.beginPath();g.arc(X(p.x),Y(p.z),13*dp,0,TAU);g.stroke()}}}
// 結果。しばらくしたら、ひとりでに部屋の画面へもどる
function vsWatchEnd(){state='end';letGo();show('hud',false);vsRes=true;if(G.rule&&G.over.y!='left'){ruleEnd();if(VS)VS.backAt=vnow()+20;put('bagain','部屋にもどる');show('result',true);snd.stamp();$('bagain').focus();return}const r=G.over.r,nm=id=>(G.P.find(p=>p.pid===id)||{n:''}).n,top=r.filter(q=>q[4]==1),left=G.over.y=='left',s=$('stamp');s.textContent='終了';s.classList.add('long');s.classList.remove('hit');void s.offsetWidth;s.classList.add('hit');
 $('verdict').textContent=top.length>1?'引き分け':top.map(q=>nm(q[0])).join('')+(left?'が最後まで残った':'の勝ち');const dl=$('rows');dl.textContent='';for(const q of r){const t=document.createElement('dt'),d=document.createElement('dd');t.textContent=`${q[4]}位　${nm(q[0])}`;d.textContent=`${q[1]} 単位`;dl.append(t,d)}
 $('rnote').textContent=(left?'相手がいなくなったので、試合を終わりました。':`つかまえた回数は、${r.map(q=>`${nm(q[0])} ${q[3]}回`).join('、')}。`)+'20秒たつと、部屋の画面にもどります。';if(VS)VS.backAt=vnow()+20;put('bagain','部屋にもどる');show('result',true);snd.stamp();$('bagain').focus()}
