// ---------- 家具 ----------
// 体育館の壁: 下は赤茶の板、上は明るい壁。長い側に緑の手すりの通路 (絵だけ。頭より上なので当たりはない)
function gymWalls(c,G,f,q,B,LC){const wd=LC('#a87a58'),wl=LC('#8a5f42'),gr=LC('#2f9a5b'),cr=LC('#dcd8cc'),gl=LC('#dfeaf0'),top=c.top||7,w=q[2]-q[0],d=q[3]-q[1];
 for(let k=0;k<4;k++){const h=k&1,lo=h?q[0]:q[1],hi=h?q[2]:q[3],cc=q[k],s=k<2?1:-1,R=(u0,u1,t0,t1)=>{const a=cc+s*t0,b=cc+s*t1,m=Math.min(a,b),n=Math.max(a,b);return h?[u0,m,u1,n]:[m,u0,n,u1]};
  const gap=[];for(const e of c.dr)if(e.ax==(h?0:1)&&Math.abs(e.c-cc)<.2){const D=e.ex&&G.doors.find(o=>o.ax==e.ax&&Math.abs(o.c-e.c)<.1&&Math.abs(o.u-e.u)<.1),x=D?D.w+.14:1.08;gap.push([e.u-x,e.u+x])}gap.sort((a,b)=>a[0]-b[0]);
  const P=(a,b)=>{if(b-a<.3)return;B(R(a,b,0,.15),.1,2.7,wd);B(R(a,b,0,.18),0,.12,wl);B(R(a,b,0,.18),2.7,2.78,wl);const n=Math.max(1,Math.round((b-a)/1.9));for(let i=1;i<n;i++){const u=a+(b-a)*i/n;B(R(u-.02,u+.02,0,.165),.12,2.7,wl);if(i%3==1)B(R(u+.3,u+1.2,0,.17),.35,.75,LC('#e9e7df'),12)}};
  let u=lo+.1;for(const g of gap){P(u,g[0]);u=Math.max(u,g[1]);B(R(g[0]-.02,g[0]+.1,0,.2),0,2.4,gr);B(R(g[1]-.1,g[1]+.02,0,.2),0,2.4,gr);B(R(g[0]-.02,g[1]+.02,0,.2),2.3,2.44,gr)}P(u,hi-.1);
  const long=h?w>=d:d>w;if(long){B(R(lo+.1,hi-.1,.1,1.15),3.3,3.45,cr);B(R(lo+.1,hi-.1,1.13,1.19),3.24,3.62,gr);B(R(lo+.1,hi-.1,1.12,1.18),4.28,4.36,gr);B(R(lo+.1,hi-.1,1.14,1.16),3.95,3.99,gr);for(let v=lo+.6;v<hi-.3;v+=2.2)B(R(v,v+.05,1.12,1.18),3.6,4.3,gr)}else B(R(lo+.1,hi-.1,.08,.16),3.3,3.5,gr);
  if(top>6){const n=Math.floor((hi-lo-1)/2.6);for(let i=0;i<n;i++){const v=(lo+hi)/2+(i-n/2)*2.6;B(R(v+.1,v+2.5,.08,.16),top-2.3,top-1.1,gl,5)}}
  if(k==(w>=d?0:1)){const m=lo+(hi-lo)*.7;B(R(m-.35,m+.35,.1,.2),top>6?4.0:3.6,top>6?4.7:4.2,LC('#f4f4f0'));B(R(m-.02,m+.02,.2,.215),top>6?4.34:3.9,top>6?4.62:4.1,LC('#222'));B(R(m-.02,m+.2,.2,.215),top>6?4.33:3.89,top>6?4.37:3.93,LC('#222'))}}
 // 屋根のはり
 const X=w>=d,L=X?w:d;for(let v=3;v<L-1;v+=4.6){const a=X?[q[0]+v-.06,q[1]+.1,q[0]+v+.06,q[3]-.1]:[q[0]+.1,q[1]+v-.06,q[2]-.1,q[1]+v+.06];B(a,top-.28,top-.04,LC('#c9cdcf'))}}
