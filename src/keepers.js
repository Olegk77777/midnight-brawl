// Звонарь управляет весом и металлом, Часовщик — ходом времени.
export function keepers({key,col,t,age,u,e,arc,side,hot,reduced,X,Z,G,c,hero,foe,stance,stagger,obj,
 inArea,clip,ring,cable,cracks,flash,cut,spray,smoke,flame,sky,bloodPop,clamp,hash,sin,cos,pi,tau,
 mix,ease,cream,gold,iceBlue,glow,grad,rect,line,poly,bolt,ice,clock,shadow}){
 const fire='#ff6723',iceLight='#68fcff';
 switch(key){
  case 'bell':{
   const swing=sin(.093*t)*.55*(1-e(54,89));
   const y=-49+440*u(58,98)**2-47*arc(98,119);
   const x=Z+sin(swing)*386;
   if(age<0)foe(t<52?22:19,Z,G);
   cable(Z,-351,x,y-147,16,true);
   obj('bell',x,y,403,-swing,1,452);
   for(let j=0;j<3;j++){
    const v=u(95+8*j,131+8*j);
    ring(Z,G,414*v,gold,9,1-v,.26)
   }
   spray(Z,G,age,gold,'spark',98);
   if(age>=0)cracks(Z,G,288,e(98,114),fire);
   stance([0,23,31,8,54,23,91,4],X-38);break
  }
  case 'anchor':{
   const dive=u(68,89),x=Z+132*(1-e(7,49));
   const y=G-149-241*arc(44,89)+538*u(89,123)**2;
   const a=-.33+.51*e(7,32)-.69*arc(48,89);
   glow(Z,G,243,fire,.65,.23);
   inArea(125,-140,1136,G+152,()=>{
    if(t<123)foe(t<38?19:13,Z,G-232*arc(44,89)+567*u(89,123)**2,-.74*arc(44,89),1,'#fe591444');
    cable(X+91,G-182,x,y-113,10,true);
    obj('anchor',x,y,244,a,e(0,12));
    if(t>39&&t<89)cable(Z-107,y,Z+111,y+74,9,true)
   });
   if(t>112)glow(Z,G,243,fire,1-e(114,154),.26);
   if(dive>0)cracks(Z,G,177,dive);
   spray(Z,G-18,age,fire,'stone',72,1.21);smoke(Z,G,age,13);
   stance([0,8,19,21,44,9,65,23,82,4,115,8]);break
  }
  case 'gears':{
   const close=e(19,114),centre=Z-37;
   if(age<0)inArea(centre-203,198,409,401,()=>foe(13,centre,G+370*close**3,0,1,'#db531e58'));
   for(const d of [-1,1]){
    const x=centre+d*(159+227*(1-close));
    obj('gear',x,413,321,d*t*.058);
    if(t>38&&t<122)spray(x-112*d,417,t%19,fire,'spark',19,.33,d)
   }
   flash(centre,411,206,gold,arc(96,137));bloodPop(centre,479,age);stance([0,23,13,21,83,7,101,4],X-114);break
  }
  case 'axe':{
   const q=e(58,97),a=-2.21+q*2.49;
   const x=X+123,y=G-135,ax=x+328*cos(a),ay=y+328*sin(a);
   if(age<0)foe(22,Z,G);
   for(let i=1;i<=7;i++){
    const q0=e(58+i,97+i),a0=-2.21+2.49*q0;
    obj('axe',x+328*cos(a0),y+328*sin(a0),243,a0+pi/2,.09*arc(69,106))
   }
   cable(x,y,ax,ay,24);obj('axe',ax,ay,254,a+pi/2);
   cut(Z-43,349,565,1.11,gold,u(84,102));
   bloodPop(Z,395,age);spray(Z,G,age+2,gold);
   stance([0,8,27,23,73,21,88,4,121,8]);break
  }
  case 'tomb':{
   const q=e(12,77),y=G-206+473*(1-q);
   glow(Z,401,269,fire,q*.42);
   if(age<0)foe(t<37?22:13,Z,G,0,1,q>.26?'#bc802ddd':'');
   inArea(Z-147,y-244,296,G-y+256,()=>obj('coffin',Z,y,249,0,q,455));
   for(const j of [-1,1]){
    const x=Z+j*(171-63*e(49,88));
    if(t>52)cable(x,G+11,x,84+23*e(52,89),7,true)
   }
   if(age>=0){
    for(const n of [-1,1])cable(Z-124,386+n*146,Z+124,386-n*146,11,true);
    spray(Z,G-124,age,gold,'coin',41)
   }
   stance([0,4,14,9,46,21,92,8,108,7]);break
  }
  case 'echo':{
   stagger(108,t>50?13:22);
   const x=X+133;
   obj('bell',x,346,164,-pi*.5);
   for(const start of [2,35,70,102]){
    const v=u(start,start+35);
    if(v>0&&v<1)for(let j=0;j<5;j++){
     const p=clamp(v-j*.058);
     ring(x+53+497*p,386,67+193*p,cream,6-j,1-v,.88)
    }
   }
   if(age>=0){
    for(let j=0;j<9;j++)foe(13,Z+age*13+j*21,G,.03*j,1,'#ffa32d9f',(.6-j*.06)*(1-e(108,152)));
    spray(Z,407,age,gold,'shards',83,1,.97)
   }
   stance([0,21,20,8,31,21,54,8,63,21,92,8,101,7]);break
  }
  case 'sand':{
   const q=e(3,36),v=e(26,115);
   obj('hourglass',Z,G-221,295,0,q);
   if(t<115)inArea(Z-127,144,256,452*(1-v),()=>foe(13,Z,523-136*q,0,1-.5*q,'#7cfbdd71'));
   for(let j=0;j<132;j++){
    const p=(hash(j)+t*.042)%1;
    const x=Z+(hash(j+13)-.5)*(17+119*p);
    rect(x,366+183*p,4,4,j%3?gold:cream)
   }
   poly([[Z-84,546],[Z,547-92*v],[Z+85,546]],'#ffc849b0');
   if(age>=0)ring(Z,372,196*e(115,148),iceLight,3,1-e(115,151));
   stance([0,8,14,21,65,23,99,4]);break
  }
  case 'rewind':{
   const q=t<49?e(21,49):t<77?1-e(49,77):e(78,111);
   clock(661,384,232,84*(1-q));
   if(t<112)foe(q<.07?22:13,Z+135*q,G-263*q,2*q);
   if(t>21)for(let j=1;j<=6;j++)foe(13,Z+135*q-j*13,G-263*q+23*j,2*q,.92,'#32cced97',.13*(1-e(111,124)));
   if(t>43&&t<78)for(let j=0;j<2;j++)poly([[615+77*j,361],[684+77*j,310],[684+77*j,410]],cream);
   if(age>=0)sky(Z+103,231,age,iceLight);
   stance([0,6,14,7,24,9,53,21,68,4,73,7,85,9],X+129*(1-q));break
  }
  case 'hands':{
   const q=e(44,96);
   obj('dial',Z,388,455,0,.59);
   if(age<0)foe(t<32?22:13,Z,G,0,1,'#32dce64a');
   for(const j of [-1,1]){
    const a=j*(1.25-q*1.25);
    const x=Z+208*sin(a),y=388-214*cos(a);
    line(Z,401,x,y,'#8c5b10',22);line(Z,401,x,y,cream,8);
    obj('star',x,y,61,t*.11)
   }
   ring(Z,388,24,gold,13);
   cut(Z,349,546,pi/2,iceLight,u(91,111));
   bloodPop(Z,268,age);stance([0,8,33,23,77,21,95,7]);break
  }
  case 'wheel':{
   const a=2.75*tau*u(26,108)**2,q=e(13,29);
   obj('wheel',Z,368,453,a,q);
   if(age<0){
    c.save();c.translate(Z,368);c.rotate(a);
    foe(t<19?22:13,0,225-q*77,0,1-.13*q);
    if(t>20){cable(-155,-96,146,-86,8,true);cable(-146,48,144,83,7,true)}
    c.restore()
   }else{
    foe(13,Z+18*age,G-age*27,age*.36);spray(Z,317,age,gold,'coin',65)
   }
   stance([0,8,21,21,44,9,65,7,93,23,104,9]);break
  }
  case 'ghost':{
   if(t<100)foe(t<28?22:13,Z,G,0,1,'#17f7ff66');
   const q=e(4,88);
   for(let j=1;j<=7;j++){
    const p=clamp(q*1.86-j*.128);
    if(p>0)foe(13,Z-311*p,G-(j%3)*19,.085*j,1,'#25d4f6b2',.24*(1-e(95,133)))
   }
   if(age>=0){
    for(let j=0;j<59;j++){
     const v=u(97+j%12,162),x=Z+(hash(j)-.5)*220-348*v,y=G-348*hash(j+721);
     line(x,y,x+54*v,y,'#81eeff',2.56*(1-v)+.02)
    }
   }
   if(age<16)bolt(X+89,338,Z,398,iceLight,t,2);
   if(age>=0)flash(X+99,371,234,iceLight,clamp(1-age/21));
   stance([0,21,25,8,48,6,72,21,86,8,98,9]);break
  }
  case 'void':{
   const q=e(0,65)-e(114,132),v=e(32,119);
   glow(Z,356,285*q+.1,iceLight,.7);
   c.beginPath();c.arc(Z,356,181*q,0,tau);c.fillStyle='#010003';c.fill();
   ring(Z,356,182*q,cream,5);
   for(let j=0;j<117;j++){
    const a=t*.06+hash(j)*tau,r=(181+hash(j+432)*125)*q;
    line(Z+cos(a)*r,356+sin(a)*r,Z+cos(a+.11)*r,356+sin(a+.11)*r,iceLight,1.6)
   }
   if(t<119)foe(13,Z+cos(3*pi*v)*164*sin(pi*v),G-v*241+sin(3*pi*v)*56,v*tau*2,1-v,'#52bdef50');
   flash(Z,356,387,iceLight,arc(114,140));stance([0,8,23,21,68,23,102,4]);break
  }
  default:throw Error('Нет постановки '+key)
 }
}
