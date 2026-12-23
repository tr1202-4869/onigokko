// ---------- 描画エンジン ----------
const SUN=vnorm([.40,.85,.36]);
function noiseTex(){const N=256,o=new Uint8Array(N*N*4);let sd=7;const r=()=>{sd=Math.imul(sd^sd>>>15,2246822519)+0x9e3779b9|0;sd^=sd>>>13;return(sd>>>0)/4294967296};
 const layer=(f0,oct,ridge)=>{const a=new Float32Array(N*N);let amp=1;for(let q=0;q<oct;q++){const f=f0<<q,g=Float32Array.from({length:f*f},r);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i*f/N,y=j*f/N,X=x|0,Y=y|0;let u=x-X,v=y-Y;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10);const h=(p,s)=>g[(s%f)*f+p%f];let n=mix(mix(h(X,Y),h(X+1,Y),u),mix(h(X,Y+1),h(X+1,Y+1),u),v);if(ridge)n=1-Math.abs(n*2-1);a[j*N+i]+=n*amp}amp*=.5}
  let lo=9,hi=-9;for(const v of a){lo=Math.min(lo,v);hi=Math.max(hi,v)}return a.map(v=>(v-lo)/(hi-lo))};
 const L=[layer(4,5),layer(5,5),null,layer(4,4,1)];for(let i=0;i<N*N;i++){o[i*4]=L[0][i]*255;o[i*4+1]=L[1][i]*255;o[i*4+2]=r()*255;o[i*4+3]=L[3][i]*255}return o}
