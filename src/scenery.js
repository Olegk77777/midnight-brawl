// Декорации только читают бой. Часы, попадания и координаты совпадают у обоих игроков,
// даже если один из браузеров рисует упрощённый кадр или пропускает отрисовку.
const types=[
 {x:199,top:156,sound:'guard',rate:1.65,breaks:true},
 {x:186,top:191,sound:'ice',rate:1.18,breaks:true},
 {x:195,top:178,sound:'zap',rate:1.28,cool:203},
 {x:197,top:170,sound:'zap',rate:.91,breaks:true},
 {x:215,top:280,sound:'gong',rate:1.34,cool:65}
]
const shotKinds=new Set(['fire','frost','quake','pulse','bell'])
export class Scenery{
 constructor(stage,sound){
  this.stage=stage
  this.sound=sound
  this.spec=types[stage]
  this.reset()
 }
 reset(){
  this.objects=[1,-1].map(side=>({x:side===1?this.spec.x:1280-this.spec.x,side,hits:0,at:-999,dir:side,broken:false}))
  this.rings=[]
  this.marks=[]
  this.strike=null
  this.walk=[0,0]
 }
 ring(t,x,power,dir=0){
  if(this.rings.length===8)this.rings.shift()
  this.rings.push({t,x,power,dir})
 }
 mark(t,x,kind,dir){
  if(this.marks.length===5)this.marks.shift()
  this.marks.push({t,x,kind,dir})
 }
 // Касание снаряда, тела или активной части приёма. Колокола висят выше пола.
 touch(t,x,h,dir,radius){
  for(const o of this.objects){
   if(o.broken||t-o.at<(this.spec.cool||0)||Math.abs(o.x-x)>radius)continue
   if(h>this.spec.top+44||this.stage===4&&h<94)continue
   o.at=t;o.dir=dir;o.hits++
   o.broken=!!this.spec.breaks
   this.ring(t,o.x,1,dir)
   this.sound(this.spec.sound,this.stage===4?.36:.48,this.spec.rate+o.side*.07,-o.side*.68)
  }
 }
 event(m,e){
  const t=m.clock,a=m.f[e.i]
  if(e.type==='round'){this.reset();return}
  if(e.type==='touchdown'){this.ring(t,a.x,1);return}
  if(m.phase!=='live')return
  if(e.type==='land'||e.type==='jump'){
   const landing=e.type==='land',hard=landing&&(a.stun||a.throwTime)
   this.ring(t,a.x,hard?1.2:landing?.74:.38)
   if(hard)this.touch(t,a.x,66,Math.sign(a.vx)||-a.face,110)
  }else if(e.type==='warp'){
   this.ring(t,e.x,.58);this.ring(t,e.end,.76)
  }else if(e.type==='block'){
   this.ring(t,a.x,.43,-a.face)
  }else if(e.type==='hit'&&e.heavy&&e.last){
   const b=m.f[1-e.i]
   this.strike={x:e.x,t,dir:e.dir,power:e.boost?1.35:1}
   if(['frost','quake','slam','fire','bell','flare','blink','rush'].includes(e.kind)){
    this.mark(t,b.x,e.kind,e.dir)
   }
   this.ring(t,b.x,e.boost?1.32:.88,e.dir)
   // Противника бросает в предмет за спиной. Защита такого события не даёт.
   this.touch(t,b.x,b.y+128,e.dir,106)
  }
 }
 tick(m){
  const t=m.clock
  while(this.rings.length&&t-this.rings[0].t>38)this.rings.shift()
  while(this.marks.length&&t-this.marks[0].t>166)this.marks.shift()
  if(this.strike&&t-this.strike.t>110)this.strike=null
  if(m.phase!=='live'||m.stop)return
  for(const s of m.shots)this.touch(t,s.x,s.y,Math.sign(s.dx),72)
  for(const a of m.f){
   const move=a.move
   if(a.walk&&!a.y){
    this.walk[a.i]++
    if(this.walk[a.i]%12===4)this.ring(t,a.x+32*a.walk,.27,a.walk)
   }else this.walk[a.i]=0
   if((a.stun||a.throwTime||a.fall)&&Math.abs(a.vx)>1){
    this.touch(t,a.x,a.y+99,Math.sign(a.vx),84)
   }
   if(!move||move.t<move.wind||move.t>=move.wind+move.span||move.count)continue
   const {type,dir}=move
   if(move.t===move.wind&&(type==='quake'||type==='bell'||type==='slam')){
    this.ring(t,a.x+dir*92,1.32,dir)
    this.mark(t,a.x+dir*92,type,dir)
   }
   if(shotKinds.has(type))continue
   // Мимо соперника тоже можно достать декорацию ногой или спецприёмом.
   if(move.special||type==='kick'||type==='sweep'||type==='spin'||type==='slam'||type==='fly'){
    const x=a.x+dir*move.reach*.78
    this.touch(t,x,a.y+move.damageY,dir,77)
   }
  }
 }
}

// Расходы на украшения сокращаем после серии медленных кадров. Возвращаем их
// только после длинного ровного отрезка. Паузы и сворачивание вкладки не считаем.
export class Detail{
 constructor(){this.set('auto')}
 set(mode){
  this.mode=mode;this.lite=mode==='lite';this.slow=0;this.stable=0
 }
 sample(ms){
  if(this.mode!=='auto'||ms<=0||ms>100)return
  if(this.lite){
   this.stable=ms<20?this.stable+1:Math.max(0,this.stable-12)
   if(this.stable>=300)this.set('auto')
  }else{
   this.slow=Math.max(0,this.slow+(ms>=23?3:-1))
   if(this.slow>=42){this.lite=true;this.stable=0}
  }
 }
}
