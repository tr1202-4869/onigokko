// ---------- 描画エンジン(ゲーム用) ----------
const AREAS=[['図書館','lib'],['講堂','hall'],['工学部','eng'],['教育学部','edu'],['美術・技術棟','tech'],['地域科学部','reg'],['全学共通教育','gen'],['応用生物科学部','agr'],['大学会館','union'],['本部棟','hq'],['総合研究棟',null,151,-43],['体育館','gym']];
const areaPolys=AREAS.map(([n,k,x,z])=>({n,P:D.b.filter(b=>k?b[0]==k:inPoly(x,z,b[4])).map(b=>b[4])}));
function areaAt(x,z,R=16){let b=null,m=R;for(const a of areaPolys)for(const P of a.P){const d=inPoly(x,z,P)?0:segD(x,z,[...P,P[0]]);if(d<m){m=d;b=a.n}}return b}
// 文字の絵: 看板12枚 + 単位コイン + うちわ
function atlasDraw(c){const g=c.getContext('2d'),F='"Dela Gothic One","Hiragino Kaku Gothic StdN","Yu Gothic",sans-serif';g.clearRect(0,0,1024,1024);g.textAlign='center';g.textBaseline='middle';
 AREAS.forEach(([n],i)=>{const x=(i%2)*512,y=(i>>1)*128;g.fillStyle='#17463a';g.fillRect(x+4,y+4,504,120);g.fillStyle='#f3ecd9';g.fillRect(x+14,y+14,484,4);g.fillRect(x+14,y+110,484,4);const s=Math.min(70,440/n.length);g.font=`${s|0}px ${F}`;g.fillText(n,x+256,y+66)});
 // コイン
 g.fillStyle='#b8790c';g.beginPath();g.arc(128,896,126,0,7);g.fill();g.fillStyle='#f6c02c';g.beginPath();g.arc(128,896,112,0,7);g.fill();g.fillStyle='#d8961a';g.beginPath();g.arc(128,896,98,0,7);g.fill();g.fillStyle='#ffd75a';g.beginPath();g.arc(128,896,92,0,7);g.fill();g.fillStyle='#7a4308';g.font=`84px ${F}`;g.fillText('単位',128,900);
 // うちわ
 g.fillStyle='#8a5a2b';g.fillRect(374,930,20,90);g.fillStyle='#f3ecd9';g.beginPath();g.ellipse(384,868,120,98,0,0,7);g.fill();g.fillStyle='#d3211a';g.beginPath();g.ellipse(384,868,108,87,0,0,7);g.fill();g.fillStyle='#fff6e0';g.font=`112px ${F}`;g.fillText('風',384,874);
 g.fillStyle='#c98a14';g.fillRect(520,776,240,240)}
