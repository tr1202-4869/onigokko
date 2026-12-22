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
function fill(buf,N,st,ch,half,loops,val){const S=4,k=N/(2*half),row=new Float32Array(N+1);const ed=[];let y0=N,y1=0;
 for(const l of loops)for(let i=0;i<l.length;i++){const a=l[i],b=l[(i+1)%l.length];let ax=(a[0]+half)*k,ay=(a[1]+half)*k,bx=(b[0]+half)*k,by=(b[1]+half)*k;if(ay==by)continue;if(ay>by)[ax,ay,bx,by]=[bx,by,ax,ay];ed.push([ay,by,ax,(bx-ax)/(by-ay)]);y0=Math.min(y0,ay);y1=Math.max(y1,by)}
 y0=Math.max(0,Math.floor(y0));y1=Math.min(N-1,Math.floor(y1));ed.sort((a,b)=>a[0]-b[0]);let act=[],ei=0;const xs=[];
 for(let y=y0;y<=y1;y++){row.fill(0);let any=false,lo=N,hi=0;while(ei<ed.length&&ed[ei][0]<y+1)act.push(ed[ei++]);act=act.filter(e=>e[1]>y);
  for(let s=0;s<S;s++){const sy=y+(s+.5)/S;xs.length=0;for(const e of act)if(e[0]<=sy&&e[1]>sy)xs.push(e[2]+(sy-e[0])*e[3]);xs.sort((a,b)=>a-b);
   for(let i=0;i+1<xs.length;i+=2){const a=clamp(xs[i],0,N),b=clamp(xs[i+1],0,N);if(b<=a)continue;any=true;const ia=a|0,ib=b|0;lo=Math.min(lo,ia);hi=Math.max(hi,ib);if(ia==ib)row[ia]+=(b-a)/S;else{row[ia]+=(ia+1-a)/S;for(let x=ia+1;x<ib;x++)row[x]+=1/S;if(ib<N)row[ib]+=(b-ib)/S}}}
  if(any)for(let x=lo;x<=Math.min(hi,N-1);x++){const c=Math.min(row[x],1);if(c>0){const i=(y*N+x)*st+ch;buf[i]=buf[i]*(1-c)+val*c}}}}
const un=l=>{const o=[];for(let i=0;i<l.length;i+=2)o.push([l[i]/2,l[i+1]/2]);return o};
const M=l=>l.map(p=>MX(p[0],p[1]));

// ---------- 地形データ ----------
const WIND=[Math.SQRT1_2,Math.SQRT1_2]; // 北西 -> 南東 (冬の主風向)
const CAMPUS=[M([[34,14],[355,14],[402,40],[900,40],[960,130],[990,220],[992,420],[985,520],[1002,590],[1080,900],[1172,1130],[1242,1335],[1220,1442],[1112,1412],[1125,1352],[738,1285],[708,1400],[708,1464],[674,1464],[674,1390],[630,1290],[520,1185],[440,1120],[388,985],[374,900],[374,658],[34,658]])];
const LEVEE=curve([[-60,-3200],[40,-2300],[-40,-1500],[60,-900],[150,-640],...M([[925,41],[985,150],[1012,280],[1000,430],[1003,540],[1035,660],[1080,810],[1132,965],[1187,1130],[1240,1300]]),[470,470],[560,760],[620,1200],[560,1700],[480,2300]],8);
const IJIRA=curve([[60,-3200],[150,-2300],[60,-1500],[140,-900],[215,-640],...M([[1000,41],[1042,130],[1062,260],[1055,430],[1060,540],[1095,680],[1140,830],[1185,970],[1235,1130],[1285,1300]]),[520,470],[615,760],[675,1200],[615,1700],[535,2300],[300,3000],[-500,3700]],8);
const SHIN=curve([[-3000,-560],[-1500,-470],[-700,-482],[-420,-479],[-230,-478],[-192,-460],[-181,-420],[-181,60],[-178,190],[-140,265],[-50,350],[10,420],[25,520],[60,760],[260,1300],[600,1500]],4);
const NAGARA=curve([[5000,1500],[3900,1900],[2900,2700],[1700,3300],[600,3500],[-600,3900],[-1500,4500],[-1900,5200]],6);
const ROADS=[[[-421,-3500],[-421,-480],[-421,240],[-440,900],[-520,2000],[-480,5000]],[[-128,262],[-190,372],[-330,650],[-430,1000]],[[-3500,60],[-1600,-20],[-421,-54]],[[-421,233],[-181,346],[300,560],[900,720],[2600,900],[5000,1000]],[[-421,233],[-1500,-120],[-4000,-300]],[[-5000,1500],[-1500,1250],[-430,1000],[620,1240],[2400,1500],[5000,1400]],[[900,-2600],[820,-300],[900,720],[1100,2200],[1400,5000]],[[-1500,-4000],[-1450,1250],[-1700,5000]]].map(l=>curve(l,4));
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
  for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.1)continue;const n=[(b[1]-a[1])/L,0,-(b[0]-a[0])/L];const px=style<1?3.6:style<2?3.2:style<3?1.9:9,k=Math.max(1,Math.round(L/px));
   this.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],n,[0,y0],[k*px,y1],col,style);if(par)this.quad([a[0],y1,a[1]],[b[0],y1,b[1]],[b[0],y1+par,b[1]],[a[0],y1+par,a[1]],n,[0,0],[L,par],col.map(c=>c*.6),5)}
  for(const t of ear(P))for(const i of t)this.vert([P[i][0],y1,P[i][1]],[0,1,0],[0,0],roof||[.42,.42,.41],4)}
 box(cx,cz,w,d,a,y0,y1,col,style,roof){const c=Math.cos(a),s=Math.sin(a);this.prism([[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([x,z])=>[cx+x*c-z*s,cz+x*s+z*c]),y0,y1,col,style,roof)}}
