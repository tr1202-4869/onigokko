// ---------- シェーダー ----------
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;
uniform mat4 uVP,uSM;uniform vec3 uCam,uSun,uFocus;uniform float uT,uW,uTravel,uDust,uFlash;uniform vec2 uO1,uO2,uO3,uDir;
uniform sampler2D uNoise,uLf;uniform sampler2DShadow uShadow;
const float PI=3.14159265;
float gust(vec2 p){float n=textureLod(uNoise,p/420.-uO1,0.).r*.68+textureLod(uNoise,p/130.-uO2,0.).g*.32;return uW*(.4+1.35*smoothstep(.42,.66,n));}
`;
const LIT=`
const vec3 SUNC=vec3(.46,.44,.40),GLOW=vec3(.7,.12,.70);// くもり空の弱い光。GLOW は雲の切れ目が明るいほう
vec3 skyc(vec3 d){float h=max(d.y,0.),s=max(dot(d,GLOW),0.);vec3 c=mix(vec3(.80,.87,.94),vec3(.56,.66,.78),smoothstep(0.,.55,h));
 float g=pow(s,3.)*smoothstep(.62,.0,h);return c*mix(vec3(1.),vec3(1.12,.98,.74),g)+vec3(.42,.25,.05)*pow(s,6.)*smoothstep(.5,.0,h);}
float cloudSh(vec2 p){return 1.;}
float shadowAt(vec3 p,vec3 n){vec4 q=uSM*vec4(p+n*.22,1.);vec3 s=q.xyz*.5+.5;if(s.x<.01||s.y<.01||s.x>.99||s.y>.99||s.z>1.)return 1.;
 s.z-=.0007;float t=1.9/2048.,u=.95*t,v=1.65*t;return (texture(uShadow,s)+texture(uShadow,s+vec3(1.9*t,0,0))+texture(uShadow,s+vec3(-1.9*t,0,0))+texture(uShadow,s+vec3(u,v,0))+texture(uShadow,s+vec3(-u,v,0))+texture(uShadow,s+vec3(u,-v,0))+texture(uShadow,s+vec3(-u,-v,0)))/7.;}
vec3 amb(vec3 n){return mix(vec3(.40,.39,.38),vec3(.93,.95,.98),n.y*.5+.5)+vec3(.16,.12,.06)*max(dot(n,GLOW),0.);}
vec3 lit(vec3 a,vec3 n,vec3 p,float sh,float ao){float d=max(dot(n,uSun),0.);return a*(SUNC*d*sh*cloudSh(p.xz)+amb(n)*ao);}
vec3 fog(vec3 c,vec3 p){vec3 v=p-uCam;float L=length(v);vec3 d=v/L;float f=1.-exp(-L*.000045-max(L-900.,0.)*.00004);
 float dn=uDust*(1.-exp(-L*.0006))*exp(-max(p.y,0.)*.02)*.42;vec3 fc=skyc(normalize(vec3(d.x,.03,d.z)))*.80;c=mix(c,fc,clamp(f,0.,1.));return mix(c,vec3(.80,.62,.42),dn);}
vec4 fin(vec3 c,float a){c*=.86+uFlash;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.12);return vec4(clamp(c,0.,1.),a);}
out vec4 o;
`;
// 室内の明かり: 蛍光灯の列(技術棟)と、列のない部屋のやわらかい明かり。uBr=(cos,sin) 建物の向き
const IND=`
uniform vec4 uL[48];uniform int uLN;uniform vec2 uBr;uniform float uFm;
const vec3 WARM=vec3(1.,.965,.885);
vec2 loc(vec2 p){return vec2(uBr.x*p.x+uBr.y*p.y,uBr.x*p.y-uBr.y*p.x);}
vec3 gdir(vec3 v){return vec3(uBr.x*v.x+uBr.y*v.z,v.y,uBr.x*v.z-uBr.y*v.x);}
vec3 indoor(vec3 a,vec3 n,vec3 p){vec3 ln=gdir(n),q=vec3(0,p.y,0);q.xz=loc(p.xz);float f=clamp(floor((p.y+n.y*.12+.08)/3.8),0.,uFm);float fy=p.y-f*3.8;
 float base=n.y>.5?.94:n.y<-.5?.60:.70+.05*ln.x+.035*ln.z;base*=mix(.86,1.,smoothstep(0.,.5,fy))*mix(.93,1.,smoothstep(3.3,2.7,fy));vec3 e=WARM*base;
 vec3 t=q+ln*.12;for(int i=0;i<uLN;i++){vec4 B=uL[i*3+1],C=uL[i*3+2];if(C.z!=f)continue;vec4 A=uL[i*3];vec2 s=A.x>.5?t.zx:t.xz;if(s.x<C.x||s.x>C.y||s.y<B.y||s.y>B.z)continue;
  float k=clamp(floor((s.x-A.z)/A.w+.5),0.,B.x-1.),E=0.;for(float j=-1.;j<1.5;j++){float m=k+j;if(m<0.||m>B.x-.5)continue;float u=A.z+m*A.w;float du=clamp(s.x-u,-.6,.6)*.7;vec2 L=vec2(u+du,A.y);vec3 d=A.x>.5?vec3(L.y,B.w,L.x)-q:vec3(L.x,B.w,L.y)-q;float r2=dot(d,d),r=sqrt(r2);
   E+=max(dot(ln,d)/r*.8+.2,0.)*(.30+.70*max(d.y/r,0.))/(r2+.9);}
  e=WARM*(E*3.1+(n.y<-.5?.15:n.y>.5?.17:.19)*mix(.70,1.,smoothstep(0.,1.4,fy)))*mix(vec3(1.),vec3(1.,1.02,.66),C.w);break;}
 return a*e;}
// 蛍光灯の映りこみ (つやのある床)
vec3 tubes(vec3 p,vec3 rd,float f){vec3 o3=vec3(0);vec3 q=vec3(0,p.y,0),d=gdir(rd);q.xz=loc(p.xz);if(d.y<.02)return o3;
 for(int i=0;i<uLN;i++){vec4 B=uL[i*3+1],C=uL[i*3+2];if(C.z!=f)continue;vec4 A=uL[i*3];float t=(B.w-q.y)/d.y;vec3 h=q+d*t;vec2 s0=A.x>.5?q.zx:q.xz,s=A.x>.5?h.zx:h.xz;if(s0.x<C.x||s0.x>C.y||s0.y<B.y||s0.y>B.z)continue;
  float k=clamp(floor((s.x-A.z)/A.w+.5),0.,B.x-1.),u=A.z+k*A.w,sy=abs(s.y-A.y),sx=abs(s.x-u);float ex=smoothstep(.72+.17*t,.28,sx)*(.62*smoothstep(.10+.035*t,.0,sy)+.38*smoothstep(.22+.13*t,.0,sy));return WARM*ex*min(1.,2.2/(1.+t*.12));}
 return o3;}
`;
const SH={};
// 地面
SH.ground=[`layout(location=0)in vec3 aP;out vec3 vP;void main(){vP=aP;gl_Position=uVP*vec4(aP,1.);}`,
LIT+`in vec3 vP;uniform sampler2D uA,uB,uC,uF,uOc;
float h21(vec2 p){return texture(uNoise,(floor(p)+.5)/256.).b;}
float sharp(float x,float w){return smoothstep(.5-w,.5+w,x);}
// 近くのふちがギザギザに見えないよう、なめらかに読む (Bスプライン)
vec4 bs(sampler2D t,vec2 u){vec2 q=u*2048.-.5,f=fract(q);q-=f;vec2 f2=f*f,f3=f2*f,w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3,g0=w0+w1,g1=w2+w3;vec2 a=(q-.5+w1/g0)/2048.,b=(q+1.5+w3/g1)/2048.;return g0.y*(g0.x*textureLod(t,a,0.)+g1.x*textureLod(t,vec2(b.x,a.y),0.))+g1.y*(g0.x*textureLod(t,vec2(a.x,b.y),0.)+g1.x*textureLod(t,b,0.));}
void main(){vec2 p=vP.xz;vec3 V=normalize(uCam-vP);float L=length(uCam-vP);float nr=smoothstep(26.,3.,L),md=smoothstep(90.,15.,L);
 vec4 n1=texture(uNoise,p/37.),n2=texture(uNoise,p/9.),n3=texture(uNoise,p/260.),n4=texture(uNoise,p/2.1),n5=texture(uNoise,p.yx/.83);
 vec2 uv=p/1024.+.5;vec4 A=vec4(0),B=vec4(0),C=vec4(0);if(uv.x>0.&&uv.y>0.&&uv.x<1.&&uv.y<1.){vec2 wb=(n4.rg-.5)*.00012;B=texture(uB,uv);if(L<60.){A=bs(uA,uv+wb*.2);C=bs(uC,uv+wb*.2);}else{A=texture(uA,uv);C=texture(uC,uv);}}
 float w=mix(.5,mix(.13,.05,nr),md);float n0=smoothstep(11.,2.,L);vec4 n6=texture(uNoise,p/.37),n7=texture(uNoise,p.yx/vec2(.9,.16)+n4.rg*.2);float curb=0.;
 if(L<420.){float r=A.r;curb=smoothstep(.27,.33,r)*(1.-smoothstep(.49,.54,r))*md*step(.02,B.b);A.r=sharp(r,w);A.g=sharp(A.g,w+.12);A.b=sharp(A.b,w);A.a=sharp(A.a,w);B.r=sharp(B.r,w);B.g=sharp(B.g,w+.05);C.r=sharp(C.r,w);C.g=sharp(C.g,w);C.b=sharp(C.b,w+.2);C.a=sharp(C.a,w);}
 vec4 F=texture(uF,p/10000.+.5);
 vec3 fld=mix(vec3(.24,.21,.10),vec3(.13,.19,.055),smoothstep(.4,.6,h21(p/vec2(74.,31.))));
 vec3 town=mix(vec3(.22,.21,.19),vec3(.30,.29,.27),n1.r);
 vec3 a=mix(fld,town,F.b);a=mix(a,vec3(.055,.08,.03),F.a);a=mix(a,vec3(.15,.155,.16),F.r);float wat=F.g*(1.-B.b);
 vec3 grass=mix(vec3(.105,.125,.052),vec3(.225,.185,.105),smoothstep(.35,.65,n1.r*.6+n3.g*.4));grass*=.8+.45*n2.g;grass*=mix(1.,.55+.9*n4.r,md*.8);grass*=mix(1.,.6+.8*n5.g,nr*.7);
 grass*=mix(1.,(.45+1.1*n7.g)*(.7+.6*n6.r),n0*.8);
 float lf=smoothstep(.70,.76,n5.b)*nr*smoothstep(.45,.62,n2.r);grass=mix(grass,mix(vec3(.42,.23,.04),vec3(.30,.10,.03),n4.g),lf*.7);
 grass=mix(grass,vec3(.17,.12,.07)*(.75+.5*n2.r),B.a);
 vec3 asp=mix(vec3(.116,.106,.097),vec3(.126,.115,.105),n1.g)*(.95+.10*n2.r);asp*=mix(1.,.84+.32*n5.b,nr*.75)*mix(1.,.86+.28*n4.r,md);float cr=smoothstep(.93,.985,texture(uNoise,p/19.+.3).a);asp*=1.-.5*cr*md;asp*=mix(1.,.62+.76*n6.b,n0*.8);
 vec2 tq=p/vec2(.6);tq.x+=.5*mod(floor(tq.y),2.);vec2 tf=abs(fract(tq)-.5);float fw=fwidth(tq.y)+fwidth(tq.x);float jo=smoothstep(.43-fw,.47,max(tf.x,tf.y))*smoothstep(1.,.25,fw);
 vec3 pav=mix(vec3(.36,.32,.28),vec3(.46,.41,.35),n2.g);pav*=mix(1.,.86+.28*h21(tq+11.),md);pav*=1.-.32*jo;pav*=mix(1.,.8+.4*n5.b,nr*.5)*mix(1.,.84+.32*n6.b,n0*.8);
 vec3 dirt=mix(vec3(.50,.36,.21),vec3(.62,.47,.29),n1.r)*(.8+.4*n4.g*md);
 vec3 k=mix(vec3(.33,.31,.28)*(.85+.3*n4.r),pav,B.r);k=mix(k,grass*mix(vec3(1.),vec3(.62,.60,.55),C.b),A.g);k=mix(k,dirt,A.a);
 if(C.r+C.g+C.a>.01){vec2 bq=p/vec2(.42,.21);bq.x+=.5*mod(floor(bq.y),2.);vec2 bf=abs(fract(bq)-.5);float bw=fwidth(bq.x)+fwidth(bq.y),bj=smoothstep(.42-bw,.48,max(bf.x*1.,bf.y))*smoothstep(1.4,.35,bw);vec3 br=mix(vec3(.30,.115,.07),vec3(.42,.19,.12),h21(bq+5.)*md+.5*(1.-md))*(.85+.3*n2.r);br*=1.-.35*bj;
  vec2 cq=p/1.2,cf=abs(fract(cq)-.5);float cw=fwidth(cq.x)+fwidth(cq.y);vec3 be=mix(vec3(.50,.45,.37),vec3(.60,.54,.45),n2.g)*(.94+.12*h21(cq+3.));be*=1.-.25*smoothstep(.47-cw,.495,max(cf.x,cf.y))*smoothstep(.9,.2,cw);
  k=mix(k,br,C.r);k=mix(k,be,C.g);k=mix(k,vec3(.05,.17,.115)*(.9+.25*n4.r),C.a);}
 k=mix(k,asp,A.r);k=mix(k,vec3(.40,.39,.37)*(.8+.4*n4.g),curb*.9);k=mix(k,vec3(.78)*(.75+.4*n4.r),B.g*.8*smoothstep(.2,.45,n4.g+.12));
 a=mix(a,k,B.b);wat=max(wat,A.b*B.b);
 float g=gust(p);float gr=A.g*B.b;float wave=texture(uNoise,p/46.-uO2*3.).r;a*=1.+gr*(smoothstep(.45,.62,wave)*g*.5-.08*g);
 float ao=B.b>0.?1.-.62*texture(uOc,uv).r*smoothstep(700.,300.,L):1.;
 float sh=shadowAt(vP,vec3(0,1,0));vec3 col=lit(a,vec3(0,1,0),vP,sh,ao);
 // 低い日ざしの照り返し
 {vec3 H=normalize(V+uSun);float sp=pow(max(H.y,0.),24.);col+=SUNC*sp*.10*sh*(A.r+B.r*.6)*(.4+n4.b);}
 if(wat>.01){vec2 wo=uO2*130.*.35;mat2 r1=mat2(.80,.60,-.60,.80);vec3 na=texture(uNoise,r1*(p-wo)/9.).rgb,nb=texture(uNoise,(p.yx*1.7-wo*1.6)/8.).grb;vec2 sl=((na.rg+nb.rg)-1.)*(.16+.3*g)/(1.+L*.01);vec3 N=normalize(vec3(sl.x,1.,sl.y));
  float fr=.05+.95*pow(1.-max(dot(N,V),0.),4.);vec3 rd=reflect(-V,N);rd.y=abs(rd.y);vec3 wc=mix(vec3(.030,.075,.070),skyc(rd)*vec3(.62,.66,.66),clamp(fr*.8+.1,0.,1.));wc+=SUNC*1.2*pow(max(dot(rd,uSun),0.),160.)*sh;col=mix(col,wc*(.55+.45*sh),wat);}
 o=fin(fog(col,vP),1.);}`];
// 建物などの固定物 aM: 0帯窓 1個別窓 2ガラス 3窓少 4屋上 5無地 6草の土手 7瓦 9水 10ガラス 11無地 12ひだ+穴 13れんが 14舗装れんが 15小さいタイル(まだら) 16扇の石だたみ 17たて板 18小さいタイル(1色) 19ひだ 20点字ブロック 21四角いブロック(こい目地) 25生けがきの葉
// 12以上は vU をm単位で使う
const SOLID_FS=LIT+IND+`uniform float uShell;in vec3 vP,vN,vC;in vec2 vU;flat in float vM;
float hs(vec2 p){return textureLod(uNoise,(floor(p)+.5)/256.,0.).b;}
float jn(vec2 q,vec2 s,float w){vec2 f=abs(fract(q)-.5)*s,d=fwidth(q)*s;float e=max(d.x,d.y);return max(smoothstep(s.x*.5-w-d.x,s.x*.5-w*.5,f.x),smoothstep(s.y*.5-w-d.y,s.y*.5-w*.5,f.y))*smoothstep(s.y*.8,s.y*.2,e);}
vec2 hs2(vec2 p){return vec2(hs(p),hs(p+vec2(37.,11.)));}
vec3 bk53(vec3 a,vec2 u,float L,float t){vec2 S=t<.5?vec2(.25,.13):t<1.5?vec2(.25,.125):t<2.5?vec2(.21,.105):vec2(.42,.17);vec3 w1=texture(uNoise,u/.41).rgb,w2=texture(uNoise,u/.12).rgb,z=texture(uNoise,u/7.1).rgb,y=texture(uNoise,u/1.6).rgb;
 vec2 p=u/S+(w1.rg-.5)*(t>2.5?vec2(.10,.14):vec2(.035,.05));p.x+=.5*mod(floor(p.y),2.)+(t>2.5?.3*hs(vec2(floor(p.y),3.)):0.);vec2 i=floor(p),f=(.5-abs(fract(p)-.5))*S,d=fwidth(u);float e=max(d.x,d.y),k=smoothstep(46.,9.,L),h=hs(i+7.),g=hs(i+41.);
 vec3 c=t<.5?(h<.10?vec3(.72,.73,.75):h<.22?vec3(1.16,1.10,.98):vec3(.88+.22*g)):t<1.5?(h<.05?vec3(.62,.70,.80):h<.16?vec3(.86,.84,.82):vec3(.92+.16*g)):t<2.5?(h<.10?vec3(.78,.80,.84):h<.2?vec3(1.06,1.0,.97):vec3(.90+.20*g)):vec3(.74+.42*g)*(h<.25?vec3(1.02,.94,.80):vec3(1.));
 a*=mix(vec3(1.),c,k)*mix(1.,.82+.34*w2.g,k*.7);
 float st=smoothstep(.50,.72,.6*z.r+.4*y.g);a*=mix(vec3(1.),t>.5&&t<1.5?vec3(.86,.83,.80):vec3(.70,.70,.71),st*(t>2.5?.9:.75));a*=.90+.20*z.b;
 float b=min(f.x,f.y),w=t>2.5?.013:.0055,j=smoothstep(w+e*.6,w*.25,b);a*=1.-(t>.5&&t<1.5?.55:.60)*mix(.35,1.,k)*j*smoothstep(.13,.03,e);
 if(t<.5||t>2.5)a=mix(a,vec3(.085,.105,.040),(.25*j+.10)*smoothstep(.52,.70,z.g)*smoothstep(.45,.65,w1.b+.2*j));return a;}
