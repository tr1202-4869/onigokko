// ---------- 小道具 ----------
const $=id=>document.getElementById(id);
const Q=new URLSearchParams(location.search);
let seed=20261222;const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const lin=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2));
const clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const vsub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],vnorm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o}
function persp(fy,as,n,f){const t=1/Math.tan(fy/2);return new Float32Array([t/as,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
function ortho(l,r,b,t,n,f){return new Float32Array([2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,-(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1])}
function look(e,t,up){const z=vnorm(vsub(e,t)),x=vnorm(cross(up,z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])}
function inv(m){const a=Array.from(m),n=4,A=[];for(let r=0;r<4;r++){A.push([]);for(let c=0;c<4;c++)A[r][c]=a[c*4+r];for(let c=0;c<4;c++)A[r].push(r==c?1:0)}
 for(let i=0;i<n;i++){let p=i;for(let r=i;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];const d=A[i][i];for(let c=0;c<8;c++)A[i][c]/=d;for(let r=0;r<n;r++)if(r!=i){const k=A[r][i];for(let c=0;c<8;c++)A[r][c]-=k*A[i][c]}}
 const o=new Float32Array(16);for(let r=0;r<4;r++)for(let c=0;c<4;c++)o[c*4+r]=A[r][c+4];return o}
// 配置図の座標 -> m
const MX=(x,y,h)=>h===undefined?[(x-650)*.695,(y-730)*.695]:[(x-650)*.695,h,(y-730)*.695];
const inPoly=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const segD=(x,z,l)=>{let m=1e9;for(let i=0;i+1<l.length;i++){const a=l[i],b=l[i+1],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);m=Math.min(m,Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t))}return m};
// 折れ線 -> 帯の多角形
function band(l,w){const n=[],r=[];for(let i=0;i<l.length;i++){const a=l[Math.max(i-1,0)],b=l[Math.min(i+1,l.length-1)];let dx=b[0]-a[0],dz=b[1]-a[1];const L=Math.hypot(dx,dz);dx/=L;dz/=L;n.push([l[i][0]-dz*w/2,l[i][1]+dx*w/2]);r.unshift([l[i][0]+dz*w/2,l[i][1]-dx*w/2])}return n.concat(r)}
// なめらかな曲線
function curve(l,st){const o=[];for(let i=0;i+1<l.length;i++){const p=[l[Math.max(i-1,0)],l[i],l[i+1],l[Math.min(i+2,l.length-1)]];for(let k=0;k<st;k++)o.push(cr(p,k/st))}o.push(l[l.length-1]);return o}
function cr(p,t){const a=t*t,b=a*t;return p[0].map((_,i)=>.5*(2*p[1][i]+(p[2][i]-p[0][i])*t+(2*p[0][i]-5*p[1][i]+4*p[2][i]-p[3][i])*a+(3*p[1][i]-p[0][i]-3*p[2][i]+p[3][i])*b))}

// ---------- 多角形の塗り(偶奇, アンチエイリアス) ----------
// buf: Uint8 (st飛ばし, chチャンネル)  half: 半幅m  loops: [[x,z]...]の配列
const ROWS={};// 行の作業用。使った所だけ0にもどす
function fill(buf,N,st,ch,half,loops,val){const S=4,k=N/(2*half),row=ROWS[N]||(ROWS[N]=new Float32Array(N+1));const ed=[];let y0=N,y1=0;
 for(const l of loops)for(let i=l.open?1:0;i<l.length;i++){const a=l[l.open?i-1:i],b=l[l.open?i:(i+1)%l.length];let ax=(a[0]+half)*k,ay=(a[1]+half)*k,bx=(b[0]+half)*k,by=(b[1]+half)*k;if(ay==by)continue;if(ay>by)[ax,ay,bx,by]=[bx,by,ax,ay];ed.push([ay,by,ax,(bx-ax)/(by-ay)]);y0=Math.min(y0,ay);y1=Math.max(y1,by)}
 y0=Math.max(0,Math.floor(y0));y1=Math.min(N-1,Math.floor(y1));ed.sort((a,b)=>a[0]-b[0]);let act=[],ei=0;const xs=[];
 for(let y=y0;y<=y1;y++){let any=false,lo=N,hi=0;while(ei<ed.length&&ed[ei][0]<y+1)act.push(ed[ei++]);act=act.filter(e=>e[1]>y);
  for(let s=0;s<S;s++){const sy=y+(s+.5)/S;xs.length=0;for(const e of act)if(e[0]<=sy&&e[1]>sy)xs.push(e[2]+(sy-e[0])*e[3]);xs.sort((a,b)=>a-b);
   for(let i=0;i+1<xs.length;i+=2){const a=clamp(xs[i],0,N),b=clamp(xs[i+1],0,N);if(b<=a)continue;any=true;const ia=a|0,ib=b|0;lo=Math.min(lo,ia);hi=Math.max(hi,ib);if(ia==ib)row[ia]+=(b-a)/S;else{row[ia]+=(ia+1-a)/S;for(let x=ia+1;x<ib;x++)row[x]+=1/S;if(ib<N)row[ib]+=(b-ib)/S}}}
  if(any)for(let x=lo;x<=Math.min(hi,N-1);x++){const c=Math.min(row[x],1);if(c>0){const i=(y*N+x)*st+ch;buf[i]=buf[i]*(1-c)+val*c}}if(any)row.fill(0,lo,hi+1)}}
const un=l=>{const o=[];for(let i=0;i<l.length;i+=2)o.push([l[i]/2,l[i+1]/2]);return o};
const M=l=>l.map(p=>MX(p[0],p[1]));

// ---------- 地形データ ----------
const WIND=[Math.SQRT1_2,Math.SQRT1_2]; // 北西 -> 南東 (冬の主風向)
const RB=[-275,-560,315,525]; // 航空写真から地面を起こした範囲
const inR=(x,z,m=0)=>x>RB[0]-m&&x<RB[2]+m&&z>RB[1]-m&&z<RB[3]+m;
const LEVEE=curve([[-60,-3200],[40,-2300],[-40,-1500],[60,-900],[190,-640],[268,-477],[291,-396],[281,-250],[280,-186],[306,-104],[318,-20],[330,80],[345,200],[400,340],[470,520],[560,760],[620,1200],[560,1700],[480,2300]],8);
const IJIRA=curve([[60,-3200],[150,-2300],[60,-1500],[140,-900],[265,-640],[343,-477],[366,-396],[357,-250],[356,-186],[381,-104],[393,-20],[405,80],[422,200],[470,340],[535,520],[615,760],[675,1200],[615,1700],[535,2300],[300,3000],[-500,3700]],8);
const SHIN=curve([[-3000,-560],[-1500,-520],[-700,-540],[-420,-545],[-230,-530],[-198,-480],[-196,-200],[-198,130],[-190,180],[-165,228],[-140,262],[-109,309],[-70,348],[-25,397],[10,460],[40,540],[90,760],[260,1300],[600,1500]],4);
const NAGARA=curve([[5000,1500],[3900,1900],[2900,2700],[1700,3300],[600,3500],[-600,3900],[-1500,4500],[-1900,5200]],6);
const ROADS=[[[-421,-3500],[-421,-480],[-421,240],[-440,900],[-520,2000],[-480,5000]],[[-212,405],[-262,500],[-330,650],[-430,1000]],[[-3500,60],[-1600,-20],[-421,-54]],[[-421,233],[-181,346],[300,560],[900,720],[2600,900],[5000,1000]],[[-421,233],[-1500,-120],[-4000,-300]],[[-5000,1500],[-1500,1250],[-430,1000],[620,1240],[2400,1500],[5000,1400]],[[900,-2600],[820,-300],[900,720],[1100,2200],[1400,5000]],[[-1500,-4000],[-1450,1250],[-1700,5000]]].map(l=>curve(l,4));
const HWAY=curve([[-5000,-1500],[-2600,-1150],[-1100,-960],[-300,-900],[420,-930],[1000,-1300]],6);
const TOWN=(x,z)=>{const n=Math.sin(x*.0031+1.7)*Math.sin(z*.0037+.6)+.6*Math.sin(x*.0083-z*.0061);let t=n*.9-.05;t+=ss(-600,-1300,x)*.35;t-=ss(420,560,x)*ss(1500,900,x)*.5*ss(500,-200,z);t+=ss(1500,3000,z)*.6+ss(700,1900,x)*ss(-100,1100,z)*.8;return t};
const PEAKS=[[-250,-1850,165,520],[80,-1650,205,430],[620,-1420,215,430],[1200,-1120,205,430],[1800,-760,165,420],[2300,-520,110,330],[1500,-1900,190,600],[3000,-1500,240,620],[4300,-1100,300,700],[5400,-600,400,850],[6400,-1700,430,1100],[4080,3300,318,560],[4500,3900,230,600],[5200,3500,240,700],[5400,4700,210,700],[2600,-3600,330,900],[600,-3900,300,1000],[-1400,-3900,260,900],[-3200,-4300,330,1100],[4800,-4200,480,1400],[-700,-7200,620,1700],[2200,-7800,760,1900],[-4300,-7600,820,1900],[-7600,-6200,900,1900],[-9800,-3600,820,1700],[-11600,1900,620,1300],[-11300,600,430,1200],[-10600,6200,480,1500],[7600,-5600,700,1900],[9500,800,420,1700],[9000,-2600,520,1700]];
const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,h=(a,b)=>{let n=Math.sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n)};const u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(h(i,j),h(i+1,j),u),mix(h(i,j+1),h(i+1,j+1),u),v)};
function hgt(x,z){let h=0;for(const p of PEAKS){const d=Math.hypot(x-p[0],z-p[1])/p[3];if(d<2.6)h=Math.max(h,p[2]*Math.exp(-d*d*1.1))+Math.min(h,p[2]*Math.exp(-d*d*1.1))*.25}
 if(h<4)return -4;const n=vn(x/260,z/260)*.55+vn(x/110,z/110)*.3+vn(x/45,z/45)*.15;return h*(.72+.56*n)-14}

