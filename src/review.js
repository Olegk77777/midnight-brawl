import {fighters,commonSkills} from './combat.js';
import {replayStart,replayTick,animate,render,resize} from './arena.js';
import * as sound from './sound.js';

const label=f=>f.shadow?'Тень':fighters[f.id].name;
export function scoreView(m,report,buttons){
 const winner=m.f[m.winner];
 const side=(f,i)=>{
  const win=m.winner===i,hero=fighters[f.id],relay=i&&m.floor?.kind==='relay';
  const name=relay?'Караул':label(f);
  const portrait=id=>'<img src="'+fighters[id].portrait+'" alt="">';
  const pair=relay?portrait(m.floor.foe)+portrait(m.floor.partner):portrait(f.id);
  return '<div class="corner '+(i?'east':'west')+(win?' champion':'')+(f.shadow?' shadow':'')+
   '" style="--tone:'+(f.shadow?'#bf87ff':hero.color)+'"><div class="press-photo">'+pair+'</div>'+
   '<div class="corner-name"><small>P'+(i+1)+'</small>'+name+'</div></div>'
 };
 const row=([name,key])=>{
  const [l,r]=report.stats.map(s=>s[key]);
  return '<li style="--a:'+100*l/Math.max(l,r,1)+'%;--b:'+100*r/Math.max(l,r,1)+'%"><b>'+l+'</b><i></i><span>'+name+'</span><i></i><b>'+r+'</b></li>'
 };
 const stats=[['Урон','damage'],['Попадания','hits'],['Лучшая серия','best'],['Точные блоки','parries'],['Контрудары','counters']];
 const finish=m.didFatal?'Фаталити　/　'+m.ending.name:m.frames<=0?'По времени':winner.hp===100?'Чистая победа':'Нокаут';
 return '<section class="report" style="--stage:url(assets/stage'+m.stage+'.webp)">'+m.f.map(side).join('')+
  '<header><div class="eyebrow">'+finish+'</div><h1>'+label(winner)+(winner.shadow?' победила':' победил')+'</h1></header>'+
  '<div class="score"><strong>'+m.wins[0]+'</strong><span>:</span><strong>'+m.wins[1]+'</strong></div>'+
  '<ol>'+stats.map(row).join('')+'</ol>'+buttons+'</section>'
}

const speeds=[['Авто',0],['1×',1],['½×',.5],['¼×',.25]];
const wrap=(n,count)=>(n+count)%count;
const tail=27;
const moves={...commonSkills,jab:'Джеб',cross:'Прямой',kick:'Удар ногой',upper:'Апперкот',sweep:'Подсечка',
 dive:'Удар в прыжке',fly:'Удар в полёте',elbow:'Локоть',spin:'Вертушка',slam:'Удар сверху',throw:'Бросок'};
