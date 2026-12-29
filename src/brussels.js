// Димон. В каждом выходе своя точка контакта с полом или тяжёлым реквизитом.
export const brussels={
 delivery({t,X,G,u,e,arc,col,hero,hit,shatter,cut,glow,flash,line,ready}){
  const y=G-152-486*(1-u(0,29)**2)-12*arc(29,39);
  if(t<53){
   glow(X,G,221,col,.53*u(0,29),.14);
   for(const d of [-1,1])line(X+d*88,0,X+d*88,y-90,'#d7a05c',4);
  }
  hit(X,G,29,'stone',.69);
  if(t>=49)hero(t<61?9:t<77?5:t<91?22:t<100?4:t<127?8:ready,X,G-107*arc(49,77),0,1,e(49,53));
  shatter('crate',X,y,313,305,53);
  if(t<54){
   cut(X,y,390,-.72,'#ffc357',u(35,57));
   cut(X,y,390,.72,'#ffc357',u(42,60))
  }
  flash(X,G-182,219,col,arc(48,64));
  hit(X,G,77)
 },
 crane({t,X,G,u,e,arc,out,sin,col,hero,cable,obj,glow,hit,ready}){
  const q=out(0,51),x=X-396*(1-q)+59*arc(9,55);
  const y=G-74-93*(1-q)-39*arc(0,40),h=y-368-274*e(58,86);
  if(t<85){
   cable(344,-35,x,h-37,10,true);obj('hook',x,h,69,.17*sin(t*.11));
   glow(x,h-16,64,col,.45)
  }
  if(t<58)hero(23,x,y,-.17*(1-q),.94+.06*q);
  else hero(t<72?5:t<85?4:t<112?2:ready,X,G-74*(1-u(58,72)**2));
  hit(X,G,72,'stone',1.03)
 },
 express({t,X,G,u,e,arc,out,mix,hero,obj,glow,smoke,line,hit,gust,ready}){
  const q=out(0,48),x=mix(-162,219,q)-508*e(57,99),w=244+198*q;
  for(const y of [563,584])line(-40,y,492,y,'#aea48b',3);
  if(t<99){
   smoke(x+53,G-w*.83,t,14,'#a69790',1.16);
   obj('train',x,G-w*.44,w,0,1-e(70,96));
   glow(x+w*.205,G-w*.71,w*.35,'#ffc656',.88);
   gust(x,G-98,w,198,1,63,'#d08f65')
  }
  if(t>=29){
   const k=e(29,79);
   hero(t<43?17:t<63?18:t<79?5:t<94?22:t<119?15:ready,
    mix(137,X,k),G-183*(1-k)-107*arc(29,79),-.23*arc(31,79),.6+.4*k,e(29,38));
  }
  hit(X,G,79,'spark',.89)
 },
 forge({t,X,G,e,u,out,arc,hero,obj,glow,flame,spray,hit,col,ready}){
  const p=out(5,55),heat=1-e(72,127),ax=X+119+306*e(88,119);
  glow(X,G-147,330,'#ff5b19',heat*.56);
  for(const d of [-1,1])flame(X+d*159,G,t,144*heat,369*heat);
  const x=X-161*(1-p);
  hero(t<16?19:t<49?[1,17,0,16][Math.floor(t/8)%4]:t<58?2:t<74?23:t<88?31:t<100?4:ready,
   x,G-10*(1-p),0,.61+.39*p,e(3,21));
  obj('anvil',ax,G-63-85*arc(87,118),219,e(88,119)*2.8,1-e(94,114));
  if(t<53)flame(X-37,G,t,237*(1-p),320*(1-p));
  hit(X-23,G,49,'spark',.61);
  spray(X+95,G-115,t-75,'#ffaf31','spark',61,1.12);
  glow(X+95,G-114,203,col,arc(73,94),.51)
 },
 vault({c,t,X,G,u,e,arc,hero,obj,glow,spray,cut,rect,grad,ring,line,col,hit,ready}){
  const q=e(42,81),h=379,y=G-h/2,side=1-e(79,105);
  if(side>0){
   c.save();c.globalAlpha=side;
   rect(X-173,G-h,346,h,grad(X,G-h,h,['#e4b883','#5f4433','#181619','#7d4d32']));
   rect(X-166,G-h+7,332,h-14,'#160f0f');
   rect(X-153,G-h+20,306,h-40,grad(X,G-h,h,['#986744','#39281f','#160e0d','#614833']));
   rect(X-148,G-h+25,296,h-50,'#0d0a0d');
   for(const d of [-1,1]){
    for(let n=0;n<9;n++)ring(X+d*160,G-h+27+n*41,5,'#bf9a65',3);
    for(let n=0;n<6;n++)rect(X+d*135-9,G-h+53+n*54,18,26,'#624929');
    line(X+d*144,G-28,X+d*124,G-52,'#ae824e',3)
   }
   obj('gear',X,y,218,-q*1.4,.56);
   glow(X,G-160,213,'#ff9d1c',.55);c.restore()
  }
  if(t>=41)hero(t<56?7:t<81?17:t<94?1:t<119?16:ready,X-49+49*q,G,0,.76+.24*q);
  const dx=422*e(43,76);
  if(t<77)obj('safe',X-dx+(t<43?7*(arc(8,14)-arc(24,31)):0),y-72*arc(43,76),358,-2.1*e(43,76));
  if(t<43){
   cut(X,y,252,-.12,col,u(6,24));cut(X,y,252,1.38,col,u(22,42));
   glow(X,y,99,col,.3+.38*arc(33,43))
  }
  spray(X,G-179,t-43,col,'coin',61,.93);
  hit(X,G,82,'coin',.63)
 },
 comet({t,X,G,e,u,sin,col,hero,obj,cracks,glow,flame,hit,flash,ready}){
  const q=u(0,40),x=X-260*(1-q),y=G-69-547*(1-q*q);
  if(t<40){
   glow(x,y,205,col,.87);flame(x-44,y-35,t,145,327);
   obj('meteor',x,y,120+83*q,-1.1-t*.108)
  }else{
   cracks(X,G,265,e(40,51)*(1-e(102,149)),col,.19);
   if(t<104)flame(X,G,t-40,225*(1-e(45,94)),282*(1-e(45,94)));
   hero(t<70?31:t<82?22:t<88?10:t<96?4:t<127?15:ready,X,G-4*Math.max(0,sin((t-39)*.26))*(1-e(40,55)))
  }
  flash(X,G-94,306,col,t>=40?1-e(40,57):0);
  hit(X,G,40,'stone',1.32);hit(X+43,G,88,'spark',.64)
 },
 jack({t,X,G,u,e,arc,col,hero,obj,glow,spray,hit,ready}){
  const lift=e(30,66),fly=u(82,105);
  hero(t<27?4:t<43?22:t<57?8:t<84?23:t<97?9:t<118?2:ready);
  if(t<105){
   const base=G-279-170*(1-u(0,28)**2)-83*lift-544*fly;
   obj('press',X,base-125,394,-.32*fly,1,330);
   glow(X,base+35,209,col,.54,.11);
   for(const d of [-1,1])spray(X+d*116,base+33,t-28,col,'spark',22,.58)
  }
  hit(X,G,28,'stone',.61);hit(X,G,82,'spark',.9)
 },
 king({t,X,G,e,u,arc,out,hero,glow,obj,ring,sky,sin,ready}){
  const q=out(1,51),a=e(2,38)*(1-e(81,134));
  const gold='#ffc95e',x=X-171*(1-q)+29;
  glow(X-60,G-311,269,gold,.66*a);
  for(let j=0;j<3;j++){
   const k=u(60+j*6,111+j*6);
   ring(X-8,304,117+248*k,gold,7-5*k,k>0?(1-k)*.68:0)
  }
  obj('lion',X-62,301,266+124*q+35*arc(64,85),-.06+.04*sin(t*.073),a*.93);
  sky(X-85,231,t-71,gold,210);
  hero(t<46?[17,1,0,16][Math.floor(t/9)%4]:t<59?8:t<75?9:t<109?15:t<125?2:ready,
    x-29*e(60,95),G,0,.77+.23*q,e(0,17))
 }
};
