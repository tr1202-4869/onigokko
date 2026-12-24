// ---------- 描画エンジン(ゲーム用) ----------
const AREAS=[...IN.B.map(G=>({n:G.n,G,P:G.poly})),...D.b.filter(b=>b[6]).map(b=>({n:b[6].replace(/[ⅠⅡ]/g,''),P:[b[4]]})),{n:'弓道場',P:[[[-184.3,-484.3],[-168.3,-484.3],[-168.3,-446],[-184.3,-446]]]},{n:'テニスコート',P:[[[-177,-414],[-62,-414],[-62,-338],[-177,-338]]]},{n:'バスケットボールコート',P:[[[-164,-490],[-98,-490],[-98,-456],[-164,-456]]]}];
function areaAt(x,z,R=16){let b=null,m=R;for(const a of AREAS)for(const P of a.P){const d=inPoly(x,z,P)?0:segD(x,z,[...P,P[0]]);if(d<m){m=d;b=a.n}}return b}
// 看板にする名前 (入れる建物)
const SIGNS=[...IN.B.map((G,i)=>[G.n,i])];
// 文字の絵: 看板24枚まで (2列12段) + 単位コイン + うちわ
function atlasDraw(c){const g=c.getContext('2d'),F='"Dela Gothic One","Hiragino Kaku Gothic StdN","Yu Gothic",sans-serif';g.clearRect(0,0,1024,1024);g.textAlign='center';g.textBaseline='middle';
 SIGNS.forEach(([n],i)=>{const x=(i%2)*512,y=0;g.setTransform(1,0,0,2/3,0,(i>>1)*64);g.fillStyle='#17463a';g.fillRect(x+2,y+2,508,92);g.fillStyle='#f3ecd9';g.fillRect(x+12,y+10,488,3);g.fillRect(x+12,y+83,488,3);const s=Math.min(58,460/n.length);g.font=`${s|0}px ${F}`;g.fillText(n,x+256,y+50)});g.setTransform(1,0,0,1,0,0);
 // コイン
 g.fillStyle='#b8790c';g.beginPath();g.arc(128,896,126,0,7);g.fill();g.fillStyle='#f6c02c';g.beginPath();g.arc(128,896,112,0,7);g.fill();g.fillStyle='#d8961a';g.beginPath();g.arc(128,896,98,0,7);g.fill();g.fillStyle='#ffd75a';g.beginPath();g.arc(128,896,92,0,7);g.fill();g.fillStyle='#7a4308';g.font=`84px ${F}`;g.fillText('単位',128,900);
 // うちわ
 g.fillStyle='#8a5a2b';g.fillRect(374,930,20,90);g.fillStyle='#f3ecd9';g.beginPath();g.ellipse(384,868,120,98,0,0,7);g.fill();g.fillStyle='#d3211a';g.beginPath();g.ellipse(384,868,108,87,0,0,7);g.fill();g.fillStyle='#fff6e0';g.font=`112px ${F}`;g.fillText('風',384,874);
 g.fillStyle='#c98a14';g.fillRect(520,776,240,240)}
// 部屋の札 (7列64段。名前は448種類まで、test/int.js が数える)
site();const PNAME=[...new Set(IN.plates.map(p=>p[4]+'|'+(p[5]||0)))];
// 外の小物を64 m四方ごとに並べかえ、画面に入る分だけ描く
function tiles(a,Q=64){const n=a.length/36,k=new Uint16Array(n),X=16,cnt=new Uint32Array(X*X*4+1),cl=(v,h)=>Math.max(0,Math.min(h,v));let i,j;
 for(i=0;i<n;i++){const o=i*36,x=(a[o]+a[o+12]+a[o+24])/3,z=(a[o+2]+a[o+14]+a[o+26])/3,c=cl(Math.floor((x+512)/Q),X-1)+X*cl(Math.floor((z+1024)/Q),X*4-1);k[i]=c;cnt[c+1]++}
 for(i=0;i<X*X*4;i++)cnt[i+1]+=cnt[i];const at=cnt.slice(),v=new Float32Array(a.length),t=[];
 for(i=0;i<n;i++){const o=i*36,q=at[k[i]]++*36;for(j=0;j<36;j++)v[q+j]=a[o+j]}
 for(i=0;i<X*X*4;i++){const s=cnt[i],e=cnt[i+1];if(e<=s)continue;const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];for(let p=s*36;p<e*36;p+=12)for(j=0;j<3;j++){const w=v[p+j];if(w<b[j])b[j]=w;if(w>b[j+3])b[j+3]=w}t.push({s:s*3,n:(e-s)*3,b})}return{v,t}}
function drawTiles(gl,T,M){let s=-1,e=0,N=0;const out=b=>{let f=31;for(let i=0;i<8;i++){const x=b[i&1?3:0],y=b[i&2?4:1],z=b[i&4?5:2],X=M[0]*x+M[4]*y+M[8]*z+M[12],Y=M[1]*x+M[5]*y+M[9]*z+M[13],W=M[3]*x+M[7]*y+M[11]*z+M[15];f&=(X<-W?1:0)|(X>W?2:0)|(Y<-W?4:0)|(Y>W?8:0)|(W<0?16:0);if(!f)return 0}return f};
 for(const t of T){if(out(t.b))continue;if(t.s==e&&s>=0){e+=t.n;continue}if(s>=0){gl.drawArrays(gl.TRIANGLES,s,e-s);N+=e-s}s=t.s;e=t.s+t.n}if(s>=0){gl.drawArrays(gl.TRIANGLES,s,e-s);N+=e-s}return N}
