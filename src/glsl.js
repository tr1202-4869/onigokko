// ---------- シェーダー ----------
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;
uniform mat4 uVP,uSM;uniform vec3 uCam,uSun,uFocus;uniform float uT,uW,uTravel,uDust,uFlash;uniform vec2 uO1,uO2,uO3,uDir;
uniform sampler2D uNoise;uniform sampler2DShadow uShadow;
const float PI=3.14159265;
float gust(vec2 p){float n=textureLod(uNoise,p/420.-uO1,0.).r*.68+textureLod(uNoise,p/130.-uO2,0.).g*.32;return uW*(.4+1.35*smoothstep(.42,.66,n));}
`;
const LIT=`
const vec3 SUNC=vec3(3.5,2.55,1.55);
vec3 skyc(vec3 d){float h=max(d.y,0.);float s=max(dot(d,uSun),0.);vec3 z=vec3(.07,.19,.46),m=vec3(.30,.49,.72),b=mix(vec3(.58,.68,.80),vec3(1.05,.76,.46),smoothstep(-.35,.8,dot(normalize(d.xz),normalize(uSun.xz))));vec3 c=mix(b,m,smoothstep(0.,.20,h));c=mix(c,z,smoothstep(.14,.75,h));
 c+=vec3(1.,.55,.22)*(pow(s,6.)*.35+pow(s,60.)*.7);return c;}
float cloudSh(vec2 p){return mix(.34,1.,smoothstep(.60,.44,texture(uNoise,p/1900.-uO3).r));}
float shadowAt(vec3 p,vec3 n){vec4 q=uSM*vec4(p+n*.22,1.);vec3 s=q.xyz*.5+.5;if(s.x<.01||s.y<.01||s.x>.99||s.y>.99||s.z>1.)return 1.;
 s.z-=.0005;float t=1./2048.;return .25*(texture(uShadow,s+vec3(-.6*t,-.4*t,0))+texture(uShadow,s+vec3(.6*t,-.5*t,0))+texture(uShadow,s+vec3(-.4*t,.6*t,0))+texture(uShadow,s+vec3(.5*t,.5*t,0)));}
vec3 amb(vec3 n){return mix(vec3(.30,.26,.22),vec3(.40,.54,.80),n.y*.5+.5)*.82;}
vec3 lit(vec3 a,vec3 n,vec3 p,float sh,float ao){float d=max(dot(n,uSun),0.);return a*(SUNC*d*sh*cloudSh(p.xz)+amb(n)*ao);}
vec3 fog(vec3 c,vec3 p){vec3 v=p-uCam;float L=length(v);vec3 d=v/L;float f=1.-exp(-L*.000045-max(L-900.,0.)*.00004);
 float dn=uDust*(1.-exp(-L*.0006))*exp(-max(p.y,0.)*.02)*.42;vec3 fc=skyc(normalize(vec3(d.x,.03,d.z)))*.80;c=mix(c,fc,clamp(f,0.,1.));return mix(c,vec3(.80,.62,.42),dn);}
