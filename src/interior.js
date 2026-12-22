// ---------- 中に入れる建物 (間取りは作りもの。外形は実際の位置と大きさに合わせた) ----------
// 使い方: IN.B[i] に建物ごとの cells(部屋) stairs(階段) doors(出入口) wall/furn(当たり判定の箱) inst(壁や床の絵) rooms(家具の絵) が入る。
// 乱数は建物ごとに固定なので、どの端末でも同じ間取りになる。床の高さは FH(3.8m)ごと。
const FH=3.8,CH=3.3,SL=8,SW=1.25;
const rotA=(x,z,a)=>[x*Math.cos(a)-z*Math.sin(a),x*Math.sin(a)+z*Math.cos(a)];
const TN={class:'講義室',lab:'実験室',office:'研究室',jimu:'事務室',pc:'情報演習室',wood:'木工室',metal:'金工室',art:'美術室',music:'音楽室',piano:'練習室',stacks:'書架',read:'閲覧室',cafe:'食堂',kitchen:'ちゅうぼう',shop:'売店',court:'コート',dojo:'柔道場',kendo:'剣道場',seats:'ホール',seminar:'演習室',fit:'トレーニング室',lobby:'ホール',cor:'ろうか',stair:'階段',store:'準備室'};
const EB=[
{k:'lib',n:'図書館',a:-10.3,h:12,c:'#cfc3b2',st:1,roof:'#50575e',R:[[-54.4,9.4,1,47.6],[-71,9.4,-54.4,47.6,8.2,'#d9dcdc','#ece9e1'],[1,20.4,6,31.8,4.2,'#8a5f55','#9a6a5c',1]],D:[[6,26],[-22,47.6],[-71,28],[-35,9.4]],
 P:F=>{const f=F.f;if(!f)F.c([1,20.4,6,31.8],'lobby',1);if(!f){F.c([-16,18,1,34],'lobby',1);F.c([-16,9.4,1,18],'seminar');F.c([-16,34,1,47.6],'pc',0,'ラーニングコモンズ')}else{F.c([-16,18,1,34],'read',1);F.c([-16,9.4,1,18],'office');F.c([-16,34,1,47.6],'read')}
  F.c([-54.4,9.4,-16,24],'stacks',1);F.c([-54.4,24,-16,33],'lobby',1);F.c([-54.4,33,-16,47.6],f?'stacks':'read',1);F.st(-51,28.5,0,1);F.st(-22,28.5,0,-1);
  F.c([-71,9.4,-54.4,22],f?'seminar':'pc');F.c([-71,22,-54.4,34],'lobby',1);F.c([-71,34,-54.4,47.6],f?'office':'read')}},
{k:'hall',n:'講堂',a:-11.2,h:11,c:'#b9836c',st:3,roof:'#5b2f2a',fl:1,R:[[-14,-11.6,10.9,6],[-14,6,2,9.1,5]],D:[[7.6,6],[0,-11.6],[-14,7.5],[2,7.5]],P:F=>{F.c([-14,-11.6,10.9,6],'seats',0,'大ホール');F.c([-14,6,2,9.1],'lobby',1)}},
{k:'gym',n:'体育館',a:-10.8,h:12.5,c:'#dfe0dc',st:3,roof:'#aeb4b6',fl:1,R:[[47.4,-250.6,113.4,-215.6],[42.8,-261.4,75.8,-250.6,6,'#9aa1a4'],[66.7,-215.6,107.3,-204,6,'#9aa1a4'],[52.5,-204,106.7,-186.2,8.5]],D:[[66.7,-210],[47.4,-233],[113.4,-233],[79.5,-186.2],[59,-261.4],[52.5,-195]],
 P:F=>{F.c([47.4,-250.6,113.4,-215.6],'court',0,'アリーナ');F.w([42.8,-261.4,75.8,-250.6],'x',-254,3.4,[[12,'R','store:12:器具庫'],[8.4,'H'],['*','R','seminar:13:更衣室']]);F.c([66.7,-215.6,91,-204],'lobby',1);F.c([91,-215.6,107.3,-204],'fit');F.c([52.5,-204,76,-186.2],'dojo');F.c([76,-204,83,-186.2],'lobby',1);F.c([83,-204,106.7,-186.2],'kendo')}},
{k:'edu',n:'教育学部',a:-10.07,h:19,c:'#c9a58c',st:1,roof:'#5a3a33',R:[[-142.6,-68,-80.6,-50.8],[-80.6,-68,-41.6,-44.6,15.2,'#8c9aa5','#d9cdbd'],[-139,-50.8,-131.6,-48,4.2,'#8c9aa5','',1],[-95.4,-72,-91.2,-68,8.2,'#c9ccca','#e6e1d6'],[-95.4,-50.8,-92.8,-45.9,4.2,'#d8dcdb','#e6e1d6',1],
  [-104,-90,-95.4,-75.8,8.2,'#d4d7d6','#e6e1d6'],[-95.4,-90,-78.6,-72,8.2,'#d4d7d6','#e6e1d6'],[-91.6,-108.2,-82.3,-90,8.2,'#d4d7d6','#e6e1d6'],[-101.3,-97.6,-91.6,-90,4.2,'#7d4a3e','#c9a58c',1],[-95.1,-101.6,-91.6,-97.6,8.2,'#d4d7d6','#e6e1d6'],[-112.6,-115.1,-95.1,-97.6,8.2,'#7d4a3e','#c9a58c']],
 D:[[-85.6,-50.8],[-41.6,-59.4],[-142.6,-59.4],[-94.1,-45.9,{np:1,w:1}],[-101.3,-95],[-86.9,-108.2],[-78.6,-80.6]],
 P:F=>{const f=F.f;/* A棟 */F.w([-142.6,-68,-97.6,-50.8],'x',-61.1,3.4,[[14,'R',f?'office:7':'class:14',f?'office:7':'seminar:7'],[13,'S','hi',f?'seminar:6.5':'office:6.5'],['*','R',f?'class:9':'lab:9:理科実験室','class:9']]);
  if(f)F.w([-97.6,-68,-80.6,-50.8],'x',-61.1,3.4,[[8,'H'],[9,'R','office:9','office:9']]);else{F.c([-97.6,-61.1,-80.6,-50.8],'lobby',1);F.c([-97.6,-68,-89.6,-61.1],'lobby',1);F.c([-89.6,-68,-80.6,-61.1],'jimu')}
  F.w([-80.6,-68,-41.6,-44.6],'x',-61.1,3.4,[[13,'S','hi','seminar:6.5'],['*','R','office:6',f?'pc:18':'class:18:大講義室'],[8,'H']]);if(!f){F.c([-139,-50.8,-131.6,-48],'store');F.c([-95.4,-50.8,-92.8,-45.9],'cor',1)}
  /* B棟 */F.c([-95.4,-72,-91.2,-68],'cor',1);F.c([-95.4,-90,-78.6,-87],'cor',1);F.c([-95.4,-87,-91.2,-72],'cor',1);F.c([-91.2,-87,-78.6,-79.5],f?'art':'lab');F.c([-91.2,-79.5,-78.6,-72],f?'seminar':'lab');F.c([-104,-90,-95.4,-83],f?'office':'jimu');F.c([-104,-83,-95.4,-75.8],f?'office':'seminar');
  F.w([-91.6,-108.2,-82.3,-90],'z',-91.6,3,[['*','R','','seminar:5.2'],[13,'S','hi']]);if(!f)F.c([-101.3,-97.6,-91.6,-90],'lobby',1);F.c([-95.1,-101.6,-91.6,-97.6],'cor',1);
  F.c([-112.6,-101.6,-95.1,-97.6],'cor',1);F.c([-112.6,-115.1,-103.9,-101.6],f?'class':'lab',0,'家庭科室');F.c([-103.9,-115.1,-95.1,-101.6],f?'class':'seminar')}},
{k:'tech',n:'美術・技術棟',a:-11.36,h:8.4,c:'#e6e1d4',st:1,roof:'#dadcd9',man:1,R:[[-126.4,-174.1,-90,-157.6],[-122.4,-157.6,-114.1,-147.4],[-142.4,-147.4,-110.6,-130.4],[-142.4,-130.4,-110.6,-126.4,4.2,'#dadcd9','#e6e1d4',1]],get D(){return TDOOR},P:F=>TECH(F)},
{k:'gen',n:'全学共通教育',a:-10.85,h:11.4,c:'#a98f7c',st:1,roof:'#4a4442',R:[[19.2,-91.6,42.8,-57.6],[42.8,-72.6,84.2,-58.6,11.4,'#54494a'],[84.2,-80.8,102.8,-60.2,8.2,'#63504a'],[69.2,-58.6,84.2,-28.4,8.2,'#5c4742'],[84.2,-40.6,99.4,-28.4,8.2,'#5c4742'],[16.2,-113.4,40.8,-91.6,11.4,'#524a4a'],[28.4,-118,36.8,-113.4,8.2],[21,-139.8,40.4,-118,8.2,'#d8d2c4','#ddd3c2']],D:[[19.2,-60.7,{np:1}],[19.2,-60.7,{f:1,np:1}],[40.4,-120.6],[31,-57.6],[76.9,-28.4],[102.8,-63],[36.8,-115.7],[28.4,-115.7],[31,-139.8]],
 P:F=>{const f=F.f;F.c([19.2,-69,42.8,-57.6],'lobby',1);F.st(26,-66.8,0,1);F.w([19.2,-91.6,42.8,-69],'z',29.3,3.4,[['*','R','class:11.3','class:11.3']]);
  F.w([42.8,-72.6,84.2,-58.6],'x',-62,3.4,[['*','R',f?'pc:12':'class:12'],[6,'H']]);F.c([84.2,-80.8,102.8,-66],'class',0,'大講義室');F.c([84.2,-66,102.8,-60.2],'lobby',1);F.w([69.2,-58.6,84.2,-28.4],'z',75.2,3.4,[['*','R','seminar:8.6','office:5.8'],[13,'S','lo','seminar:13']]);F.c([84.2,-40.6,99.4,-28.4],'class');
  F.w([16.2,-113.4,40.8,-91.6],'z',29.3,3.4,[['*','R','class:9','seminar:9'],[13,'S','hi','class:13']]);F.c([28.4,-118,36.8,-113.4],'cor',1);F.w([21,-139.8,40.4,-118],'z',29.3,3.4,[['*','R','class:8.4','class:8.4'],[5,'H']])}},
{k:'reg',n:'地域科学部',a:-10.85,h:19,c:'#e2dccb',st:1,roof:'#cbbfa9',R:[[-22.1,-109.5,-4.6,-78.2],[-16.2,-78.2,-12.4,-69,8.2],[-23.2,-69,19.2,-52.4,11.4,'#4a4442','#a98f7c'],[-1,-82.3,13.6,-69,8.2,'#4d5a50','#a98f7c']],D:[[-23.2,-60.7],[-13.4,-109.5],[19.2,-60.7,{np:1}],[19.2,-60.7,{f:1,np:1}]],
 P:F=>{const f=F.f;F.w([-22.1,-109.5,-4.6,-78.2],'z',-15.9,3.4,[['*','R',f?'office:6':'class:12','seminar:6'],[13,'S','hi','office:6.5'],[5,'H']]);F.c([-16.2,-78.2,-12.4,-69],'cor',1);F.w([-23.2,-69,19.2,-52.4],'x',-62.4,3.4,[[11.4,'H'],['*','R','class:9','class:9'],[13,'S','lo','office:6.5']]);F.c([-1,-82.3,13.6,-69],'class',0,'大講義室')}},
{k:'eng',n:'工学部',a:-10.6,h:19,c:'#c8a893',st:0,roof:'#a8402f',R:[[80.6,-2.6,183.8,15.8],[183.8,-2.6,202,72.4,30.4,'#4c4f52','#d9d4c8'],[80.6,15.8,93.4,51,19,'#a04a38'],[137,15.8,147.4,51,15.2],[80.6,51,90,66,19],[90,51,183.8,73.2,19],[67.8,-6,80.6,66,8.4,'#8f4434'],[71.8,73.2,112.4,109.2,9.4,'#5a3b38','#8d7466']],D:[[67.8,5],[93.4,33],[137,33],[147.4,33],[183.8,35],[202,62],[193,-2.6],[67.8,58],[112.4,80],[90.4,109.2],[74,-6],[142,-2.6],[142,73.2]],
 P:F=>{const f=F.f;F.w([80.6,-2.6,183.8,15.8],'x',4.9,3.4,[[12.8,'H'],[13,'S','lo','office:6.5'],[30.6,'R',f?'class:10':'lab:10',f?'office:7.6':'class:10'],[10.4,'H'],['*','R','lab:11.7',f?'pc:11.7':'office:7.8'],[13,'S','lo','seminar:6.5']]);
  F.w([183.8,-2.6,202,72.4],'z',191.2,3.4,[[5.4,'R','office:5.4','office:5.4'],[7.6,'H'],[13,'S','hi','office:6.5'],['*','R','office:7',f?'lab:11.7':'seminar:7.8'],[7.2,'H'],['6.6','R','office:6.6','office:6.6']]);
  F.w([80.6,15.8,93.4,51],'z',80.6,3.4,[['*','R','','class:11.7']]);F.w([137,15.8,147.4,51],'z',140.5,3.4,[['*','H']]);F.c([80.6,51,90,66],'lobby',1);
  F.w([90,51,183.8,73.2],'x',60.4,3.4,[[8,'H'],[13,'S','lo','lab:13'],[26,'R','class:13','lab:13'],[10.4,'H'],['*','R','lab:11.7','pc:11.7'],[13,'S','lo','class:13']]);
  F.c([67.8,-6,80.6,15.8],'lobby',1);F.c([67.8,15.8,80.6,33],f?'read':'cafe',0,f?'自習室':'学生ラウンジ');F.c([67.8,33,80.6,51],f?'pc':'seminar');F.c([67.8,51,80.6,66],'lobby',1);
  F.w([71.8,73.2,112.4,109.2],'z',92,3.4,[[5,'H'],[13,'S','hi','metal:13:実習工場'],['*','R','lab:13','lab:13'],[5,'H']])}},
{k:'agr',n:'応用生物科学部',a:-10.6,h:19,c:'#dcd3c1',st:0,roof:'#50534f',R:[[80.2,131.2,171.8,149.2],[72.2,109.5,92.2,131.2,9.4,'#4a3c39','#8d7466'],[72.2,131.2,80.2,170.6,8.4,'#c0452f'],[66,148.2,72.2,170.6,8.4,'#c0452f'],[80.2,149.2,90.6,185.4,15.2,'#b5452c'],[80.2,185.4,127.2,204.4,15.2,'#63423a','#c9a58c']],D:[[90.4,109.5],[72.2,140],[90.6,167],[127.2,195],[171.8,140.2],[130,149.2],[100,204.4]],
 P:F=>{const f=F.f;F.w([80.2,131.2,171.8,149.2],'x',138.5,3.4,[[10.4,'H'],[13,'S','lo','seminar:6.5'],['*','R','lab:10.6',f?'office:7':'lab:10.6'],[8,'H'],[13,'R','class:13','class:13']]);F.w([72.2,109.5,92.2,131.2],'z',88.8,3.4,[['*','R','lab:10.8']]);F.c([72.2,131.2,80.2,148.2],'lobby',1);F.c([66,148.2,72.2,170.6],'store',0,'標本室');F.c([72.2,148.2,80.2,170.6],'read',0,'学生ラウンジ');
  F.w([80.2,149.2,90.6,185.4],'z',80.2,3.4,[['*','R','','lab:12']]);F.w([80.2,185.4,127.2,204.4],'x',193.2,3.4,[[10.4,'H'],['*','R','class:11.8','lab:11.8'],[13,'S','hi','office:6.5']])}},
{k:'union',n:'大学会館',a:-11.39,h:8.6,c:'#d8d0c0',st:2,roof:'#8fa1ad',R:[[-35.8,127.4,7,154.4,8.6,'#b9b6ab'],[-51.4,122.4,-35.8,138.4,4.6,'#6c7a84','#cfc7b8',1],[-53.4,154.4,-7.2,182.2]],D:[[-25,127.4],[-53.4,164],[-7.2,164],[7,134],[-44,122.4]],
 P:F=>{const f=F.f;if(!f){F.c([-51.4,122.4,-35.8,138.4],'cafe',0,'喫茶');F.c([-14,127.4,7,141],'shop');F.c([-14,141,7,154.4],'read',0,'学生ラウンジ')}else{F.c([-14,127.4,7,141],'seminar');F.c([-14,141,7,154.4],'dojo',0,'和室')}
  F.c([-35.8,127.4,-14,154.4],'lobby',1);F.st(-30,141.5,0,1);F.st(-30,149.5,0,-1);F.c([-53.4,154.4,-7.2,174],'cafe',1);F.c([-53.4,174,-7.2,182.2],f?'office':'kitchen',0,f?'サークル室':'')}},
{k:'din2',n:'第二食堂',a:-9,h:6.8,c:'#a08a7a',st:2,roof:'#5d4c47',fl:1,R:[[71.4,-142.6,99,-106.4],[65.6,-160.2,99,-142.6,5.6,'#6b5b55']],D:[[71.4,-125],[85,-106.4],[65.6,-151],[74,-160.2],[99,-124]],P:F=>{F.c([71.4,-142.6,99,-112],'cafe',1);F.c([71.4,-112,99,-106.4],'lobby',1);F.c([65.6,-160.2,84,-142.6],'shop');F.c([84,-160.2,99,-142.6],'kitchen')}},
{k:'hq',n:'本部棟',a:-10.38,h:11.4,c:'#eceae2',st:1,roof:'#e2e4e3',R:[[-119,165.2,-69,195.4],[-105.8,195.4,-98.4,226.8,8.2],[-98.4,195.4,-84.6,208,8.2],[-84.6,195.4,-77.8,226.8,8.2]],D:[[-100.5,165.2],[-119,180.3],[-69,180.3],[-102,226.8],[-81.2,226.8]],
 P:F=>{const f=F.f;F.w([-119,165.2,-69,195.4],'x',178.6,3.4,[[14,'R',f?'seminar:14:会議室':'jimu:14','jimu:14'],[9,'H'],[13,'S','lo','jimu:13'],['*','R','jimu:14',f?'seminar:14:会議室':'jimu:14']]);F.c([-98.4,195.4,-84.6,208],'read',0,'学生ホール');for(const x of[[-105.8,-98.4],[-84.6,-77.8]]){F.c([x[0],195.4,x[1],211],'jimu');F.c([x[0],211,x[1],226.8],'seminar',0,'会議室')}}},
{k:'gym2',n:'第二体育館',a:-10.19,h:8,c:'#e9e9e4',st:3,roof:'#eef0f0',fl:1,barrel:3,R:[[-7.4,-214.4,34,-193.4]],D:[[31.3,-214.4],[-7.4,-204],[10,-193.4]],P:F=>{F.c([-7.4,-214.4,28.6,-193.4],'court',0,'アリーナ');F.c([28.6,-214.4,34,-193.4],'lobby',1)}},
{k:'mus',n:'音楽棟',a:-10.63,h:8.6,c:'#dfe3e4',st:3,roof:'#cfdae2',R:[[-122.6,-245.8,-106,-212.5],[-99.4,-245.8,-91,-212.5],[-106,-245.8,-99.4,-238.1],[-106,-226.4,-99.4,-212.5]],D:[[-91,-224.2],[-91,-240],[-106.6,-212.5]],
 P:F=>{const f=F.f;/* まん中は中庭 */F.c([-109,-226.4,-91,-222.4],'cor',1);F.c([-109,-241.1,-106,-226.4],'cor',1);F.c([-99.4,-241.1,-96.4,-226.4],'cor',1);F.c([-106,-241.1,-99.4,-238.1],'cor',1);
  F.c([-109,-245.8,-96.4,-241.1],f?'office':'store');F.c([-122.6,-245.8,-109,-238.1],f?'music':'music');F.c([-122.6,-238.1,-109,-234.6],'stair',1);F.st(-119.8,-236.4,0,1);F.c([-122.6,-234.6,-109,-222.4],'music');
  F.c([-96.4,-245.8,-91,-238.1],'lobby',1);for(const[a,b]of[[-238.1,-234.2],[-234.2,-230.3],[-230.3,-226.4]])F.c([-96.4,a,-91,b],'piano');F.c([-122.6,-222.4,-109,-212.5],f?'music':'seminar');if(f){F.c([-109,-222.4,-100,-212.5],'music');F.c([-100,-222.4,-91,-212.5],'music')}else F.c([-109,-222.4,-91,-212.5],'seats',0,'小ホール')}},
{k:'kyo',n:'学習協創開発研究センター',a:-10.07,h:11.4,c:'#e9e7e0',st:1,roof:'#e3e5e4',R:[[-102.5,-45.9,-87.3,-9.4]],D:[[-94.1,-45.9,{np:1,w:1}],[-94.9,-9.4],[-87.3,-42]],P:F=>{const f=F.f;F.w([-102.5,-45.9,-87.3,-9.4],'z',-96.6,3.4,[[7,'H'],['*','R',f?'office:5.8':'pc:11.5','seminar:5.8'],[13,'S','lo','office:6.5'],[5,'H']])}},
{k:'toku',n:'特別支援教育センター',a:-10.4,h:7.6,c:'#e9e2d3',st:1,roof:'#76808a',R:[[-149.8,-11.2,-118,4.8],[-160.9,-5,-149.8,8.4],[-152.4,-9.4,-149.8,-5,4.2,'#76808a','',1]],D:[[-152.4,-7.4,{w:1.2}],[-118,-4.1]],P:F=>{const f=F.f;F.w([-149.8,-11.2,-118,4.8],'x',-5.6,3,[[5,'H'],[13,'S','hi','office:6.5'],['*','R','seminar:4.9','class:9.8'],[4,'H']]);F.c([-160.9,-5,-149.8,8.4],'class',0,f?'相談室':'プレイルーム');if(!f)F.c([-152.4,-9.4,-149.8,-5],'lobby',1)}},
{k:'fto',n:'教育学部F棟',a:-11,h:7.6,c:'#b98f72',st:1,roof:'#5a4038',R:[[-3,-242.1,34.2,-226],[26,-246.9,34.2,-242.1]],D:[[30.5,-226],[-3,-234.1]],P:F=>{const f=F.f;F.w([-3,-242.1,34.2,-226],'x',-235.6,3,[[13,'S','lo',f?'office:6.5':'class:13'],['*','R','seminar:8','class:8'],[8.2,'H']]);F.c([26,-246.9,34.2,-242.1],'office')}}
];
// mat: 0壁 1ビニル床 2板床 3体育館の床 4たたみ 5天井 6本だな 7黒板 8画面 9けいじ板 10階段 11金属 12自販機 13じゅうたん 14ホワイトボード
const LC=h=>lin(h),CLR={wall:LC('#f1ece0'),cor:LC('#e6e0d0'),wood:LC('#b98a56'),dark:LC('#6d4a2f'),black:LC('#26282b'),white:LC('#f2f2ee'),grey:LC('#9aa0a3'),steel:LC('#c3c9cc'),green:LC('#4d8a62'),blue:LC('#3a6ea5'),red:LC('#b8402f'),orange:LC('#e08a3a'),yellow:LC('#e5b93c'),pink:LC('#d98a96'),teal:LC('#3f8f8c'),leaf:LC('#3f7a3a'),tat:LC('#a9ab6c'),gym:LC('#c99a5c'),vin:LC('#b9b7ab'),carp:LC('#7d8794')};
const FLOORM={court:[3,'gym'],kendo:[2,'gym'],dojo:[4,'tat'],seats:[13,'carp'],stacks:[13,'carp'],read:[13,'carp'],music:[2,'wood'],piano:[2,'wood'],wood:[2,'wood'],art:[2,'wood'],jimu:[13,'carp'],office:[1,'vin'],shop:[1,'white'],cafe:[2,'wood']};
function makeInterior(){const out=[],plates=[];
 EB.forEach((b,bi)=>{const a=b.a*Math.PI/180,nf=b.fl||2;let sd=1000+bi*77;const r=()=>{sd|=0;sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const G={b,i:bi,n:b.n,a,nf,R:b.R.map(q=>({r:q,h:q[4]||b.h,roof:q[5]||b.roof,c:q[6]||b.c,fl:q[7]||nf})),cells:[[],[]],stairs:[],doors:[],wall:[],furn:[],inst:[],rooms:[],lines:[[],[]],holes:[],md:[[],[]],mx:[[],[]],leaf:[],plate:[],lamps:[],chairs:[],idoor:[],segs:null,man:b.man};
  // --- 間取り
  for(let f=0;f<nf;f++){const C=G.cells[f];const F={f,d:(ax,c,u,o={})=>{const vis=o.vw||(o.dbl?.88:o.wc?.98:o.open?.95:.52);G.md[f].push({ax,c,u,o,vis,w:o.w||(o.dbl?.95:.8)})},x:(ax,c,u)=>G.mx[f].push([ax,c,u]),c:(R,t,o=0,n='')=>{C.push({r:R,t,o,n:n||TN[t]||'',f})},
   st:(x,z,ax,d)=>{if(!f)G.stairs.push({x,z,ax,d})},
   w:(R,ax,c0,cw,S)=>{const X=ax=='x',u0=X?R[0]:R[1],u1=X?R[2]:R[3],v0=X?R[1]:R[0],v1=X?R[3]:R[2],rc=(a,b,c,d)=>X?[a,c,b,d]:[c,a,d,b];let sum=0,st=0;for(const s of S)s[0]=='*'?st++:sum+=+s[0];const L=(u1-u0-sum)/st;let u=u0;
    const rooms=(a,b,c,d,T)=>{if(!T||d-c<1.5)return;const[t,m,n]=T.split(':'),k=Math.max(1,Math.round((b-a)/m));for(let i=0;i<k;i++)F.c(rc(a+(b-a)*i/k,a+(b-a)*(i+1)/k,c,d),t,0,n)};
    S.forEach((s,i)=>{const e=i==S.length-1?u1:u+(s[0]=='*'?L:+s[0]);if(s[1]=='H')F.c(rc(u,e,v0,v1),'lobby',1);else{F.c(rc(u,e,c0,c0+cw),'cor',1);if(s[1]=='R'){rooms(u,e,v0,c0,s[2]);rooms(u,e,c0+cw,v1,s[3])}
      else{const lo=s[2]=='lo',c=lo?v0:c0+cw,d=lo?c0:v1;F.c(rc(u,e,c,d),'stair',1);const v=lo?c+1.55:d-1.55,m=(u+e)/2;if(!f)G.stairs.push(X?{x:m-SL/2,z:v,ax:0,d:1}:{x:v,z:m-SL/2,ax:1,d:1});if(lo)rooms(u,e,c0+cw,v1,s[3]);else rooms(u,e,v0,c0,s[3])}}u=e})}};b.P(F)}
  if(nf<2)G.stairs=[];if(b.man)techStairs(G);
  // 階段: s=0(下)からs=8(上)へ。ax0はx方向、1はz方向。d=-1は逆向き
  for(const s of G.stairs){const lo=s.ax?s.z:s.x;s.p0=s.d>0?lo:lo+SL;s.c=s.ax?s.x:s.z;const lx=q=>s.ax?[s.c,s.p0+q*s.d]:[s.p0+q*s.d,s.c];const A=rotA(...lx(0),a),B=rotA(...lx(1),a);s.o=A;s.u=[B[0]-A[0],B[1]-A[1]];s.hw=s.w||SW;s.r=s.ax?[s.c-s.hw,lo,s.c+s.hw,lo+SL]:[lo,s.c-s.hw,lo+SL,s.c+s.hw];s.lx=lx}
  if(!G.segs)G.segs=[];for(const s of G.stairs)G.segs.push({o:s.o,u:s.u,L:SL,y0:0,y1:FH,hw:s.hw,fl:SL/2});G.hole=G.hole||G.stairs.map(s=>s.r);
  const I=G.inst,W=(x,z)=>rotA(x,z,a);
  // 絵の箱: 建物の向きにそろえた直方体 (x0,z0,x1,z1,y0,y1)
  const cube=(L,f,x0,z0,x1,z1,y0,y1,col,mat)=>{const p=W((x0+x1)/2,(z0+z1)/2);L.push(p[0],y0,p[1],-a,x1-x0,y1-y0,z1-z0,mat+32*f,col[0],col[1],col[2],0)};
  const box=(L,f,x0,z0,x1,z1)=>L.push([f,[W(x0,z0),W(x1,z0),W(x1,z1),W(x0,z1)]]);
  // --- 外の出入口
  for(const[x,z,o={}]of b.D){let best=null;for(const R of G.R){const q=R.r;for(const[ax,c,lo,hi,s]of[[0,q[1],q[0],q[2],-1],[0,q[3],q[0],q[2],1],[1,q[0],q[1],q[3],-1],[1,q[2],q[1],q[3],1]]){const u=ax?z:x,v=ax?x:z;if(Math.abs(v-c)<.4&&u>lo&&u<hi)best={ax,c,s,u,lo,hi}}}
   if(!best)throw new Error(b.k+' door '+x+','+z);const w=o.w||Math.min(1.65,(best.hi-best.lo)/2-.15);const d={...best,w,o,vis:o.vw||w,f:o.f||0,u0:best.u-w,u1:best.u+w};const p=d.ax?[d.c,d.u]:[d.u,d.c],n=d.ax?[d.s,0]:[0,d.s];d.p=W(...p);d.n=rotA(...n,a);d.q=p;G.doors.push(d)}
  // --- 外壁の区間 (となりの棟と接していない所)
  G.shell=[];G.R.forEach((R,i)=>{const q=R.r;for(const[ax,c,lo,hi,s]of[[0,q[1],q[0],q[2],-1],[0,q[3],q[0],q[2],1],[1,q[0],q[1],q[3],-1],[1,q[2],q[1],q[3],1]]){const cut=[];G.R.forEach((T,j)=>{if(j==i)return;const t=T.r,e=ax?(s>0?t[0]:t[2]):(s>0?t[1]:t[3]);if(Math.abs(e-c)>.05)return;const l=Math.max(lo,ax?t[1]:t[0]),h=Math.min(hi,ax?t[3]:t[2]);if(h-l>.05)cut.push([l,h,T.h,T.fl])});cut.sort((a,b)=>a[0]-b[0]);let u=lo;for(const k of cut){if(k[0]-u>.05)G.shell.push({R,ax,c,s,u0:u,u1:k[0],y0:0});if(k[2]<R.h-.1)G.shell.push({R,ax,c,s,u0:k[0],u1:k[1],y0:k[2],up:k[3]});u=k[1]}if(hi-u>.05)G.shell.push({R,ax,c,s,u0:u,u1:hi,y0:0})}});
  if(b.man)techWins(G);
  // --- 部屋どうしの壁とドア
  for(let f=0;f<nf;f++){const C=G.cells[f],y=f*FH,adj=C.map(()=>[]),pairs=[];
   C.forEach((c,i)=>{c.i=i;c.dr=[]});
   for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){const p=C[i].r,q=C[j].r;for(const ax of[0,1]){const A=ax?0:1,c=Math.abs(p[A+2]-q[A])<.05?p[A+2]:Math.abs(q[A+2]-p[A])<.05?p[A]:null;if(c==null)continue;const l=Math.max(p[1-A],q[1-A]),h=Math.min(p[3-A],q[3-A]);if(h-l<.3)continue;pairs.push({i,j,ax,c,lo:l,hi:h,s:p[A+2]==c?1:-1,ds:[],dm:[]})}}
   const near2st=(e,u)=>G.stairs.some(s=>{const x=e.ax?e.c:u,z=e.ax?u:e.c;return x>s.r[0]-1.1&&x<s.r[2]+1.1&&z>s.r[1]-1.1&&z<s.r[3]+1.1});
   const addD=(e,n)=>{const L=e.hi-e.lo;if(L<1.9)return false;const w=Math.min(.98,L/2-.2);for(let k=0;k<n;k++){const u=n==1?(e.lo+e.hi)/2+(L>5?(r()-.5)*(L-4.4)*.6:0):mix(e.lo+1.7,e.hi-1.7,k/(n-1));if(!near2st(e,u))e.ds.push([u-w,u+w])}return e.ds.length>0};
   const par=C.map((_,i)=>i),fd=i=>par[i]==i?i:par[i]=fd(par[i]);
   if(b.man)for(const d of G.md[f]){const e=pairs.find(e=>e.ax==d.ax&&Math.abs(e.c-d.c)<.06&&d.u>e.lo&&d.u<e.hi);if(!e)throw new Error('tech door '+f+' '+d.ax+' '+d.c+' '+d.u);if(d.u-d.vis<e.lo-.01||d.u+d.vis>e.hi+.01||d.u-d.w<e.lo-.1||d.u+d.w>e.hi+.1)(G.warn=G.warn||[]).push([f,d.ax,d.c,d.u,e.lo,e.hi]);e.ds.push([d.u-d.w,d.u+d.w]);e.dm.push(d)}
   for(const e of pairs){const A=C[e.i],B=C[e.j],L=e.hi-e.lo;e.open=A.o&&B.o&&!e.dm.length&&!G.mx[f].some(m=>m[0]==e.ax&&Math.abs(m[1]-e.c)<.06&&m[2]>e.lo&&m[2]<e.hi);if(e.open){par[fd(e.i)]=fd(e.j);continue}if(b.man){if(e.ds.length)par[fd(e.i)]=fd(e.j);continue}if(A.o||B.o){if(addD(e,L<7?1:Math.min(4,Math.round(L/14)+1)))par[fd(e.i)]=fd(e.j)}else if(L>4.5&&r()<.42&&addD(e,1))par[fd(e.i)]=fd(e.j)}
   if(!b.man)for(let g=0;g<40;g++){const root=fd(C.findIndex(c=>c.o));let b2=null;for(const e of pairs)if(!e.open&&!e.ds.length&&fd(e.i)!=fd(e.j)&&(!b2||e.hi-e.lo>b2.hi-b2.lo))b2=e;if(!b2)break;if(addD(b2,1))par[fd(b2.i)]=fd(b2.j);else b2.lo=b2.hi=b2.lo}
   G.lost=(G.lost||0)+C.filter((_,i)=>fd(i)!=fd(0)).length;
   for(const e of pairs){if(e.open)continue;if(b.man){techWalls(G,f,e,C[e.i],C[e.j],I,cube,box);continue}const A=C[e.i],B=C[e.j],T=.1,rc=(u0,u1,t=T)=>e.ax?[e.c-t,u0,e.c+t,u1]:[u0,e.c-t,u1,e.c+t],tall=nf<2,H=tall?Math.min(b.h,8)-.6:CH,cor=A.o?CLR.cor:CLR.wall;let u=e.lo;const D=e.ds.slice().sort((a,b)=>a[0]-b[0]);
     const wall=(p,q)=>{if(q-p<.06)return;cube(I,f,...rc(p,q),y,y+H,cor,0);box(G.wall,f,...rc(p-.05,q+.05,.15));G.lines[f].push([W(...(e.ax?[e.c,p]:[p,e.c])),W(...(e.ax?[e.c,q]:[q,e.c]))])};
     for(const d of D){wall(u,d[0]);cube(I,f,...rc(d[0],d[1]),y+2.25,y+H,cor,0);const fr=A.t=='court'||B.t=='court'?CLR.blue:CLR.wood;cube(I,f,...rc(d[0]-.07,d[0]+.05,.14),y,y+2.3,fr,0);cube(I,f,...rc(d[1]-.05,d[1]+.07,.14),y,y+2.3,fr,0);cube(I,f,...rc(d[0],d[1],.14),y+2.18,y+2.3,fr,0);
      // 引き戸は開けてある
      {const l=d[0]-e.lo>e.hi-d[1],p=l?Math.max(e.lo+.1,d[0]-1.6):d[1]+.05,q=l?d[0]-.05:Math.min(e.hi-.1,d[1]+1.6);if(q-p>.6)cube(I,f,...rc(p,q,.135),y+.02,y+2.2,A.t=='seats'||B.t=='seats'?CLR.red:LC('#d8c7a4'),0)}
      const m=(d[0]+d[1])/2;for(const c of[A,B])c.dr.push({ax:e.ax,c:e.c,u:m});const o=A.o?B:B.o?A:null;if(o&&o.n){const s=(A.o?-1:1)*e.s;const n=e.ax?[s,0]:[0,s],p=W(...(e.ax?[e.c+s*.17,m]:[m,e.c+s*.17])),nn=rotA(...n,a);plates.push([p[0],y+2.42,p[1],Math.atan2(nn[0],nn[1]),o.n])}
      G.idoor.push({f,p:W(...(e.ax?[e.c,m]:[m,e.c])),n:rotA(...(e.ax?[1,0]:[0,1]),a)});u=d[1]}wall(u,e.hi)}
   G.pairs=G.pairs||[];G.pairs[f]=pairs;
   // 床と天井 (階段の穴をあける)
   const cutR=(q,L)=>{let P=[q];for(const h of L){const N=[];for(const p of P){const x0=Math.max(p[0],h[0]),x1=Math.min(p[2],h[2]),z0=Math.max(p[1],h[1]),z1=Math.min(p[3],h[3]);if(x1-x0<.01||z1-z0<.01){N.push(p);continue}if(z0>p[1])N.push([p[0],p[1],p[2],z0]);if(z1<p[3])N.push([p[0],z1,p[2],p[3]]);if(x0>p[0])N.push([p[0],z0,x0,z1]);if(x1<p[2])N.push([x1,z0,p[2],z1])}P=N}return P};
   const hole=G.hole;
   for(const c of C){const[m0,cl]=FLOORM[c.t]||[1,'vin'],m=b.man?(c.t=='ttile'||c.t=='tves'?21:m0==1||c.o?26:m0):m0,col=b.man&&m>20?(m==21?LC('#6e4c40'):c.t.startsWith('t213')?LC('#9d8f80'):LC('#b0a99d')):c.o&&c.t!='stacks'&&c.t!='read'&&c.t!='cafe'?LC('#a9a795'):CLR[cl],Rh=G.R.find(q=>c.r[0]>=q.r[0]-.1&&c.r[2]<=q.r[2]+.1&&c.r[1]>=q.r[1]-.1&&c.r[3]<=q.r[3]+.1)||G.R[0];
     const top=nf<2||Rh.fl<2&&nf>1?Math.min(Rh.h-.5,nf<2?9:3.6):b.man&&!f&&LOWC.includes(c.t)?LOW:CH;c.top=top;
     if(!f)cube(I,f,...c.r,.0,.04,col,m);else for(const q of cutR(c.r,hole))cube(I,f,...q,y-.12,y,col,m);
     for(const q of(f==0&&nf>1&&Rh.fl>1?cutR(c.r,hole):[c.r]))cube(I,f,...q,y+top,y+top+.08,b.man&&c.o&&!(LOWC+' tlnk0 tlnk4 tx').split(' ').includes(c.t)?LC('#b8b3a6'):CLR.white,b.man?(top==LOW||c.t.startsWith('t213')?24:c.o||c.t=='tst'||c.t=='store'||c.t=='t217'?20:5):5)}
   // となりが低い棟の2階の外壁
   if(f)for(const s of G.shell)if(s.y0>0&&s.up<2&&s.y0<FH+CH+1){const q=s.ax?[s.c-.1,s.u0,s.c+.1,s.u1]:[s.u0,s.c-.1,s.u1,s.c+.1];cube(I,f,...q,y,y+CH,CLR.wall,0)}
   for(const s of G.shell){if(s.y0>0){if(f&&s.R.fl>1&&s.up<2){box(G.wall,f,...(s.ax?[s.c-.15,s.u0,s.c+.15,s.u1]:[s.u0,s.c-.15,s.u1,s.c+.15]))}continue}if(f&&s.R.fl<2)continue;
     const ds=G.doors.filter(d=>d.f==f&&d.ax==s.ax&&Math.abs(d.c-s.c)<.1&&d.u>s.u0&&d.u<s.u1&&d.s==s.s);const seg=(p,q)=>{if(q-p<.05)return;box(G.wall,f,...(s.ax?[s.c-.2,p-.1,s.c+.2,q+.1]:[p-.1,s.c-.2,q+.1,s.c+.2]));G.lines[f].push([W(...(s.ax?[s.c,p]:[p,s.c])),W(...(s.ax?[s.c,q]:[q,s.c]))])};let u=s.u0;for(const d of ds.sort((a,b)=>a.u-b.u)){seg(u,d.u0);u=d.u1}seg(u,s.u1)}}
  for(const d of G.doors){for(const c of G.cells[d.f]){const q=c.r,x=d.q[0],z=d.q[1];if(x>q[0]-.3&&x<q[2]+.3&&z>q[1]-.3&&z<q[3]+.3)c.dr.push({ax:d.ax,c:d.c,u:d.u,ex:1})}
   if(b.man){techDoor(G,d.f,d.ax,d.c,d.u,d.vis,d.o,I,cube,.05);continue}
   const e=(u0,u1,y0,y1,t0,t1,col)=>{const c0=d.c+Math.min(t0*d.s,t1*d.s),c1=d.c+Math.max(t0*d.s,t1*d.s);cube(I,d.f,...(d.ax?[c0,u0,c1,u1]:[u0,c0,u1,c1]),y0,y1,col,0)};e(d.u0-.12,d.u0+.06,0,2.8,-.3,.12,CLR.grey);e(d.u1-.06,d.u1+.12,0,2.8,-.3,.12,CLR.grey);e(d.u0-.12,d.u1+.12,2.62,2.8,-.3,.12,CLR.grey);e(d.u0,d.u1,.02,.05,-1.4,.6,LC('#4b5a52'))}
  // --- 階段の絵と当たり
  for(const s of G.stairs){const yaw=Math.atan2(-s.u[1],s.u[0]),P=(q,v)=>[s.o[0]+s.u[0]*q-s.u[1]*v,s.o[1]+s.u[1]*q+s.u[0]*v],sh=(q0,q1,v0,v1,y,h,col,mat,rise)=>{const p=P((q0+q1)/2,(v0+v1)/2);I.push(p[0],y,p[1],yaw,q1-q0,h,v1-v0,mat,col[0],col[1],col[2],rise)};
   if(!s.out){sh(0,SL,-SW,SW,FH/2-.42,.32,LC('#d9d3c3'),0,FH);for(let i=0;i<20;i++){sh(i*SL/20,(i+1)*SL/20+.02,-SW,SW,Math.max(0,(i-.6)*FH/20),i<1?FH/20:FH/20*1.6,LC('#b9b1a0'),1,0);sh(i*SL/20-.01,i*SL/20+.05,-SW+.02,SW-.02,(i+1)*FH/20,.012,LC('#4d5a55'),0,0)}for(const v of[-SW-.06,SW-.02]){sh(0,SL,v,v+.08,FH/2-.35,.95,LC('#e9e4d6'),0,FH);sh(0,SL,v-.02,v+.10,FH/2+.6,.07,CLR.wood,0,FH);
     // 2階の手すり
     sh(0,SL,v,v+.08,FH-.5,1.35,LC('#e9e4d6'),32,0);sh(0,SL,v-.02,v+.10,FH+.85,.07,CLR.wood,32,0)}sh(-.06,.04,-SW-.06,SW+.06,FH-.5,1.42,LC('#e9e4d6'),32,0);
   sh(SL-3.2,SL-.02,-SW+.02,SW-.02,0,1.9,LC('#d9d3c3'),0,0)}
   const q=(q0,q1,v0,v1)=>[P(q0,v0),P(q1,v0),P(q1,v1),P(q0,v1)];const w=s.hw;for(const f of[0,1])for(const v of[-w-.1,w-.1])G.furn.push([f,q(f?0:.1,f?SL-.1:SL,v,v+.2)]);G.furn.push([0,q(SL*.72,SL,-w,w)]);G.furn.push([1,q(-.1,SL*.28,-w,w)])}
  if(b.man){for(const f of[0,1])box(G.furn,f,ST0,-155.85,ST1,-155.65);box(G.furn,0,ST0,-157.6,ST1,-155.75);box(G.furn,1,ST0,-155.75,ST1,-153.9);box(G.furn,1,ST0-.12,-155.8,ST0+.1,-153.9);techExtra(G,I,cube,box)}
  // --- 家具
  for(let f=0;f<nf;f++)for(const c of G.cells[f]){const L=[];if(b.man&&c.t[0]=='t'&&c.t!='tatami')techFurn(c,G,f,r,L,cube,box);else furnish(c,G,f,r,L,cube,box);const p=W((c.r[0]+c.r[2])/2,(c.r[1]+c.r[3])/2);if(L.length)G.rooms.push({x:p[0],z:p[1],R:Math.hypot(c.r[2]-c.r[0],c.r[3]-c.r[1])/2,f,d:new Float32Array(L)})}
  for(const p of G.plate)plates.push(p);G.d=new Float32Array(I);G.inst=null;const xs=G.R.flatMap(q=>[[q.r[0],q.r[1]],[q.r[2],q.r[1]],[q.r[2],q.r[3]],[q.r[0],q.r[3]]].map(p=>W(...p)));G.bb=[Math.min(...xs.map(p=>p[0])),Math.min(...xs.map(p=>p[1])),Math.max(...xs.map(p=>p[0])),Math.max(...xs.map(p=>p[1]))];
  G.poly=G.R.map(q=>[[q.r[0],q.r[1]],[q.r[2],q.r[1]],[q.r[2],q.r[3]],[q.r[0],q.r[3]]].map(p=>W(...p)));out.push(G)});
 // ある場所の部屋をさがす
 const cellAt=(b,x,z,f)=>{const G=out[b],p=rotA(x,z,-G.a);let m=null,d=.6;for(const c of G.cells[f]||[]){const q=c.r,e=Math.max(q[0]-p[0],p[0]-q[2],q[1]-p[1],p[1]-q[3]);if(e<d){d=e;m=c}}return m};
 return{B:out,plates,cellAt}}