function plateDraw(c){const g=c.getContext('2d'),F='"Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif';g.fillStyle='#ffffff';g.fillRect(0,0,1428,4096);g.textAlign='center';g.textBaseline='middle';
 PNAME.forEach((k,i)=>{const[n,s]=k.split('|'),x=(i%7)*204,y=(i/7|0)*64;if(s=='0'&&/^[AB]\d{3}/.test(n)){/* 教育学部: 黒い札に白い字 */const[a,...b]=n.split(' ');g.fillStyle='#1d1e20';g.fillRect(x+1,y+1,202,62);g.fillStyle='#f2f2ee';g.font=`bold 26px ${F}`;g.fillText(a,x+102,y+19);g.font=`bold ${Math.min(26,186/[...b.join(' ')].length)|0}px ${F}`;g.fillText(b.join(' '),x+102,y+46);return}if(s>3){/* 背景のない文字 */g.clearRect(x,y,204,64);const z=Math.min(54,190/[...n].length*(/^[\x20-\x7e]+$/.test(n)?1.45:1));g.font=`bold ${z|0}px ${F}`;if(s=='4'){g.fillStyle='#e2b41c';g.fillText(n,x+104,y+36)}g.fillStyle=s=='4'?'#1c3fa8':s=='5'?'#26282a':s=='7'?'#ffffff':'#a3a6a4';g.fillText(n,x+102,y+33);return}g.fillStyle=s=='1'?'#b9834e':s=='3'?'#cf3f6b':s=='2'?'#f4f4f0':'#24504a';g.fillRect(x+1,y+1,202,62);if(s=='2'){g.fillStyle='#8a8d8f';g.fillRect(x+1,y+58,202,5)}g.fillStyle=s=='1'?'#35200f':s=='2'?'#24282b':'#ffffff';const z=Math.min(s=='0'?38:46,186/[...n].length*(/^[\x20-\x7e]+$/.test(n)?1.6:1));g.font=`bold ${z|0}px ${F}`;g.fillText(n,x+102,y+33)})}
function shellSeat(){const K=[[-.245,.405,.17],[-.215,.432,.205],[-.10,.418,.225],[.04,.405,.232],[.15,.44,.232],[.205,.54,.228],[.232,.66,.215],[.258,.76,.175],[.268,.795,.115]],N=16,M=8,o=[],cr=(a,b,c,d,t)=>.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
 const P=(i,j,e)=>{const t=Math.min(i/N*(K.length-1),K.length-1.001),k=t|0,f=t-k,g=n=>K[Math.max(0,Math.min(K.length-1,n))],c=[0,1,2].map(q=>cr(g(k-1)[q],g(k)[q],g(k+1)[q],g(k+2)[q],f)),s=j/M*2-1,b=Math.pow(Math.abs(s),3),y=Math.min(1,Math.max(0,(c[1]-.44)/.2));return[c[0]-b*.03*y+(y>.5?1:0)*e,c[1]+b*.045*(1-y)-(1-y)*e,c[2]*s]};
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],X=(a,b)=>{const n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l=Math.hypot(...n)||1;return n.map(v=>v/l)};
 const V=(i,j,e,q)=>{const n=X(sub(P(i,Math.min(M,j+.5),0),P(i,Math.max(0,j-.5),0)),sub(P(Math.min(N,i+.5),j,0),P(Math.max(0,i-.5),j,0)));o.push(...P(i,j,e),...n.map(v=>v*q))};
 for(const[e,q]of[[0,1],[.012,-1]])for(let i=0;i<N;i++)for(let j=0;j<M;j++)for(const[a,b]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])V(i+a,j+b,e,q);return new Float32Array(o)}