// kind 0=広がる木 1=針葉樹 2=葉の落ちた木 3=丸く刈った低木
function treeMesh(kind,lod){const v=[];const tri=(a,b,c,na,nb,nc,k)=>{for(const[p,n]of[[a,na],[b,nb],[c,nc]])v.push(...p,...n,k)};
 if(kind==3){const M=ico(lod?2:1);let q=3;const V=M.v.map(d=>{q=Math.sin(q*9.7+d[0]*61.3+d[1]*23.9+d[2]*7.7)*4375.5;const n=.95+.1*(q-Math.floor(q));q%=100;return[d[0]*.86*n,Math.max(0,.38+Math.sign(d[1])*Math.pow(Math.abs(d[1]),.8)*.6*n),d[2]*.86*n]}),N=M.v.map(d=>vnorm([d[0],d[1]*1.2+.15,d[2]]));for(const[a,b,c]of M.f)if(M.v[a][1]+M.v[b][1]+M.v[c][1]>-1.7)tri(V[a],V[b],V[c],N[a],N[b],N[c],1);return new Float32Array(v)}
 if(kind==2||kind==4){let q=7;const rd=()=>{q=Math.sin(q*12.9898+4.1)*43758.5453;q-=Math.floor(q);return q};
  const seg=(a,b,ra,rb,n,k)=>{const d=vnorm(vsub(b,a)),u=vnorm(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),w=cross(d,u),P=(p,r,i)=>{const t=i/n*6.283,x=Math.cos(t),y=Math.sin(t);return[[p[0]+(u[0]*x+w[0]*y)*r,p[1]+(u[1]*x+w[1]*y)*r,p[2]+(u[2]*x+w[2]*y)*r],[u[0]*x+w[0]*y,u[1]*x+w[1]*y,u[2]*x+w[2]*y]]};for(let i=0;i<n;i++){const A=P(a,ra,i),B=P(a,ra,i+1),C=P(b,rb,i+1),D=P(b,rb,i);tri(A[0],C[0],B[0],A[1],C[1],B[1],k);tri(A[0],D[0],C[0],A[1],D[1],C[1],k)}};
  // 欅: 太い幹が低い所で何本にも分かれ、扇のように開いて、先は細かい枝
  const M3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],tw=(p,b,l,up,h,k=1)=>{const g=[p[0]+Math.cos(b)*l,p[1]+up,p[2]+Math.sin(b)*l],c=vnorm([-Math.sin(b),.25,Math.cos(b)]),n=[c[2],.5,-c[0]];tri([p[0]-c[0]*h,p[1]-c[1]*h,p[2]-c[2]*h],[p[0]+c[0]*h,p[1]+c[1]*h,p[2]+c[2]*h],g,n,n,n,k);return g};
  // メタセコイアの冬: まっすぐな1本の幹と、ななめ上へ出る短い枝
  if(kind==4){const r=y=>(.017*(1-y)+.0022)/.62;for(let k=0;k<4;k++){const a=k/4,b=(k+1)/4;seg([0,a,0],[0,b,0],r(a)*(k?1:1.35),r(b),lod?7:3,0)}const K=lod?62:16;for(let k=0;k<K;k++){const y=.10+.86*k/K,a=k*2.399+rd()*.5,L=(.215*Math.pow(1-y,.85)+.014)*(.8+.35*rd()),b=[Math.cos(a)*L/.62,y+L*(.55+.35*rd()),Math.sin(a)*L/.62];const c=[b[0]*.55,y+(b[1]-y)*.42,b[2]*.55];if(lod){seg([0,y,0],c,.0045,.003,3,0);seg(c,b,.003,.0012,3,0);for(let j=0;j<3;j++){const u=M3(c,b,.1+.3*j);tw(u,a+(j%2?1:-1)*(.6+.4*rd()),.05,.025+.02*rd(),.0022,0)}}else tw([0,y,0],a,L/.62,b[1]-y,.008,0)}return new Float32Array(v)}
  seg([0,0,0],[0,.045,0],.044,.032,lod?8:3,0);seg([0,.045,0],[.004,.21,0],.032,.028,lod?8:3,0);
  for(let i=0;i<5;i++){const a=i*1.2566+rd()*.7,le=.72+.5*rd(),R=(r,y,o)=>[Math.cos(a+o)*r*le,y,Math.sin(a+o)*r*le],P=[R(.008,.16+.05*rd(),0),R(.10,.38,(rd()-.5)*.3),R(.25,.61,(rd()-.5)*.35),R(.43,.80+.12*rd(),(rd()-.5)*.4)],W=[.019,.0135,.0075,.002];
   for(let j=0;j<3;j++)seg(P[j],P[j+1],W[j],W[j+1],lod?(j?4:5):3,0);
   const K=lod?8:4;for(let k=0;k<K;k++){const t=.25+2.7*k/K,j=Math.min(2,t|0),p=M3(P[j],P[j+1],t-j),b=a+(k%2?1:-1)*(.35+1.0*rd()),L=.15+.15*rd()*(1.2-t*.2),e=[p[0]+Math.cos(b)*L*.85,Math.min(1.02,p[1]+L*(.55+.4*rd())),p[2]+Math.sin(b)*L*.85];
    if(lod)seg(p,e,.0052,.0018,3,0);else tw(p,b,L*.85,e[1]-p[1],.0075,0);
    const Q=lod?6:2;for(let q=0;q<Q;q++){const u=M3(p,e,.3+.7*q/Q+.04),c=b+(q%2?1:-1)*(.3+.7*rd()),l=.07+.09*rd(),y=.04+.09*rd(),h=lod?.0021:.0042,g=tw(u,c,l,y,h);
     if(lod)for(const z of[-1,1]){const w=M3(u,g,.35+.25*rd());tw(w,c+z*(.4+.5*rd()),.05+.03*rd(),.03+.05*rd(),.0014)}}}}
  return new Float32Array(v)}
 // 幹
 const S=lod?5:3;for(let i=0;i<S;i++){const a=i/S*6.283,b=(i+1)/S*6.283,r=.022,A=[Math.cos(a),0,Math.sin(a)],B=[Math.cos(b),0,Math.sin(b)],p=(d,y,q)=>[d[0]*q,y,d[2]*q];tri(p(A,0,r),p(B,.45,r*.7),p(B,0,r),A,B,B,0);tri(p(A,0,r),p(A,.45,r*.7),p(B,.45,r*.7),A,A,B,0)}
 // クスノキの大木: ふとい幹が低い所で分かれ、葉のかたまりが横にひろがる (横は高さの .55 まで)
 if(kind==5){v.length=0;const k=1/.62,n=lod?7:4,cy=(a,b,ra,rb)=>{const d=vnorm(vsub(b,a)),u=vnorm(cross(d,[0,0,1])),w=cross(d,u),P=(p,r,i)=>{const t=i/n*6.283,x=Math.cos(t),y=Math.sin(t),q=[u[0]*x+w[0]*y,u[1]*x+w[1]*y,u[2]*x+w[2]*y];return[[(p[0]+q[0]*r)*k,p[1]+q[1]*r,(p[2]+q[2]*r)*k],q]};for(let i=0;i<n;i++){const A=P(a,ra,i),B=P(a,ra,i+1),C=P(b,rb,i+1),D=P(b,rb,i);tri(A[0],C[0],B[0],A[1],C[1],B[1],0);tri(A[0],D[0],C[0],A[1],D[1],C[1],0)}};
  cy([0,0,0],[.004,.05,0],.040,.029);cy([.004,.05,0],[0,.22,.004],.029,.026);for(const[x,y,z]of[[.17,.46,.05],[-.14,.48,.10],[-.05,.50,-.17],[.02,.62,.03]])cy([0,.21,0],[x,y,z],.017,.007);
  let sd=5;const G=ico(1),B=[[0,.60,0,.27],[0,.84,.02,.16]];for(const[R,y,r,c,o]of lod?[[.42,.40,.155,9,0],[.30,.58,.18,7,.4],[.16,.75,.15,4,.2]]:[[.34,.47,.22,6,0]])for(let i=0;i<c;i++){const a=o+i/c*6.283+.25*Math.sin(i*5.1),q=1+.14*Math.sin(i*7.3+R*9);B.push([Math.cos(a)*R*q,y+.045*Math.sin(i*3.7),Math.sin(a)*R*q,r*(1+.16*Math.sin(i*4.9+1))])}
  for(const[x,y,z,r]of B){const V=G.v.map(d=>{sd=Math.sin(sd*12.9+d[0]*78.2+d[1]*37.7+d[2]*9.1)*43758.5;const m=.86+.28*(sd-Math.floor(sd));sd%=100;return[(x+d[0]*r*m)*k,y+d[1]*r*m*.8,(z+d[2]*r*m)*k]}),N=G.v.map(d=>vnorm([d[0]*.8+x*.9,d[1]*.9+(y-.5)*.9+.1,d[2]*.8+z*.9]));for(const[a,b,c]of G.f)tri(V[a],V[b],V[c],N[a],N[b],N[c],1)}
  return new Float32Array(v)}
 if(kind){const L=lod?6:2,S2=lod?11:6;for(let q=0;q<L;q++){const y0=.12+q*.8/L,y1=Math.min(1,y0+1.25/L),r=.27*(1-q/L*.75);for(let i=0;i<S2;i++){const a=i/S2*6.283+q,b=(i+1)/S2*6.283+q,rr=r*(1+(i%2)*.18),A=[Math.cos(a),.45,Math.sin(a)],B=[Math.cos(b),.45,Math.sin(b)];tri([A[0]*rr,y0,A[2]*rr],[0,y1,0],[B[0]*r,y0,B[2]*r],vnorm(A),[0,1,0],vnorm(B),1)}}return new Float32Array(v)}
 const blobs=lod?[[0,.62,0,.27],[.15,.50,.07,.19],[-.13,.54,.11,.19],[.02,.52,-.16,.19],[-.04,.83,-.03,.17]]:[[0,.62,0,.34]];const G=ico(lod?1:0),G1=ico(1);let sd=5;
 for(const[x,y,z,r]of blobs){const M=lod&&r>.2?G1:lod?G1:ico(1);const V=M.v.map(d=>{sd=Math.sin(sd*12.9+d[0]*78.2+d[1]*37.7+d[2]*9.1)*43758.5;const n=.87+.26*(sd-Math.floor(sd));sd%=100;return[x+d[0]*r*n,y+d[1]*r*n*.95,z+d[2]*r*n]});const N=M.v.map((d,i)=>vnorm([d[0]*.6+(V[i][0])*1.2,d[1]*.6+(V[i][1]-.5)*1.4,d[2]*.6+V[i][2]*1.2]));for(const[a,b,c]of M.f)tri(V[a],V[b],V[c],N[a],N[b],N[c],1)}
 return new Float32Array(v)}
