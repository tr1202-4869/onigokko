// ---------- 遊び方と時間をえらぶ画面、氷鬼と代わり鬼とけいどろのことば ----------
let ruleSel='',timeSel=TIME;const RKEY=['','ice','swap','jail'],tname=t=>t/60+'分',tspan=t=>t/60+'分間';
const bkey=(m,l,r,t)=>m+l+(r||t!=TIME?'-'+r+t:''); // いつもの2分の鬼ごっこは、前からの記録をそのまま使う
const rset=(r,t)=>`${RULE[r]}　${tname(t)}`;
function ruleView(){const w=mode=='walk';show('rurow',!w);show('tmrow',!w);RKEY.forEach((r,i)=>$('ru'+i).setAttribute('aria-pressed',r==ruleSel));TIMES.forEach((t,i)=>$('tm'+i).setAttribute('aria-pressed',t==timeSel));
 const jl=ruleSel=='jail';put('brn',jl?'泥棒':'逃げる');put('bon',jl?'警察':'鬼になる');put('brs',jl?'仲間も助ける':ruleSel=='ice'?'仲間も助ける':ruleSel=='swap'?'はじめは逃げる':tspan(timeSel)+'逃げきる');put('bos',jl?'8人とも牢屋へ':ruleSel=='ice'?'8人みんな凍らせる':ruleSel=='swap'?'はじめは鬼':'8人つかまえる');if(ruleSel)show('misrow',false)}
RKEY.forEach((r,i)=>$('ru'+i).addEventListener('click',()=>{ruleSel=r;best()}));TIMES.forEach((t,i)=>$('tm'+i).addEventListener('click',()=>{timeSel=t;best()}));
// 部屋の画面: 始められる人だけがえらべて、ほかの人には決まったものが見える
function vsRuleView(can){const v=VS,no=!!v.ref||v.play;show('vsrule',can);show('vstime',can);show('vsset',!can);put('vsset',rset(v.ru,v.tm));RKEY.forEach((r,i)=>{const b=$('vr'+i);b.setAttribute('aria-pressed',r==v.ru);b.disabled=no});TIMES.forEach((t,i)=>{const b=$('vt'+i);b.setAttribute('aria-pressed',t==v.tm);b.disabled=no})}
function vsSet(ru,tm){const v=VS;if(!v||v.ref||v.play)return;ru=okRule(ru);tm=okTime(tm);if(v.host){v.ru=ru;v.tm=tm;v.tl=0}else if(v.boss===v.me){v.L.send(0,{k:'set',ru,tm});v.ru=ru;v.tm=tm;v.sw=vnow()+1.2/* 返事がとどくまで、押したものを見せておく */}else return;vsRoom()}
RKEY.forEach((r,i)=>$('vr'+i).addEventListener('click',()=>{if(VS)vsSet(r,VS.tm)}));TIMES.forEach((t,i)=>$('vt'+i).addEventListener('click',()=>{if(VS)vsSet(VS.ru,t)}));

// 凍った人: こおりの色のもや。建物の中でも、写真のキャラでも見える
const ICEC=[.50,.80,1];
function iceFog(a){const P=S.parts;if(fpOn()&&a.me)return;const y=a.y||0;for(let i=0;i<5&&P.i<P.max;i++)P.d.set([a.x,y+.22+i*.38,a.z,.62-.05*i,...ICEC,.42+.06*Math.sin(clock*2+i)],P.i++*8);if(P.i<P.max)P.d.set([a.x,y+.06,a.z,1.05,.8,.94,1,.5],P.i++*8)}
const iceDots=(g,x,y,r,k)=>{for(const[q,c]of[[r+1.3*k,'#1a4fa0'],[r,'#eafaff']]){g.fillStyle=c;g.beginPath();g.arc(x,y,q,0,TAU);g.fill()}};
// 牢屋: まるいさく。地図では青いしるし。中に人がいるあいだは、青い光の柱が立つ
const COPC=lin('#1f49b8'),jailN=()=>G.frozen().length;
function jailDraw(B){const n=16,R=JAIL.r,y=S.nav.y(JAIL.x,JAIL.z,0),w=2*R*Math.sin(Math.PI/n),add=(x,y,z,a,w,h,d,c)=>{if((B.i+2)*12<B.d.length)B.d.set([x,y,z,a,w,h,d,0,...c,0],B.i++*12)};for(let i=0;i<n;i++){const a=i/n*TAU,b=a+Math.PI/n,x=JAIL.x+Math.cos(a)*R,z=JAIL.z+Math.sin(a)*R;add(x,y,z,-a,.09,1.5,.09,[.16,.20,.30]);for(const h of[.55,1.36])add(JAIL.x+Math.cos(b)*R*.981,y+h,JAIL.z+Math.sin(b)*R*.981,Math.PI/2-b,w,.07,.06,[.93,.78,.16])}
 const P=S.parts;if(jailN())for(let i=0;i<14&&P.i<P.max-2;i++){const h=(i+(clock*.7%1))*.95;P.d.set([JAIL.x,h,JAIL.z,.5,.35,.6,1,.38*(1-h/14)],P.i++*8)}if(P.i<P.max)P.d.set([JAIL.x,y+.05,JAIL.z,R*1.05,.45,.62,1,.35],P.i++*8)}