vec4 fin(vec3 c,float a){c*=.86+uFlash;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.10);c=mix(c,c*c*(3.-2.*c),.38);return vec4(clamp(c,0.,1.),a);}
out vec4 o;
`;
const SH={};
// 地面
SH.ground=[`layout(location=0)in vec3 aP;out vec3 vP;void main(){vP=aP;gl_Position=uVP*vec4(aP,1.);}`,
LIT+`in vec3 vP;uniform sampler2D uA,uB,uF,uOc;
float h21(vec2 p){return texture(uNoise,(floor(p)+.5)/256.).b;}
float sharp(float x,float w){return smoothstep(.5-w,.5+w,x);}
void main(){vec2 p=vP.xz;vec3 V=normalize(uCam-vP);float L=length(uCam-vP);float nr=smoothstep(26.,3.,L),md=smoothstep(90.,15.,L);
 vec4 n1=texture(uNoise,p/37.),n2=texture(uNoise,p/9.),n3=texture(uNoise,p/260.),n4=texture(uNoise,p/2.1),n5=texture(uNoise,p.yx/.83);
 vec2 uv=p/1024.+.5;vec4 A=vec4(0),B=vec4(0);if(uv.x>0.&&uv.y>0.&&uv.x<1.&&uv.y<1.){vec2 wb=(n4.rg-.5)*.00012;A=texture(uA,uv+wb*.5);B=texture(uB,uv);}
 float w=mix(.5,.13,md);float curb=0.;
 if(L<420.){float r=A.r;curb=smoothstep(.27,.33,r)*(1.-smoothstep(.49,.54,r))*md*step(.02,B.b);A.r=sharp(r,w);A.g=sharp(A.g,w+.12);A.b=sharp(A.b,w);A.a=sharp(A.a,w);B.r=sharp(B.r,w);B.g=sharp(B.g,w+.05);}
 vec4 F=texture(uF,p/10000.+.5);
 vec3 fld=mix(vec3(.24,.21,.10),vec3(.13,.19,.055),smoothstep(.4,.6,h21(p/vec2(74.,31.))));
 vec3 town=mix(vec3(.22,.21,.19),vec3(.30,.29,.27),n1.r);
 vec3 a=mix(fld,town,F.b);a=mix(a,vec3(.055,.08,.03),F.a);a=mix(a,vec3(.15,.155,.16),F.r);float wat=F.g*(1.-B.b);
 vec3 grass=mix(vec3(.105,.15,.04),vec3(.22,.20,.075),smoothstep(.35,.65,n1.r*.6+n3.g*.4));grass*=.8+.45*n2.g;grass*=mix(1.,.55+.9*n4.r,md*.8);grass*=mix(1.,.6+.8*n5.g,nr*.7);
 float lf=smoothstep(.70,.76,n5.b)*nr*smoothstep(.45,.62,n2.r);grass=mix(grass,mix(vec3(.42,.23,.04),vec3(.30,.10,.03),n4.g),lf*.7);
 grass=mix(grass,vec3(.17,.12,.07)*(.75+.5*n2.r),B.a);
 vec3 asp=mix(vec3(.120,.125,.132),vec3(.175,.175,.17),n1.g)*(.9+.2*n2.r);asp*=mix(1.,.72+.56*n5.b,nr*.75)*mix(1.,.86+.28*n4.r,md);float cr=smoothstep(.93,.985,texture(uNoise,p/19.+.3).a);asp*=1.-.5*cr*md;
 vec2 tq=p/vec2(.6);tq.x+=.5*mod(floor(tq.y),2.);vec2 tf=abs(fract(tq)-.5);float fw=fwidth(tq.y)+fwidth(tq.x);float jo=smoothstep(.43-fw,.47,max(tf.x,tf.y))*smoothstep(1.,.25,fw);
 vec3 pav=mix(vec3(.36,.32,.28),vec3(.46,.41,.35),n2.g);pav*=mix(1.,.86+.28*h21(tq+11.),md);pav*=1.-.32*jo;pav*=mix(1.,.8+.4*n5.b,nr*.5);
 vec3 dirt=mix(vec3(.50,.36,.21),vec3(.62,.47,.29),n1.r)*(.8+.4*n4.g*md);
 vec3 k=mix(vec3(.33,.31,.28)*(.85+.3*n4.r),pav,B.r);k=mix(k,grass,A.g);k=mix(k,dirt,A.a);k=mix(k,asp,A.r);k=mix(k,vec3(.40,.39,.37)*(.8+.4*n4.g),curb*.9);k=mix(k,vec3(.78)*(.75+.4*n4.r),B.g*.8*smoothstep(.2,.45,n4.g+.12));
 a=mix(a,k,B.b);wat=max(wat,A.b*B.b);
 float g=gust(p);float gr=A.g*B.b;float wave=texture(uNoise,p/46.-uO2*3.).r;a*=1.+gr*(smoothstep(.45,.62,wave)*g*.5-.08*g);
 float ao=B.b>0.?1.-.62*texture(uOc,uv).r*smoothstep(700.,300.,L):1.;
 float sh=shadowAt(vP,vec3(0,1,0));vec3 col=lit(a,vec3(0,1,0),vP,sh,ao);
 // 低い日ざしの照り返し
 {vec3 H=normalize(V+uSun);float sp=pow(max(H.y,0.),24.);col+=SUNC*sp*.10*sh*(A.r+B.r*.6)*(.4+n4.b);}
 if(wat>.01){vec2 wo=uO2*130.*.35;mat2 r1=mat2(.80,.60,-.60,.80);vec3 na=texture(uNoise,r1*(p-wo)/9.).rgb,nb=texture(uNoise,(p.yx*1.7-wo*1.6)/8.).grb;vec2 sl=((na.rg+nb.rg)-1.)*(.16+.3*g)/(1.+L*.01);vec3 N=normalize(vec3(sl.x,1.,sl.y));
  float fr=.05+.95*pow(1.-max(dot(N,V),0.),4.);vec3 rd=reflect(-V,N);rd.y=abs(rd.y);vec3 wc=mix(vec3(.030,.075,.070),skyc(rd)*vec3(.62,.66,.66),clamp(fr*.8+.1,0.,1.));wc+=SUNC*1.2*pow(max(dot(rd,uSun),0.),160.)*sh;col=mix(col,wc*(.55+.45*sh),wat);}
 o=fin(fog(col,vP),1.);}`];
// 建物などの固定物 aM: 0帯窓 1個別窓 2ガラス 3窓少 4屋上 5無地 6草の土手 7瓦
const SOLID_FS=LIT+`in vec3 vP,vN,vC;in vec2 vU;flat in float vM;
void main(){vec3 n=normalize(vN);vec3 V=normalize(uCam-vP);if(dot(n,V)<0.)n=-n;float L=length(uCam-vP);vec3 a=vC;float gl=0.;vec3 em=vec3(0);float nr=smoothstep(40.,6.,L);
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
  em=wc*gl+vec3(1.,.62,.25)*step(.93,rn)*gl*.5;}
 else if(vM<4.5){vec4 q=texture(uNoise,vP.xz/23.);a*=.42+.36*q.r;a*=1.-.25*smoothstep(.55,.75,texture(uNoise,vP.xz/61.).g);}
 else if(vM<6.5&&vM>5.5){a=mix(vec3(.10,.125,.04),vec3(.19,.165,.075),texture(uNoise,vP.xz/29.).r);float g=gust(vP.xz);a*=1.+.6*g*smoothstep(.45,.62,texture(uNoise,vP.xz/40.-uO2*3.).r);}
 else if(vM>8.5){vec2 q=vP.xz;float w=uT*.35;vec3 na=texture(uNoise,q/5.+vec2(w,.4*w)).rgb,nb=texture(uNoise,q.yx/3.-vec2(.6*w,w)).grb;vec3 N=normalize(vec3((na.rg+nb.rg-1.)*.30,1.).xzy),V=normalize(uCam-vP),rd=reflect(-V,N);rd.y=abs(rd.y);float sh=shadowAt(vP,n);vec3 wc=mix(vec3(.03,.085,.085),skyc(rd)*vec3(.62,.68,.68),.12+.8*pow(1.-max(dot(N,V),0.),4.))+SUNC*pow(max(dot(rd,uSun),0.),120.)*sh;o=fin(fog(wc*(.55+.45*sh),vP),1.);return;}
 else if(vM>7.5){float s=fract((vU.x+vU.y)*1.6);a=mix(vec3(.95,.60,.03),vec3(.035,.03,.03),smoothstep(.48,.52,s)*(1.-smoothstep(.98,1.,s)));a*=.95;}
 float sh=shadowAt(vP,n);vec3 c=lit(a*(1.-gl),n,vP,sh,mix(.72,1.,smoothstep(0.,9.,vP.y)))+em*mix(.55,1.,cloudSh(vP.xz));
 o=fin(fog(c,vP),1.);}`;
SH.solid=[`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;layout(location=3)in vec3 aC;layout(location=4)in float aM;
out vec3 vP,vN,vC;out vec2 vU;flat out float vM;void main(){vP=aP;vN=aN;vC=aC;vU=aU;vM=aM;gl_Position=uVP*vec4(aP,1.);}`,SOLID_FS];
// 家・車 (インスタンス) iA=xyz+回転 iS=寸法+種 iC=色
SH.inst=[`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in float aK;layout(location=5)in vec4 iA;layout(location=6)in vec4 iS;layout(location=7)in vec3 iC;
out vec3 vP,vN,vC;out vec2 vU;flat out float vM;void main(){float c=cos(iA.w),s=sin(iA.w);vec3 p=aP*iS.xyz,n=normalize(aN/iS.xyz);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);vN=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);
vP=p+iA.xyz;vC=aK<.5?(iS.w>.5?iC:vec3(.62,.58,.52)*(.75+.5*iC.g)):aK<1.5?(iS.w>.5?vec3(.03,.04,.05):iC):iC;vU=vec2(dot(aP.xz,vec2(iS.x,iS.z)),p.y);vM=iS.w>.5?5.:(aK<.5?1.:7.);gl_Position=uVP*vec4(vP,1.);}`,SOLID_FS];
// 木 iA=xyz+高さ iB=色+種(0丸 1円錐)
SH.tree=[`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in float aK;layout(location=5)in vec4 iA;layout(location=6)in vec4 iB;
out vec3 vP,vN,vC;out float vH;void main(){float H=iA.w;float ph=fract(iA.x*.137+iA.z*.291)*6.28;vec3 p=aP;float c=cos(ph),s=sin(ph);p.xz=mat2(c,-s,s,c)*p.xz;vec3 n=aN;n.xz=mat2(c,-s,s,c)*n.xz;
p*=vec3(iB.w>.5?.62:1.,1.,iB.w>.5?.62:1.)*H;float g=gust(iA.xz);float h=clamp(aP.y,0.,1.1);
float b=h*h*(g*.50+uW*.09)*H*.75*(1.+.22*sin(uT*3.1+ph));b=min(b,H*.72);vec2 fl=vec2(sin(uT*9.+ph*3.+aP.x*7.),cos(uT*8.+ph*2.+aP.z*7.))*h*g*.018*H;
p.xz+=uDir*b+fl;p.y-=b*b/(H*2.2);vP=p+iA.xyz;vN=normalize(n+vec3(uDir.x,-.2,uDir.y)*g*.25*aK);vC=aK<.5?vec3(.10,.07,.05):iB.rgb*(.55+.55*h)*(1.+.35*g*h);vH=aK<.5?0.:1.;gl_Position=uVP*vec4(vP,1.);}`,
LIT+`in vec3 vP,vN,vC;in float vH;void main(){vec3 n=normalize(vN);vec3 nz=texture(uNoise,vP.xz/9.+vP.y/13.).rgb,nf=texture(uNoise,vP.xy/3.1+vP.z/3.7).rgb;float wn=texture(uNoise,vP.xz/34.+vP.y/27.).b;vec3 V=normalize(uCam-vP);float L=length(uCam-vP);if(vH<.5&&L<4.6&&fract(dot(floor(gl_FragCoord.xy),vec2(.7548777,.5698403)))>.25+.75*smoothstep(3.2,4.6,L))discard;if(vH>.5){if(L<7.&&fract(dot(floor(gl_FragCoord.xy),vec2(.7548777,.5698403)))>smoothstep(1.5,7.,L))discard;if(L<260.&&abs(dot(n,V))<.62*nf.b*(1.-L/260.))discard;}n=normalize(n+((nz-.5)*1.3+(nf-.5)*1.5)*vH);vec3 a=vC*(.35+.5*nz.g+.45*nf.r+.5*wn);a=mix(a,a*vec3(.55,.62,.6),vH*smoothstep(.50,.30,nf.g));
 float sh=mix(1.,shadowAt(vP,n*2.5),.8);vec3 c=lit(a,n,vP,sh,.55+.45*n.y);float bk=pow(max(dot(normalize(vP-uCam),uSun),0.),3.);c+=vC*SUNC*bk*.5*sh*vH;o=fin(fog(c,vP),1.);}`];
// 山
SH.hill=[`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;out vec3 vP,vN;void main(){vP=aP;vN=aN;gl_Position=uVP*vec4(aP,1.);}`,
LIT+`in vec3 vP,vN;void main(){float L=length(vP-uCam);vec3 n=normalize(vN);float fa=smoothstep(900.,3500.,L);vec3 a1=mix(texture(uNoise,vP.xz/310.).rgb,texture(uNoise,vP.xz/1700.).rgb,.35+.4*fa),a2=mix(texture(uNoise,mat2(.8,.6,-.6,.8)*vP.xz/67.+vP.y/90.).rgb,texture(uNoise,vP.zx/480.).rgb,fa);n=normalize(n+vec3(a2.r-.5,0.,a2.g-.5)*1.5+vec3(a1.g-.5,0.,a1.r-.5)*.8);
 vec3 a=mix(vec3(.040,.072,.030),vec3(.15,.085,.035),smoothstep(.50,.72,a1.r*.6+a2.g*.4));a=mix(a,vec3(.14,.13,.05),smoothstep(.55,.75,a1.g)*.5);a*=.7+.6*a2.b*(1.-fa)+.3*fa;float sn=smoothstep(360.,560.,vP.y+(a1.r-.5)*260.)*step(8500.,length(vP.xz));a=mix(a,vec3(.85,.88,.95),sn);
 o=fin(fog(lit(a,n,vP,1.,.9),vP),1.);}`];
// 空
SH.sky=[`layout(location=0)in vec3 aP;uniform mat4 uIVP;out vec3 vD;void main(){vec4 q=uIVP*vec4(aP.xy,1.,1.);vD=q.xyz/q.w-uCam;gl_Position=vec4(aP.xy,1.,1.);}`,
LIT+`in vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=skyc(d);float s=max(dot(d,uSun),0.);c+=vec3(6.,4.4,2.6)*smoothstep(.99925,.99965,s);
 if(d.y>.005){vec2 q=d.xz/(d.y+.09);vec2 al=vec2(dot(q,uDir),dot(q,vec2(-uDir.y,uDir.x)));vec2 mv=vec2(uO3.x*9.,0.);
  float n=texture(uNoise,vec2(al.x*.050,al.y*.115)-mv*.5).r*.62+texture(uNoise,vec2(al.x*.14,al.y*.33)-mv).g*.26+texture(uNoise,vec2(al.x*.45,al.y*1.0)-mv*2.).r*.12;
  float cv=smoothstep(.46,.66,n),dk=smoothstep(.56,.78,n);vec3 cc=mix(vec3(1.35,1.12,.88),vec3(.42,.44,.52),dk);cc+=vec3(1.3,.75,.35)*pow(s,8.)*(1.-dk);
  float ci=texture(uNoise,vec2(al.x*.022,al.y*.30)-mv*.25+.37).g;c=mix(c,vec3(1.2,1.05,.92),smoothstep(.5,.75,ci)*.35*smoothstep(.02,.2,d.y));
  c=mix(c,cc,cv*.9*smoothstep(.015,.13,d.y));}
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
vec3 f(vec2 q){float g=.55+.6*min(gust(iA.xz),1.4);float x=q.x*iA.w*1.5;float w=sin(q.x*7.-uT*(9.+5.*uW)+iA.x)*.32*q.x*iA.w/2.+sin(q.x*15.+q.y*3.-uT*17.)*.07*q.x*iA.w/2.;vec3 d=vec3(uDir.x,0.,uDir.y),r=vec3(-uDir.y,0.,uDir.x);return iA.xyz+d*x*min(g,1.)+r*w-vec3(0,1,0)*(q.y*iA.w+q.x*q.x*iA.w*max(1.-g,0.)*.9);}
void main(){vP=f(aP.xy);vec3 a=f(aP.xy+vec2(.02,0.))-vP,b=f(aP.xy+vec2(0.,.02))-vP;vN=normalize(cross(a,b));float k=step(.34,aP.y)*step(aP.y,.67);vC=mix(iB.rgb,vec3(.9),k*iB.w);gl_Position=uVP*vec4(vP,1.);}`,
LIT+`in vec3 vP,vN,vC;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 c=vC*(SUNC*(max(dot(n,uSun),0.)+.25*max(-dot(n,uSun),0.))+amb(n));o=fin(fog(c,vP),1.);}`];
// 人と鬼: aK=体の部分 0胴 1頭 2,3左腕 4,5右腕 6,7左脚 8,9右脚 10はちまきの端  aM 0そのまま 1個体の色 2とら模様 3つや
const RIG=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in float aK;layout(location=4)in float aM;layout(location=5)in vec4 iA;layout(location=6)in vec4 iB;layout(location=7)in vec4 iC;uniform vec4 uJ;
void rx(inout vec3 p,inout vec3 n,vec2 v,float a){float c=cos(a),s=sin(a);p.yz-=v;p.yz=vec2(c*p.y-s*p.z,s*p.y+c*p.z);p.yz+=v;n.yz=vec2(c*n.y-s*n.z,s*n.y+c*n.z);}
void rig(out vec3 p,out vec3 n){p=aP;n=aN;float ph=iB.x,r=iB.y,re=max(iB.z,0.),ch=max(-iB.z,0.),fall=iB.w;float s=sin(ph),c=cos(ph);
 float k=aK;bool L=k==2.||k==3.||k==6.||k==7.;float sg=L?1.:-1.;
 if(k>1.5&&k<5.5){if(k==3.||k==5.)rx(p,n,vec2(uJ.y,0.),mix(-.25,-1.55,clamp(r,0.,1.))*(1.-.75*max(re,ch)));rx(p,n,vec2(uJ.x,0.),mix(mix(sg*s*.95*r+.05,-1.55+sg*.18*s,re),-2.85+.2*sin(ph*2.+sg),ch));}
 if(k>5.5&&k<9.5){float q=sg*c;if(k==7.||k==9.)rx(p,n,vec2(uJ.w,0.),r*(.35+1.25*max(q,0.)));rx(p,n,vec2(uJ.z,0.),-sg*s*.95*r-.12*r);}
 if(k==10.){float d=max(-aP.z-.18,0.);p.x+=sin(uT*13.+d*9.+iA.x)*d*.35;p.y+=d*(.25*r-.55*(1.-r))+sin(uT*17.+d*7.)*d*.18;}
 if(k<1.5||k==10.||k<5.5){float tw=s*.13*r*(k==1.||k==10.?-.3:1.);float cc=cos(tw),ss=sin(tw);p.xz=mat2(cc,-ss,ss,cc)*p.xz;n.xz=mat2(cc,-ss,ss,cc)*n.xz;}
 if(k<5.5||k==10.)p.y+=.012*sin(uT*2.2+iA.z)*(1.-r);
 rx(p,n,vec2(.1,0.),.15*r);p.y+=(abs(c)*.10-.02)*r+ch*abs(sin(ph*1.0))*.22;
 if(fall>0.){rx(p,n,vec2(.15,0.),-1.5*fall);p.y+=.12*fall;}
 p*=iC.w;float a=iA.w,ca=cos(a),sa=sin(a);p=vec3(ca*p.x+sa*p.z,p.y,-sa*p.x+ca*p.z)+iA.xyz;n=vec3(ca*n.x+sa*n.z,n.y,-sa*n.x+ca*n.z);}
`;
SH.char=[RIG+`out vec3 vP,vN,vC,vO;flat out float vM;void main(){vec3 p,n;rig(p,n);vP=p;vN=n;vO=aP;vM=aM;vC=aM==1.?iC.rgb*aC:aC;gl_Position=uVP*vec4(p,1.);}`,
LIT+`in vec3 vP,vN,vC,vO;flat in float vM;void main(){vec3 n=normalize(vN),V=normalize(uCam-vP);vec3 a=vC;if(vM==2.){float an=atan(vO.x,vO.z);float w=sin(vO.y*46.+sin(an*3.)*1.7+sin(an*7.+vO.y*20.)*.8);a=mix(vec3(.92,.50,.03),vec3(.03,.025,.02),smoothstep(.25,.45,w));}
 float sh=shadowAt(vec3(vP.x,max(vP.y,.4),vP.z),n);float wr=max(dot(n,uSun)*.75+.25,0.);vec3 c=a*(SUNC*wr*sh*mix(cloudSh(vP.xz),1.,.4)+amb(n)*1.15);float rim=pow(1.-max(dot(n,V),0.),3.);c+=(a*.6+.08)*rim*(SUNC*.5*sh*max(dot(-V,uSun)*.6+.5,0.)+.3);if(vM==3.)c+=SUNC*pow(max(dot(reflect(-V,n),uSun),0.),30.)*.6*sh+skyc(reflect(-V,n))*.12;
 o=fin(fog(c,vP),1.);}`];
