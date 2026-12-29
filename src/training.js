import {Duel,cast,B,K,D,P} from './combat.js';

// Коды в командах совпадают с порядком кнопок в справочнике. Плюс означает
// одновременное нажатие, отдельная ячейка — следующий удар.
export function lessons(id){
 const v=cast[id];
 return [
  {name:'Точный блок',steps:['B','P'],reaction:true,hint:'Зажми блок на золотой отметке, затем сразу бей рукой'},
  ...v.chains.map(({title,keys})=>({name:title,steps:[...keys],chain:true,hint:'Нажимай по очереди, не дожидаясь конца удара'})),
  {name:v.skill,steps:['S'],kind:['ram','throw','rush','fire'][id],gap:[352,180,363,460][id],hint:v.hint},
  {name:v.second,steps:['↓+S'],kind:['quake','cyclone','blink','flare'][id],gap:[376,164,425,164][id],hint:'Зажми вниз и нажми силу'},
  {name:'Велосипед',steps:['→+S'],kind:'pedal',gap:345,hint:'Держи направление к сопернику и нажми силу'},
  {name:'Сокол',steps:['↑+S'],kind:'eagle',gap:525,hint:'Нажми силу в прыжке или одновременно с прыжком'},
  {name:'Пробой',steps:['←+S'],kind:'breaker',guard:true,hint:'Пробей блок вблизи. Направление от соперника'},
  {name:'Подсечка',steps:['↓+K'],kind:'sweep',guard:true,hint:'Сбей соперника с ног под высоким блоком'},
  {name:'Нижний блок',steps:['↓+B'],reaction:true,low:true,hint:'Удерживай вниз и блок до подсечки соперника'},
  {name:'Ярость',steps:['S'],boost:true,gap:300,hint:'Шкала полна. Усиль приём даже во время перезарядки'}
 ]
}
export class Training{
 constructor(hero,done=0,emit=()=>{}){
  this.hero=hero;this.done=done;this.emit=emit;this.contact=92;
  this.list=lessons(hero);this.start(0)
 }
 start(index,held=0){
  this.index=(index+this.list.length)%this.list.length;
  const task=this.list[this.index];
  const row=this.row={...task,steps:[...task.steps]};
  this.won=false;this.reset=0;this.damage=0;this.hint=row.hint;this.step=0;
  this.combo=0;this.idle=0;this.started=false;
  const hero=this.hero,opponent=hero===0?3:0;
  const m=this.duel=new Duel(hero,opponent,e=>this.onEvent(e),null,hero);
  // Тренировка не расходует выходы, не даёт звёзд галереи и не двигает башню.
  m.phase='live';
  const gap=row.gap||171;
  m.f[0].x=640-gap/2;m.f[1].x=640+gap/2;
  m.f[0].held=held;
  if(row.boost){m.f[0].rage=100;m.f[0].cool=130}
 }
 fail(text){
  if(this.won||this.reset)return;
  this.reset=66;this.hint=text
 }
 complete(){
  this.won=true;this.done|=1<<this.index;this.step=this.row.steps.length;
  this.hint=this.done===4095?'Все 12 упражнений пройдены!':'Получилось! Ещё раз или дальше';
  this.reset=103
 }
 onEvent(e){
  this.emit(this.duel,e);
  const {row}=this,a=this.duel.f[0];
  if(e.type==='block'&&!e.i&&row.reaction){
   if(row.low)this.complete();
   else if(e.perfect){this.step=1;this.hint='Сейчас! Ответь рукой или ногой'}
   else this.fail('Рано. Нажми ближе к удару')
  }
  if(e.type==='hit'&&e.i){
   this.fail(row.low?'Держи вниз вместе с блоком':'Поздно. Нажми чуть раньше');
  }
  if(e.type==='hit'&&!e.i){
   this.damage+=e.damage;this.combo=Math.max(this.combo,a.combo);
   if(this.won||this.reset)return;
   if(e.counter&&row.reaction&&!row.low)row.steps[1]=a.move?.key===K?'K':'P';
   if(row.chain){
    this.step=a.seq.length;
    if(a.seq&&!row.steps.join('').startsWith(a.seq))this.fail('Другая кнопка. Сверься с командой')
   }else if(row.reaction&&!e.counter)this.fail('Сначала защита, потом ответ');
   else if(row.boost?e.boost:row.reaction?e.counter:e.kind===row.kind)this.complete();
   else this.fail('Другой приём. Сверься с командой')
  }
  if(e.type==='chain'&&!e.i&&row.chain&&!this.reset){
   if(e.title===row.name)this.complete();else this.fail('Другая связка. Попробуй ещё раз')
  }
  if(e.type==='block'&&e.i)this.fail('Соперник защитился. Проверь направление')
 }
 tick(keys){
  if(this.reset&&!--this.reset){this.start(this.index,keys);return}
  const {duel:m,row}=this,a=m.f[0],t=m.time+1;
  // У напарников одинаковая подготовка удара ногой — девять кадров.
  const rival=row.guard?B:row.reaction&&t===this.contact-8?K|(row.low?D:0):0;
  if(!this.reset&&keys&~a.held)this.started=true;
  m.tick(this.reset?0:keys,rival);
  if(this.reset)return;
  if(row.reaction){
   if(t===this.contact-16&&!row.low)this.hint='Блок!';
   if(this.step&&!a.riposte&&!a.move?.counter)this.fail('После блока сразу бей рукой или ногой');
   if(t>this.contact+50)this.fail('Оставайся в пределах удара')
  }else if(this.started){
   this.idle=a.move||a.y||m.stop||a.pending.length||a.timer||keys?0:this.idle+1;
   if(this.idle>18)this.fail(this.step?'Пауза слишком длинная':'Подойди на расстояние удара')
  }
  if(m.time>=900)this.start(this.index,keys)
 }
}