function ear(P){const n=P.length,id=[...P.keys()],o=[];let g=0;const cr2=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 while(id.length>3&&g++<900){let ok=false;for(let i=0;i<id.length;i++){const a=id[(i+id.length-1)%id.length],b=id[i],c=id[(i+1)%id.length];if(cr2(P[a],P[b],P[c])<=1e-6)continue;let bad=false;for(const k of id)if(k!=a&&k!=b&&k!=c&&cr2(P[a],P[b],P[k])>=0&&cr2(P[b],P[c],P[k])>=0&&cr2(P[c],P[a],P[k])>=0){bad=true;break}if(bad)continue;o.push([a,b,c]);id.splice(i,1);ok=true;break}if(!ok)id.splice(0,1)}
 if(id.length==3)o.push(id);return o}
function ico(sub){const t=1.618;let v=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(vnorm),f=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
 for(let s=0;s<sub;s++){const g=[],m=(a,b)=>v.push(vnorm([0,1,2].map(i=>v[a][i]+v[b][i])))-1;for(const[a,b,c]of f){const x=m(a,b),y=m(b,c),z=m(c,a);g.push([a,x,z],[b,y,x],[c,z,y],[x,y,z])}f=g}return{v,f}}

function buildSolids(){const m=new Mesh(),foot=[];
 for(const[k,h,c,st,P]of D.b){m.prism(P,0,h,lin(c),st,k=='gym'||k=='hall'?[.36,.42,.44]:k=='tech'?[.42,.40,.36]:null,.9);foot.push(P);
  // 屋上の塔屋・機械
  const xs=P.map(p=>p[0]),zs=P.map(p=>p[1]);let A=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];A+=a[0]*b[1]-b[0]*a[1]}A=Math.abs(A/2);if(k=='gym'||k=='hall')continue;
  const ang=Math.atan2(P[1][1]-P[0][1],P[1][0]-P[0][0]);let n=Math.min(9,A/170|0),g=0;while(n>0&&g++<80){const x=mix(Math.min(...xs),Math.max(...xs),rnd()),z=mix(Math.min(...zs),Math.max(...zs),rnd());const w=3+rnd()*6,d=2.5+rnd()*3.5;let ok=true;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])if(!inPoly(x+a*(w/2+2),z+b*(d/2+2),P))ok=false;if(!ok)continue;m.box(x,z,w,d,ang,h,h+1.6+rnd()*(h>20?3.4:1.6),n%3?[.55,.55,.53]:lin(c),n%3?5:3);n--}}
 for(const[h,P]of D.s){const c=[lin('#e4dfd3'),lin('#cfd4d6'),lin('#d8cbb4'),lin('#bfc7c4')][rnd()*4|0];m.prism(P,0,h+rnd()*2,c,h<5?2:rnd()<.5?0:1,rnd()<.4?[.30,.36,.38]:null,h<5?0:.5);foot.push(P)}
 // 土手 (伊自良川の両岸)
 const lev=(l,off,w,H)=>{for(let i=0;i+1<l.length;i++){const e=[];for(const j of[i,i+1]){const a=l[Math.max(j-1,0)],b=l[Math.min(j+1,l.length-1)];let dx=b[0]-a[0],dz=b[1]-a[1];const L=Math.hypot(dx,dz);const n=[-dz/L,dx/L];e.push([-w/2-9,-w/2,w/2,w/2+9].map((o,q)=>[l[j][0]+n[0]*(o+off),q==1||q==2?H:-.3,l[j][1]+n[1]*(o+off)]))}
   for(let q=0;q<3;q++){const a=e[0][q],b=e[1][q],c=e[1][q+1],d=e[0][q+1];let nn=vnorm(cross(vsub(b,a),vsub(d,a)));if(nn[1]<0)nn=nn.map(x=>-x);m.quad(a,b,c,d,nn,[0,0],[1,1],q==1?[.20,.20,.20]:[.2,.2,.1],q==1?5:6)}}};
 lev(LEVEE,0,7,4.2);lev(IJIRA.filter(p=>p[1]<2400),-46,7,4.2);
 // 高架道路
 for(let i=0;i+1<HWAY.length;i++){const a=HWAY[i],b=HWAY[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),an=Math.atan2(b[1]-a[1],b[0]-a[0]);m.box((a[0]+b[0])/2,(a[1]+b[1])/2,L+4,22,an,10,12.6,[.55,.55,.53],5);for(let k=0;k<L;k+=45){const t=k/L;m.box(mix(a[0],b[0],t),mix(a[1],b[1],t),3,9,an,0,10,[.5,.5,.48],5)}}
 // 橋の欄干
 for(const[x,y,w,a]of[[388,330,36,0],[388,655,36,0]]){const[X,Z]=MX(x,y);for(const s of[-1,1])m.box(X,Z+s*5.2,w*.7+4,.6,a,0,1.3,[.7,.68,.62],5)}
 {const[X,Z]=MX(462,1106),a=Math.atan2(-1.9,1);for(const s of[-1,1])m.box(X-Math.sin(a)*s*10,Z+Math.cos(a)*s*10,40,.7,a,0,1.4,[.72,.70,.64],5)}
 // 噴水と正門の門柱
 {const[X,Z]=MX(597,856);const r=[];for(let i=0;i<14;i++)r.push([X+8*Math.cos(i*Math.PI/7),Z+8*Math.sin(i*Math.PI/7)]);m.prism(r,0,.8,[.42,.40,.37],5,[.10,.42,.56]);m.box(X,Z,1.6,1.6,0,.8,4.4,[.75,.73,.68],5);
  const[g,q]=MX(415,1180);m.box(g-11,q-4,5,1.2,-.5,0,2.4,[.42,.22,.15],5);m.box(g+13,q+6,3,1.2,-.5,0,2.4,[.42,.22,.15],5)}
 // 岐阜城 (金華山の頂上。遠くても見えるよう大きめ)
 {const X=4080,Z=3300,y=hgt(X,Z)-6,w=[.62,.60,.56],r=[.10,.12,.13];let b=y;for(const[s,h]of[[62,20],[50,16],[36,16],[24,16]]){m.box(X,Z,s,s*.86,.4,b,b+h*.7,w,5);m.box(X,Z,s*1.25,s*1.08,.4,b+h*.7,b+h,r,5);b+=h}}
 return{m,foot}}