// 欅の先の枝の絵 (1024x512、濃さだけ)。面は横 2.24 x たて .87 で、下のまん中から扇形に広がる
function twigTex(){const W=1024,H=512,A=new Uint8Array(W*H*2);let MX=x=>(x+1.12)*K,MY=y=>(y-.18)/.87*H,OY=0;let q=11;const rd=()=>{q=Math.sin(q*12.9898+4.1)*43758.5453;q-=Math.floor(q);return q},K=W/2.24;
 const line=(x0,y0,x1,y1,w)=>{const X0=MX(x0),Y0=MY(y0),X1=MX(x1),Y1=MY(y1),r=Math.max(.5,w*K/2),al=Math.min(1,.12+.88*w*K),dx=X1-X0,dy=Y1-Y0,L=dx*dx+dy*dy||1;for(let y=Math.max(0,Math.floor(Math.min(Y0,Y1)-r-1));y<=Math.min(H-1,Math.ceil(Math.max(Y0,Y1)+r+1));y++)for(let x=Math.max(0,Math.floor(Math.min(X0,X1)-r-1));x<=Math.min(W-1,Math.ceil(Math.max(X0,X1)+r+1));x++){const t=clamp(((x-X0)*dx+(y-Y0)*dy)/L,0,1),d=Math.hypot(x-X0-dx*t,y-Y0-dy*t),a=clamp(r+.5-d,0,1)*al*255;const i=(y+OY)*W+x;A[i]=Math.max(A[i],Math.min(255,A[i]*.45+a))}};
 // t: たてからの角。先へ行くほど外へたおれ、最後は少したれる
 const grow=(x,y,t,l,w,k)=>{const n=k>3?2:3;let kn=0;for(let i=0;i<n;i++){t+=(rd()-.5)*.30+Math.sign(x||t)*.035;const e=l/n,x1=x+Math.sin(t)*e*1.45,y1=y+Math.cos(t)*e,R=Math.hypot(x1/(.86+.13*Math.sin(x1*9+y1*7)),(y1-.44)/(.55+.05*Math.sin(x1*13)));if(R>1||y1<.2)return;line(x,y,x1,y1,w*(1-.12*i));x=x1;y=y1;if(k<5||k<6&&rd()<.6){for(let j=0;j<1;j++){const s=kn%2?1:-1;grow(x,y,t+s*(.42+.45*rd()),l*(.50+.25*rd()),w*.60,k+1)}kn++}}if(k<6)grow(x,y,t+(rd()-.5)*.6,l*.66,w*.66,k+1)};
 for(let i=0;i<9;i++){const u=i/8*2-1;grow(u*.05,.20,u*.92+(rd()-.5)*.12,.30+.06*rd(),.0065,1)}
 // 下半分: メタセコイアの冬の枝 (2とおり。細長い円すい形)
 OY=H;MY=y=>(y-.06)/.98*H;for(const s of[0,1]){MX=x=>clamp((x+.275)/.55,.004,.996)*W/2+s*W/2;line(0,.06,0,1,.006);for(let i=0;i<120;i++){const y=.09+.9*i/120,d=i%2?1:-1,L=(.235*Math.pow(1-y,.85)+.012)*(.55+.55*rd()),n=6;let x=0,z=y,t=.95+.3*rd();for(let k=0;k<n;k++){const x1=x+d*Math.sin(t)*L/n*1.1,z1=z+Math.cos(t)*L/n*1.1;if(z1>1.02)break;line(x,z,x1,z1,.0034*(1-k*.12));for(const e of[-1,1])for(let j=0;j<2;j++){const f=rd(),u=t+e*(.5+.5*rd()),l=.014+.030*rd(),a=x+(x1-x)*f,b=z+(z1-z)*f;if(b+l<1.02)line(a,b,a+d*Math.sin(u)*l,b+Math.cos(u)*l,.0013)}x=x1;z=z1;t-=.07}}}
 return A}
