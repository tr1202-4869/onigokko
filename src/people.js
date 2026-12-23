// ---------- 写真から作った人 ----------
// 形と絵は people_data.js。骨14本でなめらかに曲げる。逃げる人にも鬼にもなれる (鬼のときは角と腰巻きも描く)。
// game.js・engine.js・versus.js・vsui.js からは、名前が ph で始まる関数と S.ph だけを使う。
SH.photo=[`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;layout(location=3)in vec4 aJ;layout(location=4)in vec4 aW;uniform vec4 uBn[42];uniform vec3 uLo,uHi;out vec3 vP,vN;out vec2 vU;
void main(){vec4 p=vec4(mix(uLo,uHi,aP),1.);vec4 a=vec4(0),b=a,c=a;for(int i=0;i<4;i++){int k=int(aJ[i]+.5)*3;a+=uBn[k]*aW[i];b+=uBn[k+1]*aW[i];c+=uBn[k+2]*aW[i];}vP=vec3(dot(a,p),dot(b,p),dot(c,p));vN=vec3(dot(a.xyz,aN),dot(b.xyz,aN),dot(c.xyz,aN));vU=aU;gl_Position=uVP*vec4(vP,1.);}`,
LIT+IND+`in vec3 vP,vN;in vec2 vU;uniform sampler2D uPh;uniform float uIn,uOni;void main(){vec3 n=normalize(vN),V=normalize(uCam-vP);if(dot(n,V)<-.25)n=-n;vec3 a=pow(texture(uPh,vU).rgb,vec3(2.2))*.74+.004;float rm=pow(1.-max(dot(n,V),0.),3.);vec3 red=vec3(1.5,.10,.03)*uOni*(rm*.8+.012);
 if(uIn>.5){vec3 c=indoor(a,normalize(n+vec3(0,.35,0)),vP)*(1.05+.12*n.y)+(a*.4+.03)*rm*.4+red*.5;o=fin(c,1.);return;}
 float sh=shadowAt(vec3(vP.x,max(vP.y,.4),vP.z),n),wr=max(dot(n,uSun)*.55+.40,0.);vec3 c=a*(SUNC*wr*sh*mix(cloudSh(vP.xz),1.,.4)*.92+amb(n)*1.25);c+=(a*.6+.05)*rm*(SUNC*.4*sh*max(dot(-V,uSun)*.6+.5,0.)+.25)+red;o=fin(fog(c,vP),1.);}`];
