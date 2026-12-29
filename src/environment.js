import {palettes} from './lighting.js'

const {sin,cos,PI}=Math
const horizons=[525,539,536,543,539]
const lamps=[
 [[79,387],[1220,391]],[[122,408],[1158,410]],[[109,229],[1196,310]],[[130,313],[1208,149]],[[58,426],[1224,425]]
]
const response=['#ffa329','#62deff','#51deff','#86a9ff','#ffd970']
const mod=(a,b)=>(a%b+b)%b
const make=(w,h)=>{
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 return canvas.getContext('2d')
}

export function makeEnvironment(tools,lighting,reduced){
 const {c,img,clamp,hash,glow,rect,line,poly,bolt,ring,flash,sky,spray,obj,G,cream,gold,iceBlue}=tools
 const plate=make(1280,720),fog=make(256,80),chain=make(32,298)
 let stage,pal,horizon,lite
 // Звенья цепи повёрнуты попеременно ребром и плашмя.
 for(let j=0;j<19;j++){
  const y=j*16+3,r=j%2?1.7:6.8
  chain.beginPath();chain.ellipse(16,y,r,12,0,0,2*PI)
  for(const [w,col] of [[8,'#130f12'],[5,'#4a3530'],[2.6,'#89643e']]){
   chain.strokeStyle=col;chain.lineWidth=w;chain.stroke()
  }
  chain.beginPath();chain.ellipse(15,y,r,12,0,2.52,4.03)
  chain.lineWidth=1.5;chain.strokeStyle='#e4bb77';chain.stroke()
 }
 // Облако низкой дымки, одна маленькая текстура для всех клубов и порывов.
 for(let j=0;j<48;j++){
  const x=46+hash(j+100)*164,y=34+hash(j)*20,r=11+hash(j+51)*20
  const g=fog.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'#add9ff55');g.addColorStop(1,'#83b0d900')
  fog.fillStyle=g;fog.fillRect(x-r,y-r,2*r,2*r)
 }
 function haze(x,y,w,h,k){
  if(k<=0)return
  c.save();c.globalAlpha=k;c.globalCompositeOperation='lighter'
  c.drawImage(fog.canvas,x-w/2,y-h/2,w,h);c.restore()
 }
 // Градация света, воздушная перспектива и лучи на неподвижной картине
 // готовятся при смене арены. Каждый кадр остаётся свести дальний план и пол.
 function prepare(n){
  if(stage===n)return
  stage=n;pal=palettes[n];horizon=horizons[n]
  const p=plate
  p.drawImage(img['stage'+stage],0,0,1280,720)
  const grad=p.createLinearGradient(0,0,0,720)
  for(const [at,col] of [[0,'#030416b9'],[.22,'#070c222a'],[.49,'#060a2033'],[.71,'#08102873'],[.76,'#03112932'],[1,'#01030c9b']])grad.addColorStop(at,col)
  p.fillStyle=grad;p.fillRect(0,0,1280,720)
  const vignette=p.createRadialGradient(640,385,220,640,385,710)
  vignette.addColorStop(0,'#01021900');vignette.addColorStop(1,'#01031975')
  p.fillStyle=vignette;p.fillRect(0,0,1280,720)
  p.save()
  p.globalCompositeOperation='lighter'
  function shaft(x,y,end,size,col,opacity){
   const dy=horizon-y
   p.save();p.translate(x,y);p.transform(1,0,(end-x)/dy,1,0,0)
   const g=p.createLinearGradient(-size,0,size,0)
   g.addColorStop(0,col+'00');g.addColorStop(.45,col);g.addColorStop(1,col+'00')
   p.globalAlpha=opacity;p.fillStyle=g;p.fillRect(-size,0,2*size,dy)
   p.restore()
  }
  const key=[[699,0,393],[440,0,763],[322,0,655],[984,0,609],[1122,0,525]][n]
  for(let j=0;j<14;j++){
   const dx=hash(j+91)*345-170
   shaft(key[0]+dx,0,key[2]+dx*1.31,6+hash(j+41)*57,pal.sky,.012+hash(j)*.045)
  }
  const floor=p.createLinearGradient(0,horizon,0,horizon+62)
  floor.addColorStop(0,pal.mist+'3b');floor.addColorStop(1,pal.mist+'00')
  p.fillStyle=floor;p.fillRect(0,horizon,1280,62)
  // Тонкие прерывистые блики на рельефе мокрого настила.
  for(let j=0;j<360;j++){
   const x=1280*hash(j),u=hash(j+819)
   p.fillStyle=x<280?pal.left:x>1000?pal.right:pal.sky
   p.globalAlpha=.035+.22*hash(j+289)**3
   p.fillRect(x,horizon+u*170,2+hash(j+101)*26*(.4+u),.55+u*.84)
  }
  p.restore()
 }
 function distant(t,hit,top){
  const age=hit?t-hit.t:999,power=hit&&!reduced?clamp(1-age/58)*hit.power:0
  for(const [x,y] of lamps[stage]){
   const strength=.52+.08*sin(t*.11+x)+.04*sin(t*.52)
   const col=stage===3?'#ff304e':'#ff6414'
   glow(x,y,153,col,strength)
   if(stage!==3&&!lite){
    for(let i=0;i<13;i++){
     const u=mod(t*.012+i*.137,1)
     c.globalAlpha=(1-u)*.89
     rect(x+sin(u*4+i)*33*u,y-u*107,2,2+u*3,'#ffcc74')
    }
    c.globalAlpha=1
   }
  }
  if(stage===0){
   glow(893,334,170,'#ff9912',.13+power*.55)
   for(const x of [227,1166])glow(x,244,100,'#ff1831',.38+.115*cos(.05*t))
   if(hit&&!reduced){
    sky(hit.x>640?762:580,213,age-3,'#ffb83b',131)
    if(!lite)sky(hit.x>640?598:817,172,age-17,'#ff5260',84)
   }
  }else if(stage===1){
   glow(440,137,264,'#659aff',.24+power*.2)
   glow(764,143,356,'#0dfdbe',.19+power*.45+.055*sin(.022*t),.24)
   if(!lite){
    c.save();c.globalCompositeOperation='lighter'
    c.transform(1,0,-.29,1,58,0)
    for(let j=0;j<28;j++){
     const x=472+j*19,y=147-2*j+sin(j*.44+t*.021)*23+sin(j*.193)*21
     glow(x,y-31,24+hash(j)*19,'#19ffa2',(.06+.06*hash(j)+power*.085)*sin(j*PI/28),2.8)
    }
    c.restore()
   }
   if(power)haze(hit.x-1.9*age,487-1.2*age,220+12*age,90+3*age,.77*power)
  }else if(stage===2){
   glow(900,411,296,'#ff4a0d',.39+.07*cos(t*.17)+power*.42)
   if(power){
    // Срабатывает ближайший клапан за ограждением.
    const x=clamp(80+Math.round((hit.x-80)/194)*194,84,1196)
    glow(x,463,126,'#ff8831',power*.82,.6)
    haze(x-1.2*age,460-age*2,113+age*3,102+age*3,power*.7)
    spray(x,455,age,'#ff9237','spark',lite?9:24,.67)
   }
  }else if(stage===3){
   for(const [x,y] of [[391,23-top*99/122],[623,146],[868,225]]){
    glow(x,y,30,'#ff0033',.15+.72*clamp(sin(.07*t+x)*3))
   }
   if(power){
    // Импульс проходит по окнам Госпрома от места удара.
    for(let j=0;j<25;j++){
     const x=226+j*31,u=clamp(1-Math.abs(age*24-Math.abs(x-hit.x))/112)
     if(u>0)glow(x,323+26*sin(j*.4),103,'#74bbff',u*.27,1.7)
    }
    if(!lite&&age<13)bolt(391,23-top*99/122,623,146,'#979aff',t,1.5)
   }
  }else{
   const x=642,y=246
   glow(x,y,283,'#27daff',.17+.06*cos(t*.04)+power*.31)
   c.save();c.translate(x,y);c.rotate(t*.01745+power*.48*sin(age*.19))
   line(0,41,0,-204,'#241f21',6);line(-1,40,-1,-203,'#fdb57f',1.6)
   poly([[-6,-181],[0,-209],[6,-181]],'#581309',gold,1)
   c.restore();glow(x,y,21,'#ffaf43',.6)
   if(power)ring(x,y,Math.min(273,14+age*8),iceBlue,4,power*.46)
   for(const [gx,gy,w,d] of [[146,397,198,1],[1126,406,220,-1]]){
    obj('gear',gx,gy,w,d*(t*.0032+power*.17),.64)
    glow(gx,gy,87,'#ff7212',.26+power*.48)
   }
  }
 }
 function backdrop(t,extra,z,target,half,scene,low,fireworks){
  lite=low
  const H=horizon
  // За границей кадра оставляем по 8 точек неба и города. При отдаче
  // камеры тогда не виден последний столбец пикселей предыдущего кадра.
  const k=reduced?1:Math.max((half+8)/640,1-clamp(z-1)*.37)
  const room=Math.max(0,640*k-half-8)
  const offset=target-640,shift=reduced?0:clamp(offset*.28,offset-room,offset+room)
  // Верх и низ имеют перекрытие. Горизонт не разъезжается даже при длинном прыжке.
  const top=Math.ceil((extra+H*(1-k))/k)+3
  const bg=plate.canvas
  c.save();c.translate(640+shift,H);c.scale(k,k);c.translate(-640,-H)
  // Если бойцы разошлись в прыжке, продолжаем небо и настил без повтора рисунка.
  c.drawImage(bg,0,0,1280,123,0,-top,1280,123+top)
  c.drawImage(bg,0,122,1280,H-120,0,122,1280,H-120)
  if(stage===0||stage===3){
   fireworks(740,165,t,44,'#ff9e6f');fireworks(894,196,t,79,'#ffcca3')
   if(!lite)fireworks(220,170,t,177,'#87e1ff')
  }
  distant(t,scene?.strike,top)
  c.restore()
  c.drawImage(bg,0,H,1280,667-H,0,H,1280,667-H)
  c.drawImage(bg,0,666,1280,54,0,666,1280,extra+55)
  for(const [x] of lamps[stage])glow(x,612,149,stage===3?'#ff1e38':'#ff640f',.24+.06*sin(.113*t+x),.33)
  if(!lite){
   for(let j=0;j<4;j++){
    const x=mod(j*419-t*.44+250,1650)-190
    haze(x,H-38+sin(t*.019+j)*15,600,114,.18+hash(j)*.14)
   }
  }
 }
 // Оба края используют один рисунок в локальных координатах. Предмет находится
 // за линией боя, осколки после попадания летят и перед бойцом.
 function object(o,t,hit){
  const {x,side,broken}=o,age=t-o.at
  const pulse=reduced?0:clamp(1-age/30),col=response[stage]
  const bounce=pulse*sin(age*.54)*o.dir*side
  c.save();c.translate(x,0);c.scale(side,1)
  if(stage!==4){
   const w=broken?65:99
   c.save();c.translate(0,563);c.scale(1,.17)
   const v=c.createRadialGradient(0,0,0,0,0,w)
   v.addColorStop(0,'#00000cfe');v.addColorStop(1,'#00000700')
   rect(-w,-w,2*w,2*w,v);c.restore()
   glow(0,577,108,col,.07+.41*pulse,.33)
   if(!lite&&!broken){
    c.save();c.translate(0,562);c.scale(1,-.46)
    obj(['gift','rock','coil','crate'][stage],0,-59,113,0,.14);c.restore()
   }
  }
  if(stage===0){
   if(!broken){
    obj('gift',-21,506,103,-.047,.96)
    obj('gift',36,527,67,.07)
    obj('orb',-10,421,55,-.27)
    glow(-11,417,75,'#ff821f',.46+.12*sin(t*.087))
    if(!lite)glow(-24,402,12,'#fff598',.74)
   }else{
    obj('gift',-23,550,61,-.18,.82,25)
    const u=reduced?1:clamp(age/55),jump=Math.abs(sin(u*PI*2))*128*(1-u)
    obj('orb',-44-u*74,423+u*125-jump,48,-u*8)
    obj('gift',32+u*38,527+u*12-jump*.75,47,u*5.1,.89)
   }
  }else if(stage===1){
   if(!broken){
    obj('spike',-32,485,side===1?54:43,-.29,.9)
    obj('spike',31,496,side===1?48:63,.41,.92)
    obj('spike',0,465,side===1?82:71,side===1?.046:.12)
    obj('rock',-6,523,116,0,.94,84)
    glow(1,489,79,'#3bc6ff',.28+.11*cos(t*.05),1.63)
    if(!lite)glow(2,378,30,iceBlue,.31+.17*cos(t*.087))
   }else{
    for(let j=0;j<5;j++){
     const u=reduced?1:clamp(age/32),size=22+hash(j)*16
     obj('rock',(j-2)*(26+u*13),515+36*u-sin(u*PI)*(10+j*14),size,j+u*4,.87)
    }
   }
  }else if(stage===2){
   const live=age>190
   const g=live?.57+.13*cos(.22*t):pulse
   c.translate(bounce*10,0)
   obj('coil',0,486,128,-.028)
   glow(0,429,105,col,g*.76)
   glow(0,462,29,'#54caff',g,1.93)
   if(live&&!reduced){
    if(!lite&&mod(t+side*44,105)<23)bolt(-47,428,30,430,iceBlue,t,1.4)
    lighting.point(x,428,col,.42,262)
   }else if(!reduced&&age<93){
    if(age<24)bolt(-10,435,-87,222,col,t,3)
    haze(-age*.5,444-age*1.1,161,126,.54*(1-age/93))
   }
  }else if(stage===3){
   obj('crate',0,527,110,0,.9,79)
   c.save();c.translate(bounce*12,438);c.rotate(broken?-.12-.16*bounce:.027)
   obj('tv',0,0,122)
   // Выпуклый кинескоп повёрнут к центру арены, цифры читаются с обеих сторон.
   c.save();c.translate(17,-7);c.beginPath()
   c.moveTo(-30,-28);c.bezierCurveTo(-19,-32,18,-28,30,-23)
   c.bezierCurveTo(36,-16,37,14,32,23);c.bezierCurveTo(20,31,-22,31,-31,26)
   c.bezierCurveTo(-36,20,-37,-22,-30,-28);c.clip()
   if(!broken){
    c.globalCompositeOperation='lighter'
    rect(-36,-31,72,62,'#0b263a')
    for(let j=0;j<17;j++)rect(-36,-30+4*j,72,1.3,'#65bfff36')
    rect(-36,-30+mod(t*.47,62),72,4,'#6edbff52')
    c.scale(side,1);c.font='13px Pix,monospace';c.textAlign='center';c.fillStyle='#c8f3ff'
    c.fillText('2027',0,5)
    lighting.point(x+side*17,427,col,.47,252)
   }else{
    for(let j=0;j<8;j++){
     const a=j*2.4,dx=cos(a)*39,dy=sin(a)*31
     line(0,0,dx*.36,dy*.53,'#afbacf',1.3)
     line(dx*.36,dy*.53,dx,dy,'#6f8294',1)
    }
    if(age<46&&!reduced)rect(-35,-2,70,1+9*pulse,'#c9e9fe')
   }
   c.restore()
   if(!broken)glow(17,-7,94,'#408aff',.4+.07*sin(t*.27))
   else if(age<46&&!reduced){
    glow(17,-7,80,'#bae6ff',clamp(1-age/46))
    if(age%11<6)bolt(-18,-5,47,-30,'#7194ff',t,1.8)
   }
   c.restore()
  }else{
   const echo=hit&&!reduced?clamp(1-(t-hit.t)/92):0
   const swing=reduced?0:.033*sin(t*.042+side)+.39*o.dir*side*sin(age*.118)*clamp(1-age/135)+echo*.074*sin(t*.118)
   c.save();c.translate(0,42);c.rotate(-swing)
   c.drawImage(chain.canvas,-16,-8)
   obj('bell',0,353,125,swing*.6)
   glow(0,392,115,'#ff9b1d',.24+echo*.28+pulse*.45,.51)
   if(age<44&&!reduced){
    for(let j=0;j<3;j++)ring(0,396,53+age*4-j*24,gold,3,clamp(1-age/44),.45)
   }
   c.restore()
  }
  if(pulse){
   glow(0,451,182,col,pulse*.42)
   lighting.point(x,449,col,pulse,373)
  }
  c.restore()
 }
 function surfaceFX(t,scene,front){
  for(const r of scene.rings){
   const age=t-r.t,k=clamp(1-age/38),power=r.power
   const radius=(22+(1-k*k)*174)*power
   const x=r.x+r.dir*age*power*.53
   const color=stage===2?'#ff9947':pal.sky
   if(!front){
    glow(x,G+2,radius*1.16,color,k*.4*power,.14)
    if(reduced)continue
    ring(x,G+4,radius,pal.floor,1.6+2*k,k*.46,.12)
    if(!lite)ring(x,G+3,radius*.71,pal.sky,1.6,k*.36,.116)
   }else if(age<29&&!reduced){
    if(!lite&&stage!==2)haze(x-r.dir*age,G-age*.97,radius*2.51,51+46*power,k*.56*power)
    if(lite&&power<.35)continue
    // Капли воды или искры с коротким отскоком от пола.
    const n=(lite?9:19)*power
    for(let j=0;j<n;j++){
     const a=hash(j+41),v=(3+hash(j+302)*7)*power,dx=(2*a-1)*age*6*power
     const y=G-(v-.43*age)*age
     if(y>G+9)continue
     c.globalAlpha=k*.84
     line(x+dx,y,x+dx*.96,y+(v-.86*age)*.59,j%4?color:cream,1.3+hash(j)*2)
    }
    c.globalAlpha=1
   }
  }
 }
 // Трещины рисуются один раз, затем целиком сжимаются в перспективе пола.
 const marks=new Map()
 function fracture(color){
  if(marks.has(color))return marks.get(color)
  const p=make(404,112)
  p.translate(202,56)
  p.lineCap='round'
  for(let i=0;i<15;i++){
   const angle=i*2.4,dist=93+hash(i+13)*86
   p.beginPath();p.moveTo(0,0)
   for(let j=1;j<=8;j++){
    const a=angle+(hash(i*103+j)-.5)*.39,r=dist*j/8
    const x=cos(a)*r,y=sin(a)*r*.29
    p.lineTo(x,y)
    if(j===5){p.lineTo(x+cos(a+1)*36,y+sin(a+1)*11);p.moveTo(x,y)}
   }
   p.lineWidth=4.6;p.strokeStyle='#060611ca';p.stroke()
   p.lineWidth=1.7;p.strokeStyle=color;p.stroke()
   p.lineWidth=.67;p.strokeStyle=cream;p.stroke()
  }
  marks.set(color,p.canvas)
  return p.canvas
 }
 function scars(t,scene){
  for(const m of scene.marks){
   const age=t-m.t,spread=reduced?1:1-(1-clamp(age/11))**3
   const heat=clamp(1-age/55),fade=clamp(1-age/166)
   const color=m.kind==='frost'?iceBlue:m.kind==='fire'||m.kind==='flare'?'#ff5226':
     m.kind==='blink'||m.kind==='rush'?'#ffee52':pal.floor
   c.save();c.translate(m.x,G+11);c.scale(m.dir*spread,spread)
   c.globalAlpha=.26*fade+.56*heat
   c.drawImage(fracture(color),-184,-46,368,92)
   c.restore()
   if(!lite&&heat>0){
    glow(m.x,G+11,156,color,heat*.54,.27)
    haze(m.x-26*m.dir,G-13-age*.8,214+age*4,118,.41*heat)
   }
  }
 }
 function setPieces(t,scene){
  scars(t,scene)
  for(const o of scene.objects)object(o,t,scene.strike)
  surfaceFX(t,scene,false)
 }
 function foreground(t,scene){
  surfaceFX(t,scene,true)
  if(reduced)return
  for(const o of scene.objects){
   const age=t-o.at
   if(age>62)continue
   const y=stage===4?402:445
   if(age<10)flash(o.x,y,94,response[stage],.44*(1-age/10))
   const kind=['confetti','shards','spark','shards','spark'][stage]
   spray(o.x,y,age,response[stage],kind,lite?14:32,.81,o.dir*.27)
   if(!lite&&stage===0)spray(o.x,y,age,'#ffaa28','spark',20,.92)
   if(stage===1)haze(o.x,483-age*.9,152+age*4,205,.6*(1-age/62))
   if(!lite&&stage===3)spray(o.x,y,age,'#7595ff','spark',13,1)
  }
 }
 return {prepare,backdrop,setPieces,foreground,haze}
}