// メタセコイアの面
function coneCards(n){const v=[];for(let i=0;i<n;i++){const a=i*Math.PI/n+.2,x=Math.cos(a)*.4435,z=Math.sin(a)*.4435,P=[[-x,.06,-z,-1,1,0,0],[x,.06,z,1,1,0,0],[x,1.04,z,1,2,0,0],[-x,1.04,-z,-1,2,0,0]];for(const k of[0,1,2,0,2,3])v.push(...P[k])}return new Float32Array(v)}
function twigCards(n){const v=[];for(let i=0;i<n;i++){const a=i*Math.PI/n+.2,x=Math.cos(a)*1.12,z=Math.sin(a)*1.12,P=[[-x,.18,-z,-1,0,0,0],[x,.18,z,1,0,0,0],[x,1.05,z,1,1,0,0],[-x,1.05,-z,-1,1,0,0]];for(const k of[0,1,2,0,2,3])v.push(...P[k])}return new Float32Array(v)}
function flatTri(v,a,b,c,k){let n=vnorm(cross(vsub(b,a),vsub(c,a)));for(const p of[a,b,c])v.push(...p,...n,k)}
function houseMesh(){const v=[],q=(a,b,c,d,k)=>{flatTri(v,a,b,c,k);flatTri(v,a,c,d,k)},h=.5,w=.62;q([-h,0,h],[h,0,h],[h,w,h],[-h,w,h],0);q([h,0,-h],[-h,0,-h],[-h,w,-h],[h,w,-h],0);q([h,0,h],[h,0,-h],[h,w,-h],[h,w,h],0);q([-h,0,-h],[-h,0,h],[-h,w,h],[-h,w,-h],0);
 flatTri(v,[h,w,h],[h,w,-h],[h,1,0],0);flatTri(v,[-h,w,-h],[-h,w,h],[-h,1,0],0);const e=.58,y=w-.05;q([-e,y,e],[e,y,e],[e,1.02,0],[-e,1.02,0],1);q([e,y,-e],[-e,y,-e],[-e,1.02,0],[e,1.02,0],1);return new Float32Array(v)}
