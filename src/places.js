// Добивание по стрелке вниз зависит от выбранной арены, а не от победителя.
export function places({key,col,t,age,u,e,arc,side,hot,reduced,X,Z,G,c,hero,foe,stance,stagger,obj,
 inArea,clip,ring,cable,cracks,flash,cut,spray,smoke,flame,sky,bloodPop,clamp,hash,sin,cos,pi,tau,
 mix,ease,cream,gold,iceBlue,glow,grad,rect,line,poly,bolt,ice,clock,shadow}){
 switch(key){
  case 'lion':{
   const q=e(7,54),v=e(68,105),x=Z+229+376*(1-q)-212*v+433*e(115,156);
   ring(x,389,196,gold,7,q,.96);
   if(t<111)foe(t<56?22:13,Z-81*arc(50,105)+56*v,G,-.43*v);
   obj('lion',x,391,-415,-.14+.25*v);
   flash(x-114,357,67,'#ff5611',q);
   for(let i=0;i<4;i++){
    const w=u(52+i*6,94+i*6);
    ring(x-163-194*w,419,99*w,gold,4,1-w,1.51)
   }
   bloodPop(Z,427,age,.82);spray(Z,G-169,age,gold,'coin',58,.95);
   stance([0,2,14,23,41,21,73,7,95,4]);break
  }
  case 'summit':{
   const q=e(18,72),v=u(76,123),edge=623;
   const x=Z+38*q+v*147,y=G-102*arc(42,92)+553*v*v;
   if(t>28){
    poly([[edge,G+2],[edge+113,551],[1341,536],[1341,731],[edge+16,732]],grad(edge,527,183,['#6faaca','#192942','#090a16']));
    for(let j=0;j<3;j++){
     const points=[[edge,710]];
     for(let i=0;i<22;i++)points.push([edge+i*33,603+j*40-hash(i+j*72)*73]);
     points.push([1390,723]);poly(points,['#41728a','#284360','#0c1932'][j])
    }
    if(t<124)foe(13,x,y,-1.21-4.1*v,1-.77*v);
    poly([[540,G],[633,G-8],[685,G+42],[761,735],[546,741]],'#0a101b');
    for(let j=0;j<7;j++)obj('rock',531+j*23,G+4+hash(j+2)*81,94,hash(j+86)*pi)
   }else stagger(28);
   for(let j=0;j<58;j++){
    const x=(hash(j)*1205+t*4)%1280;
    line(x,(hash(54+j)*692+t*7)%716,x+12,(hash(54+j)*692+t*7)%716+4,'#c2e8ff',2)
   }
   spray(Z,G-73,t-62,iceBlue,'shards',65,1.15,1);
   smoke(Z,G,age,28,iceBlue,1.11);
   stance([0,18,19,10,25,11,51,7,69,16],X+184*e(4,27)-156*e(40,68));break
  }
  case 'factory':{
   const belt=e(0,26),x=697+194*e(22,104);
   for(let j=0;j<8;j++)obj('gear',608+j*66,G+88-72*belt,74,t*.081);
   rect(555,G+29-57*belt,571,16,'#463b34');
   for(let j=0;j<21;j++)rect(562+j*26+t*2%26,G+29-57*belt,14,9,gold);
   if(age<0)foe(t<28?22:13,x,G-31*belt,0,1,t>75?'#ffaa4a9f':'');
   const weld=e(36,75)-e(112,136);
   for(let d of [-1,1]){
    const cx=Z+135*d,cy=-161+324*weld;
    cable(cx,-122,cx,cy,18);obj('claw',cx,cy,119);
    if(t>65&&age<6){
     bolt(cx,cy+69,x,457,iceBlue,t+19*d,4);
     flash(x,435,135,gold,hash(t+d)*.8);spray(x,417,t%17,gold,'spark',22,.52)
    }
   }
   if(age>=0){
    const tx=x+442*e(137,188);
    obj('gear',tx,G-117,196,t*.087);spray(x,357,age,col);smoke(x,G,age,13)
   }
   stance([0,8,17,7,45,21,78,16,100,3],X-42*e(30,66));break
  }
  case 'tram':{
   const x=Z-181-1512*(1-u(0,59))**2+1505*u(117,189)**2;
   const door=x+181,open=e(41,65)-e(94,106),slide=41*open;
   for(const [y,shade] of [[109,'#b19068'],[116,'#443a32']])line(-34,y,1340,y,shade,3);
   for(const y of [G-8,G+13]){
    rect(-55,y,1385,8,'#514137');rect(-55,y,1385,2,'#cbaf8c')
   }
   obj('tram',x,357,667,0,1,504);
   flash(x+298,450,108,gold,.78);
   if(open){
    // Створки берутся из рисунка самого вагона, свет и ступени остаются за ними.
    inArea(door-32-slide,276,64+2*slide,239,()=>{
     rect(door-80,276,160,239,grad(door,276,239,['#371914','#99451d','#170f16','#301b14']));
     for(const d of [-1,1]){
      line(door+54*d,284,door+54*d,483,'#af7441',4);
      line(door+53*d,284,door+53*d,483,'#f5cc75',1);
      rect(door-24+36*d,311,48,79,'#190f16')
     }
     for(let j=0;j<3;j++){
      rect(door-84,471+16*j,168,12,'#190f0c');
      rect(door-84,471+16*j,168,3,'#bd8650')
     }
     glow(door,306,91,gold,.7*open)
    })
   }
   // Сначала боец перед вагоном. После удара он перелетает порог и оказывается за створками.
   if(t>=94&&open)inArea(door-32-slide,276,64+2*slide,239,()=>foe(13,door,501,.23*(1-e(94,103)),.44));
   if(open)for(const d of [-1,1]){
    const dx=d*slide;
    inArea(door+dx+(d<0?-33:0),276,33,239,()=>obj('tram',x+dx,357,667,0,1,504))
   }
   if(t<94)foe(t<75?22:13,710+104*e(73,94),G-77*arc(73,94)-95*e(75,94),.54*arc(73,100),1-.56*e(73,94));
   if(t>=106&&t<132)bolt(x-147,108,x+88,196,iceBlue,t,4);
   if(t>36&&t<61||t>133&&t<160)spray(x-152,G-18,t%13,gold,'spark',20,.41,-1);
   spray(Z,407,age,gold);stance([0,8,31,16,58,18,67,10,74,11,96,16],X+117*arc(34,112));break
  }
  case 'tree':{
   const q=e(5,72),spin=u(34,112)*tau*2.23;
   obj('tree',Z,338+577*(1-q),477,0,1,538);
   if(age<0){
    const k=e(17,108);
    foe(t<36?22:13,Z-199*cos(spin)*(1-k),G-k*447,spin,1-k*.85,'#ff811548')
   }
   for(let j=0;j<76;j++){
    const v=(j/76),a=34*v;
    if(q<.95||t<42+j*.89)continue;
    const x=Z+(1-v)*211*sin(a),y=G-495*v-13*cos(a);
    glow(x,y,29+3*sin(t*.11+j),[gold,'#ff3308',iceBlue,'#80ff76'][j%4],.84)
   }
   if(t>105){
    obj('star',Z,114,102,e(105,132)*tau);
    flash(Z,114,127,gold,.74);
    for(const [dx,dy,k] of [[-210,217,0],[167,282,5],[-155,353,12]])sky(Z+dx,dy,age-k,gold,174)
   }
   spray(Z,189,age,col,'confetti',114,1.21);
   stance([0,8,23,23,36,21,86,9,111,4],X-58);break
  }
  default:throw Error('Нет постановки '+key)
 }
}
