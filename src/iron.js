// Димон. У тяжёлых предметов есть разгон, короткий контакт и отскок.
export function iron({key,col,t,age,u,e,arc,side,hot,reduced,X,Z,G,c,hero,foe,stance,stagger,obj,
 inArea,clip,ring,cable,cracks,flash,cut,spray,smoke,flame,sky,bloodPop,clamp,hash,sin,cos,pi,tau,
 mix,ease,cream,gold,iceBlue,glow,grad,rect,line,poly,bolt,ice,clock,shadow}){
 switch(key){
  case 'press':{
   const h=-195+334*(1-(1-u(0,33))**3)+457*u(63,86)**2-832*e(100,146);
   for(let dx of [-82,82]){
    rect(Z+dx-22,-200,44,h+116,'#292936');rect(Z+dx-9,-200,13,h+116,'#af9b85');
    for(let k=1;k<15;k++)rect(Z+dx-21,h-98-k*35,42,7,'#060710')
   }
   if(age<0)inArea(Z-166,h-2,332,G-h+8,()=>foe(t<54?22:19));
   if(age>=0){cracks(Z,G,241,u(86,96));bloodPop(Z,G-20,age);smoke(Z,G,age,21)}
   obj('press',Z,h-160,330,0,1,320);
   flash(Z,h,152,'#ff3913',.6+.26*sin(t*.38));
   stance([0,8,25,23,67,4,97,22],X+42*e(46,73));break
  }
  case 'freight':{
   const dx=2510*(u(40,136)**1.5-(58/96)**1.5);
   for(const y of [G-9,G+29]){line(-400,y,1700,y,'#41342c',13);line(-400,y-6,1700,y-6,'#cdb89e',3)}
   line(1005,269,1005,G,'#63564a',11);
   for(const n of [0,1]){ring(1005,252+n*47,23,'#17141b',16);glow(1005,252+n*47,64,n?'#ffe127':'#ff2b11',.5+.5*cos(t*.21+n*pi))}
   stagger(98);
   const x=Z-306+dx;
   obj('train',x,G-242,635,0,1,504);
   flash(x+175,G-375,133,'#ffe073',.93);
   if(age>=0&&age<39){foe(13,Z+age*25,G-166*arc(98,133),age*.123);bloodPop(Z,G-121,age,.91)}
   smoke(884,G,age,26);stance([0,2,29,8,58,3,82,4,108,2],X-64*e(25,62));break
  }
  case 'ball':{
   const a=-1.17+1.88*e(18,108)- .38*e(108,157);
   const ax=606,dx=ax+sin(a)*626,dy=-158+cos(a)*626-751*e(107,154);
   cable(ax,-158,dx,dy,16,true);
   stagger(79,19);if(age>=0)foe(13,Z+age*24,G-24*age+.38*age*age,age*.123);
   obj('ball',dx,dy,252,-a);
   bloodPop(Z,G-177,age,.82);
   stance([0,2,19,23,43,21,75,7,94,16],X+e(56,75)*53);break
  }
  case 'glove':{
   const arm=clamp(u(58,77)**3-e(92,115)),x=X+116+arm*260;
   stance([0,0,8,6,19,8,27,7,39,8,60,6,73,7,99,16]);
   for(let j=0;j<9;j++)ring(X+116+(x-X-116)*j/9,G-182,19,'#ae9480',9,arm,1.7);
   if(t<76)stagger(76);
   obj('glove',x,G-188,90+arm*162,-.14,1-e(93,110));
   if(t>=76&&t<129){
    const q=e(76,90);
    foe(13,Z-q*154,G+341*q+e(94,129)*1060,.12+q*.13,1+q*1.42,'',1-e(111,129))
   }
   if(age>=0){
    c.save();c.globalAlpha=1-e(127,183);
    cracks(637,324,765,clamp(age/4),'#c6e2ea',.83);c.restore();
    spray(637,325,age,iceBlue,'shards');bloodPop(670,320,age)
   }
   break
  }
  case 'metal':{
   const pot=970,k=e(36,99);
   const x=X+172*e(0,28)-131*e(53,93);
   if(t<36)stagger(36,19,746);
   else if(age<0)foe(13,746+224*k,G-337*arc(36,100)-110*k+age*.18,tau*k,1-.54*k,'#ff771e52');
   glow(pot,G-139,260,'#ff5609',.79);
   obj('pot',pot,G-85,255,0,1,192);
   flame(pot,G-133,t,161,41+229*arc(97,135));
   spray(pot,G-145,age,'#ff841c','spark',103,1.24);smoke(pot,G-148,age,19);
   if(age>15)obj('gear',pot,G-130-157*arc(120,165)+160*e(165,182),67,age*.115,1-e(163,179));
   stance([0,18,22,6,33,9,49,23,62,21,106,8],x);break
  }
  case 'safe':{
   const q=e(44,88),x=Z+78;
   rect(x-155,266,310,331,'#442d1d');rect(x-143,277,286,304,'#050406');
   glow(x,430,159,gold,.54);
   if(t<106)foe(t<44?22:13,Z-100+q*180,G-q*138,q*5.9,1-q*.85,'#fffac433');
   const open=e(11,43)-e(85,106);
   obj('safe',x+145*open,430,331-open*310,0,1,334);
   if(t>61)spray(x,G-50,age,'#fca514','coin',82,1.18,-.28);
   stance([0,8,29,21,63,7,92,11,112,16],X+e(41,71)*85);break
  }
  case 'saw':{
   const x=X+136+518*e(36,76)-825*e(76,115);
   const y=G-138-121*e(33,70)+81*e(76,114);
   if(t<93)stagger(93,t>52?13:22);
   else for(let j=0;j<3;j++){
    const dx=(1-j)*age*4.1,dy=.43*age*age;
    inArea(552,G-350+j*116+dy,534,117,()=>foe(13,Z+dx,G+dy,0,1,'#23081592'))
   }
   if(t<116)obj('saw',x,y,176,t*.33,1-e(103,116));
   cut(Z,376,382,-.2,'#ffbe73',u(57,75));cut(Z,432,478,.16,cream,u(90,106));
   bloodPop(Z,407,age,-.73);spray(Z,398,t-58,gold);
   stance([0,8,24,23,39,7,74,3,89,4,110,8]);break
  }
  case 'anvil':{
   const x=Z;
   const y=-193+685*u(64,111)**2-50*arc(111,130)+28*e(111,130);
   if(t<42)stagger(42,19,757);
   else if(t<111)foe(t<86?13:14,x,G-354*arc(42,90),t<86?(t-42)*.142:0);
   else{cracks(x,G,250,u(111,124));smoke(x,G,age,15);bloodPop(x,G-41,age)}
   obj('anvil',x,y,328,0,1,173);
   stance([0,18,28,6,39,9,63,8,94,3],X+159*e(3,31)-116*e(61,90));break
  }
  case 'cannon':{
   const q=e(23,49),gun=700-36*arc(70,84);
   if(t<50)foe(t<23?22:13,Z-96*q,G-135*arc(23,49)-71*q,q*4,1-.87*q);
   obj('cannon',gun,G-107,332,-.31,1,238);
   if(t>=70&&age<0){
    const v=u(70,117);foe(13,803+152*v,381-301*v+86*v*v,v*tau*1.7,1-.9*v)
   }
   spray(819,325,t-70,'#ff822a','spark',55,.79,.9);
   flash(822,321,226,gold,arc(68,85));smoke(806,324,t-70,8);
   sky(945,157,age,'#ff522b');sky(756,263,age-7,gold,147);sky(982,335,age-14,iceBlue,105);
   stance([0,8,16,7,36,4,62,3,108,8],X-14);break
  }
  case 'parcel':{
   const y=G-147-721*u(97,152)**2;
   const down=e(34,87);
   cable(Z,-300,Z,y-150-422*(1-down),10,true);
   obj('hook',Z,y-192-425*(1-down),88);
   if(t<48)foe(t<17?22:19,Z,G,0,1-.4*e(17,44));
   for(const sign of [-1,1]){
    const r=e(sign===1?20:8,sign===1?48:33),x=Z+sign*416*(1-r);
    inArea(x+(sign===1?0:-163),y-154,164,308,()=>obj('crate',x,y,301,0,1,297))
   }
   if(t>=59){cable(Z-87,y-145,Z+87,y+145,7);cable(Z+87,y-145,Z-87,y+145,7)}
   flash(Z,G-310,145,gold,arc(83,106));smoke(Z,G,age,11);
   stance([0,6,19,21,41,4,64,21,88,9],X);break
  }
  case 'barrage':{
   const beats=[22,32,41,49,56,62,68,73],n=beats.filter(k=>k<=t).length;
   const x=X+193*e(0,20)-51*e(111,137);
   let p=t<20?18:t<84?(n%2?6:7):t<99?4:t<129?9:15;
   if(age<0)foe(t<20?22:13,Z+sin(t*1.8)*9,G);
   else foe(13,Z+age*4,G-age*33+.21*age*age,age*.18);
   for(const [j,k] of beats.entries()){
    const v=u(k,k+8);if(t>=k&&v<1){
     hero(j%2?7:6,x-40*v,G+32*sin(j*2),0,1,1,'#ff7236a6',.55*(1-v));
     flash(Z-31,G-180-65*sin(j*2),115,gold,1-v)
    }
   }
   hero(p,x,G);bloodPop(Z,G-199,age);break
  }
  case 'manhole':{
   const q=e(49,94);
   ring(Z,G,156,'#0d0911',31,1,.21);
   glow(Z,G,151,'#ff4216',.81,.34);
   if(t<96)inArea(534,0,580,G+10,()=>foe(t<45?22:13,Z,G+q*430,.17*q));
   const open=arc(27,99);
   obj('lid',Z+139*open,G-377*open,315,open*pi,1,47+239*open);
   spray(Z,G-28,age,gold,'spark',38,.77);
   stance([0,1,12,10,19,4,29,10,38,4,60,8,95,4]);break
  }
  default:throw Error('Нет постановки '+key)
 }
}
