// ---------- 部屋のリンクのQRコード ----------
// 英数字と記号のURL用 (106文字まで。誤り訂正M)。長すぎるときは null
function qrCode(str){const by=[...new TextEncoder().encode(str)],T=[[16,10,1],[28,16,1],[44,26,1],[64,18,2],[86,24,2],[108,16,4]],v=T.findIndex(t=>t[0]-2>=by.length)+1;if(!v)return null;const[N,E,B]=T[v-1],n=17+4*v;
 const bits=[],w=(x,l)=>{for(let i=l-1;i>=0;i--)bits.push(x>>i&1)};w(4,4);w(by.length,8);for(const b of by)w(b,8);w(0,Math.min(4,N*8-bits.length));while(bits.length%8)bits.push(0);const da=[];for(let i=0;i<bits.length;i+=8)da.push(parseInt(bits.slice(i,i+8).join(''),2));for(let k=0;da.length<N;k++)da.push(k%2?17:236);
 // 誤り訂正 (リード・ソロモン)
 const ex=[],lg=[];for(let i=0,x=1;i<255;i++){ex[i]=x;lg[x]=i;x=x<<1^(x>127?285:0)}const mul=(a,b)=>a&&b?ex[(lg[a]+lg[b])%255]:0;let g=[1];for(let i=0;i<E;i++){const h=[...g,0];for(let j=0;j<g.length;j++)h[j+1]^=mul(g[j],ex[i]);g=h}
 const L=N/B,bl=[],ec=[];for(let b=0;b<B;b++){const d=da.slice(b*L,b*L+L),r=[...d,...Array(E).fill(0)];for(let i=0;i<L;i++){const f=r[i];if(f)for(let j=0;j<g.length;j++)r[i+j]^=mul(g[j],f)}bl.push(d);ec.push(r.slice(L))}
 const out=[];for(let i=0;i<L;i++)for(const d of bl)out.push(d[i]);for(let i=0;i<E;i++)for(const d of ec)out.push(d[i]);
 // 決まった模様
 const M=Array.from({length:n},()=>Array(n).fill(0)),F=Array.from({length:n},()=>Array(n).fill(false)),set=(y,x,c)=>{if(y>=0&&x>=0&&y<n&&x<n){M[y][x]=c?1:0;F[y][x]=true}};
 for(let i=0;i<n;i++){set(6,i,i%2==0);set(i,6,i%2==0)}for(const[a,b]of[[0,0],[0,n-7],[n-7,0]])for(let y=-1;y<8;y++)for(let x=-1;x<8;x++){const r=Math.max(Math.abs(y-3),Math.abs(x-3));set(a+y,b+x,r!=2&&r<4)}
 if(v>1){const c=4*v+10;for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)set(c+y,c+x,Math.max(Math.abs(y),Math.abs(x))!=1)}
 const fmt=m=>{let r=m<<10;for(let i=14;i>9;i--)if(r>>i&1)r^=1335<<i-10;const f=(m<<10|r)^21522,b=i=>f>>i&1;for(let i=0;i<8;i++)set(8,n-1-i,b(i));for(let i=8;i<15;i++)set(n-15+i,8,b(i));for(let i=0;i<6;i++)set(i,8,b(i));set(7,8,b(6));set(8,8,b(7));set(8,7,b(8));for(let i=9;i<15;i++)set(8,14-i,b(i));set(n-8,8,1)};fmt(0);
 let k=0;for(let x=n-1,u=true;x>0;x-=2){if(x==6)x--;for(let i=0;i<n;i++){const y=u?n-1-i:i;for(const c of[x,x-1])if(!F[y][c]){M[y][c]=k<out.length*8?out[k>>3]>>7-(k&7)&1:0;k++}}u=!u}
 // 読みやすい模様を選ぶ
 const K=[(y,x)=>(y+x)%2,(y,x)=>y%2,(y,x)=>x%3,(y,x)=>(y+x)%3,(y,x)=>((y>>1)+(x/3|0))%2,(y,x)=>y*x%2+y*x%3,(y,x)=>(y*x%2+y*x%3)%2,(y,x)=>((y+x)%2+y*x%3)%2],flip=m=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(!F[y][x]&&K[m](y,x)==0)M[y][x]^=1};
 const score=()=>{let s=0,d=0;for(let t=0;t<2;t++)for(let a=0;a<n;a++){let r=0,l=-1,h='';for(let b=0;b<n;b++){const c=t?M[b][a]:M[a][b];h+=c;if(c==l){if(++r==5)s+=3;else if(r>5)s++}else{l=c;r=1}}s+=40*(h.match(/(?=10111010000|00001011101)/g)||[]).length}for(let y=0;y<n;y++)for(let x=0;x<n;x++){d+=M[y][x];if(y&&x&&M[y][x]==M[y-1][x]&&M[y][x]==M[y][x-1]&&M[y][x]==M[y-1][x-1])s+=3}return s+10*Math.floor(Math.abs(d*20/(n*n)-10))};
 let best=0,bs=1e9;for(let m=0;m<8;m++){flip(m);fmt(m);const s=score();if(s<bs){bs=s;best=m}flip(m)}flip(best);fmt(best);M.mask=best;return M}
function qrDraw(cv,str,px){const M=qrCode(str);if(!M)return false;const n=M.length+8,s=Math.max(2,Math.floor(px*Math.min(3,devicePixelRatio||1)/n));cv.width=cv.height=n*s;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,n*s,n*s);g.fillStyle='#000';M.forEach((r,y)=>r.forEach((c,x)=>{if(c)g.fillRect((x+4)*s,(y+4)*s,s,s)}));return true}
