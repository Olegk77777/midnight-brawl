// В памяти остаются позы, команды и события последних секунд раунда. Рисовать
// будем тем же движком в размере окна, даже после поворота телефона.
export function capture(m){
 const {clock,time,stage,floor,second,round,stop,tag}=m;
 return {clock,time,stage,floor,second,round,stop,tag,phase:'live',winner:-1,wins:[...m.wins],
  f:m.f.map(({brain,pending,...a})=>({...a,move:a.move&&{...a.move}})),
  shots:m.shots.map(s=>({...s,m:{...s.m}}))}
}

// По одному ролику на результативный раунд. Остановки сети, первая часть
// парного караула и переигранные ничьи не отнимают время у последних 3 секунд.
export class Recap{
 constructor(){
  this.buffer=[];this.head=0;this.events=[];this.clips=[];
  this.stats=[0,1].map(()=>({damage:0,hits:0,guards:0,parries:0,counters:0,best:0}))
 }
 get checkpoint(){return this.head%30===0}
 event(m,e){
  if(m.phase!=='live'||e.type==='live'||e.type==='taunt')return;
  // Прыжок и приземление происходят внутри шага. К его концу боец может
  // уже выйти из оглушения или сдвинуться, и реакция предмета изменится.
  if(e.type==='jump'||e.type==='land'){
   const {x,face,vx,stun,throwTime}=m.f[e.i];
   e={...e,origin:{x,face,vx,stun,throwTime}}
  }
  this.events.push(e);
  const s=this.stats[e.i];
  if(e.type==='hit'){
   s.damage+=e.damage;s.hits++;s.best=Math.max(s.best,m.f[e.i].combo);
   if(e.counter)s.counters++
  }else if(e.type==='block'){
   this.stats[1-e.i].damage+=e.damage;s.guards++;
   if(e.perfect)s.parries++
  }
 }
 append(m,view){
  const frame=m.contact||capture(m);
  // Полный снимок частиц раз в полсекунды. Цепочка держит максимум
  // 29 предыдущих кадров даже при переходе через начало кольца.
  const previous=this.checkpoint?null:this.buffer[this.head-1];
  this.buffer[this.head]={...frame,events:this.events,view,previous};
  this.head=(this.head+1)%180;this.events=[];
  if(m.phase==='live')return;
  if(m.winner>=0&&m.phase!=='relay'){
   const frames=this.buffer.slice(this.head).concat(this.buffer.slice(0,this.head));
   this.clips.push({frames,round:m.round,winner:m.winner,score:[...m.wins]})
  }
  this.buffer=[];this.head=0
 }
}