vec3 bk52(vec3 a,vec2 u,float L){vec2 S=vec2(.29,.145);vec3 w1=texture(uNoise,u/.37).rgb,w2=texture(uNoise,u/.11).rgb,z=texture(uNoise,u/6.3).rgb,y=texture(uNoise,u/1.2).rgb,g1=texture(uNoise,vec2(u.x/.9,u.y/.07)).rgb;
 vec2 p=u/S+(w1.rg-.5)*vec2(.05,.07);p.x+=.5*mod(floor(p.y),2.);vec2 i=floor(p),f=(.5-abs(fract(p)-.5))*S,d=fwidth(u);float e=max(d.x,d.y),k=smoothstep(60.,12.,L),h=hs(i+7.),g=hs(i+41.);
 float s=smoothstep(34.3,35.45,u.y+(y.r-.5)*1.3+(z.g-.5)*.7);
 vec3 c=h<.09?vec3(.76,.76,.75):h<.24?vec3(.89,.885,.875):h<.40?vec3(1.05,1.0,.92):vec3(.95+.11*g);a*=mix(vec3(1.),c,k)*mix(1.,.80+.22*g1.r+.20*w2.g,k)*(.88+.16*z.r+.10*y.g);
 a*=1.-k*.26*smoothstep(.075,.0,f.x)*smoothstep(.25,.7,w1.b+.3*h);
 a*=mix(vec3(1.),vec3(1.05,.99,.84),smoothstep(31.4,30.9,u.y)*.8);
 float rp=step(abs((i.x+.5-.5*mod(i.y,2.))*S.x-33.2),.36)*step(abs((i.y+.5)*S.y-33.55),.6);a=mix(a,vec3(.285,.215,.18)*(.66+.6*h),rp*.75);
 a=mix(a,vec3(.092,.078,.066)*(.72+.5*w2.g+.3*h),s*.90);
 // われ目: まん中のたての列と、数mごとの横の列
 float cy=abs(abs(p.y-floor(33.28/S.y)+.5)-.5+(z.b-.5)*.30+(y.g-.5)*.22)*S.y,cx=abs(mod(u.x+1.3,3.95)-1.97+.05*sin(u.y*2.1)+(z.g-.5)*.12),cn=smoothstep(.47,.60,z.b*.35+y.b*.65),cr=max(smoothstep(.10,.03,cy),smoothstep(.16,.05,cx)*smoothstep(.40,.55,y.g*.6+z.r*.4)*step(u.y,34.2))*cn*smoothstep(.35,.6,y.r);
 float wx=.0035+.004*w1.g+.010*cr*w2.r*2.,wy=.0042+.0045*w1.r+.012*cr*w2.b*2.;
 float J=max(smoothstep(wx+d.x,wx*.4,f.x)*smoothstep(S.x*.7,S.x*.12,d.x)*.62,smoothstep(wy+d.y,wy*.4,f.y)*smoothstep(S.y*.9,S.y*.15,d.y)*mix(.95,.6,smoothstep(.005,.03,d.y)));
 vec3 jc=mix(vec3(.075,.062,.048),vec3(.16,.14,.12),s);a=mix(a,jc,J);
 a=mix(a,vec3(.12,.105,.085),cr*k*step(.64,w2.r*.6+w1.g*.4)*.5);
 // 白い線
 float x=u.y-34.36,fl=smoothstep(.34,.46,w2.g*.5+y.b*.3+w1.r*.2),wl=smoothstep(.022+d.y*.8,.014,abs(x))*.86*fl,tk=smoothstep(.011+d.x,.006,f.x)*step(-.10,x)*step(x,.11)*step(.35,hs(i+91.))*smoothstep(.03,.008,e);
 return mix(a,vec3(.80,.80,.76),max(wl,tk*.9)*.92);}