const NT=2048,FT=1024,OT=1024;
function buildMaps(foot){const A=new Uint8Array(NT*NT*4),B=new Uint8Array(NT*NT*4),F=new Uint8Array(FT*FT*4),O=new Uint8Array(OT*OT);const H=512,k=(b,c,l,v=255)=>fill(b,NT,4,c,H,l,v);
 k(A,1,D.green.map(un));k(A,3,D.track.map(un));k(A,0,D.road.map(un));k(A,2,D.water.map(un));k(B,0,D.path.map(un));k(B,2,CAMPUS);
 for(const r of ROADS)if(r.some(p=>Math.abs(p[0])<700&&Math.abs(p[1])<700)){k(A,0,[band(r,10)]);k(B,2,[band(r,10)]);k(B,1,[band(r,.35)],210)}
 for(const[l,w]of[[IJIRA,37],[SHIN,19]]){k(A,2,[band(l,w)]);k(B,2,[band(l,w)])}
 k(A,2,D.road.map(un),0);for(const r of ROADS)k(A,2,[band(r,12)],0);
 // 農場
 for(const r of[[[770,196],[897,196],[897,410],[838,410],[838,585],[770,560]],[[845,505],[985,520],[990,585],[845,585]],[[760,1230],[1055,1195],[1125,1340],[740,1284]],[[1062,1195],[1175,1190],[1238,1335],[1130,1348]],[[848,1010],[945,985],[985,1130],[885,1170]]])k(B,3,[M(r)]);
 // 競技場の線
 const L=(a,b,w=.45)=>k(B,1,[band([MX(...a),MX(...b)],w)],235),R=(x0,y0,x1,y1)=>{L([x0,y0],[x1,y0]);L([x1,y0],[x1,y1]);L([x1,y1],[x0,y1]);L([x0,y1],[x0,y0])};
 const oval=(cx,cy,r,h)=>{const o=[];for(let i=0;i<=24;i++){const a=Math.PI+Math.PI*i/24;o.push(MX(cx+r*Math.cos(a),cy-h+r*Math.sin(a)))}for(let i=0;i<=24;i++){const a=Math.PI*i/24;o.push(MX(cx+r*Math.cos(a),cy+h+r*Math.sin(a)))}return o};
 k(A,1,[oval(691,247,25,40)]);k(A,3,[oval(691,247,25,40)],0);for(let i=0;i<7;i++)k(B,1,[oval(691,247,26+i*1.75,40),oval(691,247,26.45+i*1.75,40)],200);
 R(441,53,502,147);L([441,100],[502,100]);R(458,53,486,62);R(458,138,486,147);R(546,72,605,170);for(const y of[96,121,146])L([546,y],[605,y]);
 for(let r=0;r<2;r++)for(let i=0;i<6;i++){const x=444+i*18,y=250+r*37;R(x,y,x+12,y+25);L([x,y+12.5],[x+12,y+12.5])}
 for(let i=0;i<3;i++){R(442+i*20,165,457+i*20,193);R(442+i*20,203,457+i*20,222)}
 // 遠景
 const f=(c,l,v=255)=>fill(F,FT,4,c,5000,l,v);
 {const cell=5000/64;for(let j=0;j<128;j++)for(let i=0;i<128;i++){const x=-5000+(i+.5)*cell,z=-5000+(j+.5)*cell;if(TOWN(x,z)>.32&&!(Math.abs(x)<560&&Math.abs(z)<620))f(2,[[[x-cell/2,z-cell/2],[x+cell/2,z-cell/2],[x+cell/2,z+cell/2],[x-cell/2,z+cell/2]]],150+rnd()*90)}}
 for(const r of ROADS)f(0,[band(r,11)]);f(0,[band(HWAY,10)],90);f(1,[band(IJIRA,37)]);f(1,[band(SHIN,19)]);f(1,[band(NAGARA,170)]);
 // 接地影
 const t=new Uint8Array(OT*OT);fill(t,OT,1,0,H,[],0);for(const p of foot)fill(t,OT,1,0,H,[p],255);let s=Float32Array.from(t),d=new Float32Array(OT*OT);
 for(let q=0;q<3;q++)for(const[a,b]of[[1,OT],[OT,1]]){const R=5;for(let j=0;j<OT;j++){let sum=0;for(let i=-R;i<=R;i++)sum+=s[j*b+clamp(i,0,OT-1)*a];for(let i=0;i<OT;i++){d[j*b+i*a]=sum/(2*R+1);sum+=s[j*b+Math.min(i+R+1,OT-1)*a]-s[j*b+Math.max(i-R,0)*a]}}[s,d]=[d,s]}
 for(let i=0;i<s.length;i++)O[i]=Math.min(255,s[i]*1.5);return{A,B,F,O,raw:t}}

