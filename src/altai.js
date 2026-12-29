// Влад. Глубина возникает за счёт трёх планов снега и разных траекторий зверей.
export const altai={
 pack({t,X,G,u,e,arc,hero,obj,smoke,hit,ready,glow,col}){
  function wolf(start,span,w,y){
   const q=u(start,start+span),x=-180+1080*q;
   if(q===0||q===1)return;
   glow(x,G,163,col,.29,.11);
   obj('wolf',x,G-y-83*Math.sin(q*Math.PI),w,.64*(q-.49));
  }
  wolf(-7,66,173,172);wolf(8,63,235,105);
  const x=X-401*(1-e(-16,48));
  smoke(x-106,G,t,12,'#85bfed',.87);
  hero(t<25?18:t<48?5:t<65?22:t<94?16:t<117?2:ready,x,G-105*arc(-6,48));
  hit(X,G,48,'shards',.69);
  wolf(39,58,323,82)
 },
 thaw({c,t,X,G,e,col,hero,glow,obj,shatter,ice,flash,hit,cracks,ready}){
  const p=1-e(59,87);
  glow(X,G-213,304,col,.45*p);
  if(t<61){
   obj('rock',X,G-196,343,0,.93,398);
   hero(t<39?19:3,X,G,0,1,.96,1,'#276ac252');
   c.save();c.globalAlpha=.41;ice(X,G,1.19);c.restore();
   if(t>=26)cracks(X,G-166,187,e(24,57),'#f1ffff',1.01)
  }else{
   shatter('rock',X,G-196,343,398,61,1.27);
   hero(t<84?21:t<102?2:ready)
  }
  flash(X,G-175,182,col,t>=61?.75*(1-e(61,75)):0);
  hit(X,G-129,61,'shards',1.22)
 },
 falcon({t,X,G,u,e,arc,hero,obj,glow,hit,gust,ready,col}){
  const q=u(0,59),x=X-143*(1-q),y=G-257*(1-q*q),bird=e(22,71);
  gust(X,274,444,419,1,62,col,121);
  glow(x,y-199,201,col,.42*(1-q));
  if(t<70)obj('eagle',x+27-134*bird,240+143*q-464*bird,397+74*bird,-.23-.75*bird,1-bird);
  hero(t<25?23:t<43?24:t<59?28:t<78?22:t<90?4:t<120?16:ready,x,y,.16-.16*q,.79+.21*q);
  hit(X,G,59,'shards',1.17)
 },
 peak({t,X,G,u,e,arc,hero,obj,glow,hit,ready,col}){
  const rise=e(4,33),fall=e(54,84);
  for(let j=-2;j<=2;j++){
   const k=Math.abs(j),s=rise*(1-fall),h=(208-47*k)*s;
   obj('spike',X+j*62,G-h*.5+12,(101-10*k)*s,j*.153,1,h+12)
  }
  obj('rock',X,G-151*rise*(1-fall),213*rise*(1-fall),0,1,70*rise*(1-fall));
  glow(X,G,260,col,.59*rise*(1-fall),.29);
  if(t>5){
   const jump=u(53,80);
   hero(t<33?22:t<53?4:t<72?5:t<80?10:t<91?4:t<114?21:ready,
    X+58*arc(53,80),G-180*rise*(1-jump)-93*arc(53,80),Math.PI*2*jump,.55+.45*rise,e(5,19))
  }
  hit(X,G,23,'shards',.76);hit(X,G,80,'shards',1.04)
 },
 polar({t,X,G,u,e,arc,out,hero,obj,glow,ice,hit,smoke,ready,col}){
  const q=out(0,48),k=q*(1-e(83,127)),p=e(12,64);
  glow(X-63,G-256,309,col,k*.61);
  obj('bear',X-84,G-226+245*(1-q),399+42*arc(12,53),-.16*(1-q),k);
  smoke(X-84,G,t,13,'#a3d5f8');
  hero(t<29?19:t<52?17:t<66?2:t<90?23:t<112?8:ready,X+104-104*e(58,103),G,0,.65+.35*p,e(11,35));
  hit(X-56,G,29,'stone',.79);hit(X+90,G,52,'spark',.64);
  if(t>=72&&t<124){
   ice(X-122,G,.82*arc(72,124));
   hit(X-122,G,77,'shards',.71)
  }
 },
 blade({t,X,G,u,e,arc,hero,obj,glow,cut,clip,ring,flash,ready,col}){
  const k=e(30,58),p=e(50,78),w=p*490;
  glow(X,325,206,'#aecaff',.59*(1-e(73,114)));
  ring(X,329,148,'#e1ffff',4,1-e(80,126));ring(X,329,157,col,2,1-e(67,111));
  if(t>=49)clip([[32,615-w],[610,111-w],[610,111+w],[32,615+w]],()=>{
   hero(t<67?7:t<92?8:t<114?16:ready)
  });
  if(t<83){
   obj('sword',176+277*k,485-230*k+144*e(55,83),283,-1.9+1.44*k+2.21*e(50,82),1-e(65,83));
   cut(X,362,725,-.717,col,u(31,79));flash(X,355,173,col,arc(42,68))
  }
  cut(X+61,358,447,.72,'#d7ffff',u(70,94))
 },
 powder({t,X,G,u,e,out,hero,obj,glow,poly,spray,hit,gust,ready,col}){
  const k=out(0,66),x=X-429*(1-k),y=G-184*(1-k),skid=e(54,77);
  for(let j=0;j<6;j++){
   const w=89+31*(j%3);
   obj('rock',x-96-j*57,y-39-j*27,w,t*.073+j,1-e(49+j*3,96+j*4))
  }
  gust(x-71,y-86,456,221,0,72,col,74);
  if(t<79){
   glow(x,y,177,col,.62,.13);
   poly([[x-165,y-52],[x+143,y-3],[x+174,y-14],[x+134,y+23],[x-121,y-11]],
    '#6aa4d9','#efffff',4)
  }
  hero(t<37?12:t<56?4:t<67?22:t<77?4:t<108?2:ready,x,y-15*(1-skid),.12*(1-skid));
  spray(x-104,y-45,t-25,col,'shards',42,.63,-.26);hit(X,G,66,'shards')
 },
 gust({t,X,G,u,e,arc,hero,obj,ring,hit,glow,sin,cos,ready,col}){
  const q=e(2,66),sz=1-e(50,83);
  glow(X,397,214,col,.55*sz,1.57);
  obj('wind',X,342,428*sz,.085*sin(t*.14),sz,476);
  const x=X+117*Math.sin(t*.139)*(1-q);
  hero(t<41?5:t<54?29:t<64?20:t<71?5:t<84?22:t<108?21:ready,
    x,G-267*(1-u(6,71)**2),-.26*(1-q),.61+.39*q,e(14,51),cos(t*.139)<0&&t<45?-1:1);
  for(let j=0;j<7&&sz>0;j++){
   const v=((t*.019+j*.14)%1);
   ring(X+sin(t*.12+j)*31,539-v*367,(96+125*v)*sz,j%3?col:'#ffffff',4,(1-v)*.72,.18)
  }
  hit(X,G-81,61,'shards',1.07);hit(X,G,71)
 }
};