vec3 mat2x(vec3 a,vec3 n,float L){float md=smoothstep(90.,25.,L);vec2 u=vU;
 if(vM>58.5&&vM<60.5&&abs(n.y)<.5){float s=dot(vP.xz,normalize(vec2(-n.z,n.x))),y=vP.y;
  if(vM<59.5){float i=floor(s/.13),e=fract(s/.13),h=hs(vec2(i,5.)),v=texture(uNoise,vec2(s/1.1,y/7.)).r,w=texture(uNoise,vec2(s/.21,y/2.6)).g;a*=mix(1.,.72+.40*h,md);a*=.66+.36*smoothstep(.35,.62,v*.6+w*.4);a*=1.-.38*md*(1.-smoothstep(.02,.09,min(e,1.-e)));return a*mix(vec3(1.),vec3(.80,.77,.74),smoothstep(.45,.0,y)*.7);}
  float g=texture(uNoise,vec2(s/9.,y/40.)).r*.45+texture(uNoise,vec2(s/1.9,y/17.)).g*.40+texture(uNoise,vec2(s/.45,y/9.)).b*.15,t=smoothstep(.8,6.6,y),d=smoothstep(.36,.56,g+(t-.45)*.20);
  a*=mix(vec3(1.),vec3(.47,.46,.48),d*.92);a*=.90+.20*texture(uNoise,vec2(s,y)/1.7).g;return a*mix(1.,.80,smoothstep(.25,.0,y));}
 if(vM>60.5&&vM<61.5){if(abs(n.y)>.6)return a*(.62+.45*texture(uNoise,vP.xz/1.9).r);float s=dot(vP.xz,normalize(vec2(-n.z,n.x)+1e-4)),y=vP.y;float g=texture(uNoise,vec2(s/6.,y/50.)).r*.4+texture(uNoise,vec2(s/1.3,y/21.)).g*.38+texture(uNoise,vec2(s/.33,y/9.)).b*.22,d=smoothstep(.40,.66,g+.13*smoothstep(1.,11.,y));a*=mix(vec3(1.),vec3(.50,.44,.38),d*.85);a*=.88+.22*texture(uNoise,vec2(s,y)/2.3).g;return a*mix(1.,.86,smoothstep(.35,.0,y));}
 if(vM>61.5&&vM<62.5){float w=.37;vec2 c=vP.xz*mat2(.985,-.175,.175,.985)/w,i=floor(c),f=fract(c);float o=step(.5,fract((i.x+i.y)*.5)),t=o>.5?f.x:f.y,k=smoothstep(60.,8.,L);float h=hs(i*2.+vec2(o,step(.5,t))),g=texture(uNoise,vP.xz/2.7).r*.6+texture(uNoise,vP.xz/.7).g*.4;vec2 q=min(f,1.-f);float e=fwidth(c.x)+fwidth(c.y),J=1.-smoothstep(.018,.045+e,min(min(q.x,q.y),abs(t-.5)));a=mix(a,vec3(.135,.115,.10),smoothstep(.34,.72,g+.24*(u.x-.4)))*(.74+.42*h);a*=.85+.3*texture(uNoise,vP.xz/.09).g;return mix(a,a*vec3(.33,.32,.26),J*k*.9);}
 if(vM>62.5&&vM<63.5){vec2 q=vP.xz;float g=texture(uNoise,q/2.3).r*.55+texture(uNoise,q/.55).g*.3+texture(uNoise,q/.13).b*.15,k=smoothstep(14.,4.,L),s=hs(floor(q/.022));a*=mix(.95,.55+.85*s,k)*(.8+.4*texture(uNoise,q/1.7).r);float m=smoothstep(.60,.70,g+.42*(u.x-.4));vec3 M=mix(vec3(.17,.20,.022),vec3(.30,.31,.05),texture(uNoise,q/.31).g)*(.62+.6*hs(floor(q/.018)));a=mix(a,mix(vec3(.10,.085,.035),M,smoothstep(.62,.76,g+.42*(u.x-.4))),m);return a;}
 if(vM>64.5&&vM<65.5){vec2 q=vP.xz;float g=texture(uNoise,q/7.).r*.4+texture(uNoise,q/1.7).g*.36+texture(uNoise,q/.45).b*.24,k=smoothstep(13.,3.,L),s=hs(floor(q/.014)),t=smoothstep(.62,.80,texture(uNoise,q/4.3+.37).g);a*=mix(.76,1.16,smoothstep(.3,.7,g));a=mix(a,a*vec3(.70,.68,.64),t*.6);return a*mix(1.,.66+.68*s,k*.9);}
 if(vM>72.5&&vM<73.5){float w=.115;vec2 c=vP.xz;c.x+=.0055*sin(vP.z*54.6);c.y+=.0055*sin(vP.x*54.6);c/=w;vec2 i=floor(c),f=fract(c);float k=mod(i.x-i.y,4.);vec2 id=i,q=f;if(k<.5)q.x=f.x*.5;else if(k<1.5){q.x=f.x*.5+.5;id.x-=1.;}else if(k<2.5)q.y=f.y*.5+.5,id.y-=1.;else q.y=f.y*.5;vec2 z=k<1.5?vec2(2.,1.):vec2(1.,2.);vec2 e=min(q,1.-q)*z;float h=hs(id+.5),J=1.-smoothstep(.02,.06+fwidth(c.x)+fwidth(c.y),min(e.x,e.y)),n=smoothstep(40.,7.,L),g=texture(uNoise,vP.xz/2.3).r;vec3 b=h<.34?vec3(.36,.365,.34):h<.7?vec3(.125,.095,.083):vec3(.160,.122,.107);a=mix(vec3(.205,.175,.158),b,smoothstep(60.,16.,L));a*=(.86+.24*hs(id+7.))*(.72+.5*g);return mix(a,vec3(.05,.045,.038),J*n*.75);}
 if(vM>65.5&&vM<66.5){float w=.105;vec2 c=vP.xz*mat2(.98,.197,-.197,.98)/w,i=floor(c),f=fract(c);float k=mod(i.x-i.y,4.);vec2 id=i,q=f;if(k<.5)q.x=f.x*.5;else if(k<1.5){q.x=f.x*.5+.5;id.x-=1.;}else if(k<2.5)q.y=f.y*.5+.5,id.y-=1.;else q.y=f.y*.5;vec2 z=k<1.5?vec2(2.,1.):vec2(1.,2.);vec2 e=min(q,1.-q)*z;float h=hs(id+.5),J=1.-smoothstep(.05,.10+fwidth(c.x)+fwidth(c.y),min(e.x,e.y)),n=smoothstep(34.,6.,L),g=texture(uNoise,vP.xz/2.1).r;if(u.x>.5)a=k<1.5?vec3(.29,.272,.25):vec3(.125,.100,.088);a*=(.80+.36*h)*(.74+.5*g);return mix(a*.93,a*vec3(.42,.41,.34),J*n*.7);}
 if(vM>66.5&&vM<67.5){if(abs(n.y)>.6)return a*(.70+.3*texture(uNoise,vP.xz/1.9).r);float s=dot(vP.xz,normalize(vec2(-n.z,n.x)+1e-4)),y=vP.y,g=texture(uNoise,vec2(s/3.1,y/33.)).r*.36+texture(uNoise,vec2(s/.7,y/13.)).g*.38+texture(uNoise,vec2(s/.19,y/5.)).b*.26,k=smoothstep(12.,3.,L);a*=.84+.26*texture(uNoise,vec2(s,y)/1.7).g;a*=mix(vec3(1.),vec3(.70,.68,.67),smoothstep(.46,.72,g));a*=mix(1.,.90+.2*hs(floor(vec2(s,y)/.012)),k);return a*mix(1.,.80,smoothstep(.6,.0,y));}
 if(vM>67.5&&vM<68.5){if(abs(n.y)>.6)return a*(.55+.7*texture(uNoise,vP.xz/.8).r);float s=dot(vP.xz,normalize(vec2(-n.z,n.x)+1e-4)),y=vP.y,g=texture(uNoise,vec2(s/.62,y/3.2)).r*.36+texture(uNoise,vec2(s/.17,y/.9)).g*.36+texture(uNoise,vec2(s,y)/.42).b*.28;a*=mix(vec3(1.10),vec3(.34,.32,.33),smoothstep(.40,.66,g));return a*mix(1.,.7,smoothstep(.3,.0,y));}
 if(vM>68.5&&vM<69.5){vec2 q=u/.1,i=floor(q);float h=hs(i+7.),g=texture(uNoise,vP.xz/5.3).r*.5+texture(uNoise,vP.xz/1.3).g*.5,D=smoothstep(.50,.66,g*.75+hs(i*1.7+3.)*.30-.03),k=smoothstep(30.,9.,L);a*=mix(1.,.76+.44*h,k)*(.86+.28*texture(uNoise,vP.xz/.09).b);a*=mix(vec3(1.),vec3(.36,.35,.35),mix(.35*smoothstep(.45,.62,g),D,k));return mix(a,mix(a*vec3(.40,.42,.36),vec3(.30,.28,.24),.45),.95*jn(q,vec2(.1),.009));}
 if(vM>69.5&&vM<70.5){float T=(vM-69.55)/.06,d=max(T-vP.y,0.);if(abs(n.y)>.6)return a*(.42+.4*texture(uNoise,vP.xz/.9).r);float s=dot(vP.xz,normalize(vec2(-n.z,n.x)+1e-4)),y=vP.y,g=texture(uNoise,vec2(s/2.3,y/21.)).r*.40+texture(uNoise,vec2(s/.61,y/9.)).g*.36+texture(uNoise,vec2(s/.17,y/2.6)).b*.24,b=texture(uNoise,vec2(s,y)/2.9).r*.55+texture(uNoise,vec2(s,y)/.47).g*.45,w=1.05*exp(-d/.75)+.40*exp(-d/3.2)+.10;float t=smoothstep(.36,.80,g*.62+b*.30+w*.36-.06);a*=mix(vec3(1.),vec3(.37,.37,.375),t);a*=.93+.12*b;return a*mix(1.,.62,smoothstep(.5,.0,y)*smoothstep(.35,.7,b+.12));}
 if(vM>70.5&&vM<71.5){if(abs(n.y)>.6)return a*(.55+.4*texture(uNoise,vP.xz/.9).r);float s=dot(vP.xz,normalize(vec2(-n.z,n.x)+1e-4)),y=vP.y,e=fract(s/.26),k=smoothstep(45.,14.,L),g=texture(uNoise,vec2(s/1.7,y/12.)).r*.42+texture(uNoise,vec2(s/.26,y/3.3)).g*.40+texture(uNoise,vec2(s,y)/.6).b*.18;a*=mix(vec3(1.06),vec3(.40,.375,.35),smoothstep(.40,.68,g));a*=mix(.84,mix(.42,1.05,smoothstep(.02,.13,min(e,1.-e))),k);return a*(.90+.18*hs(vec2(floor(s/.26),3.)));}
 if(vM>71.5&&vM<72.5){if(abs(n.y)>.6)return a*.55;float s=dot(vP.xz,normalize(vec2(-n.z,n.x)+1e-4)),y=vP.y,T=smoothstep(6.2,9.1,y),g=texture(uNoise,vec2(s/2.6,y/16.)).r*.34+texture(uNoise,vec2(s/1.37,y/9.)).g*.34+texture(uNoise,vec2(s,y)/3.1).b*.32,k=smoothstep(40.,10.,L);a*=mix(vec3(1.06,1.03,.98),vec3(.47,.44,.42),smoothstep(.34,.86,g+.20*T)*.9);a*=mix(1.,.80+.36*texture(uNoise,vec2(s/.9,y/5.)+.37).r,k);a*=.84+.28*texture(uNoise,vec2(s,y)/1.9).r;a*=mix(1.,.62,smoothstep(.28,.0,9.02-y));float j=abs(y-4.35);return a*(1.-.42*smoothstep(.022+fwidth(y),.004,j));}
 if(vM>57.5&&vM<58.5){vec3 z=texture(uNoise,vP.xz/3.7).rgb,y=texture(uNoise,vP.xz/.83).rgb,q=texture(uNoise,vP.xz/.19).rgb;float s=z.g*.5+y.r*.35+q.g*.15,t=z.b*.45+y.g*.35+q.r*.2;a*=.84+.18*q.b;a*=mix(vec3(1.),vec3(.60,.60,.59),smoothstep(.42,.66,s));return a*mix(1.,1.20,smoothstep(.50,.68,t)*(1.-smoothstep(.40,.58,s)));}
 // 28 雨だれでよごれたかべ 29 こい目のアスファルト(小石まじり) 30 よごれた波板のへい
 // 35 色のそろったれんが (講堂と図書館)
 if(vM>49.5&&vM<50.5){vec3 z=texture(uNoise,vP.xz/5.).rgb,y=texture(uNoise,vP.xz/.7).rgb;float f=texture(uNoise,vP.xz/.13).g;a*=(.60+.60*f)*(.75+.5*y.r);a=mix(a,vec3(.16,.115,.075)*(.6+.8*f),smoothstep(.45,.62,z.r*.6+y.g*.4)*.6);a=mix(a,vec3(.135,.15,.06)*(.6+.8*f),smoothstep(.57,.72,z.g*.7+y.b*.3)*.7);return a;}
 if(vM>50.5&&vM<51.5){vec3 z=texture(uNoise,vP.xz/4.7).rgb,y=texture(uNoise,vP.xz/.9).rgb;vec2 q=vP.xz+(texture(uNoise,vP.xz/.31).rg-.5)*.11;float f=texture(uNoise,vP.xz/.17).g,h=hs(q/.036),h3=hs(q/.036+17.),k=smoothstep(.05,.010,(fwidth(vP.x)+fwidth(vP.z))*.5),g=smoothstep(.40,.60,z.g*.55+y.r*.35+f*.12+(.42-u.x)*.36);vec3 e=vec3(.115,.082,.058)*(.62+.7*f),l=mix(vec3(.20,.105,.062),vec3(.33,.235,.165),step(.74,h3));l*=.55+.75*h;e=mix(e,mix(vec3(.165,.112,.076)*(.7+.6*f),l,k),mix(.75-.55*u.y,step(.34+.5*u.y,h),k));vec3 w=mix(vec3(.105,.135,.045),vec3(.165,.19,.07),f)*(.7+.6*y.b);a=mix(e,w,g*mix(.62,step(.42,hs(q/.075+5.)),k));return a;}
 if(vM>63.5&&vM<64.5){vec2 q=u;float g=texture(uNoise,q/1.1).r*.5+texture(uNoise,q/.27).g*.35+texture(uNoise,q/.113).b*.15;if(g<.30+.13*u.y)discard;return mix(vec3(.045,.06,.012),vec3(.20,.215,.05),texture(uNoise,q/.37).r*.6+texture(uNoise,q/.93).b*.4)*(.62+.6*hs(floor(q/.014)));}
 if(vM>51.5&&vM<52.5)return bk52(a,u,L);if(vM>52.5&&vM<56.5)return bk53(a,u,L,floor(vM-52.5));if(vM>56.5&&vM<57.5){vec2 q=vP.xz+(texture(uNoise,vP.xz/.23).rg-.5)*.09;vec2 cc=q/.040;float h=hs(floor(cc)),g=hs(floor(cc)+9.),D=length((fract(cc)-.5)*vec2(1.,1.+.8*g)),big=texture(uNoise,vP.xz/1.9).g*.6+texture(uNoise,vP.xz/.5).r*.4,dn=clamp(u.x*1.25+(big-.5)*1.1,0.,1.);if(h>dn*dn*1.02||D>.60+.25*dn)discard;return a*(.45+.95*g)*(h*7.-floor(h*7.)<.3?vec3(.62,.60,.62):h*7.-floor(h*7.)<.5?vec3(1.25,1.05,.72):vec3(1.));}
 if(vM>42.5&&vM<49.5){
  if(vM>43.5&&vM<44.5||vM>46.5&&vM<47.5){vec3 z=texture(uNoise,vP.xz/9.).rgb,y=texture(uNoise,vP.xz/1.3).rgb;float f=texture(uNoise,vP.xz/.23).g,k=smoothstep(.03,.006,(fwidth(vP.x)+fwidth(vP.z))*.5),h=hs((vP.xz+(texture(uNoise,vP.xz/.19).rg-.5)*.07)/.036);float t=smoothstep(.40,.70,z.r*.6+y.g*.45),lf=vM>46.5?clamp(u.x*(.55+.9*y.r),0.,1.):0.;t=max(t,lf);a=mix(a,vec3(.25,.175,.105),t*.72);a*=.74+.5*f*y.r+.18*z.b;a=mix(a,mix(vec3(.235,.125,.065),vec3(.13,.07,.04),h*7.-floor(h*7.)),k*.85*step(.94-.08*t-.42*lf,h));return a;}
  vec2 S=vec2(.25,.125),p=u/S;p.x+=.5*mod(floor(p.y),2.);vec2 i=floor(p),q=u/S,d=fwidth(q)*S,f=abs(fract(p)-.5)*S;float h=hs(i+7.),g=hs(i+41.),k=smoothstep(70.,14.,L),e=max(d.x,d.y);
  vec3 z=texture(uNoise,vP.xz/6.1).rgb,y=texture(uNoise,vP.xz/1.1).rgb;vec3 c=h<.07?vec3(.78,.79,.80):h<.20?vec3(.88,.89,.90):h<.29?vec3(1.09,1.02,.92):h<.42?vec3(1.07,1.06,1.05):vec3(.96+.08*g);if(vM>47.5)c=h<.28?vec3(1.05,.99,.90):h<.60?vec3(.97,.94,.90):h<.84?vec3(.86,.85,.84):vec3(.74,.74,.75);else if(vM>45.5){float ed=.035+.55*smoothstep(64.9,66.1,u.y);c=h<ed?vec3(1.32,1.20,1.02):vec3(.93+.12*g);}a*=mix(vec3(1.),c,k);a*=mix(1.,.90+.20*texture(uNoise,vP.xz/.21).r,k);
  a*=mix(vec3(.70,.71,.72),vec3(1.05,1.04,1.02),smoothstep(.26,.58,z.r*.62+y.g*.38));
  float b=1.-.20*smoothstep(.045,.0,min(S.x*.5-f.x,S.y*.5-f.y))*smoothstep(.05,.01,e);
  float J=max(smoothstep(S.x*.5-.007-d.x,S.x*.5-.003,f.x)*smoothstep(S.x*.7,S.x*.15,d.x),smoothstep(S.y*.5-.007-d.y,S.y*.5-.003,f.y)*smoothstep(S.y*.9,S.y*.2,d.y));a*=b*(1.-(vM>45.5?.38:.50)*J);
  if(vM>48.5){float t=texture(uNoise,vP.xz/3.1).g*.62+texture(uNoise,vP.xz/.55).r*.38,f=texture(uNoise,vP.xz/.13).g,k2=texture(uNoise,vP.xz/.047).b;t+=u.x*0.;a=mix(a,vec3(.215,.085,.048)*(.55+.8*f),smoothstep(.50,.66,t)*smoothstep(.40,.62,f*.6+k2*.4+(t-.55)*.9)*.85);}
  if(vM>44.5&&vM<45.5){float kk=smoothstep(.03,.006,(fwidth(vP.x)+fwidth(vP.z))*.5),l=hs((vP.xz+(texture(uNoise,vP.xz/.19).rg-.5)*.07)/.04);a=mix(a,vec3(.26,.135,.075)*(.6+l*.6),kk*step(.985-.07*smoothstep(.45,.75,z.g),hs((vP.xz+(texture(uNoise,vP.xz/.19).rg-.5)*.07)/.04+3.)));}
  return a;}
 if(vM>36.5){float w=(fwidth(u.x)+fwidth(u.y))*.5;
  if(vM>41.5){float fx=fract(u.x/.10),x2=fwidth(u.x)/.10;a*=mix(1.,.80+.26*smoothstep(0.,.2+x2,fx)*(1.-smoothstep(.7,.9+x2,fx)),smoothstep(.9,.2,x2));return a*(.90+.18*texture(uNoise,vec2(u.x/2.,vP.y/5.)).g);}
  if(vM>40.5){float k=smoothstep(.016,.003,w>0.?(fwidth(vP.x)+fwidth(vP.z))*.5:0.),h=hs(vP.xz/.0085),h2=hs(vP.xz/.026+9.);a*=.84+.24*texture(uNoise,vP.xz/7.3).r+.14*texture(uNoise,vP.xz/.8).g;a*=mix(1.,.66+.52*h+.30*step(.965,h2),k);vec3 z=texture(uNoise,vP.xz/5.3).rgb,y=texture(uNoise,vP.xz/.83).rgb;float t=z.r*.55+y.g*.33+(h-.5)*.12*k+(texture(uNoise,vP.xz/.17).b-.5)*.30;t=smoothstep(.56,.72,t+(u.x-.5)*.42)*smoothstep(.0,.12,u.x);return mix(a,mix(vec3(.30,.115,.045),vec3(.145,.048,.022),smoothstep(.55,.75,z.b))*(.75+.5*h),t*.82);}
  if(vM<37.5){vec2 S=vec2(.206,.103),p=u.yx/S;p.x+=.5*mod(floor(p.y),2.);vec2 i=floor(p),d=fwidth(u.yx),f=abs(fract(p)-.5)*S;float h=hs(i+7.),g=hs(i+41.),k=smoothstep(60.,14.,L);vec3 c=a*(h<.12?vec3(1.22,1.17,1.10):h<.26?vec3(1.10,1.08,1.05):h<.40?vec3(.86,.89,.92):vec3(.96+.10*g));c=mix(a,c,k);c*=.88+.24*texture(uNoise,vP.xz/2.7).r;float J=max(smoothstep(S.x*.5-.0055-d.x,S.x*.5-.003,f.x)*smoothstep(S.x*.7,S.x*.15,d.x),smoothstep(S.y*.5-.0055-d.y,S.y*.5-.003,f.y)*smoothstep(S.y*.9,S.y*.2,d.y));return c*(1.-.44*J);}
  if(vM<38.5){float j=smoothstep(.485-w*3.,.495,abs(fract(u.y/.30)-.5)),r=smoothstep(.30,.40,abs(fract(u.x/.088)-.5));float k=smoothstep(.05,.012,w);return a*(.90+.14*texture(uNoise,vP.xz/.9).r)*(1.-.30*r*k)*(1.-.35*j*smoothstep(.12,.03,w));}
  if(vM<39.5){float y=abs(fract(u.y/.040)-.5),k=smoothstep(.022,.006,w);float s=mix(.38,smoothstep(.20,.27,y),k);float c=1.-smoothstep(.006,.014,abs(u.x-.14));s=max(s,c*k);return mix(vec3(.010,.010,.011),a,s);}
  float t=abs(n.x)>abs(n.z)?vP.z:vP.x;if(abs(n.y)>.6)return a*(.55+.5*texture(uNoise,vP.xz/1.9).r);float s1=texture(uNoise,vec2(t/2.9,vP.y/38.)).g,s2=texture(uNoise,vec2(t/.55,vP.y/16.)).r,s3=texture(uNoise,vec2(t,vP.y)/5.).b;float s=.5*s1+.35*s2+.25*s3;a*=.90+.20*texture(uNoise,vec2(t,vP.y)/.7).g;return a*mix(vec3(1.),vec3(.44,.42,.40),smoothstep(.42,.80,s+.10*smoothstep(.3,1.9,u.y)));}
 if(vM>34.5){vec2 q=u/vec2(.22,.075);q.x+=.5*mod(floor(q.y),2.);a*=mix(1.,.84+.32*hs(q+3.),smoothstep(34.,9.,L))*(.88+.24*texture(uNoise,vec2(vP.x+vP.z,vP.y)/11.).g);return a*(1.-.30*jn(q,vec2(.22,.075),.006));}
 if(vM>33.5){vec2 S=vec2(.25,.125),q=u/S;q.x+=.5*mod(floor(q.y),2.);float z=texture(uNoise,vP.xz/3.1).r,y=texture(uNoise,vP.xz/.5).g;a*=mix(1.,.86+.28*hs(q+7.),md)*(.80+.26*z+.14*y);vec2 p=u/S,d=fwidth(p)*S,f=abs(fract(vec2(p.x+.5*mod(floor(p.y),2.),p.y))-.5)*S;float e=max(d.x,d.y),J=max(smoothstep(S.x*.5-.006-d.x,S.x*.5-.003,f.x),smoothstep(S.y*.5-.006-d.y,S.y*.5-.003,f.y))*smoothstep(S.y*.9,S.y*.2,e);return a*(1.-.55*J)*(1.-.08*smoothstep(S.y*.2,S.y*.9,e));}
 if(vM>27.5){if(vM>28.5&&vM<29.5||vM>30.5&&vM<31.5){float w=(fwidth(u.x)+fwidth(u.y))*.5;vec2 q=vP.xz/.0085;float h=hs(q),h2=0.;{vec2 r=vP.xz/.030,i=floor(r),e=r-i-.5-(hs2(i+7.)-.5)*.6;float s=hs(i+3.);h2=smoothstep(.10+.24*fract(s*7.),.05,length(e*vec2(1.,.7+.6*fract(s*13.))))*smoothstep(.55,.95,s);}float k=smoothstep(.016,.003,(fwidth(vP.x)+fwidth(vP.z))*.5);float lw=vM>30.5?smoothstep(-.05,.09,u.x-.62+1.5*(texture(uNoise,vP.xz/2.3).r-.5)+.9*(texture(uNoise,vP.xz/.33).g-.5)+.30*(h-.5)*k):0.;a*=.80+.34*texture(uNoise,vP.xz/2.9).r+.16*texture(uNoise,vP.xz/.6).g;a*=mix(1.,.62+.50*h+1.5*h2,k);a*=1.-.25*smoothstep(.60,.72,texture(uNoise,vP.xz/11.).g);return mix(a,vec3(.60,.60,.585)*(.86+.14*h),lw*.92);}
  float t=abs(n.x)>abs(n.z)?vP.z:vP.x;if(abs(n.y)>.6){float g=texture(uNoise,vP.xz/1.9).r;return a*(.55+.55*g);}
  float s=.55*texture(uNoise,vec2(t/2.6,vP.y/21.)).g+.45*texture(uNoise,vec2(t/.62,vP.y/9.)).r,g=texture(uNoise,vec2(t,vP.y)/.8).b,b=texture(uNoise,vec2(t,vP.y)/6.).r;a*=.90+.2*g;if(vM<32.5){float dk=smoothstep(.62,.30,dot(a,vec3(.333)));a*=mix(vec3(1.),mix(vec3(.80,.77,.74),vec3(.46,.45,.45),dk),smoothstep(.40,.70,s+.22*(b-.5)+.10*(g-.5)));}
  if(vM>32.5){float w=fwidth(vP.y)/.3,k=smoothstep(.6,.15,w);a*=1.-.13*k*smoothstep(.05+w,.0,abs(fract(vP.y/.3)-.5))-.05*(1.-k);a*=mix(vec3(1.),vec3(.88,.865,.85),smoothstep(.50,.85,s+.10*(b-.5)));return a;}
  if(vM>29.5){float ix=floor(u.x/.2),fx=fract(u.x/.2),w=fwidth(u.x)/.2,h1=hs(vec2(ix,3.)),kk=smoothstep(1.,.3,w),wd=.66+.16*h1;a*=mix(.86,(.62+.50*h1)*(.50+.56*smoothstep(0.,.10+w,fx)*(1.-.75*smoothstep(wd,wd+.07+w,fx))+.12*smoothstep(.1,.6,fx)),kk);{float q1=texture(uNoise,vec2(u.x/.31,vP.y/3.1)).r*.55+texture(uNoise,vec2(u.x/1.7,vP.y/9.)).g*.45;a*=mix(vec3(1.16,1.13,1.08),vec3(.66,.62,.57),smoothstep(.42,.70,q1));}a*=mix(vec3(.62,.66,.46),vec3(1.),smoothstep(0.,.35,vP.y+.2*g-.05));}return a;}
 if(vM>26.5){vec2 q=vP.xz/.045,i=floor(q);float d1=9.,id=0.;if(L<30.)for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 c=i+vec2(x,y),e=q-c-.1-.8*hs2(c);float t=hs(c+5.)*6.28;e=mat2(cos(t),-sin(t),sin(t),cos(t))*e;float d=length(e*vec2(1.,1.9))+.5*hs(c+9.);if(d<d1){d1=d;id=hs(c+23.);}}
  float k=smoothstep(20.,5.,L),gn=texture(uNoise,vP.xz/3.1).g,gb=texture(uNoise,vP.xz/.7).r;vec3 c=id<.38?vec3(.200,.098,.062):id<.70?vec3(.140,.068,.046):id<.84?vec3(.25,.165,.105):vec3(.080,.055,.042);c*=1.2-.55*d1;c=mix(vec3(.160,.092,.062),c,k);vec3 gg=mix(vec3(.135,.130,.070),vec3(.21,.185,.105),gb);return mix(c,gg,smoothstep(.54,.70,gn+.25*(id-.5)*k)*.75)*(a/vec3(.2));}
 if(vM>25.5){vec2 q=u/.62,i=floor(q),f=fract(q);vec2 g=mod(i.x+i.y,2.)<.5?vec2(f.x,f.y*2.):vec2(f.y,f.x*2.);float h=hs(i+17.*step(1.,g.y));a*=mix(1.,.80+.36*h,md)*(.86+.24*texture(uNoise,u/1.7).r);a*=mix(1.,.62,smoothstep(.52,.74,texture(uNoise,u/9.).g)*.8);vec2 e=abs(fract(g)-.5)*vec2(.62,.31);float w=max(fwidth(u.x),fwidth(u.y));return a*(1.-.6*max(smoothstep(.292-w,.303,e.x),smoothstep(.137-w,.148,e.y))*smoothstep(.3,.05,w));}
 if(vM>24.5){vec3 an=abs(n);vec3 ap=an+.45*(texture(uNoise,(vP.xz+vP.yx*.7)/.9).rgb-.5);vec2 gx=vec2(length(dFdx(vP)),0.),gy=vec2(0.,length(dFdy(vP)));vec2 q=ap.y>max(ap.x,ap.z)?vP.xz:vec2(ap.x>ap.z?vP.z:vP.x,vP.y);vec4 lf=textureGrad(uLf,q/1.5,gx/1.5,gy/1.5);float g=texture(uNoise,q/1.9).r,y=texture(uNoise,q/3.3+.4).g;
  a*=(.62+.45*g+.25*y)*(.10+3.9*lf.r);return mix(a,a*vec3(1.42,1.18,.62),smoothstep(.3,.65,lf.r)*(.4+.6*lf.g));}
 if(vM<12.5||vM>18.5&&vM<19.5){float fx=fract(u.x/.32),w=fwidth(u.x)/.32,k=smoothstep(1.,.3,w);float r=smoothstep(.0,.12+w,fx)*(1.-smoothstep(.5,.62+w,fx));if(abs(n.y)<.5)a*=vM>18.5?mix(.88,.76+.25*r,k):mix(.82,.62+.42*r,k);
  if(vM<12.5&&abs(n.y)<.5){float s=smoothstep(.62-w,.66,fx)*(1.-smoothstep(.92,.96+w,fx))*smoothstep(.50,.53,u.y)*(1.-smoothstep(.72,.75,u.y));a=mix(a,vec3(.02,.022,.025),s*mix(.3,.95,k));}
  a*=.86+.2*texture(uNoise,vec2(u.x/3.,u.y/9.)).g;return a;}
 if(vM<13.5){vec2 q=u/vec2(.22,.075);q.x+=.5*mod(floor(q.y),2.);a*=mix(1.,.72+.56*hs(q+3.),md);return a*(1.-.35*jn(q,vec2(.22,.075),.006));}
 if(vM<14.5){vec2 q=u/vec2(.40,.20);q.x+=.5*mod(floor(q.y),2.);a*=mix(1.,.74+.5*hs(q+7.),md);return a*(1.-.42*jn(q,vec2(.40,.20),.008));}
 if(vM<15.5){vec2 q=u/.11;float h=hs(q+1.),g=hs(q+31.);vec3 c=h<.70?a*1.06:h<.86?a*vec3(.76,.70,.69):a*vec3(.74,.74,.75);c*=.9+.2*g;return mix(a*.88,c,md)*(1.-.45*jn(q,vec2(.11),.005));}
 if(vM<16.5){vec2 q=u/1.4;q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q)-vec2(.5,0.);float r=length(f)*9.,t=atan(f.x,f.y+.001)*3.;float w=fwidth(length(q))*9.;float j=smoothstep(.38-w,.48,abs(fract(r)-.5))*smoothstep(1.,.3,w);a*=mix(1.,.8+.4*hs(vec2(floor(r),floor(t*floor(r)*.5))+floor(q)*13.),md);return a*(1.-.35*j);}
 if(vM<17.5){vec2 q=u/vec2(.14,2.6);q.y+=hs(vec2(floor(q.x),3.));a*=mix(1.,.68+.6*hs(q+9.),md);return a*(1.-.5*jn(q,vec2(.14,2.6),.008));}
 if(vM<18.4){vec2 q=u/.15;a*=mix(1.,.86+.28*hs(q+5.),md);return mix(a,vec3(.42,.38,.34),.55*jn(q,vec2(.15),.006));}
 if(vM>23.5){vec2 q=u/.115,i=floor(q);float k=mod(i.x-i.y,4.);vec2 f=fract(q),o=k<.5?i:k<1.5?i-vec2(1.,0.):k<2.5?i-vec2(0.,1.):i;vec2 g=k<.5?vec2(f.x*.5,f.y):k<1.5?vec2(.5+f.x*.5,f.y):k<2.5?vec2(f.x,.5+f.y*.5):vec2(f.x,f.y*.5);float h=hs(o+17.*step(1.5,k));vec3 c=h<.45?vec3(.168,.142,.129):h<.62?vec3(.172,.132,.122):vec3(.248,.232,.209);float gr=texture(uNoise,u/.21).b,gs=texture(uNoise,u.yx/.5).g;c*=.88+.26*hs(o+91.);c*=mix(1.,h<.68?.82+.36*gr:.66+.38*gs+.30*gr,smoothstep(16.,4.,L));c=mix(vec3(.206,.182,.166),c,smoothstep(34.,5.,L)*.88)*1.08;c*=clamp(dot(a,vec3(.3,.59,.11))/.22,.75,1.25)*(.80+.40*texture(uNoise,u/5.3).r);
  vec2 s=k<1.5?vec2(.23,.115):vec2(.115,.23),e=(.5-abs(g-.5))*s;float w=(fwidth(u.x)+fwidth(u.y))*.5;return c*(1.-.50*(1.-smoothstep(.0015,.005+w,min(e.x,e.y)))*smoothstep(.10,.02,w));}
 if(vM>22.5){vec2 q=u/vec2(.60,.20);q.x+=hs(vec2(floor(q.y),5.));a*=mix(1.,.90+.2*hs(q+13.),md);a*=.90+.2*texture(uNoise,u/1.1).r;return a*(1.-.24*jn(q,vec2(.60,.20),.012));}
 if(vM>21.5){vec2 nn=texture(uNoise,u/2.3).rg-.5;vec2 q=u/vec2(.25,.34)+nn*.55,i=floor(q);float d1=9.,d2=9.,id=0.;vec2 r1=vec2(0),r2=vec2(0);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 c=i+vec2(x,y),r=c+.02+.96*hs2(c)-q;float d=dot(r,r);if(d<d1){d2=d1;r2=r1;d1=d;r1=r;id=hs(c+5.);}else if(d<d2){d2=d;r2=r;}}
  float e=dot(.5*(r1+r2),normalize(r2-r1+vec2(1e-4,0.)))*.37,w=(fwidth(u.x)+fwidth(u.y))*.5,g=texture(uNoise,u/.33).b,g2=texture(uNoise,u/1.3).g;e+=(texture(uNoise,u/.45).g-.5)*.016+(texture(uNoise,u/.12).b-.5)*.006;a*=mix(vec3(1.),vec3(.98,1.02,1.),.8)*(1.+.30*(texture(uNoise,u/.09).b-.5)*smoothstep(9.,2.,L));a*=mix(1.,.86+.28*id,md);a*=(.78+.42*g2)*mix(1.,.78+.44*g,smoothstep(14.,3.,L));
  a*=1.-.16*smoothstep(.045,.010,e)*md;return a*(1.-.60*smoothstep(.0045+w,.001,e)*smoothstep(.22,.03,w));}
 if(vM>20.5){vec2 q=u/.2;a*=mix(1.,.84+.3*hs(q+3.),md);return mix(a,vec3(.05,.052,.055),.85*jn(q,vec2(.2),.013));}
 vec2 q=u/.30,f=abs(fract(u/.06)-.5);float w=fwidth(u.x)/.06;return a*(1.-.35*jn(q,vec2(.30),.008))*(1.+.35*(1.-smoothstep(.2,.32,length(f)))*smoothstep(1.,.3,w));}
