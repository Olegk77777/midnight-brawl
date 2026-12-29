import {trophies} from './trophies.js';

// У каждого дубля свой рисунок движения. Ключевые кадры считаются по времени
// симуляции, поэтому при паузе, в галерее и по сети жест всегда попадает в слово.
const scripts={
 // Димон
 reserve({t,X,G,hero,e,arc,out,ghost,col,glow,hit,gust,flash,wave,obj}){
  const x=X-75+53*e(101,119)-42*e(141,167);
  const p=t<16?2:t<36?6:t<55?16:t<78?3:t<91?2:t<111?8:t<116?6:t<143?7:t<155?6:t<167?8:15;
  glow(x+39,344,117,col,.67*arc(66,119));
  gust(x+66,377,496,225,103,34,col);
  if(t>108&&t<140)ghost(7,x-45,G,.27*arc(108,140));
  hero(p,x,G,0,1+.08*arc(95,160));
  const q=out(113,130),k=e(137,159);
  obj('glove',x+161+84*q+200*k,361+33*q+55*k,88+225*q,-.13+.26*q+.65*k,e(111,117)*(1-k));
  hit(x+173,365,117,'spark',.77);
  wave(x+159,365,t-117,296);flash(x+208,353,222,col,arc(115,124));wave(x+156,394,t-142,386)
 },
 return({t,X,G,e,out,arc,hero,obj,cable,hit,gust,label,panel,smoke,ring,col}){
  const h=e(22,53),kick=out(67,102),x=443+529*kick,y=G-98-55*h-134*arc(67,99);
  const p=t<18?16:t<30?4:t<45?8:t<55?2:t<65?10:t<83?11:t<96?10:t<113?16:15;
  const heroX=X-125+49*e(48,69)-31*e(89,112);
  smoke(446,G,t-66,9,'#bb8c67',.7);
  hero(p,heroX,G);
  obj('crate',x,y,211,.09*h+kick*2.7);
  if(t<68){cable(x-83,y-67,x+83,y+65,5,true);cable(x-79,y+72,x+81,y-69,5,true)}
  if(t>=40&&t<74){panel(x,y,174,51);label('В ОДИН КОНЕЦ',x,y,17)}
  hit(407,442,69,'stone',1.15);hit(642,563,91,'spark',.85);
  gust(499,424,489,176,66,38);
  ring(234,G,94+97*e(90,127),col,4,arc(92,141),.13)
 },
 mint({t,e,out,arc,X,G,hero,obj,hit,cracks,col,glow,flash,spray,ring}){
  const bend=e(78,84),bounce=arc(83,100),y=G-87+26*bend-9*bounce;
  const p=t<14?2:t<30?8:t<47?23:t<65?5:t<76?24:t<96?31:t<109?22:t<121?8:15;
  hero(p,X-67+39*e(42,79),G-112*arc(38,79));
  obj('anvil',441,y+28,224,0,1,119-43*bend);
  const v=out(84,117),w=e(111,130),by=y-94-137*v+37*w;
  obj('ball',441,y-95+65*bend,82+58*bend,0,1-e(79,85),84-68*bend);
  if(t>79){
   cracks(445,G,234,e(79,91),col);
   obj('lion',448,by,137*(.15+.85*Math.abs(Math.cos(v*8.8))),0,v,132);
   glow(448,by,135,col,.24+.27*bounce);
   ring(448,by,84+12*w,col,3,w)
  }
  hit(430,479,79,'spark',1.25);flash(441,470,208,col,arc(77,90));spray(457,304,t-104,col,'coin',32,.7)
 },
 knock({t,X,G,hero,obj,shatter,arc,e,hit,cut,cracks,col,smoke,glow,spray}){
  // Три удара по запору. После последнего видно содержимое сейфа.
  const x=X-126+64*e(60,73)-35*e(80,102),k=arc(27,37)+arc(45,55);
  hero(t<13?1:t<25?8:t<35?6:t<44?2:t<53?6:t<69?8:t<85?7:t<101?3:t<117?16:23,x,G);
  const box=477+12*k;
  if(t>=73){
   glow(469,423,187,col,.52);
   obj('gift',477,477,184,-.05);
   spray(483,421,t-78,col,'coin',36,.85);
   smoke(488,G,t-73,7,'#ffc783',.7)
  }
  shatter('safe',box,425,306,327,73,.9);
  if(t<73&&t>=28)cracks(box-48,397,85+51*e(45,48),1,col,1);
  hit(365,380,28,'spark',.51);hit(383,377,46,'spark',.42);hit(399,392,73,'spark',1.28);
  cut(413,374,448,-.19,col,e(69,91))
 },
 wall({t,X,G,e,u,out,hero,cracks,hit,arc,ghost,shatter,cut,col,glow,flash}){
  const x=X-121+51*e(88,105)-31*e(112,139),step=out(3,30);
  const p=t<17?3:t<42?2:t<53?7:t<65?6:t<87?16:t<95?8:t<103?10:t<119?29:t<132?10:t<149?2:15;
  if(t>=95&&t<128)ghost(11,x-12,G,.41*arc(95,128));
  hero(p,x,G);
  const y=378+261*(1-step),dx=467+17*arc(48,60);
  shatter('lid',dx,y,266,279,105,1.05);
  if(t>=49&&t<105)cracks(404,373,141,e(49,59),col,.93);
  cut(428,373,382,-.86,col,u(99,121));hit(381,374,49,'spark',.57);
  hit(418,341,105,'shards',1.2);flash(414,349,244,col,arc(104,115));
  glow(x,G,171,col,.55*arc(129,179),.16)
 },
 toast({t,X,G,e,arc,hero,obj,sky,hit,spray,glow,col,sin,smoke,line,cream}){
  // Пробка вылетает по дуге, затем на полу раскрывается фонтан.
  const q=e(22,45),h=e(113,142),a=t-87;
  const x=X-52,y=G-161-131*q+93*h,bx=x+129-51*q+73*h;
  const p=t<11?16:t<24?4:t<33?8:t<42?9:t<117?15:t<129?9:t<143?16:2;
  hero(p,x,G);
  obj('bottle',bx,y,51,-.2+.45*q-.56*h,.99,143);
  glow(bx+15,y-61,104,col,.18+.34*arc(62,105));
  if(a>=0&&a<42){
   obj('lid',bx+12+6*a,y-67-10*a+.28*a*a,20,a*.22,1,11);
   for(let i=0;i<10;i++){
    const dx=bx+15+sin(i*.92+a*.17)*a*1.4;
    if(a<25)line(bx+16,y-64,dx,y-72-a*(3+.42*i),cream+'9a',2)
   }
  }
  hit(bx+17,y-67,87,'confetti',.84);
  sky(521,284,t-117,col,134);sky(135,278,t-129,cream,114);
  spray(475,564,t-116,col,'confetti',48,.99);smoke(405,536,t-116,6,'#fff3bc',.6)
 },
 // Влад
 drift({t,X,G,hero,e,snow,hit,smoke,col,glow,poly,grad,hash,cos,gust,obj,line}){
  const fall=e(46,104),x=X-97+55*e(26,55);
  hero(t<16?16:t<31?22:t<43?4:t<50?8:t<70?21:t<85?6:t<102?2:t<125?3:16,x,G);
  obj('coffin',497,535,61,1.48,1,168);
  gust(415,451,594,230,39,66,col,-23);
  if(fall){
   for(let layer=0;layer<3;layer++){
    const points=[[213,G+7]];
    for(let j=0;j<=40;j++){
     const h=(73+52*(1+cos((j-20)*.15))+17*hash(j+layer*45)-layer*28)*Math.min(1,j/9,(40-j)/8);
     points.push([215+j*12,G-h*fall])
    }
    points.push([697,G+7]);
    poly(points,grad(0,G-201*fall,201*fall,['#eefbff','#82b4e6','#224465','#101932']),'#ccebffbb',1.3);
    for(let j=2;j<39;j++){
     const [a,b]=points[j];
     const dx=hash(j*3+layer)*26;
     line(a,b+1,a+(j>19?dx:-dx),Math.min(G,b+11+dx),'#d6f2ff5c',1.8);
     line(a-1,b,a+4,b-1,'#f6fdffba',2)
    }
   }
   glow(463,G-142*fall,221,col,.31,.54)
  }
  snow(e(22,63));hit(449,494,56,'shards',.97);
  smoke(411,510,t-65,14,'#cdf1ff',1.3);hit(502,513,96,'shards',.62)
 },
 pack({t,X,G,e,u,out,arc,hero,glow,col,ring,snow,obj,c,grad,hash,cut}){
  const q=e(0,43),moon=492;
  c.save();c.globalAlpha=q;
  glow(moon,287,221,col,.45);
  c.beginPath();c.arc(moon,287,105,0,Math.PI*2);c.fillStyle=grad(0,186,204,['#fffef0','#94d8ff','#5f83ba']);c.fill();
  for(let j=0;j<14;j++)ring(moon-58+hash(j)*120,231+hash(j+90)*116,4+hash(j+20)*10,'#4161a433',7);
  c.restore();
  // Один волк пересекает луну, второй возникает на краю скалы.
  const flight=u(28,99);
  obj('wolf',782-844*flight,369-93*arc(28,99),-136,-.23+.44*flight,arc(28,99));
  obj('rock',574,G-53,208,-.09,q,135);
  obj('wolf',822-254*out(41,98),G-161-91*arc(41,98),-155,.18,q);
  const x=X-80+22*e(0,24);
  hero(t<12?1:t<25?16:t<40?4:t<74?22:t<85?4:t<97?8:t<111?9:15,x,G);
  obj('wolf',756-330*out(47,91),G-67-113*arc(47,91),-235,.05,q);
  for(let j=0;j<3;j++)cut(430+42*j,405,302,-.94,col,u(99+j*3,127+j*3));
  snow(.4*q)
 },
 winter({t,X,G,e,out,hero,ice,hit,snow,obj,col,flash,glow,cracks,ring,arc}){
  const q=out(47,80),x=X-96;
  hero(t<18?3:t<31?8:t<44?23:t<64?31:t<76?22:t<86?4:t<103?21:t<116?6:16,x,G);
  cracks(413,G,219,q,col);
  obj('tree',474,G-132*q,184*q,.08*(1-q),1,269*q);
  glow(463,405,188,col,.35*q);
  ice(474,G,e(75,99)*.94);
  for(let j=0;j<2;j++)obj('spike',394+j*158,G-99*e(84+j*9,109+j*9),96,-.17+j*.34,1,Math.max(.01,229*e(84+j*9,109+j*9)));
  hit(324,564,47,'stone',.63);
  flash(466,449,214,col,arc(77,90));hit(477,356,81,'shards',.91);
  ring(472,G,116+63*out(88,127),col,4,arc(90,137),.15);snow(.63*q)
 },
 fracture({t,X,G,e,u,out,hero,hit,glow,flash,arc,cracks,cut,col,poly,grad,ghost}){
  const x=X-100+66*e(62,88)-46*e(111,128),q=e(10,46);
  const p=t<13?16:t<32?3:t<53?10:t<62?2:t<73?8:t<81?10:t<87?24:t<103?20:t<113?5:t<125?22:16;
  const y=G-111*arc(70,114);
  if(!q)glow(489,449,156,col,.23);
  if(t<89){
   const k=q*154;
   poly([[482-k,335],[425,373-k],[514,372-k*1.16],[488+k,331],[481+k*.9,450],[472,367+k],[497-k,468]],grad(0,217,333,['#b2f3ff88','#4c8ddb42','#549ad2a0']),'#c4fbff',3)
  }
  if(t>=64&&t<89)cracks(442,369,161,out(64,80),col,.95);
  if(t>=81&&t<103)ghost(20,x-48,y+15,.38*arc(80,104));
  hero(p,x,y);
  if(t>=89)cracks(475,355,390,out(89,98)*(1-e(124,154)),col,.91);
  hit(433,364,89,'shards',1.34);hit(432,373,64,'shards',.32);
  flash(424,390,250,col,arc(87,99));
  cut(462,335,540,.26,col,u(83,106))
 },
 warmup({t,X,G,hero,ghost,arc,e,u,hit,gust,cut,col,glow,pi,ring,wave}){
  const x=X-83+121*e(27,91),y=G-81*arc(36,92);
  const p=t<8?16:t<17?22:t<26?4:t<34?10:t<42?12:t<49?5:t<55?24:t<63?20:t<76?29:t<84?28:t<92?5:t<101?22:t<112?4:t<122?3:t<140?22:16;
  if(t>34&&t<92){
   for(let j=1;j<=3;j++)ghost([11,20,29][j-1],x-j*31,y+34*j,.3*arc(34,92),col+'ab',.88,-.26*j)
  }
  gust(306,377,611,148,34,62,col,77);
  hero(p,x,y,0,1-.095*arc(45,85));
  const q=u(34,90);
  ring(x,y-141,210,col,3,.77*arc(34,90),.61);
  cut(x+103,338,484,1.42-q*pi,col,u(52,83));
  cut(x+131,315,457,-.89,col,u(64,92));
  wave(x,G,t-92,254,col,.18);hit(403,248,66,'shards',.81);hit(x,G,92,'spark',.68);
  glow(x,G,182,col,e(92,116)*.42,.13)
 },
 ridge({t,X,G,hero,e,out,arc,poly,grad,obj,hit,snow,smoke}){
  const y=G-46*e(82,106),p=t<21?16:t<39?3:t<55?23:t<76?31:t<93?22:t<106?4:t<118?9:15;
  for(const [j,x] of [146,569,271,442,659].entries()){
   const h=[276,364,241,298,230][j]*out(27+j*12,79+j*10);
   if(h<1)continue;
   const dx=35+j*17;
   poly([[x-213,G],[x-dx,G-h*.74],[x,G-h],[x+160,G]],grad(0,G-h,h,['#cbfaff','#3b79a1','#10172c']),'#85d6ff');
   poly([[x,G-h],[x+31,G-h*.79],[x+160,G],[x+44,G],[x-11,G-h*.49]],'#1e335cbe');
   poly([[x-dx,G-h*.74],[x,G-h],[x+48,G-h*.7],[x+7,G-h*.82],[x-12,G-h*.74],[x-9,G-h*.86]],'#d7f9ff');
  }
  obj('rock',X,G+50-59*e(82,106),260,.08,1,119);
  hero(p,X,y);hit(X,G,59,'stone',.82);hit(438,480,91,'shards',.75);
  const k=e(80,139);
  obj('eagle',735-227*k,108+141*k+13*arc(135,177),-169*k,-.28,k);
  snow(.68*k);smoke(424,547,t-86,9,'#8de3ff')
 },
 // Мирик
 loading({t,X,G,e,arc,u,hero,glow,hit,bolt,col,flash,label,panel,rect,cream,hash,cut}){
  const x=X-117+32*e(82,98)-31*e(112,130),q=e(5,28),k=e(13,72);
  const p=t<22?16:t<40?6:t<58?2:t<73?3:t<88?8:t<96?10:t<114?11:t<126?10:t<143?8:15;
  hero(p,x,G);glow(487,405,175,col,.42*q);
  if(t>5&&t<99){
   const by=419+201*(1-q);
   panel(471,by,262,127,col);
   label('ЗАГРУЗКА',471,by-32,17,cream,'Pix');
   for(let i=0;i<14;i++)rect(366+i*15,by-8,12,19,i<13*k?col:'#6d6260');
   label(Math.floor(99*k)+'%',471,by+32,23,col);
   if(t>68)bolt(380,by-2,576,by+12,col,t)
  }
  if(t>=99){
   for(let i=0;i<20;i++){
    const x0=471+(hash(i*31)-.5)*490*e(99,117);
    rect(x0,319+hash(i+32)*230,97*(1-e(101,136)),3,col)
   }
   label('ОШИБКА',459,407,41,['#ffedb3','#ff341c']);
  }
  cut(447,389,465,.11,col,u(92,117));
  flash(411,392,226,col,arc(97,112));hit(457,404,99,'shards',.92)
 },
 ping({t,G,e,u,hero,ghost,label,col,rect,hit,gust,bolt,cream,cut}){
  const v=e(108,126),x=159+332*e(22,38)-244*e(54,68)+105*v;
  gust(350,387,609,214,19,63,col);
  for(let j=0;j<3;j++){
   const px=132+j*195,visibility=e(12+j*19,26+j*19)*(1-v);
   if(visibility<=0)continue;
   ghost([7,18,6][j],px,G,.68*visibility,j===1?'#63dcff77':'#ffc36c77',.91);
   for(let i=0;i<4;i++)rect(px-28+i*15,300-11*i,11,(9+11*i)*visibility,i<=2-j?col:'#721a23');
  }
  hero(t<21?16:t<36?18:t<48?7:t<52?3:t<66?17:t<80?2:t<98?6:t<117?8:t<129?9:15,x,G);
  if(t>=27&&t<118){
   const n=t<55?89:t<90?485:999;
   label(n+' МС',422,226,28,t<72?cream:'#ff513c','Pix',3)
  }
  if(t>95&&t<130)bolt(536,273,x+87,351,col,t,3);
  hit(411,390,119,'spark',.89);
  cut(385,312,598,-.31,col,u(113,139))
 },
 plate({t,X,G,c,e,out,arc,hero,hit,obj,gust,smoke,ring,col,rect,label,panel}){
  const car=1000-589*out(1,45),k=out(51,83),v=e(97,119),x=X-118+47*e(55,78);
  obj('car',car,G-84,536,.01);
  smoke(car+192,G-27,t-15,8,'#fde2b5',.84);
  hero(t<15?1:t<33?16:t<52?22:t<67?4:t<74?8:t<89?9:t<101?15:t<118?2:16,x,G);
  const dx=416+37*k+297*v,y=514-134*k-64*arc(51,82)+337*v;
  c.save();c.translate(dx,y);c.rotate(-.078+6.28*k+.55*v);c.scale(.32+1.04*k,.32+1.04*k);
  panel(0,0,219,72,'#ffe4aa');
  rect(-97,-24,194,48,'#eee9d2');rect(-96,-24,13,48,'#2b4caa');
  label('M1 R1K',6,1,39,'#090812','Rus',0);c.restore();
  gust(427,380,414,167,35,37);
  hit(385,492,48,'spark',.48);hit(468,363,84,'spark',.51);ring(459,351,199,col,3,arc(73,106),.39)
 },
 empty({t,X,G,e,arc,hero,obj,bolt,hit,panel,rect,glow,col,label,cream,flash,smoke,cracks}){
  const x=X-106+54*e(31,45),q=1-e(12,94),dy=71*e(115,125);
  const p=t<11?3:t<29?23:t<41?8:t<56?30:t<76?21:t<89?6:t<107?30:t<114?23:t<129?31:22;
  hero(p,x,G);
  const rise=G-116+dy;
  obj('cell',489,rise,211,.06,1,194-dy);
  panel(477,265,197,88,col);
  rect(572,251,16,30,'#b1a384');
  for(let j=0;j<7;j++)rect(395+24*j,241,20,47,j<7*q?j>1?'#fff6a1':'#ff3427':'#39343e');
  label(Math.ceil(q*100)+'%',477,341,32,q?cream:'#ff3628');
  if(t>=37&&t<114){
   bolt(366,381,465,396,col,t,5);bolt(540,414,504,299,col,t+17,3);
   glow(435,404,205,col,.31+.18*arc(77,111))
  }
  flash(447,491,235,col,arc(110,122));hit(447,545,113,'spark',1);
  if(dy){cracks(461,G,123,dy/71);smoke(488,509,t-114,9,'#fed47b')}
 },
 chat({t,X,G,e,out,arc,hero,obj,bubble,line,hit,col,glow,cream,bolt}){
  const x=X-98+44*e(14,30),k=e(0,34),px=373+9*arc(35,142);
  hero(t<12?1:t<23?2:t<32?8:t<51?6:t<61?2:t<73?6:t<92?21:t<104?7:t<122?8:15,x,G);
  obj('phone',px,357-184*arc(0,36)+205*e(102,140),58,-.44+6.28*k+2*e(104,150),1-e(106,138));
  bubble(498,247,164,out(38,64));
  glow(px,348,116,col,.41*arc(35,123));
  for(let j=0;j<2;j++){
   const a=74+j*19,q=out(a,a+11),bx=443+j*66;
   if(q){
    const ink=j?'#48edff':cream;
    line(bx,419,bx+28*q,419+24*q,ink,11);
    line(bx+28*q,419+24*q,bx+28*q+54*q,419-48*q,ink,11);
    hit(bx+26,409,a+3,'spark',.37,ink)
   }
  }
  if(t>85&&t<107)bolt(px,331,466,301,col,t,2)
 },
 lap({t,X,G,u,arc,hero,obj,hit,gust,col,glow,smoke,ring,pi,cos,sin,rect}){
  const angle=u(12,118)*pi*2-.8,carX=321+337*cos(angle),near=sin(angle),carY=G-74+71*near;
  ring(315,524,352,'#100e14',29,.93,.219);ring(315,524,342,col,3,.66,.219);
  const p=t<15?2:t<28?10:t<39?5:t<53?22:t<69?4:t<83?8:t<96?23:t<109?9:15;
  function car(){
   const width=389+159*near;
   obj('car',carX,carY,(near>0?-1:1)*width,.05*cos(angle));
   glow(carX-(near>0?1:-1)*width*.46,carY,width*.29,'#ffeeaa',.45,.21)
  }
  if(near<=0)car();
  const x=X+42*arc(13,94);
  hero(p,x,G-137*arc(14,48));
  if(near>0)car();
  for(let j=0;j<6;j++)for(let k=0;k<4;k++)if((k+j)%2===0)
   rect(453+j*22,210+k*22+sin(t*.12+j*.6)*7,22,22,k%2?col:'#fff4d8');
  gust(301,505,713,98,18,66);hit(369,G,106,'spark',.81);
  smoke(566,G,t-89,9,'#ffdc8a',.68)
 },
 // Олег
 signal({t,X,G,e,out,hero,hit,glow,wave,rect,line,grad,hash,col,gold,sky,bolt,sin}){
  // Над переходами Госпрома загораются окна и расходятся радиоволны.
  const k=out(3,59),a=483;
  for(let i=0;i<9;i++){
   const x=15+i*82,h=[113,201,139,184,225,272,241,163,212][i]*k;
   rect(x,G-h,69,h,grad(0,G-h,h,['#483339','#201b2b','#0c0a11']));
   rect(x-2,G-h,73,5,'#977878');
   if(i>0)rect(x-15,G-h*.62,18,26,'#543738');
   for(let j=0;j<4;j++)for(let z=0;z<h/32-1;z++)if(hash(j*71+z+i)<.2+.62*e(47,110))
    rect(x+8+j*15,G-h+16+z*31,8,16,(j+z)%4?'#f29b56':'#ffebaa')
  }
  const y=G-387*k;
  for(const d of [-1,1])line(a+d*14,G-210*k,a,y,'#c69d86',4);
  glow(a,y,57,col,.82+.1*sin(t*.13));
  hero(t<12?16:t<22?3:t<44?8:t<62?21:t<78?6:t<86?9:15,X-63,G);
  if(t>=44&&t<83)bolt(390,369,a,y,col,t);
  for(let j=0;j<5;j++)wave(a,y,t-49-j*19,152+j*25,j%2?gold:col);
  sky(161,284,t-86,col,113);hit(a,y,82,'spark',.54)
 },
 muted({t,X,G,u,e,arc,out,c,hero,bubble,hit,col,flash,ring,line,poly,gust,cream,cut,glow}){
  for(let i=0;i<3;i++){
   const q=out(i*17,i*17+23)*(1-e(89+i*4,104+i*4)),x=451+i*36;
   bubble(x,248+119*i,155,q,i===1?'#ffba68':col)
  }
  const x=X-108+81*e(61,90)-44*e(100,127);
  hero(t<15?16:t<31?6:t<44?2:t<57?6:t<72?3:t<86?8:t<91?18:t<105?7:t<121?6:15,x,G);
  gust(376,396,460,223,73,38);
  hit(452,388,91,'spark',1.05);
  flash(456,394,237,col,arc(88,103));
  const q=out(92,116);
  if(q){
   glow(465,364,175,col,.48*q);ring(465,363,106*q,col,10,q);
   c.save();c.translate(465,363);c.scale(q,q);
   poly([[-65,-19],[-39,-19],[-4,-51],[-4,51],[-39,19],[-65,19]],cream);
   for(const d of [-1,1])line(24,22*d,68,-22*d,cream,9);
   line(-78,78,78,-78,'#0c0407',19);line(-78,78,78,-78,col,11);c.restore()
  }
  cut(463,361,421,-.79,col,u(91,117))
 },
 wake({t,X,G,c,side,e,hero,hit,clock,col,cream,sky,spray,obj,wave,gold}){
  const k=e(0,27),r=144*k;
  if(r){
   c.save();c.translate(468,327);c.scale(side,1);clock(0,0,r,66+18*e(27,85));c.restore()
  }
  const x=X-95+32*e(29,47),p=t<17?3:t<32?8:t<47?23:t<60?31:t<68?22:t<78?4:t<85?9:15;
  hero(p,x,G);
  const y=G-357*e(57,86);
  if(t>=52&&t<86)obj('rocket',376,y,52,.21);
  hit(x+101,G-12,59,'spark',.91);
  for(const [x0,y0,d,ink] of [[475,254,85,cream],[127,276,100,col],[561,375,112,gold],[338,211,126,col]]){
   sky(x0,y0,t-d,ink,157);spray(x0,y0,t-d,ink,'confetti',20,.58)
  }
  wave(468,327,t-85,223,gold);wave(468,327,t-101,338,col)
 },
 save({t,X,G,e,out,arc,hero,obj,label,rect,col,hit,cream,glow,hash,c,flash,bolt}){
  const x=X-125+37*e(68,91),v=out(1,32),y=429+282*(1-v),h=179;
  obj('tv',467,y,321,0,1,294);
  c.save();c.translate(459,y+17);c.scale(1,.13+.87*v);
  rect(-119,-91,233,h,'#060b16');
  if(t<50){
   for(let j=0;j<61;j++)rect(-118+hash(j*91+t)*130,-90+j*2.8,92*hash(j*23+t),2,'#6c7283')
  }else{
   glow(0,0,117,col,.5);
   label('ПОЗОР',0,-53,30,cream);
   label(t<92?'СОХРАНИТЬ?':'ЗАПИСАН',0,-9,21,t<92?'#ffcc64':'#93ffd0');
   const k=e(83,108);
   for(let j=0;j<10;j++)rect(-89+j*18,27,14,21,j<k*10?'#83ffce':'#59535c');
  }
  for(let j=0;j<34;j++)rect(-119,-91+j*5.29,233,1,'#01000c8a');
  c.restore();
  hero(t<18?1:t<34?16:t<51?22:t<58?4:t<78?8:t<87?2:t<103?6:t<121?8:15,x,G);
  hit(345,432,92,'spark',.39);flash(463,429,143,col,arc(90,98)*.66);
  if(t>108&&t<117)bolt(495,367,571,368,col,t)
 },
 next({t,X,G,u,e,out,arc,hero,pad,gust,hit,col,glow,cut,ring}){
  const x=X-89+66*e(39,57)-46*e(74,105);
  const p=t<10?16:t<22?4:t<37?8:t<44?2:t<51?18:t<69?7:t<82?6:t<98?16:t<118?8:15;
  hero(p,x,G);
  const q=out(47,87),v=e(90,118),bx=315+134*q+313*v,by=G-112-101*e(8,31)-52*arc(46,92)+301*v;
  gust(407,329,512,210,47,44);
  if(t<118){
   glow(bx,by,199,col,.47*arc(43,121));
   pad(bx+25*q,by,.46+1.12*q,-.34+6.53*q+2.4*v,G+35+84*v)
  }
  ring(453,333,103+138*out(65,101),col,4,arc(65,101),.69);
  hit(487,372,81,'spark',.67);
  hit(592,G,106,'spark',.65);cut(476,425,361,.4,col,u(79,108))
 },
 score({t,X,G,wins,side,hero,u,e,arc,hit,sky,flame,label,panel,gold,cream,line,col,cut}){
  const x=X-90+65*e(66,94),q=e(13,39),h=411-86*q;
  const p=t<17?16:t<39?6:t<51?2:t<68?10:t<77?5:t<93?24:t<109?20:t<123?22:t<137?8:15;
  const [a,b]=side===1?wins:[wins[1],wins[0]];
  if(q>0){
   flame(475,h+46,t-93,213,217*e(92,117));
   panel(476,h,271,151,gold);
   label(t<95?'2026':'2027',476,h-41,22,cream,'Pix');
   label((t<95?'0':a)+' – '+(t<95?'0':b),476,h+18,64,['#fffbd8','#ff972b']);
   line(354,h+15,599,h+15,'#391e22a1',3)
  }
  hero(p,x,G-91*arc(68,114));
  hit(427,333,95,'confetti',1.13);cut(468,312,414,-.16,col,u(89,115));
  sky(197,289,t-122,gold,142);sky(535,247,t-134,col,172)
 },
 // Звонарь
 burial({t,X,G,e,arc,out,hero,cable,hit,glow,col,obj,wave,cracks,flash,smoke,cream}){
  const k=out(5,43),x=466+129*arc(38,88)-49*arc(89,127),y=G-507+229*k-43*arc(41,84)+122*e(116,130);
  const p=t<12?16:t<30?23:t<46?21:t<56?7:t<72?2:t<87?8:t<103?9:t<117?23:t<134?4:15;
  hero(p,X-89+41*e(72,89),G);
  cable(475,-51,x,y-95,11,true);
  obj('bell',x,y,242,-.43*arc(37,87)+.29*arc(89,127));
  glow(x,y+85,119,col,.54,.42);
  for(let j=0;j<4;j++)wave(467,377,t-90-8*j,241+j*37,j%2?cream:col,.6);
  flash(469,392,215,col,arc(92,108));
  hit(463,350,93,'spark',.96);hit(460,573,130,'stone',1.17);
  if(t>128){cracks(471,G,193,out(128,139));smoke(463,G,t-127,9)}
 },
 offering({t,X,G,e,arc,out,hero,hit,obj,flame,glow,col,ring,smoke,cable,inArea,cracks}){
  const x=470,q=e(27,57),y=155+219*q+347*e(86,128),k=e(42,69);
  hero(t<22?3:t<37?8:t<54?9:t<76?23:t<89?21:t<110?4:t<126?22:15,X-83,G);
  ring(x,G,193*k,col,9,k,.16);glow(x,580,231*k,col,.65,.25);
  inArea(216,-12,492,605,()=>{
   if(t<96)cable(x,-40,x,y-112,8,true);
   obj('coffin',x,y,138,.065*arc(15,68));
   for(let j=0;j<2;j++){
    const x0=x+(j?143:-143);
    obj('gear',x0,565,152,t*.05*(j?1:-1),k)
   }
  });
  flame(x,G,t-72,228,355*arc(71,169));smoke(x,G,t-89,9,'#ff753b');
  hit(x,501,89,'spark',.83);hit(x,G,116,'stone',.81);
  if(t>=117)cracks(x,G,227,out(117,137),col)
 },
 still({t,X,G,e,arc,hero,hit,col,obj,line,wave,cable,cream,sin,cos,flash}){
  const x=467,amp=1-e(23,64)+e(108,116);
  for(let j=0;j<33;j++){
   const h=2+amp*(10+54*Math.abs(sin(j*.79+t*.16)*cos(j*.21)));
   line(283+j*11,335-h,283+j*11,335+h,j%3?col:cream,4)
  }
  const bob=arc(43,107),by=493-89*bob;
  cable(476,57,x+134*bob,by,8,true);
  obj('ball',x+134*bob,by,114,t*.02);
  hero(t<18?2:t<54?3:t<69?6:t<89?8:t<102?2:t<116?7:t<131?8:23,X-88+82*e(85,108)-48*e(111,137),G);
  wave(463,406,t-108,387,cream);wave(463,406,t-113,317,col);
  hit(455,465,108,'spark',1.2);flash(456,415,262,col,arc(107,119))
 },
 // Часовщик
 stopped({t,X,G,e,out,hero,hit,obj,dial,col,iceBlue,glow,ring,cos,sin,pi,bolt,flash,arc}){
  const x=457,y=345,end=84,angle=Math.min(3,Math.floor(t/26))*.93-2.79;
  const q=e(1,23),k=out(85,104);
  obj('dial',x,y,307,0,q);
  dial(x,y,280,angle);
  for(let j=0;j<8;j++){
   const a=j*pi/4+Math.min(t,end)*.027;
   obj('gear',x+184*cos(a),y+184*sin(a),43,a*2,q)
  }
  hero(t<22?16:t<31?6:t<48?8:t<58?21:t<75?3:t<85?23:t<107?21:15,X-114+54*e(59,86),G);
  if(t>=74&&t<107)bolt(332,375,x,y,col,t);
  ring(x,y,156,col,9,k*.84);glow(x,y,152,col,k*.45);
  flash(x,y,189,iceBlue,arc(87,101));hit(x,y,91,'shards',.79)
 },
 second({t,X,G,e,arc,hero,hit,obj,col,shatter,glow,ring,smoke,hash,gold,rect,label,flash}){
  const x=469,v=e(36,64),k=e(111,119);
  hero(t<24?3:t<46?8:t<61?23:t<79?21:t<94?16:t<105?10:t<123?11:t<138?22:15,X-93+61*e(74,111),G);
  if(t<63)obj('hourglass',x,372,146,v*Math.PI);
  else shatter('hourglass',x,372,146,234,113,1.33);
  for(let i=0;i<48;i++){
   const dy=(hash(i+345)+t*.018)%1,dx=(hash(i+13)-.5)*(6+70*dy*dy);
   rect(x+dx,369+dy*(87+139*k),3,5,i%2?gold:col)
  }
  glow(x,241,99,col,.28,.38);
  label(t<113?'01':'00',x,235,36,t<113?gold:'#ff4523','Pix',4);
  ring(x,359,157,col,3,arc(2,112));
  hit(x,384,113,'shards',1.23);
  flash(x,384,184,col,arc(112,123));smoke(x,G,t-124,8,'#ffca5e',.78)
 },
 forever({t,X,G,e,out,arc,hero,ghost,hit,col,obj,glow,ring,cos,sin,pi,bolt,flash,wave}){
  const age=Math.min(t,83),q=out(8,79),after=e(128,173);
  const p=t<18?2:t<37?8:t<55?9:t<80?23:t<116?21:t<130?3:15;
  const y=G-30*e(38,83)+30*after;
  for(let i=0;i<12;i++){
   const a=i*pi/6+age*.029,r=(143+62*q)*(1-after*.61);
   const x=X+sin(a)*r*1.29,yy=369+cos(a)*r*.87;
   glow(x,yy,58,col,.35*q);
   const w=i%3?36:71;
   obj(i%3?'star':'dial',x,yy,w*q,a*2,1-after*.6);
   if(i%2===0&&t>=83&&t<130)bolt(X,379,x,yy,col,83,2)
  }
  for(let j=1;j<=3;j++)ghost(p,X-(1-after)*q*j*59,y+j*7,.36*q*(1-after),col+'93');
  hero(p,X+37*q*(1-after),y);
  wave(X,369,t-82,272);wave(X,369,t-132,332);
  flash(X,375,212,col,arc(82,93));hit(X,G,132,'spark',.73);
  ring(X,369,244*q,col,3,q*(1-after),.82)
 }
};
export const celebrations=Object.fromEntries(Object.entries(scripts).map(([name,draw])=>
 [name,tools=>draw({...tools,...trophies(tools)})]
));