// 車: 0ボディ 1ガラス 3黒 4ライト 5赤いランプ 6ホイール。type 0=ふつうの車 1=箱形の車、lod 1=近く
function carMesh(type,lod){const v=[],q=(a,b,c,d,k)=>{flatTri(v,a,b,c,k);flatTri(v,a,c,d,k)},M=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
 const B=type?[[.5,.24],[.495,.50],[.46,.56],[.40,.60],[-.485,.60],[-.5,.50],[-.5,.22],[-.44,.15],[.44,.15]]:[[.5,.24],[.497,.42],[.46,.53],[.27,.62],[-.46,.66],[-.495,.58],[-.5,.24],[-.44,.15],[.44,.15]],w=.485;
 for(let i=0;i<B.length;i++){const p=B[i],e=B[(i+1)%B.length];q([p[0],p[1],-w],[e[0],e[1],-w],[e[0],e[1],w],[p[0],p[1],w],i>6?3:0)}
 for(const g of[1,-1])for(let i=1;i+1<B.length;i++){const t=[B[0],B[i],B[i+1]].map(p=>[p[0],p[1],w*g]);g>0?flatTri(v,t[0],t[1],t[2],0):flatTri(v,t[0],t[2],t[1],0)}
 // 屋根と窓
 const L=type?[[.40,.60],[.27,.95],[.18,.99],[-.40,1],[-.46,.95],[-.485,.60]]:[[.27,.62],[.09,.94],[.02,.985],[-.26,.98],[-.38,.93],[-.46,.66]],wz=y=>.475-.085*(y-.6)/.4,P=(p,g,o=0)=>[p[0],p[1],(wz(p[1])+o)*g];
 for(let i=0;i+1<L.length;i++){const a=L[i],e=L[i+1],Q=[P(a,-1),P(e,-1),P(e,1),P(a,1)];q(...Q,0);if(!i||i==L.length-2){const n=vnorm([(e[1]-a[1])*(i?-1:1),(i?1:1)*Math.abs(e[0]-a[0]),0]).map(z=>z*.006),f=(u,t)=>M(M(Q[0],Q[3],u),M(Q[1],Q[2],u),t).map((z,j)=>z+n[j]);i?q(f(.08,.12),f(.92,.12),f(.92,.72),f(.08,.72),1):q(f(.05,.05),f(.95,.05),f(.95,.96),f(.05,.96),1)}}
 for(const g of[1,-1]){const T=(a,b,c,k)=>g>0?flatTri(v,a,b,c,k):flatTri(v,a,c,b,k),R=L.map(p=>P(p,g));for(let i=1;i+1<R.length;i++)T(R[0],R[i],R[i+1],0);
  const y0=type?.63:.66,y1=.925,xf=y=>type?.40-.13*(y-.6)/.35:.27-.18*(y-.62)/.32,xr=y=>type?-.485+.025*(y-.6)/.35:-.46+.08*(y-.66)/.27,W=(u,y)=>P([mix(xf(y)-.035,xr(y)+.04,u),y],g,.006);
  for(const[a,e]of type?[[0,.34],[.37,.68],[.71,1]]:[[0,.46],[.49,.86],[.88,1]]){const Z=[W(a,y0),W(e,y0),W(e,y1),W(a,y1)];T(Z[0],Z[1],Z[2],1);T(Z[0],Z[2],Z[3],1)}
  // 車輪
  for(const x of[.315,-.31])for(const[r,o,k]of lod?[[1.16,.002,3],[1,.012,3],[.66,.018,6],[.16,.022,3]]:[[1.05,.004,3]]){const n=lod?12:5;for(let i=0;i<n;i++){const f=t=>{const a=t/n*6.2832;return[x+Math.cos(a)*.073*r,Math.max(0,.205+Math.sin(a)*.205*r),(w+o)*g]};T([x,.205,(w+o)*g],f(i),f(i+1),k)}}
  if(lod){const h=(x0,x1,y0,y1,k,o=.004)=>{const Z=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(p=>[p[0],p[1],(w+o)*g]);T(Z[0],Z[1],Z[2],k);T(Z[0],Z[2],Z[3],k)};h(.05,.052,.24,.62,3);h(-.17,-.168,.24,.62,3);h(-.02,.02,.53,.55,3);h(-.23,-.19,.54,.56,3);h(-.24,.24,.15,.19,3)}
  // 前のライト、後ろの赤いランプ
  const E=(x,y0,y1,z0,z1,k)=>{const Z=[[x,y0,z0*g],[x,y0,z1*g],[x,y1,z1*g],[x,y1,z0*g]];flatTri(v,Z[0],Z[1],Z[2],k);flatTri(v,Z[0],Z[2],Z[3],k)};E(.503,.38,.49,.28,.47,4);type?E(-.505,.36,.66,.39,.47,5):E(-.503,.44,.58,.30,.475,5)}
 if(lod){const E=(x,y0,y1,z,k)=>{q([x,y0,-z],[x,y0,z],[x,y1,z],[x,y1,-z],k)};E(.504,.20,.34,.30,3);E(.507,.24,.32,.10,4);E(-.504,.30,.38,.10,4)}
 return new Float32Array(v)}