void main(){vec3 n=normalize(vN);vec3 V=normalize(uCam-vP);bool bk=dot(n,V)<0.;if(bk)n=-n;bool ins=uShell>1.5&&bk||uShell>.5&&bk;float L=length(uCam-vP);vec3 a=vC;float gl=0.;vec3 em=vec3(0);float nr=smoothstep(40.,6.,L);
 vec4 nz=texture(uNoise,vec2(vP.x+vP.z,vP.y)/31.),nw=texture(uNoise,vec2(vP.x+vP.z,vP.y)/2.7);
 if(vM<3.5){a*=.66+.18*nz.r;a*=mix(.80,1.,smoothstep(0.,7.,vU.y));a*=mix(1.,.86+.28*nw.r,nr);{vec2 tl=abs(fract(vU/vec2(.9,.475))-.5);float tw=fwidth(vU.y)/.475+fwidth(vU.x)/.9;a*=1.-.20*smoothstep(.46-tw,.49,max(tl.x,tl.y))*smoothstep(.8,.15,tw);}a=mix(a,vec3(.20,.195,.185)*(.8+.4*nw.g),1.-smoothstep(.55,.62,vP.y));
  float fh=3.8,y=vU.y/fh,fy=fract(y),px=vM<.5?3.6:vM<1.5?3.2:vM<2.5?1.9:9.;float x=vU.x/px,fx=fract(x);
  float wy=fwidth(y)*1.1,wx=fwidth(x)*1.1;vec4 r=vM<.5?vec4(.04,.96,.34,.80):vM<1.5?vec4(.20,.80,.30,.78):vM<2.5?vec4(.05,.95,.08,.94):vec4(.34,.52,.40,.72);
  float mx=smoothstep(r.x-wx,r.x+wx,fx)*(1.-smoothstep(r.y-wx,r.y+wx,fx)),my=smoothstep(r.z-wy,r.z+wy,fy)*(1.-smoothstep(r.w-wy,r.w+wy,fy));
  float avx=r.y-r.x,avy=r.w-r.z;mx=mix(mx,avx,smoothstep(.35,.9,wx));my=mix(my,avy,smoothstep(.35,.9,wy));
  gl=mx*my*(1.-step(vN.y,-.5))*smoothstep(.62,.70,vP.y);{float mu=abs(fract(fx*(vM<2.5?2.:1.)+.5)-.5);float fr2=smoothstep(.035,.02+.0,mu)*smoothstep(.10,.02,wx)*nr;gl*=1.-fr2*.85;}if(vC.r>1.)gl=0.;
  float slab=(1.-smoothstep(.05,.09+wy,fy))*(vM<.5?1.:.3);a=mix(a,a*.72,slab*(1.-smoothstep(.3,.8,wy)));
  vec2 id=vec2(floor(x),floor(y));float rn=texture(uNoise,(id*vec2(7.,13.)+.5)/256.).b;
  vec3 rd=reflect(-V,n);rd.y=abs(rd.y)+.05;float fr=.10+.80*pow(1.-max(dot(n,V),0.),4.);vec3 wc=mix(vec3(.025,.035,.045),skyc(normalize(rd))*.8,fr);wc*=.6+.8*rn;
  em=wc*gl+vec3(1.,.62,.25)*step(.93,rn)*gl*.5;
  if(ins){if(vP.y>.5&&gl>.45){if(uShell>1.5)discard;o=vec4(.80,.88,.96,1.);return;}a=vec3(.70,.68,.62);gl=0.;em=vec3(0);}else if(gl>.01){float pn=floor(x*(vM<2.5?2.:1.)),b1=texture(uNoise,(vec2(pn,id.y)*vec2(5.,11.)+3.5)/256.).g,cv=b1<.42?1.:b1<.62?.45:0.;float t=(fy-r.z)/(r.w-r.z),q=smoothstep(1.-cv-.02,1.-cv+.02,t)*step(.01,cv);q*=1.-.18*smoothstep(.42,.5,abs(fract(vU.y/.09)-.5))*smoothstep(.03,.01,fwidth(vU.y));a=mix(a,vec3(.60,.565,.45),q*gl);gl*=1.-.80*q;em*=1.-.72*q;}}
 else if(vM<4.5){vec4 q=texture(uNoise,vP.xz/23.);a*=.42+.36*q.r;a*=1.-.25*smoothstep(.55,.75,texture(uNoise,vP.xz/61.).g);}
 else if(vM<6.5&&vM>5.5){a=mix(vec3(.10,.125,.04),vec3(.19,.165,.075),texture(uNoise,vP.xz/29.).r);float g=gust(vP.xz);a*=1.+.6*g*smoothstep(.45,.62,texture(uNoise,vP.xz/40.-uO2*3.).r);}
 else if(vM>9.5){if(vM<10.5){if(bk){if(uShell>1.5||uShell<.5&&abs(n.y)<.5)discard;o=vec4(.80,.88,.96,1.);return;}gl=1.;vec3 rd=reflect(-V,n);rd.y=abs(rd.y)+.05;float fr=.11+.78*pow(1.-max(dot(n,V),0.),4.);em=mix(vec3(.032,.036,.036),skyc(normalize(rd))*.85,fr);if(abs(vC.r-.31)<.004)em*=.35;}else if(vM>31.5&&vM<32.5){vec3 rd=reflect(-V,n);rd.y=abs(rd.y)+.02;em=skyc(normalize(rd))*(.05+.45*pow(1.-max(dot(n,V),0.),4.));a*=.62;}else{if(vM<28.5||vM>29.5&&vM<30.5){a*=.80+.22*nz.r;a*=mix(1.,.9+.2*nw.r,nr);a*=mix(.82,1.,smoothstep(0.,1.2,vP.y+.6*nw.g));}if(vM>11.5)a=mat2x(a,n,L);if(ins&&(vM>34.5||vM>12.5&&vM<13.5||vM>22.5&&vM<23.5))a=vec3(.70,.68,.62);if(ins&&vP.y-clamp(floor((vP.y+.08)/3.8),0.,uFm)*3.8<.1)a=vec3(.125,.088,.062);}}
 else if(vM>8.5){vec2 q=vP.xz;float w=uT*.35;vec3 na=texture(uNoise,q/5.+vec2(w,.4*w)).rgb,nb=texture(uNoise,q.yx/3.-vec2(.6*w,w)).grb;vec3 N=normalize(vec3((na.rg+nb.rg-1.)*.30,1.).xzy),V=normalize(uCam-vP),rd=reflect(-V,N);rd.y=abs(rd.y);float sh=shadowAt(vP,n);vec3 wc=mix(vC,skyc(rd)*vec3(.55,.62,.58),.07+.7*pow(1.-max(dot(N,V),0.),4.))+SUNC*pow(max(dot(rd,uSun),0.),120.)*sh;o=fin(fog(wc*(.55+.45*sh),vP),1.);return;}
 else if(vM>7.5){float s=fract((vU.x+vU.y)*1.6);a=mix(vec3(.95,.60,.03),vec3(.035,.03,.03),smoothstep(.48,.52,s)*(1.-smoothstep(.98,1.,s)));a*=.95;}
 if(ins){o=fin(indoor(a,n,vP),1.);return;}
 float sh=shadowAt(vP,n);vec3 c=lit(a*(1.-gl),n,vP,sh,mix(.72,1.,smoothstep(0.,9.,vP.y)))+em*mix(.55,1.,cloudSh(vP.xz));
 o=fin(fog(c,vP),1.);}`;
// 室内 (箱のインスタンス) iA=xyz+向き iS=寸法+材質+32*階 iC=色+かたむき
SH.room=[`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=5)in vec4 iA;layout(location=6)in vec4 iS;layout(location=7)in vec4 iC;
out vec3 vP,vN,vC,vQ;flat out vec3 vS,vO;flat out int vM;void main(){float c=cos(iA.w),s=sin(iA.w);vec3 p=aP*iS.xyz;p.y+=aP.x*iC.w;vec3 n=aN;if(iC.w!=0.&&abs(aN.y)>.5)n=normalize(vec3(-iC.w/iS.x*aN.y,aN.y,0.));
 vP=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+iA.xyz;vN=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);vO=aN;vC=iC.rgb;vQ=aP+vec3(.5,0.,.5);vS=iS.xyz;vM=int(iS.w+.5)&31;gl_Position=uVP*vec4(vP,1.);}`,
LIT+IND+`in vec3 vP,vN,vC,vQ;flat in vec3 vS,vO;flat in int vM;
vec4 nz(vec2 p){return texture(uNoise,p);}
float h1(vec2 p){return textureLod(uNoise,(floor(p)+.5)/256.,0.).b;}
float ln1(float x,float w){float f=fwidth(x),d=abs(fract(x+.5)-.5);return smoothstep(w+f,w,d)*smoothstep(.7,.25,f);}
vec3 hue(float h){return .5+.5*cos(6.283*(h+vec3(0.,.33,.67)));}
void main(){vec3 n=normalize(vN),V=normalize(uCam-vP);float L=length(uCam-vP);vec3 a=vC,add=vec3(0);vec2 q=loc(vP.xz);float f=clamp(floor((vP.y+n.y*.12+.08)/3.8),0.,uFm);
 vec2 u=abs(vO.y)>.5?vQ.xz:abs(vO.x)>.5?vQ.zy:vQ.xy,z=abs(vO.y)>.5?vS.xz:abs(vO.x)>.5?vS.zy:vS.xy;vec2 w=u*z;bool top=vO.y>.5;bool side=abs(vO.y)<.5;float big=side?step(.5*max(vS.x,vS.z),z.x):1.;int m=vM;
 if(m==0){a*=.93+.12*nz(vec2(q.x+q.y,vP.y)/3.1).r;}
 else if(m==1){vec2 t=q/.45;a*=.93+.10*h1(t)+.10*(nz(q/2.3).r-.5);a*=1.-.16*max(ln1(t.x,.012),ln1(t.y,.012));}
 else if(m==2){vec2 t=vS.x>vS.z?w.yx:w;if(!top)t=w;float pl=floor(t.x/.11);a*=.80+.24*h1(vec2(pl,floor(t.y/1.3+h1(vec2(pl,3.))*4.)))+.14*nz(vec2(t.x*3.,t.y*.22)).r;a*=1.-.35*ln1(t.x/.11,.03);}
 else if(m==3){float pl=floor(q.x/.09);a*=.86+.18*h1(vec2(pl,floor(q.y/1.8+pl*.37)))+.06*nz(q/5.).g;vec2 c=(vQ.xz-.5)*vS.xz;if(vS.z>vS.x)c=c.yx;vec2 b=abs(c);float lw=.035+fwidth(c.x)*.7;
   #define RL(X_,Y_) (step(b.x,X_+lw)*step(b.y,Y_+lw)*step(min(abs(b.x-X_),abs(b.y-Y_)),lw))
   float l1=max(max(RL(14.,7.5),step(abs(length(c)-1.8),lw)),step(b.x,lw)*step(b.y,7.5));l1=max(l1,step(abs(length(vec2(b.x-12.4,b.y))-6.75),lw)*step(b.x,14.));l1=max(l1,step(8.2,b.x)*RL(14.,2.45));a=mix(a,vec3(.04,.30,.13),l1*.8);
   vec2 d2=vec2(abs(b.x-6.6),b.y);float l2=step(d2.x,3.05+lw)*step(d2.y,6.7+lw)*step(min(min(abs(d2.x-3.05),abs(d2.y-6.7)),abs(d2.y-1.98)),lw);a=mix(a,vec3(.42,.05,.05),l2*.65);}
 else if(m==4){vec2 t=q/vec2(.91,1.82);float od=mod(floor(q.y/1.82),2.);t.x+=od*.5;a*=.88+.2*nz(vec2(q.x*2.,q.y*24.)/9.).r+.1*h1(t);float e=abs(fract(t.x)-.5);a=mix(a,vec3(.02,.05,.02),smoothstep(.465,.475,e));a*=1.-.5*ln1(t.y,.004);}
 else if(m==5){if(vO.y<-.5){vec2 t=q/.9;a*=1.-.10*max(ln1(t.x,.01),ln1(t.y,.01));vec2 g=vec2(fract(q.x/2.7)*2.7,fract(q.y/3.6)*3.6);if(vC.r>.5){float s=step(.75,g.x)*step(g.x,1.05)*step(.9,g.y)*step(g.y,2.15);add=WARM*1.3*s;a*=1.-s;}else a*=.9+.2*nz(q/3.).r;}}
 else if(m==6&&side&&big>.5){float r=vS.y/5.,y=w.y/r;float fy=fract(y);vec2 id=vec2(floor(w.x/.038),floor(y)+floor(vP.x)*7.);float h=h1(id),h2=h1(id+31.);float bh=.62+.28*h2;vec3 bc=hue(h)*.55+.08;bc=mix(mix(vec3(dot(bc,vec3(.33))),bc,.5)*.85,vec3(.75,.70,.58),step(.62,h2));bc*=.55+.9*sqrt(max(0.,1.-pow(2.*fract(w.x/.038)-1.,2.)));float on=step(.07,fy)*step(fy,bh)*step(.05,h);float fw=smoothstep(.9,.35,fwidth(w.x/.038));a=mix(vec3(.05,.035,.025),mix(vec3(.30,.24,.19),bc,fw),mix(.75,on,fw));a=mix(a,vec3(.42,.30,.17),step(fy,.07));}
 else if(m==7){vec2 e=min(w,z-w);a=vec3(.035,.115,.075)*(.8+.5*nz(w/vec2(2.3,.9)).r)+vec3(.05)*smoothstep(.5,.7,nz(w/vec2(1.7,.6)+.3).g);float t=fract(w.y/.27);float tx=step(.42,nz(vec2(w.x*.9,floor(w.y/.27)*.13)).b)*step(.3,t)*step(t,.62)*step(.35,h1(vec2(floor(w.x/1.4),floor(w.y/.27))))*step(.18,min(e.x,e.y));a=mix(a,vec3(.72,.74,.70),tx*.45*smoothstep(12.,4.,L));a=mix(vec3(.38,.25,.13),a,step(.035,min(e.x,e.y)));}
 else if(m==8){vec2 t=u;vec3 sc=mix(vec3(.12,.34,.60),vec3(.45,.72,.85),t.y);float bar=step(.88,t.y);sc=mix(sc,vec3(.85,.88,.92),step(.12,t.x)*step(t.x,.72)*step(.18,t.y)*step(t.y,.78));sc=mix(sc,vec3(.25,.35,.5),step(.2,t.x)*step(t.x,.6)*step(.5,fract(t.y*9.))*step(.24,t.y)*step(t.y,.7));sc=mix(sc,vec3(.10,.14,.22),bar);float ed=step(.03,min(min(t.x,1.-t.x),min(t.y,1.-t.y)*z.y/z.x));add=sc*.75*ed*big;a=mix(a,vec3(.02),big);}
 else if(m==9){vec2 t=w/vec2(.34,.44);vec2 id=floor(t);float h=h1(id+floor(vP.xz*.2));vec2 g=abs(fract(t)-.5-(vec2(h,h1(id+9.))-.5)*.12);float on=step(g.x,.32)*step(g.y,.36)*step(.2,h);if(vS.y<.9&&max(vS.x,vS.z)>5.){vec2 k=abs(fract(w/.05)-.5);if(max(k.x,k.y)<.42&&w.y<vS.y-.06)discard;a=vec3(.85);}else{vec3 pc=mix(vec3(.86,.85,.80),hue(h*3.)*.4+.5,step(.72,h));pc*=1.-.5*step(.55,fract(t.y*9.))*step(g.x,.25)*step(g.y,.28);a=mix(vec3(.42,.29,.16)*(.8+.4*nz(w*2.).r),pc,on);}}
 else if(m==10){float f1=fwidth(q.y/.055);float s=smoothstep(.62,.72,fract(q.y/.055))*smoothstep(1.2,.3,f1)+.3*smoothstep(.3,1.2,f1);a*=.80+.25*nz(q/.9).r;a=mix(a,a*1.45+vec3(.05,.03,.03),s*.55);}/* 図書館のじゅうたん: 細いしま */
 else if(m==31){vec2 t=(side?w:vS.x>vS.z?q.yx:q)/vec2(.235,.075);float r=floor(t.y);t.x+=.5*mod(r,2.);vec2 id=vec2(floor(t.x),r);float h=h1(id);a*=mix(vec3(.72,.62,.62),vec3(1.35,1.16,.95),h);float g=max(ln1(t.x,.03),ln1(t.y,.07));a=mix(a,vec3(.26,.24,.22),g*.75);a*=.93+.14*nz(q/2.7+w.y).r;}/* 赤茶のれんが (室内) */
 else if(m==11){add=vec3(.06)*pow(1.-abs(dot(n,V)),3.)+.10*pow(abs(dot(reflect(-V,n),normalize(vec3(.2,1.,.1)))),24.);a*=.85+.15*nz(w/2.).r;}
 else if(m==12&&side){vec2 t=w/vec2(.085,.24);vec2 id=floor(t);vec2 g=abs(fract(t)-.5);float h=h1(id+3.);vec3 c=hue(h)*.7+.15;float on=step(g.x,.36)*step(g.y,.36);a=mix(vec3(.55),c,on);add=mix(vec3(.75,.85,.9)*.55,c*.45,on);}
 else if(m==13){vec2 t=q/.5;a*=.82+.22*h1(q/.03)+.12*mod(floor(t.x)+floor(t.y),2.);}
 else if(m==14&&side){vec2 e=min(w,z-w);a=vec3(.90,.91,.90);float r=pow(max(0.,1.-abs(dot(n,V))),3.);add=vec3(.12)*r;a=mix(vec3(.45,.46,.47),a,step(.03,min(e.x,e.y)));a=mix(a,vec3(.6,.62,.66),.10*step(.55,nz(w/vec2(.9,.35)).g));}
 else if(m==16&&side){vec2 k=abs(fract(w/.018+.5)-.5);a*=.95+.08*nz(w*3.).r;add=a*(.10+.10*u.y);float fr=pow(1.-abs(dot(n,V)),4.);add+=vec3(.25)*fr;}
 else if(m==17){float sd=vC.x,ty=floor(vC.y*10.+.5);vec2 p=u;float bd=min(min(w.x,z.x-w.x),min(w.y,z.y-w.y));vec3 c=vec3(.8);float fz=smoothstep(.06,.30,max(fwidth(p.x),fwidth(p.y)));
   if(ty<.5){vec2 d=p-vec2(.5,.56);float fa=smoothstep(.30,.24,length(d*vec2(1.25,1.)));c=mix(hue(sd)*.35+.25,hue(sd+.12)*.25+.55,nz(p*.7+sd).r);c=mix(c,hue(sd+.5)*.3+.25,smoothstep(.36,.28,length((p-vec2(.5,.02))*vec2(.9,1.2))));c=mix(c,vec3(.80,.60,.47)*(.75+.4*nz(p*1.4+sd).g),fa);c=mix(c,vec3(.12,.08,.07),smoothstep(.02,.07,p.y-.70+.10*sin(p.x*9.+sd*9.))*smoothstep(.36,.28,length(d*vec2(1.2,.9))));}
   else if(ty<1.5){vec2 d=p-.5;float r=length(d),an=atan(d.y,d.x)/6.283+.5;c=vec3(.88,.87,.83);if(r<.44&&r>.12)c=hue(floor(an*12.)/12.)*mix(.95,.45,floor((r-.12)*12.)/4.);}
   else if(ty<2.5){vec2 d=abs(p-.5);d=d.x>d.y?d:d.yx;float v=floor(sd*4.),k=v<1.?d.x+d.y:v<2.?d.x:v<3.?length(p-.5)*1.1:max(d.x-d.y,d.y*1.4);k=k*(5.+4.*fract(sd*13.));float kk=floor(k),fr=fract(k);vec3 c1=hue(sd*3.1+kk*.13)*.62+.22,c2=hue(sd*3.1+.42+kk*.07)*.55+.12;float ds=.25+.5*fract(sd*7.7);c1=mix(c1,vec3(dot(c1,vec3(.33)))+.12,ds);c2=mix(c2,vec3(dot(c2,vec3(.33))),ds);c=mix(c1,c2,mod(kk,2.)*.85)*(.7+.5*fr);if(p.x<.05||p.x>.95||p.y<.05||p.y>.95)c=vec3(.85);}
   else if(ty<3.5){vec2 d=p-vec2(.45+.1*sd,.55);float r=length(d),an=atan(d.y,d.x);float s=sin(an*5.+r*26.+sd*20.);c=mix(vec3(.10,.20,.14),hue(sd+r)*.6+.35,smoothstep(-.1,.4,s)*smoothstep(.5,.3,r));c=mix(c,vec3(.92,.72,.15),smoothstep(.09,.06,r));}
   else if(ty<4.5){float k=nz(p*vec2(.35,.6)+sd).r+.25*nz(p*1.9+sd).g;c=mix(vec3(.72,.07,.04),vec3(.02),smoothstep(.60,.63,k));c=mix(c,vec3(.86,.82,.72),step(.18,abs(p.y-.5))*step(.80,nz(p*.8+.3).g));}
   else if(ty<5.5){vec2 t=p*vec2(6.,5.);float h=h1(t+sd*40.);vec2 g=fract(t);vec3 k1=mix(hue(h),vec3(.62,.58,.52),.62)*mix(.3,1.,h1(t+7.)),k2=mix(hue(h+.4),vec3(.75,.62,.5),.55)*.85;c=mix(k1,k2,smoothstep(.40,.28,length(g-vec2(.5,.42))));c=mix(vec3(.86,.85,.80),c,step(.05,min(g.x,g.y)));}
   else if(ty<6.5){c=vec3(.87,.87,.84);float r=fract(w.y/.028);c*=1.-.45*step(.62,r)*step(.03,min(w.x,z.x-w.x))*step(w.x/z.x,.55+.4*h1(vec2(floor(w.y/.028),sd*50.)))*step(w.y,z.y-.05)*smoothstep(9.,3.,L);}
   else if(ty<7.5){vec2 d=(p-.5)*2.;float r=length(d);if(r>1.)discard;float an=atan(d.x,d.y)/6.283;float tk=step(.44,abs(fract(an*12.)-.5))*step(.74,r)*step(r,.84);vec2 h=vec2(sin(1.2),cos(1.2)),h2=vec2(sin(4.4),cos(4.4));float hd=max(step(abs(d.x*h.y-d.y*h.x),.045)*step(0.,dot(d,h))*step(dot(d,h),.48),step(abs(d.x*h2.y-d.y*h2.x),.03)*step(0.,dot(d,h2))*step(dot(d,h2),.70));c=sd>.5?mix(vec3(.045,.032,.026),vec3(.78,.75,.68),max(tk,hd)):mix(vec3(.90,.89,.85),vec3(.03),max(tk,hd));c=mix(c,vec3(.20,.10,.06),step(.90,r));bd=1.;}
   else if(ty<8.5){float k=nz(p*.6+sd).r,g=nz(p*1.3-sd).g;c=mix(vec3(.42,.62,.50),vec3(.74,.82,.72),smoothstep(.35,.65,k));c=mix(c,vec3(.30,.55,.36),smoothstep(.55,.75,g)*.6);float dg=abs(p.y-.18-p.x*.72+.12*(k-.5));c=mix(c,vec3(.62,.30,.22),smoothstep(.07,.0,dg)*smoothstep(.15,.4,p.x)*.75);}
   else if(ty<10.5&&ty>9.5){float k=nz(p*.45+sd).r+.2*nz(p*1.3).g;c=mix(vec3(.80,.62,.55),vec3(.60,.10,.08),smoothstep(.50,.66,k));c=mix(c,vec3(.84,.74,.68),smoothstep(.55,.70,nz(p*.7+.37).b)*.8);if(min(p.y,1.-p.y)<.06)c=vec3(.55,.09,.07);}
   else if(ty<11.5&&ty>10.5){c=vec3(.03,.06,.05);for(float i=0.;i<3.;i++){vec2 t=p*vec2(3.+i,4.+i)+i*.37,id=floor(t);float h=h1(id+i*9.+sd*30.);vec2 g=fract(t)-.5-(vec2(h,h1(id+3.))-.5)*.4;float r=length(g);c=mix(c,mix(hue(h*2.)*.6+.3,vec3(.95,.75,.12),step(.6,h)),smoothstep(.30,.27,r)*step(.25,h));c=mix(c,vec3(.08,.05,.04),smoothstep(.10,.08,r)*step(.25,h));}}
   else if(ty<12.5&&ty>11.5){c=mix(vec3(.10,.45,.62),vec3(.35,.72,.82),nz(p*.6+sd).r+p.y*.3-.2);for(float i=0.;i<4.;i++){float x=p.x*(6.+i*1.7)+i*3.3+sd*9.,id=floor(x),fx2=fract(x),h=h1(vec2(id,i+sd*20.)),H=(.92-i*.2)*(.55+.45*h);vec3 pc=hue(h*3.+i*.2)*.55+.06;pc=mix(pc,h<.30?vec3(.45,.03,.08):h<.55?vec3(.02,.03,.05):h<.75?vec3(.02,.22,.34):pc,.72);float roof=H+.10*(1.-abs(fx2-.5)*2.);if(p.y<H)c=pc*(.7+.5*nz(p*3.+i).g);else if(p.y<roof)c=mix(pc.gbr,vec3(.7,.1,.2),.5)*(.8+.4*nz(p*4.).r);vec2 w2=fract(vec2(fx2*2.,p.y*14.));if(p.y<H-.05&&w2.x>.3&&w2.x<.7&&w2.y>.3&&w2.y<.75&&h1(vec2(id,floor(p.y*14.)))>.55)c=vec3(.85,.72,.35)*(.5+.5*h);if(abs(p.y-H)<.006&&fx2>.04)c=vec3(.8);}}
   else if(ty<13.5&&ty>12.5){c=vec3(.74,.72,.68);vec2 t=p*vec2(9.,13.);t.x+=.5*mod(floor(t.y),2.);vec2 id=floor(t),g=fract(t);float h=h1(id+sd*50.),h2=h1(id+17.);float ed=min(min(g.x-.06,.94-g.x),min(g.y-.08,.92-g.y));vec2 cc=abs(p-.5);float inn=step(max(cc.x*1.12,cc.y),.42+.08*(h2-.5));bool bl=nz(id/23.+sd).r+.35*(h-.5)>.50;if(ed>0.&&inn>.5&&h2>.12){c=bl?vec3(.035,.035,.045):vec3(.56,.02,.05);c*=.65+.6*smoothstep(0.,.18,ed)*(.6+.5*g.y);if(fract(h*7.)<.35&&length(g-.5)<.18)c*=.35;}if(abs(p.y-.52)<.006)c=vec3(.8,.78,.74);}
   else if(ty<14.5&&ty>13.5){c=vec3(.80,.78,.76);if(p.y>.80&&p.y<.95&&p.x>.07&&p.x<.93)c=mix(vec3(.62,.12,.16),vec3(.82,.70,.70),step(.62,nz(vec2(p.x*1.4,floor(p.y*22.)*.2)).b));vec2 t=(p-vec2(.07,.10))*vec2(3.49,5.8),g=fract(t);if(p.y<.76&&p.y>.10&&p.x>.07&&p.x<.93&&g.x<.93&&g.y<.92){float h=h1(floor(t)+sd*30.);c=mix(vec3(.10,.09,.10),vec3(.62,.58,.58),nz(g*.45+h).r*1.3-.2);if(h>.78)c=vec3(.60,.13,.17);}if(p.y<.07)c=mix(c,vec3(.6,.15,.18),step(.5,nz(vec2(p.x*2.,.1)).b));}
   else if(ty<15.5&&ty>14.5){float h=fract(sd*17.);vec3 k1=hue(h)*.35+.55,k2=hue(h+.35)*.45+.32,k3=hue(h+.62)*.5+.18;c=mix(k1,k2,smoothstep(.45,.55,nz(p*.32+sd).r));float r=length((p-vec2(.35+.3*h,.5))*vec2(1.,1.15));c=mix(c,k3,smoothstep(.29,.27,r)-smoothstep(.17,.15,r)*(1.-step(.5,fract(h*5.))));c=mix(c,vec3(.92,.90,.85),smoothstep(.03,.02,abs(p.y-.2-.5*h-.18*sin(p.x*7.+sd*9.))));}
   else if(ty<16.5&&ty>15.5){c=mix(vec3(.30,.66,.74),vec3(.12,.42,.60),p.y);c=mix(c,vec3(.80,.12,.06),smoothstep(.12,.11,length((p-vec2(.26,.80))*vec2(z.x/z.y,1.))));c=mix(c,vec3(.03,.05,.06),step(p.y,.30+.20*nz(vec2(p.x*.9,.2)).r+.10*step(.55,fract(p.x*2.6))));c=mix(c,vec3(.12,.20,.10),step(p.y,.16));c=mix(c,vec3(.9),step(abs(p.x-.12),.035)*step(.40,p.y)*step(p.y,.72));}
   else{c=vec3(.68,.07,.06);vec2 t=(p-vec2(.08,.12))*vec2(3.6,4.6);vec2 g=fract(t);if(p.y<.70&&p.y>.12&&p.x>.08&&p.x<.92&&g.x<.86&&g.y<.80)c=mix(hue(h1(t)+.1)*.4+.3,vec3(.8),nz(g*.4+h1(t)).r*.6);if(p.y>.76&&p.y<.88&&p.x>.12&&p.x<.8)c=mix(c,vec3(.95),step(.4,nz(vec2(p.x*2.,.4)).b));}
   c=mix(c,mix(vec3(dot(c,vec3(.33))),c,.6),fz);a=c;if(bd<.012&&ty!=7.)a*=.75;add=vec3(.05)*pow(1.-abs(dot(n,V)),4.);}
 else if(m==18){vec2 t=fract(w/vec2(.055,.04)+vec2(.5*step(.5,fract(w.y/.08)),0.))-.5;float fw=fwidth(w.x/.055);float fd=smoothstep(.9,.3,fw),ho=smoothstep(.34,.26,length(t*vec2(.72,1.)))*fd;if(ho>.6)discard;a=mix(a,a*.45,max(ho*.8,.30*(1.-fd)));a*=.85+.3*nz(w/1.3).r;add=vec3(.05)*(.5+.5*n.y);}
 else if(m==19){add=a*1.75;a=vec3(0);}
 else if(m==20&&vC.r>.7){a*=.66+.14*nz(q/3.7).r+.06*nz(q/.23).g;a*=1.-.13*max(ln1(q.x/.91,.006),ln1(q.y/1.82,.004));}
 else if(m==20){a*=vec3(1.,.90,.77)*(.46+.28*nz(q/3.7).r*.8+.10*nz(q/.4).g);a*=1.-.18*ln1(q.x/.9,.006);}
 else if(m==21){vec2 t=q/.1;a*=.66+.34*h1(t)*.7+.24*(nz(q/1.7).r-.3);float g=max(ln1(t.x,.035),ln1(t.y,.035));a=mix(a,vec3(.20,.155,.13),g*.62);if(top)add=tubes(vP,reflect(-V,n),f)*.05;}
 else if(m==24){a*=.80+.10*nz(q/2.9).r+.12*nz(q/.31).g;a*=1.-.38*smoothstep(.60,.72,nz(q*2.1).b)*smoothstep(9.,2.,L);a*=1.-.10*max(ln1(q.x/.91,.004),ln1(q.y/1.82,.002));}
 else if(m==22){float y=side?(vP.y-f*3.8):1.;a*=.96+.07*nz(vec2(q.x+q.y,vP.y)/4.3).r;a=mix(a*vec3(.82,.735,.60),a,smoothstep(-.05,1.25,y+.35*(nz(vec2(q.x+q.y,0.)/2.).g-.3)));a*=mix(1.,.86,smoothstep(2.5,3.3,y));if(side&&y<.105&&y>-.05){a=vec3(.30,.235,.17);}}
 else if(m==30){a*=vec3(.70,.72,.66);a*=.93+.10*nz(vec2(q.x+q.y,vP.y)/3.1).r;a=mix(a,a*vec3(.86,.80,.68),.55*nz(vec2(q.x+q.y,vP.y)/1.7).g);}
 else if(m==23){vec3 s=nz(vP.xz*8.3+vP.y).rgb;a*=.84+.28*s.r;a=mix(a,vec3(.14),smoothstep(.62,.72,nz(vP.zx*21.).g)*.24);add=vec3(.05);}
 else if(m==25&&side){float y=w.y/.035;a*=mix(.35,1.05,smoothstep(.15,.75,fract(y)));}
 else if(m==26){vec2 t=vS.x>vS.z?q.yx:q;float pl=t.x/.152,h=h1(vec2(floor(pl),floor(t.y/.914+h1(vec2(floor(pl),5.))*3.)));a*=.94+.05*h+.16*(nz(q/2.9).r-.5)+.06*(nz(vec2(t.x*3.,t.y*.35)).g-.5);float g=ln1(pl,.01);a*=1.-.045*g;
   if(top){vec3 nn=normalize(n+vec3(nz(q/.9).r-.5,0.,nz(q/.9).g-.5)*.012);vec3 rd=reflect(-V,nn);float fr=.045+.75*pow(1.-max(dot(nn,V),0.),4.);add=tubes(vP,rd,f)*(.42+1.3*fr)*(1.-.1*g);a*=1.-.5*fr;add+=fr*vec3(.52,.47,.38)*mix(.55,1.,smoothstep(0.,.5,rd.y));}}
 else if(m==27){vec3 ax=vS.x>vS.y&&vS.x>vS.z?vec3(1,0,0):vS.y>vS.z?vec3(0,1,0):vec3(0,0,1);vec3 t=normalize(cross(ax,vO));vec3 pc=vQ-vec3(.5,.5,.5);float k=2.*dot(pc,t);vec3 ln=normalize(vO+t*k*1.1);float c=uBr.x,s=uBr.y;n=normalize(vec3(c*ln.x-s*ln.z,ln.y,s*ln.x+c*ln.z));add=vec3(.10)*pow(max(n.y,0.),6.);}
 else if(m==28){float r=max(dot(reflect(-V,n),vec3(0.,1.,0.)),0.);a*=.92+.12*n.y;add=a*.16*pow(r,14.)+vec3(.10)*pow(1.-abs(dot(n,V)),4.);}
 else if(m==29){a*=.80+.22*h1(q/.014)+.16*nz(q/.8).r;}
 vec3 c;if(m==15){float ao=.8;if(a.r>3.){a-=4.;vec2 t=q/.16;float h=h1(t+1.),g=h1(t+31.),md=smoothstep(1.,.35,max(fwidth(t.x),fwidth(t.y)));vec3 k=h<.64?a:h<.80?a*vec3(.56,.52,.53):a*vec3(.74,.70,.70);a=mix(a*.88,k*(.9+.2*g),md)*(1.-.42*max(ln1(t.x,.035),ln1(t.y,.035)));ao=mix(.42,.8,smoothstep(.3,1.,vQ.z));}/* 屋根の下の道 */float sh=shadowAt(vP,n);c=lit(a,n,vP,sh,ao)*(ao<.79?ao/.8:1.);}else c=indoor(a,n,vP)+add;
 o=fin(fog(c,vP),1.);}`];
SH.solid=[`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;layout(location=3)in vec3 aC;layout(location=4)in float aM;
out vec3 vP,vN,vC;out vec2 vU;flat out float vM;void main(){vP=aP;vN=aN;vC=aC;vU=aU;vM=aM;if(aM>35.5&&aM<36.5){/* 細い線: 遠くで点々にならない太さにする */float w=clamp(length(uCam-aP)*.0011-.02,0.,.055);vP+=(vec3(aN.z,0.,-aN.x)*-1.*aU.x+vec3(0.,1.,0.)*aU.y)*w;vM=5.;}gl_Position=uVP*vec4(vP,1.);}`,SOLID_FS];
// 家・車 (インスタンス) iA=xyz+回転 iS=寸法+種 iC=色
SH.inst=[`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in float aK;layout(location=5)in vec4 iA;layout(location=6)in vec4 iS;layout(location=7)in vec3 iC;
out vec3 vP,vN,vC;out vec2 vU;flat out float vM;void main(){float c=cos(iA.w),s=sin(iA.w);vec3 p=aP*iS.xyz,n=normalize(aN/iS.xyz);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);vN=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);
vP=p+iA.xyz;vC=iS.w>.5?(aK<.5?iC:aK<1.5?vec3(.02,.024,.028):aK<3.5?vec3(.022):aK<4.5?vec3(.62,.64,.65):aK<5.5?vec3(.30,.018,.016):vec3(.30,.31,.32)):aK<.5?vec3(.62,.58,.52)*(.75+.5*iC.g):iC;vU=vec2(dot(aP.xz,vec2(iS.x,iS.z)),p.y);vM=iS.w>.5?(aK<1.5?32.:aK>3.5&&aK<4.5?10.:5.):(aK<.5?1.:7.);gl_Position=uVP*vec4(vP,1.);}`,SOLID_FS];
// 木 iA=xyz+高さ iB=色+種(0丸 1円錐)
SH.tree=[`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in float aK;layout(location=5)in vec4 iA;layout(location=6)in vec4 iB;
out vec3 vP,vN,vC;out float vH,vR;void main(){float H=iA.w;float ph=fract(iA.x*.137+iA.z*.291)*6.28;vec3 p=aP;float c=cos(ph),s=sin(ph);p.xz=mat2(c,-s,s,c)*p.xz;vec3 n=aN;n.xz=mat2(c,-s,s,c)*n.xz;
p*=vec3(iB.w>.5?.62:1.,1.,iB.w>.5?.62:1.)*H;float g=gust(iA.xz);float h=clamp(aP.y,0.,1.1);
float b=h*h*(g*.50+uW*.09)*H*.75*(1.+.22*sin(uT*3.1+ph));b=min(b,H*.72);vec2 fl=vec2(sin(uT*9.+ph*3.+aP.x*7.),cos(uT*8.+ph*2.+aP.z*7.))*h*g*.018*H;
p.xz+=uDir*b+fl;p.y-=b*b/(H*2.2);vR=aK-2.;vP=p+iA.xyz;vN=normalize(n+vec3(uDir.x,-.2,uDir.y)*g*.25*min(aK,1.));vC=aK<.5?(iB.w>6.5?vec3(.062,.053,.047):iB.w>4.5?vec3(.20,.165,.105):iB.w>3.5?vec3(.108,.082,.064):vec3(.105,.080,.062)):iB.rgb*(.62+.48*h);vH=aK<.5?0.:iB.w>2.5&&iB.w<4.5?2.:iB.w>5.5?1.25:1.;gl_Position=uVP*vec4(vP,1.);if(uFocus.y>.5&&(iB.w<2.5||iB.w>3.5)&&length(uCam.xz-iA.xz)<.36*H+.7&&uCam.y>.18*H&&uCam.y<1.08*H&&(aK>.5||length(uCam.xz-iA.xz)<1.2))gl_Position=vec4(0.,0.,-9.,1.);}`,
LIT+`in vec3 vP,vN,vC;in float vH,vR;
float h2(vec2 p){return texture(uNoise,(floor(p)+.5)/256.).b;}
void main(){vec3 n=normalize(vN);
 float hh=min(vH,1.);vec3 gn=abs(normalize(cross(dFdx(vP),dFdy(vP)))),an=vH>.5&&vH<1.5?gn:abs(n);vec2 tq=an.y>max(an.x,an.z)?vP.xz:an.x>an.z?vP.zy:vP.xy;vec3 nz=texture(uNoise,tq/7.).rgb,nf=texture(uNoise,tq/2.3+.31).rgb;float wn=texture(uNoise,vP.xz/34.+vP.y/27.).b;vec3 V=normalize(uCam-vP);float L=length(uCam-vP);if(uFocus.y>.5){vec3 cf=uFocus-uCam;float cl=length(cf),ct=clamp(dot(vP-uCam,cf)/(cl*cl),0.,1.);if(L<1.2||L<cl+1.&&length(vP-uCam-cf*ct)<(vH<.5?.9:1.9))discard;}if(vH>.5){if(uFocus.y<=.5&&L<.7)discard;if(vH<1.5&&L<260.&&abs(dot(n,V))<(.30+.55*nf.r)*step(.42,nf.g+.25*nf.b)*max(0.,1.-L/75.))discard;}if(vH>1.2&&vH<1.4&&uFocus.y<1e9){float g=texture(uNoise,tq/1.7).g*.55+texture(uNoise,tq/.55+.3).r*.45;if(g<mix(.45,.37,smoothstep(20.,90.,L)))discard;}if(vH>1.5)n=normalize(n+vec3(0.,.35,0.));n=normalize(n+((nz-.5)*1.1+vec3(nf.r-.5,nf.g-.5,nf.r-nf.g)*1.3)*hh);vec3 a=vC*(.50+.40*nz.g+.40*nf.r+.45*wn);a=mix(a,a*vec3(.68,.72,.74),hh*smoothstep(.50,.30,nf.g));
 if(vH>.5){float sz=vH>1.5?1.15:vH>1.2?3.4:3.6;vec3 ap=an+.45*(texture(uNoise,(vP.xz+vP.yx*.7)/.9).rgb-.5);float gl=min(length(dFdx(vP)),length(dFdy(vP)))*1.2/sz;vec2 gx=vec2(gl,0.),gy=vec2(0.,gl);vec2 t2=ap.y>max(ap.x,ap.z)?vP.xz:vec2(ap.x>ap.z?vP.z:vP.x,vP.y);vec4 lf=textureGrad(uLf,t2/sz,gx,gy);if(vR>=0.&&(lf.a<.5||vR>.25+.95*lf.g))discard;if(vR<0.&&vH<1.5&&L<60.&&lf.a<.5*smoothstep(60.,30.,L)&&nf.g<.62&&abs(dot(n,V))<.75)discard;
  a=vC*(.72+.34*nz.g+.30*wn)*(.16+2.75*lf.r)*mix(vec3(1.),vec3(1.16,1.05,.72),smoothstep(.3,.7,lf.r))*(.90+.2*lf.g);n=normalize(n+vec3(0.,(lf.b-.45)*.9,0.));}
 float sh=mix(1.,shadowAt(vP,n*2.5),.8);vec3 c=lit(a,n,vP,sh,.55+.45*n.y);float bk=pow(max(dot(normalize(vP-uCam),uSun),0.),3.);c+=vC*SUNC*bk*.5*sh*hh;o=fin(fog(c,vP),1.);}`];
// 欅の先のこまかい枝 (たての面に、数で描いた枝の濃さの絵をはる。半とうめいで重ねる)
SH.twig=[`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=5)in vec4 iA;layout(location=6)in vec4 iB;out vec3 vP,vN;out vec2 vO;flat out float vK;void main(){float H=iA.w,ph=fract(iA.x*.137+iA.z*.291)*6.28,c=cos(ph),s=sin(ph);vK=iB.w>3.5&&iB.w<6.5?1.:0.;float mir=fract(iA.x*3.7)<.5?-1.:1.;vO=iB.w>3.5&&iB.w<6.5?vec2((aN.x*mir*.98+1.)*.25+(fract(iA.z*5.3)<.5?0.:.5),aN.y*.5):vec2(aN.x*mir*.5+.5,aN.y*.5);vec3 p=aP;p.xz=mat2(c,-s,s,c)*p.xz;vec2 d=normalize(p.xz*sign(aN.x));vN=vec3(-d.y,0.,d.x);p*=vec3(.62,1.,.62)*H;vP=p+iA.xyz;gl_Position=uVP*vec4(vP,1.);if(uFocus.y>.5&&length(uCam.xz-iA.xz)<.36*H+.7&&uCam.y>.18*H&&uCam.y<1.08*H)gl_Position=vec4(0.,0.,-9.,1.);}`,
LIT+`uniform sampler2D uTw;in vec3 vP,vN;in vec2 vO;flat in float vK;void main(){float L=length(uCam-vP),k=abs(dot(normalize(vN),(uCam-vP)/L));float a=texture(uTw,vO).r;a=vK>.5?a*.9*mix(1.,.66,smoothstep(12.,40.,L)):mix(a*.8,smoothstep(mix(.42,.10,smoothstep(8.,45.,L)),mix(.80,.50,smoothstep(8.,45.,L)),a),.75)*smoothstep(5.,16.,L)*mix(1.25,1.,smoothstep(12.,40.,L))*mix(1.,mix(.55,.75,vK),smoothstep(14.,90.,L))*smoothstep(.04,.5,k)*smoothstep(.6,2.2,L);if(a<.01)discard;o=fin(fog(lit(mix(vec3(.052,.041,.035),vec3(.112,.098,.084),vK),vec3(0.,.6,.8),vP,1.,.8),vP),1.);o.a=a*.92;}`];
// 山
SH.hill=[`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;out vec3 vP,vN;void main(){vP=aP;vN=aN;gl_Position=uVP*vec4(aP,1.);}`,
LIT+`in vec3 vP,vN;void main(){float L=length(vP-uCam);vec3 n=normalize(vN);float fa=smoothstep(900.,3500.,L);vec3 a1=mix(texture(uNoise,vP.xz/310.).rgb,texture(uNoise,vP.xz/1700.).rgb,.35+.4*fa),a2=mix(texture(uNoise,mat2(.8,.6,-.6,.8)*vP.xz/67.+vP.y/90.).rgb,texture(uNoise,vP.zx/480.).rgb,fa);n=normalize(n+vec3(a2.r-.5,0.,a2.g-.5)*1.5+vec3(a1.g-.5,0.,a1.r-.5)*.8);
 vec3 a=mix(vec3(.040,.072,.030),vec3(.15,.085,.035),smoothstep(.50,.72,a1.r*.6+a2.g*.4));a=mix(a,vec3(.14,.13,.05),smoothstep(.55,.75,a1.g)*.5);a*=.7+.6*a2.b*(1.-fa)+.3*fa;float sn=smoothstep(360.,560.,vP.y+(a1.r-.5)*260.)*step(8500.,length(vP.xz));a=mix(a,vec3(.85,.88,.95),sn);
 o=fin(fog(lit(a,n,vP,1.,.9),vP),1.);}`];
// 空
SH.sky=[`layout(location=0)in vec3 aP;uniform mat4 uIVP;out vec3 vD;void main(){vec4 q=uIVP*vec4(aP.xy,1.,1.);vD=q.xyz/q.w-uCam;gl_Position=vec4(aP.xy,1.,1.);}`,
LIT+`in vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=mix(vec3(.66,.74,.83),vec3(.20,.38,.66),smoothstep(0.,.55,d.y));float s=max(dot(d,GLOW),0.);c+=vec3(.6,.36,.06)*pow(s,5.)*smoothstep(.7,.0,d.y);
 if(d.y>.005){vec2 q=d.xz/(d.y+.09);vec2 al=vec2(dot(q,uDir),dot(q,vec2(-uDir.y,uDir.x)));vec2 mv=vec2(uO3.x*9.,0.);
  float n=texture(uNoise,vec2(al.x*.15,al.y*.22)-mv*.5).r*.62+texture(uNoise,vec2(al.x*.36,al.y*.52)-mv).g*.26+texture(uNoise,vec2(al.x*.45,al.y*1.0)-mv*2.).r*.12;
  float n8=texture(uNoise,vec2(al.x*.24,al.y*.42)-mv*1.4+.61).r;n+=(n8-.5)*.16;float cv=smoothstep(.33,.52,n),dk=smoothstep(.50,.74,n+.10*(n8-.5));vec3 cc=mix(vec3(1.02,1.03,1.03),vec3(.36,.41,.47),dk);cc*=mix(vec3(1.),vec3(1.12,1.,.80),pow(s,3.));cc+=vec3(.32,.17,-.05)*pow(s,3.)*(1.-.55*dk);
  float ci=texture(uNoise,vec2(al.x*.07,al.y*.09)-mv*.25+.37).g;c=mix(c,vec3(.98,1.,1.02),smoothstep(.45,.75,ci)*.30);
  c=mix(c,cc,cv*.92);}
 c=mix(c,skyc(d)*1.12,smoothstep(.16,.0,d.y)*.75);
 c=mix(c,vec3(.80,.62,.42),uDust*.40*exp(-max(d.y,0.)*9.));o=fin(c,1.);}`];
// 舞う葉・レポート用紙
SH.leaf=[`layout(location=0)in vec3 aP;layout(location=5)in vec4 iA;layout(location=6)in vec4 iB;out vec3 vP,vN,vC;out vec2 vQ;flat out float vK;
void main(){vec3 B=vec3(170.,62.,170.);float k=iB.x;vec3 w=vec3(uDir.x,0.,uDir.y);float sp=.65+.7*iB.y;float y0=max(uFocus.y-34.,0.);
 vec3 b=iA.xyz*B+w*uTravel*sp;vec3 lo=vec3(uFocus.x-85.,y0,uFocus.z-85.);vec3 p=vec3(mod(b.x-lo.x,B.x)+lo.x,0.,mod(b.z-lo.z,B.z)+lo.z);
 float hh=fract(iA.y+uT*.021*(.5+iB.z));p.y=y0+.4+B.y*hh*hh*(3.-2.*hh);float t=uT*(1.6+iB.z*2.)+iA.w*40.;float g=gust(p.xz);
 p+=vec3(sin(t*1.1),sin(t*1.7)*.8,cos(t*.9))*(1.2+g*1.8);
 float a1=t*(2.+g*3.),a2=t*1.7+iA.x*9.;float ca=cos(a1),sa=sin(a1),cb=cos(a2),sb=sin(a2);vec3 X=vec3(cb,sa*sb,ca*sb),Y=vec3(0.,ca,-sa);
 float S=k>.5?.55:.17+.22*iB.w*iB.w+.05;vec3 off=X*aP.x*S*(k>.5?.75:1.)+Y*aP.y*S*(k>.5?1.05:.8);off+=w*dot(off,w)*min(g,1.7)*1.0;
 float d=length(p-uCam);off*=1.+smoothstep(50.,150.,d)*.7;float vis=step(fract(iB.w*7.13+iA.w),.05+smoothstep(.35,1.9,g)*.95)*smoothstep(8.,15.,d);if(k>.5)vis*=step(iB.y,uW*.9);
 vP=p+off*vis;vN=normalize(cross(X,Y));vQ=aP.xy;vK=k;float r=iB.z;vC=k>.5?vec3(.72,.72,.69):r<.42?vec3(.44,.27,.035):r<.74?vec3(.30,.10,.025):r<.92?vec3(.17,.075,.03):vec3(.13,.17,.04);gl_Position=uVP*vec4(vP,1.);}`,
LIT+`in vec3 vP,vN,vC;in vec2 vQ;flat in float vK;void main(){if(vK<.5&&abs(vQ.y)>.95*(1.-vQ.x*vQ.x))discard;vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 a=vC;
 if(vK>.5){float l=step(.6,fract(vQ.y*5.))*step(abs(vQ.x),.8);a*=1.-l*.25;}else a*=1.-.3*step(abs(vQ.y),.07);
 vec3 c=a*(SUNC*(max(dot(n,uSun),0.)*.8+.22)+amb(n)*.8);o=fin(fog(c,vP),1.);}`];
// 風の筋
SH.streak=[`layout(location=0)in vec3 aP;layout(location=5)in vec4 iA;layout(location=6)in vec4 iB;out float vA;out vec2 vQ;
vec3 pt(float s,vec3 b,float len){float x=s*len;vec3 w=vec3(uDir.x,0.,uDir.y),r=vec3(-uDir.y,0.,uDir.x);float th=smoothstep(.50,.92,s)*2.*PI*step(.74,iB.y);float R=4.+6.*iB.z;
 vec3 p=b+w*(x-smoothstep(.5,.92,s)*len*.16*step(.74,iB.y))+r*sin(x*.035+iB.x*6.)*5.*iB.z;p.y+=sin(x*.05+iB.w*6.)*2.5;p+=w*R*sin(th)+vec3(0,1,0)*R*(1.-cos(th));return p;}
