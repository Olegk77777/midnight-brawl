// Стражи башни. Звонарь приводит в движение металл, Часовщик управляет временем.
export const belfry={
 bronze({t,X,G,e,u,arc,hero,obj,ring,smoke,cable,hit,col,ready}){
  const q=e(23,73),y=405-594*q;
  if(t>26)hero(t<48?4:t<64?5:t<82?22:t<116?23:ready,X,G-97*arc(22,64));
  if(t<74){
   cable(X,-388,X,y-155,13,true);obj('bell',X,y,407,-.11*arc(14,43));
   smoke(X,G,t,14,'#eca460')
  }
  for(let k=0;k<3;k++){
   const v=u(k*12,45+k*12);
   ring(X,G-23,186+264*v,col,7,(1-v)*.66,.19)
  }
  hit(X,G,64,'stone',1.04)
 },
 swing({c,t,X,G,u,e,arc,hero,obj,glow,cable,cracks,hit,col,ready}){
  hero(t<20?19:t<49?17:t<64?4:t<79?8:t<114?9:ready,X-249*(1-e(-7,58)),G,0,.73+.27*e(0,54),e(0,23));
  if(t<102){
   c.save();c.translate(X+103,-123);c.rotate(-1.17+2.46*e(5,105));
   cable(0,4,0,469,12,true);obj('axe',0,559,302,-.75);
   glow(0,624,147,col,.7,.31);c.restore()
  }
  if(t>=54&&t<122)cracks(X+101,G,199,e(54,63)*(1-e(87,122)),col,.2);
  hit(X+101,G,54,'spark',1.14)
 },
 gates({t,X,G,e,arc,hero,obj,inArea,rect,line,glow,hit,ready,col}){
  const q=e(8,67),w=397;
  glow(X,356,294,col,1-e(62,102),1.15);
  if(t<96)for(const d of [-1,1]){
   const x=X+d*(w/4+311*q);
   inArea(x-w/4,114,w/2,492,()=>{
    rect(x-w/4,114,w/2,492,'#211c1b');
    for(let k=0;k<8;k++)line(x-98,128+64*k,x+97,128+64*k,'#57443a',8);
    obj('gear',x-d*w/4,316,361,d*q*2);
    obj('lion',x-d*w/4,309,189);
    line(x-d*w/4,112,x-d*w/4,G,'#cd9954',13)
   })
  }
  if(t>=28){
   const k=e(30,85);
   hero(t<51?17:t<67?1:t<83?17:t<107?2:ready,X,G-7*(arc(31,58)+arc(58,83)),0,.58+.42*k,e(28,52));
  }
  hit(X+36,G,58,'spark',.65);hit(X-43,G,83,'stone',.82)
 },
 toll({t,X,G,u,e,hero,obj,ring,glow,flash,hit,ready,col}){
  for(let i=0;i<3;i++){
   const when=i*25+1,k=u(when,when+60),x=X+(i-1)*168,y=179+121*(i%2);
   if(t<when)continue;
   obj('bell',x,y,117+k*24,(i-1)*(.41-k*.63),1-k);
   glow(x,y+49,162,col,(1-k)*.77);
   ring(x,y+54,6+306*k,col,8-6*k,1-k,.81)
  }
  if(t>=17)hero(t<51?19:t<67?21:t<97?15:ready,X,G,0,1,e(17,53),1,t<51?'#090609fb':'');
  flash(X,316,262,col,t>=51?1-e(51,72):0);hit(X,G,52)
 },
 sands({t,X,G,u,e,arc,hero,obj,glow,rect,hash,hit,ready,col}){
  const q=e(18,69),k=e(15,48);
  if(t<77){
   obj('hourglass',X,332,244*(1-q),Math.PI*k,1-q);
   glow(X,332,219,col,.62*(1-q))
  }
  if(t>=29)hero(t<53?19:t<74?23:t<84?4:t<118?21:ready,X,G-64*arc(34,77),0,.42+.58*q,e(31,65));
  if(t<97)for(let j=0;j<171;j++){
   const f=(hash(j*3+6)+t*.017)%1;
   const x=X+(hash(j)-.5)*(29+364*k)*(.42+f);
   rect(x,114+f*479,3,4+hash(j+22)*7,j%4?'#efb657':'#ffebc4')
  }
  hit(X,G,77,'shards',.91)
 },
 hands({t,X,G,e,u,hero,obj,glow,line,ring,clip,hit,ready,col}){
  const q=e(2,60),time=q*2*Math.PI,px=X+214*Math.sin(time),py=342-214*Math.cos(time);
  const a=1-e(72,121);
  obj('dial',X,342,487,0,a);
  glow(X,343,260,col,.32*a);
  if(t>=2&&q<1){
   const path=[[X,342]];
   for(let j=0;j<=q*60;j++)path.push([X+289*Math.sin(j*Math.PI/30),342-289*Math.cos(j*Math.PI/30)]);
   clip(path,()=>hero(16,X,G,0,1,.88,1,'#296c7c69'))
  }else if(q===1)hero(t<78?23:t<89?8:t<115?3:ready);
  if(q<1){
   line(X,342,px,py,'#442511',17);line(X,342,px,py,'#fff3bc',7);
   ring(X,342,15,'#472910',9);glow(px,py,79,col,.94)
  }
  hit(X,G,60,'shards',.87)
 },
 shards({t,X,G,e,hero,ghost,obj,glow,inArea,hit,ready,col}){
  const w=46;
  for(let j=0;j<7&&t<63;j++){
   const k=e(j*3,44+j*3),x=X+(j-3)*w;
   obj('gear',x,202+292*(j%2),117,t*.048*(j%2?-1:1),.78*(1-k));
   inArea(x-w/2,84,w+.6,518,()=>{
    ghost(16,X,G+(j%2?-1:1)*413*(1-k),k,'#a9ffff80');
    glow(x,256+71*(j%3),69,col,.65*(1-k),2.74)
   })
  }
  if(t>=45)hero(t<72?16:t<88?7:t<105?8:ready,X,G,0,1,e(45,64));
  hit(X,G-128,54,'shards',1.02)
 },
 eclipse({t,X,G,u,e,arc,c,hero,obj,glow,ring,bolt,hit,ready,col}){
  const q=e(-3,54),p=1-e(68,117),x=X-441*(1-q);
  glow(X,309,310,'#ffe1a3',p*.75);
  obj('sun',X,309,418,t*.008,p);
  if(t<117){
   c.save();c.globalAlpha=p;
   c.beginPath();c.arc(x,309,186,0,Math.PI*2);c.fillStyle='#080a14';c.fill();
   ring(x,309,186,col,5);c.restore()
  }
  if(t>45){
   if(t<68)for(const d of [-1,1])bolt(X+d*183,308,X,G-102,col,t+d*6,3);
   hero(t<57?23:t<73?5:t<89?22:t<118?15:ready,X,G-132*(1-e(51,73)),0,.74+.26*e(49,72),e(45,56))
  }
  hit(X,G,73,'spark',.84)
 }
};
