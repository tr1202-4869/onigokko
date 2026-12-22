// ---------- 描画エンジン ----------
const SUN=vnorm([-.748,.407,.524]);
function noiseTex(){const N=256,o=new Uint8Array(N*N*4);let sd=7;const r=()=>{sd=Math.imul(sd^sd>>>15,2246822519)+0x9e3779b9|0;sd^=sd>>>13;return(sd>>>0)/4294967296};
 const layer=(f0,oct,ridge)=>{const a=new Float32Array(N*N);let amp=1;for(let q=0;q<oct;q++){const f=f0<<q,g=Float32Array.from({length:f*f},r);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i*f/N,y=j*f/N,X=x|0,Y=y|0;let u=x-X,v=y-Y;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10);const h=(p,s)=>g[(s%f)*f+p%f];let n=mix(mix(h(X,Y),h(X+1,Y),u),mix(h(X,Y+1),h(X+1,Y+1),u),v);if(ridge)n=1-Math.abs(n*2-1);a[j*N+i]+=n*amp}amp*=.5}
  let lo=9,hi=-9;for(const v of a){lo=Math.min(lo,v);hi=Math.max(hi,v)}return a.map(v=>(v-lo)/(hi-lo))};
 const L=[layer(4,5),layer(5,5),null,layer(4,4,1)];for(let i=0;i<N*N;i++){o[i*4]=L[0][i]*255;o[i*4+1]=L[1][i]*255;o[i*4+2]=r()*255;o[i*4+3]=L[3][i]*255}return o}
function treeMesh(kind,lod){const v=[];const tri=(a,b,c,na,nb,nc,k)=>{for(const[p,n]of[[a,na],[b,nb],[c,nc]])v.push(...p,...n,k)};
 // 幹
 const S=lod?5:3;for(let i=0;i<S;i++){const a=i/S*6.283,b=(i+1)/S*6.283,r=.022,A=[Math.cos(a),0,Math.sin(a)],B=[Math.cos(b),0,Math.sin(b)],p=(d,y,q)=>[d[0]*q,y,d[2]*q];tri(p(A,0,r),p(B,.45,r*.7),p(B,0,r),A,B,B,0);tri(p(A,0,r),p(A,.45,r*.7),p(B,.45,r*.7),A,A,B,0)}
 if(kind){const L=lod?6:2,S2=lod?11:6;for(let q=0;q<L;q++){const y0=.12+q*.8/L,y1=Math.min(1,y0+1.25/L),r=.27*(1-q/L*.75);for(let i=0;i<S2;i++){const a=i/S2*6.283+q,b=(i+1)/S2*6.283+q,rr=r*(1+(i%2)*.18),A=[Math.cos(a),.45,Math.sin(a)],B=[Math.cos(b),.45,Math.sin(b)];tri([A[0]*rr,y0,A[2]*rr],[0,y1,0],[B[0]*r,y0,B[2]*r],vnorm(A),[0,1,0],vnorm(B),1)}}return new Float32Array(v)}
 const blobs=lod?[[0,.62,0,.27],[.15,.50,.07,.19],[-.13,.54,.11,.19],[.02,.52,-.16,.19],[-.04,.83,-.03,.17]]:[[0,.62,0,.34]];const G=ico(lod?1:0),G1=ico(1);let sd=5;
 for(const[x,y,z,r]of blobs){const M=lod&&r>.2?G1:lod?G1:ico(1);const V=M.v.map(d=>{sd=Math.sin(sd*12.9+d[0]*78.2+d[1]*37.7+d[2]*9.1)*43758.5;const n=.87+.26*(sd-Math.floor(sd));sd%=100;return[x+d[0]*r*n,y+d[1]*r*n*.95,z+d[2]*r*n]});const N=M.v.map((d,i)=>vnorm([d[0]*.6+(V[i][0])*1.2,d[1]*.6+(V[i][1]-.5)*1.4,d[2]*.6+V[i][2]*1.2]));for(const[a,b,c]of M.f)tri(V[a],V[b],V[c],N[a],N[b],N[c],1)}
 return new Float32Array(v)}
function flatTri(v,a,b,c,k){let n=vnorm(cross(vsub(b,a),vsub(c,a)));for(const p of[a,b,c])v.push(...p,...n,k)}
function houseMesh(){const v=[],q=(a,b,c,d,k)=>{flatTri(v,a,b,c,k);flatTri(v,a,c,d,k)},h=.5,w=.62;q([-h,0,h],[h,0,h],[h,w,h],[-h,w,h],0);q([h,0,-h],[-h,0,-h],[-h,w,-h],[h,w,-h],0);q([h,0,h],[h,0,-h],[h,w,-h],[h,w,h],0);q([-h,0,-h],[-h,0,h],[-h,w,h],[-h,w,-h],0);
 flatTri(v,[h,w,h],[h,w,-h],[h,1,0],0);flatTri(v,[-h,w,-h],[-h,w,h],[-h,1,0],0);const e=.58,y=w-.05;q([-e,y,e],[e,y,e],[e,1.02,0],[-e,1.02,0],1);q([e,y,-e],[-e,y,-e],[-e,1.02,0],[e,1.02,0],1);return new Float32Array(v)}
function carMesh(){const v=[],bx=(x0,x1,y0,y1,w0,w1,s0,s1,k,kt)=>{const A=[[x0,y0,w0],[x1,y0,w0],[x1,y0,-w0],[x0,y0,-w0]],B=[[x0+s0,y1,w1],[x1-s1,y1,w1],[x1-s1,y1,-w1],[x0+s0,y1,-w1]];for(let i=0;i<4;i++){const j=(i+1)%4;flatTri(v,A[i],A[j],B[j],k);flatTri(v,A[i],B[j],B[i],k)}flatTri(v,B[0],B[1],B[2],kt);flatTri(v,B[0],B[2],B[3],kt)};bx(-.5,.5,.14,.6,.5,.48,.01,.01,0,0);bx(-.36,.26,.6,1,.46,.38,.12,.12,1,2);return new Float32Array(v)}
function hillMesh(){const AN=420,R=[];let r=560;while(r<14500){R.push(r);r*=1.036}const P=[],I=[];const H=[];for(let j=0;j<R.length;j++)for(let i=0;i<AN;i++){const a=(i+(j%2)*.5)/AN*Math.PI*2,x=Math.cos(a)*R[j],z=Math.sin(a)*R[j];P.push(x,hgt(x,z),z)}
 const V=new Float32Array(R.length*AN*6);const at=(j,i)=>(j*AN+(i+AN)%AN);
 for(let j=0;j<R.length;j++)for(let i=0;i<AN;i++){const k=at(j,i),g=i=>P.slice(i*3,i*3+3),dx=vsub(g(at(j,i+1)),g(at(j,i-1))),dr=vsub(g(at(Math.min(j+1,R.length-1),i)),g(at(Math.max(j-1,0),i)));let n=vnorm(cross(dx,dr));if(n[1]<0)n=n.map(v=>-v);V.set([P[k*3],P[k*3+1],P[k*3+2],...n],k*6);
  if(j+1<R.length){const a=k,b=at(j,i+1),c=at(j+1,i),d=at(j+1,i+1),T=j%2?[[a,b,d],[a,d,c]]:[[a,b,c],[b,d,c]];for(const t of T)if(t.some(q=>P[q*3+1]>-3.9))I.push(...t)}}
 return{V,I:new Uint32Array(I)}}