function extraMesh(nav){const m=new Mesh();
 // 遊ぶ場所のふち: 低い生けがき、車道の所は赤と白の置き物
 const W=[1,1,1];for(let i=0;i<YARD.length;i++){const a=YARD[i],b=YARD[(i+1)%YARD.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.round(L/4),n=[(b[1]-a[1])/L,0,-(b[0]-a[0])/L];const pt=t=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
  const an=Math.atan2(b[1]-a[1],b[0]-a[0]),onRoad=c=>RD.road.some(r=>{const l=r[0];for(let i=0;i+1<l.length;i++)if(segD(c[0],c[1],[l[i],l[i+1]])<r[1]/2-.7){const q=Math.atan2(l[i+1][1]-l[i][1],l[i+1][0]-l[i][0]);if(Math.abs(Math.sin(q-an))>.62)return true}return false}),K=Math.round(L/1.3);let sd=i*7.3;const R=()=>{sd=Math.sin(sd*12.9898+4.1)*43758.5453;sd-=Math.floor(sd);return sd};
  for(let j=0;j<K;j++){const c=pt((j+.5)/K);if(nav.wd(...c)<.3)continue;if(onRoad(c))m.box(c[0],c[1],L/K-.12,.42,an,.02,.78,j%2?[.62,.61,.58]:[.45,.03,.02],5);else{const g=.8+.4*R();m.box(c[0],c[1],L/K+.05,.75+.2*R(),an,0,.85+.22*R(),[.105*g,.115*g,.045*g],25)}}}
 return m}
// 看板を付ける場所: 入り口の上。ドアの sn:[高さ,大きさ] で変える、sn:0 なら付けない (test/sign.js で、床やひさしとぶつからないか調べる)
function signList(nav){const o=[];IN.B.forEach((G,id)=>{const k=[];for(const d of G.doors){const q=d.o.sn;if(d.f||q===0||k.length>=4)continue;if(k.every(e=>Math.hypot(e[0]-d.p[0],e[1]-d.p[1])>22)){k.push(d.p);o.push([d.p[0]+d.n[0]*.14,d.p[1]+d.n[1]*.14,Math.atan2(d.n[0],d.n[1]),id,q?q[0]:G.man?3.05:3.35,q?q[1]:1])}}});
 return o}
function*createScene(gl,opt){
 const S={};
 const mk=(vs,fs)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,HEAD+s);gl.compileShader(h);gl.attachShader(p,h);(mk.L=mk.L||[]).push(h)}gl.linkProgram(p);return{p,u:{}}};
 const PR={};for(const k in SH)PR[k]=mk(...SH[k]);yield .05;
 for(const k in SH){const P=PR[k];if(!gl.getProgramParameter(P.p,gl.LINK_STATUS)&&!gl.isContextLost())throw new Error('シェーダー '+k+': '+gl.getProgramInfoLog(P.p)+mk.L.map(h=>gl.getShaderInfoLog(h)).filter(Boolean).join('\n').slice(0,600))}
 yield .12;
 const U=(P,n)=>n in P.u?P.u[n]:(P.u[n]=gl.getUniformLocation(P.p,n));
 const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
 const LM=gl.LINEAR_MIPMAP_LINEAR,RE=gl.REPEAT,CE=gl.CLAMP_TO_EDGE;
 const par=(w,mn)=>{gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mn);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(aniso)gl.texParameterf(gl.TEXTURE_2D,0x84FE,8)};
 const tex=(unit,N,int,fmt,data,wrap,min)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,int,N,N,0,fmt,gl.UNSIGNED_BYTE,data);gl.generateMipmap(gl.TEXTURE_2D);par(wrap,min)};
 tex(0,256,gl.RGBA8,gl.RGBA,noiseTex(),RE,LM);tex(11,512,gl.RGBA8,gl.RGBA,leafTex(),RE,LM);yield .2;
 const{m,foot}=buildSolids(),shm=buildShell();yield .28;const maps=buildMaps(foot);yield .5;
 tex(2,NT,gl.RGBA8,gl.RGBA,maps.A,CE,LM);tex(3,NT,gl.RGBA8,gl.RGBA,maps.B,CE,LM);tex(7,NT,gl.RGBA8,gl.RGBA,maps.C,CE,LM);tex(4,FT,gl.RGBA8,gl.RGBA,maps.F,CE,LM);tex(5,OT,gl.R8,gl.RED,maps.O,CE,LM);
 const trees=plant(maps),cs=cars(maps);yield .6;
 const nav=S.nav=makeNav(maps,trees,cs);S.maps=maps;yield .75;
 // 文字の絵
 const at=S.atlas=document.createElement('canvas');at.width=at.height=1024;const pc=document.createElement('canvas');pc.width=1428;pc.height=4096;const atT=gl.createTexture(),plT=gl.createTexture();S.redrawAtlas=()=>{atlasDraw(at);gl.activeTexture(gl.TEXTURE0+6);gl.bindTexture(gl.TEXTURE_2D,atT);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,at);gl.generateMipmap(gl.TEXTURE_2D);par(CE,LM);plateDraw(pc);gl.activeTexture(gl.TEXTURE0+8);gl.bindTexture(gl.TEXTURE_2D,plT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,pc);gl.generateMipmap(gl.TEXTURE_2D);par(CE,LM)};S.redrawAtlas();
 // --- 形
 const buf=(d,t=gl.ARRAY_BUFFER,u=gl.STATIC_DRAW)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,u);return b};
 const vao=(sets)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);for(const[b,st,div,at]of sets){gl.bindBuffer(gl.ARRAY_BUFFER,b);let o=0;for(const[l,n]of at){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,st*4,o*4);gl.vertexAttribDivisor(l,div);o+=n}}gl.bindVertexArray(null);return v};
 const V3K=[[0,3],[1,3],[2,1]],SL=[[0,3],[1,3],[2,2],[3,3],[4,1]];
 const gg=[];{const B=[-20000,-3000,-800,-300,-120,0,120,300,800,3000,20000];for(let j=0;j<B.length-1;j++)for(let i=0;i<B.length-1;i++){const a=B[i],b=B[i+1],c=B[j],d=B[j+1];gg.push(a,0,c,a,0,d,b,0,c,b,0,c,a,0,d,b,0,d)}}
 const gnd=vao([[buf(new Float32Array(gg)),3,0,[[0,3]]]]);
 const ex=extraMesh(nav);for(let i=0;i<ex.v.length;i++)m.v.push(ex.v[i]);
 const TIL=tiles(m.v),sv=TIL.v,solid=vao([[buf(sv),12,0,SL]]),nS=sv.length/12;m.v=null;const hv=new Float32Array(shm.v),shell=vao([[buf(hv),12,0,SL]]),nH=hv.length/12;shm.v=null;yield .82;
 // --- 建物の中: 箱を並べて描く。部屋ごとに分けて、近いものだけ
 const cubeV=(()=>{const v=[],F=[[[0,1,0],[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],[[0,-1,0],[-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1]],[[1,0,0],[1,0,1],[1,0,-1],[1,1,-1],[1,1,1]],[[-1,0,0],[-1,0,-1],[-1,0,1],[-1,1,1],[-1,1,-1]],[[0,0,1],[-1,0,1],[1,0,1],[1,1,1],[-1,1,1]],[[0,0,-1],[1,0,-1],[-1,0,-1],[-1,1,-1],[1,1,-1]]];for(const[n,...c]of F)for(const i of[0,1,2,0,2,3])v.push(c[i][0]/2,c[i][1],c[i][2]/2,...n);return new Float32Array(v)})(),cubeB=buf(cubeV);
 const boxes=(b,off,n)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,cubeB);for(const l of[0,1]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,24,l*12)}gl.bindBuffer(gl.ARRAY_BUFFER,b);for(let l=0;l<3;l++){gl.enableVertexAttribArray(5+l);gl.vertexAttribPointer(5+l,4,gl.FLOAT,false,48,off*4+l*16);gl.vertexAttribDivisor(5+l,1)}gl.bindVertexArray(null);return{v,n:36,i:n}};
 const IND_=IN.B.map(G=>{let fs=null;if(G.nf>2){/* 階の多い建物は階ごとに分けて、近い階だけ描く */const K=Array.from({length:G.nf},()=>[]);for(let i=0;i<G.d.length;i+=12)K[Math.max(0,Math.min(G.nf-1,Math.floor((G.d[i+1]+.2)/3.8)))].push(i);const s=new Float32Array(G.d.length);let o=0;fs=K.map(k=>{const a=o;for(const i of k){s.set(G.d.subarray(i,i+12),o);o+=12}return[a,k.length]});G.d=s}let n=G.d.length;for(const r of G.rooms)n+=r.d.length;const a=new Float32Array(n);a.set(G.d);let o=G.d.length;const b=buf(a);const rooms=G.rooms.map(r=>{a.set(r.d,o);const v=boxes(b,o,r.d.length/12);o+=r.d.length;return{v,x:r.x,z:r.z,R:r.R+1,f:r.f,s:r.s}});gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);const m=boxes(b,0,G.d.length/12),ms=fs&&fs.map(([o,n])=>boxes(b,o,n));G.d=null;G.rooms=null;return{m,ms,rooms,bb:G.bb}});
 const TG=IN.B.find(G=>G.man),TI_=IN.B.indexOf(TG),LAMP=new Float32Array(192),nL=TG?Math.min(16,TG.lamps.length):0;if(TG)TG.lamps.slice(0,16).forEach((l,i)=>{const p=Math.abs(l.p),u0=l.p<0?l.u0+l.p*(l.n-1):l.u0;LAMP.set([l.ax,l.c,u0,p,l.n,l.x0??l.c-l.hw-.2,l.x1??l.c+l.hw+.2,l.y,l.lo-.15,l.hi+.15,l.f,l.tint||0],i*12)});const BR=TG?[Math.cos(TG.a),Math.sin(TG.a)]:[1,0];
 // なめらかないすの座面 (1つの形を数だけ描く)
 const CH_=TG&&TG.chairs.length?(()=>{const sv=shellSeat(),b=buf(sv),v=boxes(buf(new Float32Array(TG.chairs)),0,TG.chairs.length/12);gl.bindVertexArray(v.v);gl.bindBuffer(gl.ARRAY_BUFFER,b);for(const l of[0,1])gl.vertexAttribPointer(l,3,gl.FLOAT,false,24,l*12);gl.bindVertexArray(null);v.n=sv.length/6;return v})():null;
 // 開け閉めする戸
 const LEAF=TG?TG.leaf.map(l=>{const p=rotA(...(l.ax?[l.c,l.h+l.d*l.w/2]:[l.h+l.d*l.w/2,l.c]),TG.a);return{l,x:p[0],z:p[1],f:l.f,a:l.o.held?1:0,held:!!l.o.held,n:rotA(l.ax?1:0,l.ax?0:1,TG.a)}}):[];S.leaves=LEAF;{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,80*48,gl.DYNAMIC_DRAW);S.bx={b,d:new Float32Array(960),i:0,v:boxes(b,0,0)}}const lfB=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,lfB);gl.bufferData(gl.ARRAY_BUFFER,900*48,gl.DYNAMIC_DRAW);const lfV=boxes(lfB,0,0);const evB=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,evB);gl.bufferData(gl.ARRAY_BUFFER,400*48,gl.DYNAMIC_DRAW);const evV=boxes(evB,0,0);
 const hm=hillMesh();const hill=vao([[buf(hm.V),6,0,[[0,3],[1,3]]]]);gl.bindVertexArray(hill);buf(hm.I,gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);yield .9;
 const Q4=new Float32Array([-1,-1,0,1,-1,0,-1,1,0,1,1,0]),quad=buf(Q4),full=vao([[quad,3,0,[[0,3]]]]);
 const inst=(mesh,data,st,at,lay=V3K,ms=7)=>({v:vao([[buf(mesh),ms,0,lay],[buf(data),st,1,at]]),n:mesh.length/ms,i:data.length/st});
 const dyn=(mesh,max,st,at,lay,ms)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,max*st*4,gl.DYNAMIC_DRAW);return{b,st,d:new Float32Array(max*st),v:vao([[buf(mesh),ms,0,lay],[b,st,1,at]]),n:mesh.length/ms,i:0,max}};
 const up=o=>{if(o.i){gl.bindBuffer(gl.ARRAY_BUFFER,o.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,o.d.subarray(0,o.i*o.st))}};
 const IA=[[5,4],[6,4],[7,3]];const hs=houses(),HO=inst(houseMesh(),new Float32Array(hs.flat()),11,IA),CK=[0,1].map(k=>cs.filter(c=>(c[4]<4)==!!k)),CS=CK.map((l,k)=>[0,1].map(d=>dyn(carMesh(k,d),l.length,11,IA,V3K,7))),CA=CK.map((l,k)=>inst(carMesh(k,0),new Float32Array(l.flat()),11,IA));
 const TM=[[treeMesh(0,0),treeMesh(0,1)],[treeMesh(1,0),treeMesh(1,1)],[treeMesh(2,0),treeMesh(2,1)],[treeMesh(3,0),treeMesh(3,1)],[treeMesh(4,0),treeMesh(4,1)],[treeMesh(5,0),treeMesh(5,1)],[treeMesh(6,0),treeMesh(6,1)],[treeMesh(7,0),treeMesh(7,1)],[treeMesh(8,0),treeMesh(8,1)]],TA=[[5,4],[6,4]];const TS=TM.map(r=>r.map(me=>dyn(me,trees.length,8,TA,V3K,7)));
 {const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+10);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,1024,1024,0,gl.RED,gl.UNSIGNED_BYTE,twigTex());gl.generateMipmap(gl.TEXTURE_2D);par(CE,LM)}
 const TWG=[inst(twigCards(3),new Float32Array(trees.filter(t=>t[7]==2||t[7]==7).flat()),8,TA),inst(coneCards(3),new Float32Array(trees.filter(t=>t[7]==4).flat()),8,TA)];
 const allT=[0,1,2,3,4,5,6,7,8].map(k=>inst(TM[k][1],new Float32Array(trees.filter(t=>t[7]==k).flat()),8,TA));
 const sortTrees=(e,f,near)=>{for(const r of TS)for(const t of r)t.i=0;const nx=near*near;for(const t of trees){const dx=t[0]-e[0],dz=t[2]-e[2],d=dx*dx+dz*dz;if(d>600&&Math.abs(f[1])<.75&&dx*f[0]+dz*f[2]<Math.sqrt(d)*.12)continue;const q=TS[t[7]][d<nx?1:0];q.d.set(t,q.i++*8)}for(const r of TS)for(const t of r)up(t);CK.forEach((l,k)=>{const r=CS[k];r[0].i=r[1].i=0;for(const c of l){const dx=c[0]-e[0],dz=c[2]-e[2],d=dx*dx+dz*dz;if(d>300&&Math.abs(f[1])<.75&&dx*f[0]+dz*f[2]<Math.sqrt(d)*.12)continue;const q=r[d<(opt.low?900:2000)?1:0];q.d.set(c,q.i++*11)}up(r[0]);up(r[1])})};
 let s2=99;const r2=()=>{s2=Math.imul(s2^s2>>>15,2246822519)+0x9e3779b9|0;s2^=s2>>>13;return(s2>>>0)/4294967296};const rn=(n,st)=>Float32Array.from({length:n*st},r2);
 const RA=[[5,4],[6,4]];const NL=5200,ld=rn(NL,8);for(let i=0;i<NL;i++)ld[i*8+4]=i%30==0?1:0;const LE=inst(Q4,ld,8,RA,[[0,3]],3);
 const sm=[];for(let i=0;i<=40;i++)sm.push(i/40,-1,0,i/40,1,0);const ST=inst(new Float32Array(sm),rn(90,8),8,RA,[[0,3]],3);
 const tf=[];for(let i=0;i<3;i++){const a=i*2.09,c=Math.cos(a)*.05,s=Math.sin(a)*.05,u=Math.cos(a+1.2)*.07,w=Math.sin(a+1.2)*.07;tf.push(-c+u,0,-s+w,c+u,0,s+w,u*2.4,1,w*2.4)}const TU=inst(new Float32Array(tf),rn(opt.low?2600:5200,4),4,[[5,4]],[[0,3]],3);
 // 人と鬼
 const CL=[[0,3],[1,3],[2,3],[3,1],[4,1]],CI=[[5,4],[6,4],[7,4]];const HU=dyn(humanMesh(),14,12,CI,CL,11),ON=dyn(oniMesh(),14,12,CI,CL,11);S.ph=makePeople(gl,opt.low);HU.j=[1.20,.96,.80,.43];ON.j=[1.30,1.0,.80,.43];
 // 看板・コイン・うちわ
 const TL=[[0,3],[1,3],[2,2]],TI=[[5,4],[6,4]],uv=(x,y,w,h)=>[x/1024,y/1024,(x+w)/1024,(y+h)/1024];
 const flat=(w,h,y0,U2,z=0)=>{const[a,b,c,d]=U2,p=[[-w,y0,a,d],[w,y0,c,d],[w,y0+h,c,b],[-w,y0,a,d],[w,y0+h,c,b],[-w,y0+h,a,b]];return p.flatMap(([x,y,u,v])=>[x,y,z,0,0,1,u,v])};
 const sg=signList(nav),SI=SIGNS.map((_,i)=>{const L=sg.filter(e=>e[3]==i);if(!L.length)return null;return inst(new Float32Array(flat(2.5,.92,0,uv((i%2)*512+3,(i>>1)*64+2,506,60))),new Float32Array(L.flatMap(e=>[e[0],e[4],e[1],e[2],e[5]||1,0,0,0])),8,TI,TL,8)}).filter(Boolean);S.signs=sg;
  // 部屋の札: 建物ごと
 const PLM=[.24,.13,.13,.27].map((w,k)=>new Float32Array(flat(k>2?.33:k?.145:w,k>2?.10:k?.115:w*.62,k>2?-.05:k?-.0575:0,uv(1024/1428,.25,202*1024/1428,15.5)))),PL=IN.B.map(G=>{const o=[];for(let k=0;k<4;k++){const L=IN.plates.filter(p=>(p[5]||0)==k&&p[0]>G.bb[0]-2&&p[0]<G.bb[2]+2&&p[2]>G.bb[1]-2&&p[2]<G.bb[3]+2&&(p[6]??nav.bld(p[0],p[2]))==G.i);if(L.length)o.push(inst(PLM[k],new Float32Array(L.flatMap(p=>{const i=PNAME.indexOf(p[4]+'|'+k);return[p[0],p[1],p[2],p[3],p[7]||1,(i%7)*204/1428,(i/7|0)*64/4096,1]})),8,TI,TL,8))}return o});
 const OP=(L=>L.length&&inst(new Float32Array(flat(.5,.3069,0,uv(1024/1428,.25,202*1024/1428,15.5))),new Float32Array(L.flatMap(p=>{const i=PNAME.indexOf(p[4]+'|'+p[5]);return[p[0],p[1],p[2],p[3],p[7]||1,(i%7)*204/1428,(i/7|0)*64/4096,0]})),8,TI,TL,8))(IN.plates.filter(p=>p[5]>3));
 const cm=[];{const N=20,T=.055,gold=[640/1024,900/1024],V=(a,r,z,n)=>[Math.cos(a)*r,Math.sin(a)*r,z,...n,(128+(n[2]<0?-1:1)*Math.cos(a)*122*r/.42)/1024,(896-Math.sin(a)*122*r/.42)/1024];for(let i=0;i<N;i++){const a=i/N*6.2832,b=(i+1)/N*6.2832;for(const s of[1,-1])cm.push(...V(0,0,s*T,[0,0,s]),...V(a,.42,s*T,[0,0,s]),...V(b,.42,s*T,[0,0,s]));const R=(a,z)=>[Math.cos(a)*.42,Math.sin(a)*.42,z,Math.cos(a),Math.sin(a),0,...gold];cm.push(...R(a,-T),...R(b,-T),...R(b,T),...R(a,-T),...R(b,T),...R(a,T))}}
 const CO=dyn(new Float32Array(cm),80,8,TI,TL,8),FA=dyn(new Float32Array(flat(.62,1.24,-.62,uv(256,768,256,256))),12,8,TI,TL,8);
 const PA=dyn(Q4,260,8,RA,[[0,3]],3);S.parts=PA;S.hu=HU;S.on=ON;S.co=CO;S.fa=FA;
 // 旗
 const fl=[],fm=[],m2=new Mesh();const addF=(p,h,s,c,k=0)=>{if(nav.dist(p[0],p[1],0)<.3)return;fl.push(p[0],h,p[1],s,...lin(c),k);m2.box(p[0],p[1],.12,.12,0,0,h+.2,[.8,.8,.78],5)};
 {const G=IN.B.find(G=>G.b.k=='hq'),d=G.doors[0],t=[-d.n[1],d.n[0]];['#f3f1ea','#1b8f8a','#d8231a'].forEach((c,i)=>addF([d.p[0]+d.n[0]*19+t[0]*(i*5-14),d.p[1]+d.n[1]*19+t[1]*(i*5-14)],11,2.6,c))}
 for(let j=0;j<6;j++)for(let i=0;i<12;i++){const a=i/12,b=(i+1)/12,c=j/6,d=(j+1)/6;fm.push(a,c,0,b,c,0,b,d,0,a,c,0,b,d,0,a,d,0)}const FL=inst(new Float32Array(fm),new Float32Array(fl),8,RA,[[0,3]],3);
 const pv=new Float32Array(m2.v),pole=vao([[buf(pv),12,0,SL]]),nP=pv.length/12;
 yield .95;
 // --- 影: 遊ぶ場所にぴったり合わせる
 const SZ=opt.low?2048:3072,st=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,st);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,SZ,SZ,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,CE],[gl.TEXTURE_WRAP_T,CE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,a,b);
 const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,st,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 const LV=look(SUN.map(v=>v*900),[0,0,0],[0,1,0]);const bb=[1e9,-1e9,1e9,-1e9,1e9,-1e9];for(const[x,z]of YARD)for(const y of[0,16]){const k=1.06,p=[x*k,y,z*k];for(let i=0;i<3;i++){const v=LV[i]*p[0]+LV[i+4]*p[1]+LV[i+8]*p[2]+LV[i+12];bb[i*2]=Math.min(bb[i*2],v);bb[i*2+1]=Math.max(bb[i*2+1],v)}}
 const SM=mul(ortho(bb[0],bb[1],bb[2],bb[3],-bb[5]-130,-bb[4]+20),LV);
 const draw=o=>{if(o.i){gl.bindVertexArray(o.v);gl.drawArraysInstanced(gl.TRIANGLES,0,o.n,o.i)}},strip=(o,n)=>{gl.bindVertexArray(o.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,o.n,n)};
 gl.viewport(0,0,SZ,SZ);gl.clearDepth(1);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);
 const dset=k=>{gl.useProgram(PR[k].p);gl.uniformMatrix4fv(U(PR[k],'uVP'),false,SM);const q=U(PR[k],'uDir');if(q)gl.uniform2fv(q,WIND)};
 dset('dsolid');gl.bindVertexArray(solid);gl.drawArrays(gl.TRIANGLES,0,nS);gl.bindVertexArray(shell);gl.drawArrays(gl.TRIANGLES,0,nH);gl.bindVertexArray(pole);gl.drawArrays(gl.TRIANGLES,0,nP);dset('dtree');for(const t of allT)draw(t);dset('dinst');draw(HO);CA.forEach(draw);
 gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 S.stats={shell:nH/3,trees:trees.length,houses:hs.length,cars:cs.length,solid:nS/3,hill:hm.I.length/3,human:HU.n/3,oni:ON.n/3};
 // 中がすけて見えるガラス (furnish.js が GLS にためた面)
 const gv=[];for(const[x0,z0,x1,z1,y0,y1]of GLS){const l=Math.hypot(x1-x0,z1-z0),n=[(z1-z0)/l,0,(x0-x1)/l];for(const[x,y,z]of[[x0,y0,z0],[x1,y0,z1],[x1,y1,z1],[x0,y0,z0],[x1,y1,z1],[x0,y1,z0]])gv.push(x,y,z,...n)}const nG=gv.length/6,gv2=[],glB=buf(new Float32Array([...gv,...new Array(SWL.length*36).fill(0)]),gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW),gla=vao([[glB,6,0,[[0,3],[1,3]]]]);
 S.render=(W,H,cam,w)=>{const as=W/H,P=persp(cam.fov*Math.PI/180,as,cam.near||.35,16500),VW=look(cam.eye,cam.tgt,cam.up||[0,1,0]),VP=mul(P,VW),fw=vnorm(vsub(cam.tgt,cam.eye));S.VP=VP;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.colorMask(true,true,true,true);gl.depthMask(true);gl.clearStencil(0);gl.clear(gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
  if(!S.q||S.q--<=0||cam.cut){sortTrees(cam.eye,fw,w.lod||70);S.q=4}
  const foc=w.focus,off=w.travel,fr=x=>x-Math.floor(x);
  const set=k=>{const Pn=PR[k];gl.useProgram(Pn.p);const f=(n,v)=>{const l=U(Pn,n);if(l)gl.uniform1f(l,v)},v2=(n,a,b)=>{const l=U(Pn,n);if(l)gl.uniform2f(l,a,b)},v3=(n,v)=>{const l=U(Pn,n);if(l)gl.uniform3fv(l,v)};
   gl.uniformMatrix4fv(U(Pn,'uVP'),false,VP);{const l=U(Pn,'uSM');if(l)gl.uniformMatrix4fv(l,false,SM)}v3('uCam',cam.eye);v3('uSun',SUN);v3('uFocus',foc);f('uT',w.t);f('uW',w.w);f('uTravel',off);f('uDust',w.dust);f('uFlash',w.flash||0);
   const o=off*Math.SQRT1_2;v2('uO1',fr(o/420),fr(o/420));v2('uO2',fr(o*1.25/130),fr(o*1.25/130));v2('uO3',fr(w.cloud*.7071/1900),fr(w.cloud*.7071/1900));v2('uDir',...WIND);
   for(const[n,i]of[['uNoise',0],['uShadow',1],['uA',2],['uB',3],['uF',4],['uOc',5],['uAt',6],['uC',7],['uLf',11]]){const l=U(Pn,n);if(l)gl.uniform1i(l,i)}{const l=U(Pn,'uBr');if(l){gl.uniform2f(l,...BR);gl.uniform1f(U(Pn,'uFm'),fm(cb));gl.uniform1i(U(Pn,'uLN'),lampOn?nL:0);if(lampOn)gl.uniform4fv(U(Pn,'uL'),LAMP)}}return Pn};
  // 近い建物の中だけを描く
  const E=cam.eye,cb=cam.b??-1,cf=Math.max(0,Math.min((cb<0?2:IN.B[cb].nf)-1,Math.floor((E[1]+.1)/3.8))),fm=b=>Math.max(1,(b<0?2:IN.B[b].nf)-1),bd=B=>Math.hypot(Math.max(B[0]-E[0],0,E[0]-B[2]),Math.max(B[1]-E[2],0,E[2]-B[3])),lampOn=TG&&bd(TG.bb)<70;let nB=0,nR=0;
  gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);
  for(const o of[HU,ON,CO,FA,PA])up(o);
  {const q=set('char');for(const o of[HU,ON])if(o.i){gl.uniform4f(U(q,'uJ'),...o.j);const i=o.i;o.i-=o.hid||0;draw(o);o.i=i}}
  if(S.ph.list.length)S.ph.draw(set('photo'),0);
  {const q=set('room');gl.uniform1i(U(q,'uLN'),0);if(S.bx.i){gl.bindBuffer(gl.ARRAY_BUFFER,S.bx.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,S.bx.d.subarray(0,S.bx.i*12));gl.bindVertexArray(S.bx.v.v);gl.drawArraysInstanced(gl.TRIANGLES,0,36,S.bx.i)}IND_.forEach((I,b)=>{const d=bd(I.bb),me=b==cb;if(!me&&d>(cb<0?45:22))return;const t=b==TI_;gl.uniform1i(U(q,'uLN'),t?nL:0);gl.uniform1f(U(q,'uFm'),fm(b));if(I.ms)I.ms.forEach((m,k)=>{if(me?Math.abs(k-cf)<2:k<2){draw(m);nB+=m.i}});else{draw(I.m);nB+=I.m.i}const lf=(w.lifts||[]).filter(l=>l.E.b==b);if(lf.length){const o=[];for(const l of lf)liftCubes(o,l,me?cf:0,me?1:0);gl.bindBuffer(gl.ARRAY_BUFFER,evB);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(o.slice(0,400*12)));gl.bindVertexArray(evV.v);gl.drawArraysInstanced(gl.TRIANGLES,0,36,Math.min(400,o.length/12))}for(const r of I.rooms){const dx=r.x-E[0],dz=r.z-E[2],l=Math.hypot(dx,dz);if(l-r.R>(me?55:24)||(me?Math.abs(r.f-cf)>1:r.f>1)||(!r.s&&(me?r.f!=cf&&l-r.R>9:r.f&&(!cf||l-r.R>9)))||(l>r.R&&(dx*fw[0]+dz*fw[2])<-r.R))continue;draw(r.v);nB+=r.v.i;nR++}
     if(t&&CH_)draw(CH_);if(t){const o=[];for(const D of LEAF){if(Math.hypot(D.x-E[0],D.z-E[2])>38||me&&D.f!=cf&&Math.hypot(D.x-E[0],D.z-E[2])>10)continue;if(!D.held){let k=0;for(const a of w.act||[])if(a.f==D.f&&Math.hypot(a.x-D.x,a.z-D.z)<1.9){k=1}// カメラと自分のあいだにある戸も開ける (部屋に入ってすぐ、画面が戸だけになるのを防ぐ)
   if(!k&&w.focus&&(me?D.f==cf:!D.f||cf)){const x=w.focus[0]-E[0],z=w.focus[2]-E[2],l=x*x+z*z,q=l>.04?((D.x-E[0])*x+(D.z-E[2])*z)/l:0;if(q>.03&&q<1&&l<64&&Math.hypot(E[0]+x*q-D.x,E[2]+z*q-D.z)<.75)k=1}D.a+=(k-D.a)*Math.min(1,(w.dt??1)*9)}leafCubes(D.l,D.a,o)}if(o.length){const f=new Float32Array(o.slice(0,900*12));gl.bindBuffer(gl.ARRAY_BUFFER,lfB);gl.bufferSubData(gl.ARRAY_BUFFER,0,f);gl.bindVertexArray(lfV.v);gl.drawArraysInstanced(gl.TRIANGLES,0,36,f.length/12)}}});S.nB=nB;S.nR=nR;
   {gv2.length=0;const o=[];for(const D of SWL){if(Math.hypot(D.x-E[0],D.z-E[2])>60)continue;const cx=D.x+D.n[0]*D.w,cz=D.z+D.n[1]*D.w;let t=0;for(const a of w.act||[])if((a.f||0)==(D.f||0)&&Math.hypot(a.x-cx,a.z-cz)<2.1)t=1;D.a+=(t-D.a)*Math.min(1,(w.dt??1)*7);const c=Math.cos(D.a*1.5),s=Math.sin(D.a*1.5),u=[D.n[0]*c+D.k[0]*s,D.n[1]*c+D.k[1]*s],v=[-u[1],u[0]],T=Math.atan2(-u[1],u[0]);for(const[a,b,y0,y1,e0,e1,cl]of D.P){const m=(a+b)/2,e=(e0+e1)/2;o.push(D.x+u[0]*m+v[0]*e,D.y+y0,D.z+u[1]*m+v[1]*e,T,b-a,y1-y0,e1-e0,0,...cl,0)}const g=D.g;if(!g)continue;const A=[D.x+u[0]*g[0],D.z+u[1]*g[0]],B=[D.x+u[0]*g[1],D.z+u[1]*g[1]];for(const[p,y]of[[A,g[2]],[B,g[2]],[B,g[3]],[A,g[2]],[B,g[3]],[A,g[3]]]){const q=D.n[0]*D.k[1]-D.n[1]*D.k[0]>0?-1:1;gv2.push(p[0],D.y+y,p[1],v[0]*q,0,v[1]*q)}}
    if(o.length){gl.bindBuffer(gl.ARRAY_BUFFER,evB);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(o));gl.bindVertexArray(evV.v);gl.drawArraysInstanced(gl.TRIANGLES,0,36,o.length/12)}}}
  {const q=set('solid');gl.bindVertexArray(shell);gl.uniform1i(U(q,'uLN'),0);let u=-1;IN.B.forEach((G,b)=>{if(!G.vn)return;const k=b==cb?2:1;if(k!=u){gl.uniform1f(U(q,'uShell'),k);u=k}if(b==TI_&&lampOn)gl.uniform1i(U(q,'uLN'),nL);gl.drawArrays(gl.TRIANGLES,G.v0,G.vn);if(b==TI_)gl.uniform1i(U(q,'uLN'),0)});gl.uniform1f(U(q,'uShell'),0)}
  gl.bindVertexArray(solid);S.nT=drawTiles(gl,TIL.t,VP);gl.bindVertexArray(pole);gl.drawArrays(gl.TRIANGLES,0,nP);
  {const q=set('tex');gl.uniform1f(U(q,'uGlow'),.06);for(const o of SI)draw(o);gl.uniform1i(U(q,'uAt'),8);if(OP)draw(OP);PL.forEach((o,b)=>{if(bd(IN.B[b].bb)<(b==cb?1:12))for(const p of o)draw(p)});gl.uniform1i(U(q,'uAt'),6);gl.uniform1f(U(q,'uGlow'),.55);draw(CO);draw(FA)}
  set('inst');draw(HO);for(const r of CS)r.forEach(draw);set('tree');for(const r of TS)for(const t of r)draw(t);
  set('flag');draw(FL);if(w.tuft!==0){set('tuft');draw(TU)}
  set('hill');gl.bindVertexArray(hill);gl.drawElements(gl.TRIANGLES,hm.I.length,gl.UNSIGNED_INT,0);
  set('ground');gl.bindVertexArray(gnd);gl.drawArrays(gl.TRIANGLES,0,gg.length/3);
  const sk=set('sky');gl.uniformMatrix4fv(U(sk,'uIVP'),false,inv(VP));gl.bindVertexArray(full);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  if(w.leaves>1){set('leaf');strip(LE,Math.min(NL,w.leaves)|0)}
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  {const q=set('twig');gl.uniform1i(U(q,'uTw'),10);for(const t of TWG)draw(t)}
  if(GLS.some(g=>Math.hypot(g[0]-E[0],g[1]-E[2])<60)||SWL.some(g=>g.g&&Math.hypot(g.x-E[0],g.z-E[2])<60)){set('glass');if(gv2.length){gl.bindBuffer(gl.ARRAY_BUFFER,glB);gl.bufferSubData(gl.ARRAY_BUFFER,nG*24,new Float32Array(gv2))}gl.bindVertexArray(gla);gl.drawArrays(gl.TRIANGLES,0,nG+gv2.length/6)}
  // 人の影は重なっても濃くならないように1回だけ塗る
  gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);{const q=set('shad');for(const o of[HU,ON])if(o.i){gl.uniform4f(U(q,'uJ'),...o.j);draw(o)}}if(S.ph.list.length)S.ph.draw(set('photos'),1);gl.disable(gl.STENCIL_TEST);
  if(w.streak!==0){set('streak');strip(ST,ST.i)}
  if(PA.i){set('part');gl.bindVertexArray(PA.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,PA.i)}
  gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)};
 yield 1;return S}