function plant(maps){const T=[],A=maps.A,B=maps.B,at=(b,x,z,c)=>{const i=(x+512)/1024*NT|0,j=(z+512)/1024*NT|0;return i<0||j<0||i>=NT||j>=NT?0:b[(j*NT+i)*4+c]},bl=(x,z)=>{for(const[a,b]of[[0,0],[3,0],[-3,0],[0,3],[0,-3]]){const i=(x+a+512)|0,j=(z+b+512)|0;if(maps.raw[j*OT+i]>60)return true}return false};
 const sport=[M([[424,46],[758,46],[758,322],[424,322]])][0],near=new Map();
 const put=(x,z,h,kind,col,gap)=>{const g=6,ci=Math.floor(x/g),cj=Math.floor(z/g);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(const q of near.get((ci+a)+','+(cj+b))||[])if(Math.hypot(q[0]-x,q[1]-z)<gap)return false;const k=ci+','+cj;if(!near.has(k))near.set(k,[]);near.get(k).push([x,z]);T.push([x,0,z,h,...col,kind]);return true};
 const ever=[.050,.090,.030],zelk=[.27,.105,.035],gink=[.56,.34,.035],olive=[.13,.125,.04];
 const spec=(x,z)=>{const n=vn(x/70+9,z/70),r=rnd();const j=()=>.85+.3*rnd();const c=n<.42?(r<.8?ever:olive):n<.66?(r<.45?zelk:r<.8?ever:olive):(r<.42?gink:r<.8?ever:zelk);return c.map(v=>v*j())};
 const ok=(x,z)=>at(A,x,z,1)>200&&at(B,x,z,3)<40&&at(A,x,z,0)<20&&at(A,x,z,2)<20&&!bl(x,z)&&!inPoly(x,z,sport);
 // 道沿い
 for(const r of D.road){const l=un(r);let acc=0;for(let i=0;i<l.length;i++){const a=l[i],b=l[(i+1)%l.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);while(acc<L){const t=acc/L,x=mix(a[0],b[0],t),z=mix(a[1],b[1],t),nx=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L;for(const s of[3.2,-3.2]){const X=x+nx*s,Z=z+nz*s;if(ok(X,Z)&&rnd()<.72)put(X,Z,8+rnd()*5,0,spec(X,Z),5)}acc+=8.5}acc-=L}}
 // 中央通りの並木
 for(let t=.12;t<1;t+=.055)for(const s of[-1,1]){const p=MX(mix(470,578,t),mix(1090,880,t));const X=p[0]+s*12*.9,Z=p[1]+s*12*.45;if(!bl(X,Z)&&at(A,X,Z,0)<90)put(X,Z,11+rnd()*3,0,gink.map(v=>v*(.85+.3*rnd())),4)}
 // 林と点在する木
 const pond=M([[885,190],[990,190],[994,450],[985,515],[900,515],[905,420]]);
 for(let i=0;i<15000&&T.length<2300;i++){const x=mix(-450,412,rnd()),z=mix(-480,500,rnd());if(!ok(x,z))continue;const inP=inPoly(x,z,pond),n=vn(x/42+3,z/42+8);if(!inP&&n<.52-.25*rnd()&&rnd()<.93)continue;if(inP&&rnd()<.45)continue;const con=n>.75&&rnd()<.5;put(x,z,con?13+rnd()*6:7+rnd()*7,con?1:0,con?[.05,.09,.03]:spec(x,z),inP?5:5.6)}
 // 川沿いと外の木
 for(let i=0;i<520;i++){const a=rnd()*6.28,r=560+rnd()*rnd()*2200,x=Math.cos(a)*r,z=Math.sin(a)*r;if(segD(x,z,IJIRA)<60||segD(x,z,LEVEE)<30||segD(x,z,SHIN)<22||ROADS.some(l=>segD(x,z,l)<14)||hgt(x,z)>0||inPoly(x,z,CAMPUS[0]))continue;put(x,z,6+rnd()*6,rnd()<.2?1:0,spec(x,z),5)}
 return T}