// c: 部屋 G: 建物 f: 階 r: 乱数 L: 絵の箱の行き先 cube/box: interior.js の道具
function furnish(c,G,f,r,L,cube,box){const y=f*FH,q=c.r,w=q[2]-q[0],d=q[3]-q[1],ob=[],open=[],cov=[0,0,0,0];
 for(const e of G.pairs[f]){if(e.i!=c.i&&e.j!=c.i)continue;const k=e.ax?(Math.abs(e.c-q[0])<.05?0:2):(Math.abs(e.c-q[1])<.05?1:3);cov[k]+=e.hi-e.lo;if(e.open)open.push([k,e.lo,e.hi])}
 const hit=(a,b,m)=>a[0]<b[2]+m&&a[2]>b[0]-m&&a[1]<b[3]+m&&a[3]>b[1]-m;
 const zone=[];for(const e of c.dr){const w=e.ex?2.1:1.45,t=e.ex?2.6:1.55;zone.push(e.ax?[e.c-t,e.u-w,e.c+t,e.u+w]:[e.u-w,e.c-t,e.u+w,e.c+t])}
 for(const s of G.stairs){const m=s.r;zone.push(s.ax?[m[0]-1.4,m[1]-2,m[2]+1.4,m[3]+2]:[m[0]-2,m[1]-1.4,m[2]+2,m[3]+1.4])}
 const free=(a,m=0)=>a[0]>=q[0]-.01&&a[1]>=q[1]-.01&&a[2]<=q[2]+.01&&a[3]<=q[3]+.01&&!zone.some(b=>hit(a,b,0))&&!ob.some(b=>hit(a,b,m));
 const sol=a=>{ob.push(a);box(G.furn,f,...a)};
 const B=(a,y0,y1,col,m=0)=>cube(L,f,a[0],a[1],a[2],a[3],y+y0,y+y1,col,m);
 const C=CLR,pick=a=>a[r()*a.length|0],var_=(c,k=.12)=>{const m=1+(r()-.5)*k*2;return c.map(v=>v*m)};
 // 長いほうをu、短いほうをvにとる。flip=trueで前後を入れかえる
 const X=w>=d,U=X?w:d,V=X?d:w,ends=X?[0,2]:[1,3],sc=k=>{const lo=k&1?q[k]:q[k],ln=k&1?w:d;let s=0;for(const e of c.dr)if((k&1?!e.ax:e.ax)&&Math.abs(e.c-q[k])<.1)s-=3;for(const o of open)if(o[0]==k)s-=5;if(cov[k]<ln*.5)s-=1;return s};
 const flip=sc(ends[1])>sc(ends[0]);
 const T=(u0,v0,u1,v1)=>{if(flip){const a=U-u1;u1=U-u0;u0=a}return X?[q[0]+u0,q[1]+v0,q[0]+u1,q[1]+v1]:[q[0]+v0,q[1]+u0,q[0]+v1,q[1]+u1]};
 // 壁ぎわに置く: 幅W 奥行D。k:辺 (0:x小 1:z小 2:x大 3:z大)
 const wallAt=(W,D,tries,fn,solid=1)=>{for(let i=0;i<tries;i++){const k=r()*4|0,h=k&1,lo=h?q[0]:q[1],ln=h?w:d;if(ln<W+.6)continue;const u=lo+.3+r()*(ln-W-.6);if(open.some(o=>o[0]==k&&o[1]<u+W+.2&&o[2]>u-.2))continue;const t=.12,a=k==0?[q[0]+t,u,q[0]+t+D,u+W]:k==2?[q[2]-t-D,u,q[2]-t,u+W]:k==1?[u,q[1]+t,u+W,q[1]+t+D]:[u,q[3]-t-D,u+W,q[3]-t];if(!free(a,solid?.0:0))continue;if(solid&&ob.some(b=>{const m=1.35;return hit(a,b,m)&&!hit(a,b,.0)&&!(k&1?Math.abs((a[1]+a[3])/2-(b[1]+b[3])/2)<.5:Math.abs((a[0]+a[2])/2-(b[0]+b[2])/2)<.5)}))continue;
   // sub(前後の割合)で手前と奥を分けて描く
   const s=(u0,u1,d0,d1)=>k==0?[a[0]+d0,a[1]+u0,a[0]+d1,a[1]+u1]:k==2?[a[2]-d1,a[1]+u0,a[2]-d0,a[1]+u1]:k==1?[a[0]+u0,a[1]+d0,a[0]+u1,a[1]+d1]:[a[0]+u0,a[3]-d1,a[0]+u1,a[3]-d0];fn(s,k);if(solid===1)sol(a);else{ob.push(a);if(solid)box(G.furn,f,...s(0,W,0,solid))}return true}return false};
 const board=(m=7)=>{const v=Math.min(V*.62,6),a=T(.1,V/2-v/2,.18,V/2+v/2);B(a,.85,2.15,m==7?C.green:C.white,m);B(T(.1,V/2-v/2-.06,.17,V/2+v/2+.06),.79,.85,C.wood);B(T(.1,V/2-v/2-.06,.17,V/2+v/2+.06),2.15,2.21,C.wood)};
 const chair=(x,z,dx,dz,col)=>{const h=.21;B([x-h,z-h,x+h,z+h],.4,.46,col);B(dx?[x+dx*h-.03,z-h,x+dx*h+.03,z+h]:[x-h,z+dz*h-.03,x+h,z+dz*h+.03],.46,.86,col);B([x-.03,z-.03,x+.03,z+.03],0,.4,C.grey)};
 const table=(a,col,h=.72,leg=1)=>{B(a,h-.05,h,col);if(leg){const m=.08;for(const[x,z]of[[a[0]+m,a[1]+m],[a[2]-m,a[1]+m],[a[0]+m,a[3]-m],[a[2]-m,a[3]-m]])B([x-.03,z-.03,x+.03,z+.03],0,h-.05,C.grey)}};
 const plant=(x,z)=>{B([x-.2,z-.2,x+.2,z+.2],0,.42,LC('#d8d4c8'));B([x-.33,z-.33,x+.33,z+.33],.6,1.15,var_(C.leaf));B([x-.22,z-.22,x+.22,z+.22],1.15,1.5,var_(C.leaf));B([x-.04,z-.04,x+.04,z+.04],.42,.7,C.dark)};
 const shelf=(s,W,h,D=.4,m=6)=>{B(s(0,W,0,D),0,h,C.wood);B(s(.05,W-.05,D-.02,D+.02),.08,h-.05,var_(C.white,.1),m)};
 const mon=(x,z,ax,s)=>{B(ax?[x-.02,z-.26,x+.02,z+.26]:[x-.26,z-.02,x+.26,z+.02],.86,1.2,C.black);B(ax?[x+s*.02,z-.23,x+s*.04,z+.23]:[x-.23,z+s*.02,x+.23,z+s*.04],.89,1.17,LC('#7fb4d8'),8);B([x-.05,z-.05,x+.05,z+.05],.72,.88,C.black)};
 // 前を向いた机の列。pc=1なら画面つき
 const rows=(u0,pitch,top,chr,pc,tall=0)=>{const nb=V>13?3:V>8.6?2:1,ai=1.5,bw=(V-ai*(nb+1))/nb;if(bw<1)return;for(let u=u0;u+1.05<U-1.45;u+=pitch)for(let b=0;b<nb;b++){let v0=ai+b*(bw+ai),v1=v0+bw,a=T(u,v0,u+1.0,v1);
    while(!free(a)&&v1-v0>1.4){// ドアのそばは短くする
     const a2=T(u,v0+.6,u+1,v1),a3=T(u,v0,u+1,v1-.6);if(free(a2)){v0+=.6}else if(free(a3)){v1-=.6}else{v0+=.6;v1-=.6}a=T(u,v0,u+1,v1)}
    if(!free(a)||v1-v0<1)continue;sol(a);const lift=tall?0:0,t=T(u,v0,u+.45,v1);B(t,.67+lift,.72+lift,top);B(T(u,v0+.03,u+.04,v1-.03),.2,.67,var_(top,.05));B(T(u+.05,v0+.05,u+.4,v0+.09),0,.67,C.grey);B(T(u+.05,v1-.09,u+.4,v1-.05),0,.67,C.grey);const n=Math.max(1,Math.floor((v1-v0)/.72));
    for(let i=0;i<n;i++){const v=v0+(v1-v0)*(i+.5)/n,p=T(u+.75,v,u+.75,v),dir=flip?-1:1;chair(p[0],p[1],X?dir:0,X?0:dir,chr);if(pc){const m=T(u+.15,v,u+.15,v);mon(m[0],m[1],X?1:0,dir)}else if(r()<.12){const m=T(u+.12,v-.14,u+.36,v+.1);B(m,.72,.745,pick([C.white,C.red,C.blue,C.yellow]))}}}};
 const grid=(tw,td,gx,gz,fn,m=.7)=>{const nx=Math.max(0,Math.floor((w-2*m+gx)/(tw+gx))),nz=Math.max(0,Math.floor((d-2*m+gz)/(td+gz)));const sx=(w-nx*tw-(nx-1)*gx)/2,sz=(d-nz*td-(nz-1)*gz)/2;for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=q[0]+sx+i*(tw+gx),z=q[1]+sz+j*(td+gz),a=[x,z,x+tw,z+td];if(!free(a))continue;if(fn(a,i,j)!==false)sol(a)}};
 const dining=(a,col,chr)=>{const L=a[2]-a[0]>a[3]-a[1],m=.55,t=L?[a[0]+.05,a[1]+m,a[2]-.05,a[3]-m]:[a[0]+m,a[1]+.05,a[2]-m,a[3]-.05];table(t,col);const n=Math.max(1,Math.round((L?t[2]-t[0]:t[3]-t[1])/.75));for(let i=0;i<n;i++)for(const s of[-1,1]){const k=(i+.5)/n;if(L)chair(mix(t[0],t[2],k),s<0?a[1]+.27:a[3]-.27,0,s,chr);else chair(s<0?a[0]+.27:a[2]-.27,mix(t[1],t[3],k),s,0,chr)}};
 const notice=n=>{for(let i=0;i<n;i++)wallAt(2.2,.08,10,s=>{B(s(0,2.2,0,.05),.95,2.05,C.wood);B(s(.06,2.14,.05,.07),1,2,LC('#c8b48c'),9)},0)};
 const bookcase=(n,h=1.9,W=1.8,m=6)=>{for(let i=0;i<n;i++)wallAt(W,.45,12,s=>shelf(s,W,h,.4,m))};
 const Ty=c.t;
 // 地域科学部の教室: 前の壁の下は明るい木の板、窓の横に緑のカーテン
 const regWalls=()=>{B(T(.1,.15,.14,V-.15),.1,.8,LC('#cf9a62'));const gc=LC('#44795a');for(let k=0;k<4;k++){const h=k&1,ln=h?w:d,lo=h?q[0]:q[1],cc=q[k],s=k<2?1:-1;if(cov[k]>ln*.3||c.dr.some(e=>e.ex&&Math.abs(e.c-cc)<.2&&e.ax==(h?0:1)))continue;const n=Math.max(1,Math.round(ln/3.4));for(let i=0;i<=n;i++){const u=Math.min(lo+ln-.6,Math.max(lo+.15,lo+ln*i/n-.22)),a=cc+s*.14,b=cc+s*.24,m=Math.min(a,b),M=Math.max(a,b);B(h?[u,m,u+.45,M]:[m,u,M,u+.45],.75,2.95,gc)}}};
  if((G.b.k=='edu'||G.b.k=='gen')&&eduFurn(c,G,f,{q,w,d,X,U,V,T,B,C,sol,free,wallAt,chair,table,rows,board,ob,zone,open,cube,box,L,r,flip,vend:s=>vend(s)}));
  else if(Ty=='class'){const rg=G.b.k=='reg'||G.b.tw&&G.b.tw(c);if(rg)regWalls();board(rg?14:7);const p=T(1.5,V/2-.6,2.1,V/2+.6);if(U>7&&free(p)){table(p,C.wood,.95,0);B(p,0,.9,C.dark);sol(p)}{const cc=pick([C.blue,C.teal,C.grey,C.orange]);rows(3.7,2.55,LC(rg?'#d3b184':'#c9a874'),rg?LC('#cf8d4e'):cc,0)};notice(1)}
 else if(Ty=='libhall'){// 図書館の2階の玄関ホール (写真の形と色)。壁の作品は図がらを写さず、似た色の面をならべただけ
  const br=LC('#744b3d'),dk=LC('#25272a'),tl=LC('#cdbfa4'),gn=LC('#7d4a42'),mt_=LC('#3b444a'),st=C.steel,cr=LC('#e8e4da'),wd=LC('#c08a4a'),wh=LC('#eeeeea');
  // 床: 入口はクリーム色の小さいタイル、灰色のマット2枚、赤いみかげ石のふち。奥は赤いじゅうたん
  B([-7.5,21.4,-3,28.9],0,.012,gn,1);B([-7.2,21.7,-3,28.6],.012,.02,tl,21);B([-6.7,22.5,-3.5,25.0],.02,.03,mt_,13);B([-6.7,25.3,-3.5,28.0],.02,.03,mt_,13);
  for(const x of[-6.4,-5.4])B([x-.025,25.125,x+.025,25.175],0,.92,st,28);B([-6.4,25.125,-5.4,25.175],.88,.93,st,28);sol([-6.43,25.1,-5.37,25.2]);
  for(const z of[21,29.4]){B([-3.9,z-.35,-3.1,z+.35],0,7.4,br,31);sol([-3.9,z-.35,-3.1,z+.35])}
  // 南と北の壁: 下はれんが、上は黒いわくの高い窓 (むこうに書架)
  for(const[z,s,O]of[[19.6,1,[[-14.8,-11.6],[-10.9,-7.7]]],[30.4,-1,[[-13.1,-8.9],[-7.7,-4.7]]]]){const R=(x0,x1,t0,t1)=>[x0,Math.min(z+s*t0,z+s*t1),x1,Math.max(z+s*t0,z+s*t1)];let u=-15.9;for(const[a,b]of[...O,[-3,-3]]){if(a-u>.05)B(R(u,a,0,.12),0,2.7,br,31);u=b}
   B(R(-15.9,-3.1,0,.12),2.7,4.1,br,31);B(R(-15.9,-3.1,-.1,.14),2.62,2.72,dk);B(R(-15.9,-3.1,0,.2),4.1,4.18,br,31);B(R(-15.9,-3.1,0,.02),4.18,7.3,LC('#e6e8de'));B(R(-15.9,-3.1,.02,.04),4.18,5.35,var_(C.white,.05),6);
   for(let i=0;i<=18;i++){const x=-15.9+i*12.8/18;B(R(x-.045,x+.045,.02,.2),4.18,7.3,dk)}B(R(-15.9,-3.1,.02,.2),7.15,7.4,dk);
   for(const[a,b]of O)for(const x of[a,b])B(R(x-.06,x+.06,-.2,.16),0,2.7,dk);
   if(s>0)for(const x of[-14.6,-12.3,-10,-7.6]){for(const[p,v]of[[.22,.1],[.1,.22],[.17,.17]]){B(R(x-p,x+p,.12,.34),3.42-v,3.42+v,wh);B(R(x-p*.72,x+p*.72,.33,.35),3.42-v*.72,3.42+v*.72,LC('#5a5d5e'))}}else for(let k=0;k<22;k++)B(R(-15.4+k*.56,-15.32+k*.56,.12,.125),3.0+(k*7%5)*.2,3.05+(k*7%5)*.2,dk)}
  // 受付の窓口 (南)。むこうは明るい事務の所
  B([-10.9,19.3,-7.7,19.72],0,1.0,LC('#3a2c28'),2);B([-10.95,19.2,-7.65,19.8],1.0,1.05,wh);B([-9.9,19.35,-9.5,19.6],1.05,1.25,wh);B([-8.7,19.35,-8.35,19.6],1.05,1.38,dk);
  // 北の東がわ: ガラスごしの暗い部屋
  B([-7.7,30.45,-4.7,30.55],0,2.7,LC('#2c3236'),11);for(const x of[-6.7,-5.7])B([x-.03,30.36,x+.03,30.5],0,2.7,wd);B([-7.7,30.36,-4.7,30.5],.8,.88,wd);
  // 奥の壁の大きな焼き物の作品: 色の面だけ
  {const P=['#5c6350','#454b4e','#8b7a4c','#cfc4ae','#3f5d86','#6d7a5e','#3b3f42','#a58a56','#55605f','#77564a'].map(LC),x=-15.88;B([-15.9,20.9,x,29.1],0,7.3,LC('#3f4446'));let z=20.95,i=0;while(z<29){const W_=.55+((i*37)%7)*.09,z1=Math.min(29.05,z+W_);let v=.05,j=0;while(v<7.2){const h=.45+((i*13+j*29)%8)*.13,v1=Math.min(7.25,v+h);B([x,z+.02,x+.03+((i+j*3)%4)*.025,z1-.02],v+.02,v1-.02,var_(P[(i*3+j*7+(i*j)%4)%10],.12),23);v=v1;j++}z=z1;i++}}
  for(const[a,b]of[[19.75,20.85],[29.15,30.25]]){B([-15.9,a,-15.85,b],0,7.3,LC('#e2c8e0'));for(let v=0;v<7.3;v+=1.8)B([-15.86,a,-15.78,b],v,v+.07,dk)}
  // 白いソファと低い机、木のわくのいすと小さい丸机
  for(const z of[22.3,25.6]){const a=[-15.3,z-.9,-14.5,z+.9];sol(a);B([a[0],a[1],a[2],a[3]],.12,.42,wh);B([a[0],a[1],a[0]+.2,a[3]],.42,.82,wh);for(const e of[a[1],a[3]-.16])B([a[0],e,a[2],e+.16],.42,.6,wh)}
  {const a=[-15.2,23.55,-14.4,24.4];sol(a);table(a,wh,.42)}
  for(const[x,z]of[[-14.6,28.6],[-8.6,24.2]]){B([x-.03,z-.03,x+.03,z+.03],0,.6,st);B([x-.18,z-.18,x+.18,z+.18],0,.03,st);B([x-.28,z-.28,x+.28,z+.28],.6,.64,wd);for(const s of[-1,1]){const p=x+s*.8;B([p-.33,z-.33,p+.33,z+.33],.24,.42,LC('#cfc2a9'));B([p+s*.33-.06,z-.33,p+s*.33+.06,z+.33],.42,.8,LC('#d8ccb4'));for(const e of[-1,1]){B([p-.36,z+e*.36-.03,p+.36,z+e*.36+.03],.52,.58,wd);for(const g of[-.33,.33])B([p+g-.03,z+e*.36-.03,p+g+.03,z+e*.36+.03],0,.52,wd)}}sol([x-1.2,z-.4,x+1.2,z+.4])}
  // 天井の丸い明かり
  for(let x=-14.5;x<-3.5;x+=2.7)for(let z=21;z<30;z+=2.7)B([x-.12,z-.12,x+.12,z+.12],7.34,7.39,LC('#fff4dc'),19)}
 else if(Ty=='libgate'){// 入館の所: 台を4つならべただけの形。東は受付の机、南は明るい閲覧の席
  for(const x of[-14.75,-13.2,-11.65]){const a=[x-.11,17.7,x+.11,19.0];sol(a);B(a,0,.95,C.steel);B([a[0],a[1],a[2],a[3]],.95,1.0,C.black)}
  {const a=[-10.9,16.4,-7.6,17.2];sol(a);table(a,C.white);mon(-10,16.8,0,-1);mon(-8.6,16.8,0,-1);chair(-10,17.6,0,1,C.black);chair(-8.6,17.6,0,1,C.black)}
  bookcase(3);for(const z of[11,13.4])for(const x of[-13.4,-6.6]){const a=[x-1.5,z-.95,x+1.5,z+.95];if(free(a)){dining(a,LC('#e4d9c3'),C.teal);sol(a)}}}
 else if(Ty=='libroom'){// 青い床の部屋。入口のすぐ中に、木のわくのガラスの仕切りと木の台
  const wd=LC('#c08a4a'),gl=LC('#3a4448');for(const[a,b]of[[-11.3,-8.6]]){B([a,32.25,b,32.35],0,.75,wd,2);B([a,32.27,b,32.33],.75,2.6,gl,11);for(let x=a;x<b+.1;x+=(b-a)/2)B([x-.05,32.22,x+.05,32.38],0,2.7,wd);B([a,32.22,b,32.38],2.55,2.7,wd);B([a,32.26,b,32.34],1.35,1.8,LC('#bfd6d2'),11);sol([a,32.2,b,32.4])}
  {const a=[-9.6,30.9,-8.5,31.6];sol(a);B(a,0,1.0,wd,2);B([a[0]-.04,a[1]-.04,a[2]+.04,a[3]+.04],1.0,1.05,LC('#d9b57e'))}
  {const L=X;grid(L?2.6:1.9,L?1.9:2.6,1.6,1.7,(a,i,j)=>{dining(a,LC('#e4d9c3'),pick([C.blue,LC('#d8ccb4')]))},1.5)}board(14);bookcase(2)}
 else if(Ty=='pc'){board(14);rows(2.6,2.6,LC('#dedbd2'),C.black,1);notice(1)}
 else if(Ty=='seminar'){board(14);const tl=Math.min(U-4.6,6.4),tw=Math.min(V-3.4,3);if(tl>1.4&&tw>1.6){const a=T((U-tl)/2+.3,(V-tw)/2,(U+tl)/2+.3,(V+tw)/2);if(free(a)){dining(a,LC('#d9c7a2'),pick([C.blue,C.grey,C.teal]));sol(a)}}bookcase(1);if(r()<.5)notice(1)}
 else if(Ty=='lab'){board(14);const long=X;grid(long?1.4:3.2,long?3.2:1.4,1.7,1.7,(a,i,j)=>{B(a,.82,.88,LC('#3f4448'));const m=.12;B([a[0]+m,a[1]+m,a[2]-m,a[3]-m],0,.82,LC('#dfe0d8'));const cx=(a[0]+a[2])/2,cz=(a[1]+a[3])/2;const L=long?[0,1]:[1,0];B([cx-.08-L[0]*1.2,cz-.08-L[1]*1.2,cx+.08+L[0]*1.2,cz+.08+L[1]*1.2],.88,.94,C.steel);
    for(let k=0;k<5;k++){const u=(r()-.5)*2.4,v=(r()<.5?-1:1)*.4,x=cx+L[0]*u+L[1]*v,z=cz+L[1]*u+L[0]*v;const t=r();if(t<.4)B([x-.05,z-.05,x+.05,z+.05],.88,1.1,pick([C.teal,C.orange,C.pink,C.blue]));else if(t<.7){B([x-.12,z-.12,x+.12,z+.12],.88,1.0,C.steel);B([x-.03,z-.03,x+.03,z+.03],1,1.3,C.black)}else B([x-.2,z-.15,x+.2,z+.15],.88,1.14,C.white)}},1.5);bookcase(3,2,1.6,11);wallAt(1.6,.8,12,s=>{B(s(0,1.6,0,.8),0,2.3,C.steel);B(s(.1,1.5,.8,.82),.95,1.8,LC('#8fb6c4'),8)})}
 else if(Ty=='office'){for(let i=0;i<2;i++)wallAt(1.5,1.5,14,s=>{B(s(0,1.5,0,.7),.67,.72,C.wood);B(s(.05,.45,.05,.65),0,.67,C.grey);const m=s(.5,1.02,.12,.16);B(m,.86,1.2,C.black);B(s(.53,.99,.16,.18),.89,1.17,LC('#7fb4d8'),8);const p=s(.75,.75,1.1,1.1);chair(p[0],p[1],0,0,C.black);B(s(1.1,1.4,.1,.5),.72,.86,C.white)},.75);bookcase(w<3?2:3,2.1);if(w*d>36)wallAt(1.8,.8,10,s=>{B(s(0,1.8,0,.8),0,.42,C.teal);B(s(0,1.8,0,.2),.42,.85,C.teal)})}
 else if(Ty=='jimu'){const long=X;grid(long?4.2:3,long?3:4.2,1.8,1.8,a=>{const L=long,cx=(a[0]+a[2])/2,cz=(a[1]+a[3])/2;table(L?[a[0],cz-.75,a[2],cz+.75]:[cx-.75,a[1],cx+.75,a[3]],LC('#d9dbd8'));for(let i=0;i<3;i++)for(const s of[-1,1]){const u=(i-1)*1.35;const x=L?cx+u:cx+s*.3,z=L?cz+s*.3:cz+u;mon(x,z,L?0:1,s);const X2=L?cx+u:cx+s*1.12,Z2=L?cz+s*1.12:cz+u;chair(X2,Z2,L?0:s,L?s:0,C.black);if(r()<.6)B(L?[x+.32,z-.1,x+.55,z+.15]:[x-.1,z+.32,x+.15,z+.55],.72,.78+r()*.2,C.white)}},1.6);bookcase(4,1.8,1.8,11);wallAt(1.2,.7,10,s=>{B(s(0,1.2,0,.7),0,1.15,C.white);B(s(.1,1.1,.1,.6),1.15,1.22,C.grey)})}
 else if(Ty=='wood'||Ty=='metal'){const wd=Ty=='wood';board(7);grid(2.2,1.3,1.9,1.9,(a,i,j)=>{if(wd?(i+j)%5<4:(i+j)%3==0){B(a,.74,.84,wd?C.wood:LC('#5a7a62'));for(const[x,z]of[[a[0]+.2,a[1]+.2],[a[2]-.2,a[1]+.2],[a[0]+.2,a[3]-.2],[a[2]-.2,a[3]-.2]])B([x-.07,z-.07,x+.07,z+.07],0,.74,wd?C.dark:C.grey);B([a[0]+.1,a[1]+.15,a[2]-.1,a[3]-.15],.18,.24,wd?C.wood:C.grey);B([a[0]-.0,a[1]+.4,a[0]+.18,a[1]+.75],.84,1.02,C.blue);if(r()<.8)B([a[0]+.6,a[1]+.4,a[0]+1.5,a[1]+.62],.84,.89+r()*.1,wd?LC('#d9b57e'):C.steel);if(r()<.5)B([a[0]+1.6,a[1]+.8,a[0]+2,a[1]+.88],.84,.88,pick([C.red,C.yellow]))}
    else if(wd){B([a[0]+.3,a[1]+.2,a[2]-.3,a[3]-.2],0,.8,LC('#5f8f72'));B([a[0]+.1,a[1]+.05,a[2]-.1,a[3]-.05],.8,.86,C.steel);B([a[0]+1,a[1]+.45,a[0]+1.45,a[1]+.85],.86,2.05,LC('#5f8f72'))}
    else{const v=(i+j)%3==1;B([a[0],a[1]+.25,a[2],a[3]-.25],0,.75,LC('#7f9c8a'));if(v){B([a[0]+.05,a[1]+.3,a[0]+.6,a[3]-.3],.75,1.35,LC('#7f9c8a'));B([a[0]+.6,a[1]+.55,a[0]+.75,a[3]-.55],.95,1.2,C.steel);B([a[0]+.75,a[1]+.61,a[2]-.4,a[3]-.61],1.05,1.12,C.steel);B([a[2]-.4,a[1]+.45,a[2]-.05,a[3]-.45],.75,1.25,LC('#7f9c8a'))}else{B([a[0]+.8,a[1]+.35,a[0]+1.4,a[3]-.35],.75,2.0,LC('#4f7f9c'));B([a[0]+.4,a[1]+.4,a[0]+.8,a[3]-.4],1.45,1.95,LC('#4f7f9c'));B([a[0]+.55,a[1]+.6,a[0]+.62,a[1]+.7],1,1.45,C.steel)}}},1.5);
   wallAt(3,.7,14,s=>{for(let k=0;k<4;k++)B(s(0,3,0,.7),.15+k*.55,.2+k*.55,C.grey);for(let k=0;k<9;k++){const o=r()*.5,l=1.4+r()*1.4;B(s(.05,.05+l,o,o+.12),.2+(k%3)*.55,.3+(k%3)*.55,wd?var_(LC('#d3ab6e')):C.steel)}for(const u of[0,1.45,2.9])B(s(u,u+.08,0,.7),0,2,C.grey)});wallAt(2.4,.1,12,s=>{B(s(0,2.4,0,.05),1,2.2,LC('#e3ddcb'));for(let k=0;k<9;k++)B(s(.12+k*.25,.2+k*.25,.05,.09),1.2+r()*.2,1.7+r()*.35,pick([C.red,C.steel,C.wood,C.blue]))},0);bookcase(1,1.9,1.6,11)}
 else if(Ty=='art'){const gm=w*d>120?2.3:1.9;grid(1.6,1.6,gm,gm,(a,i,j)=>{const cx=(a[0]+a[2])/2,cz=(a[1]+a[3])/2,k=(i*3+j)%5;if(k==2){table([a[0]-.0,a[1]+.2,a[2],a[3]-.2],LC('#cdb48b'));for(let t=0;t<4;t++)B([cx-.6+t*.3,cz-.1,cx-.45+t*.3,cz+.05],.72,.84,pick([C.red,C.blue,C.yellow,C.leaf]))}else if(k==4){B([cx-.35,cz-.35,cx+.35,cz+.35],0,.9,C.white);B([cx-.2,cz-.16,cx+.2,cz+.16],.9,1.25,LC('#efece4'));B([cx-.12,cz-.12,cx+.12,cz+.12],1.25,1.62,LC('#efece4'))}else{const b=pick([C.blue,C.teal,C.orange,C.pink]);for(const s of[-.32,.32])B([cx+s-.03,cz-.05,cx+s+.03,cz+.03],0,1.75,C.wood);B([cx-.42,cz+.03,cx+.42,cz+.07],.85,1.6,C.white);B([cx-.36,cz+.07,cx+.36,cz+.08],.9,1.2,b);B([cx-.36,cz+.07,cx+.36,cz+.08],1.2,1.55,var_(LC('#a9cbe0')));B([cx-.18,cz+.4,cx+.18,cz+.72],.42,.47,C.wood);B([cx-.04,cz+.5,cx+.04,cz+.6],0,.42,C.dark)}},1.5);bookcase(2,1.9,1.6,11);wallAt(1.8,.6,10,s=>{B(s(0,1.8,0,.6),0,.8,C.steel);B(s(.1,1.7,.1,.5),.8,.82,LC('#8a9296'));B(s(.85,.95,.05,.1),.8,1.15,C.steel)});for(let i=0;i<3;i++)wallAt(1.2,.08,8,s=>{B(s(0,1.2,0,.04),1.1,1.95,C.wood);B(s(.07,1.13,.04,.06),1.17,1.88,var_(pick([C.teal,C.orange,C.blue,C.pink,C.yellow]),.3))},0)}
 else if(Ty=='music'||Ty=='piano'){const g=(x,z)=>{const a=[x-.75,z-.75,x+.75,z+1.1];if(!free(a))return;sol(a);B([x-.72,z-.7,x+.72,z+.8],.62,.95,C.black);B([x-.72,z+.8,x+.72,z+1.02],.62,.74,C.black);B([x-.66,z+.86,x+.66,z+1.01],.74,.76,C.white);B([x-.7,z-.68,x-.6,z+.72],1,1.55,C.black);for(const s of[[-.6,.6],[.6,.6],[0,-.55]])B([x+s[0]-.05,z+s[1]-.05,x+s[0]+.05,z+s[1]+.05],0,.62,C.black)};if(Ty=='music'){board(14);const p=T(2.6,V*.32,2.6,V*.32);g(p[0],p[1]);rows(5.6,2.4,C.wood,C.red,0)}else{g((q[0]+q[2])/2,(q[1]+q[3])/2-.6)}bookcase(1);wallAt(1.2,.08,8,s=>{B(s(0,1.2,0,.05),1,2,LC('#b9ab8e'))},0)}
 else if(Ty=='stacks'){const L=X,sh=(a)=>{B(a,0,2.05,LC('#b9b2a2'));if(L){B([a[0]-.02,a[1]+.05,a[0]+.0,a[3]-.05],.08,1.98,C.white,6);B([a[2],a[1]+.05,a[2]+.02,a[3]-.05],.08,1.98,C.white,6)}else{B([a[0]+.05,a[1]-.02,a[2]-.05,a[1]],.08,1.98,C.white,6);B([a[0]+.05,a[3],a[2]-.05,a[3]+.02],.08,1.98,C.white,6)}};if(L)grid(.6,Math.min(d-3.4,5.4),1.65,1.6,sh,1.5);else grid(Math.min(w-3.4,5.4),.6,1.6,1.65,sh,1.5)}
 else if(Ty=='read'){const L=X,k=w>8&&d>8;grid(L?3.2:2,L?2:3.2,1.7,1.7,(a,i,j)=>{if(k&&(i+j*2)%7==6){const p=[a[0]+.1,a[1]+.4,a[2]-.1,a[3]-.4],c2=pick([C.teal,C.orange,C.blue]);B(p,0,.42,c2);B([(p[0]+p[2])/2-.1,p[1],(p[0]+p[2])/2+.1,p[3]],.42,.8,c2);return}dining(a,LC('#c89f66'),pick([C.wood,C.teal]));const cx=(a[0]+a[2])/2,cz=(a[1]+a[3])/2;if(c.t=='read'&&r()<.6){B(L?[cx-.6,cz-.03,cx+.6,cz+.03]:[cx-.03,cz-.6,cx+.03,cz+.6],1.06,1.12,LC('#fff2c8'),5);B([cx-.02,cz-.02,cx+.02,cz+.02],.72,1.06,C.grey)}for(let t=0;t<2;t++)if(r()<.5){const x=cx+(r()-.5)*1.2*(L?1:.4),z=cz+(r()-.5)*1.2*(L?.4:1);B([x-.13,z-.1,x+.13,z+.1],.72,.76+r()*.06,pick([C.red,C.blue,C.yellow,C.leaf]))}},1.4);bookcase(k?5:2,1.5,2.4);if(r()<.7)notice(1)}
 else if(Ty=='cafe'){const L=X;grid(L?3:1.9,L?1.9:3,1.6,1.6,a=>{r();dining(a,LC('#ebdfc4'),LC('#cf8d4e'))},1.4);for(let i=0;i<2;i++)wallAt(3.6,.8,16,s=>{B(s(0,3.6,0,.8),0,.95,LC('#d9cdb4'));B(s(0,3.6,0,.86),.95,1,C.steel);for(let k=0;k<6;k++)B(s(.3+k*.55,.62+k*.55,.25,.55),1,1.08,pick([C.white,C.red,C.leaf,C.yellow]));B(s(0,3.6,.05,.12),2.3,2.75,C.red)});wallAt(1.1,.8,12,s=>vend(s))}
 else if(Ty=='kitchen'){grid(3,1,1.6,1.6,a=>{B(a,0,.85,C.steel);B([a[0]-.03,a[1]-.03,a[2]+.03,a[3]+.03],.85,.9,LC('#dfe4e6'));for(let k=0;k<3;k++){const x=a[0]+.5+k*.95,z=(a[1]+a[3])/2;B([x-.22,z-.22,x+.22,z+.22],.9,1.15+r()*.15,pick([C.steel,C.grey,C.red]))}},1.5);bookcase(2,2,1.4,11);wallAt(2.6,.9,12,s=>{B(s(0,2.6,0,.9),0,.9,C.steel);B(s(0,2.6,0,.95),2,2.5,C.steel)})}
 else if(Ty=='mini'){// 店の中 (レジは入口から見て奥。ほかの並べ方は想像。品物は色だけ)
  const lab=LC('#d9a03a'),wh=LC('#e9e9e4'),dk=LC('#3c4043'),col=()=>pick([C.red,C.blue,C.yellow,C.orange,C.leaf,C.pink,C.white,C.teal,C.steel]);
  // 飲みものの冷蔵庫 (奥の壁)
  sol([11.7,235.3,18.9,236.1]);B([11.7,235.3,18.9,235.9],0,2.2,C.steel);B([11.7,235.3,18.9,236.1],2.2,2.55,LC('#3d6f9c'));for(let i=0;i<8;i++){const x=11.74+i*.895;B([x+.05,235.9,x+.84,235.98],.15,2.15,LC('#cfdde2'),12);B([x,235.9,x+.05,236.08],.0,2.2,dk);B([x+.76,236.0,x+.80,236.07],.9,1.4,C.grey)}B([18.86,235.9,18.9,236.08],0,2.2,dk);B([11.7,235.9,18.9,236.08],0,.15,dk);
  // 弁当とおにぎりの棚 (南の壁)
  {const S=[12,19.4],z0=252.35,z1=253.15;sol([S[0],z0,S[1],z1]);B([S[0],253,S[1],z1],0,2.1,wh);B([S[0],z0,S[1],z1],0,.42,wh);B([S[0],z0,S[1],z1],2.1,2.3,wh);B([S[0],z0-.02,S[1],z0],2.12,2.28,LC('#4f8a5a'));for(let k=0;k<4;k++){const y0=.42+k*.42,z=z0+.05+k*.10;B([S[0]+.05,z,S[1]-.05,253.02],y0,y0+.03,C.steel);B([S[0]+.05,z-.015,S[1]-.05,z],y0-.02,y0+.05,lab);for(let x=S[0]+.12;x<S[1]-.45;x+=.42)if(r()<.92)B([x,z+.06,x+.34,z+.42],y0+.03,y0+.10+r()*.12,var_(pick([LC('#c9b07a'),LC('#4a3a2c'),C.white,LC('#5d7f45'),C.orange,LC('#b5553a')])))}for(const x of[S[0],15.7,S[1]-.06])B([x,z0,x+.06,z1],0,2.3,wh)}
  // 品物の棚 5列 (入口からレジまでの通りは広くあける)
  for(const[x0,z,x1]of[[11.9,237.75,15.7],[11.9,240.1,15.7],[11.9,242.45,15.7],[12.4,247.0,15.7],[12.4,249.4,15.7]]){sol([x0,z,x1,z+.9]);B([x0,z+.42,x1,z+.48],0,1.42,wh);B([x0,z,x1,z+.9],0,.12,wh);for(const s of[0,1]){for(let k=0;k<4;k++){const y0=.12+k*.33,d=.42-k*.03,a0=s?z+.48:z+.42-d,a1=a0+d;B([x0+.38,a0,x1-.38,a1],y0,y0+.02,wh);B(s?[x0+.38,a1,x1-.38,a1+.012]:[x0+.38,a0-.012,x1-.38,a0],y0-.015,y0+.035,lab);for(let x=x0+.42;x<x1-.5;){const W=.22+r()*.36,e=Math.min(x+W,x1-.4),g=r();B([x,a0+.04,e-.02,a1-.04],y0+.02,y0+.15+r()*.13,g<.35?wh:var_(col()),g<.35?12:0);x=e+.01}}}
   for(const[a,b2]of[[x0,x0+.36],[x1-.36,x1]]){B([a,z+.04,b2,z+.86],.12,1.3,wh);for(let k=0;k<4;k++)B([a-.01+(a==x0?0:.03),z+.08,b2-.01+(a==x0?0:.03),z+.82],.17+k*.29,.38+k*.29,var_(col()))}}
  // 本のたな (窓ぎわ)、コピー機、ATM
  sol([9.72,237,10.2,242.4]);B([9.72,237,10.2,242.4],0,.5,wh);for(let k=0;k<3;k++){const x=9.98-k*.08;B([9.74,237.05,x+.14,242.35],.5+k*.27,.53+k*.27,wh);for(let z=237.1;z<242.1;z+=.27)B([x,z,x+.05,z+.22],.53+k*.27,.77+k*.27,var_(col(),.3))}
  sol([9.72,242.5,10.45,243.3]);B([9.75,242.55,10.4,243.25],0,.95,LC('#d6d8d6'));B([9.75,242.6,10.3,243.2],.95,1.1,dk);B([10.2,242.7,10.42,243.1],1.0,1.06,LC('#7fb4d8'),8);
  sol([9.72,246.95,10.4,247.6]);B([9.72,246.95,10.35,247.6],0,1.55,LC('#dfe3e4'));B([10.35,247.05,10.38,247.5],.95,1.35,LC('#7fb4d8'),8);
  // 窓ぎわの席
  sol([9.72,247.9,10.75,252.5]);B([9.72,247.9,10.2,252.5],.88,.93,LC('#c49a63'));for(let i=0;i<5;i++){const z=248.35+i*.93;B([10.35,z-.17,10.69,z+.17],.60,.66,C.orange);B([10.49,z-.03,10.55,z+.03],0,.6,C.steel);B([10.36,z-.16,10.68,z+.16],0,.03,C.steel)}for(const z of[248,250.2,252.35])B([9.75,z,9.8,z+.05],0,.88,C.steel);
  // レジ (店の奥。店員は東がわに立つ)
  {const x0=17.75,x1=18.4,a=239.7,b=249.7;sol([x0,a,x1,b]);B([x0,a,x1,b],0,.92,wh);B([x0-.04,a-.04,x1+.02,b+.04],.92,.97,LC('#d8c9a8'));B([x0-.02,a,x0,b],.12,.80,LC('#cf7a2b'));for(const z of[242.7,245.1,247.3]){B([x0+.18,z,x0+.52,z+.42],.97,1.02,dk);B([x0+.33,z+.05,x0+.37,z+.37],1.02,1.34,dk);B([x0+.37,z+.07,x0+.38,z+.35],1.05,1.31,LC('#7fb4d8'),8);B([x0+.05,z-.42,x0+.2,z-.17],.97,1.12,dk)}
  B([x0+.05,240.2,x1-.1,241.3],.97,1.5,LC('#dfe3e4'));B([x0+.03,240.24,x0+.05,241.26],1.02,1.45,LC('#e8c98a'),12);B([x0+.08,248.5,x1-.1,249.2],.97,1.25,LC('#b5452f'))}
  // レジのうしろ: コーヒーとソフトクリームの機械、流し、たな、メニューの板
  {const x0=20.1,x1=20.75,a=239.6,b=250.2;sol([x0,a,x1,b]);B([x0,a,x1,b],0,.9,C.steel);B([x0-.03,a,x1,b],.9,.94,wh);B([x0+.05,240.2,x1-.05,240.8],.94,1.75,LC('#dfe3e4'));B([x0+.03,240.3,x0+.05,240.7],1.3,1.65,LC('#26343c'));B([x0+.05,241.3,x1-.05,241.85],.94,1.6,dk);B([x0+.03,241.38,x0+.05,241.77],1.25,1.5,LC('#7fb4d8'),8);B([x0+.1,242.6,x1-.05,244],.94,1.2,C.steel);B([x0+.08,248.2,x1-.05,249.9],.94,1.7,wh);for(let k=0;k<2;k++)for(let i=0;i<9;i++){const z=244.4+i*.4;B([x1-.3,z,x1-.05,z+.32],1.6+k*.33,1.85+k*.33,var_(col()))}for(const y0 of[1.55,1.88])B([x1-.35,244.3,x1-.02,248.05],y0,y0+.04,wh);
  B([x0-.05,a,x0,b],2.6,3.1,LC('#e9e2cf'));for(let i=0;i<8;i++)B([x0-.07,a+.15+i*1.3,x0-.05,a+1.3+i*1.3],2.66,3.04,pick([LC('#f0c04a'),LC('#e8e0cc'),LC('#cf7a2b')]))}
  // かご (入口の横)
  B([10.95,243.0,11.4,243.3],0,.42,LC('#3d6f9c'));ob.push([10.95,243.0,11.4,243.3])}
 else if(Ty=='shop'){const L=X;grid(L?3:.9,L?.9:3,1.6,1.6,a=>{for(let k=0;k<4;k++)B(a,.12+k*.38,.16+k*.38,C.white);B(L?[a[0],(a[1]+a[3])/2-.03,a[2],(a[1]+a[3])/2+.03]:[(a[0]+a[2])/2-.03,a[1],(a[0]+a[2])/2+.03,a[3]],0,1.55,C.white);for(let k=0;k<4;k++)for(let i=0;i<6;i++)for(const s of[0,1]){const u=.08+i*.49,c2=pick([C.red,C.blue,C.yellow,C.orange,C.leaf,C.pink,C.white,C.teal]);B(L?[a[0]+u,a[1]+.06+s*.44,a[0]+u+.42,a[1]+.4+s*.44]:[a[0]+.06+s*.44,a[1]+u,a[0]+.4+s*.44,a[1]+u+.42],.16+k*.38,.36+k*.38+r()*.08,c2)}},1.5);wallAt(2.4,.9,14,s=>{B(s(0,2.4,0,.9),0,.95,C.orange);B(s(.9,1.3,.3,.6),.95,1.25,C.black)});for(let i=0;i<2;i++)wallAt(2,.7,10,s=>{B(s(0,2,0,.65),0,2,C.white);B(s(.06,1.94,.65,.68),.2,1.85,LC('#dff0f6'),12)})}
 else if(Ty=='court'){gymWalls(c,G,f,q,B,LC);const g=(u,s)=>{const a=T(u-.5,V/2-.6,u+.5,V/2+.6);B(T(u-.1+s*.9,V/2-.9,u-.05+s*.9,V/2+.9),2.9,4,C.white);B(T(u-.05+s*1.1-.2,V/2-.23,u-.05+s*1.1+.25,V/2+.23),3.02,3.08,C.red);B(T(Math.min(u,u+s*.9),V/2-.06,Math.max(u,u+s*.9),V/2+.06),3.2,3.35,C.steel)};g(.3,1);g(U-.3,-1);const p=T(U/2-.05,V/2-4.75,U/2+.05,V/2-4.65),p2=T(U/2-.05,V/2+4.65,U/2+.05,V/2+4.75);for(const a of[p,p2]){if(free(a)){B(a,0,2.4,C.blue);sol(a)}}B(T(U/2-.02,V/2-4.7,U/2+.02,V/2+4.7),1.75,2.4,LC('#d8d8d8'),9);for(let i=0;i<4;i++)wallAt(3,.5,14,s=>{B(s(0,3,0,.45),.38,.44,C.wood);for(const u of[.2,2.7])B(s(u,u+.1,.05,.4),0,.38,C.grey)});wallAt(2.4,1.2,10,s=>{for(let k=0;k<5;k++)B(s(0,2.4,0,1.2),k*.14,k*.14+.12,k%2?C.blue:C.white)});wallAt(1.2,.8,10,s=>{B(s(0,1.2,0,.8),.25,.95,C.grey);for(let k=0;k<6;k++)B(s(.08+(k%3)*.36,.38+(k%3)*.36,.08+(k/3|0)*.34,.38+(k/3|0)*.34),.8,1.12,C.orange)})}
 else if(Ty=='dojo'||Ty=='kendo'){for(let i=0;i<2;i++)wallAt(2.4,.6,12,s=>{if(Ty=='kendo'){B(s(0,2.4,0,.4),0,.1,C.dark);for(let k=0;k<9;k++)B(s(.15+k*.25,.2+k*.25,.1,.15),.1,1.3,LC('#d9bd86'));B(s(0,2.4,.05,.12),1,1.06,C.dark)}else for(let k=0;k<3;k++)B(s(0,1.8,0,.6),k*.22,k*.22+.2,LC('#6f8a5a'))});wallAt(2,.1,8,s=>{B(s(0,2,0,.05),1.6,2.4,LC('#f4efdf'));B(s(.5,.8,.05,.06),1.7,2.3,C.black);B(s(1.2,1.5,.05,.06),1.7,2.3,C.black)},0)}
 else if(Ty=='seats'){const sw=Math.min(V-4,12);const st=T(0.2,1.6,Math.min(3.2,U*.2),V-1.6);if(free(st)){sol(st);B(st,0,.9,C.wood);B(T(.15,1.8,.3,V-1.8),.9,Math.min(c.top-.6,5.5),C.red);const p=T(Math.min(3.2,U*.2)-1.2,V/2-.4,Math.min(3.2,U*.2)-.6,V/2+.4);B(p,.9,1.95,C.dark)}rows(Math.min(3.2,U*.2)+2.2,2.1,C.dark,C.red,0)}
 else if(Ty=='fit'){grid(1.8,1,1.6,1.6,(a,i,j)=>{if((i+j)%2){B([a[0],a[1]+.15,a[2],a[3]-.15],0,.22,C.black);B([a[2]-.2,a[1]+.1,a[2]-.1,a[3]-.1],.22,1.3,C.grey);B([a[2]-.35,a[1]+.2,a[2]-.1,a[3]-.2],1.2,1.45,C.black)}else{B([a[0]+.1,a[1]+.35,a[2]-.2,a[3]-.35],.4,.5,C.red);B([a[2]-.4,a[1],a[2]-.3,a[3]],0,1.2,C.steel);B([a[2]-.4,a[1]-.0,a[2]-.32,a[3]],1.2,1.26,C.steel)}},1.5)}
 else if(Ty=='meas'){grid(2.1,1,1.7,1.7,(a,i,j)=>{const k=(i+j*2)%3,y=(a[1]+a[3])/2;if(k==0){B([a[0],y-.38,a[2]-.3,y+.38],.05,.2,C.black);B([a[0],y-.46,a[2]-.2,y-.38],.05,.26,C.grey);B([a[0],y+.38,a[2]-.2,y+.46],.05,.26,C.grey);for(const s of[-.42,.42])B([a[2]-.35,y+s-.04,a[2]-.27,y+s+.04],.2,1.3,C.steel);B([a[2]-.4,y-.42,a[2]-.24,y+.42],1.2,1.42,C.black)}
    else if(k==1){const x=(a[0]+a[2])/2;B([x-.6,y-.05,x+.6,y+.05],.05,.14,C.grey);B([x+.12,y-.14,x+.62,y+.14],.18,.62,C.blue);B([x-.34,y-.05,x-.26,y+.05],.1,.95,C.steel);B([x-.44,y-.14,x-.16,y+.14],.95,1.03,C.black);B([x+.4,y-.05,x+.48,y+.05],.6,1.15,C.steel);B([x+.32,y-.28,x+.42,y+.28],1.12,1.18,C.black)}
    else{B([a[0]+.05,a[1]+.1,a[2]-.05,a[3]-.1],.42,.55,LC('#a9c4cc'));B([a[0]+.05,a[1]+.1,a[0]+.45,a[3]-.1],.55,.64,C.white);for(const x of[a[0]+.15,a[2]-.22])for(const z of[a[1]+.16,a[3]-.23])B([x,z,x+.07,z+.07],0,.42,C.steel)}},1.4);
   wallAt(1.6,.75,12,s=>{B(s(0,1.6,0,.7),.67,.72,C.white);B(s(.05,.1,.05,.65),0,.67,C.grey);B(s(1.5,1.55,.05,.65),0,.67,C.grey);B(s(.3,.85,.14,.18),.84,1.2,C.black);B(s(.33,.82,.18,.2),.87,1.17,LC('#7fb4d8'),8);B(s(1.05,1.4,.15,.5),.72,.95,C.grey)});
   wallAt(.6,.5,12,s=>{B(s(.08,.52,.05,.48),0,.08,C.white);B(s(.26,.34,.05,.12),.08,2.05,C.steel);B(s(.16,.44,.05,.36),1.7,1.74,C.white)});bookcase(2,1.9,1.6,11);notice(1)}
 else if(Ty=='prac'){board(14);const cv=[LC('#e6b9bd'),LC('#a9cdb4'),C.white,LC('#a9cdb4')],rl=LC('#d5d8d8'),two=V>6.2;let i=0;
   // 看護の実習室: 両がわの壁に頭を向けたベッド、床頭台、点滴の台、天井のカーテンレール
   for(let u=2.7;u+1<U-.7;u+=2.55)for(const s of two?[0,1]:[0]){const Q=(a,b,c,e)=>s?T(u+a,V-e,u+c,V-b):T(u+a,b,u+c,e),a=Q(0,.14,1,2.24);if(!free(a)||i++%7==5)continue;sol(a);B(a,.34,.44,C.steel);B(Q(.04,.2,.96,2.18),.44,.58,C.white);B(Q(.02,.85,.98,2.2),.58,.63,pick(cv));B(Q(.2,.26,.8,.62),.58,.69,LC('#f7f5ee'));B(Q(0,.14,1,.2),.2,.98,LC('#c9a874'));B(Q(0,2.18,1,2.24),.2,.75,LC('#c9a874'));for(const x of[.06,.86])for(const z of[.24,2.06])B(Q(x,z,x+.08,z+.08),0,.34,C.grey);
    const t=Q(1.08,.14,1.5,.58);if(free(t)){B(t,0,.78,LC('#d9c7a2'));B(Q(1.1,.58,1.48,.6),.1,.35,LC('#c4ab7c'))}if(i%3==1){const p=Q(-.22,.4,-.18,.44);B(p,.05,1.8,C.steel);B(Q(-.3,.32,-.1,.52),0,.05,C.grey);B(Q(-.26,.38,-.14,.46),1.45,1.75,LC('#dfeef0'))}
    B(Q(-.7,2.6,1.8,2.63),2.72,2.75,rl);B(Q(1.77,.1,1.8,2.63),2.72,2.75,rl);if(i%2)B(Q(1.74,.12,1.83,.62),.5,2.72,LC('#efe6cf'))}
   bookcase(2,1.9,1.6,11);wallAt(1.5,.6,10,s=>{B(s(0,1.5,0,.6),0,.8,C.white);B(s(.4,1.1,.12,.5),.8,.82,C.steel);B(s(.72,.78,.1,.16),.8,1.05,C.steel)})}
 else if(Ty=='change'){const c2=LC('#b9c3c6');for(let i=0;i<4;i++)wallAt(1.8,.5,14,s=>{B(s(0,1.8,0,.5),0,1.85,c2);for(let k=0;k<5;k++)B(s(k*.36+.03,k*.36+.33,.5,.515),.1,1.78,var_(c2,.06));for(let k=0;k<5;k++)B(s(k*.36+.27,k*.36+.3,.515,.53),.95,1.05,C.black)});grid(2,.45,2,1.8,a=>{B(a,.38,.44,C.wood);for(const x of[a[0]+.2,a[2]-.28])B([x,a[1]+.08,x+.08,a[3]-.08],0,.38,C.grey)},1.3)}
 else if(Ty=='comm'){notice(1);const L=X;grid(L?1.9:1.1,L?1.1:1.9,1.7,1.7,a=>dining(a,LC('#ebdfc4'),LC('#cf8d4e')),1.3)}
 else if(Ty=='store'){for(let i=0;i<7;i++)wallAt(1.8,.6,12,s=>{shelf(s,1.8,2,.55,11);for(let k=0;k<3;k++)B(s(.1+k*.55,.5+k*.55,.1,.5),2,2.2+r()*.25,pick([LC('#c49a62'),C.white,C.grey]))})}
 else if(Ty=='lobby'){notice(w*d>90?3:1);const A=w*d;if(A>38){wallAt(1.1,.8,12,s=>vend(s));wallAt(1.1,.8,8,s=>vend(s))}const sofa=(a,L,c2)=>{B(a,0,.42,c2);B(L?[a[0],a[1],a[2],a[1]+.2]:[a[0],a[1],a[0]+.2,a[3]],.42,.82,c2)};for(let i=0;i<(A>200?5:A>60?2:0);i++)wallAt(2,.85,12,s=>{const c2=pick([C.teal,C.orange,C.blue]);B(s(0,2,0,.85),0,.42,c2);B(s(0,2,0,.22),.42,.84,c2)});if(A>300)grid(2.4,2.4,6,6,(a,i,j)=>{const x=(a[0]+a[2])/2,z=(a[1]+a[3])/2,c2=pick([C.teal,C.orange]);if((i+j)%2){B(a,0,.42,c2);plant(x,z);return}table([a[0]+.5,a[1]+.5,a[2]-.5,a[3]-.5],C.wood,.72);for(const s of[-1,1]){chair(x+s*.95,z,s,0,c2);chair(x,z+s*.95,0,s,c2)}},3);for(let i=0;i<3;i++)wallAt(.7,.7,8,s=>{const p=s(.35,.35,.35,.35);plant(p[0],p[1])})}
 else if(Ty=='cor'||Ty=='stair'){notice(Math.min(3,Math.ceil(U/16)));if(V>=3.3&&U>9)wallAt(1.6,.0+.12,8,s=>{B(s(0,1.6,0,.1),1.0,1.9,C.blue);B(s(.06,1.54,.1,.12),1.06,1.84,C.white,9)},0);wallAt(.3,.14,6,s=>{B(s(0,.3,0,.14),.7,1.25,C.red)},0)}
 function vend(s){const c2=pick([C.red,C.blue,C.white]);B(s(0,1.1,0,.75),0,1.9,c2);B(s(.08,1.02,.75,.78),.75,1.8,LC('#eef6fa'),12);B(s(.2,.9,.75,.77),.2,.42,C.black)}
}