// ---------- 形をつくる ----------
class Mesh{constructor(){this.v=[]}
 vert(p,n,u,c,m){this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],u[0],u[1],c[0],c[1],c[2],m)}
 quad(a,b,c,d,n,ua,uc,col,m){const V=[[a,[ua[0],ua[1]]],[b,[uc[0],ua[1]]],[c,[uc[0],uc[1]]],[a,[ua[0],ua[1]]],[c,[uc[0],uc[1]]],[d,[ua[0],uc[1]]]];for(const[p,u]of V)this.vert(p,n,u,col,m)}
 prism(P,y0,y1,col,style,roof,par){let ar=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];ar+=a[0]*b[1]-b[0]*a[1]}if(ar<0)P=P.slice().reverse();let u=0;
  for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.01)continue;const n=[(b[1]-a[1])/L,0,-(b[0]-a[0])/L];const px=style<1?3.6:style<2?3.2:style<3?1.9:9,k=Math.max(1,Math.round(L/px));
   this.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],n,[0,y0],[k*px,y1],col,style);if(par)this.quad([a[0],y1,a[1]],[b[0],y1,b[1]],[b[0],y1+par,b[1]],[a[0],y1+par,a[1]],n,[0,0],[L,par],col.map(c=>c*.6),5)}
  for(const t of ear(P))for(const i of t)this.vert([P[i][0],y1,P[i][1]],[0,1,0],[0,0],roof||[.42,.42,.41],4)}
 box(cx,cz,w,d,a,y0,y1,col,style,roof){const c=Math.cos(a),s=Math.sin(a);this.prism([[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([x,z])=>[cx+x*c-z*s,cz+x*s+z*c]),y0,y1,col,style,roof)}}
function ear(P){const n=P.length,id=[...P.keys()],o=[];let g=0;const cr2=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 while(id.length>3&&g++<900){let ok=false;for(let i=0;i<id.length;i++){const a=id[(i+id.length-1)%id.length],b=id[i],c=id[(i+1)%id.length];if(cr2(P[a],P[b],P[c])<=1e-6)continue;let bad=false;for(const k of id)if(k!=a&&k!=b&&k!=c&&cr2(P[a],P[b],P[k])>=0&&cr2(P[b],P[c],P[k])>=0&&cr2(P[c],P[a],P[k])>=0){bad=true;break}if(bad)continue;o.push([a,b,c]);id.splice(i,1);ok=true;break}if(!ok)id.splice(0,1)}
 if(id.length==3)o.push(id);return o}