function houses(){const H=[],roof=[[.10,.11,.12],[.13,.09,.07],[.16,.17,.18],[.07,.09,.12],[.22,.12,.08],[.12,.13,.12]];const near=new Map();let n=0;
 for(let i=0;i<52000&&n<2600;i++){const a=rnd()*6.283,r=520+Math.pow(rnd(),1.4)*3900,x=Math.cos(a)*r,z=Math.sin(a)*r;if(TOWN(x,z)<.30&&rnd()<.985)continue;if(inPoly(x,z,CAMPUS[0])||x>-440&&x<-170&&z>-60&&z<330&&rnd()<.6)continue;if(Math.abs(x)<520&&z>-540&&z<330&&x>-420)continue;
  if(segD(x,z,IJIRA)<78||segD(x,z,LEVEE)<34||segD(x,z,SHIN)<24||ROADS.some(l=>segD(x,z,l)<17)||segD(x,z,HWAY)<26||segD(x,z,NAGARA)<130||hgt(x,z)>-3)continue;const g=16,ci=Math.floor(x/g),cj=Math.floor(z/g);let bad=false;for(let p=-1;p<2;p++)for(let q=-1;q<2;q++)for(const o of near.get((ci+p)+','+(cj+q))||[])if(Math.hypot(o[0]-x,o[1]-z)<14.5)bad=true;if(bad)continue;const k=ci+','+cj;if(!near.has(k))near.set(k,[]);near.get(k).push([x,z]);
  const big=rnd()<.045+.13*ss(1400,3200,x+z*.5);H.push([x,0,z,.17+(rnd()<.5?0:Math.PI/2)+(rnd()-.5)*.12,big?22+rnd()*16:8+rnd()*4,big?9+rnd()*(x>900?20:4):6.4+rnd()*1.8,big?14+rnd()*8:6.5+rnd()*2.5,0,...(big?[.34,.40,.42]:roof[rnd()*6|0])]);n++}
 return H}