SH.photos=[`layout(location=0)in vec3 aP;layout(location=3)in vec4 aJ;layout(location=4)in vec4 aW;uniform vec4 uBn[42];uniform vec3 uLo,uHi;uniform float uIn,uY;out vec3 vP;
void main(){vec4 q=vec4(mix(uLo,uHi,aP),1.);vec4 a=vec4(0),b=a,c=a;for(int i=0;i<4;i++){int k=int(aJ[i]+.5)*3;a+=uBn[k]*aW[i];b+=uBn[k+1]*aW[i];c+=uBn[k+2]*aW[i];}vec3 p=vec3(dot(a,q),dot(b,q),dot(c,q));if(uIn>.5)p.y=uY+.045;else{p-=uSun*(max(p.y-uY,0.)/uSun.y);p.y=uY+.035;}vP=p;gl_Position=uVP*vec4(p,1.);}`,
LIT+`in vec3 vP;uniform float uIn;void main(){o=uIn>.5?vec4(.05,.04,.03,.34):vec4(.03,.04,.09,.52*shadowAt(vP,vec3(0,1,0))+.06);}`];
// 骨: 0腰 1胸 2首 3頭 4右腕 5右ひじ 6左腕 7左ひじ 8右脚 9右ひざ 10右足 11左脚 12左ひざ 13左足
const PHP=[-1,0,1,2,1,4,1,6,0,8,9,0,11,12],PHN=PDATA.length;
function phPose(q,J,out){const{ph,r,re,ch,fall}=q,s=Math.sin(ph),c=Math.cos(ph),R=[],k=Math.min(r,1),b=(1-k)*Math.sin(ph*.55+q.id),lean=.20*r;
 R[0]=[lean*.5,.09*r*s,0];R[1]=[lean*.6+.012*b,-.20*r*s*(1-re*.6),0];R[2]=[-lean*.45,0,0];R[3]=[-lean*.4,.09*r*s*(1-re*.6),0];
 for(const[A,L,g]of[[4,8,1],[6,11,-1]]){const S=s*g,C=c*g,z=g>0?-1:1,kn=.06+.19*r+(.3*Math.min(r*4,1)+1.15*r)*Math.pow(Math.max(0,C),1.4)*Math.min(1,r*3);
  R[L]=[-.86*r*S-lean*.6-.04*r,0,0];R[L+1]=[kn,0,0];R[L+2]=[clamp(.3*r*S-kn*.12,-.5,.6),0,0];
  const w=Math.max(re,ch);R[A]=[mix(mix(.78*r*S,-1.42+.16*S*r-lean,re),-2.75+.2*Math.sin(ph*2+g),ch),0,z*mix(.04+.03*r,re>ch?-.06:.12,w)];R[A+1]=[mix(-.12-1.25*k-.18*r*Math.max(0,-S),-.18,w),0,0]}
 // 体全体の向きと場所。たおれるときは、うしろへ
 const Y=q.yaw,cy=Math.cos(Y),sy=Math.sin(Y),fa=-1.5*fall,cf=Math.cos(fa),sf=Math.sin(fa),z=q.sc,W=[cy*z,sy*sf*z,sy*cf*z,0, 0,cf*z,-sf*z,0, -sy*z,cy*sf*z,cy*cf*z,0],piv=[0,.1,0];
 for(let i=0;i<3;i++)W[i*4+3]=[q.x,q.y+.12*fall+ch*Math.abs(Math.sin(ph))*.2+.1*z,q.z][i]-(W[i*4+1]*piv[1]);
 const G=[];for(let j=0;j<14;j++){const[ax,ay,az]=R[j]||[0,0,0],X=Math.cos(ax),x=Math.sin(ax),B=Math.cos(ay),y=Math.sin(ay),Z=Math.cos(az),w=Math.sin(az),p=PHP[j],P=p<0?W:G[p],o=p<0?[0,0,0]:J[p],t=[J[j][0]-o[0],J[j][1]-o[1]+(j?0:-.012*r+Math.abs(c)*.05*r),J[j][2]-o[2]];
  const M=[B*Z+y*x*w,-B*w+y*x*Z,y*X, X*w,X*Z,-x, -y*Z+B*x*w,y*w+B*x*Z,B*X],g=G[j]=new Array(12);
  for(let i=0;i<3;i++){const a=P[i*4],b2=P[i*4+1],d=P[i*4+2];g[i*4]=a*M[0]+b2*M[3]+d*M[6];g[i*4+1]=a*M[1]+b2*M[4]+d*M[7];g[i*4+2]=a*M[2]+b2*M[5]+d*M[8];g[i*4+3]=a*t[0]+b2*t[1]+d*t[2]+P[i*4+3]}
  for(let i=0;i<3;i++){const e=j*12+i*4;out[e]=g[i*4];out[e+1]=g[i*4+1];out[e+2]=g[i*4+2];out[e+3]=g[i*4+3]-g[i*4]*J[j][0]-g[i*4+1]*J[j][1]-g[i*4+2]*J[j][2]}}
 return out}