function hillMesh(){const AN=420,R=[];let r=560;while(r<14500){R.push(r);r*=1.036}const P=[],I=[];const H=[];for(let j=0;j<R.length;j++)for(let i=0;i<AN;i++){const a=(i+(j%2)*.5)/AN*Math.PI*2,x=Math.cos(a)*R[j],z=Math.sin(a)*R[j];P.push(x,hgt(x,z),z)}
 const V=new Float32Array(R.length*AN*6);const at=(j,i)=>(j*AN+(i+AN)%AN);
 for(let j=0;j<R.length;j++)for(let i=0;i<AN;i++){const k=at(j,i),g=i=>P.slice(i*3,i*3+3),dx=vsub(g(at(j,i+1)),g(at(j,i-1))),dr=vsub(g(at(Math.min(j+1,R.length-1),i)),g(at(Math.max(j-1,0),i)));let n=vnorm(cross(dx,dr));if(n[1]<0)n=n.map(v=>-v);V.set([P[k*3],P[k*3+1],P[k*3+2],...n],k*6);
  if(j+1<R.length){const a=k,b=at(j,i+1),c=at(j+1,i),d=at(j+1,i+1),T=j%2?[[a,b,d],[a,d,c]]:[[a,b,c],[b,d,c]];for(const t of T)if(t.some(q=>P[q*3+1]>-3.9))I.push(...t)}}
 return{V,I:new Uint32Array(I)}}

