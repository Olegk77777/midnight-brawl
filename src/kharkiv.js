// Олег. Последний рейс, крыши Госпрома и новогодняя ночь.
export const kharkiv={
 route({t,X,G,u,e,out,arc,hero,obj,rect,grad,line,glow,hit,spray,ready}){
  const x=-308+out(0,42)*591+811*e(63,114);
  const y=G-197+6*arc(24,38);
  for(const h of [559,576])line(0,h,682,h,'#b79d83',4);
  line(-32,168,733,168,'#151319',6);
  obj('tram',x,y,492);
  glow(x+207,431,96,'#ffdda1',.62,.41);
  spray(x,169,t-23,'#ffd779','spark',17,.5);
  if(t>27&&t<83){
   const w=79*e(27,45)*(1-e(62,79));
   rect(x+113-w/2,327,w,174,grad(x,327,174,['#ffd68e','#9b5022','#23141c']))
  }
  if(t>=35){
   const q=e(35,72);
   hero(t<45?1:t<60?17:t<72?10:t<80?4:t<95?8:t<119?15:ready,X+68*(1-q),
     G-91*(1-q)-61*arc(39,72),0,.49+.51*q,e(35,46));
  }
  hit(X,G,72,'spark',.73)
 },
 tube({t,X,G,u,e,arc,hero,ghost,obj,glow,rect,clip,flash,hit,shatter,ready}){
  const x=X-32,y=371,q=e(34,68),ink='#73daff';
  if(t<48){
   obj('tv',x,y,479,0,1,423);
   clip([[x-65,y-139],[x+146,y-122],[x+176,y-88],[x+176,y+81],
    [x+151,y+109],[x-56,y+117],[x-78,y+91],[x-78,y-107]],()=>{
    rect(x-82,y-142,264,264,'#10263f');glow(X,y,167,ink,.46);
    ghost(t<24?0:t<39?8:7,X,y+114,.96,'#4e8ec95a',.67+.15*q);
    for(let j=0;j<40;j++)rect(x-79,y-139+j*7,264,2,'#0710266d');
    rect(x-76,y-110+(t*7%219),239,6,'#a0e5ff59')
   })
  }
  if(t>=39)hero(t<48?8:t<60?28:t<68?5:t<84?22:t<95?4:t<115?16:ready,
    X,G-111*(1-q)-81*arc(39,68),0,.72+.28*q,e(39,49));
  if(t>=48)shatter('tv',x,y,479,423,48);
  flash(X,374,193,ink,arc(43,61));hit(X,G-138,48,'shards',.84,ink);hit(X,G,68,'stone',.81)
 },
 launch({t,X,G,u,e,arc,hero,obj,glow,flame,sky,hit,col,ready}){
  const q=u(0,55),x=X-181+212*q,y=G+76-703*q*q;
  if(t<56){
   flame(x-29,y+91,t,87,182);
   obj('rocket',x,y,116,.28);
   glow(x-28,y+83,103,'#ff9129',.78)
  }
  if(t>12){
   const s=e(28,67);
   hero(t<31?4:t<51?5:t<61?20:t<67?24:t<81?22:t<112?15:ready,
    X-81*(1-s)+58*arc(33,67),G-(1-s)*116-122*arc(23,67),0,.62+.38*s,e(12,25))
  }
  sky(X+56,172,t-55,'#ffba42',180);sky(X-162,237,t-71,col,157);
  sky(X+157,295,t-82,'#84eaff',136);hit(X,G,67,'spark',.81)
 },
 spool({t,X,G,e,arc,u,hero,ghost,rect,poly,glow,cut,gust,ready,col,reduced}){
  // Удар сначала показан на перемотке. Затем тот же момент идёт в прямом времени.
  const time=t<39?1-u(0,39):u(39,68),q=1-(1-time)**2;
  const p=time<.19?4:time<.49?17:time<.72?18:time<.9?8:7;
  const x=X-214*(1-q),y=G-98*Math.sin(time*Math.PI);
  if(t<78){
   for(const i of [2,1]){
    const z=(t<39?-1:1)*i;
    ghost(p,x-49*z,y+9*z,.34*(1-e(63,78)),i===2?'#2e9eebbb':'#ff3769aa')
   }
   gust(X,331,425,387,0,66,col);
   glow(X-139,179,130,col,.41,.46);
   for(let j=0;j<2;j++){
    const a=X-147+j*51,sign=t<39?-1:1;
    poly([[a-19*sign,150],[a+19*sign,175],[a-19*sign,200]],'#ffede1')
   }
  }
  hero(t<78?p:t<88?8:t<102?6:t<120?2:ready,x,y);
  if(t<40&&!reduced)for(let j=0;j<15;j++)rect(39,103+31*j+(t*9)%31,533,3,'#c2caff28');
  cut(X+116,G-222,315,-.12,'#ff5926',u(63,85))
 },
 silk({t,X,G,e,arc,u,c,hero,glow,hit,sin,cos,ready,col}){
  const q=e(0,61),f=e(42,81),x=X-440*(1-q);
  function ribbon(layer){
   for(let j=0;j<72;j++){
    const k=j/71,a=k*10.6+t*.085;
    if((sin(a)>0)!==layer)continue;
    const r=1-e(54+k*17,87+k*18);
    const point=p=>[X+17+(cos(p*10.6+t*.085)*197-85*(1-q))*r-361*(1-q)**2,
      311+(p*339-132+27*sin(8*p+t*.178))*r];
    const [x1,y1]=point(k),[x2,y2]=point(k+1/69);
    c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.lineWidth=1+(23+13*sin(a*.77))*r;
    c.strokeStyle=layer?'#bc0c21':'#5b1020';c.stroke();
    c.lineWidth=3;c.strokeStyle=layer?'#ff6746':'#c6262a';c.stroke()
   }
  }
  glow(x,352,179,col,.42*(1-f));if(t<105)ribbon(false);
  hero(t<39?18:t<59?24:t<73?5:t<85?4:t<114?3:ready,x,G-95*arc(18,73),-.17*arc(0,71));
  if(t<105)ribbon(true);hit(X,G,73,'spark',.77)
 },
 surprise({t,X,G,e,arc,u,hero,obj,glow,spray,sky,hit,col,ready}){
  const q=e(0,28),y=G-116-41*arc(21,36);
  if(t<47)obj('gift',X,y,227+33*arc(24,46),-.24*arc(18,32)+.16*arc(32,47),q);
  else{
   const j=e(47,84);
   hero(t<64?23:t<73?15:t<84?5:t<96?4:t<122?9:ready,X,G-137*arc(47,84),0,.31+.69*j);
   if(t<73)obj('gift',X+291*e(47,74),y-202*arc(47,75),207*(1-j),e(47,75)*6,1-e(62,74));
   for(const d of [-1,1]){
    const k=u(47,91);
    obj('orb',X+d*(49+210*k),G-109-316*arc(47,91)+64*k,63,6*k*d,1-e(79,96));
    sky(X+d*157,218,t-81-d*4,d>0?'#ffaa39':col,117)
   }
  }
  glow(X,y,165,'#ffba49',arc(30,64));
  spray(X,G-137,t-47,col,'confetti',85,1.18);hit(X,G,84,'confetti',.75)
 },
 halo({t,X,G,u,e,arc,hero,ring,glow,flame,hit,ready,col,sin,cos,tau}){
  const q=e(0,31)*(1-e(67,113)),r=188*q;
  if(q>0){
   const hot='#ff7c27';
   ring(X,358,r,hot,13,.89);ring(X,358,r-4,'#fff09a',4);
   for(let j=0;j<25;j++){
    const a=t*.049+j*tau/25;
    glow(X+r*cos(a),358+r*sin(a),58+12*sin(t*.076+j),hot,.68*q,1.31)
   }
   for(const d of [-1,1])flame(X+d*154,G-86,t,72*q,186*q)
  }
  if(t>=21){
   const k=e(22,71);
   hero(t<38?17:t<49?24:t<65?28:t<71?5:t<84?22:t<113?2:ready,X-61+61*k,
     G-170*(1-k)-119*arc(28,71),-.12*arc(31,65),.34+.66*k,e(21,35))
  }
  hit(X,G,71,'spark',1.19,'#ff7724')
 },
 roof({t,X,G,e,arc,u,hero,glow,grad,line,rect,smoke,hit,ready,col,c,img}){
  // Ближняя крыша использует кирпич, снег и свет самой арены у Госпрома.
  // Камера следует за прыжком, здание остаётся позади.
  c.save();
  const q=e(-2,24),v=u(25,68),slide=e(29,77);
  const roof=img.stage3,w=roof.width,h=roof.height;
  c.translate(-219*slide,0);c.globalAlpha=1-e(53,81);
  for(let j=0;j<2;j++){
   line(23+j*52,244,23+j*52,390,'#090912',6);
   for(let i=0;i<4;i++)line(23+j*52,245+i*27,75-j*52,272+i*27,'#181120',5)
  }
  c.drawImage(roof,w*.865,h*.435,w*.135,h*.33,-13,328,225,270);
  rect(-12,355,226,11,grad(0,355,11,['#d9e5ff','#8786a8','#242337']));
  line(74,245,465,77,'#100d15',4);
  glow(75,245,57,col,.84);smoke(88,357,t,10,'#909aa8',.74);
  c.restore();
  if(t>20)hit(152-219*slide,358,25,'shards',.37,'#a3d9ff');
  hero(t<15?18:t<25?4:t<34?17:t<61?5:t<68?24:t<88?31:t<97?4:t<118?8:ready,
    6+145*q+169*v,G-240*(1-v)-109*arc(25,68),e(31,63)*Math.PI*2,.48+.52*v,e(0,13));
  hit(X,G,68,'stone',1.06)
 }
};
