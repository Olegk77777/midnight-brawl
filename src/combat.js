import {podiums} from './victories.js';
import {walks} from './entries.js';
import {capture} from './recap.js';
import {roster,findFinish} from './finishers.js';
// Симуляция на 60 тиков в секунду. Отрисовка и звук не меняют правила боя.
export const L=1,R=2,U=4,D=8,P=16,K=32,B=64,S=128;
export const impactTicks=20;
export const cast=[
 {name:'Димон',home:'Брюссель',stage:'Гран-Плас',nick:'Пресс',color:'#ff722c',fx:'crush',h:315,w:1.14,speed:4.6,power:1.19,reach:-9,
  chain:'PPK',combo:'Кувалда',skill:'Стальной таран',hint:'Держит первый удар и сбивает плечом',line:'Принимай посылку!',out:'Ещё кто-нибудь?'},
 {name:'Влад',home:'Алтай',stage:'Лунный перевал',nick:'Иней',color:'#60e2ff',fx:'ice',h:355,w:.95,speed:5.5,power:.98,reach:15,
  chain:'KPK',combo:'Лавина',skill:'Ледяной захват',hint:'Вблизи бросает, вдали морозит',line:'Сделай вдох. Последний.',out:'Снег заметёт.'},
 {name:'Мирик',home:'Польша',stage:'Стальной цех',nick:'Разряд',color:'#ffd348',fx:'zap',h:350,w:.95,speed:6.75,power:.88,reach:9,
  chain:'PKP',combo:'Перегрузка',skill:'Короткое замыкание',hint:'Наносит три удара за один рывок',line:'Моргнёшь — пропустишь.',out:'С тебя шампанское.'},
 {name:'Олег',home:'Харьков',stage:'Крыша у Госпрома',nick:'Отбой',color:'#ff394f',fx:'blast',h:337,w:1.055,speed:5.2,power:1.05,reach:0,
  chain:'KKP',combo:'Нокаут',skill:'Ударная волна',hint:'Пускает по земле огненный вал',line:'Ну что, мужики? Соскучились?',out:'Пересмотри в замедленной.'}
];
// Продолжения отличаются последним ударом. Рука = P, нога = K.
const series=[
 [['KPP','Чугунный локоть','elbow'],['PKKP','Отбойник','slam']],
 [['PPK','Ледоруб','spin'],['KKPP','Белый шквал','upper']],
 [['KKP','Замыкание','upper'],['PPKK','Форсаж','spin']],
 [['PKK','Красная дуга','spin'],['KPPK','Последний поезд','slam']]
];
const second=[
 ['Разлом','Удар по земле. Перепрыгни волну'],
 ['Буран','Восходящий вихрь из трёх ударов'],
 ['Скачок','За спину сопернику и локтем в висок'],
 ['Пламя','Двойной огненный апперкот']
];
export const commonSkills={pedal:'Велосипед',eagle:'Сокол',breaker:'Пробой'};
for(const [i,v] of cast.entries()){
 v.chains=[[v.chain,v.combo,['slam','spin','elbow','upper'][i]],...series[i]].map(([keys,title,finish])=>({keys,title,finish}));
 [v.second,v.secondHint]=second[i]
}
// Стражи доступны только в башнях.
export const fighters=cast.concat([
 {name:'Звонарь',home:'Часовая башня',stage:'Колокольня',nick:'Страж',color:'#ff8a31',fx:'crush',h:371,w:1.1,speed:4.5,power:1.13,reach:5,
  chain:'PPK',chains:[{keys:'PPK',title:'Набат',finish:'slam'}],skill:'Гул набата',second:'Литой кулак',hint:'Перепрыгни волну или держи нижний блок',line:'Сейчас вырубит!',out:cast[0].out,entryCue:'super3',winCue:'win0'},
 {name:'Часовщик',home:'Часовая башня',stage:'Механизм',nick:'Хозяин времени',color:'#6df1ee',fx:'zap',h:367,w:1,speed:5.9,power:1.07,reach:11,
  chain:'KPK',chains:[{keys:'KPK',title:'Маятник',finish:'spin'}],skill:'Разрыв времени',second:'Обратный ход',hint:'После скачка он бьёт со спины. Держи блок',line:cast[2].line,out:'Не успел?',entryCue:'in2',winCue:'super2'}
]);
export const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x));
function body(id,i,best=0,rage=0){
 return {id,i,x:i?926:354,y:0,vx:0,vy:0,face:i?-1:1,hp:100,lag:100,rage,combo:0,seq:'',timer:0,best,move:null,
  guard:false,parry:0,rearm:0,riposte:0,low:false,walk:0,stun:0,flash:0,freeze:0,cool:0,fall:0,held:0,pending:[],grace:0,throwTime:0,
  brain:{left:0,keys:0,plan:'',next:0}};
}
const charge=(f,n)=>f.rage=Math.min(100,f.rage+n);
const resetCombo=f=>{f.combo=0;f.seq='';f.timer=0};
const projectile=new Set(['fire','frost','quake','bell','pulse']);
const lowHit=new Set(['sweep','fire','quake','bell']);
const highFlight=new Set(['eagle','pedal','cyclone','flare']);
const letter=key=>key===P?'P':key===K?'K':'!';
const chainFor=(f,key)=>fighters[f.id].chains.find(c=>(f.seq+letter(key)).endsWith(c.keys));
// Первый приём остаётся визитной карточкой в описании бойца.
fighters.forEach((v,i)=>{
 v.fatal=roster[i][0].name;
 v.portrait='assets/face'+i+'.webp'+(i===3?'?v=strike1':'')
});
// Подготовка, активные кадры, восстановление, дальность, урон, поза, высота контакта.
// Две последние колонки задают число попаданий и паузу между ними.
const attacks={
 jab:    [5,4,9,201,6,6,224],
 cross:  [7,5,11,237,8,7,210],
 kick:   [9,6,14,282,10,11,220],
 upper:  [8,7,18,192,13,9,185],
 sweep:  [9,6,19,277,10,12,44],
 dive:   [4,11,10,202,8,7,120],
 fly:    [6,13,11,256,11,20,105],
 elbow:  [6,6,12,190,10,30,209],
 spin:   [13,8,17,300,14,29,257],
 slam:   [12,7,17,234,11,31,141],
 ram:    [11,16,22,204,16,7,165],
 throw:  [7,5,24,235,17,6,176],
 frost:  [14,5,24,0,13,21,145],
 rush:   [8,22,21,202,6,7,180,3,7],
 fire:   [15,6,23,0,16,21,85],
 pedal:  [9,40,16,231,5,25,143,5,6],
 eagle:  [8,24,19,255,17,28,128],
 breaker:[12,6,24,193,16,30,158],
 quake:  [17,7,21,0,15,31,32],
 cyclone:[7,21,22,218,8,29,134,3,6],
 blink:  [12,9,19,216,15,30,179],
 flare:  [7,18,21,203,11,9,160,2,7],
 bell:   [18,9,19,0,17,21,54],
 pulse:  [11,6,18,0,16,21,178]
};
function move(f,cmd,enemy){
 const {key,dirs}=cmd,c=fighters[f.id],dist=Math.abs(f.x-enemy.x),air=f.y>0;
 const front=!!(dirs&(f.face>0?R:L)),back=!!(dirs&(f.face>0?L:R)),low=!!(dirs&D);
 const special=key===S,boost=special&&f.rage>=100,counter=!!f.riposte&&(key===P||key===K);
 let type,finish=null;
 if(special){
  if(f.cool>0&&!boost)return;
  if(boost)f.rage=0;
  f.cool=boost?105:130;
  if(f.id>=4)type=f.id===4?(low?'ram':'bell'):(low?'blink':'pulse');
  else if(air||dirs&U)type='eagle';
  else if(low)type=['quake','cyclone','blink','flare'][f.id];
  else if(front)type='pedal';
  else if(back)type='breaker';
  else type=['ram',dist<232&&!enemy.y?'throw':'frost','rush','fire'][f.id]
 }else if(air)type=key===P?'dive':'fly';
 else if(low)type=key===P?'upper':'sweep';
 else if(back)type=key===P?'elbow':'spin';
 else if((finish=chainFor(f,key)))type=finish.finish;
 else type=key===K?'kick':f.seq.endsWith('P')||f.seq==='KK'?'cross':'jab';
 let [wind,span,recover,reach,power,pose,damageY,hits=1,interval=0]=attacks[type];
 if(boost){power*=hits>1?1.62:1.82;wind=Math.max(5,wind-4)}
 const speed=f.id===2?-2:0;
 if(finish){wind=Math.min(9,wind);reach=Math.max(reach,241);power=10}
 const title=commonSkills[type]||(['quake','cyclone','blink','flare'].includes(type)||f.id===4&&low?c.second:c.skill);
 if(counter){wind=Math.min(wind,6);power+=4}
 return {type,key,counter,wind:wind+speed,span,recover:recover+speed,reach:reach+c.reach,power:Math.round(power*c.power*.83),pose,damageY,boost,
  hits,interval,t:0,count:0,landed:false,marked:false,dir:f.face,special,air:air&&!special,flight:highFlight.has(type),fromY:f.y,title,finish};
}
// Запоминаем направления в момент касания, в том числе в короткую паузу при попадании.
// Три места для следующих ударов нужны, чтобы длинную серию можно было ввести быстро.
function enqueue(f,now,press){
 const key=press&S?S:press&P?P:press&K?K:U;
 if(f.stun>9||f.fall>7||f.throwTime>7||f.pending.length>=3)return;
 const jump=!!(press&U)&&key!==S;
 if(key!==U&&f.pending.at(-1)?.key===U)f.pending.pop();
 f.pending.push({key,dirs:now&15,jump,ttl:22+f.pending.length*17})
}
export class Duel{
 constructor(a,b,emit=()=>{},floor=null,stage=floor?.stage??0,pair=[0,0],victories=[0,0]){
  this.entries=[walks[a][pair[0]],walks[b][pair[1]]];
  this.victoryIds=victories;this.celebration=null;
  this.stage=stage;this.ending=null;this.tag=0;this.contact=null;
  this.floor=floor;this.f=[body(a,0),body(b,1)];this.phase='intro';this.time=0;this.round=1;this.frames=3600;this.wins=[0,0];this.winner=-1;
  this.stop=0;this.shots=[];this.didFatal=false;this.confirmed=false;this.emit=emit;this.eventsLog=[];this.clock=0;this.tied=false;
  this.trial()
 }
 trial(){
  this.second=false;
  const r=this.f[1];
  if(this.floor?.kind==='relay'){
   this.frames=4500;
   r.hp=r.lag=60
  }
  if(this.floor?.kind==='shadow'){r.shadow=true;r.rage=100}
  if(r.id===5)r.rage=Math.max(r.rage,55)
 }
 event(type,i=0,extra={}){this.eventsLog.push(type);this.emit({type,i,...extra})}
 get choiceAt(){return this.contact?.blow?impactTicks:0}
 set(phase){this.phase=phase;this.time=0;this.event(phase,this.winner)}
 skip(){
  if(this.phase==='celebrate')this.set('done');
  else if(this.phase==='intro'||this.phase==='round'){this.set('live');this.f.forEach(a=>{a.pending=[];a.held=0})}
 }
 celebrate(){
  const slot=this.winner===1&&this.second?2:this.winner;
  this.celebration=podiums[this.f[this.winner].id][this.victoryIds[slot]??0];
  this.set('celebrate')
 }
 next(){
  this.contact=null;
  this.round=1+this.wins[0]+this.wins[1];this.frames=3600;this.winner=-1;
  this.f=this.f.map((a,i)=>body(i===1&&this.floor?this.floor.foe:a.id,i,a.best,Math.round(a.rage*.5)));
  this.trial();this.tied=false;this.set('round')
 }
 over(blow=null){
  const [l,r]=this.f;
  // Таймер тоже может застать бойца в полёте. Запоминаем последнюю позу
  // до обнуления высоты и движений, но особая камера нужна только при ударе.
  this.contact=capture(this);
  if(blow)this.contact.blow=blow;
  this.shots=[];this.stop=0;
  this.f.forEach(a=>Object.assign(a,{move:null,walk:0,guard:false,parry:0,rearm:0,riposte:0,low:false,stun:0,freeze:0,fall:0,flash:0,throwTime:0,y:0,vy:0,vx:0,pending:[]}));
  if(this.floor?.kind==='relay'&&!this.second&&r.hp===0&&l.hp>0&&this.frames>0){
   this.contact=null;resetCombo(l);this.set('relay');return
  }
  const enemy=r.hp+(this.floor?.kind==='relay'&&!this.second?60:0);
  this.winner=l.hp===enemy?-1:+(enemy>l.hp);
  this.tied=this.winner===-1;
  if(this.tied)this.contact=null;
  if(!this.tied&&++this.wins[this.winner]===2&&this.f[1-this.winner].hp===0){
   this.set('finish')
  }else this.set('ko')
 }
 tick(left=0,right=0){
  if(this.phase==='done')return;
  this.time++;this.clock++;
  const keys=[left,right];
  for(const f of this.f){
   const now=keys[f.i],press=now&~f.held;
   f.held=now;
   // Номер в старших битах — самостоятельный выбор, в том числе вторым пальцем.
   if(this.phase==='finish'&&f.i===this.winner&&(now&S)&&((press&S)||(now>>>8))&&!this.confirmed){
    this.confirmed=true;this.ending=findFinish(f.id,this.stage,now>>>8)
   }
   if(this.phase==='live'){
    // Шесть кадров с момента нажатия. Удержание, дребезг кнопки и
    // окончание своей атаки с уже зажатым блоком не открывают окно снова.
    if(!(now&B))f.parry=0;
    else if((press&B)&&!f.rearm&&!f.move&&!f.stun&&!f.y&&!f.fall&&!f.throwTime){
     f.parry=7;f.rearm=25
    }
    if(press&(P|K|S|U))enqueue(f,now,press)
   }
  }
  switch(this.phase){
   case 'intro':{
    const i=+(this.time>=160),t=this.time-159*i,scene=this.entries[i];
    if(t===1)this.event('enter',i);
    if(t===scene.at)this.event('entryVoice',i);
    for(const beat of scene.beats)if(beat[0]===t)this.event('entrySound',i,{beat});
    if(this.time>=316)this.set('round');
    return
   }
   case 'round':if(this.time>=92)this.skip();return;
   case 'relay':{
    const l=this.f[0];
    if(this.time===35){
     this.second=true;
     const next=body(this.floor.partner,1,this.f[1].best);
     next.hp=next.lag=60;
     next.face=l.x>640?1:-1;l.face=-next.face;
     next.x=clamp(l.x+l.face*470,110,1170);
     this.f[1]=next;this.event('arrive',1)
    }
    if(this.time===62)this.event('touchdown',1);
    if(this.time===80)this.set('live');
    return
   }
   case 'finish':
    if(this.time>=21&&this.confirmed){
     this.didFatal=true;this.finishDelay=Math.max(0,83-this.time)/60;this.set('fatal');
    }else if(this.time>=255+this.choiceAt)this.set('ko');
    return;
   case 'fatal':
    if(this.ending.sounds.some(beat=>beat[0]===this.time))this.event('beat',this.winner);
    if(this.time===this.ending.impact)this.event('slam',this.winner);
    if(this.time===this.ending.out)this.event('out',this.winner);
    if(this.time>=this.ending.end)this.celebrate();
    return;
   case 'celebrate':{
    const f=this.celebration;
    if(this.time===f.at)this.event('cheerVoice',this.winner);
    for(const beat of f.beats)if(beat[0]===this.time)this.event('cheerSound',this.winner,{beat});
    if(this.time>=f.end)this.set('done');
    return
   }
   case 'ko':
    if(!this.tied&&this.wins[this.winner]===2){
     if(this.time===42)this.celebrate();
     return
    }
    if(this.time===27&&!this.tied)this.event('victory',this.winner);
    if(this.time>=160)this.next()
    return;
  }
  if(this.stop>0){this.stop--;return}
  this.frames--;
  for(const a of this.f)this.advance(a,this.f[1-a.i]);
  this.separate();
  const contacts=[];
  for(const a of this.f){
   const m=a.move,b=this.f[1-a.i];
   if(!m||m.t<m.wind||m.t>=m.wind+m.span)continue;
   if(projectile.has(m.type)){
    if(m.t===m.wind)this.shots.push({x:a.x+94*m.dir,y:m.damageY,i:a.i,dx:m.dir*(m.boost?21:m.type==='quake'?19:15),m});
    continue;
   }
   const dx=(b.x-a.x)*m.dir;
   if(dx< -20||dx>m.reach||b.grace||b.throwTime||m.count>=m.hits||m.t<(m.last??-40)+m.interval)continue;
   const point=a.y+m.damageY;
   if(['throw','breaker'].includes(m.type)&&b.y>0)continue;
   if(point<b.y-18||point>b.y+(b.low&&!b.stun?196:fighters[b.id].h))continue;
   contacts.push([a,b,m,point]);
  }
  this.shots=this.shots.filter(s=>{
   const a=this.f[s.i],b=this.f[1-s.i];s.x+=s.dx;
   if(!b.grace&&!b.throwTime&&Math.abs(s.x-b.x)<67&&s.y+30>b.y){contacts.push([a,b,s.m,s.y]);return false}
   return s.x>-50&&s.x<1330
  });
  let blow=null;
  for(const args of contacts)blow=this.impact(...args)||blow;
  if(this.f.some(f=>f.hp<=0)||this.frames<=0)this.over(blow);
  else if(this.time===560&&this.f.every(a=>a.hp===100))this.event('taunt');
 }
 advance(a,b){
  for(const k of ['flash','grace','cool','freeze','throwTime','fall','parry','rearm','riposte'])if(a[k])a[k]--;
  if(!a.flash)a.lag=Math.max(a.hp,a.lag-.58);
  if(a.timer&&!--a.timer)resetCombo(a);
  a.x+=a.vx;a.vx*=.81;
  if((a.vy||a.y)&&!a.move?.flight){
   a.y+=a.vy;a.vy-=.96;
   if(a.y<=0){a.vy=a.y=0;this.event('land',a.i);if(a.move?.air)a.move=null}
  }
  for(const cmd of a.pending)cmd.ttl--;
  while(a.pending[0]?.ttl<=0)a.pending.shift();
  a.walk=0;
  if(a.stun){a.stun--;return}
  if(a.fall||a.throwTime)return;
  if(!a.move){
   a.face=a.x<b.x?1:-1;
   a.guard=!a.y&&!!(a.held&B);a.low=!a.y&&!!(a.held&D);
   const dir=+(!!(a.held&R))-+(!!(a.held&L));
   if(a.guard&&a.riposte&&(a.pending[0]?.key===P||a.pending[0]?.key===K))a.guard=false;
   if(a.guard)a.pending.length=0;
   const cmd=a.pending.shift();
   if(cmd?.jump&&!a.y){
    a.riposte=0;a.vy=19.9;a.y=1;a.low=false;this.event('jump',a.i)
   }
   if(cmd&&cmd.key!==U){
    let next=move(a,cmd,b);
    if(next){
     a.move=next;a.low=next.type==='sweep';a.riposte=0;a.parry=0;
     if(next.special)this.event('special',a.i,{boost:next.boost,kind:next.type,title:next.title});
    }
   }
   if(!a.move&&!a.guard&&!a.low){
    a.walk=dir;a.x+=dir*fighters[a.id].speed*(a.y?1.26:dir===a.face?1:.78);
   }
  }
  const m=a.move;
  if(!m)return;
  m.t++;
  const q=m.t-m.wind,dist=Math.abs(a.x-b.x),active=q>=0&&q<m.span;
  if(q===-2)this.event('swing',a.i);
  if(m.air)a.x+=a.face*4;
  if(m.counter&&q<=0&&dist<337&&dist>161)a.x+=a.face*Math.min(16,dist-161);
  // Шаг за соперником в связке. Издалека обычным кулаком всё равно не достать.
  if(!m.special&&!m.air&&a.seq&&q<=0&&dist<345&&dist>174)a.x+=a.face*Math.min(9,dist-174);
  if(m.type==='blink'&&q===-3){
   const old=a.x,behind=b.x+159*m.dir;
   a.x=behind>1175||behind<105?b.x-159*m.dir:behind;
   a.face=m.dir=a.x<b.x?1:-1;
   this.event('warp',a.i,{x:old,end:a.x})
  }
  if(m.flight){
   // Траектории ударов в воздухе независимы от высоты обычного прыжка.
   const rise=clamp(m.t/m.wind),fall=clamp(1-(q-m.span)/11);
   const base=m.type==='eagle'?94:m.type==='pedal'?78:0;
   const arc=m.type==='cyclone'?155:m.type==='flare'?123:17;
   a.y=(m.fromY*(1-rise)+base*rise+arc*Math.sin(Math.PI*clamp(q/(m.span+11))))*fall;
   a.vy=0;
   if(q===m.span+11){a.y=0;this.event('land',a.i)}
  }
  if(active){
   if(m.type==='eagle'){
    if(!m.count)a.x+=m.dir*(m.boost?34:28)
   }else if(m.type==='pedal'){
    if(m.count<m.hits)a.x+=m.dir*Math.min(m.boost?21:17,Math.max(0,dist-181));
   }else if(m.type==='ram'||m.type==='rush')a.x+=m.dir*(m.boost?23:16);
   else if(['jab','cross','kick','upper','elbow','spin','breaker','flare','cyclone','slam'].includes(m.type)&&!m.count)a.x+=m.dir*5;
  }
  if(q===m.span&&!m.count&&!projectile.has(m.type))resetCombo(a);
  const fast=m.landed&&!m.special&&!m.finish&&a.pending.length&&q>=m.span+1&&a.pending[0].key!==U&&a.combo<5;
  if(q>=m.span+m.recover||fast){a.move=null;a.low=false}
 }
 separate(){
  const [a,b]=this.f;
  for(const f of this.f)f.x=clamp(f.x,105,1175);
  if(a.throwTime||b.throwTime||Math.abs(a.y-b.y)>148)return;
  const gap=140-Math.abs(a.x-b.x);
  if(gap<=0)return;
  const [l,r]=a.x<=b.x?[a,b]:[b,a];
  l.x=clamp(l.x-gap*.5,105,1035);r.x=l.x+140
 }
 impact(a,b,m,height){
  const grab=m.type==='throw',low=lowHit.has(m.type),dir=m.dir;
  m.count++;m.last=m.t;
  const blocked=b.guard&&!grab&&m.type!=='breaker'&&(!low||b.low);
  const x=b.x-dir*56,last=m.count===m.hits,multi=m.hits>1;
  if(blocked){
   const perfect=b.parry>0;
   const damage=perfect?0:Math.min(Math.max(0,b.hp-1),m.boost?(multi?2:6):m.special?(multi?1:2):0);
   b.hp-=damage;b.vx=perfect?0:dir*6;b.flash=3;charge(b,perfect?16:6);
   if(perfect){
    b.parry=0;b.riposte=25;
    // Отражение снаряда не оглушает стрелка на другом конце арены.
    // При прямом контакте сохраняем высоту для падения после удара в воздухе.
    if(!projectile.has(m.type)){
     a.move=null;a.pending.length=0;a.stun=16;a.vx=-dir*2;
     if(a.y)a.vy=Math.min(0,a.vy)
    }
   }else if(m.flight)m.span=m.t-m.wind+1;
   this.stop=perfect?8:3;resetCombo(a);
   this.event('block',b.i,{x,height,perfect,damage});return
  }
  const wasReady=a.rage===100;
  a.combo++;a.best=Math.max(a.best,a.combo);a.timer=48;
  const chain=chainFor(a,m.key);
  a.seq=chain||m.special?'':(a.seq+letter(m.key)).slice(-3);
  const launch=!!chain||m.type==='upper'||grab||last&&(m.boost||['ram','eagle','pedal','cyclone','flare','breaker'].includes(m.type));
  const scale=(b.id===0||b.id===4)?.92:1;
  const damage=Math.min(b.hp,Math.max(1,Math.round((m.power+(chain?6:0))*Math.max(.68,1-(a.combo-1)*.065)*scale)));
  b.hp-=damage;b.flash=7;b.guard=b.low=false;b.walk=0;b.parry=b.riposte=0;
  if(!m.boost)charge(a,(multi?7:18)+(chain?20:0));
  if(!wasReady&&a.rage>=100)this.event('charged',a.i);
  charge(b,Math.ceil(damage*.7));resetCombo(b);m.landed=true;
  const armored=b.move?.type==='ram'&&!b.move.marked&&b.move.t<b.move.wind+b.move.span&&!low&&!grab&&!m.boost;
  if(armored)b.move.marked=true;
  else if(!b.move?.boost||b.move.t>=b.move.wind||grab){
   b.move=null;b.pending.length=0;b.stun=launch?31:m.special?20:m.key===K?16:13;
   b.vx=dir*(launch?13:multi?last?16:1:m.key===K?6:3);
   if(launch){b.vy=grab?19:14;b.y=Math.max(b.y,1)}
   if(grab){b.throwTime=41;b.vx=dir*23}
   if(m.type==='frost'){b.freeze=b.stun=m.boost?66:36;b.vx=0;b.vy=b.y=0}
   if(['sweep','quake','bell','slam'].includes(m.type)&&!m.boost){
    b.fall=26;b.grace=22;b.stun=27;b.y=b.vy=0
   }
   if(last&&(a.combo>=5||multi||chain)){b.grace=24;b.vx=dir*19}
  }
  if(last&&m.flight)m.span=Math.min(m.span,m.t-m.wind+4);
  this.stop=multi&&!last?2:m.boost?8:launch||m.counter?7:4;
  const hit={x,height,dir,kind:m.type,heavy:launch||m.special||m.key===K||m.counter,counter:m.counter,boost:m.boost,damage,multi,last};
  this.event('hit',a.i,hit);
  if(chain)this.event('chain',a.i,{title:chain.title});
  if(!b.hp&&damage)return {...hit,i:a.i}
 }
}

