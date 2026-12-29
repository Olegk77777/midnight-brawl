// Мирик. Помехи, встречные рывки, прохождение через порталы.
export function current({key,col,t,age,u,e,arc,side,hot,reduced,X,Z,G,c,hero,foe,stance,stagger,obj,
 inArea,clip,ring,cable,cracks,flash,cut,spray,smoke,flame,sky,bloodPop,clamp,hash,sin,cos,pi,tau,
 mix,ease,cream,gold,iceBlue,glow,grad,rect,line,poly,bolt,ice,clock,shadow}){
 const yellow='#ffda39',blue='#4fdfff',ink='#fff5a882';
 function pixels(x,y,v,dir=1){
  if(v<=0||v>=1)return;
  for(let j=0;j<104;j++){
   const k=hash(j*23),p=clamp(1.62*v-k*.65),s=3+9*(1-p);
   rect(x+dir*p*(35+hash(j+34)*293)+(hash(j+41)-.5)*142,
    y-hash(j+311)*323-236*p*p,s,s,j%3===0?cream:j%3===1?blue:yellow)
  }
 }
 function gate(x,y,r){
  glow(x,y,167*r,blue,.66,.47);
  ring(x,y,138*r,blue,12,1,.24);ring(x,y,131*r,cream,3,1,.22);
  for(let j=0;j<17;j++){
   const a=t*.18+j*tau/17;
   line(x+cos(a)*131*r,y+31*sin(a)*r,x+cos(a)*164*r,y+47*sin(a)*r,cream,2)
  }
 }
 switch(key){
  case 'voltage':{
   let on=t>18&&t<103;
   if(age<0){
    foe(on?13:22,Z+sin(t*1.27)*6,G,.042*sin(t),1,on?'#ffc338a0':'');
    if(on){
     bolt(X+171,G-201,Z,362,yellow,t,5);
     for(let j=-1;j<=1;j++)bolt(Z+j*177,-11,Z,G-16,yellow,t-j*31,3);
     if(reduced||t%27<14){
      foe(13,Z,G,0,1,'#0a0805f5');
      // Рёбра и позвоночник видны в коротком электрическом разряде.
      const path=[[55,294,20,352],[20,352,1,451],[10,361,-47,382],[-47,382,-95,349],
       [18,358,82,393],[82,393,130,354],[1,451,-52,505],[-52,505,-91,579],[1,451,52,516],[52,516,60,578]];
      for(const [x,y,xx,yy] of path)line(Z+x,y,Z+xx,yy,cream,7);
      for(let j=0;j<6;j++)ring(Z+18-j*1.9,351+j*12,46-j*3,cream,4,.97,.34);
      ring(Z+51,292,22,cream,10);rect(Z+24,291,9,9,'#130e0a');rect(Z+39,301,9,8,'#130e0a')
     }
    }
   }
   flash(Z,384,331,yellow,arc(96,127));
   pixels(Z,G,u(99,157));spray(Z,G-193,age,yellow);
   stance([0,8,14,21,82,7,108,4]);break
  }
  case 'race':{
   const x=Z-305+1290*(u(34,114)**2-(53/80)**2);
   stagger(87,t<67?22:3);
   line(-75,G+2,x+238,G+2,'#050508',15);
   line(-75,G+2,x+238,G+2,yellow,2);
   for(let j=0;j<9;j++)line(x-592,G-71-j*13,x-44,G-71-j*13,j%2?yellow:'#db6011',2);
   obj('car',x,G-111,699);
   flash(x+303,G-103,155,yellow,.79);
   smoke(x-232,G-41,t-26,11);
   if(age>=0)foe(13,Z+age*21,G-age*27+.49*age*age,age*.19);
   spray(Z,G-147,age,cream,'shards',65,.91,1.1);
   const y=G-306*arc(30,100);
   hero(t<30?8:t<99?5:t<124?4:15,X,y);shadow(X,G,.7);
   smoke(Z,G,age,19);break
  }
  case 'coil':{
   const q=e(19,84),y=G-150*q;
   for(const n of [-1,1]){
    const x=Z+207*n;
    obj('coil',x,G-134+365*(1-e(0,24)),152);
    if(t>21&&t<132)bolt(x,G-238,Z,y-145,blue,t+n*42,4)
   }
   if(age<0)foe(t<31?19:13,Z,y,q*pi*2,1,'#88def783');
   for(let j=0;j<91;j++){
    const a=j*2.47+t*.14,r=39+9*sin(j+t*.3)+hash(j+29)*163;
    const v=u(86+j%17,126+j%19);
    const x=mix(Z+r*cos(a),Z+(j%2?207:-207),v),dy=mix(y-150+r*sin(a),G-240,v);
    line(x,dy,x+cos(a)*13,dy+sin(a)*13,j%2?blue:cream,2)
   }
   flash(Z,y-136,370,blue,arc(99,122));stance([0,4,21,23,56,21,94,9],X-48);break
  }
  case 'phone':{
   const q=e(32,99),px=Z+121-74*q;
   obj('phone',px,G-193,168,-.09*(1-q));
   if(t<106)foe(t<33?22:13,Z-102+q*149,G-q*198,t<48?0:tau*e(52,92),1-q*.78,ink);
   if(t>=36&&t<113){
    bolt(Z-53+q*83,G-173,px,G-259,yellow,t,2);
    glow(px,G-248,135,blue,.61)
   }
   for(let j=0;j<5;j++)rect(px-68+j*26,G-401-j*11,17,15+j*11,t<55+j*11?'#59f4ac':'#471221');
   if(age>=0){
    rect(px-47,G-316,94,116,'#081420');
    for(const s of [-1,1])line(px-32,G-260+s*35,px+32,G-260-s*35,'#ff3316',12);
    spray(px,G-259,age,yellow,'spark',43,.73)
   }
   stance([0,8,15,21,51,7,77,21,103,6]);break
  }
  case 'loop':{
   const v=e(5,31)-e(114,128),steps=[12,44,70,91,107,121];
   gate(Z,128,v);gate(Z,G,v);
   if(t<121){
    const n=Math.max(0,steps.findLastIndex(s=>s<=t)),q=u(steps[n],steps[n+1]);
    const y=G+(G-128)*q;
    inArea(Z-171,128,342,G-128,()=>{
     for(const dy of [0,128-G]){
      foe(t<16?22:13,Z,y+dy,.18*sin(t*.23),1,'#4fe9ff55')
     }
    })
   }
   spray(Z,135,age,blue);spray(Z,G-14,age,yellow);
   if(age>=0&&age<40)bolt(Z,128,Z,G,blue,t,5-age/8);
   stance([0,4,15,9,51,21,91,23,114,4]);break
  }
  case 'lens':{
   const q=e(3,34)-e(38,56);
   stance([0,2,27,3,54,16,83,21,110,8]);
   obj('glasses',X+37+84*q,291+39*q,62+334*q,-.11,1-e(95,117));
   if(age<0)foe(t<51?22:13,Z,G,0,1,t>=50?'#4a979bd6':'');
   if(t>37&&t<103){
    const y=479-163*e(47,94);
    for(const j of [-1,1]){
     line(X+41,289+13*j,Z+16*j,y,blue,12);line(X+43,288+13*j,Z+16*j,y,cream,4)
    }
    flash(Z,y,145,iceBlue,.76);
    if(t>66)cracks(Z,369,122,u(66,96),cream,1.22)
   }
   spray(Z,358,age,'#8edaff','shards',117);flash(Z,361,355,blue,arc(88,119));break
  }
  case 'cell':{
   const v=e(15,31);
   obj('cell',578,G-84,178,-.13*(1-v),e(0,15));
   if(t>29)cable(536,G-159,Z-92,387+201*e(111,139),9);
   if(t>45)cable(625,G-159,Z+55,336+258*e(111,146),9);
   if(age<63){
    const d=e(111,162);
    inArea(Z-201,208,417,390,()=>foe(t<48?19:13,Z+4*sin(t),G+408*d,d*.6,1,age>=0?'#191416f9':''))
   }
   if(t>=50&&age<0){
    bolt(536,G-159,Z-92,387,yellow,t);bolt(625,G-159,Z+55,336,yellow,t+14);flash(Z,399,155,yellow,u(44,103))
   }
   if(age>=0){flame(Z,G,age,218,182*(1-u(117,204)));smoke(Z,486,age,17)}
   stance([0,4,28,6,44,7,59,21,99,3],X-77);break
  }
  case 'pits':{
   const v=1-u(21,89)**2,q=arc(89,144);
   if(age<0)foe(t<70?22:13,Z,G,0,1-e(75,89)*.72);
   for(const s of [-1,1]){
    const x=Z+s*(94+695*v+177*q),y=G-114-143*q-124*Math.abs(sin(v*11))*v;
    obj('tyre',x,y,231,-s*t*.173);
    if(t<90)flash(x,G-14,78,gold,.51)
   }
   bloodPop(Z,G-119,age);smoke(Z,G,age,14);
   stance([0,8,17,12,37,21,74,4,87,9],X-47);break
  }
  case 'glitch':{
   if(t<146){
    const r=e(9,96),q=e(82,144);
    for(let j=0;j<22;j++){
     const dx=(hash(j*4+Math.floor(t/(reduced?10:5)))-.5)*r*201+610*q*(j%2?1:-1);
     inArea(0,224+17*j,1340,17,()=>foe(t<35?22:13,Z+dx,G,0,1,j%3?'#75faff54':'#ff3686b5',1-q))
    }
    for(let i=0;i<9;i++){
     const y=225+hash(i+Math.floor(t/3))*355;
     rect(Z-136+hash(t+i)*46,y,r*263,3,i%3?'#ff357c':'#56fff2')
    }
   }
   pixels(Z,G,u(94,133),-1);pixels(Z,G,u(94,133));stance([0,8,26,6,62,21,89,7]);break
  }
  case 'fan':{
   const q=e(7,62),p=e(58,112),r=414*q;
   glow(903,393,291,iceBlue,.47*q);
   obj('fan',903,393,r,t*t*.00167);
   if(t<115)foe(t<38?22:13,728+175*p,G-191*p,-tau*p*1.5,1-.94*p,ink);
   if(t<149)for(let j=0;j<46;j++){
    const b=(t*.037+hash(j))%1,x=435+b*413,y=389+sin(j*12.4)*(1-b)*313;
    line(x,y,x+48,y-10,iceBlue,1+q)
   }
   spray(913,387,age,yellow,'spark',73,1.4);bloodPop(913,376,age);smoke(908,389,age,17);
   stance([0,8,32,4,42,21,103,7]);break
  }
  case 'copies':{
   const q=e(72,104),v=e(105,129);
   stagger(104,t<47?22:3,737);
   for(const [i,[x,y,d,p]] of [[385,G,1,7],[1087,G,-1,11],[432,331,1,28],[1044,330,-1,18]].entries()){
    const k=e(i*11,i*11+16);
    hero(t>82?p:5,mix(x,737-d*156,q),y+(i>1?q*117:0),i>1?.31*d:0,i===0?1:.78,d,i?'#ffcf4292':'',k*(1-v))
   }
   if(age>=0)hero(age>30?15:4,X,G,0,1,1,'',v);
   flash(737,389,321,gold,arc(96,128));pixels(737,G,u(104,165));bloodPop(737,G-138,age);break
  }
  case 'claw':{
   const up=e(57,91),drop=u(91,112)**2;
   const y=-90+377*e(4,49)-242*up;
   cable(Z,-230,Z,y,14);obj('claw',Z,y,239-115*e(43,57),0,1,233);
   if(t<91)foe(t<44?22:13,Z,G-290*up,.08*sin(t*.3),1-.73*up);
   else{
    const y0=246+270*drop-108*arc(112,137)-28*arc(137,152);
    glow(Z,y0,95,'#e1f5ff',.57);
    foe(22,Z,y0+45,0,.33);ring(Z,y0,78,iceBlue,6);
    ring(Z,y0,80,gold,13,.96,.23);flash(Z-37,y0-45,33,cream,.69)
   }
   spray(Z,G,age,gold,'coin',38,.85);
   stance([0,8,28,21,57,9,99,4,111,8]);break
  }
  default:throw Error('Нет постановки '+key)
 }
}