function ico(sub){const t=1.618;let v=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(vnorm),f=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
 for(let s=0;s<sub;s++){const g=[],m=(a,b)=>v.push(vnorm([0,1,2].map(i=>v[a][i]+v[b][i])))-1;for(const[a,b,c]of f){const x=m(a,b),y=m(b,c),z=m(c,a);g.push([a,x,z],[b,y,x],[c,z,y],[x,y,z])}f=g}return{v,f}}

// 中に入れる建物の外がわ。b.v0,b.vn に描く範囲を入れる
function buildShell(){const m=new Mesh();
 for(const G of IN.B){G.v0=m.v.length/12;const W=(x,z)=>rotA(x,z,G.a),px0=t=>t<1?3.6:t<2?3.2:t<3?1.9:9,q3=(s,u0,u1,y0,y1,a0,a1,col,sty,off=.03)=>{if(u0==s.u0)u0-=off;if(u1==s.u1)u1+=off;const c=s.c+off*s.s,p=s.ax?[c,u0]:[u0,c],q=s.ax?[c,u1]:[u1,c],P=W(...p),Q=W(...q),n=rotA(...(s.ax?[s.s,0]:[0,s.s]),G.a);m.quad([P[0],y0,P[1]],[Q[0],y0,Q[1]],[Q[0],y1,Q[1]],[P[0],y1,P[1]],[n[0],0,n[1]],[a0,y0],[a1,y1],col,sty)};
  if(G.man)techShell(G,q3);
  // 窓の表 (b.win) がある建物: 壁に窓とドアの穴をあけて、窓はガラスの板にする。上のふちは b.cap の色
  if(G.b.win||G.b.wn)for(const s of G.shell){const wn=G.b.wn,V9=wn?wn(s):G.b.win(s),col=lin(V9&&V9.c||s.R.c),h=s.y1||s.R.h,wm=V9&&V9.m?V9.m-.45+(h+.95)*.06:G.b.wm||(wn?11:G.b.st);let V=V9;if(!V)continue;if(wn)V=V.filter(w=>!G.doors.some(d=>d.ax==s.ax&&Math.abs(d.c-s.c)<.1&&d.f*3.8<w[3]&&d.f*3.8+2.8>w[2]&&d.u0<w[1]+.1&&d.u1>w[0]-.1));const H=V.slice();for(const d of G.doors)if(d.ax==s.ax&&Math.abs(d.c-s.c)<.1&&d.u>s.u0&&d.u<s.u1&&d.s==s.s&&s.y0<.1+d.f*FH)H.push([d.u0,d.u1,d.f*FH,d.f*FH+(d.o.hh||2.8)]);
   const U=[s.u0,s.u1];for(const q of H)U.push(q[0],q[1]);U.sort((a,b)=>a-b);for(let i=0;i+1<U.length;i++){const a=U[i],b=U[i+1];if(b-a<.005)continue;const m=(a+b)/2,L=H.filter(q=>m>q[0]&&m<q[1]).sort((p,q)=>p[2]-q[2]);let y=s.y0;for(const q of L){if(q[2]>y)q3(s,a,b,y,q[2],a,b,col,wm);y=Math.max(y,q[3])}if(h>y)q3(s,a,b,y,h,a,b,col,wm)}
   for(const w of V)q3(s,w[0],w[1],w[2],w[3],0,1,[.5,.5,.5],10,-.05);if(s.y1||s.R.h==7.6&&s.c==-105.2)continue;q3(s,s.u0,s.u1,h,h+.75,s.u0,s.u1,col,wm);
   if(wn){/* 銀色の窓わく、柱形、1階の黒いふちのひさし */const al=lin(V9.f||'#a9adad'),B=(u,w,d,y0,y1,cc,mt)=>{const e=s.c+s.s*(d/2+.05),p=W(...(s.ax?[e,u]:[u,e]));m.box(p[0],p[1],s.ax?d:w,s.ax?w:d,G.a,y0,y1,cc,mt)};for(const w of V){const c=(w[0]+w[1])/2;for(const u of V9.q&&w[1]-w[0]>2.5?[w[0],(w[0]+c)/2,c,(c+w[1])/2,w[1]]:[w[0],c,w[1]])q3(s,u-.03,u+.03,w[2],w[3],0,1,al,5,.035);for(const y of[w[2]+.02,w[2]+1.15,w[3]-.03])q3(s,w[0],w[1],y-.03,y+.03,0,1,al,5,.035)}
    const L=s.u1-s.u0,k=V9.k||Math.max(1,Math.round(L/3.7));if(L>2.4&&!G.b.wm&&!V9.n){for(let i=0;i<=k;i++){const u=Math.min(s.u1-.2,Math.max(s.u0+.2,s.u0+L*i/k));if(!G.doors.some(d=>d.ax==s.ax&&Math.abs(d.c-s.c)<.1&&u>d.u0-.3&&u<d.u1+.3))B(u,.44,.22,s.y0,h+.75,col,V9.m?wm:11)}for(let f=1;f<s.R.fl;f++)if(f*3.8>s.y0)q3(s,s.u0,s.u1,f*3.8-.04,f*3.8,0,1,col.map(v=>v*(V9.m?.62:.45)),5,.04)}}
   const c=s.c-s.s*.12,p=W(...(s.ax?[c,(s.u0+s.u1)/2]:[(s.u0+s.u1)/2,c])),l=s.u1-s.u0+.1;m.box(p[0],p[1],s.ax?.4:l,s.ax?l:.4,G.a,h+.72,h+.95,lin(G.b.cap||s.R.c).map(v=>v*(V9.m?.42:1)),5,lin(G.b.cap||s.R.c).map(v=>v*(V9.m?.5:1)))}
  if(!G.b.win)for(const s of G.shell){if(G.b.wn&&G.b.wn(s)||G.b.nw&&G.b.nw(s))continue;const st=s.st??(G.b.sf?G.b.sf(s):G.b.st),px=px0(st),L=s.u1-s.u0,k=Math.max(1,Math.round(L/(G.b.bay||px))),A=u=>(u-s.u0)/L*k*px,col=lin(s.R.c),h=s.R.h;const ds=s.y0>0?[]:G.doors.filter(d=>d.ax==s.ax&&Math.abs(d.c-s.c)<.1&&d.u>s.u0&&d.u<s.u1&&d.s==s.s).sort((a,b)=>a.u-b.u);let u=s.u0;
   if(!G.man){for(let i=0;i<ds.length;){const d=ds[i],g=ds.filter(e=>Math.abs(e.u-d.u)<.1).sort((a,b)=>a.f-b.f);i+=g.length;q3(s,u,d.u0,0,h,A(u),A(d.u0),col,st);let y=0;for(const e of g){if(e.f*3.8>y)q3(s,d.u0,d.u1,y,e.f*3.8,A(d.u0),A(d.u1),col,st);y=e.f*3.8+(e.o.hh||2.8)}q3(s,d.u0,d.u1,y,h,A(d.u0),A(d.u1),col,st);u=d.u1}q3(s,u,s.u1,s.y0,h,A(u),A(s.u1),col,st)}
   q3(s,s.u0-.05,s.u1+.05,h,h+.8,0,L,col.map(c=>c*.7),5);if(!(G.man&&(s.ax?s.c==-110.6:s.c==-147.4&&s.s<0&&s.u0>-115||s.c==-130.4)))q3(s,s.u0-.05,s.u1+.05,h-.25,h,0,L,col.map(c=>c*1.1),5,.06)}
  // 1階の外の戸: 外へ開いて、両わきの壁に重なった2枚のガラス戸 (絵だけ。当たりはない)
  if(!G.man)for(const d of G.doors){if(d.f||d.o.np&&!d.o.lv)continue;const w=Math.min(d.w-.05,1.15),B=(u0,u1,y0,y1,e,t,c,mt)=>{const q=d.c+d.s*e,v=(u0+u1)/2,p=W(...(d.ax?[q,v]:[v,q]));m.box(p[0],p[1],d.ax?t:u1-u0,d.ax?u1-u0:t,G.a,y0,y1,c,mt)},K=lin(d.o.lv?'#1f2326':'#4a4f52'),y=(d.o.y||0)+.04;
   for(const s of[-1,1]){const a=d.u+s*(d.w+.04),b=a+s*w,u0=Math.min(a,b),u1=Math.max(a,b);B(u0,u1,y,y+2.3,.15,.05,lin('#3b4a50'),10);for(const u of[u0+.04,u1-.04])B(u-.045,u+.045,y,y+2.34,.15,.08,K,5);for(const[p,q]of[[0,.12],[2.24,2.34]])B(u0,u1,y+p,y+q,.15,.08,K,5);const h=b-s*.16;B(h-.02,h+.02,y+.8,y+1.4,.22,.05,lin('#c9ccca'),5);const j=d.u+s*(d.w-.02);B(j-.05,j+.05,y,y+2.5,.05,.18,K,5)}
   B(d.u-d.w,d.u+d.w,y+2.42,y+2.52,.05,.18,K,5);if(d.o.y)continue}
  if(!G.man)for(const d of G.doors){if(d.o.np)continue;// ひさし
   const c=d.c+d.s*1.3,p=W(...(d.ax?[c,d.u]:[d.u,c])),col=lin(G.b.c);m.box(p[0],p[1],d.ax?2.6:d.w*2+1.6,d.ax?d.w*2+1.6:2.6,G.a,2.95,3.2,col.map(v=>v*.8),5,[.5,.5,.48]);for(const s of[-1,1]){const e=d.c+d.s*2.4,u=d.u+s*(d.w+.55),k=W(...(d.ax?[e,u]:[u,e]));m.box(k[0],k[1],.18,.18,G.a,0,2.95,[.7,.7,.68],5)}}
  G.R.forEach((R,ri)=>{if(R.y0){const q=R.r,P=(x,z)=>{const p=W(x,z);return[p[0],R.y0,p[1]]};m.quad(P(q[0],q[1]),P(q[0],q[3]),P(q[2],q[3]),P(q[2],q[1]),[0,-1,0],[0,0],[1,1],[.36,.34,.30],5)}const q=R.r,roof=lin(R.roof).map(v=>v*1.7),X=q[2]-q[0]>q[3]-q[1],bow=G.b.barrel||(G.b.k=='gym'&&!ri?2.2:G.b.k=='gym'&&ri==3?1.6:0);const P=(x,y,z)=>{const p=W(x,z);return[p[0],y,p[1]]};
   if(bow){const N=10,hh=t=>R.h+bow*(1-(2*t-1)**2);for(let i=0;i<N;i++){const t=i/N,u=(i+1)/N,a=X?mix(q[1],q[3],t):mix(q[0],q[2],t),b=X?mix(q[1],q[3],u):mix(q[0],q[2],u),dy=(hh(u)-hh(t))/(b-a),n0=vnorm(X?[0,1,-dy]:[-dy,1,0]),n=rotA(n0[0],n0[2],G.a),nn=[n[0],n0[1],n[1]];
     if(X){m.quad(P(q[0]-.4,hh(t),a),P(q[2]+.4,hh(t),a),P(q[2]+.4,hh(u),b),P(q[0]-.4,hh(u),b),nn,[0,0],[1,1],roof,4);for(const e of[0,2]){const n=rotA(e-1,0,G.a);m.quad(P(q[e],R.h-.1,a),P(q[e],R.h-.1,b),P(q[e],hh(u),b),P(q[e],hh(t),a),[n[0],0,n[1]],[0,0],[1,1],lin(R.c),5)}}
     else m.quad(P(a,hh(t),q[1]-.4),P(a,hh(t),q[3]+.4),P(b,hh(u),q[3]+.4),P(b,hh(u),q[1]-.4),nn,[0,0],[1,1],roof,4)}}
   else{m.quad(P(q[0],R.h,q[1]),P(q[2],R.h,q[1]),P(q[2],R.h,q[3]),P(q[0],R.h,q[3]),[0,1,0],[0,0],[1,1],roof,4);
    const w=q[2]-q[0],d=q[3]-q[1];let n=G.b.rb?0:Math.min(5,w*d/260|0),g=0;while(n>0&&g++<40){const bw=3+rnd()*5,bd=2.5+rnd()*2.5,x=q[0]+bw/2+1.5+rnd()*Math.max(0,w-bw-3),z=q[1]+bd/2+1.5+rnd()*Math.max(0,d-bd-3);if(w<bw+3||d<bd+3)break;const p=W(x,z);m.box(p[0],p[1],bw,bd,G.a,R.h,R.h+1.4+rnd()*(R.h>14?2.4:1),n%3?[.55,.55,.53]:lin(R.c),5);n--}}});
  G.vn=m.v.length/12-G.v0}
 return m}
