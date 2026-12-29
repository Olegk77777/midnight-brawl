import {openings} from './entries.js';
import {victories} from './victories.js';
import {Duel,bot,cast,fighters,L,U,R,D,S} from './combat.js';
import {roster,library,handFor,packFinish} from './finishers.js';
import {drawEntries,sawEntry,nextRelay,historyOfFights,progress,collect,catalog,categories,drawVictories,sawVictory,archiveView,reelCaption,choicesView} from './collection.js';
import {towers,newTour,restoreTour,winFloor,levelFor} from './towers.js';
import {towersView,ladderView,padNames,sequence,moveList,bookView} from './book.js';
import {loadArt,arena,render,embers,cue,animate,resize,setDetail,sampleFrame,cameraState} from './arena.js';
import * as sound from './sound.js';
import * as input from './input.js';
import {Link,invite} from './link.js';
import {Training} from './training.js';
import {Recap} from './recap.js';
import {Review,scoreView} from './review.js';
import {bindPractice,hidePractice,showPractice} from './coach.js';
let gym=null,report=null,review=null;
const $=s=>document.querySelector(s),shell=$('#shell'),panel=$('#panel'),touch=$('#touch');
const decision=$('#decision'),reel=$('#reelTools');
let demo=null,reelItem=null,autoplay=false,queuedChoice=null;
const heldPower=[false,false];
const next=(arr,i)=>((i%arr.length)+arr.length)%arr.length;
let screen='',choices=[],focus=0,choose=null,back=null,m=null,mode='',paused=false;
let p1=0,p2=1,stage=0,difficulty=1,link=null,loading=false,selection,unlocked=false;
const detailNames={auto:'авто',full:'максимум',lite:'эконом'};
let graphics='auto';
let expires,lastUI=0,last=0,bank=0,muted=false,blood=true,ready=false,failed=false;
const nap=()=>{try{localStorage.setItem('midnight27',JSON.stringify({difficulty,blood,muted,graphics}))}catch{}};
try{
 const data=JSON.parse(localStorage.getItem('midnight27')||'{}');
 if([0,1,2].includes(data.difficulty))difficulty=data.difficulty;
 if(Object.hasOwn(detailNames,data.graphics))graphics=data.graphics;
 muted=data.muted===true;blood=data.blood!==false
}catch{}
setDetail(graphics);
const asset=loadArt().then(()=>{ready=true}).catch(()=>{failed=true});
sound.preload();sound.volume(!muted);
const readyUp=()=>{
 sound.enable();
 if(!unlocked&&screen==='home'&&!muted){
  unlocked=true;
  const stamp=lastUI;
  setTimeout(()=>{if(stamp===lastUI)sound.say('title')},120);
  setTimeout(()=>{if(stamp===lastUI)sound.say('four')},2550)
 }
};
document.addEventListener('pointerdown',readyUp,true);
document.addEventListener('pointerup',sound.enable,true);
const labels=['Новичок','Боец','Зверь'];
const mobile=input.mobile;
const controls=()=>{
 if(mode==='local')return [mobile()?'СИЛА':input.padCount()>1?'Y':'W',input.padCount()?'Y':'4'];
 return input.gamepad()?['Y','Y']:mobile()?['СИЛА','СИЛА']:['W','W']
};
const glyph=s=>'<svg viewBox="0 0 24 24"><path d="'+s+'"/></svg>';
function updateMute(){
 $('#mute').innerHTML=glyph('M3 9H7L13 4V20L7 15H3Z '+(muted?'M17 9L22 15M22 9L17 15':'M16 8Q20 12 16 16M19 5Q26 12 19 19'));
 $('#mute').setAttribute('aria-label',muted?'Включить звук':'Выключить звук')
}
function mute(){muted=!muted;sound.volume(!muted);updateMute();nap();if(!muted)sound.ok()}
updateMute();$('#mute').onclick=mute;
$('#full').hidden=!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
$('#full').onclick=async()=>{
 try{
  if(document.fullscreenElement||document.webkitFullscreenElement)await(document.exitFullscreen||document.webkitExitFullscreen).call(document);
  else await(shell.requestFullscreen||shell.webkitRequestFullscreen).call(shell);
 }catch{notice('Полный экран недоступен в этом браузере')}
};
function notice(msg,ms=2400){
 clearTimeout(expires);$('#note').textContent=msg;
 expires=setTimeout(()=>$('#note').textContent='',ms)
}
const backButton='<button class="back" aria-label="Назад">'+glyph('M20 12H4M12 4L4 12L12 20')+'</button>';
const hint=value=>'<div class="hint">'+value+'</div>';
const intro=(k,t)=>'<div class="eyebrow">'+k+'</div><h1>'+t+'</h1>';
const navHint=()=>mobile()?'Коснись пункта меню':'<b>↑ ↓</b>  ВЫБОР　 <b>ENTER</b>  СТАРТ　 <b>ESC</b>  НАЗАД';
function page(id,contents,fn,kind='other'){
 if(review){review.close();review=null;$('#reviewTools').hidden=true}
 hidePractice();
 decision.hidden=reel.hidden=true;queuedChoice=null;delete shell.dataset.phase;
 if(demo){demo=null;sound.hush();sound.battle(0)}
 screen=id;back=fn;choices=[];focus=0;choose=null;lastUI=performance.now();input.clear();
 shell.className=kind;shell.dataset.screen=id;panel.className='';touch.hidden=true;$('#pause').hidden=true;
 panel.innerHTML=contents+(back?backButton:'');
 if(back)panel.querySelector('.back').onclick=()=>{sound.select();back?.()};
}
function setActive(index,quiet=false){
 if(!choices.length)return;
 const i=next(choices,index);
 if(!quiet&&focus!==i)sound.select();
 focus=i;choices.forEach((el,n)=>{el.classList.toggle('active',n===i);el.setAttribute('aria-current',n===i?'true':'false')});
 if(selection)selection(focus)
}
function bind(selector,fn,sel=null,initial=0){
 choose=fn;selection=sel;choices=[...panel.querySelectorAll(selector)];
 choices.forEach((el,n)=>{
  el.onpointerenter=e=>{if(e.pointerType==='mouse'&&performance.now()-lastUI>180)setActive(n)};
  el.onfocus=()=>{if(el.matches(':focus-visible'))setActive(n)};
  el.onclick=()=>{if(!choices.includes(el))return;setActive(n,true);activate()}
 });
 setActive(initial,true)
}
function activate(){if(!choose||loading)return;sound.ok();choose(focus)}
const items=list=>'<nav class="nav">'+list.map(([title])=>'<button class="choice">'+title+'</button>').join('')+'</nav>';
function menu(id,k,title,list,fn,desc='',tip='',initial=0){
 page(id,'<div class="sheet">'+intro(k,title)+(desc?'<p class="info">'+desc+'</p>':'')+items(list)+'</div>'+hint(tip||navHint()),fn);
 bind('.choice',i=>list[i][1](),null,initial)
}
function stopGame(){
 gym=report=null;
 if(stalled)notice('',0);stalled=0;
 sound.hush();sound.rest(false);sound.battle(0);input.clear();input.twoPlayers(false);m=null;paused=false;loading=false;
}
function home(){
 stopGame();link?.close();link=null;mode='';
 if(invite())history.replaceState(null,'',location.href.split('#')[0]);
 const list=[['Турнир',()=>start('tour')],['Быстрый бой',()=>start('solo')],['С другом',friends],['Тренировка',help],['Галерея боёв',()=>archive()],['Настройки',()=>settings()]];
 page('home','<img class="logo" src="assets/logo.webp" alt="Бой курантов">'+items(list)+hint(mobile()?'НОВОГОДНИЙ ТУРНИР　•　2027':'<b>↑ ↓</b>  ВЫБОР　 <b>ENTER</b>  СТАРТ　 <b>M</b>  ЗВУК'),null,'home');
 bind('.choice',i=>list[i][1]())
}
function settings(i=0){
 menu('settings','Бой курантов','Настройки',[
  ['Сложность · '+labels[difficulty],()=>{difficulty=(difficulty+1)%3;nap();settings(0)}],
  ['Кровь · '+(blood?'вкл':'выкл'),()=>{blood=!blood;nap();settings(1)}],
  ['Звук · '+(muted?'выкл':'вкл'),()=>{mute();settings(2)}],
  ['Эффекты · '+detailNames[graphics],()=>{
   const options=Object.keys(detailNames);
   graphics=options[next(options,options.indexOf(graphics)+1)];
   setDetail(graphics);nap();settings(3)
  }],
  ['В меню',home]],home,'','',i)
}
function scheme(side=0){
 if(mode==='local'){
  if(input.padCount()>1||side&&input.padCount())return 'pad';
  if(side)return 'second'
 }
 return input.gamepad()?'pad':mobile()?'touch':'first'
}
function book(returnTo,id=0){
 page('moves',bookView(),returnTo);
 bind('.tab',returnTo,i=>{
  panel.querySelector('.commands').innerHTML=moveList(i,scheme(mode==='local'&&p2===i?1:0))
 },id);
 for(const [i,button] of choices.entries())button.onclick=()=>setActive(i);
 panel.querySelector('.action').onclick=returnTo
}
function help(){
 const rows=mobile()?[['Джойстик','Кнопка','Приём'],['Вверх','—','Прыжок'],['Вниз','—','Присед'],['Вниз','Рука','Апперкот'],['Вниз','Нога','Подсечка'],['Вниз','Блок','Низкий блок']]:[['Приём','Игрок 1','Игрок 2'],['Движение','← / →','J / L'],['Прыжок / присед','↑ / ↓','I / K'],['Рука / нога','A / S','1 / 2'],['Блок / сила','D / W','3 / 4'],['Низкий блок','↓ + D','K + 3']];
 page('help','<div class="sheet">'+intro('12 заданий на бойца','Как играть')+'<div class="controls">'+rows.map((row,j)=>row.map((s,i)=>{
  const tag=j?i?'b':'span':'strong';return '<'+tag+'>'+s+'</'+tag+'>'
 }).join('')).join('')+'</div><p class="info">Нажми <b>Блок</b> перед ударом и сразу ответь рукой или ногой. Ярость усиливает <b>Силу</b>. После нокаута у тебя 4 секунды. '+(mobile()?'Коснись фаталити или нажми <b>«Добить»</b> наугад.':'Нажми <b>W</b> наугад или <b>← ↑ →</b> вместе с <b>W</b> для выбора. <b>↓ + W</b> — фаталити арены.')+'</p><p class="info">'+(mobile()?'Веди стик большим пальцем и бей другим. Можно скользить между кнопками. Приёмы доступны на паузе.':'Геймпад — крестовина, X / A, LB / Y. Пауза — P или Start. Один геймпад в паре управляет вторым бойцом.')+'</p><div class="study"><button class="action">В тренировку</button><button class="action">Приёмы и комбо</button></div></div>',home);
 bind('.study button',i=>i?book(help):start('practice'))
}
function archive(f=library[0]){
 const category=catalog(f),{shelves}=category,index=f.owner??roster.length,list=shelves[index];
 page('archive',archiveView(index,mobile(),category),home,'vault');
 panel.querySelectorAll('.category').forEach((btn,i)=>btn.onclick=()=>{
  if(categories[i]!==category){sound.select();archive(categories[i].shelves[f.owner??0][0])}
 });
 bind('.fin-card',i=>preview(list[i]),null,list.indexOf(f));
 panel.querySelectorAll('.shelf').forEach((btn,i)=>btn.onclick=()=>{
  if(index!==i){sound.select();archive(shelves[i][0])}
 });
}
function playRelative(step){
 const {all}=catalog(reelItem);
 preview(all[next(all,reelItem.number-1+step)])
}
async function preview(f){
 // Отдельный бой для просмотра. На башни, серию личных приёмов и звёзды он не влияет.
 if(!ready){
  loading=true;panel.innerHTML='<div class="loading">ЗАГРУЗКА АРЕНЫ…</div>';await asset;
  if(!loading)return;
  loading=false;
  if(failed){menu('failure','Нет данных','Ошибка загрузки',[['Обновить',()=>location.reload()]],home);return}
 }
 // Между сценами сохраняем сами кнопки, включая фокус и ещё не отпущенное касание.
 if(demo)sound.hush();
 else{
  page('reel','',()=>archive(reelItem),'fighting showcase');
  reel.hidden=false;setAuto(false)
 }
 reelItem=f;reel.querySelector('.reel-caption').innerHTML=reelCaption(f);
 const actor=f.owner??((f.number-1)%4),place=f.stage??Math.min(4,actor);
 arena(place,blood);resize();bank=0;
 demo=new Duel(actor,(actor+2)%4,e=>cue(demo,e),null,place,f.entry?[f.index,0]:undefined,f.podium?[f.index,0]:undefined);
 if(f.entry)return;
 demo.winner=0;demo.f[1].hp=0;
 if(f.podium){demo.wins=[2,0];demo.celebrate();return}
 demo.ending=f;demo.finishDelay=0;demo.didFatal=true;
 demo.set('fatal')
}
reel.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>playRelative(+b.dataset.move));
$('#autoReel').onclick=()=>setAuto(!autoplay);
function setAuto(value){
 autoplay=value;
 $('#autoReel').textContent=autoplay?'По одной':'Все подряд';
 $('#autoReel').setAttribute('aria-pressed',autoplay)
}
function playDemo(dt){
 if(demo.time>=reelItem.end-1&&!autoplay&&!resized)return;
 if(resized){resize();resized=false}
 bank+=dt;
 while(bank>=1000/60){
  bank-=1000/60;
  if(demo.time>=reelItem.end-1){
   if(autoplay){playRelative(1);return}
   bank=0;break
  }
  demo.tick();animate(demo)
 }
 render(demo,'solo',['W','W'],false)
}
function revealHand(){
 const human=mode==='local'||m.winner===(link?.guest?1:0);
 decision.hidden=!human;
 if(!human)return;
 const key=controls()[m.winner];
 decision.innerHTML=choicesView(m.hand,key);
 decision.querySelectorAll('button').forEach(button=>{
  const select=()=>{
   if(screen==='game'&&m.phase==='finish'&&!m.confirmed&&queuedChoice===null){
    queuedChoice=+button.dataset.choice
   }
  };
  button.onpointerdown=e=>{e.preventDefault();select()};
  button.onclick=select
 })
}
function finalKeys(side,keys){
 // В сеть уходит только новое нажатие. Не подтверждаем выбор кнопкой от прошлого удара.
 const down=heldPower[side];heldPower[side]=!!(keys&S);
 if(m.phase!=='finish'||side!==m.winner)return keys;
 if(queuedChoice!==null){
  keys=S|[0,L,U,R,D][queuedChoice];queuedChoice=null
 }else if(down)return keys&~S;
 return packFinish(keys,m.hand)
}
function friends(){
 const list=[['Дуэль по ссылке',()=>netMenu(null)],['На одном ПК',()=>start('local')],['В меню',home]];
 menu('friends','Два игрока','С другом',list,home,'Для дуэли на двух устройствах создай ссылку и отправь её другу. На одном ПК можно делить клавиатуру или играть с геймпадами.')
}
function start(newMode){
 mode=newMode;tour=null;
 if(mode==='tour'){
  try{
   const id=JSON.parse(localStorage.getItem('midnight.last.'+difficulty));
   if([0,1,2,3].includes(id))p1=id
  }catch{}
 }
 sound.say('select');pick(0)
}
function pick(side){
 const guest=mode==='net'&&link?.guest;
 const versus=side===1;
 const label=mode==='practice'?'Тренировка　/　12 заданий':mode==='tour'?'Турнир　/　'+labels[difficulty]:mode==='net'?'По сети　/　'+(guest?'P2':'P1'):mode==='local'?'Игрок '+(side+1):'Быстрый бой　/　'+labels[difficulty];
 const cards=cast.map((v,i)=>'<button data-id="'+i+'" class="card'+(versus&&p1===i?' locked" disabled':'"')+'><img src="'+v.portrait+'" alt=""><label>'+v.name+'<small>'+v.home+'</small></label><i>'+(versus&&i===p1?'P1':'')+'</i></button>').join('');
 page('pick','<div class="sheet">'+intro(label,versus&&mode==='solo'?'Выбери соперника':'Выбери бойца')+'<div class="roster">'+cards+'</div><div class="detail"></div><p class="caption"></p><button class="action">Выбрать</button></div>',()=>{if(guest||mode==='net')home();else if(versus)pick(0);else if(mode==='local')friends();else home()});
 const keys=padNames(scheme(side));
 const selectable=[...panel.querySelectorAll('.card:not(.locked)')];
 const id=n=>Number(selectable[n].dataset.id);
 bind('.card:not(.locked)',n=>{
  const k=id(n);sound.say('n'+k);
  if(versus){
   p2=k;
   if(guest){waiting('Соперник выбран');link.pick(p2)}else chooseArena()
  }else{
   p1=k;
   if(mode==='practice'){stage=p1;launch()}
   else if(mode==='tour')towerSelect();
   else if(mode==='net')chooseArena();else pick(1)
  }
 },n=>{
  const v=cast[id(n)];
  panel.querySelector('.detail').innerHTML='<strong style="--tone:'+v.color+'">'+v.skill+'</strong><span>'+v.hint+'</span>';
  panel.querySelector('.caption').textContent=mode==='practice'?'Пройдено　'+practiceDone(id(n)).toString(2).replaceAll('0','').length+' из 12':v.combo+'　'+sequence(v.chain,keys);
  selectable.forEach((el,j)=>el.querySelector('i').textContent=j===n?versus?(mode==='solo'?'CPU':'P2'):'P1':'')
 },Math.max(0,selectable.findIndex(el=>+el.dataset.id===(versus?p2:p1))));
 for(const button of selectable){
  const handler=button.onclick;
  button.onclick=e=>{if(mobile()&&button!==choices[focus]){setActive(selectable.indexOf(button));return}handler(e)}
 }
 if(mode==='practice')back=help;
 panel.querySelector('.action').onclick=activate
}
function chooseArena(){
 page('arenas','<div class="sheet">'+intro('Ночь 31 декабря','Выбери арену')+'<div class="arenas">'+cast.map((v,i)=>'<button class="card"><img src="assets/stage'+i+'.webp" alt=""><label>'+v.home+'<small>'+v.stage+'</small></label></button>').join('')+'</div><button class="action">В бой</button></div>',()=>pick(mode==='net'?0:1));
 bind('.card',i=>{
  stage=i;
  if(mode==='net'){waiting('Друг выбирает бойца');link.host(p1,i)}else launch()
 },null,p1);
 panel.querySelector('.action').onclick=activate;
}
// В каждой башне запоминается достигнутый этаж для этого бойца и этой сложности.
let tour=null;
const mark=(id,t,d)=>'midnight.tower.'+id+'.'+t+'.'+d;
function saved(t){
 try{return JSON.parse(localStorage.getItem(mark(p1,t,difficulty))||'null')}catch{return null}
}
function checkpoint(done=false){
 const {hero,tower,difficulty,order,leg}=tour;
 const clear=done||saved(tower)?.clear===true;
 try{
  localStorage.setItem(mark(hero,tower,difficulty),JSON.stringify({hero,tower,difficulty,order,leg,clear,played:Date.now()}));
  localStorage.setItem('midnight.last.'+difficulty,JSON.stringify(hero))
 }catch{}
}
function towerSelect(initial){
 const saves=towers.map((_,i)=>saved(i));
 const routes=saves.map((save,i)=>{
  const t=restoreTour(save);
  return t&&t.hero===p1&&t.tower===i&&t.difficulty===difficulty?t:newTour(p1,i,difficulty)
 });
 if(initial===undefined){
  initial=0;let last=0;
  routes.forEach((t,i)=>{if(t.leg&&saves[i]?.played>last){last=saves[i].played;initial=i}})
 }
 page('towers',towersView(routes,saves.map(s=>s?.clear)),()=>pick(0),'vault');
 const action=panel.querySelector('.action'),again=panel.querySelector('.again');
 if(!mobile())again.textContent='R · Сначала';
 bind('.tower',i=>{
  tour=routes[i];ladder()
 },i=>{
  panel.querySelector('.tower-desc').textContent=towers[i].detail;
  action.textContent=routes[i].leg?'Продолжить':'Начать подъём';
  again.hidden=!routes[i].leg
 },initial);
 choices.forEach((el,i)=>{
  const go=el.onclick;
  el.onclick=e=>{if(mobile()&&i!==focus)setActive(i);else go(e)}
 });
 action.onclick=activate;
 again.onclick=()=>{sound.ok();tour=newTour(p1,focus,difficulty);ladder()}
}
function ladder(rising=false){
 const floor=tour.floors[tour.leg];
 p2=floor.foe;stage=floor.stage;
 page('ladder',ladderView(tour,rising),()=>towerSelect(tour.tower),'vault');
 if(rising){sound.fx('gong',.42,1.3);sound.fx('whoosh',.54,.73)}
 bind('.action',()=>{checkpoint();launch()})
}
const practiceKey=id=>'midnight.practice.'+id;
function practiceDone(id){
 try{return Number(localStorage.getItem(practiceKey(id)))&4095}catch{return 0}
}
function changeExercise(delta){
 if(!gym||paused)return;
 sound.hush();sound.select();input.clear();
 gym.start(gym.index+delta);resetPractice()
}
bindPractice(changeExercise);
function resetPractice(){
 m=gym.duel;arena(stage,blood);
 showPractice(gym,scheme())
}
function drill(){
 const done=gym.done;
 gym.tick(input.read(0));
 if(m!==gym.duel)resetPractice();
 if(gym.done!==done){
  try{localStorage.setItem(practiceKey(p1),gym.done)}catch{}
  sound.fx('gong',.34,1.6)
 }
 if(m.time===gym.contact-16&&!gym.index)sound.fx('guard',.41,1.8);
 animate(m);showPractice(gym,scheme())
}
async function launch(entries,wins){
 loading=true;
 if(!ready){
  panel.innerHTML='<div class="loading">ЗАГРУЗКА АРЕНЫ…</div>';await asset;
  if(!loading)return;
 }
 if(failed){loading=false;menu('failure','Нет данных','Ошибка загрузки',[['Обновить',()=>location.reload()]],home);return}
 loading=false;input.clear();input.twoPlayers(mode==='local');arena(stage,blood);sound.hush();
 if(mode==='practice'){
  gym=new Training(p1,practiceDone(p1),cue);
  const target=gym.list.findIndex((_,i)=>!(gym.done&(1<<i)));
  if(target>0)gym.start(target);
  m=gym.duel;bank=0;paused=false;sound.battle(.52);
  refreshFight();return
 }
 const floor=mode==='tour'?tour.floors[tour.leg]:null;
 const pair=mode==='net'?entries:drawEntries([p1,p2]);
 const podium=mode==='net'?wins:drawVictories(floor?.kind==='relay'?[p1,p2,floor.partner]:[p1,p2]);
 report=new Recap();
 paused=false;m=new Duel(p1,p2,e=>{
  report.event(m,e);
  if(e.type==='enter')sawEntry(m.entries[e.i]);
  if(e.type==='celebrate')sawVictory(m.celebration);
  if(e.type==='arrive')m.tag=nextRelay(m.f[1].id);
  cue(m,e)
 },floor,stage,pair,podium);bank=0;
 decision.hidden=true;queuedChoice=null;
 const v=cast[link?.guest?p2:p1];
 $('#guide').innerHTML='<b>'+v.combo.toUpperCase()+'</b>　'+Array.from(v.chain,k=>k==='P'?'Рука':'Нога').join(' › ')+'<span>Сила　/　'+v.skill+'</span><small>Вперёд + Сила — Велосипед　•　↑ + Сила — Сокол</small>';
 refreshFight();
}
function refreshFight(){
 screen='game';shell.dataset.screen='game';$('#mute').style.display='';shell.className='fighting';choices=[];back=choose=null;
 resize();
 const canSkip=['intro','round','celebrate'].includes(m.phase);
 shell.dataset.phase=m.phase;
 if(gym){shell.classList.add('practice');showPractice(gym,scheme())}
 panel.className=canSkip&&mode!=='net'?'':'play';
 panel.innerHTML=panel.className?'':'<button class="skip micro">Пропустить ›</button>';
 if(!panel.className)panel.querySelector('button').onclick=skip;
 decision.hidden=true;
 if(m.phase==='finish'&&!m.confirmed&&m.time>=m.choiceAt)revealHand();
 if(m.phase==='fatal')$('#guide').innerHTML='<b>'+fighters[m.f[m.winner].id].name.toUpperCase()+'</b><span>★　В боях　'+progress()+'</span>';
 if(m.phase==='celebrate')$('#guide').innerHTML='<b>'+m.celebration.name.toUpperCase()+'</b><span>«'+m.celebration.quote+'»</span>';
 touch.hidden=!mobile()||m.phase!=='live'&&decision.hidden;
 if(!touch.hidden)updatePower();
 $('#pause').hidden=false;
 $('#pause').innerHTML=mode==='net'?glyph('M5 5L19 19M5 19L19 5'):glyph('M8 4V20H9V4ZM15 4V20H16V4Z');
 $('#pause').setAttribute('aria-label',mode==='net'?'Выйти из дуэли':'Пауза');
}
function skip(){
 if(m&&mode!=='net'&&['intro','round','celebrate'].includes(m.phase)){
  sound.hush();input.clear();m.skip();
  if(m.phase==='done')result();else refreshFight()
 }
}
function pause(auto=false){
 if(!m||screen!=='game')return;
 if(mode==='net'&&auto)return;
 if(mode==='net'){
  screen='leave';decision.hidden=true;input.clear();touch.hidden=true;$('#pause').hidden=true;
  const opt=[['Продолжить',refreshFight],['Выйти',home]];
  panel.className='dim';panel.innerHTML='<div class="sheet">'+intro('Бой продолжается','Выйти из дуэли?')+items(opt)+'</div>';
  bind('.choice',i=>opt[i][1]());back=refreshFight;return
 }
 paused=true;input.clear();sound.rest(true);
 pauseMenu()
}
function pauseMenu(){
 const options=[['Продолжить',resume],['Заново',()=>{sound.rest(false);launch()}],['Приёмы и комбо',()=>book(pauseMenu,p1)],['В меню',home]];
 if(gym)options[1]=['Сменить бойца',()=>{stopGame();start('practice')}];
 const v=cast[p1],names=padNames(scheme());
 page('pause','<div class="sheet">'+intro(gym?'Тренировка':'Раунд '+m.round,'Пауза')+'<p class="info">'+v.combo+'　'+sequence(v.chain,names)+'　/　'+v.skill+'　'+controls()[0]+'</p>'+items(options)+'</div>',resume,'fighting');
 panel.className='dim';bind('.choice',i=>options[i][1]());$('#mute').style.display='grid'
}
function resume(){
 if(!paused)return;paused=false;input.clear();sound.rest(false);refreshFight();$('#mute').style.display='';last=performance.now()
}
$('#pause').onclick=()=>pause();
function showReplay(clips,returnTo){
 page('review','',returnTo,'fighting showcase reviewing');
 const tools=$('#reviewTools');tools.hidden=false;
 review=new Review(clips,blood,tools)
}
function result(){
 const win=m.winner,tournament=mode==='tour',match=m,record=report;
 stopGame();
 const list=[];
 if(tournament){
  if(!win){
   const done=winFloor(tour);checkpoint(done);
   if(done){end(record.clips);return}
  }
  list.push(win?['Ещё попытка',launch]:['Следующий этаж',()=>ladder(true)]);
  list.push(['К башням',()=>towerSelect(tour.tower)])
 }else if(mode==='net'){
  list.push(['Реванш',()=>{
   if(!link){netMenu(null);return}
   waiting('Ждём реванша');link.rematch()
  }])
 }else list.push(['Реванш',launch],['Сменить бойца',()=>start(mode)]);
 // Возврат из повтора только перерисовывает итоги. Второй раз засчитывать этаж нельзя.
 const replayIndex=list.length;
 const show=(initial=0)=>{
  if(mode==='net'&&!link)list[0][0]='Новая дуэль';
  page('result',scoreView(match,record,items(list)),home,'results');
  bind('.choice',i=>list[i][1](),null,initial)
 };
 if(record.clips.length)list.push(['Повтор боя',()=>showReplay(record.clips,()=>show(replayIndex))]);
 list.push(['В меню',home]);show()
}
function end(clips,returning=false){
 page('end','<div class="sheet"><h1>С Новым годом, мужики!</h1><p class="info">Харьков, Брюссель, Польша, Алтай. Хоть на один вечер мы снова на одном диване.</p><div class="micro">Башня «'+towers[tour.tower].name+'» пройдена<br>От Олега　•　2027</div><button class="action">Сыграть ещё</button></div>',home,'secret');
 if(!returning){sound.say('year');sound.fx('gong',.39)}
 if(clips.length)panel.querySelector('.action').insertAdjacentHTML('afterend','<button class="action extra-replay">Повтор боя</button>');
 bind('.action',i=>i?showReplay(clips,()=>end(clips,true)):home())
}