function jailMark(g,m,u){const dx=JAIL.x-m.x,dz=JAIL.z-m.z,k=Math.min(1,mz*.74/(Math.hypot(dx,dz)||1)),n=jailN();g.fillStyle='#fff';g.beginPath();g.arc(dx*k,dz*k,6*u,0,TAU);g.fill();g.fillStyle='#1d3f9a';g.beginPath();g.arc(dx*k,dz*k,4.9*u,0,TAU);g.fill();if(n){g.save();g.translate(dx*k,dz*k);g.rotate(-cam.yaw-Math.PI);g.fillStyle='#fff';g.font=`900 ${8*u}px "Zen Kaku Gothic New",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(n,0,.4*u);g.restore()}}
function jailBig(g,X,Y,dp,fs){const x=X(JAIL.x),y=Y(JAIL.z),n=jailN();g.fillStyle='#fff';g.beginPath();g.arc(x,y,9*dp,0,TAU);g.fill();g.fillStyle='#1d3f9a';g.beginPath();g.arc(x,y,7.4*dp,0,TAU);g.fill();g.fillStyle='#fff';g.font=`900 ${10*dp}px "Zen Kaku Gothic New",sans-serif`;if(n)g.fillText(n,x,y+.5*dp);g.font=`700 ${fs*dp}px "Zen Kaku Gothic New",sans-serif`;g.lineWidth=3*dp;g.strokeStyle='#fffaf0';/* 上は図書館の名前と重なるので右に置く */const tx=x+(11+fs)*dp;g.strokeText('牢屋',tx,y);g.fillStyle='#1d3f9a';g.fillText('牢屋',tx,y)}
// 対戦の名札: 役目のしるし。返せない相手にも付ける
const vsTag=p=>{const j=G.rule=='jail';return p.kind=='oni'?j?'警 ':'鬼 ':p.ice?j?'牢 ':'凍 ':!G.spec&&!G.can(G.me,p)?'返× ':''},vsWd=p=>[...p.n].length+[...vsTag(p)].length*.7;
const jailHead=n=>{const L=n.P.filter(p=>p.kind=='oni');return!n.spec&&n.me.kind=='oni'?'けいどろ　あなたは警察'+(L.length>1?`　相棒は${L.find(p=>p!=n.me).n}`:''):(n.spec?'けいどろ　':'けいどろ　あなたは泥棒　')+'警察は '+L.map(p=>p.n).join('と')};
// 矢印: 逃げる側には、鬼と、助けを待つ仲間 (青) を出す
function iceArrows(m,D){const L=D(G.onis()).filter(o=>o.d<55).slice(0,3);if(G.rule=='jail')return!m.ice&&jailN()?[...L,...D([{x:JAIL.x,z:JAIL.z,y:0,f:0,ice:true}])]:L;return m.ice?L:[...L,...D(G.frozen().filter(a=>a!=m)).slice(0,2)]}
function ruleScore(g){const m=g.me;if(g.rule=='jail'&&m.ice)return`牢屋の中　動ける人 ${g.runners().length}`;if(g.team()){const n=g.runners().length;return m.kind=='oni'?`あと ${n} 人`:m.ice?`凍った　動ける人 ${n}`:`${g.units}単位　動ける人 ${n}`}return`${m.kind=='run'?'逃げる':'鬼'}　${g.units}単位`}
const rnm=a=>a?a.n||(G.rule=='jail'?a.kind=='oni'?'警察':'泥棒':a.kind=='oni'?'鬼':'学生'):'';
// k: ice(o が q を凍らせた) / thaw(o が q を助けた) / swap(o と q が入れかわった) / jail(o が q を牢屋に入れた) / out(o が q たちを牢屋から出した)
function ruleSay(k,o,q){const m=G.spec?null:G.me,n=G.runners().length;
 if(k=='jail'){puff(q.x,(q.y||0)+.8,q.z,18,{s:2.2,up:1.6,h:1.2,m:.7,r:.4,c:[.55,.65,1],a:.7});puff(o.x,(o.y||0)+.7,o.z,10,{s:2,m:.5,r:.35});if(q==m){cam.cut=true;snd.caught(true);cam.shake=.8;say(n?'つかまった　仲間が来るのを待とう':'みんなつかまった',2.8)}else if(o==m){snd.caught(true);cam.shake=.5;say(n?`${rnm(q)}を牢屋へ入れた　あと${n}人`:'全員つかまえた',2)}else{snd.caught(false);if(n)say(`${rnm(q)}がつかまった　動けるのはあと${n}人`,2)}}
 else if(k=='out'){puff(JAIL.x,1,JAIL.z,26,{s:3.4,up:2.6,m:.7,r:.16,c:[.6,.8,1],a:.95,g:0});if(q.includes(m)){snd.fan();say(`${rnm(o)}が牢屋を開けた　逃げろ`,2.2)}else if(o==m){snd.coin(3);say(`${q.length}人を助けた　+${XR.help*q.length}単位`,2.2)}else{snd.turn();say(`牢屋が開いた　${q.length}人逃げた`,2.2)}}
 else if(k=='ice'){puff(q.x,(q.y||0)+.8,q.z,18,{s:2.2,up:1.6,h:1.2,m:.7,r:.4,c:[.7,.9,1],a:.75});if(q==m){snd.caught(true);cam.shake=.8;say(n?'凍った　仲間がさわるまで動けない':'みんな凍った',2.8)}else if(o==m){snd.caught(true);cam.shake=.5;say(n?`${rnm(q)}を凍らせた　あと${n}人`:'全員凍らせた',2)}else{snd.caught(false);if(n)say(`${rnm(q)}が凍った　動けるのはあと${n}人`,2)}}
 else if(k=='thaw'){puff(q.x,(q.y||0)+.9,q.z,20,{s:2.8,up:2.4,m:.6,r:.14,c:[.6,1,.9],a:.95,g:0});if(q==m){snd.fan();say(`${rnm(o)}が助けてくれた　逃げろ`,2.2)}else if(o==m){snd.coin(3);say(`${rnm(q)}を助けた　+${XR.help}単位`,2)}else if(!m||m.kind=='oni')say(`${rnm(q)}がまた動きだした`,1.8)}
 else{puff(q.x,(q.y||0)+.8,q.z,18,{s:2.6,up:2,h:1.4,m:.7,r:.5,c:[.42,.12,.10],a:.7});if(q==m){snd.turn();cam.shake=1;say(m.nb?`つかまった　次は自分が鬼　${rnm(o)=='鬼'||!o.n?'その鬼':o.n}には返せない`:'つかまった　次は自分が鬼',3)}else if(o==m){snd.caught(true);cam.shake=.5;say(`${q.n||'学生'}と入れかわった　逃げろ`,2.4)}else{snd.caught(false);say(`${q.n||'学生'}が鬼になった`,2)}}}
function ruleEvent(e){const k=e[0];if(k=='ice'||k=='swap'||k=='jail')ruleSay(k,e[2],e[1]);else if(k=='thaw'||k=='out')ruleSay(k,e[2],e[1]);
 else if(k=='over'){const w=G.over.win,m=G.me;state='over';endT=2.1;letGo();show('stick',false);w?snd.win():snd.lose();if(w)for(const a of G.A)if(a.kind==m.kind&&!a.ice)a.cheer=true;if(!w)cam.shake=calm?0:1;
  say(G.rule=='swap'?(w?'時間です　逃げきった！':'時間です　鬼のまま終わった'):G.over.all?G.rule=='jail'?(w?'全員つかまえた！':'みんなつかまった'):(w?'全員凍らせた！':'みんな凍ってしまった'):w?'逃げきった！':'時間切れ',3)}else return false;return true}
// ひとり用の結果
function ruleRows(g,sec,left){const m=g.me,lv=LEVELS[g.level].n+'　'+tname(g.time),z=g.frozen().length;if(g.rule=='swap')return[['終わったとき',m.kind=='oni'?'鬼':'逃げていた'],['集めた単位',g.units+' 単位'],['鬼だった時間',Math.round(g.ot||0)+' 秒'],['つかまった回数',(g.hit||0)+' 回'],['むずかしさ',lv]];
 if(g.rule=='jail')return g.mode=='run'?[['つかまらずに残った泥棒',8-z+' / 8 人'],['集めた単位',g.units+' 単位'],['牢屋から出した仲間',(m.help||0)+' 人'],['むずかしさ',lv]]:[['牢屋に入れた人数',z+' / 8 人'],['自分でつかまえた',(g.mine||0)+' 回'],['残り時間',left+' 秒'],['むずかしさ',lv]];
 return g.mode=='run'?[['凍らずに残った人',8-z+' / 8 人'],['集めた単位',g.units+' 単位'],['助けた仲間',(m.help||0)+' 人'],['むずかしさ',lv]]:[['凍らせた人数',z+' / 8 人'],['自分で凍らせた',(g.mine||0)+' 回'],['残り時間',left+' 秒'],['むずかしさ',lv]]}
const ruleVerdict=(g,w)=>g.rule=='swap'?(w?tspan(g.time)+'、逃げきった':'最後に鬼だったので負け'):g.mode=='run'?(w?tspan(g.time)+'、逃げきった':g.rule=='jail'?'みんなつかまった':'みんな凍ってしまった'):w?g.rule=='jail'?'全員を牢屋に入れた':'全員凍らせた':'時間切れ';
const ruleHint=g=>g.rule=='swap'?'終わりが近いときに鬼になったら、近くの人をすぐねらいます。':g.rule=='jail'?g.mode=='run'?'警察が牢屋からはなれたすきにさわると、中の仲間がみんな逃げられます。':'牢屋の近くにいると、助けに来た泥棒をつかまえられます。':g.mode=='run'?'仲間が凍ったら、鬼がはなれたすきにさわると助けられます。':'凍った人のそばで待つと、助けに来た人をつかまえられます。';
// 対戦の結果。r:[pid,単位,鬼だった秒,つかまえた,順位,勝ち,助けた,最後に鬼]
function ruleEnd(){const g=G,r=g.over.r,sp=g.spec,me=r.find(q=>q[0]===g.pid),nm=id=>(g.P.find(p=>p.pid===id)||{n:''}).n,ice=g.team(),jl=g.rule=='jail',w=me&&me[5],s=$('stamp'),lose=r.filter(q=>!q[5]).map(q=>nm(q[0]));s.textContent=sp?'終了':w?'勝ち':'負け';s.classList.add('long');s.classList.remove('hit');void s.offsetWidth;s.classList.add('hit');
 $('verdict').textContent=jl?(g.over.y=='ice'?'全員つかまえて、警察の勝ち':'時間まで残って、泥棒の勝ち'):ice?(g.over.y=='ice'?'全員凍って、鬼の勝ち':'時間まで逃げて、逃げた側の勝ち'):lose.length?(me&&!w?'最後に鬼だったので負け':lose.join('と')+'が鬼で終わった'):'鬼で終わった人はいない';
 const dl=$('rows');dl.textContent='';for(const q of r){const t=document.createElement('dt'),d=document.createElement('dd');t.textContent=`${q[5]?'勝ち':'負け'}　${nm(q[0])}${q[0]===g.pid?'（あなた）':''}`;d.textContent=ice&&q[7]?`${q[3]} 回${jl?'つかまえた':'凍らせた'}`:`${q[1]} 単位`;dl.append(t,d)}
 $('rnote').textContent=(sp?rset(g.rule,g.time)+'の試合でした。':!me?'':jl?(me[7]?'牢屋の近くにいると、助けに来た泥棒をつかまえられます。':`牢屋から出した仲間 ${me[6]}人。1人助けると${XR.help}単位もらえます。`):ice?(me[7]?'凍った人のそばで待つと、助けに来た人をつかまえられます。':`助けた回数 ${me[6]}回。助けると${XR.help}単位もらえます。`):`つかまえた回数 ${me[3]}回、鬼だった時間 ${me[2]}秒。`)+(sp?'20秒たつと、部屋の画面にもどります。':'')}
