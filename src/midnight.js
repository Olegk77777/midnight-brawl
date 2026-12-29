// Олег. Часы, трамвайная сеть, огонь и новогодние сюрпризы.
export function midnight({key,col,t,age,u,e,arc,side,hot,reduced,X,Z,G,c,hero,foe,stance,stagger,obj,
 inArea,clip,ring,cable,cracks,flash,cut,spray,smoke,flame,sky,bloodPop,clamp,hash,sin,cos,pi,tau,
 mix,ease,cream,gold,iceBlue,glow,grad,rect,line,poly,bolt,ice,clock,shadow}){
 const red='#ff2537',ember='#ff7215',brass='#ffb23e';
 function fireworks(k){
  sky(Z,164,k,red,218);sky(Z+172,256,k-7,brass,166);
  sky(Z-197,241,k-12,'#83eaff',170);sky(Z-20,338,k-16,gold,155)
 }
 switch(key){
  case 'midnight':{
   const q=e(1,22)-e(105,131);
   obj('dial',Z,396,442*q,0,.93);
   for(let j=0;j<12;j++){
    const a=j*tau/12;
    if(t>=j*8+8&&age<0){
     const x=Z+173*sin(a),y=396-173*cos(a);
     flash(x,y,51,red,.64);line(Z,396,x,y,'#fd8306',3)
    }
   }
   if(age<0){
    foe(t<32?22:13,Z,569-e(43,102)*57,0,1-.33*e(64,106),'#f02c3261');
    const a=tau*t/108;
    for(const r of [1,-1]){
     line(Z,396,Z+r*197*sin(a),396-197*cos(a),red,15);
     line(Z,396,Z+r*197*sin(a),396-197*cos(a),cream,4)
    }
    ring(Z,396,27,gold,9)
   }else{
    for(let j=0;j<12;j++){
     const a=tau*j/12,d=148+age*6.4;
     obj('gear',Z+d*cos(a),396+d*sin(a)+age*age*.17,39+hash(j)*45,t*.105,1-e(133,164))
    }
    spray(Z,411,age,brass,'spark',115);flash(Z,395,423,red,clamp(1-age/26))
   }
   stance([0,8,13,21,61,23,91,9,104,4]);break
  }
  case 'mine':{
   const q=e(0,37),x=mix(X+85,Z-18,q),y=G-58-207*arc(0,37)-66*arc(37,53)-22*arc(53,64);
   stagger(102,19);
   if(age<0){
    obj('mine',x,y,132,q*tau);
    const alarm=reduced?.47:.45+.42*sin(.0021*t*t);
    flash(x,y-42,53+q*54,red,alarm);
    ring(x,G,108+96*(t%27)/27,red,4,1-(t%27)/27,.16)
   }else{
    flame(x,G,age,365*(1-u(102,179)),457*(1-u(102,180)));
    spray(x,G,age,ember,'stone',73,1.5);smoke(x,G-100,age,21,'#b36e5b',1.4);bloodPop(x,G-117,age)
   }
   stance([0,8,10,7,33,4,55,16,78,21,91,6,102,3],X-69*e(46,85));break
  }
  case 'rocket':{
   const lift=739*u(60,116)**2,y=G-208-lift;
   if(t<117){
    const x=Z+91*(1-e(11,37))+sin(t*1.6)*u(42,59)*4;
    flame(x,y+305,t-49,145,46+221*e(49,72));
    obj('rocket',x,y,224,0,1,417);
    foe(t<39?22:13,Z-38,y+194,.12,1);
    if(t>29)for(let j=0;j<3;j++)cable(x-113,y-16+j*33,x+74,y-26+j*33,7)
   }
   smoke(Z,G,t-61,23,'#dfb893',1.22);
   fireworks(age);
   stance([0,8,18,6,32,7,55,4,71,9,106,23]);break
  }
  case 'crt':{
   const q=e(10,37),x=Z+88-q*99;
   obj('tv',x,G-185,428,0,e(0,12),374);
   if(t<45)foe(t<25?22:13,Z-177+q*205,G-q*86,.65*arc(10,39),1-.6*q);
   inArea(x-64,308,204,193,()=>{
    if(t>=42&&age<0){
     rect(x-64,310,211,194,'#173246');glow(x+18,420,137,blueTv,.4);
     const beat=(t-43)%17;
     hero(beat<6?8:7,x-29,476,0,.41);foe(beat<6?0:13,x+83,476,beat<6?0:.27,.39);
     if(beat>=6)flash(x+61,393,95,red,.66);
     for(let j=0;j<26;j++)rect(x-64,310+8*j,211,3,'#080b135e')
    }else if(age>=0){
     const h=192*(1-u(121,135));
     rect(x-62,405-h/2,202,h,'#c6faff');
     glow(x+36,405,111,blueTv,1-u(127,150),.12)
    }
   });
   spray(x+12,389,age,'#93e3ff','spark',61,.82);
   stance([0,18,14,8,23,7,42,16,78,3,112,21],X+55*arc(0,41)-59*e(36,69));break
  }
  case 'meteor':{
   stagger(91,t<50?19:3);
   const q=u(22,93)**1.8;
   if(age<0)for(let j=7;j>=0;j--){
    const v=q-.051*j,x=Z+446*(1-v),y=-351+839*v;
    if(j)glow(x,y,238-j*13,ember,.97-j*.09);
    else obj('meteor',x,y,222+91*q,t*.046)
   }
   if(age>=0){
    cracks(Z,G,308,e(92,108),ember);flame(Z,G,age,291,214*(1-u(105,196)));
    obj('meteor',Z,G-44,241,.46,.86,136);smoke(Z,G-111,age,16,'#b27553',1.53);
    spray(Z,G-50,age,ember,'stone',89,1.66);spray(Z,G-47,age,ember,'spark',119,1.34)
   }
   stance([0,8,17,9,41,23,76,21,90,4]);break
  }
  case 'cork':{
   const q=e(0,18),a=.94-.1*arc(61,91),x=X+127;
   stance([0,2,14,8,27,21,53,8,62,7,81,4,114,8]);
   obj('bottle',x,G-177,86*q,a,1-e(105,127));
   const k=u(65,76);
   if(t>=65)obj('crate',x+105+145*k+Math.max(0,age)*20,G-249-k*43-Math.max(0,age)*11,27,t*.18);
   if(age<0)stagger(76,19);
   else foe(13,Z+age*12,G-age*32+.31*age*age,age*.142);
   for(let j=1;j<=51;j++){
    const v=(hash(j)+.047*t)%1;if(t<65+v*17||t>120+v*17)continue;
    const dx=v*(224+hash(j)*91);
    ring(x+87+dx,G-250-.61*dx+hash(j+3)*104,3+hash(442+j)*7,cream,2,.91)
   }
   flash(Z,G-295,173,gold,arc(73,95));sky(993,111,t-112,gold);break
  }
  case 'bauble':{
   const q=e(17,60),a=.47*sin(e(54,116)*pi*1.72)*u(39,74);
   const x=Z+453*sin(a),y=G-168+447*(cos(a)-1);
   if(age<0){
    cable(Z,-46,x,y-149,5);
    obj('orb',x,y,352*q,a,.9);
    foe(t<35?22:13,x,y+161-84*q,a,1-.51*q,'#d7162685',1-.39*q);
    glow(x+31,y-58,99,cream,.37*q)
   }else{
    spray(x,y,age,red,'shards',111,1.17,-.36);
    spray(x,y,age-6,gold,'confetti');flash(x,y,265,red,clamp(1-age/20))
   }
   stance([0,8,17,23,44,21,78,10,110,11,131,4],X+24*arc(96,130));break
  }
  case 'gift':{
   const x=Z-114;
   stagger(100,t<45?19:3,Z+72);
   obj('gift',x,G-102-36*Math.abs(sin(t*.19))*arc(17,94),213,sin(t*.32)*.15*arc(11,94),1-e(99,118));
   if(t>=92){
    const q=e(92,101)-e(104,124);
    obj('glove',x+134*q,G-112-175*q,203*q,-.83);
    foe(13,Z+72+Math.max(age,0)*8,G-Math.max(age,0)*34,age*.139,1,'',u(100,101));
    spray(Z,G-158,age,brass,'confetti',135,1.44);sky(x,382,age+3,red,166)
   }
   stance([0,8,15,21,48,3,74,8,92,4]);break
  }
  case 'star':{
   const points=[[12,X+99,312],[38,Z+182,312],[55,Z-140,536],[74,Z,156],[96,Z+131,532]];
   if(age<0)foe(t<32?22:13,Z,G,0,1,t>59?'#db1a322d':'');
   let x=X+99,y=338;
   for(let i=1;i<points.length;i++){
    const [start,sx,sy]=points[i-1],[end,ex,ey]=points[i],q=u(start,end);
    if(!q)break;
    x=mix(sx,ex,q);y=mix(sy,ey,q);
    if(age<12){
     line(sx,sy,x,y,red,10);line(sx,sy,x,y,cream,2);
     if(i===4&&t>=91){
      line(x,y,mix(x,Z-224,e(91,99)),mix(y,282,e(91,99)),red,9)
     }
    }
   }
   if(age<0)obj('star',x,y,121,t*.31);
   else{bloodPop(Z,G-211,age);spray(Z,G-114,age,gold,'shards',73,.92)}
   flash(x,y,146,red,1-e(98,122));stance([0,8,14,7,35,3,57,21,83,9]);break
  }
  case 'solar':{
   const q=e(3,64),x=X+98;
   const r=233*q*(1-e(97,159));
   obj('sun',x,382,r*1.88,t*.038,.81);
   if(age<0)foe(t<56?22:13,Z,G,0,1,t>73?'#170810df':'');
   const v=arc(73,133);
   if(v>0){
    poly([[x,384],[1310,383-254*v],[1310,383+254*v]],'#ff7e1b9e');
    line(x,382,1321,382,cream,56*v);
    for(let j=0;j<8;j++)glow(x+117*j,386,201,gold,.6*v)
   }
   spray(Z,411,age,ember,'spark',132,1.08,1.1);
   if(age>4)smoke(Z,G,age,14,'#93593b');
   stance([0,8,12,23,49,21,88,7,119,4],X-49);break
  }
  case 'scarf':{
   const q=e(16,75)-e(103,137);
   if(age<0)foe(t<31?22:13,Z,G,0,1,'#93031048');
   const dx=X+114+(Z-X-114)*e(13,33);
   c.save();c.globalAlpha=1-e(102,121);
   for(let j=0;j<2;j++){
    c.beginPath();c.moveTo(X+35,G-279+j*9);
    c.bezierCurveTo(505,379+93*sin(t*.15),644,158,dx,307+j*9);
    c.strokeStyle=j?'#ff684a':'#a01520';c.lineWidth=j?4:17;c.stroke()
   }
   c.restore();
   for(let n=0;n<12;n++){
    const b=e(21+n*4,36+n*4)-e(104,123),y=299+21*n;
    if(b>0){line(Z-103*b,y+21,Z+89*b,y,'#c71525',29);line(Z-103*b,y+16,Z+89*b,y-5,'#ff7950',3)}
   }
   flash(Z,390,215,red,q*.36);bloodPop(Z,364,age,-.64);
   stance([0,8,18,6,29,21,68,8,95,7,105,16]);break
  }
  case 'slow':{
   const x=X+177*e(0,49)-148*e(112,141);
   const beat=e(52,119);
   if(age<0){
    for(let j=1;j<5;j++)foe(13,Z+beat*46*j,G-31*beat*j,.07*j,1,'#ff233c74',beat*.39);
    foe(t<53?22:13,Z+27*beat,G-36*beat,.21*beat);
    for(let j=0;j<4;j++){const v=(t/56+.25*j)%1;ring(Z-57,369,v*270,red,5,(1-v)*beat,.82)}
    flash(Z-61,366,165,red,beat)
   }else{
    foe(13,Z+age*37,G-18*age+.19*age*age,age*.123);
    cut(Z,344,1051,-.06,cream,u(116,133));bloodPop(Z,377,age,.96)
   }
   stance([0,18,15,8,41,6,52,7,127,16],x);break
  }
  default:throw Error('Нет постановки '+key)
 }
}
const blueTv='#89ceff';