function makePeople(gl,low){const o={list:[],m:[],ok:k=>!!(o.m[k-1]&&o.m[k-1].t)},B=new Float32Array(168);
 PDATA.forEach((D,i)=>{const s=atob(D.m),u=new Uint8Array(s.length);for(let k=0;k<s.length;k++)u[k]=s.charCodeAt(k);const v=gl.createVertexArray(),n=D.vn*22;gl.bindVertexArray(v);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,u.subarray(0,n),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,u.subarray(n),gl.STATIC_DRAW);
  for(const[l,c,t,z,a]of[[0,3,gl.UNSIGNED_SHORT,true,0],[3,4,gl.UNSIGNED_BYTE,false,6],[4,4,gl.UNSIGNED_BYTE,true,10],[2,2,gl.UNSIGNED_SHORT,true,14],[1,3,gl.BYTE,true,18]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,t,z,22,a)}gl.bindVertexArray(null);
  const M=o.m[i]={D,v,t:null,nb:D.i[0]+D.i[1],no:D.i[2]},im=new Image();im.onload=()=>{if(gl.isContextLost())return;let q=im;if(low){q=document.createElement('canvas');q.width=1024;q.height=512;q.getContext('2d').drawImage(im,0,0,1024,512)}
   const t=gl.createTexture();gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,q);gl.generateMipmap(gl.TEXTURE_2D);for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,0x84FE,4);M.t=t};im.src=D.t});
 // P=set() が返すプログラム shad=足もとの影
 o.draw=(P,shad)=>{const U=n=>n in P.u?P.u[n]:(P.u[n]=gl.getUniformLocation(P.p,n));if(!shad){gl.activeTexture(gl.TEXTURE9);gl.uniform1i(U('uPh'),9)}
  for(const q of o.list){if(q.hid&&!shad)continue;const M=o.m[q.k-1];if(!M||!M.t)continue;gl.uniform4fv(U('uBn'),phPose(q,M.D.J,B));gl.uniform3fv(U('uLo'),M.D.lo);gl.uniform3fv(U('uHi'),M.D.hi);gl.uniform1f(U('uIn'),q.ins?1:0);if(shad)gl.uniform1f(U('uY'),q.y);else{gl.uniform1f(U('uOni'),q.oni?1:0);gl.bindTexture(gl.TEXTURE_2D,M.t)}
   gl.bindVertexArray(M.v);gl.drawElements(gl.TRIANGLES,M.nb+(q.oni?M.no:0),gl.UNSIGNED_SHORT,0)}gl.bindVertexArray(null)};
 return o}
// 1人ぶん並べる。r は game.js の drawActor が作る値。写真の人でなければ false を返し、いつもの形で描いてもらう
function phActor(a,r){const k=a.skin|0;if(!k||!S.ph.ok(k))return false;let hid=false;if(fpOn()){if(a.me)hid=true;else if(Math.hypot(a.x-G.me.x,a.z-G.me.z)<.6&&Math.abs(a.y-G.me.y)<1.5)return true}
 S.ph.list.push({k,hid,id:a.id||0,x:r[0],y:r[1],z:r[2],yaw:r[3],ph:r[4],r:r[5],re:Math.max(r[6],0),ch:Math.max(-r[6],0),fall:r[7],oni:a.kind=='oni',ins:inB(a.x,a.z,a.f),sc:1-.3*(a.grow||0)});return true}
// ---- だれで遊ぶか。0=いつもの学生。ひとりで遊ぶときは、もう1人が相手の役 (逃げるときは鬼、鬼のときは逃げる人) で出てくる
const phC=v=>{v=v|0;return v>0&&v<=PHN?v:0},phMine=()=>phC(save.ch);
function phCast(){const c=phMine(),d=c?c%PHN+1:0;if(G){if(G.vs)return;for(const a of G.A)a.skin=0;G.me.skin=c;const q=G.A.find(a=>a!=G.me&&(G.mode=='walk'||a.kind!=G.me.kind));if(q)q.skin=d}else if(atk){atk.A[0].skin=c;atk.A[1].skin=d}}
function phView(){const c=phMine();document.querySelectorAll('[data-ch]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.ch==c))}
document.querySelectorAll('[data-ch]').forEach(b=>b.addEventListener('click',()=>{save.ch=phC(+b.dataset.ch);keep();phView();if(!G)phCast()}));phView();
