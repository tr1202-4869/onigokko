// ---------- 遊び方と時間をえらぶ画面、氷鬼と代わり鬼のことば ----------
let ruleSel='',timeSel=TIME;const RKEY=['','ice','swap'],tname=t=>t/60+'分',tspan=t=>t/60+'分間';
const bkey=(m,l,r,t)=>m+l+(r||t!=TIME?'-'+r+t:''); // いつもの2分の鬼ごっこは、前からの記録をそのまま使う
const rset=(r,t)=>`${RULE[r]}　${tname(t)}`;
function ruleView(){const w=mode=='walk';show('rurow',!w);show('tmrow',!w);RKEY.forEach((r,i)=>$('ru'+i).setAttribute('aria-pressed',r==ruleSel));TIMES.forEach((t,i)=>$('tm'+i).setAttribute('aria-pressed',t==timeSel));
 put('brs',ruleSel=='ice'?'仲間も助ける':ruleSel=='swap'?'はじめは逃げる':tspan(timeSel)+'逃げきる');put('bos',ruleSel=='ice'?'8人みんな凍らせる':ruleSel=='swap'?'はじめは鬼':'8人つかまえる');if(ruleSel)show('misrow',false)}
RKEY.forEach((r,i)=>$('ru'+i).addEventListener('click',()=>{ruleSel=r;best()}));TIMES.forEach((t,i)=>$('tm'+i).addEventListener('click',()=>{timeSel=t;best()}));
// 部屋の画面: 始められる人だけがえらべて、ほかの人には決まったものが見える
function vsRuleView(can){const v=VS,no=!!v.ref||v.play;show('vsrule',can);show('vstime',can);show('vsset',!can);put('vsset',rset(v.ru,v.tm));RKEY.forEach((r,i)=>{const b=$('vr'+i);b.setAttribute('aria-pressed',r==v.ru);b.disabled=no});TIMES.forEach((t,i)=>{const b=$('vt'+i);b.setAttribute('aria-pressed',t==v.tm);b.disabled=no})}
function vsSet(ru,tm){const v=VS;if(!v||v.ref||v.play)return;ru=okRule(ru);tm=okTime(tm);if(v.host){v.ru=ru;v.tm=tm;v.tl=0}else if(v.boss===v.me){v.L.send(0,{k:'set',ru,tm});v.ru=ru;v.tm=tm;v.sw=vnow()+1.2/* 返事がとどくまで、押したものを見せておく */}else return;vsRoom()}
RKEY.forEach((r,i)=>$('vr'+i).addEventListener('click',()=>{if(VS)vsSet(r,VS.tm)}));TIMES.forEach((t,i)=>$('vt'+i).addEventListener('click',()=>{if(VS)vsSet(VS.ru,t)}));

// 凍った人: こおりの色のもや。建物の中でも、写真のキャラでも見える
const ICEC=[.50,.80,1];
function iceFog(a){const P=S.parts;if(fpOn()&&a.me)return;const y=a.y||0;for(let i=0;i<5&&P.i<P.max;i++)P.d.set([a.x,y+.22+i*.38,a.z,.62-.05*i,...ICEC,.42+.06*Math.sin(clock*2+i)],P.i++*8);if(P.i<P.max)P.d.set([a.x,y+.06,a.z,1.05,.8,.94,1,.5],P.i++*8)}
const iceDots=(g,x,y,r,k)=>{for(const[q,c]of[[r+1.3*k,'#1a4fa0'],[r,'#eafaff']]){g.fillStyle=c;g.beginPath();g.arc(x,y,q,0,TAU);g.fill()}};
// 矢印: 逃げる側には、鬼と、助けを待つ仲間 (青) を出す
function iceArrows(m,D){const L=D(G.onis()).filter(o=>o.d<55).slice(0,3);return m.ice?L:[...L,...D(G.frozen().filter(a=>a!=m)).slice(0,2)]}
function ruleScore(g){const m=g.me;if(g.rule=='ice'){const n=g.runners().length;return m.kind=='oni'?`あと ${n} 人`:m.ice?`凍った　動ける人 ${n}`:`${g.units}単位　動ける人 ${n}`}return`${m.kind=='run'?'逃げる':'鬼'}　${g.units}単位`}
const rnm=a=>a?a.n||(a.kind=='oni'?'鬼':'学生'):'';
// k: ice(o が q を凍らせた) / thaw(o が q を助けた) / swap(o と q が入れかわった)
function ruleSay(k,o,q){const m=G.spec?null:G.me,n=G.runners().length;
 if(k=='ice'){puff(q.x,(q.y||0)+.8,q.z,18,{s:2.2,up:1.6,h:1.2,m:.7,r:.4,c:[.7,.9,1],a:.75});if(q==m){snd.caught(true);cam.shake=.8;say(n?'凍った　仲間がさわるまで動けない':'みんな凍った',2.8)}else if(o==m){snd.caught(true);cam.shake=.5;say(n?`${rnm(q)}を凍らせた　あと${n}人`:'全員凍らせた',2)}else{snd.caught(false);if(n)say(`${rnm(q)}が凍った　動けるのはあと${n}人`,2)}}
 else if(k=='thaw'){puff(q.x,(q.y||0)+.9,q.z,20,{s:2.8,up:2.4,m:.6,r:.14,c:[.6,1,.9],a:.95,g:0});if(q==m){snd.fan();say(`${rnm(o)}が助けてくれた　逃げろ`,2.2)}else if(o==m){snd.coin(3);say(`${rnm(q)}を助けた　+${XR.help}単位`,2)}else if(!m||m.kind=='oni')say(`${rnm(q)}がまた動きだした`,1.8)}
 else{puff(q.x,(q.y||0)+.8,q.z,18,{s:2.6,up:2,h:1.4,m:.7,r:.5,c:[.42,.12,.10],a:.7});if(q==m){snd.turn();cam.shake=1;say('つかまった　次は自分が鬼',2.8)}else if(o==m){snd.caught(true);cam.shake=.5;say(`${q.n||'学生'}と入れかわった　逃げろ`,2.4)}else{snd.caught(false);say(`${q.n||'学生'}が鬼になった`,2)}}}