void main(){float B=460.;vec3 w=vec3(uDir.x,0.,uDir.y);float len=70.+110.*iB.w;vec2 lo=uFocus.xz-B*.5;vec3 b=vec3(iA.x*B,0.,iA.z*B)+w*uTravel*(1.5+iB.x*.6);b.xz=mod(b.xz-lo,B)+lo;
 b.y=max(uFocus.y-55.,0.)+4.+iA.y*iA.y*95.;b-=w*len*.5;float s=aP.x;vec3 p=pt(s,b,len),q=pt(s+.012,b,len);vec3 T=normalize(q-p),V=normalize(p-uCam);vec3 S=normalize(cross(T,V)+1e-4);
 float d=length(p-uCam);float wd=(.10+d*.0016)*(.6+.8*iB.z)*sin(PI*s);p+=S*aP.y*wd;
 float life=fract(uT*(.28+.2*iB.x)+iA.w);float head=smoothstep(0.,.35,life*1.35-s)*smoothstep(1.35,.65,life*1.35-s+.35);
 vA=head*sin(PI*s)*smoothstep(12.,40.,d)*smoothstep(330.,150.,d)*clamp(uW*.75-.12+gust(b.xz)*.25,0.,1.)*step(iB.y*.0+iA.w*.999,.35+uW*.6);vQ=vec2(s,aP.y);gl_Position=uVP*vec4(p,1.);}`,
LIT+`in float vA;in vec2 vQ;void main(){float a=vA*(1.-vQ.y*vQ.y)*.62;if(a<.004)discard;o=vec4(1.,.985,.95,a);}`];
// 砂煙のかたまり
SH.puff=[`layout(location=0)in vec3 aP;layout(location=5)in vec4 iA;layout(location=6)in vec4 iB;out vec2 vQ;out float vA;out vec3 vP;
void main(){float B=620.;vec3 w=vec3(uDir.x,0.,uDir.y);vec2 lo=uFocus.xz-B*.5;vec3 p=vec3(iA.x*B,0.,iA.z*B)+w*uTravel*(.75+.3*iB.x);p.xz=mod(p.xz-lo,B)+lo;float g=gust(p.xz);float S=14.+22.*iB.y;p.y=S*.32+iB.z*6.;
 vec3 F=normalize(p-uCam);vec3 X=normalize(cross(F,vec3(0,1,0))),Y=cross(X,F);float d=length(p-uCam);p+=(X*aP.x*1.7+Y*aP.y*.75)*S;vQ=aP.xy;vA=smoothstep(.55,1.7,g)*smoothstep(25.,90.,d)*smoothstep(310.,200.,length(p.xz-uFocus.xz))*(.35+.65*iB.w);vP=p;gl_Position=uVP*vec4(p,1.);}`,
LIT+`in vec2 vQ;in float vA;in vec3 vP;void main(){float r=dot(vQ,vQ);if(r>1.||vA<.01)discard;float n=texture(uNoise,vQ*.22+vP.xz/300.-uO1).r;float a=vA*(1.-r)*(1.-r)*smoothstep(.36,.62,n)*.62;a*=smoothstep(0.,4.,vP.y);o=vec4(fin(fog(vec3(1.15,.88,.58),vP),1.).rgb,a);}`];
// 旗
SH.flag=[`layout(location=0)in vec3 aP;layout(location=5)in vec4 iA;layout(location=6)in vec4 iB;out vec3 vP,vN,vC;
vec3 f(vec2 q){float g=.12+.9*min(gust(iA.xz),1.2),v=.2+.8*min(uW,1.);float x=q.x*iA.w*1.5;float w=(sin(q.x*7.-uT*9.*step(.3,uW)+iA.x)*.32+sin(q.x*15.+q.y*3.-uT*17.*step(.3,uW))*.07)*v*q.x*iA.w/2.;vec3 d=vec3(uDir.x,0.,uDir.y),r=vec3(-uDir.y,0.,uDir.x);return iA.xyz+d*x*min(g,1.)+r*w-vec3(0,1,0)*(q.y*iA.w+q.x*q.x*iA.w*max(1.-g,0.)*.9);}
void main(){vP=f(aP.xy);vec3 a=f(aP.xy+vec2(.02,0.))-vP,b=f(aP.xy+vec2(0.,.02))-vP;vN=normalize(cross(a,b));float k=step(.34,aP.y)*step(aP.y,.67);vC=mix(iB.rgb,vec3(.9),k*iB.w);gl_Position=uVP*vec4(vP,1.);}`,
LIT+`in vec3 vP,vN,vC;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 c=vC*(SUNC*(max(dot(n,uSun),0.)+.25*max(-dot(n,uSun),0.))+amb(n));o=fin(fog(c,vP),1.);}`];
// 人と鬼: aK=体の部分 0胴 1頭 2,3左腕 4,5右腕 6,7左脚 8,9右脚 10はちまきの端  aM 0そのまま 1個体の色 2とら模様 3つや
const RIG=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in float aK;layout(location=4)in float aM;layout(location=5)in vec4 iA;layout(location=6)in vec4 iB;layout(location=7)in vec4 iC;uniform vec4 uJ;
void rx(inout vec3 p,inout vec3 n,vec2 v,float a){float c=cos(a),s=sin(a);p.yz-=v;p.yz=vec2(c*p.y-s*p.z,s*p.y+c*p.z);p.yz+=v;n.yz=vec2(c*n.y-s*n.z,s*n.y+c*n.z);}
void rig(out vec3 p,out vec3 n){p=aP;n=aN;float ph=iB.x,r=iB.y,re=max(iB.z,0.),ch=max(-iB.z,0.),fall=iB.w;float s=sin(ph),c=cos(ph);
 float k=aK;bool L=k==2.||k==3.||k==6.||k==7.;float sg=L?1.:-1.;
 if(k>1.5&&k<5.5){if(k==3.||k==5.)rx(p,n,vec2(uJ.y,0.),mix(-.25,-1.55,clamp(r,0.,1.))*(1.-.75*max(re,ch)));rx(p,n,vec2(uJ.x,0.),mix(mix(sg*s*.95*r+.05,-1.55+sg*.18*s,re),-2.85+.2*sin(ph*2.+sg),ch));}
 if(k>5.5&&k<9.5){float q=sg*c;if(k==7.||k==9.)rx(p,n,vec2(uJ.w,0.),r*(.35+1.25*max(q,0.)));rx(p,n,vec2(uJ.z,0.),-sg*s*.95*r-.12*r);}
 if(k==10.){float d=max(-aP.z-.2,0.),q=clamp(r*1.6,0.,1.);/* 止まっている時は頭の後ろにたれる。走ると後ろへなびく */vec3 h=vec3(p.x*(1.+d*.6),1.60-d*.93+d*d*.1,-.222-.035*sin(d*7.)-.02*step(.12,d));vec3 g=vec3(p.x+sin(uT*13.+d*9.+iA.x)*d*.3,p.y-.1*d+sin(uT*17.+d*7.)*d*.2,p.z);p=mix(h,g,q);}
 if(k<1.5||k==10.||k<5.5){float tw=s*.13*r*(k==1.||k==10.?-.3:1.);float cc=cos(tw),ss=sin(tw);p.xz=mat2(cc,-ss,ss,cc)*p.xz;n.xz=mat2(cc,-ss,ss,cc)*n.xz;}
 if(k<5.5||k==10.)p.y+=.012*sin(uT*2.2+iA.z)*(1.-r);
 rx(p,n,vec2(.1,0.),.15*r);p.y+=(abs(c)*.10-.02)*r+ch*abs(sin(ph*1.0))*.22;
 if(fall>0.){rx(p,n,vec2(.15,0.),-1.5*fall);p.y+=.12*fall;}
 p*=mod(iC.w,10.);float a=iA.w,ca=cos(a),sa=sin(a);p=vec3(ca*p.x+sa*p.z,p.y,-sa*p.x+ca*p.z)+iA.xyz;n=vec3(ca*n.x+sa*n.z,n.y,-sa*n.x+ca*n.z);}
`;
SH.char=[RIG+`out vec3 vP,vN,vC,vO;flat out float vM,vI;void main(){vI=step(9.,iC.w);vec3 p,n;rig(p,n);vP=p;vN=n;vO=aP;vM=aM;vC=aM==1.?iC.rgb*aC:aC;gl_Position=uVP*vec4(p,1.);}`,
LIT+IND+`in vec3 vP,vN,vC,vO;flat in float vM,vI;void main(){vec3 n=normalize(vN),V=normalize(uCam-vP);vec3 a=vC;if(vM==2.){float an=atan(vO.x,vO.z);float w=sin(vO.y*46.+sin(an*3.)*1.7+sin(an*7.+vO.y*20.)*.8);a=mix(vec3(.92,.50,.03),vec3(.03,.025,.02),smoothstep(.25,.45,w));}
 if(vI>.5){float rm=pow(1.-max(dot(n,V),0.),3.);vec3 c=indoor(a,n,vP)*(1.+.15*n.y)+(a*.4+.05)*rm*.5;if(vM==3.)c+=.25*pow(max(reflect(-V,n).y,0.),20.);o=fin(c,1.);return;}
 float sh=shadowAt(vec3(vP.x,max(vP.y,.4),vP.z),n);float wr=max(dot(n,uSun)*.75+.25,0.);vec3 c=a*(SUNC*wr*sh*mix(cloudSh(vP.xz),1.,.4)+amb(n)*1.15);float rim=pow(1.-max(dot(n,V),0.),3.);c+=(a*.6+.08)*rim*(SUNC*.5*sh*max(dot(-V,uSun)*.6+.5,0.)+.3);if(vM==3.)c+=SUNC*pow(max(dot(reflect(-V,n),uSun),0.),30.)*.6*sh+skyc(reflect(-V,n))*.12;
 o=fin(fog(c,vP),1.);}`];