function buildSolids(){const m=new Mesh(),foot=[];
 for(let[k,h,c,st,P,rc,,gh]of[...D.b,...D.o]){m.prism(P,0,h,lin(c),st,rc?lin(rc).map(v=>v*1.7):null,h<4?.15:.8);foot.push(P);if(gh===0)continue;if(gh)[h,P]=gh;
  // 屋上の塔屋・機械
  const xs=P.map(p=>p[0]),zs=P.map(p=>p[1]);let A=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];A+=a[0]*b[1]-b[0]*a[1]}A=Math.abs(A/2);if(h<8)continue;
  const ang=Math.atan2(P[1][1]-P[0][1],P[1][0]-P[0][0]);let n=Math.min(9,A/170|0),g=0;while(n>0&&g++<80){const x=mix(Math.min(...xs),Math.max(...xs),rnd()),z=mix(Math.min(...zs),Math.max(...zs),rnd());const w=3+rnd()*6,d=2.5+rnd()*3.5;let ok=true;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])if(!inPoly(x+a*(w/2+2),z+b*(d/2+2),P))ok=false;if(!ok)continue;if(gh){rnd();n--;continue}m.box(x,z,w,d,ang,h,h+1.6+rnd()*(h>20?3.4:1.6),n%3?[.55,.55,.53]:lin(c),n%3?5:3);n--}}
 for(const G of IN.B)for(const P of G.poly)foot.push(P);
 // 自転車置き場と渡りろうかの屋根 (下を通れる)
 for(const[t,h,P]of D.sh){const col=t=='g'?lin('#5f8f86'):[.62,.62,.60];m.prism(P,h,h+.18,col.map(v=>v*.8),5,col.map(v=>v*1.9));let A=0,cx=0,cz=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],k=a[0]*b[1]-b[0]*a[1];A+=k;cx+=(a[0]+b[0])*k;cz+=(a[1]+b[1])*k}cx/=3*A;cz/=3*A;
  for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/6));for(let j=0;j<n;j++){const x=mix(a[0],b[0],j/n),z=mix(a[1],b[1],j/n),d=Math.hypot(cx-x,cz-z)||1;const X=x+(cx-x)/d*.3,Z=z+(cz-z)/d*.3;m.box(X,Z,.1,.1,0,0,h,[.6,.62,.62],5)}
   if(t=='g'&&L>9)for(let u=1.2;u<L-1;u+=.75){if(rnd()<.35)continue;const x=mix(a[0],b[0],u/L),z=mix(a[1],b[1],u/L),d=Math.hypot(cx-x,cz-z)||1,X=x+(cx-x)/d*.75,Z=z+(cz-z)/d*.75;m.box(X,Z,.06,1.1,Math.atan2(b[1]-a[1],b[0]-a[0]),.32,.8,[[.5,.05,.05],[.1,.2,.4],[.7,.7,.7],[.08,.08,.08]][rnd()*4|0],5)}}}
 // 土手 (伊自良川の両岸)
 const lev=(l,off,w,H)=>{for(let i=0;i+1<l.length;i++){const e=[];for(const j of[i,i+1]){const a=l[Math.max(j-1,0)],b=l[Math.min(j+1,l.length-1)];let dx=b[0]-a[0],dz=b[1]-a[1];const L=Math.hypot(dx,dz);const n=[-dz/L,dx/L];e.push([-w/2-9,-w/2,w/2,w/2+9].map((o,q)=>[l[j][0]+n[0]*(o+off),q==1||q==2?H:-.3,l[j][1]+n[1]*(o+off)]))}
   for(let q=0;q<3;q++){const a=e[0][q],b=e[1][q],c=e[1][q+1],d=e[0][q+1];let nn=vnorm(cross(vsub(b,a),vsub(d,a)));if(nn[1]<0)nn=nn.map(x=>-x);m.quad(a,b,c,d,nn,[0,0],[1,1],q==1?[.20,.20,.20]:[.2,.2,.1],q==1?5:6)}}};
 lev(LEVEE,0,7,4.2);lev(IJIRA.filter(p=>p[1]<2400),-46,7,4.2);
 // 高架道路
 for(let i=0;i+1<HWAY.length;i++){const a=HWAY[i],b=HWAY[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),an=Math.atan2(b[1]-a[1],b[0]-a[0]);m.box((a[0]+b[0])/2,(a[1]+b[1])/2,L+4,22,an,10,12.6,[.55,.55,.53],5);for(let k=0;k<L;k+=45){const t=k/L;m.box(mix(a[0],b[0],t),mix(a[1],b[1],t),3,9,an,0,10,[.5,.5,.48],5)}}
 // 南西の橋のらんかん (大学の名前の石は site.js)
 {const a=[-138,269],b=[-157,306],an=Math.atan2(b[1]-a[1],b[0]-a[0]),n=[-Math.sin(an),Math.cos(an)];for(const[s,c]of[[-1,10],[1,5]])m.box((a[0]+b[0])/2+n[0]*s*6.4+Math.cos(an)*c/2,(a[1]+b[1])/2+n[1]*s*6.4+Math.sin(an)*c/2,Math.hypot(b[0]-a[0],b[1]-a[1])+3-c,.5,an,0,1.2,[.72,.70,.64],5)}
 {const v=site().m.v;for(let i=0;i<v.length;i++)m.v.push(v[i])}
 // 岐阜城 (金華山の頂上。遠くても見えるよう大きめ)
 {const X=4080,Z=3300,y=hgt(X,Z)-6,w=[.62,.60,.56],r=[.10,.12,.13];let b=y;for(const[s,h]of[[62,20],[50,16],[36,16],[24,16]]){m.box(X,Z,s,s*.86,.4,b,b+h*.7,w,5);m.box(X,Z,s*1.25,s*1.08,.4,b+h*.7,b+h,r,5);b+=h}}
 return{m,foot}}