function cars(maps){const C=[],col=[[.75,.75,.74],[.75,.75,.74],[.08,.08,.09],[.35,.36,.38],[.45,.05,.04],[.06,.14,.34],[.55,.57,.60],[.62,.56,.45]];const free=(x,z)=>{for(const[a,b]of[[0,0],[2.6,0],[-2.6,0],[0,2.6],[0,-2.6]]){const i=(x+a+512)/1024*NT|0,j=(z+b+512)/1024*NT|0;if(maps.A[(j*NT+i)*4]<235)return false}const i=(x+512)|0,j=(z+512)|0;return maps.raw[j*OT+i]<30};
 const lot=(x0,y0,x1,y1,a,p)=>{const o=MX(x0,y0),c=Math.cos(a),s=Math.sin(a),w=(x1-x0)*.695,h=(y1-y0)*.695;let r=0;for(let v=3;v<h;v+=(r++%2?5.4:9.2))for(let u=2;u<w;u+=2.7){const x=o[0]+u*c-v*s,z=o[1]+u*s+v*c;if(rnd()<p&&free(x,z))C.push([x,.1,z,-a+(rnd()<.5?0:Math.PI)+Math.PI/2+(rnd()-.5)*.04,4.3,1.5,1.75,1,...col[rnd()*8|0]])}};
 lot(604,990,744,1095,-.17,.62);lot(545,1130,728,1205,-.17,.5);lot(64,70,218,155,0,.75);lot(1000,650,1080,925,.0,.5);lot(427,812,470,968,0,.55);lot(528,345,600,408,-.16,.6);lot(88,458,172,528,0,.6);lot(78,556,168,630,0,.55);lot(262,556,358,640,0,.5);
 for(let i=0;i<40;i++){const t=i/40;C.push([-424+(i%2?0:6),.1,mix(-470,230,t)+rnd()*12,Math.PI/2+(i%2?0:Math.PI),4.3,1.5,1.75,1,...col[rnd()*8|0]])}
 return C}