SH.shad=[RIG+`out vec3 vP;void main(){vec3 p,n;rig(p,n);p-=uSun*(max(p.y,0.)/uSun.y);p.y=.035;vP=p;gl_Position=uVP*vec4(p,1.);}`,
LIT+`in vec3 vP;void main(){o=vec4(.03,.04,.09,.52*shadowAt(vP,vec3(0,1,0))+.06);}`];
// 看板・単位コイン・うちわ (文字の絵を貼る)
SH.tex=[`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;layout(location=5)in vec4 iA;layout(location=6)in vec4 iB;out vec3 vP,vN;out vec2 vU;void main(){float c=cos(iA.w),s=sin(iA.w);vec3 p=aP*iB.x;p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);vP=p+iA.xyz;vN=vec3(c*aN.x+s*aN.z,aN.y,-s*aN.x+c*aN.z);vU=aU;gl_Position=uVP*vec4(vP,1.);}`,
LIT+`in vec3 vP,vN;in vec2 vU;uniform sampler2D uAt;uniform float uGlow;void main(){vec4 t=texture(uAt,vU);if(t.a<.5)discard;vec3 a=pow(t.rgb,vec3(2.2));vec3 n=normalize(vN),V=normalize(uCam-vP);if(dot(n,V)<0.)n=-n;float sh=shadowAt(vP,n);vec3 c=lit(a,n,vP,sh,1.)+a*uGlow;if(uGlow>.1)c+=SUNC*pow(max(dot(reflect(-V,n),uSun),0.),20.)*.5;o=fin(fog(c,vP),1.);}`];
// 足もとの草
SH.tuft=[`layout(location=0)in vec3 aP;layout(location=5)in vec4 iA;uniform sampler2D uA,uB;out vec3 vP;out float vH;out float vR;
void main(){float B=44.;vec2 lo=uFocus.xz-B*.5;vec2 q=mod(iA.xy*B-lo,B)+lo;vec2 uv=q/1024.+.5;vec4 a=textureLod(uA,uv,0.),b=textureLod(uB,uv,0.);float m=step(.62,a.g)*step(a.r,.25)*step(a.b,.2)*step(b.r,.3)*step(b.a,.3)*b.b;float d=length(q-uFocus.xz);m*=smoothstep(22.,15.,d);
float n=textureLod(uNoise,q/9.,0.).g;float H=(.10+.26*iA.z*iA.z+.12*n)*m;float an=iA.w*6.28;vec3 p=aP;p.xz=mat2(cos(an),-sin(an),sin(an),cos(an))*p.xz*(.6+iA.z*.8)*step(.01,m);p.y*=H;float g=gust(q);p.xz+=uDir*aP.y*aP.y*H*(g*.7+.15*sin(uT*4.+q.x*2.));vP=vec3(q.x,0.,q.y)+p;vH=aP.y;vR=iA.z*.6+n*.4;gl_Position=uVP*vec4(vP,1.);}`,
LIT+`in vec3 vP;in float vH,vR;void main(){vec3 a=mix(vec3(.09,.13,.035),vec3(.34,.30,.12),vR)*(.45+.75*vH);float sh=shadowAt(vP,vec3(0,1,0));o=fin(fog(lit(a,vec3(0,1,0),vP,sh,.9),vP),1.);}`];
// けむり・きらめき (iB.a>1 は光の柱)
SH.part=[`layout(location=0)in vec3 aP;layout(location=5)in vec4 iA;layout(location=6)in vec4 iB;out vec2 vQ;out vec4 vC;out float vK;void main(){vec3 F=normalize(iA.xyz-uCam);vec3 X=normalize(cross(F,vec3(0,1,0))),Y=cross(X,F);float k=step(1.,iB.a);vec3 p=iA.xyz+(k>.5?X*aP.x*iA.w+vec3(0,1,0)*(aP.y+1.)*4.5:(X*aP.x+Y*aP.y)*iA.w);vQ=aP.xy;vC=vec4(iB.rgb,iB.a-k);vK=k;gl_Position=uVP*vec4(p,1.);}`,
LIT+`in vec2 vQ;in vec4 vC;in float vK;void main(){float a;if(vK>.5){a=(1.-vQ.x*vQ.x);a*=a*(.5-.5*vQ.y)*smoothstep(-1.,-.86,vQ.y);}else{float r=dot(vQ,vQ);if(r>1.)discard;a=(1.-r)*(1.-r);}o=vec4(vC.rgb,vC.a*a);}`];
// 影
const DFS=`void main(){}`;
SH.dsolid=[`layout(location=0)in vec3 aP;void main(){gl_Position=uVP*vec4(aP,1.);}`,DFS];
SH.dtree=[`layout(location=0)in vec3 aP;layout(location=5)in vec4 iA;layout(location=6)in vec4 iB;void main(){vec3 p=aP*vec3(iB.w>.5?.62:1.,1.,iB.w>.5?.62:1.)*iA.w;p.xz+=uDir*aP.y*aP.y*iA.w*.16;gl_Position=uVP*vec4(p+iA.xyz,1.);}`,DFS];
SH.dinst=[`layout(location=0)in vec3 aP;layout(location=5)in vec4 iA;layout(location=6)in vec4 iS;void main(){float c=cos(iA.w),s=sin(iA.w);vec3 p=aP*iS.xyz;gl_Position=uVP*vec4(vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+iA.xyz,1.);}`,DFS];