const NT=2048,FT=1024,OT=1024;
const FX=[-36.4,86.8];// 噴水(丸い池)のまん中。まわりの石だたみと植えこみは site.js
// deflateをほどく (ブラウザの機能差に左右されないよう自前で)
function inflate(b,n){const o=new Uint8Array(n);let p=0,bit=0,acc=0,q=0;const get=k=>{while(bit<k){acc|=b[p++]<<bit;bit+=8}const v=acc&((1<<k)-1);acc>>>=k;bit-=k;return v};
 const tree=l=>{const c=new Uint16Array(16),of=new Uint16Array(16),s=new Uint16Array(l.length);for(const v of l)c[v]++;c[0]=0;for(let i=1;i<16;i++)of[i]=of[i-1]+c[i-1];l.forEach((v,i)=>{if(v)s[of[v]++]=i});return{c,s}};
 const sym=t=>{let code=0,first=0,idx=0;for(let l=1;l<16;l++){code|=get(1);const c=t.c[l];if(code-c<first)return t.s[idx+code-first];idx+=c;first=(first+c)<<1;code<<=1}throw new Error('inflate')};
 const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LE=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DE=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],CO=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
 let end=0;while(!end){end=get(1);const ty=get(2);if(!ty){acc=0;bit=0;const l=b[p]|b[p+1]<<8;p+=4;o.set(b.subarray(p,p+l),q);q+=l;p+=l;continue}let L,Ds;
  if(ty==1){L=tree(Array.from({length:288},(_,i)=>i<144?8:i<256?9:i<280?7:8));Ds=tree(new Array(30).fill(5))}else{const hl=get(5)+257,hd=get(5)+1,hc=get(4)+4,c=new Array(19).fill(0);for(let i=0;i<hc;i++)c[CO[i]]=get(3);const ct=tree(c),l=[];while(l.length<hl+hd){const s=sym(ct);if(s<16)l.push(s);else{const v=s==16?l[l.length-1]:0;let r=s==16?3+get(2):s==17?3+get(3):11+get(7);while(r--)l.push(v)}}L=tree(l.slice(0,hl));Ds=tree(l.slice(hl))}
  for(;;){let s=sym(L);if(s<256)o[q++]=s;else if(s==256)break;else{s-=257;let len=LB[s]+get(LE[s]);const d=sym(Ds),di=DB[d]+get(DE[d]);while(len--){o[q]=o[q-di];q++}}}}
 return o}