function extraMesh(nav){const m=new Mesh();
 // しま模様のテープで囲む
 const W=[1,1,1];for(let i=0;i<YARD.length;i++){const a=YARD[i],b=YARD[(i+1)%YARD.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.round(L/4),n=[(b[1]-a[1])/L,0,-(b[0]-a[0])/L];const pt=t=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
  for(let j=0;j<k;j++){const p=pt(j/k),q=pt((j+1)/k),c=pt((j+.5)/k);const wp=nav.wd(...p),wq=nav.wd(...q);if(wp>.15)m.box(p[0],p[1],.10,.10,0,0,1.12,[.92,.30,.05],5,[.95,.95,.9]);if(wp>.05&&wq>.05&&nav.wd(...c)>.05)for(const[y0,y1]of[[.93,1.06],[.50,.60]]){const s=-.05;const M=[(p[0]+q[0])/2,(p[1]+q[1])/2],u=j*4;m.quad([p[0],y0,p[1]],[M[0],y0+s,M[1]],[M[0],y1+s,M[1]],[p[0],y1,p[1]],n,[u,y0],[u+2,y1],W,8);m.quad([M[0],y0+s,M[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[M[0],y1+s,M[1]],n,[u+2,y0],[u+4,y1],W,8)}}}
 // 噴水の石のふち
 {const c=MX(597,856),N=40;for(const[r0,r1,h,col]of[[7.4,8.4,.98,[.50,.47,.42]]])for(let i=0;i<N;i++){const f=(i,r,y)=>{const a=i/N*6.2832;return[c[0]+Math.cos(a)*r,y,c[1]+Math.sin(a)*r]},a=(i+.5)/N*6.2832,n=[Math.cos(a),0,Math.sin(a)];m.quad(f(i,r1,0),f(i+1,r1,0),f(i+1,r1,h),f(i,r1,h),n,[0,0],[1,h],col,5);m.quad(f(i,r0,0),f(i+1,r0,0),f(i+1,r0,h),f(i,r0,h),n.map(v=>-v),[0,0],[1,h],col.map(v=>v*.7),5);m.quad(f(i,r0,h),f(i+1,r0,h),f(i+1,r1,h),f(i,r1,h),[0,1,0],[0,0],[1,1],col.map(v=>v*1.15),5);m.quad(f(i,.8,.86),f(i+1,.8,.86),f(i+1,7.5,.86),f(i,7.5,.86),[0,1,0],[0,0],[1,1],[.05,.16,.18],9)}}
 return m}
// 看板を壁に付ける場所: 遊べる場所に面した長い壁
function signList(nav){const o=[];areaPolys.forEach((a,id)=>{const E=[];for(const P of a.P)for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<6.5)continue;for(const s of[1,-1]){const nx=(q[1]-p[1])/L*s,nz=-(q[0]-p[0])/L*s;for(const t of L>30?[.2,.5,.8]:[.5]){const x=mix(p[0],q[0],t),z=mix(p[1],q[1],t);if(inPoly(x+nx*.4,z+nz*.4,P)||nav.wd(x+nx*.5,z+nz*.5)<.3||nav.dist(x+nx*3,z+nz*3)<1)continue;let open=0;for(let r=3;r<30;r+=1.5){if(nav.wd(x+nx*r,z+nz*r)<.6)break;open=r}E.push([open+L*.1,x+nx*.09,z+nz*.09,Math.atan2(nx,nz),id])}}}
  E.sort((a,b)=>b[0]-a[0]);const k=[];for(const e of E){if(k.length>=3)break;if(k.every(f=>Math.hypot(e[1]-f[1],e[2]-f[2])>24)){k.push(e);o.push(e.slice(1))}}});return o}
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
 tex(0,256,gl.RGBA8,gl.RGBA,noiseTex(),RE,LM);yield .2;
 const{m,foot}=buildSolids();yield .28;const maps=buildMaps(foot);yield .5;
 tex(2,NT,gl.RGBA8,gl.RGBA,maps.A,CE,LM);tex(3,NT,gl.RGBA8,gl.RGBA,maps.B,CE,LM);tex(4,FT,gl.RGBA8,gl.RGBA,maps.F,CE,LM);tex(5,OT,gl.R8,gl.RED,maps.O,CE,LM);
 const trees=plant(maps),cs=cars(maps);yield .6;
 const nav=S.nav=makeNav(maps,trees,cs);S.maps=maps;yield .75;
 // 文字の絵
 const at=S.atlas=document.createElement('canvas');at.width=at.height=1024;const atT=gl.createTexture();S.redrawAtlas=()=>{atlasDraw(at);gl.activeTexture(gl.TEXTURE0+6);gl.bindTexture(gl.TEXTURE_2D,atT);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,at);gl.generateMipmap(gl.TEXTURE_2D);par(CE,LM)};S.redrawAtlas();
 // --- 形
 const buf=(d,t=gl.ARRAY_BUFFER,u=gl.STATIC_DRAW)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,u);return b};
 const vao=(sets)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);for(const[b,st,div,at]of sets){gl.bindBuffer(gl.ARRAY_BUFFER,b);let o=0;for(const[l,n]of at){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,st*4,o*4);gl.vertexAttribDivisor(l,div);o+=n}}gl.bindVertexArray(null);return v};
 const V3K=[[0,3],[1,3],[2,1]],SL=[[0,3],[1,3],[2,2],[3,3],[4,1]];
 const gg=[];{const B=[-20000,-3000,-800,-300,-120,0,120,300,800,3000,20000];for(let j=0;j<B.length-1;j++)for(let i=0;i<B.length-1;i++){const a=B[i],b=B[i+1],c=B[j],d=B[j+1];gg.push(a,0,c,a,0,d,b,0,c,b,0,c,a,0,d,b,0,d)}}
 const gnd=vao([[buf(new Float32Array(gg)),3,0,[[0,3]]]]);
 const ex=extraMesh(nav);for(let i=0;i<ex.v.length;i++)m.v.push(ex.v[i]);
 const sv=new Float32Array(m.v),solid=vao([[buf(sv),12,0,SL]]),nS=sv.length/12;m.v=null;yield .82;
 const hm=hillMesh();const hill=vao([[buf(hm.V),6,0,[[0,3],[1,3]]]]);gl.bindVertexArray(hill);buf(hm.I,gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);yield .9;
 const Q4=new Float32Array([-1,-1,0,1,-1,0,-1,1,0,1,1,0]),quad=buf(Q4),full=vao([[quad,3,0,[[0,3]]]]);
 const inst=(mesh,data,st,at,lay=V3K,ms=7)=>({v:vao([[buf(mesh),ms,0,lay],[buf(data),st,1,at]]),n:mesh.length/ms,i:data.length/st});
 const dyn=(mesh,max,st,at,lay,ms)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,max*st*4,gl.DYNAMIC_DRAW);return{b,st,d:new Float32Array(max*st),v:vao([[buf(mesh),ms,0,lay],[b,st,1,at]]),n:mesh.length/ms,i:0,max}};
 const up=o=>{if(o.i){gl.bindBuffer(gl.ARRAY_BUFFER,o.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,o.d.subarray(0,o.i*o.st))}};
 const IA=[[5,4],[6,4],[7,3]];const hs=houses(),HO=inst(houseMesh(),new Float32Array(hs.flat()),11,IA),CA=inst(carMesh(),new Float32Array(cs.flat()),11,IA);
 const TM=[[treeMesh(0,0),treeMesh(0,1)],[treeMesh(1,0),treeMesh(1,1)]],TA=[[5,4],[6,4]];const TS=TM.map(r=>r.map(me=>dyn(me,trees.length,8,TA,V3K,7)));
 const allT=[0,1].map(k=>inst(TM[k][1],new Float32Array(trees.filter(t=>t[7]==k).flat()),8,TA));
 const sortTrees=(e,f,near)=>{for(const r of TS)for(const t of r)t.i=0;const nx=near*near;for(const t of trees){const dx=t[0]-e[0],dz=t[2]-e[2],d=dx*dx+dz*dz;if(d>600&&dx*f[0]+dz*f[2]<Math.sqrt(d)*.12)continue;const q=TS[t[7]][d<nx?1:0];q.d.set(t,q.i++*8)}for(const r of TS)for(const t of r)up(t)};
 let s2=99;const r2=()=>{s2=Math.imul(s2^s2>>>15,2246822519)+0x9e3779b9|0;s2^=s2>>>13;return(s2>>>0)/4294967296};const rn=(n,st)=>Float32Array.from({length:n*st},r2);
 const RA=[[5,4],[6,4]];const NL=5200,ld=rn(NL,8);for(let i=0;i<NL;i++)ld[i*8+4]=i%30==0?1:0;const LE=inst(Q4,ld,8,RA,[[0,3]],3);
 const sm=[];for(let i=0;i<=40;i++)sm.push(i/40,-1,0,i/40,1,0);const ST=inst(new Float32Array(sm),rn(90,8),8,RA,[[0,3]],3);
 const tf=[];for(let i=0;i<3;i++){const a=i*2.09,c=Math.cos(a)*.05,s=Math.sin(a)*.05,u=Math.cos(a+1.2)*.07,w=Math.sin(a+1.2)*.07;tf.push(-c+u,0,-s+w,c+u,0,s+w,u*2.4,1,w*2.4)}const TU=inst(new Float32Array(tf),rn(opt.low?2600:5200,4),4,[[5,4]],[[0,3]],3);
 // 人と鬼
 const CL=[[0,3],[1,3],[2,3],[3,1],[4,1]],CI=[[5,4],[6,4],[7,4]];const HU=dyn(humanMesh(),14,12,CI,CL,11),ON=dyn(oniMesh(),14,12,CI,CL,11);HU.j=[1.20,.96,.80,.43];ON.j=[1.30,1.0,.80,.43];
 // 看板・コイン・うちわ
 const TL=[[0,3],[1,3],[2,2]],TI=[[5,4],[6,4]],uv=(x,y,w,h)=>[x/1024,y/1024,(x+w)/1024,(y+h)/1024];
 const flat=(w,h,y0,U2,z=0)=>{const[a,b,c,d]=U2,p=[[-w,y0,a,d],[w,y0,c,d],[w,y0+h,c,b],[-w,y0,a,d],[w,y0+h,c,b],[-w,y0+h,a,b]];return p.flatMap(([x,y,u,v])=>[x,y,z,0,0,1,u,v])};
 const sg=signList(nav),SI=AREAS.map((_,i)=>{const L=sg.filter(e=>e[3]==i);if(!L.length)return null;return inst(new Float32Array(flat(2.6,1.3,0,uv((i%2)*512+4,(i>>1)*128+4,504,120))),new Float32Array(L.flatMap(e=>[e[0],3.1,e[1],e[2],1,0,0,0])),8,TI,TL,8)}).filter(Boolean);S.signs=sg;
 const cm=[];{const N=20,T=.055,gold=[640/1024,900/1024],V=(a,r,z,n)=>[Math.cos(a)*r,Math.sin(a)*r,z,...n,(128+(n[2]<0?-1:1)*Math.cos(a)*122*r/.42)/1024,(896-Math.sin(a)*122*r/.42)/1024];for(let i=0;i<N;i++){const a=i/N*6.2832,b=(i+1)/N*6.2832;for(const s of[1,-1])cm.push(...V(0,0,s*T,[0,0,s]),...V(a,.42,s*T,[0,0,s]),...V(b,.42,s*T,[0,0,s]));const R=(a,z)=>[Math.cos(a)*.42,Math.sin(a)*.42,z,Math.cos(a),Math.sin(a),0,...gold];cm.push(...R(a,-T),...R(b,-T),...R(b,T),...R(a,-T),...R(b,T),...R(a,T))}}
 const CO=dyn(new Float32Array(cm),80,8,TI,TL,8),FA=dyn(new Float32Array(flat(.62,1.24,-.62,uv(256,768,256,256))),12,8,TI,TL,8);
 const PA=dyn(Q4,260,8,RA,[[0,3]],3);S.parts=PA;S.hu=HU;S.on=ON;S.co=CO;S.fa=FA;
 // 旗
 const fl=[],fm=[],m2=new Mesh();const addF=(x,y,h,s,c,k=0)=>{const p=MX(x,y);if(nav.wd(p[0],p[1])<.3)return;fl.push(p[0],h,p[1],s,...lin(c),k);m2.box(p[0],p[1],.12,.12,0,0,h+.2,[.8,.8,.78],5)};
 for(let i=0;i<3;i++)addF(548+i*7,952-i*1.4,14,3.2,['#f3f1ea','#1b8f8a','#d8231a'][i]);for(let i=0;i<6;i++)addF(452+i*24,727-i*4,5,2,'#e8a317',1);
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
 dset('dsolid');gl.bindVertexArray(solid);gl.drawArrays(gl.TRIANGLES,0,nS);gl.bindVertexArray(pole);gl.drawArrays(gl.TRIANGLES,0,nP);dset('dtree');for(const t of allT)draw(t);dset('dinst');draw(HO);draw(CA);
 gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 S.stats={trees:trees.length,houses:hs.length,cars:cs.length,solid:nS/3,hill:hm.I.length/3,human:HU.n/3,oni:ON.n/3};
 S.render=(W,H,cam,w)=>{const as=W/H,P=persp(cam.fov*Math.PI/180,as,.35,16500),VW=look(cam.eye,cam.tgt,cam.up||[0,1,0]),VP=mul(P,VW),fw=vnorm(vsub(cam.tgt,cam.eye));S.VP=VP;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.colorMask(true,true,true,true);gl.depthMask(true);gl.clearStencil(0);gl.clear(gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
  if(!S.q||S.q--<=0||cam.cut){sortTrees(cam.eye,fw,w.lod||70);S.q=4}
  const foc=w.focus,off=w.travel,fr=x=>x-Math.floor(x);
  const set=k=>{const Pn=PR[k];gl.useProgram(Pn.p);const f=(n,v)=>{const l=U(Pn,n);if(l)gl.uniform1f(l,v)},v2=(n,a,b)=>{const l=U(Pn,n);if(l)gl.uniform2f(l,a,b)},v3=(n,v)=>{const l=U(Pn,n);if(l)gl.uniform3fv(l,v)};
   gl.uniformMatrix4fv(U(Pn,'uVP'),false,VP);{const l=U(Pn,'uSM');if(l)gl.uniformMatrix4fv(l,false,SM)}v3('uCam',cam.eye);v3('uSun',SUN);v3('uFocus',foc);f('uT',w.t);f('uW',w.w);f('uTravel',off);f('uDust',w.dust);f('uFlash',w.flash||0);
   const o=off*Math.SQRT1_2;v2('uO1',fr(o/420),fr(o/420));v2('uO2',fr(o*1.25/130),fr(o*1.25/130));v2('uO3',fr(w.cloud*.7071/1900),fr(w.cloud*.7071/1900));v2('uDir',...WIND);
   for(const[n,i]of[['uNoise',0],['uShadow',1],['uA',2],['uB',3],['uF',4],['uOc',5],['uAt',6]]){const l=U(Pn,n);if(l)gl.uniform1i(l,i)}return Pn};
  gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);
  for(const o of[HU,ON,CO,FA,PA])up(o);
  {const q=set('char');for(const o of[HU,ON])if(o.i){gl.uniform4f(U(q,'uJ'),...o.j);draw(o)}}
  set('solid');gl.bindVertexArray(solid);gl.drawArrays(gl.TRIANGLES,0,nS);gl.bindVertexArray(pole);gl.drawArrays(gl.TRIANGLES,0,nP);
  {const q=set('tex');gl.uniform1f(U(q,'uGlow'),.06);for(const o of SI)draw(o);gl.uniform1f(U(q,'uGlow'),.55);draw(CO);draw(FA)}
  set('inst');draw(HO);draw(CA);set('tree');for(const r of TS)for(const t of r)draw(t);
  set('flag');draw(FL);if(w.tuft!==0){set('tuft');draw(TU)}
  set('hill');gl.bindVertexArray(hill);gl.drawElements(gl.TRIANGLES,hm.I.length,gl.UNSIGNED_INT,0);
  set('ground');gl.bindVertexArray(gnd);gl.drawArrays(gl.TRIANGLES,0,gg.length/3);
  const sk=set('sky');gl.uniformMatrix4fv(U(sk,'uIVP'),false,inv(VP));gl.bindVertexArray(full);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  if(w.leaves>1){set('leaf');strip(LE,Math.min(NL,w.leaves)|0)}
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  // 人の影は重なっても濃くならないように1回だけ塗る
  gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);{const q=set('shad');for(const o of[HU,ON])if(o.i){gl.uniform4f(U(q,'uJ'),...o.j);draw(o)}}gl.disable(gl.STENCIL_TEST);
  if(w.streak!==0){set('streak');strip(ST,ST.i)}
  if(PA.i){set('part');gl.bindVertexArray(PA.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,PA.i)}
  gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)};
 yield 1;return S}