function waiting(msg){menu('wait','Дуэль по ссылке',msg,[['Выйти',home]],home,'Оставь вкладку открытой.')}
function netMenu(token){
 menu('online','Два устройства','Дуэль по ссылке',[[token?'Принять вызов':'Создать ссылку',()=>connect(token)],['В меню',home]],token?home:friends,
  'Браузеры свяжутся через PeerJS. Играй с теми, кому доверяешь — при прямом соединении сопернику может быть виден твой IP. Во время боя держи вкладку открытой.')
}
function connect(token){
 mode='net';waiting('Подключение…');
 const session=new Link(token,(ev,d)=>{
  if(link!==session)return;
  if(ev==='error'){
   link=null;
   // Уход соперника после боя закрывает только реванш. Повторы уже локальные.
   if(screen==='result'||screen==='review'){
    if(screen==='result')panel.querySelector('.choice').textContent='Новая дуэль';
    notice('Дуэль закрыта. Повтор остался у тебя.',3200);return
   }
   stopGame();
   menu('error','Дуэль по ссылке','Нет связи',[['Повторить',()=>connect(token)],['В меню',home]],home,d);return
  }
  if(ev==='ready'){
   page('invite','<div class="sheet">'+intro('Ожидание игрока 2','Зови друга')+'<p class="info">Отправь эту ссылку в чат и оставь вкладку открытой. Первый друг, который зайдёт, станет твоим соперником.</p><input aria-label="Ссылка на дуэль" class="link" readonly><button class="action">Скопировать ссылку</button></div>',home);
   const field=$('.link');field.value=d;field.onclick=()=>field.select();
   bind('.action',async()=>{
    try{await navigator.clipboard.writeText(d);notice('Ссылка скопирована')}
    catch{field.focus();field.select();if(document.execCommand('copy'))notice('Ссылка скопирована');else notice('Ссылка выделена')}
   })
  }
  if(ev==='connected'){sound.ok();if(session.guest)waiting('Друг выбирает арену');else start('net')}
  if(ev==='choose'){p1=d;sound.say('select');pick(1)}
  if(ev==='start'){p1=d.a;p2=d.b;stage=d.stage;launch(d.entries,d.victories)}
 },drawEntries,drawVictories);
 link=session;session.open();
}
function onUI(code){
 if(code==='KeyM'){mute();if(screen==='settings')settings(2);return true}
 const enter=code==='Enter'||code==='Space';
 if(screen==='game'){
  if(gym&&['KeyQ','KeyR','KeyE'].includes(code)){changeExercise(code==='KeyQ'?-1:code==='KeyE'?1:0);return true}
  if(code==='Escape'||code==='KeyP'){pause();return true}
  if(enter){skip();return true}
  return false
 }
 if(loading||screen==='pause'&&code==='KeyP'){if(paused)resume();return true}
 if(code==='Escape'||code==='Backspace'){sound.select();back?.();return true}
 if(review){review.key(code);return true}
 if(screen==='reel'){
  if(code==='ArrowLeft'||code==='ArrowRight')playRelative(code==='ArrowLeft'?-1:1);
  if(enter)playRelative(0);
  if(code==='KeyP')setAuto(!autoplay);
  return true
 }
 if(screen==='archive'&&(code==='KeyW'||code==='KeyP')){
  const tabs=panel.querySelectorAll('.category');
  const selected=[...tabs].findIndex(btn=>btn.getAttribute('aria-pressed')==='true');
  tabs[next(tabs,selected+1)].click();return true
 }
 if(screen==='archive'&&(code==='ArrowLeft'||code==='ArrowRight')){
  const buttons=panel.querySelectorAll('.shelf');
  const index=[...buttons].findIndex(b=>b.getAttribute('aria-pressed')==='true');
  buttons[next(buttons,index+(code==='ArrowLeft'?-1:1))].click();return true
 }
 if(screen==='towers'&&code==='KeyR'){
  panel.querySelector('.again:not([hidden])')?.click();return true
 }
 if(enter||code==='KeyP'){activate();return true}
 const jump=screen==='arenas'||screen==='pick'&&matchMedia('(max-aspect-ratio:1/1)').matches?2:1;
 if(code==='ArrowUp')setActive(focus-jump);
 if(code==='ArrowDown')setActive(focus+jump);
 if(code==='ArrowLeft')setActive(focus-1);
 if(code==='ArrowRight')setActive(focus+1);
 return true
}
const pollPads=input.install(onUI,()=>pause(true),readyUp);
const power=$('[data-bit="128"]');
function updatePower(){
 const side=link?.guest?1:0;
 const f=m.f[side],finish=m.phase==='finish'&&m.winner===side;
 power.classList.toggle('ready',finish||f.rage===100);
 const label=finish?'ДОБИТЬ':f.rage===100?'ЯРОСТЬ':f.cool>0?(Math.ceil(f.cool/6)/10).toFixed(1):'СИЛА';
 if(power.textContent!==label)power.textContent=label
}
function simulate(){
 if(gym){drill();if(!touch.hidden)updatePower();return}
 let pair;
 if(mode==='net'){
  pair=link.step(screen==='game'?finalKeys(link.guest?1:0,input.read(0)):0);
  if(!pair||!m){
   if(m){
    if(!stalled)stalled=performance.now();
    const delay=performance.now()-stalled;
    if(delay>950&&!$('#note').textContent)notice('Ждём соперника…',3500);
    if(delay>20000)link.fail('Соперник не отвечает. Откройте игру на обоих устройствах.')
   }
   return
  }
  if(stalled&&$('#note').textContent==='Ждём соперника…')notice('',0);
  stalled=0;
  // Команды, уже отправленные до нокаута, не могут выбрать финал за победителя.
  if(m.phase==='finish'&&pair[m.winner]<256)pair[m.winner]&=~S;
 }else pair=[finalKeys(0,input.read(0)),finalKeys(1,mode==='local'?input.read(1):bot(m,1,mode==='tour'?levelFor(tour):difficulty))];
 const before=m.phase,view=before==='live'&&report.checkpoint?cameraState():null;
 m.tick(...pair);animate(m);
 if(before==='live')report.append(m,view);
 if(m.phase==='done'){result();return}
 if(screen==='game'&&m.phase==='finish'&&m.choiceAt&&m.time===m.choiceAt)refreshFight();
 if(before!==m.phase){
  if(m.phase==='finish')m.hand=handFor(m.f[m.winner].id,stage,historyOfFights);
  if(m.phase==='fatal')collect(m.ending);
  if(screen==='game')refreshFight()
 }
 if(!touch.hidden)updatePower()
}
function frame(now){
 const elapsed=now-last||16,dt=Math.min(100,elapsed);last=now;
 pollPads();
 if(review){review.tick(dt,resized);resized=false}
 else if(demo){if(!document.hidden)playDemo(dt)}
 else if(m&&!paused){
  if(resized&&screen==='game'&&m.phase==='live')touch.hidden=!mobile();
  if(m.phase==='live'&&!document.hidden&&!stalled)sampleFrame(elapsed);
  const before=m.clock;
  bank+=dt;
  while(bank>=1000/60&&m){bank-=1000/60;simulate()}
  // При 90 или 120 Гц не рисуем второй раз тот же шаг симуляции.
  if(m&&(m.clock!==before||resized||m.time===0)){
   render(m,mode,controls(),!touch.hidden,link?.guest?1:0);resized=false
  }
 }else if(m&&paused){
  if(resized){resize();render(m,mode,controls(),mobile());resized=false}
 }else if(!m)embers(now);
 requestAnimationFrame(frame)
}
let resized=false,stalled=0;
window.addEventListener('resize',()=>{resized=true});
if(invite())netMenu(invite());
else if(['#entries','#victories'].includes(location.hash)){
 const item=location.hash==='#victories'?victories[0]:openings[0];
 history.replaceState(null,'',location.href.split('#')[0]);archive(item)
}else home();
requestAnimationFrame(frame);