const b64=s=>{const t=atob(s),o=new Uint8Array(t.length);for(let i=0;i<t.length;i++)o[i]=t.charCodeAt(i);return o};
let CLA=null;// 地面の境い目の線。[左の種類, 右の種類, 点の列] (0なし 1舗装 2芝 3林 4赤れんが 5広場 6土 8コンクリート 9コート 10水)
const clsArcs=()=>{if(CLA)return CLA;const b=inflate(b64(CLS.v),CLS.n),a=new Int16Array(b.buffer);CLA=[];for(let i=0;i<a.length;){const k=a[i++];let n=a[i++],x=0,y=0;const P=[];while(n--){x+=a[i++];y+=a[i++];P.push([(x/8-482.515)*.48636-36.8,(y/8-1661.53)*.48636+87.6])}P.open=1;CLA.push([k&15,k>>4,P])}return CLA};
const clsEdge=(...c)=>clsArcs().filter(([l,r])=>c.includes(l)!=c.includes(r)).map(a=>a[2]);
let WOOD=null;const inWood=(x,z)=>{if(!WOOD)fill(WOOD=new Uint8Array(1024*1024),1024,1,0,512,clsEdge(3),255);const i=Math.floor(x+512),j=Math.floor(z+512);return i>=0&&j>=0&&i<1024&&j<1024&&WOOD[j*1024+i]>127};
function buildMaps(foot){const A=new Uint8Array(NT*NT*4),B=new Uint8Array(NT*NT*4),C=new Uint8Array(NT*NT*4),F=new Uint8Array(FT*FT*4),O=new Uint8Array(OT*OT);const H=512,k=(b,c,l,v=255)=>fill(b,NT,4,c,H,l,v);
 for(const r of ROADS)if(r.some(p=>Math.abs(p[0])<700&&Math.abs(p[1])<700)){k(A,0,[band(r,10)]);k(B,2,[band(r,10)]);k(B,1,[band(r,.35)],210)}
 for(const[l,w]of[[IJIRA,37],[SHIN,15]]){k(A,2,[band(l,w)]);k(B,2,[band(l,w)])}
 for(const r of ROADS)k(A,2,[band(r,12)],0);
 // 写真から起こした地面
 {const all=clsEdge(1,2,3,4,5,6,7,8,9,10);for(let c=0;c<4;c++){k(A,c,all,0);k(C,c,all,0);k(B,c,all,c==2?255:0)}
  for(const[t,c,...q]of[[A,0,1],[A,1,2,3],[A,2,10],[A,3,6],[B,0,8],[C,0,4],[C,1,5],[C,2,3],[C,3,9]])k(t,c,clsEdge(...q));
  for(let y=0;y<594;y++)for(let x=1204;x<NT;x++){const q=(y*NT+x)*4;B[q+3]=A[q+3];A[q+3]=0}}
 // 建物の下は草の生えないコンクリート
 {const P=IN.B.flatMap(G=>G.poly);k(A,1,P,0);k(C,2,P,0);k(C,3,P,0);k(B,0,P,255)}
 // 建物のまわりの作りこみの塗り (1舗装 2芝 4赤れんが 5広場 6土 7アスファルト 8コンクリート 9コート 10水)
 for(const[t,P]of site().pt){for(let c=0;c<4;c++){k(A,c,[P],0);k(C,c,[P],0);if(c!=2)k(B,c,[P],0)}k(B,2,[P]);const q={1:[B,0],2:[A,1],4:[C,0],5:[C,1],6:[A,3],7:[A,0],9:[C,3],10:[A,2]}[t];if(q)k(q[0],q[1],[P])}
 // 白線: 車道、横断歩道、駐車ます
 for(const l of D.ln){const Q=curve(l,1);for(let i=0;i+1<Q.length;i++){const a=Q[i],b=Q[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let u=0;u<L;u+=9)k(B,1,[band([[mix(a[0],b[0],u/L),mix(a[1],b[1],u/L)],[mix(a[0],b[0],Math.min(1,(u+5)/L)),mix(a[1],b[1],Math.min(1,(u+5)/L))]],.3)],210)}}
 for(const[x0,z0,x1,z1,w]of D.cw){const L=Math.hypot(x1-x0,z1-z0),d=[(x1-x0)/L,(z1-z0)/L],n=[-d[1]*w/2,d[0]*w/2];for(let u=.4;u<L-.3;u+=1.05){const p=[x0+d[0]*u,z0+d[1]*u];k(B,1,[band([[p[0]-n[0],p[1]-n[1]],[p[0]+n[0],p[1]+n[1]]],.55)],235)}}
 for(const[x0,z0,x1,z1,s]of D.rows){const L=Math.hypot(x1-x0,z1-z0),d=[(x1-x0)/L,(z1-z0)/L],n=[-d[1],d[0]],N=Math.max(1,Math.round(L/2.5));for(const e of s==2?[1,-1]:[s])for(let i=0;i<=N;i++){const p=[x0+(x1-x0)*i/N,z0+(z1-z0)*i/N];k(B,1,[band([p,[p[0]+n[0]*5*e,p[1]+n[1]*5*e]],.32)],200)}if(s==2)k(B,1,[band([[x0,z0],[x1,z1]],.32)],200)}
 // 遠景
 const f=(c,l,v=255)=>fill(F,FT,4,c,5000,l,v);
 {const cell=5000/64;for(let j=0;j<128;j++)for(let i=0;i<128;i++){const x=-5000+(i+.5)*cell,z=-5000+(j+.5)*cell;if(TOWN(x,z)>.32&&!(Math.abs(x)<330&&Math.abs(z)<560))f(2,[[[x-cell/2,z-cell/2],[x+cell/2,z-cell/2],[x+cell/2,z+cell/2],[x-cell/2,z+cell/2]]],150+rnd()*90)}}
 for(const r of ROADS)f(0,[band(r,11)]);f(0,[band(HWAY,10)],90);f(1,[band(IJIRA,37)]);f(1,[band(SHIN,17)]);f(1,[band(NAGARA,170)]);
 // 接地影
 const t=new Uint8Array(OT*OT);fill(t,OT,1,0,H,[],0);for(const p of foot)fill(t,OT,1,0,H,[p],255);let s=Float32Array.from(t),d=new Float32Array(OT*OT);
 for(let q=0;q<3;q++)for(const[a,b]of[[1,OT],[OT,1]]){const R=5;for(let j=0;j<OT;j++){let sum=0;for(let i=-R;i<=R;i++)sum+=s[j*b+clamp(i,0,OT-1)*a];for(let i=0;i<OT;i++){d[j*b+i*a]=sum/(2*R+1);sum+=s[j*b+Math.min(i+R+1,OT-1)*a]-s[j*b+Math.max(i-R,0)*a]}}[s,d]=[d,s]}
 for(let i=0;i<s.length;i++)O[i]=Math.min(255,s[i]*1.5);return{A,B,C,F,O,raw:t}}

