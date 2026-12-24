// ---------- 遊ぶ場所、当たり判定、道さがし ----------
// ほかの機能から使うもの (f: 0=1階と外, 1=2階)
//  nav.dist(x,z,f) いちばん近い壁や物までの距離(m)  nav.wd(x,z,f) 壁だけの距離  nav.y(x,z,f) 床の高さ
//  nav.clear(ax,az,bx,bz,r,f) まっすぐ通れるか  nav.path(ax,az,af,bx,bz,bf) 道の点 [[x,z,f],...]
//  nav.settle(o) 階段にいるときの階と高さ(o.f,o.y)を決める  nav.bld(x,z,f) 建物の番号(外は-1。f=0 なら2階の張り出しの下は外)  nav.ov(x,z) 張り出しの下なら天井の高さ
const START=[-16.5,77];
const YARD=[[-193.3,-489],[-62,-489],[-62,-471],[-36.5,-471],[-36.5,-406],[-13,-406],[-13,-342],[-16,-308],[-12,-291],[93.5,-288],[94,-166],[98,-141],[114,-131],[190,-129],[270,-127],[285,-103],[299,-42],[307,20],[313,120],[313,244],[262,246],[196,247],[104,251],[86,276],[30,279],[-40,298],[-96,293],[-117,285],[-137,276.5],[-146,270.5],[-153,259.2],[-159.4,249.8],[-164.4,239.8],[-169.4,230.8],[-174.8,221.8],[-179.3,211.8],[-183.8,199.8],[-186.8,189.8],[-189.8,179.8],[-191.3,170],[-192.3,155],[-193.3,130]];
const GX0=-204,GZ0=-500,GS=.5,GW=1048,GH=1612,NS=2,NW=262,NH=403;
const IN=makeInterior(),STAIRS=IN.B.flatMap((G,b)=>G.segs.map(s=>({...s,b})));
const GR0={x:GX0,z:GZ0,s:GS,w:GW,h:GH};
// 家具の当たりを少し細くする。50cmのます目では、すき間が実際よりせまく出るので、そのぶんをもどす
const slim=P=>{const l=(a,b)=>Math.hypot(P[b][0]-P[a][0],P[b][1]-P[a][1]),U=l(0,1)||1,V=l(0,3)||1,u=Math.min(.15,U*.2)/U,v=Math.min(.15,V*.2)/V,q=(s,t)=>[0,1].map(i=>P[0][i]+(P[1][i]-P[0][i])*s+(P[3][i]-P[0][i])*t);return[q(u,v),q(1-u,v),q(1-u,1-v),q(u,1-v)]};
function polySD(arr,P,R,neg,g=GR0){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const[x,z]of P){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
 const i0=neg?0:Math.max(0,Math.floor((x0-R-g.x)/g.s)),i1=neg?g.w-1:Math.min(g.w-1,Math.ceil((x1+R-g.x)/g.s)),j0=neg?0:Math.max(0,Math.floor((z0-R-g.z)/g.s)),j1=neg?g.h-1:Math.min(g.h-1,Math.ceil((z1+R-g.z)/g.s));if(i1<i0||j1<j0)return;
 // 長方形は、まん中からのはなれで直接計算する (結果は同じで、ずっと速い)
 if(!neg&&P.length==4){const ax=P[1][0]-P[0][0],az=P[1][1]-P[0][1],bx=P[3][0]-P[0][0],bz=P[3][1]-P[0][1],l=Math.hypot(ax,az),m=Math.hypot(bx,bz);if(l>.01&&m>.01&&Math.abs(ax*bx+az*bz)<1e-4*l*m&&Math.abs(P[1][0]+bx-P[2][0])+Math.abs(P[1][1]+bz-P[2][1])<1e-4){
  const ux=ax/l,uz=az/l,vx=bx/m,vz=bz/m,cx=(P[0][0]+P[2][0])/2,cz=(P[0][1]+P[2][1])/2,hl=l/2,hm=m/2,s=g.s;
  for(let j=j0;j<=j1;j++){const z=g.z+j*s-cz;for(let i=i0,k=j*g.w+i0;i<=i1;i++,k++){const x=g.x+i*s-cx,p=Math.abs(x*ux+z*uz)-hl,q=Math.abs(x*vx+z*vz)-hm,d=p>0?q>0?Math.sqrt(p*p+q*q):p:q>0?q:p>q?p:q;if(d<arr[k])arr[k]=d}}return}}
 const E=P.map((a,i)=>{const b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1];return[a[0],a[1],dx,dz,1/(dx*dx+dz*dz||1)]});
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=g.x+i*g.s,z=g.z+j*g.s;let m=1e9;for(const e of E){const px=x-e[0],pz=z-e[1];let t=(px*e[2]+pz*e[3])*e[4];t=t<0?0:t>1?1:t;const qx=px-e[2]*t,qz=pz-e[3]*t,d=qx*qx+qz*qz;if(d<m)m=d}m=Math.sqrt(m);if(inPoly(x,z,P)!=!!neg)m=-m;const k=j*g.w+i;if(m<arr[k])arr[k]=m}}
function makeNav(maps,trees,carL){
 const w0=new Float32Array(GW*GH).fill(5),w1=new Float32Array(GW*GH).fill(5),B=new Uint8Array(GW*GH),U=new Uint8Array(GW*GH),V=new Float32Array(GW*GH);
 for(const b of D.b)polySD(w0,b[4],5);const E=site(),gy=siteY();for(const P of E.hi)polySD(w0,P,4);
 IN.B.forEach((G,bi)=>{G.R.forEach((R,ri)=>{const P=G.poly[ri],xs=P.map(p=>p[0]),zs=P.map(p=>p[1]);for(let j=Math.max(0,Math.floor((Math.min(...zs)-GZ0)/GS));j<=Math.min(GH-1,(Math.max(...zs)-GZ0)/GS);j++)for(let i=Math.max(0,Math.floor((Math.min(...xs)-GX0)/GS));i<=Math.min(GW-1,(Math.max(...xs)-GX0)/GS);i++)if(inPoly(GX0+i*GS,GZ0+j*GS,P)){if(R.y0&&!B[j*GW+i])V[j*GW+i]=R.y0;if(!R.y0)V[j*GW+i]=0;B[j*GW+i]=bi+1;if(R.fl>1)U[j*GW+i]=1}});
  // 外階段の上は、建物の外でも2階として歩ける
  for(const e of G.ext||[])if(!e.f)for(const q of[e.r,e.s]){const P=[[q[0],q[1]],[q[2],q[1]],[q[2],q[3]],[q[0],q[3]]].map(p=>rotA(p[0],p[1],G.a)),xs=P.map(p=>p[0]),zs=P.map(p=>p[1]);for(let j=Math.floor((Math.min(...zs)-GZ0)/GS);j<=(Math.max(...zs)-GZ0)/GS+1;j++)for(let i=Math.floor((Math.min(...xs)-GX0)/GS);i<=(Math.max(...xs)-GX0)/GS+1;i++)if(inPoly(GX0+i*GS,GZ0+j*GS,P))U[j*GW+i]=1}
  if(!G.man&&G.nf<3)for(const[f,P]of G.wall)polySD(f?w1:w0,P,4)});
 const s0=w0.slice(),s1=w1.slice();for(const G of IN.B)if(!G.man&&G.nf<3)for(const[f,P]of G.furn)polySD(f?s1:s0,slim(P),3);
 // 机などに囲まれて出にくい小さなすき間をうめる [x,z,階,半径] (test/trap.js で見つけた所)
 const PLUG=[[68.7,-94.5,0,.45],[68.7,-94.5,1,.45],[12.4,-143.9,0,.5],[-143.95,-124.85,1,.3]];for(const[x,z,f,r]of PLUG)polySD(f?s1:s0,[[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]],3);
 for(let k=0;k<U.length;k++)if(!U[k]){w1[k]=-clamp(Math.abs(w1[k]),.2,1);s1[k]=-clamp(Math.abs(s1[k]),.2,1)}
 for(const c of carL){const s=Math.sin(c[3]),k=Math.cos(c[3]);polySD(s0,[[-2.15,-.9],[2.15,-.9],[2.15,.9],[-2.15,.9]].map(([x,z])=>[c[0]+k*x+s*z,c[2]-s*x+k*z]),3)}
 const shL=P=>Math.max(...P.map((a,i)=>Math.hypot(P[(i+1)%P.length][0]-a[0],P[(i+1)%P.length][1]-a[1])));for(const s of D.sh)if(s[0]=='g'&&shL(s[2])>9)polySD(s0,s[2],3);for(const P of E.lo)polySD(s0,P,3);
 // 南西の橋のらんかん (world.js の buildSolids と同じ場所)
 {const an=Math.atan2(37,-19),n=[-Math.sin(an),Math.cos(an)],bx=(x,z,w,d,a)=>polySD(s0,[[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>[x+(u*Math.cos(a)-v*Math.sin(a))/2,z+(u*Math.sin(a)+v*Math.cos(a))/2]),3);for(const[s,c]of[[-1,10],[1,5]])bx(-147.5+n[0]*s*6.4+Math.cos(an)*c/2,287.5+n[1]*s*6.4+Math.sin(an)*c/2,Math.hypot(19,37)+3-c,.5,an)}
 const disc=(x,z,r,R)=>{const i0=Math.max(0,Math.floor((x-R-GX0)/GS)),i1=Math.min(GW-1,Math.ceil((x+R-GX0)/GS)),j0=Math.max(0,Math.floor((z-R-GZ0)/GS)),j1=Math.min(GH-1,Math.ceil((z+R-GZ0)/GS));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=Math.hypot(GX0+i*GS-x,GZ0+j*GS-z)-r,k=j*GW+i;if(d<s0[k])s0[k]=d}};
 // 自転車のない小さい屋根 (地域科学部の玄関) は、柱だけに当たる。下は通れる
 for(const s of D.sh)if(s[0]=='g'&&shL(s[2])<=9){const P=s[2],cx=P.reduce((a,p)=>a+p[0],0)/P.length,cz=P.reduce((a,p)=>a+p[1],0)/P.length;for(const[x,z]of P){const d=Math.hypot(cx-x,cz-z)||1;disc(x+(cx-x)/d*.3,z+(cz-z)/d*.3,.1,3)}}
 for(const t of trees)disc(t[0],t[2],t[7]==3?.5*t[3]:.024*t[3]+.12,3);
 disc(...FX,5.1,13);
 // 水面
 const wat=(i,j)=>!B[j*GW+i]&&maps.A[(clamp(Math.round((GZ0+j*GS+512)*2-.5),0,NT-1)*NT+clamp(Math.round((GX0+i*GS+512)*2-.5),0,NT-1))*4+2]>127;
 for(let j=1;j<GH-1;j++)for(let i=1;i<GW-1;i++)if(wat(i,j)){const k=j*GW+i;if(wat(i-1,j)&&wat(i+1,j)&&wat(i,j-1)&&wat(i,j+1)){s0[k]=Math.min(s0[k],-.6)}else disc(GX0+i*GS,GZ0+j*GS,.45,3)}
 polySD(s0,YARD,0,true);
 // 技術棟と教育学部は、せまい通路も正しく通れるように細かいます目(25cm)を重ねる。3階から上はこのます目だけ
 const FG=IN.B.filter(G=>G.man||G.nf>2),GRS=FG.map(G=>{const b=G.bb,m=4,s=.25,x=Math.floor(b[0]-m),z=Math.floor(b[1]-m);return{G,x,z,s,w:Math.ceil((b[2]+m-x)/s)+1,h:Math.ceil((b[3]+m-z)/s)+1}}),NF=Math.max(2,...FG.map(G=>G.nf)),WA=[w0,w1],SA=[s0,s1];
 for(let f=2;f<NF;f++){WA.push([]);SA.push([])}for(const a of[...WA,...SA])a.p=[];
 {const sm=(a,X,Z)=>{const u=(X-GX0)/GS,v=(Z-GZ0)/GS,i=u|0,j=v|0,f=u-i,g=v-j,k=j*GW+i;return(a[k]*(1-f)+a[k+1]*f)*(1-g)+(a[k+GW]*(1-f)+a[k+GW+1]*f)*g};
  GRS.forEach((q,n)=>{const{x,z,s,w,h}=q;for(let f=0;f<Math.max(2,q.G.nf);f++)for(const a of[WA[f],SA[f]]){const p=new Float32Array(w*h).fill(f>1?3:5);if(!f)for(let j=0;j<h;j++)for(let i=0;i<w;i++)p[j*w+i]=sm(a,x+i*s,z+j*s);if(f==1)for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=x+i*s,Z=z+j*s,v=sm(a,X,Z),o=IN.B[B[Math.round((Z-GZ0)/GS)*GW+Math.round((X-GX0)/GS)]-1];/* となりの2階建ての壁や手すりは、そのまま残す */p[j*w+i]=v>0||o&&!o.man&&o.nf<3?v:5};a.p[n]=p}});
  for(const G of FG){for(const[f,P]of G.wall)for(const a of[WA[f],SA[f]]){if(f<2)polySD(a,P,4);GRS.forEach((q,n)=>{if(a.p[n])polySD(a.p[n],P,f>1?3:4,0,q)})}for(const[f,P]of G.furn){const a=SA[f];if(f<2)polySD(a,P,3);GRS.forEach((q,n)=>{if(a.p[n])polySD(a.p[n],P,3,0,q)})}}
  for(const[X,Z,f,r]of PLUG)if(f)GRS.forEach((q,n)=>polySD(s1.p[n],[[X-r,Z-r],[X+r,Z-r],[X+r,Z+r],[X-r,Z+r]],3,0,q));
  GRS.forEach((q,n)=>{const{x,z,s,w,h,G}=q;for(let f=1;f<Math.max(2,G.nf);f++)for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=x+i*s,Z=z+j*s;let ok;if(f==1)ok=U[Math.round((Z-GZ0)/GS)*GW+Math.round((X-GX0)/GS)];else{const p=rotA(X,Z,-G.a);ok=G.R.some(R=>R.fl>f&&p[0]>R.r[0]&&p[0]<R.r[2]&&p[1]>R.r[1]&&p[1]<R.r[3])||(G.ext||[]).some(e=>e.f==f&&[e.r,e.s].some(q=>p[0]>q[0]&&p[0]<q[2]&&p[1]>q[1]&&p[1]<q[3]))}if(!ok)for(const a of[WA[f].p[n],SA[f].p[n]])a[j*w+i]=-clamp(Math.abs(a[j*w+i]),.2,1)}})}
 const smp=(a,x,z)=>{for(let n=0;n<GRS.length;n++){const p=a.p[n];if(!p)continue;const q=GRS[n],u=(x-q.x)*4,v=(z-q.z)*4;if(u>0&&v>0&&u<q.w-1.01&&v<q.h-1.01){const W=q.w,i=u|0,j=v|0,f=u-i,g=v-j,k=j*W+i;return(p[k]*(1-f)+p[k+1]*f)*(1-g)+(p[k+W]*(1-f)+p[k+W+1]*f)*g}}if(!a.length)return-1;let u=(x-GX0)/GS,v=(z-GZ0)/GS;u=u<0?0:u>GW-1.001?GW-1.001:u;v=v<0?0:v>GH-1.001?GH-1.001:v;const i=u|0,j=v|0,f=u-i,g=v-j,k=j*GW+i;return(a[k]*(1-f)+a[k+1]*f)*(1-g)+(a[k+GW]*(1-f)+a[k+GW+1]*f)*g};
 const dist=(x,z,f=0)=>smp(SA[f]||s0,x,z),wd=(x,z,f=0)=>smp(WA[f]||w0,x,z);
 const bld=(x,z,f)=>{const i=Math.round((x-GX0)/GS),j=Math.round((z-GZ0)/GS);return i<0||j<0||i>=GW||j>=GH||f===0&&V[j*GW+i]?-1:B[j*GW+i]-1},ov=(x,z)=>V[Math.round((z-GZ0)/GS)*GW+Math.round((x-GX0)/GS)]||0;
 // 階段: その上にいれば [番号, 進み(m), よこの位置]。まっすぐな階段は1本、折り返し階段は3本(下、おどり場、上)に分けてある
 const stm=new Uint8Array(NW*NH);STAIRS.forEach((s,i)=>{for(let q=-1;q<=s.L+1;q+=.5)for(let v=-1.5;v<=1.5;v+=.5){const x=s.o[0]+s.u[0]*q-s.u[1]*v,z=s.o[1]+s.u[1]*q+s.u[0]*v,a=(x-GX0)/NS|0,b=(z-GZ0)/NS|0;stm[b*NW+a]|=1}});
 const stair=(x,z,h)=>{const a=(x-GX0)/NS|0,b=(z-GZ0)/NS|0;if(a<0||b<0||a>=NW||b>=NH||!stm[b*NW+a])return null;let bs=null,be=2.2;for(let i=0;i<STAIRS.length;i++){const s=STAIRS[i],dx=x-s.o[0],dz=z-s.o[1],q=dx*s.u[0]+dz*s.u[1];if(q<0||q>s.L)continue;const v=dz*s.u[0]-dx*s.u[1];if(v>-s.hw-.12&&v<s.hw+.12){if(h==null||IN.B[s.b].nf<3)return[i,q,v];/* 重なった階段は、高さのいちばん近いもの */const e=Math.abs(s.y0+(s.y1-s.y0)*q/s.L-h);if(e<be){be=e;bs=[i,q,v]}}}return bs};
 // 段の高さ (つきあたりの1段だけ高い所など)
 const BP=IN.B.flatMap(G=>(G.b.bp||[]).map(q=>[G.a,q])),bp=(x,z,f)=>{for(const[a,[g,x0,x1,P]]of BP){if(g!=f)continue;const p=rotA(x,z,-a);if(p[0]<x0||p[0]>x1||p[1]<P[0][0]||p[1]>P[P.length-1][0])continue;let i=1;while(P[i][0]<p[1])i++;return mix(P[i-1][1],P[i][1],(p[1]-P[i-1][0])/(P[i][0]-P[i-1][0]))}return 0};
 // 戸の内がわのくぼみがある部屋は、くぼみの外で床が高い
 const WL=IN.B.flatMap(G=>(G.b.well||[]).map(w=>{const[f,R,H,D,...W]=w,c=rotA((R[0]+R[2])/2,(R[1]+R[3])/2,G.a);return{a:G.a,f,R,H,D,W,c,r:Math.hypot(R[2]-R[0],R[3]-R[1])/2}})),wh=(x,z,f)=>{for(const w of WL){if(w.f!=f||Math.abs(x-w.c[0])>w.r||Math.abs(z-w.c[1])>w.r)continue;const p=rotA(x,z,-w.a),R=w.R;if(p[0]<R[0]||p[0]>R[2]||p[1]<R[1]||p[1]>R[3])continue;let d=1e9;for(const q of w.W)d=Math.min(d,Math.max(q[0]-p[0],p[0]-q[2],q[1]-p[1],p[1]-q[3]));return w.H*clamp((d+.12)/(w.D+.24),0,1)}return 0};
 const sy=s=>{const k=STAIRS[s[0]];return k.y0+(k.y1-k.y0)*s[1]/k.L},y=(x,z,f=0)=>{const s=stair(x,z,f*FH);if(s){const h=sy(s);if(Math.abs(h-f*FH)<=.75*FH)return h}return f?f*FH+(f>1?bp(x,z,f):wh(x,z,f)):gy(x,z)+wh(x,z,0)};
 const settle=o=>{if(o.lift)return;const s=stair(o.x,o.z,o.y??(o.f||0)*FH);if(s){const k=STAIRS[s[0]];o.f=(k.fb||0)+(s[1]>k.fl?1:0);o.y=sy(s)}else o.y=o.f?o.f*FH+(o.f>1?bp(o.x,o.z,o.f):wh(o.x,o.z,o.f)):gy(o.x,o.z)+wh(o.x,o.z,0)};
 // 半径rで a->b をまっすぐ走れるか
 const clear=(ax,az,bx,bz,r=.5,f=0)=>{const a=SA[f]||s0,L=Math.hypot(bx-ax,bz-az);if(L<.01)return true;const ux=(bx-ax)/L,uz=(bz-az)/L;let t=0;while(t<L){const d=smp(a,ax+ux*t,az+uz*t)-r;if(d<0)return false;t+=clamp(d,.25,2.4)}return smp(a,bx,bz)>=r};
 // --- 道さがしの点: 外は2mのます目、中は建物の向きにそろえた2mのます目 + ドア + 階段
 const X=[],Z=[],F=[],T=[],own=new Int32Array(NW*NH).fill(-1),YH=[];const add=(x,z,f,t)=>{X.push(x);Z.push(z);F.push(f);T.push(t);return X.length-1};
 for(let j=1;j<NH-1;j++)for(let i=1;i<NW-1;i++){const x=GX0+(i+.5)*NS,z=GZ0+(j+.5)*NS;if(bld(x,z,0)<0&&dist(x,z)>.72){own[j*NW+i]=add(x,z,0,0);continue}/* まん中がふさがっていたら、ますの中の空いた所をさがす (くさりと生けがきの間のような細い道) */let q=.55,u=null;for(const[a,c]of[[.6,0],[-.6,0],[0,.6],[0,-.6],[.6,.6],[-.6,.6],[.6,-.6],[-.6,-.6]]){if(bld(x+a,z+c,0)>=0)continue;const d=dist(x+a,z+c);if(d>q){q=d;u=[x+a,z+c]}}if(u)own[j*NW+i]=add(u[0],u[1],0,0)}
 const nOut=X.length,lnk=[];
 IN.B.forEach((G,bi)=>{for(let f=0;f<G.nf;f++){for(const R of G.R){if(f&&R.fl<=f||!f&&R.y0)continue;const q=R.r,nx=Math.max(1,Math.round((q[2]-q[0])/2)),nz=Math.max(1,Math.round((q[3]-q[1])/2));for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){let b=.56,bx=0,bz=0;for(let a=0;a<6;a++)for(let c=0;c<6;c++){const p=rotA(q[0]+(q[2]-q[0])*(i+(a+.5)/6)/nx,q[1]+(q[3]-q[1])*(j+(c+.5)/6)/nz,G.a),d=Math.min(dist(p[0],p[1],f),1.4)-.04*Math.hypot(a-2.5,c-2.5);if(d>b){b=d;bx=p[0];bz=p[1]}}if(b>.56&&!stair(bx,bz,f*FH)&&!G.evs.some(E=>{const e=rotA(bx,bz,-E.a);return e[0]>E.r[0]&&e[0]<E.r[2]+.2&&e[1]>E.r[1]&&e[1]<E.r[3]}))add(bx,bz,f,1)}}}
  for(const d of G.idoor)for(const s of[0,1.15,-1.15]){const x=d.p[0]+d.n[0]*s,z=d.p[1]+d.n[1]*s;if(dist(x,z,d.f)>.5)add(x,z,d.f,2)}
  for(const d of G.doors)for(const s of[0,1.2,-1.2,2.5,4]){const x=d.p[0]+d.n[0]*s,z=d.p[1]+d.n[1]*s,f=d.f||0;if(dist(x,z,f)>.5)add(x,z,f,2)}
  for(const e of G.ext||[])if(!e.f){const p=rotA((e.r[0]+e.r[2])/2,(e.r[1]+e.r[3])/2,G.a);if(dist(...p,1)>.5)add(...p,1,2);for(const o of e.q||[]){const p=rotA(...o,G.a);if(dist(...p)>.46)add(...p,0,2)}}
  for(const q of G.pts||[]){const p=rotA(q[0],q[1],G.a);if(dist(...p,q[2])>.462){const i=add(...p,q[2],2);if(q[3])YH[i]=q[3]}}});
 for(const s of STAIRS){const pt=(q,f)=>{const i=add(s.o[0]+s.u[0]*q,s.o[1]+s.u[1]*q,f+(s.fb||0),3);if(IN.B[s.b].nf>2&&q>-.9&&q<s.L+.9)YH[i]=s.y0+(s.y1-s.y0)*clamp(q/s.L,0,1);return i};if(s.fl>0&&s.fl<s.L)lnk.push(s.L>5?[pt(3,0),pt(5,1),pt(-1,0),pt(1,0),pt(7,1),pt(9,1)]:[pt(.93,0),pt(s.L-.93,1)]);else for(const q of[-.8,.15*s.L,.475*s.L,.775*s.L,s.L+.4])pt(q,s.fl<0?1:0)}
 let N=X.length;const bk=Array.from({length:NF},()=>new Map()),bkey=(x,z)=>((z-GZ0)/NS|0)*NW+((x-GX0)/NS|0);for(let i=0;i<N;i++){const m=bk[F[i]],k=bkey(X[i],Z[i]);if(!m.has(k))m.set(k,[]);m.get(k).push(i)}
 const nb=Array.from({length:N},()=>[]);
 for(let j=1;j<NH-1;j++)for(let i=1;i<NW-1;i++){const a=own[j*NW+i];if(a<0)continue;for(const[p,q]of[[1,0],[0,1],[1,1],[-1,1]]){const b=own[(j+q)*NW+i+p];if(b<0||p&&q&&(own[j*NW+i+p]<0||own[(j+q)*NW+i]<0)||!clear(X[a],Z[a],X[b],Z[b],.46,0))continue;nb[a].push(b);nb[b].push(a)}}
 for(let i=nOut;i<N;i++){const cx=(X[i]-GX0)/NS|0,cz=(Z[i]-GZ0)/NS|0,m=bk[F[i]];for(let b=-2;b<3;b++)for(let a=-2;a<3;a++)for(const k of m.get((cz+b)*NW+cx+a)||[]){if(k>=i&&k>=nOut||k==i)continue;const d=Math.hypot(X[i]-X[k],Z[i]-Z[k]);if(d>4.1||YH[i]!=null&&YH[k]!=null&&Math.abs(YH[i]-YH[k])>1.3||!clear(X[i],Z[i],X[k],Z[k],.46,F[i]))continue;nb[i].push(k);nb[k].push(i)}}
 for(const[a,b]of lnk){nb[a].push(b);nb[b].push(a)}
 // 行けない点を消して、つなぎ直す
 {let s=0,bd=1e9;for(let i=0;i<nOut;i++){const d=Math.hypot(X[i]-START[0],Z[i]-START[1]);if(d<bd){bd=d;s=i}}const seen=new Int32Array(N).fill(-1),q=[s];seen[s]=0;while(q.length){const c=q.pop();for(const k of nb[c])if(seen[k]<0){seen[k]=0;q.push(k)}}let m=0;for(let i=0;i<N;i++)if(seen[i]==0)seen[i]=m++;
  const pk=a=>a.filter((_,i)=>seen[i]>=0);var gx=Float32Array.from(pk(X)),gz=Float32Array.from(pk(Z)),gf=Uint8Array.from(pk(F)),gt=Uint8Array.from(pk(T)),gh=pk(Array.from(X,(_,i)=>YH[i]??null)),at=new Int32Array(m+1),L2=pk(nb).map(l=>l.map(k=>seen[k]));var lost=N-m;N=m}
 let ne=0;for(let i=0;i<N;i++){at[i]=ne;ne+=L2[i].length}at[N]=ne;const to=new Int32Array(ne),wt=new Float32Array(ne),wi=new Uint8Array(ne);for(let i=0,k=0;i<N;i++)for(const b of L2[i]){to[k]=b;wt[k]=Math.hypot(gx[i]-gx[b],gz[i]-gz[b]);wi[k]=Math.max(1,Math.round(wt[k]*2.5));k++}
 const bh=Array.from({length:NF},()=>new Int32Array(NW*NH).fill(-1)),bn=new Int32Array(N);for(let i=0;i<N;i++){const k=bkey(gx[i],gz[i]),h=bh[gf[i]];bn[i]=h[k];h[k]=i}
 const lvl=(k,h)=>h==null||gh[k]==null||Math.abs(gh[k]-h)<2.2;/* 重なった階段の、ちがう段を選ばない */const near=(x,z,f=0,hy)=>{const ci=clamp((x-GX0)/NS|0,0,NW-1),cj=clamp((z-GZ0)/NS|0,0,NH-1),h=bh[f];let b=-1,bd=1e9,u=-1,ud=1e9;for(let r=0;r<16;r++){if(r>1&&(b>=0&&bd<(r-1)*NS||b<0&&u>=0&&r>4))break;for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(j))!=r)continue;const a=ci+i,q=cj+j;if(a<0||q<0||a>=NW||q>=NH)continue;for(let k=h[q*NW+a];k>=0;k=bn[k]){if(!lvl(k,hy))continue;const d=Math.hypot(gx[k]-x,gz[k]-z);if(d<ud){ud=d;u=k}if(d<bd&&(d<.4||clear(x,z,gx[k],gz[k],.3,f))){bd=d;b=k}}}}return b>=0?b:u};
 // A*
 const G=new Float32Array(N),from=new Int32Array(N),mark=new Int32Array(N),done=new Int32Array(N);let stamp=0;const hc=[],hk=[];
 const push=(c,k)=>{let i=hc.length;hc.push(c);hk.push(k);while(i){const p=(i-1)>>1;if(hk[p]<=k)break;hc[i]=hc[p];hk[i]=hk[p];i=p}hc[i]=c;hk[i]=k},pop=()=>{const r=hc[0],c=hc.pop(),k=hk.pop(),n=hc.length;if(n){let i=0;for(;;){let l=2*i+1;if(l>=n)break;if(l+1<n&&hk[l+1]<hk[l])l++;if(hk[l]>=k)break;hc[i]=hc[l];hk[i]=hk[l];i=l}hc[i]=c;hk[i]=k}return r};
 const path=(ax,az,af,bx,bz,bf,ah,bh)=>{const[e,te]=reach(bx,bz,bf,bh),[s,ts]=reach(ax,az,af,ah);if(s<0||e<0)return null;stamp++;hc.length=hk.length=0;G[s]=0;mark[s]=stamp;from[s]=-1;const ex=gx[e],ez=gz[e],h=c=>Math.hypot(gx[c]-ex,gz[c]-ez)*1.06;push(s,h(s));
  while(hc.length){const c=pop();if(c==e)break;if(done[c]==stamp)continue;done[c]=stamp;const g=G[c];for(let q=at[c];q<at[c+1];q++){const n=to[q],k=g+wt[q];if(mark[n]!=stamp||k<G[n]-1e-4){mark[n]=stamp;G[n]=k;from[n]=c;push(n,k+h(n))}}}
  if(mark[e]!=stamp)return null;const o=[];for(let c=e;c>=0;c=from[c])o.push([gx[c],gz[c],gf[c],gh[c]]);o.reverse();if(!te&&!ts)return o;/* te は点→目的地、ts は点→いまの所 の順 */const q=[...(ts?ts.slice().reverse():[]),...o,...(te||[])];q.fine=true;return q};
 // 近くまで来たあとの細かい道さがし (25cmのます目)。机の列の奥など、2mごとの点がとどかない所へ行くため。同じ階で、9mほどの中だけ
 const LQ=60,LW=LQ*2+1,lg=new Float32Array(LW*LW),lf=new Int32Array(LW*LW),ls=new Uint8Array(LW*LW),ln=new Uint8Array(LW*LW),lh=[],lk=[];
 const local=(ax,az,bx,bz,f,toNode)=>{/* toNode: b の代わりに、歩いて出られるいちばん近い点まで */if(toNode){bx=ax;bz=az}const s=.25,cx=(ax+bx)/2,cz=(az+bz)/2,ix=v=>Math.round((v-cx)/s)+LQ,iz=v=>Math.round((v-cz)/s)+LQ,A=iz(az)*LW+ix(ax);let E=toNode?-1:iz(bz)*LW+ix(bx),nd=-1;const wx=k=>cx+(k%LW-LQ)*s,wz=k=>cz+((k/LW|0)-LQ)*s;if(Math.max(Math.abs(ax-cx),Math.abs(az-cz))>LQ*s-1.5)return null;
  ls.fill(0);lh.length=lk.length=0;/* ls: 0まだ 1通れない 2通れる 3済み */const ok=k=>{if(!ls[k]){const x=wx(k),z=wz(k);lg[k]=1e9;const D=dist(x,z,f);ln[k]=D<.46?6:0;ls[k]=k==A||k==E||D>=.38&&!stair(x,z,f*FH)?2:1}return ls[k]>1},hh=k=>toNode?0:Math.hypot(k%LW-E%LW,(k/LW|0)-(E/LW|0)),at0=k=>{const x=wx(k),z=wz(k),h=bh[f][bkey(x,z)];for(let i=h;i>=0;i=bn[i])if(gt[i]!=3&&Math.abs(gx[i]-x)<=.13&&Math.abs(gz[i]-z)<=.13)return i;return-1};
  const put=(k,v)=>{let i=lh.length;lh.push(k);lk.push(v);while(i){const p=i-1>>1;if(lk[p]<=v)break;lh[i]=lh[p];lk[i]=lk[p];i=p}lh[i]=k;lk[i]=v},take=()=>{const t=lh[0],c=lh.pop(),v=lk.pop(),n=lh.length;if(n){let i=0;for(;;){let l=2*i+1;if(l>=n)break;if(l+1<n&&lk[l+1]<lk[l])l++;if(lk[l]>=v)break;lh[i]=lh[l];lk[i]=lk[l];i=l}lh[i]=c;lk[i]=v}return t};
  ok(A);lg[A]=0;lf[A]=-1;put(A,hh(A));while(lh.length){const k=take();if(k==E)break;if(ls[k]==3)continue;if(toNode&&(nd=at0(k))>=0){E=k;break}ls[k]=3;const i=k%LW,j=k/LW|0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){if(!a&&!b||i+a<0||i+a>=LW||j+b<0||j+b>=LW)continue;const m=k+b*LW+a;if(!ok(m)||ls[m]==3||a&&b&&!(ok(k+a)&&ok(k+b*LW)))continue;const g=lg[k]+(a&&b?1.414:1)+ln[m];if(g<lg[m]-1e-4){lg[m]=g;lf[m]=k;put(m,g+hh(m))}}}
  if(E<0||!ls[E]||lg[E]>1e8)return null;const o=toNode?[]:[[bx,bz,f,null]];for(let k=lf[E];k>=0&&k!=A;k=lf[k])o.push([wx(k),wz(k),f,null]);if(toNode){o.push([ax,az,f,null]);return[nd,o]}o.reverse();o.fine=true;return o};
 // いちばん近い点が壁や机の向こうなら、歩いて出られる点を細かくさがす。[点, そこまでの細かい道]
 const reach=(x,z,f,h)=>{const c=near(x,z,f,h);if(c<0||Math.hypot(gx[c]-x,gz[c]-z)<.4||clear(x,z,gx[c],gz[c],.3,f)||f&&h!=null&&Math.abs(h-f*FH)>.5||!f&&h>1.2)return[c,null];return local(x,z,0,0,f,1)||[c,null]};
 // 逃げ道マップ: 鬼から遠いほど低い。行き止まりを避けるため、もう一度流す (整数の距離でバケツ方式)
 const D0=new Int32Array(N),F0=new Float32Array(N).fill(999),F1=new Float32Array(N),BK=4000,head=new Int32Array(BK),QN=ne+N*2,nxt=new Int32Array(QN),who=new Int32Array(QN);
 const pour=(seed,A)=>{head.fill(-1);let m=0,top=0;const put=(c,v)=>{if(v>=BK||m>=QN)return;who[m]=c;nxt[m]=head[v];head[v]=m++;if(v>top)top=v};seed(put);
  for(let v=0;v<=top;v++)for(let e=head[v];e>=0;){const c=who[e];e=nxt[e];if(A[c]!=v)continue;for(let q=at[c];q<at[c+1];q++){const n=to[q],k=v+wi[q];if(k<A[n]){A[n]=k;put(n,k)}}}};
 const flee=on=>{D0.fill(99999);pour(put=>{for(const o of on){const c=near(o.x,o.z,o.f,o.y);if(c>=0){D0[c]=0;put(c,0)}}},D0);for(let c=0;c<N;c++){F0[c]=D0[c]/2.5;D0[c]=Math.max(0,440-Math.round(Math.min(D0[c],350)*1.25))}pour(put=>{for(let c=0;c<N;c++)put(c,D0[c])},D0);for(let c=0;c<N;c++)F1[c]=D0[c]};
 const push2=(o,r)=>{const f=o.f||0;for(let i=0;i<3;i++){const d=dist(o.x,o.z,f);if(d>=r)return i>0;const e=.25;let ax=dist(o.x+e,o.z,f)-dist(o.x-e,o.z,f),az=dist(o.x,o.z+e,f)-dist(o.x,o.z-e,f);const l=Math.hypot(ax,az);if(l<1e-4){const c=near(o.x,o.z,f,o.y);if(c>=0){o.x=gx[c];o.z=gz[c]}return true}o.x+=ax/l*(r-d);o.z+=az/l*(r-d)}return true};
 return{H:gh,lvl,dist,wd,near,clear,path,local,flee,F0,F1,push:push2,N,X:gx,Z:gz,F:gf,T:gt,at,to,wt,y,bld,ov,settle,stair,lost,w0,w1}}
