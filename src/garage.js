// Мирик. Короткие рывки, след от фар и жёлтые электрические разряды.
export const garage={
 drift({t,X,G,u,e,arc,out,mix,col,hero,obj,smoke,glow,hit,gust,ready}){
  const x=-379+out(0,42)*628-675*e(61,102),q=e(28,70);
  glow(x+253,G-59,153,'#ffe674',.93,.29);
  glow(x-188,G-74,119,'#ff4220',.78,.21);
  gust(x-189,G-96,451,105,1,45,'#ffbd29');
  smoke(x-161,G,t-14,15,'#b9aca5',1.12);
  obj('car',x,G-94,611,.028*arc(16,37));
  if(t>=26)hero(t<39?17:t<53?24:t<63?28:t<70?5:t<83?22:t<107?8:ready,
   mix(x-38,X,q),G-(1-q)*169-119*arc(28,70),-.19*arc(28,63),.58+.42*q,e(26,34));
  hit(X,G,70,'spark',.77)
 },
 signal({t,X,G,u,e,arc,col,hero,ghost,obj,inArea,rect,glow,bolt,hit,flash,ready}){
  const q=e(32,65),px=X-175*q,py=340+81*q;
  if(t<66){
   obj('phone',px,py,182,-q*1.23,1-q);
   if(t<=32){
    inArea(X-67,161,135,127,()=>{
     ghost(16,X,339,.92,'#66bcff66',.49);
     for(let j=0;j<11;j++)rect(X-67,162+11*j+(t%10),139,2,'#d4f8ff51')
    });
    for(let j=0;j<5;j++)if(t>j*5)rect(X+12+j*9,187-j*5,6,7+j*5,col)
   }
  }
  if(t>=26&&t<62){
   glow(X,320,178,'#4193ff',.54);
   bolt(px,240,X,G-48,col,t,3);
   for(let j=0;j<13;j++){
    const y=G-28*j,d=e(27+j*1.56,51+j*1.56);
    if(d>0)inArea(X-201,y-28,401,29,()=>ghost(16,X+77*(j%2?1:-1)*(1-d),G,d,col+'8a'))
   }
  }
  if(t>=47)hero(t<72?10:t<88?4:t<117?21:ready,X,G-59*(1-e(53,72)),0,1,e(47,63));
  flash(X,G-158,215,col,arc(43,66));hit(X,G,72,'spark',.66)
 },
 charger({t,X,G,u,e,arc,hero,obj,bolt,glow,hit,flash,ready,col}){
  const h=e(0,23)*(1-e(76,114)),k=e(34,65);
  if(h>0)for(const d of [-1,1]){
   const x=X+d*184,y=G-235*h;
   obj('coil',x,y+94,165,.19*d,h,225);
   glow(x,y,92,col,.83*h);
   if(t>=19&&t<73)bolt(x,y,X+d*(104-65*k),G-218-109*k,col,t+19*d,3);
  }
  if(t>=22)hero(t<41?19:t<56?3:t<82?23:t<94?21:ready,X,G-64*arc(33,74),0,1,e(22,45),1,t<56?'#2b1b08cf':'');
  if(t>=52&&t<71)bolt(X,G-358,X,0,col,t,6);
  flash(X,234,276,col,arc(53,74));hit(X,G,74)
 },
 echoes({t,X,G,u,e,out,arc,hero,ghost,gust,glow,hit,ready,col}){
  for(let j=0;j<3;j++){
   const a=j*18,p=out(a,a+24),d=j===1?-1:1;
   if(p===0||t>68)continue;
   const x=X+(j-1)*153*(1-e(48,63))-d*444*(1-p),y=G-37*(j%2);
   gust(x,y-159,338,255,a,a+32,col);
   glow(x,y-149,141,col,.41,.98);
   ghost(p<1?18:[8,16,2][j],x,y,(1-e(55,68))*.88,j===1?'#fff4ad7a':col+'76',.87,0,d)
  }
  if(t>=56)hero(t<71?7:t<83?6:t<110?8:ready,X,G,0,1,e(56,64));
  hit(X,G-133,62,'spark',.88)
 },
 pit({t,X,G,u,e,arc,hero,hit,obj,glow,spray,ready,col}){
  const x0=X-113+113*e(47,84);
  hero(t<10?16:t<21?10:t<31?11:t<39?16:t<47?10:t<57?29:t<70?5:t<88?4:ready,
   x0,G-104*arc(39,70));
  const q=u(0,21),r=u(21,47),k=u(47,72);
  // По кадрам удара носок находится на высоте 255 и 392. На втором
  // касании колесо возвращается к ноге после верхней точки дуги.
  const x=746-q*246-53*r+406*k,y=G-79-176*q-137*r-132*arc(21,47)-225*k;
  if(t<73){
   glow(x,y,138,col,.48);
   obj('tyre',x,y,157,-t*.187+14*r+15*k)
  }
  spray(425,G-255,t-21,col,'spark',26,.59);
  spray(380,G-392,t-47,col,'spark',32,.76);
  hit(X,G,70,'spark',.72)
 },
 aviator({c,t,X,G,e,arc,u,hero,ghost,obj,glow,cut,flash,ready,col}){
  const q=e(26,68),w=493-440*q,py=319-31*q;
  if(t>=33)hero(t<67?17:t<83?3:t<99?6:ready,X-101*(1-q),G,0,.7+.3*q,q);
  if(t<86){
   obj('glasses',X,py,w,.085*(1-q),1-e(66,86));
   for(const d of [-1,1]){
    const x=X+d*w*.231,r=w*.157;
    glow(x,py,r,col,.39*(1-q));
    if(t<49){
     c.save();c.beginPath();c.ellipse(x,py,r,r*.81,0,0,Math.PI*2);c.clip();
     ghost(d===1?8:16,x+13*d,py+134,.79,'#d6832c83',.57,0,-d);c.restore()
    }
    cut(x,py,w*.43,-.66,'#fff5cc',u(d<0?2:16,d<0?29:43))
   }
   flash(X,py,191,col,arc(49,72))
  }
 },
 winch({t,X,G,e,u,arc,hero,obj,cable,glow,cut,hit,ready,col}){
  const q=e(-8,42),x=X-290*(1-q),y=G-102-133*(1-q),h=y-336-271*e(53,82);
  if(t<84){
   cable(x,-144,x,h-18,8,true);
   obj('claw',x,h,187,.13*arc(0,41));
   glow(x,h+42,117,col,.4)
  }
  if(t<55)hero(t<32?23:3,x,y,-.19*arc(-9,37));
  else hero(t<62?9:t<71?5:t<87?22:t<111?8:ready,X,G-102*(1-u(55,71)**2));
  cut(X,207,308,-.55,col,u(48,68));hit(X,G,71,'stone',.77)
 },
 race({t,X,G,u,e,out,hero,ghost,rect,ring,glow,bolt,gust,ready,col,cable,grad,line}){
  const k=1-e(37,63);
  if(k>0){
   const y=253-263*(1-k);
   for(const x of [153,488])cable(x,-94,x,y-58,6,true);
   rect(113,y-69,414,138,'#141218');
   rect(116,y-66,408,132,grad(X,y-66,132,['#d4baa5','#383037','#221b1a','#bc9463']));
   rect(123,y-59,394,118,grad(X,y-59,118,['#342d2e','#141317','#0c0b0e']));
   for(const x of [129,510])for(const dy of [-52,52])ring(x,y+dy,2,'#bea273',4);
   for(let i=0;i<3;i++){
    const x=193+i*127,on=t>i*15,clr=t>30?'#27fa92':'#ff4623';
    ring(x,y,53,'#080608',9);ring(x,y,51,'#d7ac62',3);ring(x,y,24,on?clr:'#241e22',47);
    for(let h=-42;h<=42;h+=6){const w=Math.sqrt(46**2-h**2);line(x-w,y+h,x+w,y+h,'#1c0a08aa',3)}
    if(on){glow(x,y,74,clr,.68);glow(x-13,y-19,21,'#ffeeaa',.78)}
   }
  }
  if(t>=16){
   const x=47+out(34,58)*(X-47);
   gust(X,416,529,265,28,72,col);
   if(t>=34&&t<71)for(let j=1;j<=4;j++)ghost(18,x-j*45,G,Math.max(0,.61-j*.12)*(1-e(48,71)));
   hero(t<35?31:t<52?18:t<69?12:t<87?4:t<105?16:ready,x,G,0,1,e(16,27));
   if(t>=52&&t<74)bolt(X-216,G-24,X+166,G-155,col,t,3)
  }
 }
};