// 木: 航空写真で見える樹冠の位置と大きさ
function plant(){const T=[],near=new Map();
 const put=(x,z,h,kind,col,gap)=>{const g=6,ci=Math.floor(x/g),cj=Math.floor(z/g);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const q of near.get((ci+a)+','+(cj+b))||[])if(Math.hypot(q[0]-x,q[1]-z)<gap)return false;const k=ci+','+cj;if(!near.has(k))near.set(k,[]);near.get(k).push([x,z]);T.push([x,0,z,h,...col,kind]);return true};
 const ever=[.056,.070,.036],zelk=0,gink=0,olive=[.080,.088,.044];
 const spec=(x,z)=>{const n=vn(x/70+9,z/70),r=rnd();const j=()=>.85+.3*rnd();const c=n<.42?(r<.8?ever:olive):n<.66?(r<.34?zelk:r<.8?ever:olive):(r<.42?gink:r<.82?ever:olive);/* 12月の動画に合わせた: 常緑と、葉の落ちた木 (0) */return c&&c.map(v=>v*j())};
 const t=b64(TREEZ);for(let i=0;i+4<t.length;i+=5){const x=(t[i]|t[i+1]<<8)/50-300,z=(t[i+2]|t[i+3]<<8)/50-760,q=t[i+4],ty=q>=160?2:q>=100?3:0,r=(ty==2?q-160:ty?q-100:q)/20;if(Math.hypot(x-START[0],z-START[1])<4||Math.hypot(x-FX[0],z-FX[1])<17)continue;
  if(IN.B.some(G=>x>G.bb[0]-3&&x<G.bb[2]+3&&z>G.bb[1]-3&&z<G.bb[3]+3&&(G.poly.some(P=>inPoly(x,z,P)||segD(x,z,[...P,P[0]])<.9)||G.doors.some(d=>{const u=(x-d.p[0])*d.n[0]+(z-d.p[1])*d.n[1],v=(x-d.p[0])*-d.n[1]+(z-d.p[1])*d.n[0];return u>-1&&u<8&&Math.abs(v)<2.8}))))continue;
  // 航空写真の影と色から: 影のない小さいものは丸く刈った低木、緑でないものは葉の落ちた木
  const wd=inWood(x,z);if(ty==3&&!wd){const j=.8+.4*rnd();put(x,z,.75+.33*r*(.85+.3*rnd()),3,[.085*j,.125*j,.035*j],1);continue}if(ty==2){const j=.8+.3*rnd();put(x,z,5+1.9*r,2,[.17*j,.125*j,.09*j],1);continue}
  const con=wd&&rnd()<.16;{const eq=rotA(x,z,10.07*Math.PI/180),/* 動画の道ぞいの大きな欅と桜 */bz=eq[0]>-87&&eq[0]<-62&&eq[1]>-203&&eq[1]<-117||eq[0]>-160&&eq[0]<-142&&eq[1]>-186&&eq[1]<-122||eq[0]>-83&&eq[0]<-77&&eq[1]>3&&eq[1]<58||eq[0]>-150&&eq[0]<-80&&eq[1]>-2&&eq[1]<92,wz=bz&&eq[1]>0&&eq[0]<-83,c=bz&&(eq[0]>-100&&!wz||rnd()<(wz?.86:.78))?null:con?[.064,.080,.032]:spec(x,z),j=.8+.3*rnd();c?put(x,z,(con?6:4)+2.3*r*(.9+.2*rnd()),con?1:0,c,1):put(x,z,(wz?9.5:bz?7:5)+2.1*r,2,[.17*j,.125*j,.09*j],1)}}
 // 川沿いと外の木
 for(let i=0;i<620;i++){const a=rnd()*6.28,r=360+rnd()*rnd()*2300,x=Math.cos(a)*r,z=Math.sin(a)*r;if(inR(x,z,6)||segD(x,z,IJIRA)<60||segD(x,z,LEVEE)<30||segD(x,z,SHIN)<16||ROADS.some(l=>segD(x,z,l)<14)||hgt(x,z)>0||D.o.some(b=>inPoly(x,z,b[4])||segD(x,z,[...b[4],b[4][0]])<5))continue;{const c=rnd()<.45?null:spec(x,z);put(x,z,5+rnd()*rnd()*9,c?(rnd()<.2?1:0):2,c||[.17,.125,.09],5)}}
 const E=site();return T.filter(t=>!E.nt.some(P=>inPoly(t[0],t[2],P))).concat(E.tr)}