SH.shad=[RIG+`out vec3 vP;flat out float vI;void main(){vec3 p,n;rig(p,n);vI=step(9.,iC.w);if(vI>.5)p=vec3(p.x,iA.y+.045,p.z);else{p-=uSun*(max(p.y-iA.y,0.)/uSun.y);p.y=iA.y+.035;}vP=p;gl_Position=uVP*vec4(p,1.);}`,
LIT+`in vec3 vP;flat in float vI;void main(){o=vI>.5?vec4(.05,.04,.03,.34):vec4(.05,.05,.06,.26*shadowAt(vP,vec3(0,1,0))+.06);}`];
// 看板・単位コイン・うちわ (文字の絵を貼る)
SH.tex=[`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;layout(location=5)in vec4 iA;layout(location=6)in vec4 iB;out vec3 vP,vN;out vec2 vU;flat out float vI;void main(){vI=iB.w;float c=cos(iA.w),s=sin(iA.w);vec3 p=aP*iB.x;p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);vP=p+iA.xyz;vN=vec3(c*aN.x+s*aN.z,aN.y,-s*aN.x+c*aN.z);vU=aU+iB.yz;gl_Position=uVP*vec4(vP,1.);}`,
LIT+IND+`in vec3 vP,vN;in vec2 vU;flat in float vI;uniform sampler2D uAt;uniform float uGlow;void main(){vec4 t=texture(uAt,vU);if(t.a<.5)discard;vec3 a=pow(t.rgb,vec3(2.2));vec3 n=normalize(vN),V=normalize(uCam-vP);if(dot(n,V)<0.)n=-n;if(vI>.5){vec3 c=indoor(a,n,vP)+a*uGlow;if(uGlow>.1)c+=.35*pow(max(reflect(-V,n).y,0.),12.);o=fin(c,1.);return;}float sh=shadowAt(vP,n);vec3 c=lit(a,n,vP,sh,1.)+a*uGlow;if(uGlow>.1)c+=SUNC*pow(max(dot(reflect(-V,n),uSun),0.),20.)*.5;o=fin(fog(c,vP),1.);}`];
// 足もとの草
SH.tuft=[`layout(location=0)in vec3 aP;layout(location=5)in vec4 iA;uniform sampler2D uA,uB,uC;out vec3 vP;out float vH;out float vR;
void main(){float B=44.;vec2 lo=uFocus.xz-B*.5;vec2 q=mod(iA.xy*B-lo,B)+lo;vec2 uv=q/1024.+.5;vec4 a=textureLod(uA,uv,0.),b=textureLod(uB,uv,0.),cc=textureLod(uC,uv,0.);float m=step(cc.r+cc.g+cc.a,.2)*step(.62,a.g)*step(a.r,.25)*step(a.b,.2)*step(b.r,.3)*step(b.a,.3)*b.b;float d=length(q-uFocus.xz);m*=smoothstep(22.,15.,d);
float n=textureLod(uNoise,q/9.,0.).g;float H=(.05+.12*iA.z*iA.z+.06*n)*m*step(.45,fract(iA.w*7.3));float an=iA.w*6.28;vec3 p=aP;p.xz=mat2(cos(an),-sin(an),sin(an),cos(an))*p.xz*(.6+iA.z*.8)*step(.01,m);p.y*=H;float g=gust(q);p.xz+=uDir*aP.y*aP.y*H*(g*.7+.15*sin(uT*4.+q.x*2.));vP=vec3(q.x,0.,q.y)+p;vH=aP.y;vR=iA.z*.6+n*.4;gl_Position=uVP*vec4(vP,1.);}`,
LIT+`in vec3 vP;in float vH,vR;void main(){vec3 a=mix(vec3(.10,.12,.05),vec3(.30,.245,.13),vR)*(.45+.75*vH);float sh=shadowAt(vP,vec3(0,1,0));o=fin(fog(lit(a,vec3(0,1,0),vP,sh,.9),vP),1.);}`];
// けむり・きらめき (iB.a>1 は光の柱)
SH.part=[`layout(location=0)in vec3 aP;layout(location=5)in vec4 iA;layout(location=6)in vec4 iB;out vec2 vQ;out vec4 vC;out float vK;void main(){vec3 F=normalize(iA.xyz-uCam);vec3 X=normalize(cross(F,vec3(0,1,0))),Y=cross(X,F);float k=step(1.,iB.a);vec3 p=iA.xyz+(k>.5?X*aP.x*iA.w+vec3(0,1,0)*(aP.y+1.)*4.5:(X*aP.x+Y*aP.y)*iA.w);vQ=aP.xy;vC=vec4(iB.rgb,iB.a-k);vK=k;gl_Position=uVP*vec4(p,1.);}`,
LIT+`in vec2 vQ;in vec4 vC;in float vK;void main(){float a;if(vK>.5){a=(1.-vQ.x*vQ.x);a*=a*(.5-.5*vQ.y)*smoothstep(-1.,-.86,vQ.y);}else{float r=dot(vQ,vQ);if(r>1.)discard;a=(1.-r)*(1.-r);}o=vec4(vC.rgb,vC.a*a);}`];
// 入口の、中がすけて見えるガラス: 明るい空と木がうすく映る
SH.glass=[`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;out vec3 vP,vN;void main(){vP=aP;vN=aN;gl_Position=uVP*vec4(aP,1.);}`,
LIT+`in vec3 vP,vN;void main(){vec3 V=normalize(vP-uCam),N=vN*-sign(dot(V,vN));float c=max(-dot(V,N),0.),F=pow(1.-c,4.);vec3 R=reflect(V,N);float n=textureLod(uNoise,vec2(atan(R.x,R.z)*.9,R.y*1.1),0.).g,t=smoothstep(.02,.3,R.y+n*.34-.22);vec3 k=mix(vec3(.10,.12,.09),skyc(R)*.95,t);float L=length(vP-uCam),e=dot(vN,V)<0.?mix(.3,.8,smoothstep(1.5,13.,L)):.08;o=vec4(fin(mix(k,vec3(.035,.045,.045),e>.1?.55*(1.-t*.6):0.),1.).rgb,clamp(e+.16*t+.5*F,0.,.9));}`];
// 影
const DFS=`void main(){}`;
SH.dsolid=[`layout(location=0)in vec3 aP;void main(){gl_Position=uVP*vec4(aP,1.);}`,DFS];
SH.dtree=[`layout(location=0)in vec3 aP;layout(location=5)in vec4 iA;layout(location=6)in vec4 iB;void main(){vec3 p=aP*vec3(iB.w>.5?.62:1.,1.,iB.w>.5?.62:1.)*iA.w;p.xz+=uDir*aP.y*aP.y*iA.w*.16;gl_Position=uVP*vec4(p+iA.xyz,1.);}`,DFS];
SH.dinst=[`layout(location=0)in vec3 aP;layout(location=5)in vec4 iA;layout(location=6)in vec4 iS;void main(){float c=cos(iA.w),s=sin(iA.w);vec3 p=aP*iS.xyz;gl_Position=uVP*vec4(vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+iA.xyz,1.);}`,DFS];