// Бот подбирает дальность, иногда ошибается, не читает ещё не начатую атаку.
export function bot(m,i,level=1,random=Math.random){
 if(m.phase==='finish')return m.time>95?S:0;
 if(m.phase!=='live')return 0;
 const a=m.f[i],b=m.f[1-i],cpu=a.brain,d=Math.abs(a.x-b.x),toward=a.x<b.x?R:L,back=toward===L?R:L;
 if(m.stop)return cpu.keys;
 // Компьютер решает, отвечать ли, уже после точного блока. Его ответ идёт
 // через ту же очередь кнопок, с паузой на реакцию и только на близкой дистанции.
 if(level&&a.riposte===25&&d<282&&random()<(level===2?.8:.42)){
  cpu.plan=random()<.57?'P':'K';
  cpu.left=level===2?5:10;cpu.keys=B
 }
 if(cpu.left-->0)return cpu.keys;
 cpu.left=10+Math.floor(random()*11)-level*3+(level===0?7:0);
 const power=()=>{
  if(a.id===4)return S|(d<300&&random()<.6?D:0);
  if(a.id===5)return S|(random()<.47?D:0);
  if(d<196&&b.guard)return S|back;
  const r=random();
  if(d>390)return r<.48?S|U:a.id===0||a.id===2?D|S:S;
  if(r<.3)return S|toward;
  if(r<.55)return S|D;
  if(r<.66&&d>235)return S|U;
  return S
 };
 let key=0;
 if(a.stun||a.fall){cpu.plan='';cpu.left=4}
 else if(a.held&S){key=d>182?toward:0;cpu.left=3}
 else if((b.move||m.shots.some(s=>s.i!==i))&&random()<.10+.2*level&&d<400){
  const low=lowHit.has(b.move?.type)||m.shots.some(s=>s.i!==i&&lowHit.has(s.m.type));
  key=low&&random()<.24?U:B|(low?D:0)
 }else if(cpu.plan&&d<290){
  if(a.held&(P|K)){key=toward;cpu.left=3}
  else{key=cpu.plan[0]==='P'?P:K;cpu.plan=cpu.plan.slice(1);cpu.left=11}
 }else if(a.rage===100&&d<520&&(!a.move||a.move.landed)&&(level||random()<.35))key=power();
 else if(random()<[.39,.21,.10][level])key=random()<.65?0:back;
 else if(d>255){
  key=toward;
  if(!a.cool&&random()<.19&&d<680)key=power();
  else if(d<485&&random()<.17)key|=U
 }else{
  const p=random();
  if(p<.11)key=B;
  else if(p<.24)key=D|(random()>.55?K:P);
  else if(p<.38&&!a.cool)key=power();
  else if(p<.45+level*.145){
   const list=fighters[a.id].chains,seq=list[Math.floor(random()*list.length)].keys;
   key=seq[0]==='P'?P:K;cpu.plan=seq.slice(1);cpu.left=12
  }else if(p>.91&&a.id<4)key=back|K;
  else key=d>205||random()<.48?K:P
 }
 cpu.keys=key;return key
}