function houses(){const H=[],roof=[[.10,.11,.12],[.13,.09,.07],[.16,.17,.18],[.07,.09,.12],[.22,.12,.08],[.12,.13,.12]];const near=new Map();let n=0;
 for(let i=0;i<52000&&n<2600;i++){const a=rnd()*6.283,r=300+Math.pow(rnd(),1.4)*3900,x=Math.cos(a)*r,z=Math.sin(a)*r;if(TOWN(x,z)<.30&&rnd()<.985)continue;if(inR(x,z,14)||x<-255&&x>-425&&z>-470&&z<-40||x>300&&x<620&&Math.abs(z)<560)continue;
  if(segD(x,z,IJIRA)<78||segD(x,z,LEVEE)<34||segD(x,z,SHIN)<18||ROADS.some(l=>segD(x,z,l)<17)||segD(x,z,HWAY)<26||segD(x,z,NAGARA)<130||hgt(x,z)>-3)continue;const g=16,ci=Math.floor(x/g),cj=Math.floor(z/g);let bad=false;for(let p=-1;p<2;p++)for(let q=-1;q<2;q++)for(const o of near.get((ci+p)+','+(cj+q))||[])if(Math.hypot(o[0]-x,o[1]-z)<14.5)bad=true;if(bad)continue;const k=ci+','+cj;if(!near.has(k))near.set(k,[]);near.get(k).push([x,z]);
  const big=rnd()<.045+.13*ss(1400,3200,x+z*.5);H.push([x,0,z,.17+(rnd()<.5?0:Math.PI/2)+(rnd()-.5)*.12,big?22+rnd()*16:8+rnd()*4,big?9+rnd()*(x>900?20:4):6.4+rnd()*1.8,big?14+rnd()*8:6.5+rnd()*2.5,0,...(big?[.34,.40,.42]:roof[rnd()*6|0])]);n++}
 return H}
function cars(){const C=[],col=[[.75,.75,.74],[.75,.75,.74],[.08,.08,.09],[.35,.36,.38],[.45,.05,.04],[.06,.14,.34],[.55,.57,.60],[.62,.56,.45]];col[4]=[.70,.70,.68];col[5]=[.045,.06,.11];col[7]=[.30,.19,.15];
 for(const[x0,z0,x1,z1,s,p]of D.rows){const L=Math.hypot(x1-x0,z1-z0),d=[(x1-x0)/L,(z1-z0)/L],n=[-d[1],d[0]],N=Math.max(1,Math.round(L/2.5));for(const e of s==2?[1,-1]:[s])for(let i=0;i<N;i++){if(rnd()>p)continue;const t=(i+.5)/N,x=mix(x0,x1,t)+n[0]*2.55*e,z=mix(z0,z1,t)+n[1]*2.55*e;C.push([x,.02,z,Math.atan2(-n[1],n[0])+(rnd()<.5?0:Math.PI)+(rnd()-.5)*.04,4.3,1.5,1.75,1,...col[rnd()*8|0]])}}
 for(let i=0;i<40;i++){const t=i/40;C.push([-424+(i%2?0:6),.1,mix(-470,230,t)+rnd()*12,Math.PI/2+(i%2?0:Math.PI),4.3,1.5,1.75,1,...col[rnd()*8|0]])}
 // 建物の中に入りこんだ車はのぞく
 return C.filter(c=>!IN.B.some(G=>{const p=rotA(c[0],c[2],-G.a);return G.R.some(({r})=>p[0]>r[0]-1.6&&p[0]<r[2]+1.6&&p[1]>r[1]-1.6&&p[1]<r[3]+1.6)})).map(c=>{const h=Math.abs(Math.sin(c[0]*12.9+c[2]*7.3)*437.5)%1;if(h<.42){c[4]=3.6;c[5]=1.76;c[6]=1.58}else if(h>.9)c[8]=c[8]>.7?.33:c[8];return c})}