// ---------- 全学共通教育の家具 (写真から。並びの細かい所は想像) ----------
function genFurn(c,G,f,o){const{q,w,d,X,U,V,T,B,C,sol,free,wallAt,chair,table,rows,board,L,skirt,rack,wb,hyd,bins,gr,dk,wh,lamp}=o,Ty=c.t,y=f*FH,tw=G.b.tw(c),st=LC('#a9adaf'),bench=(a,col)=>{if(!free(a))return;sol(a);const h=a[2]-a[0]>a[3]-a[1];B(a,.36,.46,col);for(const t of[.08,.9])B(h?[a[0]+(a[2]-a[0])*t,a[1]+.04,a[0]+(a[2]-a[0])*t+.04,a[3]-.04]:[a[0]+.04,a[1]+(a[3]-a[1])*t,a[2]-.04,a[1]+(a[3]-a[1])*t+.04],0,.36,dk)};
 const sign=(x,z,nx,nz,yy,t,s,k=5)=>{const p=rotA(x,z,G.a),n=rotA(nx,nz,G.a);G.plate.push([p[0],y+yy,p[1],Math.atan2(n[0],n[1]),t,k,G.i,s])};
 // 緑のけいじ板: 白いわく、オレンジ色の札、無地の紙 (中身は写さない)。k: 0 x小 1 z小 2 x大 3 z大
 const green=(k,u0,u1)=>{const g=k<2?1:-1,h=k&1,R=(a,b,t0,t1)=>{const p=q[k]+Math.min(t0*g,t1*g),r=q[k]+Math.max(t0*g,t1*g);return h?[a,p,b,r]:[p,a,r,b]};B(R(u0,u1,.1,.17),.95,2.15,wh);B(R(u0+.06,u1-.06,.17,.18),1.0,2.1,LC('#3f8f62'));B(R((u0+u1)/2-.5,(u0+u1)/2+.5,.1,.16),2.22,2.38,LC('#d9682f'));for(let i=0,u=u0+.2;u<u1-.4;i++,u+=.38)B(R(u,u+.26,.18,.186),1.08+(i*7%3)*.2,1.42+(i*7%3)*.2,[wh,LC('#e7d9a8'),LC('#c9dbe6'),LC('#e6c6bf'),wh][i*3%5])};
 const pipes=(x0,x1,z0,z1)=>{for(const[t,r,yy,cl]of[[.18,.16,2.95,'#d9d8d2'],[.36,.05,3.05,'#c4c2bb'],[.62,.05,3.08,'#c4c2bb'],[.8,.11,2.98,'#d9d8d2']]){const x=x0+(x1-x0)*t;B([x-r,z0,x+r,z1],yy-r,yy+r,LC(cl))}for(let z=z0+1;z<z1-.5;z+=2.4)B([x0+.1,z,x1-.1,z+.05],3.12,3.17,gr);const x=x0+(x1-x0)*.5;for(const e of[-.17,.15])B([x+e,z0+.1,x+e+.03,z1-.1],2.72,2.8,dk);for(let z=z0+.4;z<z1-.4;z+=.9)B([x-.17,z,x+.18,z+.04],2.72,2.75,dk)};
 if(Ty=='ps'){sol([...q]);return 1}
 if(Ty=='ev')return 1;
 if(Ty=='stair'){skirt();return 1}
 if(Ty=='wc'){// 個室は西のはし。丸い鏡の手洗い
  const pc=LC('#efeee9'),a=[q[0]+.12,q[1]+.12,q[0]+1.5,q[3]-.12];if(w<3.2){const b=[q[0]+.3,q[1]+.5,q[0]+.95,q[1]+.95];if(free(b)){sol(b);B(b,0,.42,wh);B([b[0]-.15,b[1]+.02,b[0],b[3]-.02],0,.85,wh)}return 1}
  sol(a);B(a,0,2.1,pc);const n=Math.max(2,Math.floor((a[3]-a[1])/1.0)),l=(a[3]-a[1])/n;for(let i=0;i<n;i++){B([a[2],a[1]+i*l+.14,a[2]+.02,a[1]+i*l+l-.14],.1,2.0,LC('#e4e2da'));B([a[2],a[1]+i*l-.02,a[2]+.03,a[1]+i*l+.02],0,2.1,gr)}
  if(/男/.test(c.n))for(let i=0;i<3;i++){const b=[a[2]+.4+i*.85,q[1]+.1,a[2]+.82+i*.85,q[1]+.4];if(free(b)){sol(b);B(b,.35,1.25,wh)}}
  for(const x of[a[2]+.25,a[2]+1.5]){const b=[x,q[3]-.6,x+1.05,q[3]-.12];if(!free(b))continue;sol(b);B(b,.72,.8,wh);B([b[0],b[3]-.04,b[2],b[3]+.005],1.0,1.05,wh);const m=x+.52,z=b[3];for(const[p,v]of[[.3,.13],[.24,.24],[.13,.3]])B([m-p,z-.02,m+p,z+.012],1.45-v,1.45+v,LC('#bcd0da'));B([b[0]-.06,b[1]-.05,b[0]-.02,b[3]],0,2.6,st);break}return 1}
 if(tw&&(Ty=='cor'||Ty=='evh')){skirt();rack();if(w>20){wb(2);o.cork(2);hyd()}return 1}
 if(Ty=='cor'||Ty=='evh'){const hub=q[1]>-73&&q[2]<32,N=q[3]<-91;
  if(!f&&hub){// 1階の入口: 灰色の細い板の天井、茶色のタイル、階段の前の黒いマット、ごみ箱、緑のけいじ板、テレビ
   for(let x=q[0]+.1;x<q[2]-.12;x+=.36)B([x,q[1]+.02,x+.31,q[3]-.02],3.14,3.2,LC('#878d92'));for(let x=q[0]+1.3;x<q[2]-.8;x+=3.2)for(let z=q[1]+1.2;z<q[3]-.8;z+=3)B([x-.3,z-.6,x+.3,z+.6],3.08,3.13,lamp,19);
   if(Ty=='evh'&&q[1]>-65){B([q[0]+.15,-64.2,q[0]+1.75,-62.0],0,.02,LC('#34373a'));for(const z of[-64.75,-61.45])B([q[0]-.02,z-.12,q[0]+.3,z+.12],0,1.05,LC('#c9c5bb'),23)}
   if(q[2]>31&&q[1]<-72){green(2,-71.9,-69.0);{const a=[29.42,-70.05,29.85,-69.6];for(let i=0;i<3;i++){const b=[a[0],a[1]+i*.48,a[2],a[3]+i*.48];if(free(b)){sol(b);B(b,0,i?.7:.95,LC(i?'#d9dcda':'#f0efeb'));B([b[2]-.12,b[1]+.12,b[2]+.006,b[3]-.12],i?.5:.68,i?.62:.82,dk)}}}
    B([29.42,-69.9,29.5,-69.0],1.9,2.45,dk);B([29.5,-69.85,29.51,-69.05],1.94,2.41,LC('#7fb4d8'),8)}
   if(q[3]>-58)skirt();return 1}
  skirt();
  if(N&&!f){pipes(q[0],q[2],q[1]+.2,q[3]-.2);for(let z=q[1]+2;z<q[3]-1.5;z+=4)B([q[0]+w*.46,z,q[0]+w*.54,z+1.25],2.62,2.68,lamp,19);if(q[1]<-113)B([q[0]+1,q[1]+1,q[2]-1,q[3]-.9],0,.02,LC('#3f6a4a'));return 1}
  if(q[0]==28.6&&q[3]>-73){// 21〜24番教室の側: 天井の板がなく、管と配線が見える。はしに防火シャッターの柱
   if(f)pipes(q[0],q[2],q[1]+.2,q[3]-.2);for(let z=q[1]+2;z<q[3]-1.5;z+=4)B([q[0]+w*.46,z,q[0]+w*.54,z+1.25],f?2.62:3.18,f?2.68:3.25,lamp,19);
   for(const x of[q[0]+.1,q[2]-.24])B([x,q[3]-.3,x+.14,q[3]+.12],0,3.2,st);B([q[0]+.1,q[3]-.05,q[2]-.1,q[3]+.05],0,.012,dk);
   for(const z of[q[1]+8.1,q[1]+16.6]){bench([q[2]-.55,z,q[2]-.13,z+1.5],LC('#26282b'))}return 1}
  if(w>30){// 25〜28番教室の側: 白い天井の板、教室の上の横長の窓、窓がわの柱と茶色いベンチ
   for(let x=q[0]+1.2;x<q[2]-2.2;x+=2.05)if(!c.dr.some(v=>!v.ax&&Math.abs(v.u-x-.95)<1.15&&v.c>q[3]-.2)){B([x,q[3]-.13,x+1.9,q[3]-.095],2.45,3.05,LC('#4b3a2d'));B([x+.07,q[3]-.14,x+1.83,q[3]-.13],2.52,2.98,LC('#8fa3a8'))}
   for(let x=q[0]+3.4,i=0;x<q[2]-1.5;x+=3.6,i++){const a=[x,q[1]+.12,x+.45,q[1]+.52];if(free(a)){sol(a);B(a,0,3.28,LC('#ece7da'));B([a[0]-.01,a[1],a[2]+.01,a[3]+.01],0,.1,LC('#55585c'))}if(i%2==0)bench([x+.95,q[1]+.16,x+2.65,q[1]+.56],LC(i%4?'#26282b':'#6b2f2b'))}
   for(let x=q[0]+2;x<q[2]-1.6;x+=4)B([x,(q[1]+q[3])/2-.07,x+1.25,(q[1]+q[3])/2+.07],3.18,3.25,lamp,19);
   for(const z of[q[1]+.1,q[3]-.24])B([q[0]+.02,z,q[0]+.4,z+.14],0,3.2,st);B([q[0]-.05,q[1]+.1,q[0]+.05,q[3]-.1],0,.012,dk);return 1}
  // まん中のホールなど: 白い板の天井。教室の方向の札 (白い板と赤いしるし)
  for(let x=q[0]+1.4;x<q[2]-1;x+=4)B([x,(q[1]+q[3])/2-.07,x+1.25,(q[1]+q[3])/2+.07],3.18,3.25,lamp,19);
  if(f&&f<4&&Ty=='evh'&&q[1]<-68)hyd();
  if(f&&f<4&&hub&&q[0]==29.3){const n=f+1,z=q[1]+.13;B([q[2]-.13,-72.5,q[2]-.1,-72.1],0,3.2,st);
   for(const[zz,t]of[[-69.35,n+'5番教室から先']]){B([q[2]-.13,zz-.36,q[2]-.1,zz+.36],1.45,1.85,wh);B([q[2]-.14,zz-.22,q[2]-.13,zz+.22],1.5,1.56,C.red);sign(q[2]-.145,zz,-1,0,1.7,t,.7)}}
  if(q[1]>-62&&f&&q[2]==31.8){const cr=LC('#e9e5da'),z=q[3];for(const[a,b2,y0,y1]of[[q[0],20.7,0,3.3],[29.1,q[2],0,3.3],[20.7,29.1,0,1.15],[20.7,29.1,2.65,3.3]])B([a,z-.035,b2,z],y0,y1,cr);B([q[0],z-.05,q[2],z-.035],0,.1,LC('#55585c'));hyd()}else if(q[1]>-62&&f){wb(1);hyd()}
  return 1}
 if(Ty=='pass'){// 外へぬける広場: うす暗いコンクリートの天井に配線の台と白い管、壁ぎわの赤いマット
  const g=LC('#d9d8d2');for(const z of[q[1]+3.2,q[1]+8.6]){for(const e of[-.17,.15])B([q[0]+.3,z+e,q[2]-.3,z+e+.03],2.72,2.8,dk);for(let x=q[0]+.6;x<q[2]-.5;x+=1.2)B([x,z-.17,x+.04,z+.18],2.72,2.75,dk)}B([q[0]+.3,q[1]+1.1,q[2]-5,q[1]+1.32],2.86,3.08,g);for(let x=q[0]+4;x<q[2]-3;x+=6.5)B([x,q[1]+6,x+1.25,q[1]+6.14],3.12,3.2,lamp,19);
  B([q[0]+.35,q[1]+2.3,q[0]+1.7,q[1]+7.4],0,.02,LC('#8f3328'));return 1}
 if(Ty=='lobby'&&!f&&q[0]==31.8){skirt();for(let x=q[0]+2;x<q[2]-1;x+=3.4)for(let z=q[1]+2;z<q[3]-1;z+=3.6)B([x-.6,z-.12,x+.6,z+.12],3.18,3.25,lamp,19);green(2,-70.9,-68.1);green(2,-66.7,-63.9);
  for(const z of[-70.4,-66.2]){const a=[q[2]-.62,z,q[2]-.25,z+1.3];if(free(a)){sol(a);for(const yy of[.1,.62])B([a[0],a[1],a[2],a[1]+.03],yy,yy+.03,dk),B([a[0],a[3]-.03,a[2],a[3]],yy,yy+.03,dk),B([a[0],a[1],a[0]+.03,a[3]],yy,yy+.03,dk),B([a[2]-.03,a[1],a[2],a[3]],yy,yy+.03,dk);for(const u of[a[1],a[3]-.03])for(const v of[a[0],a[2]-.03])B([v,u,v+.03,u+.03],0,.65,dk)}}
  for(const[x,z]of[[35.2,-70.2],[35.2,-66.6],[38.6,-68.4]]){const a=[x-.9,z-.4,x+.9,z+.4];if(!free([a[0],a[1]-.6,a[2],a[3]+.6]))continue;sol([a[0],a[1]-.55,a[2],a[3]+.55]);table(a,LC('#e9e6de'));for(const e of[-.45,.45])for(const s of[-1,1])chair(x+e,z+s*.62,0,s,LC('#4a4f55'))}
  bins(32.1,-72.45,3);wallAt(1.1,.8,12,s=>o.vend(s));return 1}
 if(Ty=='class'&&!tw){const big=/10[367]番/.test(c.n);if(big||U>14){// 103番教室など: 白い長机、黒いいす、つり下げの画面
   board(14);rows(3.3,2.2,LC('#ecebe6'),LC('#2c2e31'),0);for(const v of[V*.28,V*.72]){const u=U*.5;B(T(u-.05,v-.5,u+.03,v+.5),2.35,2.95,C.black);B(T(u+(o.flip?-.055:.03),v-.46,u+(o.flip?-.05:.035),v+.46),2.39,2.91,LC('#9fb6c4'));B(T(u-.03,v-.03,u+.01,v+.03),2.95,3.25,gr)}return 1}
  // 木目の1人用の机。2つずつならべて、間は人が通れる広さ
  board(7);const p=T(1.35,V/2-.55,1.9,V/2+.55);if(free(p)){sol(p);B(p,0,.92,LC('#c49a66'));B(T(1.3,V/2-.6,1.95,V/2+.6),.92,.96,LC('#d9b679'))}
  const top=LC('#d9b679'),ch=LC('#c9793a'),nb=Math.max(1,Math.floor((V-1.2)/2.54)),pw=1.34,ga=(V-nb*pw)/(nb+1),dir=o.flip?-1:1;
  for(let u=3.2;u+.98<U-1.3;u+=2.15)for(let b=0;b<nb;b++){const v0=ga+b*(pw+ga),a=T(u,v0,u+.98,v0+pw);if(!free(a))continue;sol(a);for(const v of[v0,v0+.69]){B(T(u,v,u+.45,v+.65),.68,.72,top);B(T(u+.04,v+.05,u+.41,v+.6),.54,.57,st);for(const e of[.03,.59])B(T(u+.05,v+e,u+.4,v+e+.03),0,.68,st);const m=T(u+.74,v+.325,u+.74,v+.325);chair(m[0],m[1],X?dir:0,X?0:dir,ch)}}
  return 1}
 return 0}