function caption(frame,e){
 const a=frame.f[e.i],hero=fighters[a.id];
 const chain=frame.events.find(x=>x.type==='chain'&&x.i===e.i);
 const attack=chain?.title||moves[e.kind]||(['quake','cyclone','blink','flare'].includes(e.kind)?hero.second:hero.skill);
 const title=e.type==='block'?(e.perfect?'Точный блок':'Блок'):e.counter?'Контрудар':attack;
 return label(a)+'　·　'+title+(e.damage?'　−'+e.damage:'')
}
// Это проигрыватель поз. Он не запускает Duel.tick, не подключается к сети
// и не умеет писать в хранилище. Ползунок заново собирает эффекты без звука.
export class Review{
 constructor(clips,blood,root){
  this.clips=clips;this.blood=blood;this.speed=0;
  const el=selector=>root.querySelector(selector);
  this.range=el('input');this.play=el('.playback');this.rate=el('.rate');
  this.caption=el('header span');this.readout=el('output');
  this.ticks=el('.ticks');this.moment=el('.moment');
  el('.prev').onclick=()=>this.open(-1);el('.next').onclick=()=>this.open(1);
  this.play.onclick=()=>this.toggle();
  this.rate.onclick=()=>this.tempo();
  this.range.oninput=()=>this.seek(+this.range.value);
  this.range.onchange=()=>this.range.blur();
  sound.hush();sound.battle(.44);resize();this.index=clips.length-1;this.open(0)
 }
 open(delta){
  this.index=wrap(this.index+delta,this.clips.length);
  const clip=this.clips[this.index];
  this.frames=clip.frames;this.end=this.frames.length-1;this.max=this.end+tail;
  this.moments=[];this.ticks.replaceChildren();
  for(const [at,frame] of this.frames.entries()){
   const e=frame.events.find(v=>v.type==='hit'||v.type==='block');
   if(!e)continue;
   const mark=document.createElement('i');
   mark.style.left=100*at/this.max+'%';
   mark.className=frame.blow?'decisive':e.perfect||e.counter?'precise':e.type;
   this.ticks.append(mark);this.moments.push({at,text:caption(frame,e)})
  }
  const final=this.frames[this.end],winner=label(final.f[clip.winner]);
  this.caption.textContent='Раунд '+clip.round+'　/　'+winner+'　'+clip.score.join(' : ');
  this.range.max=this.max;this.seek(0);this.paused=false;this.update()
 }
 seek(target){
  this.paused=true;this.bank=0;
  sound.review(0);
  target=Math.max(0,Math.min(this.max,target));
  if(target<=this.at||target===0||target-this.at>=30){
   this.at=Math.min(target,this.end);
   this.current=this.frames[this.at];
   const layers=[];
   for(let f=this.current;f;f=f.previous)layers.push(f);
   replayStart(layers.at(-1),this.blood);
   while(layers.length)replayTick(layers.pop())
  }
  while(this.at<target)this.step();
  this.paint()
 }
 toggle(){
  if(this.at===this.max)this.seek(0);
  this.paused=!this.paused;
  if(this.paused)sound.review(0);
  this.update()
 }
 tempo(){
  this.speed=wrap(this.speed+1,speeds.length);this.update()
 }
 step(){
  this.at++;
  if(this.at<=this.end){
   this.current=this.frames[this.at];
   replayTick(this.current)
  }else{
   const f=this.frames[this.end],hold=this.at-this.end;
   this.current={...f,hold};
   // После удара продолжают сыпаться только осколки. Позиции остаются на месте.
   animate({...f,phase:'ko',stop:1,clock:f.clock+hold})
  }
 }
 update(){
  this.range.value=this.at;
  this.play.textContent=this.at===this.max?'Ещё раз':this.paused?'Смотреть':'Пауза';
  this.rate.textContent=speeds[this.speed][0];
  const last=this.moments.findLast(v=>v.at<=this.at);
  const note=last&&this.at-last.at<32?last.text:'';
  if(this.moment.textContent!==note)this.moment.textContent=note;
  this.readout.textContent=this.at>=this.end?(this.current.blow?'Нокаут':'Время'):'−'+((this.end-this.at)/60).toFixed(2).replace('.',',')+' с'
 }
 paint(){
  render(this.current,'replay',[],false);
  this.update()
 }
 tick(dt,resized){
  if(resized)resize();
  const index=this.at;
  if(!this.paused&&!document.hidden){
   const remaining=this.end-this.at;
   const rate=speeds[this.speed][1]||(remaining<35&&remaining>0?.36:remaining<=0?.69:1);
   sound.review(rate);
   this.bank+=dt*rate*60/1000;
   while(this.bank>=1&&this.at<this.max){this.bank--;this.step()}
   if(this.at===this.max)this.paused=true
  }
  if(resized||this.at!==index)this.paint()
 }
 key(code){
  if(['Enter','Space','KeyP'].includes(code))this.toggle();
  if(code==='ArrowLeft'||code==='ArrowRight')this.open(code==='ArrowRight'?1:-1);
  if(code==='ArrowUp'||code==='ArrowDown')this.tempo();
  if(code==='KeyR'){this.seek(0);this.toggle()}
  if(code==='Comma'||code==='Period')this.seek(this.at+(code==='Comma'?-1:1))
 }
 close(){
  sound.review(null);sound.battle(0);
  this.range.oninput=this.range.onchange=null;
  for(const button of document.querySelectorAll('#reviewTools button'))button.onclick=null
 }
}
