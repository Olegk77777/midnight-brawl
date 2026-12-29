// Цвета падающего света для пяти площадок. Свет от предметов и снарядов идёт отдельно.
export const palettes=[
 {left:'#ff962e',right:'#ff4541',sky:'#94dfff',mist:'#81add6',floor:'#ffc47a'},
 {left:'#ff8b37',right:'#19ffd4',sky:'#9bdaff',mist:'#99c7f9',floor:'#92e7ff'},
 {left:'#4bdbff',right:'#ff660d',sky:'#ffda90',mist:'#7299ae',floor:'#ff8738'},
 {left:'#ff2757',right:'#9277ff',sky:'#b1dfff',mist:'#8985ce',floor:'#9abfff'},
 {left:'#ff892a',right:'#ff7925',sky:'#48ffff',mist:'#4fc7dd',floor:'#5cf5ff'}
]
const floorY=596
const surface=(w,h)=>{
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 return canvas
}

// Из прозрачности спрайта получаем силуэт и два края под скользящим светом.
// Весь кадр игры остаётся на видеокарте, пиксели не читаем обратно в JavaScript.
function masks(sheet,sx,sy,w,h,pal,face,canvas){
 canvas.width=w*3;canvas.height=h
 const pen=canvas.getContext('2d')
 const copy=(x,y)=>pen.drawImage(sheet,sx,sy,w,h,x,y,w,h)
 copy(0,0);pen.globalCompositeOperation='source-in'
 pen.fillStyle='#000108';pen.fillRect(0,0,w,h)
 for(let i=1;i<=2;i++){
  const side=i===1?1:-1,x=i*w
  pen.save()
  pen.beginPath();pen.rect(x,0,w,h);pen.clip()
  pen.globalCompositeOperation='source-over';copy(x,0)
  // Первый сдвиг даёт узкий блик, второй — полутень на складках одежды.
  pen.globalCompositeOperation='destination-out'
  pen.globalAlpha=.68;copy(x+side*2,2)
  pen.globalAlpha=.84;copy(x+side*9,5)
  pen.globalAlpha=1;pen.globalCompositeOperation='source-in'
  const ramp=pen.createLinearGradient(0,0,0,h)
  const col=face===side?pal.left:pal.right
  ramp.addColorStop(0,pal.sky);ramp.addColorStop(.42,col);ramp.addColorStop(.92,col);ramp.addColorStop(1,pal.sky)
  pen.fillStyle=ramp;pen.fillRect(x,0,w,h)
  pen.restore()
 }
 return canvas
}

export function makeLighting(c){
 const cache=new Map(),pool=[],spots=[],patch=surface(232,204),pen=patch.getContext('2d')
 let pal,lightCount=0,lite
 function reset(stage){
  pal=palettes[stage]
  pool.push(...cache.values());cache.clear();lightCount=0
 }
 function begin(low){lite=low;lightCount=0}
 function point(x,y,col,power,r=326){
  if(power<=.02||lightCount>=10)return
  const source=spots[lightCount]??={}
  source.x=x;source.y=y;source.col=col;source.power=power;source.r=r
  lightCount++
 }
 // Максимум 20 поз независимо от числа раундов. Одна полоса на все три маски.
 function get(id,p,face,sheet,sx,sy,sw,sh){
  const key=2*(id*32+p)+(face>0?1:0)
  let data=cache.get(key)
  if(data){cache.delete(key);cache.set(key,data);return data}
  if(cache.size>=20){
   const oldest=cache.keys().next().value
   pool.push(cache.get(oldest));cache.delete(oldest)
  }
  data=masks(sheet,sx,sy,sw,sh,pal,face,pool.pop()||surface(1,1))
  cache.set(key,data)
  return data
 }
 function illuminate(mask,x,y,face,left,w,h,sw,sh,t){
  c.save();c.globalCompositeOperation='lighter'
  const phase=.035*Math.sin(t*.08+x*.022)
  for(let side=1;side<=2;side++){
   const fromLeft=face===(side===1?1:-1)
   const near=fromLeft?1-x/1280:x/1280
   c.globalAlpha=.21+near*near*.55+phase
   c.drawImage(mask,side*sw,0,sw,sh,left,-h,w,h)
  }
  let spot,strength=0
  for(let i=0;i<lightCount;i++){
   const s=spots[i],dx=s.x-x,dy=s.y-(y-h*.5)
   const weight=s.power*(1-(dx*dx+dy*dy)/(s.r*s.r))
   if(weight>strength){strength=weight;spot=s}
  }
  if(spot){
   // Блик лежит только на одежде и коже, сквозь пустоту между руками он не проходит.
   const u=(face*(spot.x-x)-left)*sw/w,v=(spot.y-y+h)*sh/h
   pen.clearRect(0,0,sw,sh)
   pen.drawImage(mask,0,0,sw,sh,0,0,sw,sh)
   pen.globalCompositeOperation='source-in'
   const g=pen.createRadialGradient(u,v,0,u,v,spot.r*sw/w*.79)
   g.addColorStop(0,spot.col);g.addColorStop(.48,spot.col+'76');g.addColorStop(1,spot.col+'00')
   pen.fillStyle=g;pen.fillRect(0,0,sw,sh)
   pen.globalCompositeOperation='source-over'
   c.globalAlpha=Math.min(.32,strength*.39)
   c.drawImage(patch,0,0,sw,sh,left,-h,w,h)
  }
  c.restore()
 }
 function ground(mask,sheet,sx,sy,sw,sh,a,left,w,h,t){
  const {x,face,y}=a
  // Удаление от заднего источника меняет наклон проекции. Оба следа под бойцами.
  if(!lite){
   const skew=(640-x)*.00062
   c.save()
   c.transform(face,0,-skew,-.205,x+skew*y,floorY+2+y*.205)
   c.globalAlpha=Math.max(0,.48-y*.00096)
   c.drawImage(mask,0,0,sw,sh,left,-h,w,h)
   c.restore()
  }
  // Отражение теряет резкость и яркость с расстоянием от подошвы.
  const base=floorY+3+y*.49
  if(base>744)return
  c.save();c.translate(Math.round(x),base);c.scale(face,-.49)
  const strips=lite?1:8
  for(let j=0;j<strips;j++){
   const u=j/strips,size=1/strips
   if(base+u*h*.49>748)break
   const dx=lite?0:(.5+3*u)*Math.sin(t*.08+j*11+x*.07)
   c.globalAlpha=(lite?.14:.305*(1-u)**1.5)*Math.max(0,1-y/340)
   c.drawImage(sheet,sx,sy+(1-u-size)*sh,sw,size*sh,left+dx,-h*(u+size),w,h*size+.6)
  }
  c.restore()
 }
 return {reset,begin,point,get,illuminate,ground}
}