// ---------- 教育学部の家具 (写真から。並びの細かい所は想像) ----------
function eduFurn(c,G,f,o){const{q,w,d,X,B,C,sol,free,wallAt,chair,table,rows,board,ob,cube,L,r}=o,Ty=c.t,y=f*FH,B0=q[3]<-68,br=LC(G.b.k=='gen'?'#55585c':'#4a332b'),wh=LC('#eceeec'),gr=LC('#8b9094'),dk=LC('#2a2c2f'),lamp=LC('#fff8ea');
 // 茶色の巾木: 戸と開いた所はあける
 const skirt=()=>{for(const e of G.pairs[f]){if(e.i!=c.i&&e.j!=c.i||e.open)continue;const k=e.ax?(Math.abs(e.c-q[0])<.05?1:-1):(Math.abs(e.c-q[1])<.05?1:-1),g=c.dr.filter(v=>v.ax==e.ax&&Math.abs(v.c-e.c)<.2&&v.u>e.lo&&v.u<e.hi).map(v=>{const h=v.ex?1.7:G.md[f].some(m=>m.o.ev&&m.ax==v.ax&&Math.abs(v.c-m.c)<.1&&Math.abs(v.u-m.u)<.2)?1:.68;return[v.u-h,v.u+h]}).sort((a,b)=>a[0]-b[0]);let u=e.lo+.1;const S=(a,b)=>{if(b-a<.15)return;const c0=e.c+k*.09,c1=e.c+k*.125;B(e.ax?[Math.min(c0,c1),a,Math.max(c0,c1),b]:[a,Math.min(c0,c1),b,Math.max(c0,c1)],0,.1,br)};for(const v of g){S(u,v[0]);u=Math.max(u,v[1])}S(u,e.hi-.1)}};
 // 天井の下の配線のたなと、細長い明かり
 const rack=()=>{if(w>d*1.2||w>8){for(const z of[q[1]+w*0+d*.22,q[1]+d*.68]){for(const e of[0,.34])B([q[0]+.3,z+e,q[2]-.3,z+e+.03],2.86,2.93,gr);for(let x=q[0]+.6;x<q[2]-.4;x+=1.9)B([x,z,x+.05,z+.36],2.85,2.88,gr);B([q[0]+.3,z+.06,q[2]-.3,z+.15],2.885,2.93,dk);B([q[0]+.3,z+.19,q[2]-.3,z+.23],2.885,2.92,LC('#3a5672'))}B([q[0]+.2,q[3]-.42,q[2]-.2,q[3]-.34],3.05,3.13,LC('#cfcdc6'));for(let x=q[0]+1.5;x<q[2]-1.6;x+=4.6)B([x,(q[1]+q[3])/2-.06,x+1.25,(q[1]+q[3])/2+.06],2.72,2.78,lamp,19)}
  else{for(const x of[q[0]+w*.25,q[0]+w*.68]){for(const e of[0,.34])B([x+e,q[1]+.3,x+e+.03,q[3]-.3],2.86,2.93,gr);for(let z=q[1]+.6;z<q[3]-.4;z+=1.9)B([x,z,x+.36,z+.05],2.85,2.88,gr);B([x+.06,q[1]+.3,x+.15,q[3]-.3],2.885,2.93,dk);B([x+.19,q[1]+.3,x+.23,q[3]-.3],2.885,2.92,LC('#3a5672'))}for(let z=q[1]+1.2;z<q[3]-1.5;z+=4.6)B([(q[0]+q[2])/2-.06,z,(q[0]+q[2])/2+.06,z+1.25],2.72,2.78,lamp,19)}};
 const down=(k=2.6)=>{for(let x=q[0]+1.1;x<q[2]-.6;x+=k)for(let z=q[1]+1.1;z<q[3]-.6;z+=k)B([x-.09,z-.09,x+.09,z+.09],3.24,3.27,lamp,19)};
 const wb=(n,W=1.7)=>{for(let i=0;i<n;i++)wallAt(W,.07,12,s=>{B(s(0,W,0,.04),.95,1.95,gr);B(s(.03,W-.03,.04,.055),.98,1.92,LC('#eef2f1'))},0)};
 const cork=n=>{for(let i=0;i<n;i++)wallAt(1.7,.07,12,s=>{B(s(0,1.7,0,.04),.95,1.95,gr);B(s(.04,1.66,.04,.05),.99,1.91,LC('#7d8f86'));for(let k=0;k<7;k++){const u=.12+(k%4)*.4,v=1.05+(k>>2)*.42;B(s(u,u+.26,.05,.056),v,v+.34,[wh,LC('#e7d9a8'),LC('#c9dbe6'),LC('#e6c6bf')][k*5%4])}},0)};
 const hyd=()=>wallAt(.7,.2,16,s=>{B(s(0,.7,0,.16),.2,1.55,wh);B(s(.26,.44,.16,.18),1.28,1.46,C.red)},0);
 // 白い分別のごみ箱
 const bins=(x,z,n=3)=>{for(let i=0;i<n;i++){const a=[x+i*.44,z,x+i*.44+.4,z+.42];if(!free(a))continue;sol(a);B(a,0,.72,wh);B([a[0]+.02,a[1]+.02,a[2]-.02,a[3]-.02],.72,.84,LC('#dfe3e2'));B([a[0]+.1,a[3]-.2,a[2]-.1,a[3]+.005],.62,.7,dk)}};
 // 動かせる案内の白い板 (水色)。文字はなし
 const stand=(x,z)=>{const a=[x-.36,z-.2,x+.36,z+.2];if(!free(a))return;sol(a);B([x-.33,z-.02,x+.33,z+.02],.55,1.75,LC('#cfe4ea'));for(const s of[-1,1]){B([x+s*.33-.015,z-.015,x+s*.33+.015,z+.015],.05,1.78,gr);B([x+s*.33-.02,z-.2,x+s*.33+.02,z+.2],.04,.08,dk)}};
 // 階の案内板: 左が明るい灰色で階の色、右が黒い板に白い線の間取り (名前は入れない)
 const guide=()=>{const x=-94.02,z0=-61.28,zm=-60.86,z1=-60.44;box_([-94.5,z0,x-.01,z1]);const P=(a,b,y0,y1,col,m=0,t=.004)=>cube(L,f,x-.012,Math.min(a,b),x+t,Math.max(a,b),y+y0,y+y1,col,m);
  B([-94.5,z0,x-.012,z1],0,3.2,LC('#d2d4d8'));P(z0,zm,0,3.1,LC('#17181a'));P(zm,z1,0,3.1,LC('#c8cad1'));B([-94.52,z0-.01,x+.008,z1+.01],0,.08,br);P(zm+.0,z1,1.45,1.95,LC(FCOL[f]),0,.008);P(zm+.03,z1-.03,.85,1.42,LC('#dfe3d8'),0,.007);for(let i=0;i<9;i++)P(zm+.05,z1-.05-(i*7%4)*.05,.9+i*.055,.908+i*.055,LC('#9aa09a'),0,.009);
  const ln=(a,b,y0,y1)=>P(a,b,y0,y1,LC('#e8e8e4'),0,.009),a=z0+.12,m0=a+.075,m1=a+.105,b=a+.18,H=f==5?1.2:f==6?1.1:1.7,h0=.75;for(const v of[a,m0,m1,b])ln(v,v+.004,h0,h0+H);const n=Math.round(H/.085);for(let i=0;i<=n;i++){const v=h0+H*i/n;ln(a,m0,v,v+.004);if(i%2==0||i%5==1)ln(m1,b,v,v+.004)}P(m0+.0,m1,h0+H*.42,h0+H*.42+.03,C.red,0,.01);
  const pl=(z,yy,t,k,s)=>{const p=rotA(x+.02,z,G.a),n=rotA(1,0,G.a);G.plate.push([p[0],y+yy,p[1],Math.atan2(n[0],n[1]),t,k,G.i,s])};pl((zm+z1)/2,1.70,(f+1)+'F',7,.36);pl((zm+z1)/2,2.1,'教育学部 A棟',5,.38)};
 const box_=a=>{sol(a)};
 if(Ty=='epass'){// A棟の下を通りぬける外の道 (動画): こい茶のわくのガラス、黒い天井に丸い灯り、黒いマット。貼り紙は色の面だけ
  const br=LC('#3b2c25'),bw=LC('#786a69'),cr=LC('#b9b1a0'),bl=LC('#1b1b1c'),x0=q[0],x1=q[2],zs=q[3];
  // こい茶のわくの列。z0..z1、戸は [中心,はば]
  const wall_=(x,z0,z1,dc)=>{const seg=(a,b)=>{const n=Math.max(1,Math.round((b-a)/1.05));for(let i=0;i<=n;i++){const z=a+(b-a)*i/n;B([x-.05,z-.035,x+.05,z+.035],0,2.84,br)}B([x-.05,a,x+.05,b],0,.1,br);B([x-.03,a,x+.03,b],2.2,2.27,br);sol([x-.06,a,x+.06,b])};seg(z0,dc-.95);seg(dc+.95,z1);B([x-.06,z0,x+.06,z1],2.72,2.84,br);B([x-.05,dc-.95,x+.05,dc+.95],2.14,2.27,br);B([x-.02,dc-.01,x+.02,dc+.01],2.27,2.72,br);
   /* 開けてある戸 */for(const s of[-1,1]){const z=dc+s*.95,o=x<-83?-1:1;B([Math.min(x,x+o*.9),z-.02,Math.max(x,x+o*.9),z+.02],0,.1,br);B([Math.min(x,x+o*.9),z-.02,Math.max(x,x+o*.9),z+.02],2.08,2.16,br);B([x+o*.86-.03,z-.025,x+o*.86+.03,z+.025],0,2.16,br);B([x+o*.8-.012,z-s*.07-.012,x+o*.8+.012,z-s*.07+.012],.7,1.5,LC('#c9ccca'))}
   const m=x<-83?1:-1;B([Math.min(x+m*.15,x+m*1.25),dc-1,Math.max(x+m*.15,x+m*1.25),dc+1],.04,.062,bl)};
  wall_(x1,-61.1,-53.3,-57.6);wall_(x0,-61.1,-50.8,-56.2);
  B([x1-.15,-53.3,x1+.09,zs+.1],0,2.84,bw);sol([x1-.09,-53.3,x1+.09,zs]);B([x1-.09,q[1],x1,-61.1],0,2.84,bw);B([x0,q[1],x0+.1,-61.1],0,2.84,cr);
  // 奥のかべ: 左はガラスの戸、右は白いかべに横長のガラスの掲示
  B([-84.2,q[1],x1,q[1]+.12],0,2.84,LC('#bcbbb5'));B([-83.9,q[1]+.12,-81.7,q[1]+.17],.85,2.05,LC('#9fa3a4'));B([-83.84,q[1]+.17,-81.76,q[1]+.175],.91,1.99,LC('#dfe3e0'));for(let i=0;i<7;i++)for(const v of[0,1])if((i*5+v*3)%7)B([-83.74+i*.28,q[1]+.175,-83.52+i*.28,q[1]+.18],1.0+v*.5,1.36+v*.5,LC(['#f4f3ee','#cfdde2','#f0e8cf','#e3cfc8'][(i+v)%4]));B([-82.8,q[1]+.17,-82.78,q[1]+.19],.91,1.99,LC('#9fa3a4'));
  B([-81.35,q[1]+.12,-80.75,q[1]+.6],0,2.84,LC('#2a2827'));sol([-81.35,q[1]+.1,-80.7,q[1]+.6]);B([-81.5,q[1]+.75,-81.0,q[1]+1.15],0,1.05,bl);B([-81.46,q[1]+.8,-81.04,q[1]+1.1],1.05,1.3,LC('#55585a'));sol([-81.55,q[1]+.6,-80.7,q[1]+1.2]);
  // 点字ブロック: 広場から入り、東西の戸へ分かれる
  const tb=LC('#5f5c5e');B([-82.45,-56.6,-81.85,zs+.12],.04,.056,tb,1);B([x0+1.3,-57.2,x1-1.3,-56.6],.04,.056,tb,1);
  // 白い立て看板 (足に車)
  {const a=[-81.5,-54.9,-81.38,-54.1];B(a,.45,1.62,LC('#eceeec'));B([a[0]-.012,a[1]+.08,a[0],a[3]-.08],.95,1.52,LC('#b9d3da'));for(const z of[a[1],a[3]-.04]){B([a[0]-.18,z,a[2]+.18,z+.04],.08,.12,LC('#b8bcbd'));B([a[0]+.03,z,a[2]-.03,z+.04],.1,.46,LC('#b8bcbd'))}sol([a[0]-.16,a[1],a[2]+.16,a[3]])}
  // 天井の丸い灯り
  for(const x of[-85.6,-83.73,-81.9])for(let z=q[1]+1.6;z<zs-.4;z+=2.6)B([x-.09,z-.09,x+.09,z+.09],2.815,2.842,lamp,19);
  return 1}
 if(G.b.k=='gen')return genFurn(c,G,f,{...o,skirt,rack,down,wb,cork,hyd,bins,stand,gr,dk,wh,lamp});
 if(Ty=='ps'){sol([q[0],q[1],q[2],q[3]]);return 1}
 if(Ty=='ev'||Ty=='stair'){if(Ty=='stair')skirt();return 1}
 if(Ty=='evh'){skirt();if(d>5)rack();if(f==2||f==1){// B棟へ出る所: 白い板、ロッカー、木のベンチと丸い机
   if(f==2){const a=[q[2]-.62,-66.9,q[2]-.14,-65.2];if(free(a)){sol(a);B(a,.38,.46,LC('#a8794a'));B([a[2]-.06,a[1],a[2],a[3]],.46,.9,LC('#a8794a'));for(const z of[a[1]+.1,a[3]-.16])B([a[0]+.05,z,a[2]-.02,z+.06],0,.38,dk)}}
   else{const a=[q[2]-.5,-67.4,q[2]-.1,-65.0];if(free(a)){sol(a);B(a,0,1.85,LC('#dfe3e3'));for(let i=0;i<6;i++)for(let k=0;k<5;k++)B([a[0]-.012,a[1]+.03+i*.4,a[0],a[1]+.36+i*.4],.08+k*.35,.39+k*.35,LC('#cdd3d3'))}
    B([q[2]-.15,-64.75,q[2]-.1,-63.55],0,2.2,gr);B([q[2]-.17,-64.68,q[2]-.12,-63.62],.02,2.13,wh);B([q[2]-.2,-63.85,q[2]-.17,-63.72],.98,1.1,gr);B([q[2]-.2,-64.35,q[2]-.12,-63.95],2.35,2.6,LC('#2f8a57'),19)}
   B([q[0]+.1,-67.2,q[0]+.13,-65.6],1,2,gr);B([q[0]+.13,-67.17,q[0]+.14,-65.63],1.03,1.97,LC('#dfe6e5'))}return 1}
 if(Ty=='wc'){// 個室と手洗い
  const wo=/女/.test(c.n),e=wo?0:1,sd=c.r[2]-c.r[0]>c.r[3]-c.r[1],pc=LC(wo?'#e6d5cf':'#cfd8de');if(sd||d<5){const a=[q[0]+.12,q[1]+.12,q[2]-.12,q[1]+1.5];if(free(a)){sol(a);B(a,0,2.05,pc);const n=Math.max(1,Math.floor((a[2]-a[0])/1));for(let i=0;i<n;i++)B([a[0]+.15+i,a[3],a[0]+.8+i,a[3]+.02],.1,1.95,wh)}const b=[q[0]+.12,q[3]-1.4,q[0]+.6,q[3]-.5];if(free(b)){sol(b);B(b,.7,.86,wh);B([q[0]+.11,b[1],q[0]+.13,b[3]],1.1,1.9,LC('#b9cfda'))}return 1}
  const x0=wo?q[0]+.12:q[2]-1.42,a=[x0,q[1]+.12,x0+1.3,q[1]+3.9];if(free(a)){sol(a);B(a,0,2.05,pc);for(let i=0;i<4;i++){const z=a[1]+.12+i*.94;B(wo?[a[2],z,a[2]+.02,z+.66]:[a[0]-.02,z,a[0],z+.66],.1,1.95,wh)}}
  if(!wo)for(let i=0;i<3;i++){const b=[q[0]+.1,q[1]+.6+i*.95,q[0]+.42,q[1]+1.05+i*.95];if(free(b)){sol(b);B(b,.35,1.25,wh)}}
  const b=wo?[q[0]+.12,-63.6,q[0]+.6,-62.2]:[q[2]-.6,-63.6,q[2]-.12,-62.2];if(free(b)){sol(b);B(b,.68,.84,wh);const xm=wo?q[0]+.11:q[2]-.13;B([xm,b[1],xm+.02,b[3]],1.05,1.95,LC('#b9cfda'))}return 1}
 if(Ty=='elob'){skirt();
  // 暗い色の細い板を並べた天井
  for(let z=q[1]+.4;z<q[3]-.2;z+=.42)B([q[0]+.1,z,q[2]-.1,z+.32],3.1,3.2,LC('#80746b'));for(let x=q[0]+1.6;x<q[2]-1;x+=3.4)for(let z=q[1]+1.7;z<q[3]-.8;z+=3)B([x-.1,z-.1,x+.1,z+.1],3.0,3.05,lamp,19);
  if(q[1]<-65){const a=[q[2]-2.3,-63.6,q[2]-.1,-61.25];if(free(a)){sol(a);B(a,0,3.2,LC('#e4e2dc'));B([a[0]-.02,-62.9,a[0],-61.95],.05,2.05,LC('#d2d6d6'))}wb(1);return 1}
  // 茶色のたて板の仕切りと、その前のベンチ。電光の一覧の代わりに無地の板
  const p=[-104.2,-59.15,-98,-58.9];sol([p[0],p[1],p[2],-58.35]);B(p,0,2.5,LC('#7a4e33'));for(let x=p[0]+.06;x<p[2];x+=.2)B([x,p[1]-.02,x+.1,p[3]+.02],.05,2.5,LC('#8e5d3d'));B([p[0]+.3,p[3],p[2]-.3,-58.37],.38,.46,LC('#a8794a'));for(const x of[p[0]+.5,-101.1,p[2]-.6])B([x,p[3]+.05,x+.08,-58.45],0,.38,dk);
  guideL();for(const[x,z]of[[-106.2,-53],[-99.6,-52.6]]){const a=[x-.55,z-.55,x+.55,z+.55];if(!free(a,.3))continue;sol(a);B(a,.66,.7,LC('#d9d2c4'));B([x-.05,z-.05,x+.05,z+.05],0,.66,gr);for(const[i,j]of[[-1,0],[1,0]])chair(x+i*.85,z,i,0,LC('#b98e5c'))}return 1}
 function guideL(){guide()}
 if(Ty=='comm'){skirt();down();const sid=X;
  if(f==1){// 2階: 茶色い板の壁、木の机といす。西がわは渡りろうかへの通り
   {const gl=LC('#8f999c'),g2=LC('#aab3b5'),W=(ax,c,a,b,g=1)=>{const R=(u0,u1,t0,t1)=>{const p=c+Math.min(t0*g,t1*g),r=c+Math.max(t0*g,t1*g);return ax?[p,u0,r,u1]:[u0,p,u1,r]},n=Math.max(1,Math.round((b-a)/1.7));B(R(a,b,.1,.13),.1,3.2,gl);for(let i=0;i<n;i++)B(R(a+(b-a)*(i+.52)/n,a+(b-a)*(i+.97)/n,.13,.135),.12,3.18,g2);for(let i=0;i<=n;i++){const u=a+(b-a)*i/n;B(R(u-.05,u+.05,.1,.19),0,3.25,wh)}for(const v of[.06,.95,1.75,2.5,3.2])B(R(a,b,.1,.18),v-.035,v+.035,wh)};
    W(1,q[0],q[1]+.12,q[3]-.12);{const k=G.cells[1].find(k=>k.n.startsWith('A210')),us=k.dr.filter(v=>!v.ax&&Math.abs(v.c-q[1])<.2).map(v=>v.u);let u=k.r[0]+.1;const e=q[0]-.02;for(const v of us){if(v-1-u>.6)W(0,q[1],u,v-1,-1);u=v+1}if(e-u>.6)W(0,q[1],u,e,-1)}}
   const bx=q[2]-.13;for(let z=q[1]+.15;z<q[3]-.2;z+=.92)B([bx,z,q[2]-.09,z+.9],.1,3.1,LC('#8b6f5c'),2);
   for(const[x,z]of[[-91.6,-55.4],[-88.6,-55.4],[-91.6,-52.7],[-88.6,-52.7]]){const a=[x-.4,z-.4,x+.4,z+.4];if(!free([a[0]-.5,a[1],a[2]+.5,a[3]]))continue;sol(a);table(a,LC('#e2d2b0'),.72,0);B([x-.04,z-.04,x+.04,z+.04],0,.68,gr);B([x-.26,z-.26,x+.26,z+.26],0,.03,gr);for(const s of[-1,1])chair(x+s*.68,z,s,0,LC('#cf9a5e'))}
   const b=[-93.0,-54.9,-92.65,-53.3];if(free(b)){sol(b);B(b,.36,.43,LC('#cf9a5e'));for(const z of[-54.8,-53.5])B([-92.98,z,-92.68,z+.08],0,.36,dk)}
   stand(-92.3,-57.15);for(let x=-91.6;x<-87.4;x+=1.5)B([x,q[3]-.16,x+1.4,q[3]-.12],1.4,2.6,LC('#9b9a96'),0);return 1}
  // 3階より上: 自動販売機、白いいすの丸い机、濃い灰色のソファと緑のついたて、窓の横の高い机
  if(w<4.5){wallAt(1.1,.8,14,s=>o.vend(s));}else{const a=[q[2]-.95,q[1]+.5,q[2]-.14,q[1]+1.7];if(f==2&&free(a)){sol(a);B(a,0,1.9,wh);B([a[0]-.02,a[1]+.06,a[0],a[3]-.06],.85,1.8,LC('#dfe9ee'),12);for(let k=0;k<4;k++)for(let i=0;i<6;i++)B([a[0]-.03,a[1]+.12+i*.165,a[0]-.02,a[1]+.24+i*.165],.92+k*.22,1.06+k*.22,[C.red,C.blue,C.white,C.leaf,C.orange][(k*3+i)%5]);for(let i=0;i<3;i++){const b=[q[2]-.55,q[1]+1.85+i*.45,q[2]-.14,q[1]+2.25+i*.45];if(free(b)){sol(b);B(b,0,.8,dk);B([b[0]+.05,b[1]+.05,b[2]-.05,b[3]-.05],.8,.88,wh)}}}}
  {const a=[q[0]+.14,q[1]+1.9,q[0]+.64,Math.min(q[3]-.9,q[1]+5.6)];if(free(a)){sol([a[0],a[1],a[2]+.45,a[3]]);B(a,1,1.05,LC('#3a302b'));for(const z of[a[1]+.05,a[3]-.12])B([a[2]-.09,z,a[2]-.03,z+.06],0,1,dk);for(let z=a[1]+.45;z<a[3]-.2;z+=.85){B([a[2]+.08,z-.17,a[2]+.4,z+.17],.68,.73,LC('#6b3f2c'));for(const[i,j]of[[0,-1],[0,1],[1,-1],[1,1]])B([a[2]+.1+i*.25,z+j*.13-.015,a[2]+.13+i*.25,z+j*.13+.015],0,.68,dk)}}}
  const n=Math.max(1,Math.floor((w-3.6)/2.9));for(let i=0;i<n;i++)for(let j=0;j<2;j++){const x=q[0]+2.75+i*2.9,z=q[1]+2.35+j*2.6,a=[x-.55,z-.55,x+.55,z+.55];if(x>q[2]-1.75||!free(a))continue;sol(a);if(j&&i%2==0||n==1&&j){B([x-.55,z-.5,x+.55,z+.45],0,.4,LC('#4b4f54'));B([x-.55,z+.2,x+.55,z+.45],.4,.75,LC('#4b4f54'));for(const[u,h]of[[-.27,1.75],[.27,1.45]]){for(const[k,e]of[[.21,0],[.17,.09],[.1,.15]])B([x+u-k,z+.5-.03,x+u+k,z+.5+.03],.1,h+e,LC('#3f6a4a'))}continue}
   const g=LC('#a9adb0');B([x-.5,z-.3,x+.5,z+.3],.68,.72,g);B([x-.3,z-.5,x+.3,z+.5],.68,.721,g);B([x-.42,z-.42,x+.42,z+.42],.68,.719,g);B([x-.05,z-.05,x+.05,z+.05],0,.68,dk);B([x-.25,z-.25,x+.25,z+.25],0,.03,dk);for(const[i2,j2]of[[-1,0],[1,0]])chair(x+i2*.8,z+j2*.8,i2,j2,wh)}
  stand((q[0]+q[2])/2+.4,q[1]+.75);return 1}
 if(Ty=='b107')return ((q0,B0_,sol0,free0)=>{// B107: ひし形の格子の梁と灯り、前(西)に白板とスクリーン、白い長机の列、右(北)に高い窓 (写真から。広さは棟の大きさ)
  const w=q0[3]-q0[1],d=q0[2]-q0[0],q=[0,0,w,d],M=a=>[q0[0]+a[1],q0[3]-a[2],q0[0]+a[3],q0[3]-a[0]],B=(a,...e)=>B0_(M(a),...e),sol=a=>sol0(M(a)),free=(a,m)=>free0(M(a),m),H=c.top||4.6;
  const cr=LC('#ece9e0'),wd2=LC('#7c4a2b'),cl=LC('#17171a'),pp=LC('#d9cfb4'),ch=LC('#ddd6bd'),zf=.72,cx=w/2,xa=cx-3.85,xb=cx+3.85,al=1.9,wl=LC('#efece4');
  const bar=(x,z,l,wd3,a,y0,y1,col)=>{const p=rotA(q0[0]+z,q0[3]-x,G.a);L.push(p[0],y+y0,p[1],-G.a-a,l,y1-y0,wd3,32*f,col[0],col[1],col[2],0)};
  // ひし形の格子
  const W2=w-.2,D2=d-.2,s=3.6;for(const g of[1,-1])for(let k=-8;k<14;k++){const c0=k*s+(g>0?.75:-.15);const P=[];for(const u of[0,W2]){const v=g>0?c0-u:c0-W2+u;if(v>=0&&v<=D2)P.push([u,v])}for(const v of[0,D2]){const u=g>0?c0-v:v-c0+W2;if(u>0&&u<W2)P.push([u,v])}if(P.length<2)continue;const[a,b]=P,l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.4)continue;bar(.1+(a[0]+b[0])/2,.1+(a[1]+b[1])/2,l,.2,g>0?Math.PI/4:-Math.PI/4,H-.3,H,cr)}
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=cx+(i-1.5)*3.9+(j%2?.0:.0),z=2.3+j*3.7;B([x-.5,z-.5,x+.5,z+.5],H-.12,H-.07,lamp,19);B([x-.56,z-.56,x+.56,z+.56],H-.07,H-.04,cr)}
  // 前の壁: まん中が出て、両わきに低い戸口のくぼみ、はしは手前に出た壁
  sol([xa,.1,xb,zf]);B([xa,.1,xb,zf],0,H,wl);for(const[a,b]of[[xa-al,xa],[xb,xb+al]])B([a,.1,b,zf],2.45,H,wl);
  for(const[a,b]of[[.1,xa-al],[xb+al,w-.1]]){sol([a,.1,b,zf+.35]);B([a,.1,b,zf+.35],0,H,wl);B([a,.1,b,zf+.38],0,.1,br)}
  B([cx-3.55,zf,cx+3.55,zf+.05],.88,2.2,gr);for(const[a,b]of[[cx-3.51,cx-.02],[cx+.02,cx+3.51]])B([a,zf+.05,b,zf+.06],.92,2.16,LC('#eef1f0'));B([cx-3.4,zf+.05,cx+3.4,zf+.13],.86,.89,gr);
  B([cx-2.4,zf,cx+2.4,zf+.26],H-.62,H-.3,wd2);B([cx-1.75,zf+.18,cx+1.75,zf+.2],1.3,H-.62,LC('#f2f3f1'));B([cx-1.79,zf+.17,cx+1.79,zf+.21],1.26,1.3,dk);for(const g of[-1,1]){B([cx+g*1.98-.12,zf,cx+g*1.98+.12,zf+.2],2.35,3.3,LC('#8a6a48'));B([cx+g*2.35-.07,zf+.05,cx+g*2.35+.07,zf+.18],2.3,2.55,cl)}
  {const a=[cx-1.2,zf+1.0,cx+1.0,zf+1.6];if(free(a)){sol(a);B(a,0,.8,wd2);B([a[0],a[1],a[0]+1.3,a[3]],.8,1.02,wd2);B([a[0]-.05,a[1]-.05,a[0]+1.35,a[3]+.05],1.02,1.06,LC('#7d6853'));B([a[0]+1.3,a[1]-.05,a[2]+.05,a[3]+.05],.8,.84,LC('#8a5636'));B([a[0]+.05,a[3],a[2]-.05,a[3]+.015],.1,.75,LC('#6e4026'))}}
  // 右に黒いテレビ台と機材の棚、左に黒い布をかけた長い物
  for(const[x,z,l,h]of[[xb+al+.1,zf+.5,.8,1.45],[xb+al+1.0,zf+.55,.65,1.05]]){const a=[x,z,x+l,z+.6];sol(a);B(a,0,h,cl);B([a[0]+.06,a[3],a[2]-.06,a[3]+.015],h*.55,h-.06,LC('#33383c'))}
  {const a=[xa-al-1.9,zf+.5,xa-al+.1,zf+1.1];sol(a);B(a,.02,.92,LC('#1e1f22'));B([a[0]-.04,a[1]-.04,a[2]+.04,a[3]+.04],.83,.95,LC('#26272b'))}
  // 右の高い窓: 茶色い上のふち、灰色のブラインド、灰色のハンドル。太い管とつり下げの空調
  const X=q0[0],wx=[[-105.3-X,-103.6-X],[-102.4-X,-99.6-X],[-98.7-X,-95.9-X]];B([w-.3,wx[0][0]-.3,w-.1,d-.1],H-.62,H-.42,LC('#5a3a28'));
  for(const[a,b]of wx){B([w-.18,a+.03,w-.15,b-.03],2.55,H-.62,LC('#dfe5e6'));for(let i=0;i<12;i++)B([w-.185,a+.03,w-.18,b-.03],2.6+i*.115,2.61+i*.115,gr);B([w-.16,b+.2,w-.12,b+.24],1.0,H-.6,LC('#c9c3ae'));B([w-.2,b+.14,w-.1,b+.3],.95,1.25,LC('#d6d1bd'))}
  B([w-.62,1.4,w-.4,d-.3],H-.68,H-.46,pp);B([w-1.6,1.4,w-.4,1.62],H-.68,H-.46,pp);B([w-1.62,1.38,w-1.4,1.64],H-1.15,H-.46,pp);for(let z=2.6;z<d-1;z+=3.2)B([w-.65,z,w-.37,z+.08],H-.71,H-.3,gr);
  for(const[x,z]of[[1.0,2.2],[1.0,9.2],[w-1.75,2.2],[w-1.75,9.2]]){B([x,z,x+.75,z+1.6],H-.98,H-.7,LC('#e9e4d2'));B([x+.1,z+.08,x+.65,z+1.52],H-1,H-.98,LC('#c9c3ae'))}
  // 左前(南の戸と窓)に黒い幕、赤いうら
  B([.12,1.15,.22,4.3],.25,3.4,cl);B([.11,1.1,.2,1.16],.25,3.4,LC('#7d2230'));B([.1,1.05,.26,4.4],3.4,3.5,LC('#5a3a28'));
  B([cx-.3,5.1,cx+.3,5.6],H-.72,H-.46,cl);B([cx-.03,5.3,cx+.03,5.4],H-.46,H-.1,dk);
  // 長机の列: 通路は左右とまん中寄り。白い天板2枚で1列、クリーム色のいす
  const top=LC('#eeece6'),lg=LC('#2b2b2e');for(let z=zf+3.3;z+1<d-1.05;z+=1.5)for(const[a,b]of[[1.7,7.5],[9.1,w-1.7]]){const t=[a,z,b,z+.45];sol(t);B(t,.7,.735,top);B([a+.04,z+.02,b-.04,z+.05],.42,.68,lg);for(let i=0;i<3;i++){const u=a+(b-a)*(i+.5)/3;B([u-.05,z+.16,u+.05,z+.26],.04,.7,lg);B([u-.35,z+.08,u+.35,z+.14],.02,.06,lg);B([u-.35,z+.5,u+.35,z+.55],.3,.34,lg)}
   for(let i=1;i<3;i++){const u=a+(b-a)*i/3;B([u-.004,z,u+.004,z+.45],.735,.737,gr)}const m=Math.round((b-a)/.8);for(let i=0;i<m;i++){const u=a+(b-a)*(i+.5)/m;B([u-.2,z+.5,u+.2,z+.88],.4,.45,ch);B([u-.2,z+.84,u+.2,z+.89],.5,.82,ch);B([u-.02,z+.45,u+.02,z+.7],.32,.4,lg)}}
  return 1})(q,B,sol,free);
 if(Ty=='b102'){// B102: 前(北)に白板、右(東)に窓、茶色の長机、うしろの壁ぞいに折りたたみいす (動画)
  const tp=LC('#5d4d42'),pn=LC('#655448'),lg=LC('#3a3a3c'),bl=LC('#3f5a78'),cl=LC('#1d1d20'),x0=q[0],z0=q[1],cx=x0+w*.47;
  B([cx-3.4,z0+.1,cx+3.4,z0+.15],.95,2.25,gr);B([cx-3.35,z0+.15,cx+3.35,z0+.16],1,2.2,LC('#eef1f0'));B([cx-3.4,z0+.1,cx+3.4,z0+.24],.9,.95,gr);
  {const a=[cx+1.6,z0+.9,cx+3.1,z0+1.45];sol(a);B(a,0,.95,pn);B([a[0]-.04,a[1]-.04,a[2]+.04,a[3]+.04],.95,.99,tp)}{const a=[q[2]-1.75,z0+.5,q[2]-.75,z0+1.0];sol(a);B(a,0,.8,lg);B([a[0],a[1]+.2,a[2],a[1]+.28],1.05,1.75,cl)}
  for(let z=z0+2.35;z<q[3]-2.2;z+=1.32)for(const[a,b]of[[x0+1.35,x0+5.75],[x0+7.0,q[2]-1.3]]){const t=[a,z,b,z+.4];sol(t);B(t,.68,.72,tp);B([a,z+.01,b,z+.035],.2,.66,pn);const n=3;for(let i=0;i<n;i++){const u=a+.3+(b-a-.6)*i/(n-1);B([u-.03,z+.05,u+.03,z+.36],0,.68,lg);B([u-.03,z+.36,u+.03,z+.66],0,.42,lg)}B([a+.1,z+.5,b-.1,z+.78],.4,.44,pn);B([a+.1,z+.76,b-.1,z+.79],.44,.8,pn)}
  // 折りたたみいす、柱、カーテン、天井の灯り
  for(let x=x0+3.2;x<q[2]-1.6;x+=.62){const a=[x,q[3]-.42,x+.46,q[3]-.12];if(!free(a))continue;sol(a);for(let k=0;k<3;k++){const v=q[3]-.4+k*.09;B([x,v,x+.03,v+.03],0,.92,gr);B([x+.43,v,x+.46,v+.03],0,.92,gr);B([x+.03,v,x+.43,v+.03],.55,.88,bl);B([x+.03,v,x+.43,v+.02],.2,.45,bl)}}
  B([q[2]-.3,q[1]+.1,q[2]-.1,q[3]-.1],2.85,2.95,gr);for(let z=z0+.3;z<q[3]-.3;z+=2.95)B([q[2]-.24,z,q[2]-.12,z+.4],.7,2.85,cl);
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){const x=x0+2.3+i*4,z=z0+1.8+j*2.9;B([x-.6,z-.12,x+.6,z+.12],3.22,3.27,lamp,19)}
  return 1}
 if(Ty=='lobby'&&B0&&!f){// つき当たりの広間: 緑のけいじ板、赤い座の高いいす、灰色のロッカー、パンフレットの棚、天井の黒い板
  const S=q[3],N=q[1],gb=LC('#2f7a55');B([-100.4,S-.16,-98.2,S-.1],1.0,2.4,wh);B([-100.35,S-.17,-98.25,S-.16],1.05,2.35,gb);B([-99.2,S-.18,-98.85,S-.17],1.5,1.95,wh);
  {const a=[-99.0,S-.72,-98.5,S-.25];sol(a);B(a,.74,.8,LC('#9a3f33'));for(const[x,z]of[[a[0],a[1]],[a[2]-.03,a[1]],[a[0],a[3]-.03],[a[2]-.03,a[3]-.03]])B([x,z,x+.03,z+.03],0,.74,gr);B([a[0],a[1],a[2],a[1]+.02],.3,.33,gr);B([a[0],a[3]-.02,a[2],a[3]],.3,.33,gr)}
  {const a=[-101.0,S-.62,-100.5,S-.12];sol(a);B(a,0,1.85,LC('#7f8f98'))}{const a=[-101.05,N+.15,-100.65,N+.62];if(free(a)){sol(a);B(a,0,1.25,LC('#c9b9a8'))}}
  {const a=[-97.6,N+.12,-96.7,N+.5];sol(a);B(a,.08,.14,dk);for(const x of[a[0],a[2]-.03])B([x,N+.14,x+.03,N+.44],0,1.75,dk);for(let j=0;j<6;j++)for(let i=0;i<5;i++){B([a[0]+.05+i*.165,N+.2+(5-j)*.03,a[0]+.19+i*.165,N+.22+(5-j)*.03],.22+j*.25,.42+j*.25,[wh,LC('#d8c6a8'),LC('#b9cfe0'),LC('#d98a7a'),LC('#9fb79a')][(i*3+j*7)%5])}B([a[0],N+.16,a[2],N+.18],.14,1.75,LC('#33363a'))}
  for(const x of[-99.9,-97.2])B([x-.6,-94.4,x+.6,-93.2],3.26,3.29,LC('#33383d'));skirt();B([-93.7,-93.0,-93.56,-91.75],3.18,3.25,lamp,19);B([-93.7,-97.0,-93.56,-95.75],3.18,3.25,lamp,19);
  // 右のかべの、奥までつづくガラス戸のけいじ板
  {const x=q[2],kb=(a,b)=>{B([x-.24,a,x-.1,b],.95,2.2,LC('#b9bcbb'));B([x-.25,a+.07,x-.24,b-.07],1.02,2.13,gb);const n=Math.round((b-a)/1.1);for(let i=1;i<n;i++)B([x-.265,a+(b-a)*i/n-.02,x-.24,a+(b-a)*i/n+.02],.95,2.2,LC('#b9bcbb'));for(let i=0,u=a+.2;u<b-.4;i++,u+=.42)B([x-.256,u,x-.25,u+.27],1.13+(i*7%3)*.2,1.47+(i*7%3)*.2,[wh,LC('#e7d9a8'),LC('#c9dbe6'),LC('#e6c6bf')][i*5%4])};kb(-93.2,-90.5);kb(-96.4,-93.9)}
  {const a=[-92.25,-97.55,-91.6,-96.95];sol(a);B(a,0,3.3,wh)}return 1}
 if(Ty=='bclass'){board(7);rows(3.4,1.5,LC('#b98a58'),LC('#a97b4c'),0);return 1}
 if(Ty=='cor'){
  if(B0&&!f&&d>12&&w>3.6){// B棟1階のろうか (動画): ガラス戸のけいじ板、分別のごみ箱、消火器、クリーム色のごみ箱、トイレの札
   const E=q[2],Wx=q[0],gb=LC('#2f7a55'),fr=LC('#b9bcbb');const kase=(k,a,b,col=gb,y0=.95,y1=2.1)=>{const R=(t0,t1,u0,u1)=>k?[E-t1,u0,E-t0,u1]:[Wx+t0,u0,Wx+t1,u1];B(R(.1,.2,a,b),y0,y1,fr);B(R(.2,.21,a+.06,b-.06),y0+.06,y1-.06,col);const n=Math.max(1,Math.round((b-a)/1.1));for(let i=1;i<n;i++){const u=a+(b-a)*i/n;B(R(.2,.225,u-.02,u+.02),y0,y1,fr)}if(col==gb)for(let i=0,u=a+.2;u<b-.4;i++,u+=.42)B(R(.21,.215,u,u+.27),y0+.18+(i*7%3)*.2,y0+.52+(i*7%3)*.2,[wh,LC('#e7d9a8'),LC('#c9dbe6'),LC('#e6c6bf')][i*5%4])};
   kase(1,-78.6,-74.6);kase(1,-89.1,-87.3);kase(1,-89.85,-89.2,LC('#2b3f86'));kase(0,-80.9,-78);kase(1,-72.55,-72.05);
   for(let i=0;i<3;i++){const a=[Wx+.12,-75.6+i*.5,Wx+.58,-75.16+i*.5];sol(a);B(a,0,.78,LC('#c3c6c8'));B([a[0],a[1],a[2],a[3]],.78,.98,LC('#d6d8d9'));B([a[2],a[1]+.08,a[2]+.01,a[3]-.08],.78,.94,i==1?LC('#c22f35'):dk)}
   for(let i=0;i<2;i++){const a=[Wx+.12,-83.5+i*.66,Wx+.62,-82.92+i*.66];sol(a);B(a,0,.66,LC('#e4dcc2'));B([a[0]-.01,a[1]-.01,a[2]+.01,a[3]+.01],.66,.72,dk);B([a[0],a[1],a[2],a[3]],0,.06,dk)}
   {const a=[E-.36,-81.4,E-.12,-80.9];sol(a);B(a,0,2.6,LC('#d9d4c6'))}{const a=[E-.34,-82.3,E-.12,-81.85];sol(a);B(a,0,1.0,LC('#8f979b'));B([a[0]-.01,a[1]+.1,a[0],a[3]-.1],.12,.9,dk);B([a[0]-.03,a[1]+.16,a[0]-.01,a[3]-.16],.15,.62,C.red)}
   for(const[z,h]of[[-85.1,C.blue],[-87.4,C.red]])B([Wx+.1,z-.02,Wx+.4,z+.02],2.3,2.55,h);
   for(const[x,z]of[[-93.0,-81.9]]){for(const[a,b]of[[[x,z,x+1,z+.03]],[[x,z+.97,x+1,z+1]],[[x,z,x+.03,z+1]],[[x+.97,z,x+1,z+1]]].map(v=>[v[0],0]))B(a,0,.012,LC('#6f6d66'))}
   skirt();for(let z=q[1]+1.2;z<q[3]-1;z+=4.1)B([(q[0]+q[2])/2-.07,z,(q[0]+q[2])/2+.07,z+1.25],3.18,3.25,lamp,19);return 1}
  if(B0&&!f&&w<3.6){skirt();/* 奥のこい色の両開きの戸 (開けてある)。上に細い窓 */{const dd=LC('#4d453e'),z=q[1]+.12,gl=LC('#aeb9bb');for(const[x,s]of[[-94.36,-1],[-92.34,1]]){B([x-.025,z,x+.025,z+.92],.02,1.0,dd);B([x-.025,z,x+.025,z+.92],1.75,2.2,dd);for(const u of[0,.42,.84])B([x-.025,z+u,x+.025,z+u+.08],1,1.75,dd);sol([x-.04,z,x+.04,z+.92])}for(const[a,b]of[[q[0]+.1,-94.3],[-92.4,q[2]-.1]])if(b-a>.05)B([a,z-.02,b,z+.03],0,3.28,dd);B([-94.3,z-.02,-92.4,z+.03],2.22,2.32,dd);for(const x of[-94.3,-93.38,-92.46])B([x,z-.02,x+.06,z+.03],2.3,2.86,dd);B([-94.3,z-.02,-92.4,z+.03],2.8,3.28,dd)}B([(q[0]+q[2])/2-.6,q[1]+1.94,(q[0]+q[2])/2+.6,q[1]+1.976],3.14,3.176,lamp,19);return 1}
  if(B0){// B棟: すのこ、くつ箱、けいじ板
   const e=q[2]-.12,gn=LC('#1f7a68');if(d>12&&w>4){for(let z=q[1]+.1;z<q[3]-1.2;z+=.62){const near=c.dr.some(v=>v.ax&&Math.abs(v.c-q[2])<.2&&Math.abs(v.u-z-.3)<1.35),a=[e-.36,z,e,z+.6];if(!near&&!ob.some(b=>b[0]<a[2]&&b[2]>a[0]&&b[1]<a[3]&&b[3]>a[1])){sol(a);B(a,0,1.32,LC('#d9d2c2'));for(let k=0;k<4;k++)for(let i=0;i<2;i++)B([a[0]-.012,z+.03+i*.29,a[0],z+.27+i*.29],.1+k*.3,.34+k*.3,LC((i*3+k*5)%7<2?'#4d4a47':'#aaa294'))}
     B([e-1.02,z,e-.42,z+.62],.0,.045,gn);for(let i=0;i<2;i++)B([e-1.02,z+.03+i*.31,e-.42,z+.28+i*.31],.045,.055,LC('#2b8f7b'))}
    B([q[0]+1.3,q[1]+.3,q[0]+2.5,q[1]+1.1],0,.02,LC('#6e7142'))}
   cork(d>w?2:1);wb(1);for(let z=q[1]+1;z<q[3]-1;z+=3.4){const x=(q[0]+q[2])/2;B([x-.045,z,x+.045,z+1.25],3.2,3.29,wh);B([x-.018,z+.03,x+.018,z+1.22],3.14,3.176,lamp,19)}return 1}
  if(c.n=='わたりろうか'){/* C棟との境: 白い壁 */const z=q[3]-.26;B([q[0]+.1,z,-95.2,z+.1],0,3.3,wh);B([-93,z,q[2]-.1,z+.1],0,3.3,wh);B([-95.2,z,-93,z+.1],2.78,3.3,wh)}
  skirt();if(f||w>10||d>10)rack();
  // エレベーターの横に、案内板と白いごみ箱
  if(q[0]<-95&&q[2]>-94&&w>20){guide();bins(-96.6,q[1]+.12);}
  const n=Math.ceil(Math.max(w,d)/18);if(Math.min(w,d)>=2.4){wb(n);cork(Math.min(2,n));hyd()}return 1}
 return 0}