function ruleEvent(e){const k=e[0];if(k=='ice'||k=='swap')ruleSay(k,e[2],e[1]);else if(k=='thaw')ruleSay(k,e[2],e[1]);
 else if(k=='over'){const w=G.over.win,m=G.me;state='over';endT=2.1;letGo();show('stick',false);w?snd.win():snd.lose();if(w)for(const a of G.A)if(a.kind==m.kind&&!a.ice)a.cheer=true;if(!w)cam.shake=calm?0:1;
  say(G.rule=='swap'?(w?'時間です　逃げきった！':'時間です　鬼のまま終わった'):G.over.all?(w?'全員凍らせた！':'みんな凍ってしまった'):w?'逃げきった！':'時間切れ',3)}else return false;return true}
// ひとり用の結果
function ruleRows(g,sec,left){const m=g.me,lv=LEVELS[g.level].n+'　'+tname(g.time),z=g.frozen().length;if(g.rule=='swap')return[['終わったとき',m.kind=='oni'?'鬼':'逃げていた'],['集めた単位',g.units+' 単位'],['鬼だった時間',Math.round(g.ot||0)+' 秒'],['つかまった回数',(g.hit||0)+' 回'],['むずかしさ',lv]];
 return g.mode=='run'?[['凍らずに残った人',8-z+' / 8 人'],['集めた単位',g.units+' 単位'],['助けた仲間',(m.help||0)+' 人'],['むずかしさ',lv]]:[['凍らせた人数',z+' / 8 人'],['自分で凍らせた',(g.mine||0)+' 回'],['残り時間',left+' 秒'],['むずかしさ',lv]]}
const ruleVerdict=(g,w)=>g.rule=='swap'?(w?tspan(g.time)+'、逃げきった':'最後に鬼だったので負け'):g.mode=='run'?(w?tspan(g.time)+'、逃げきった':'みんな凍ってしまった'):w?'全員凍らせた':'時間切れ';
const ruleHint=g=>g.rule=='swap'?'終わりが近いときに鬼になったら、近くの人をすぐねらいます。':g.mode=='run'?'仲間が凍ったら、鬼がはなれたすきにさわると助けられます。':'凍った人のそばで待つと、助けに来た人をつかまえられます。';
// 対戦の結果。r:[pid,単位,鬼だった秒,つかまえた,順位,勝ち,助けた,最後に鬼]
function ruleEnd(){const g=G,r=g.over.r,sp=g.spec,me=r.find(q=>q[0]===g.pid),nm=id=>(g.P.find(p=>p.pid===id)||{n:''}).n,ice=g.rule=='ice',w=me&&me[5],s=$('stamp'),lose=r.filter(q=>!q[5]).map(q=>nm(q[0]));s.textContent=sp?'終了':w?'勝ち':'負け';s.classList.add('long');s.classList.remove('hit');void s.offsetWidth;s.classList.add('hit');
 $('verdict').textContent=ice?(g.over.y=='ice'?'全員凍って、鬼の勝ち':'時間まで逃げて、逃げた側の勝ち'):lose.length?(me&&!w?'最後に鬼だったので負け':lose.join('と')+'が鬼で終わった'):'鬼で終わった人はいない';
 const dl=$('rows');dl.textContent='';for(const q of r){const t=document.createElement('dt'),d=document.createElement('dd');t.textContent=`${q[5]?'勝ち':'負け'}　${nm(q[0])}${q[0]===g.pid?'（あなた）':''}`;d.textContent=ice&&q[7]?`${q[3]} 回凍らせた`:`${q[1]} 単位`;dl.append(t,d)}
 $('rnote').textContent=(sp?rset(g.rule,g.time)+'の試合でした。':!me?'':ice?(me[7]?'凍った人のそばで待つと、助けに来た人をつかまえられます。':`助けた回数 ${me[6]}回。助けると${XR.help}単位もらえます。`):`つかまえた回数 ${me[3]}回、鬼だった時間 ${me[2]}秒。`)+(sp?'20秒たつと、部屋の画面にもどります。':'')}
