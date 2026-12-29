// Влад. Звери выходят из тени, лёд взаимодействует с полом и раскалывается по линиям удара.
export function frost({key,col,t,age,u,e,arc,side,hot,reduced,X,Z,G,c,hero,foe,stance,stagger,obj,
 inArea,clip,ring,cable,cracks,flash,cut,spray,smoke,flame,sky,bloodPop,clamp,hash,sin,cos,pi,tau,
 mix,ease,cream,gold,iceBlue,glow,grad,rect,line,poly,bolt,ice,clock,shadow}){
 const blue='#54b6ff',pale='#a8f5ff',tint='#62cbffbd';
 function snow(v,drift=0){
  if(v<=0)return;
  c.save();c.globalAlpha=clamp(v*.74);
  for(let j=0;j<105;j++){
   const r=hash(j+3)*4+1;
   const x=(hash(j)*1460+t*(drift+r*.93))%1460-70,y=(hash(j+9)*660+t*r*1.3)%660;
   line(x,y,x-drift*.55-r,y-r,pale,r)
  }
  c.restore()
 }
 function moon(x,y,r){
  glow(x,y,r*1.9,blue,.44);
  c.fillStyle=grad(x,y-r,2*r,['#f1fcff','#88bee2','#3b7498']);c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  for(let j=0;j<23;j++){
   const a=hash(j)*tau,d=r*hash(64+j)*.8;
   ring(x+d*cos(a),y+d*sin(a),2+hash(j+43)*r*.1,'#6bafd1',5,.33)
  }
 }
 switch(key){
  case 'frozen':{
   if(age<0){
    const f=e(6,61);
    foe(t<16?22:13,Z,G,0,1,f>.07?tint:'');
    ice(Z,G,f);glow(Z,G-149,216,iceBlue,f*.55,1.37);
    if(t>60)cracks(Z,412,175,e(61,88),pale,1.14)
   }else{
    spray(Z,422,age,pale,'shards',118,1.32);
    spray(Z,275,age-4,blue,'shards',43,.74);
    for(let j=0;j<24;j++)obj('spike',Z-175+hash(j)*365,G+8-17*hash(31+j),21+hash(7+j)*31,hash(51+j)*3,u(92,123))
   }
   snow(arc(76,158),10);stance([0,8,10,21,63,10,86,11,109,16],X+141*e(69,91)-83*e(106,128));break
  }
  case 'pack':{
   moon(Z+32,272,137);
   snow(.63,9);
   for(const [n,t0] of [[0,31],[1,57],[2,81]]){
    const q=u(t0,t0+40),s=n===1?-1:1;
    if(!q||q===1)continue;
    const x=Z+(q-.67)*1130*s;
    for(let j=3;j>=0;j--)obj('wolf',x-j*37*s,G-69-(154-n*27)*sin(q*pi),s*(275+n*52),s*(q-.5)*.57,j?.13:1)
   }
   if(age<0)foe(t<56?22:13,Z+(t>56?sin(t*.25)*27:0),G);
   else foe(19,Z+age*24,G-55*arc(108,145),age*.073);
   for(const k of [57,84,108]){cut(Z,G-157,439,k===84?.39:-.38,iceBlue,u(k-3,k+12));bloodPop(Z,G-155,t-k,k===84?-.84:.92)}
   stance([0,8,16,23,40,21,76,4,103,7],X-47);break
  }
  case 'snowball':{
   const x=Z-795+795*u(12,81)**2+Math.max(age,0)*23;
   const r=83+123*e(15,80);
   stagger(81);
   snow(.94*arc(0,171),21);
   glow(x,G-r,293,pale,.49);
   for(let j=0;j<8;j++)obj('rock',x-119-51*j,G-32-(.5+.5*sin(j*8+t*.3))*67,56+hash(j)*117,t*.094,j<3?.58:.39);
   obj('rock',x,G-r,2.1*r,x/r);
   if(age>=0)foe(13,x+107-age*2,G-71-age*2,age*.139,.88,tint,clamp(1-age/19));
   spray(Z,G-143,age,pale,'shards',120,1.22,.84);smoke(Z,G,age,21,pale,1.67);
   stance([0,23,25,21,55,4,84,12,105,8],X-97);break
  }
  case 'twister':{
   const h=e(12,59)-e(115,167),v=u(36,121);
   if(h>0){
    obj('wind',Z,345,445*h,sin(t*.12)*.077,.83,518);
    for(let j=0;j<15;j++){
     const b=(t*.023+j/15)%1;
     ring(Z+sin(b*7)*22,G-b*474,24+207*b,pale,3,h*.51,.1)
    }
   }
   if(age<6)foe(v>0?13:22,Z+102*sin(v*tau*3.1),G-555*v*v,v*7,.99-v*.49,tint);
   for(let j=0;j<48;j++){
    const p=(t*.018+hash(j))%1,x=Z+sin(t*.31+j)*(48+158*p);
    line(x,G-482*p,x+39*cos(j+t*.31),G-482*p-7,'#c6f3ff9c',h*3+.02)
   }
   sky(Z,167,age,iceBlue,213);stance([0,4,14,21,42,9,87,23,114,9]);break
  }
  case 'lake':{
   const r=232*e(0,29);
   glow(Z,G,347,blue,.72,.25);ring(Z,G,r,iceBlue,4,1,.24);
   c.save();c.translate(Z,G);c.scale(1,.23);c.beginPath();c.arc(0,0,r,0,tau);c.fillStyle=age<0?'#519eca':'#0a192a';c.fill();c.restore();
   if(t>35)cracks(Z,G,265,e(34,89),pale,.22);
   inArea(569,0,480,G+7,()=>foe(t<53?22:13,Z,G+429*u(84,122)**2,-.12,t>65?.97:1,t>84?tint:''));
   spray(Z,G,age,iceBlue,'shards',96,1.02);
   for(let j=0;j<4;j++){const v=u(87+j*9,134+j*9);ring(Z,G,241*v,pale,5,1-v,.18)}
   stance([0,4,29,12,51,8,66,10,73,4,100,16],X+48*e(26,57));break
  }
  case 'bear':{
   const q=e(16,61)-e(123,173);
   snow(.7,7);
   if(age<0)foe(t<68?22:13,Z+47*arc(65,104),G-48*arc(65,104));
   else foe(14,Z+18*age,G-154*arc(107,153),age*.13);
   obj('bear',X+29+175*q,G-231+16*sin(t*.12),427,-.23+.16*q+.25*arc(54,79)+.31*arc(97,120),q,469);
   for(const k of [67,106])for(let j=-1;j<=1;j++)cut(Z+j*39,379,510,k===67?-.99:1.1,pale,u(k-3,k+18));
   bloodPop(Z,G-160,t-68);bloodPop(Z,G-192,age,.8);
   stance([0,23,26,21,61,7,85,4,103,7],X-91*e(18,55));break
  }
  case 'sabre':{
   if(age<0)foe(t<48?22:13,Z,G,0,1,t>48?tint:'');
   else for(let j=0;j<4;j++){
    const dy=age*age*.43,dx=(j%2?1:-1)*age*4;
    c.save();c.translate(dx,dy);
    clip([[619,238+91*j],[986,201+91*j],[986,292+91*j],[619,329+91*j]],()=>foe(13,Z,G,0,1,tint));c.restore()
   }
   const x=X+111*e(11,34)-89*e(100,132);
   stance([0,8,21,23,44,7,60,8,65,6,82,10,90,7],x);
   const a=-1.15+1.48*e(36,52)-1.32*e(56,75)+1.12*e(82,96);
   obj('sword',x+101+165*cos(a),G-181+165*sin(a),397,a,1-e(103,126));
   for(const [j,n] of [49,69,93].entries())cut(Z,333+85*j,662,j===1?.41:-.18,pale,u(n-4,n+15));
   spray(Z,G-175,age,pale,'shards',77);break
  }
  case 'spires':{
   const p=(x,h,b)=>{const q=e(b,b+13);obj('spike',x,G-h*q/2,116*q,0,.94,h*q)};
   for(let j=0;j<6;j++)p(515+j*81,134+j*38,26+9*j);
   const v=e(75,103);
   if(t<144)foe(t<71?22:13,Z,G-206*v,.33*v,1,t>77?tint:'',1-e(112,140));
   for(let j=0;j<5;j++)p(Z-127+j*64,405-76*Math.abs(j-2),83+3*Math.abs(j-2));
   spray(Z,273,age,pale,'shards',85);
   stance([0,8,19,4,51,12,77,4,86,9]);break
  }
  case 'eagle':{
   moon(Z,245,139);snow(.42,8);
   const entry=1-e(9,48),take=u(53,112),s=1-.94*ease(take);
   const x=Z-847*entry+189*arc(53,112);
   const y=G-361*ease(take)-132*entry;
   if(age<0){
    foe(t<48?22:13,Z+189*arc(53,112),y,.35*sin(t*.13)*take,s);
    obj('eagle',x,y-336*s,326*s,.33*entry-.41*take+.073*sin(t*.33))
   }
   sky(Z,226,age,iceBlue,174);
   stance([0,8,16,23,42,21,73,9,96,8]);break
  }
  case 'trap':{
   const x=Z+324*(1-e(14,66)),jump=arc(78,109);
   cable(x,G-27-204*jump,1320,G+49,9,true);
   if(t<124)foe(t<66?22:13,Z,G-jump*215+91*e(101,123),jump*1.36,1,tint);
   obj('trap',x,G-41-185*jump,259,1.4*jump,1-e(113,136),144+103*e(75,80));
   bloodPop(Z,G-48,age);spray(Z,393,t-109,pale,'shards',102);snow(arc(85,156),14);
   stance([0,8,27,12,43,4,69,21,84,7]);break
  }
  case 'night':{
   moon(Z,309,171);const q=e(27,112);
   c.save();c.globalAlpha=q;c.fillStyle='#040610';c.beginPath();c.arc(Z+173*(1-q),309,165,0,tau);c.fill();c.restore();
   for(let j=0;j<38;j++){
    const x=112+29*j,y=181+59*sin(j*.18+t*.04);
    glow(x,y,22,j<23?'#33efa4':'#1392d9',.23*q,6+sin(j*.44)*3)
   }
   foe(13,Z,G,0,1,tint,1-e(88,113));
   const p=e(107,168);
   for(let j=1;j<61;j++){
    const x=Z+(hash(j)-.5)*(145+p*455),y=G-338*hash(j+153)-p*168;
    flash(x,y,4+hash(15+j)*10,pale,q)
   }
   obj('wolf',Z,294,249,0,.61*e(110,143));snow(.32,1);
   stance([0,8,33,21,64,23,101,9]);break
  }
  case 'judo':{
   const q=e(23,90),x=X+209*e(0,24)+149*e(60,109);
   const y=G-266*arc(23,90);
   if(t<92)foe(t<17?22:13,Z-349*q,y,q*pi*1.42);
   else{
    if(age<29)foe(14,465,G+age*3,0,1,tint,1-u(98,120));
    cracks(465,G,207,u(92,101),iceBlue);
    for(let j=0;j<8;j++)obj('rock',466+hash(j)*212-98,G+48-e(102+j*2,123+j*2)*102,129,hash(j)*tau,1)
   }
   spray(466,G,age,pale,'shards',116,1.27);smoke(464,G,age,17,pale);
   stance([0,18,15,6,26,9,39,23,64,4,92,31,119,8],x,G,t<46?1:-1);break
  }
  default:throw Error('Нет постановки '+key)
 }
}
