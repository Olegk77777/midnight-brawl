// Симуляция на 60 тиков в секунду. Отрисовка и звук не меняют правила боя.
export const L=1,R=2,U=4,D=8,P=16,K=32,B=64,S=128;
export const cast=[
 {name:'Димон',home:'Брюссель',stage:'Гран-Плас',nick:'Пресс',color:'#ff722c',fx:'crush',h:315,w:1.14,speed:4.6,power:1.19,reach:-9,
  chain:'PPK',combo:'Кувалда',skill:'Стальной таран',hint:'Держит первый удар и сбивает плечом',fatal:'Под пресс',line:'Принимай посылку!',out:'Ещё кто-нибудь?'},
 {name:'Влад',home:'Алтай',stage:'Лунный перевал',nick:'Иней',color:'#60e2ff',fx:'ice',h:355,w:.95,speed:5.5,power:.98,reach:15,
  chain:'KPK',combo:'Лавина',skill:'Ледяной захват',hint:'Вблизи бросает, вдали морозит',fatal:'Вечная мерзлота',line:'Сделай вдох. Последний.',out:'Снег заметёт.'},
 {name:'Мирик',home:'Польша',stage:'Стальной цех',nick:'Разряд',color:'#ffd348',fx:'zap',h:350,w:.95,speed:6.75,power:.88,reach:9,
  chain:'PKP',combo:'Перегрузка',skill:'Короткое замыкание',hint:'Наносит три удара за один рывок',fatal:'Высокое напряжение',line:'Моргнёшь — пропустишь.',out:'С тебя шампанское.'},
 {name:'Олег',home:'Харьков',stage:'Крыша у Госпрома',nick:'Отбой',color:'#ff394f',fx:'blast',h:337,w:1.055,speed:5.2,power:1.05,reach:0,
  chain:'KKP',combo:'Нокаут',skill:'Ударная волна',hint:'Пускает по земле огненный вал',fatal:'Двенадцатый удар',line:'Ну что, мужики? Соскучились?',out:'Пересмотри в замедленной.'}
];
export const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x));
function body(id,i,best=0,rage=0){
 return {id,i,x:i?926:354,y:0,vx:0,vy:0,face:i?-1:1,hp:100,lag:100,rage,combo:0,seq:'',timer:0,best,move:null,
  air:false,guard:false,low:false,walk:0,stun:0,flash:0,freeze:0,cool:0,fall:0,held:0,queue:0,buffer:0,grace:0,throwTime:0,
  brain:{left:0,keys:0,plan:'',next:0}};
}
const fresh=(a,b)=>[body(a,0),body(b,1)];
const charge=(f,n)=>f.rage=Math.min(100,f.rage+n);
const resetCombo=f=>{f.combo=0;f.seq='';f.timer=0};
function move(f,key,enemy) {
 const c=cast[f.id],air=f.y>0,low=f.low,dist=Math.abs(f.x-enemy.x);
 let type,wind,span,recover,reach,power,pose,damageY,boost=false;
 // Подготовка, активное окно, восстановление, дистанция, урон, поза и высота контакта
 if(key===S&&!air){
  boost=f.rage>=100;
  if(f.cool>0&&!boost)return;
  if(boost) f.rage=0;
  f.cool=boost?105:130;
  const special=[
   ['ram',11,16,22,204,16,7,165],
   dist<232&&!enemy.y?['throw',7,5,24,235,17,6,176]:['frost',14,5,24,0,13,6,145],
   ['rush',8,22,21,202,6,7,180],
   ['fire',15,6,23,0,16,7,85]
  ][f.id];
  [type,wind,span,recover,reach,power,pose,damageY]=special;
  if(boost){power*=f.id===2?1.61:1.82;wind=Math.max(5,wind-4)}
 }else if(low&&!air){
  [type,wind,span,recover,reach,power,pose,damageY]=key===P?['upper',8,7,18,182,13,9,185]:['sweep',9,6,19,277,10,12,44];
 }else if(air){
  [type,wind,span,recover,reach,power,pose,damageY]=key===P?['dive',4,11,10,202,8,7,120]:['fly',6,13,11,256,11,11,105];
 }else if(key===P){
  [type,wind,span,recover,reach,power,pose,damageY]=f.seq.endsWith('P')||f.seq==='KK'?['cross',7,5,11,237,8,7,210]:['jab',5,4,9,201,6,6,224];
 }else{
  [type,wind,span,recover,reach,power,pose,damageY]=['kick',9,6,14,282,10,11,220];
 }
 let speed=[0,0,-2,0][f.id];
 return {type,key,wind:wind+speed,span,recover:recover+speed,reach:reach+c.reach,power:Math.round(power*c.power*.83),pose,damageY,boost,
  t:0,count:0,landed:false,marked:false,dir:f.face,special:key===S,air};
}
export class Duel{
 constructor(a,b,emit=()=>{}){
  this.f=fresh(a,b);this.phase='intro';this.time=0;this.round=1;this.frames=3600;this.wins=[0,0];this.winner=-1;
  this.stop=0;this.shots=[];this.didFatal=false;this.confirmed=false;this.emit=emit;this.eventsLog=[];this.clock=0;this.tied=false;
 }
 event(type,i=0,extra={}){this.eventsLog.push(type);this.emit({type,i,...extra})}
 set(phase){this.phase=phase;this.time=0;this.event(phase,this.winner)}
 skip(){if(this.phase==='intro'||this.phase==='round'){this.set('live');this.f.forEach(a=>{a.buffer=0;a.held=0})}}
 next(){
  this.round=1+this.wins[0]+this.wins[1];this.frames=3600;this.winner=-1;
  this.f=this.f.map((a,i)=>body(a.id,i,a.best,Math.round(a.rage*.5)));this.tied=false;this.set('round')
 }
 over(){
  this.winner=this.f[0].hp===this.f[1].hp?-1: +(this.f[1].hp>this.f[0].hp);
  this.tied=this.winner===-1;
  this.shots=[];this.stop=0;
  this.f.forEach(a=>Object.assign(a,{move:null,walk:0,guard:false,low:false,stun:0,freeze:0,fall:0,flash:0,throwTime:0,y:0,vy:0,vx:0}));
  if(!this.tied&&++this.wins[this.winner]===2&&this.f[1-this.winner].hp===0){
   this.set('finish');
  }else this.set('ko');
 }
 tick(left=0,right=0){
  if(this.phase==='done')return;
  this.time++;this.clock++;
  const keys=[left,right];
  // Нажатия во время остановки кадра сохраняем для продолжения связки.
  for(const f of this.f){
   const now=keys[f.i],press=now&~f.held;
   f.held=now;
   if(this.phase==='finish'&&f.i===this.winner&&(press&S))this.confirmed=true;
   if(this.phase==='live'&&(press&(P|K|S|U))){
    f.queue=press&S?S:press&P?P:press&K?K:U;f.buffer=12;f.jump=!!(press&U)&&!(press&S);
   }
  }
  switch(this.phase){
   case 'intro':
    if([1,160].includes(this.time))this.event('enter',+(this.time>1));
    if(this.time>=316)this.set('round');
    return;
   case 'round':if(this.time>=92)this.skip();return;
   case 'finish':
    if(this.time>=21&&this.confirmed){
     this.didFatal=true;this.finishDelay=Math.max(0,83-this.time)/60;this.set('fatal');
    }else if(this.time>=255)this.set('ko');
    return;
   case 'fatal':
    if(this.time===86)this.event('slam',this.winner);
    if(this.time===170)this.event('out',this.winner);
    if(this.time>=248)this.set('done');
    return;
   case 'ko':
    if(this.time===44&&!this.tied)this.event('victory',this.winner);
    if(this.time>=160){if(this.wins.includes(2))this.set('done');else this.next()}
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
   if(m.type==='fire'||m.type==='frost'){
    if(m.t===m.wind)this.shots.push({x:a.x+110*m.dir,y:m.damageY,i:a.i,dx:m.dir*(m.boost?21:15),m});
    continue;
   }
   const dx=(b.x-a.x)*m.dir;
   if(dx < -20||dx>m.reach||b.grace||b.throwTime)continue;
   if(m.type==='rush'){
    if(m.count>=3||m.t<(m.last??-30)+7)continue;
   }else if(m.count)continue;
   const point=a.y+m.damageY;
   if(m.type==='throw'&&b.y>0)continue;
   if(point<b.y-18||point>b.y+(b.low&&!b.stun?196:cast[b.id].h))continue;
   contacts.push([a,b,m,point]);
  }
  this.shots=this.shots.filter(s=>{
   const a=this.f[s.i],b=this.f[1-s.i];s.x+=s.dx;
   if(!b.grace&&!b.throwTime&&Math.abs(s.x-b.x)<67&&s.y+30>b.y){contacts.push([a,b,s.m,s.y]);return false}
   return s.x>-50&&s.x<1330;
  });
  // Одновременный обмен ударами возможен с обеих сторон.
  for(const args of contacts)this.impact(...args);
  if(this.f.some(f=>f.hp<=0)||this.frames<=0)this.over();
  else if(this.time===560&&this.f.every(a=>a.hp===100))this.event('taunt');
 }
 advance(a,b){
  for(const k of ['flash','grace','cool','freeze','throwTime','fall'])if(a[k])a[k]--;
  if(!a.flash)a.lag=Math.max(a.hp,a.lag-.58);
  if(a.timer&&!--a.timer)resetCombo(a);
  a.x+=a.vx;a.vx*=.81;
  if(a.vy||a.y){
   a.y+=a.vy;a.vy-=.96;
   if(a.y<=0){a.vy=a.y=0;a.air=false;this.event('land',a.i);if(a.move?.air)a.move=null}
  }
  if(a.buffer>0)a.buffer--;
  a.walk=0;
  if(a.stun){a.stun--;return}
  if(a.fall||a.throwTime)return;
  if(!a.move){
   a.face=a.x<b.x?1:-1;
   a.guard=!a.y&&!!(a.held&B);a.low=!a.y&&!!(a.held&D);
   const dir=+(!!(a.held&R))-+(!!(a.held&L));
   if(a.buffer&&!a.guard&&a.jump&&!a.y){
    a.vy=19.9;a.y=1;if(a.queue===U)a.buffer=0;a.low=false;a.jump=false;this.event('jump',a.i)
   }
   if(a.buffer&&!a.guard&&a.queue!==U){
    let next=move(a,a.queue,b);
    a.buffer=0;
    if(next){
     a.move=next;a.low=next.type==='sweep';
     if(next.special)this.event('special',a.i,{boost:next.boost,kind:next.type});
    }
   }
   if(!a.move&&!a.guard&&!a.low){
    a.walk=dir;a.x+=dir*cast[a.id].speed*(a.y?1.26:dir===a.face?1:.78);
   }
  }
  const m=a.move;
  if(!m)return;
  m.t++;
  if(m.type==='cross'&&a.seq==='KK'&&m.t<=m.wind&&Math.abs(a.x-b.x)>175)a.x+=a.face*8;
  if(m.t===m.wind-2)this.event('swing',a.i);
  if(m.air)a.x+=a.face*4;
  if(m.t>=m.wind&&m.t<m.wind+m.span){
   if(m.type==='ram'||m.type==='rush')a.x+=m.dir*(m.boost?23:16);
   else if(['jab','cross','kick','upper'].includes(m.type)&&!m.count)a.x+=m.dir*5;
  }
  const fast=m.landed&&!m.special&&a.buffer>0&&m.t>=m.wind+m.span+2&&a.queue!==U&&a.combo<5;
  if(m.t>=m.wind+m.span+m.recover||fast){a.move=null;a.low=false}
 }
 separate(){
  const [a,b]=this.f;
  for(const f of this.f)f.x=clamp(f.x,105,1175);
  if(a.throwTime||b.throwTime||Math.abs(a.y-b.y)>148)return;
  const gap=140-Math.abs(a.x-b.x);
  if(gap<=0)return;
  const [l,r]=a.x<=b.x?[a,b]:[b,a];
  l.x=clamp(l.x-gap*.5,105,1035);r.x=l.x+140;
 }
 impact(a,b,m,height){
  const grab=m.type==='throw',low=['sweep','fire'].includes(m.type),dir=m.dir;
  m.count++;m.last=m.t;
  const blocked=b.guard&&!grab&&(!low||b.low);
  const x=b.x-dir*56;
  if(blocked){
   b.vx=dir*6;b.flash=3;
   b.hp=Math.max(1,b.hp-(m.boost?6:m.special?2:0));charge(b,6);
   this.event('block',b.i,{x,height});this.stop=3;resetCombo(a);return;
  }
  const wasReady=a.rage===100;
  a.combo++;a.best=Math.max(a.best,a.combo);a.timer=48;
  a.seq=(a.seq+(m.key===P?'P':m.key===K?'K':'!')).slice(-3);
  const chain=a.seq===cast[a.id].chain;
  const launch=chain||m.type==='upper'||grab||m.boost&&m.type!=='rush'||m.type==='ram';
  let damage=Math.round((m.power+(chain?6:0))*Math.max(.68,1-(a.combo-1)*.065)*(b.id===0?.92:1));
  b.hp=Math.max(0,b.hp-damage);b.flash=7;b.guard=b.low=false;b.walk=0;
  if(!m.boost)charge(a,(m.type==='rush'?8:18)+(chain?20:0));
  if(!wasReady&&a.rage>=100)this.event('charged',a.i);
  charge(b,Math.ceil(damage*.7));resetCombo(b);m.landed=true;
  const finalRush=m.type==='rush'&&m.count===3;
  const armored=b.move?.type==='ram'&&!b.move.marked&&b.move.t<b.move.wind+b.move.span&&!low&&!grab&&!m.boost;
  if(armored)b.move.marked=true;
  else if(!b.move?.boost||b.move.t>=b.move.wind||grab){
   b.move=null;b.buffer=0;b.stun=launch?31:m.special?20:m.key===K?16:13;
   b.vx=dir*(launch?13:finalRush?18:m.type==='rush'?1:m.key===K?6:3);
   if(launch){b.vy=grab?19:14;b.y=Math.max(b.y,1)}
   if(grab){b.throwTime=41;b.vx=dir*23}
   if(m.type==='frost'){b.freeze=b.stun=m.boost?66:36;b.vx=0;b.vy=b.y=0}
   if(m.type==='sweep'){b.fall=26;b.grace=22;b.stun=27}
   if(a.combo>=5&&m.type!=='rush'||finalRush){b.grace=24;b.vx=dir*19}
  }
  this.stop=m.boost?8:launch?7:m.type==='rush'?2:4;
  this.event('hit',a.i,{x,height,dir,kind:m.type,heavy:launch||m.special||m.key===K,boost:m.boost,damage});
  if(chain)this.event('chain',a.i);
 }
}

// Соперник принимает решение с задержкой, серия зависит от его бойца.
export function bot(m,i,level=1,random=Math.random){
 if(m.phase==='finish')return m.time>95?S:0;
 if(m.phase!=='live')return 0;
 const a=m.f[i],b=m.f[1-i],cpu=a.brain,d=Math.abs(a.x-b.x),toward=a.x<b.x?R:L,back=toward===L?R:L;
 if(m.stop)return cpu.keys;
 if(cpu.left-->0)return cpu.keys;
 cpu.left=10+Math.floor(random()*11)-level*3+(level===0?7:0);
 let key=0;
 if(a.stun){cpu.plan='';cpu.left=4}
 else if(a.held&S){key=d>182?toward:0;cpu.left=3}
 else if((b.move||m.shots.some(s=>s.i!==i))&&random()<.10+.22*level&&d<400){key=B|(['sweep','fire'].includes(b.move?.type)||m.shots.some(s=>s.i!==i&&s.m.type==='fire')?D:0)}
 else if(cpu.plan&&d<280){
  if(a.held&(P|K)){key=toward;cpu.left=3}
  else{key=cpu.plan[0]==='P'?P:K;cpu.plan=cpu.plan.slice(1);cpu.left=13}
 }else if(a.rage===100&&d<430&&(!a.move||a.move.landed)&&(level||random()<.35))key=S;
 else if(random() < [.38,.2,.08][level]){key=random()<.65?0:back}
 else if(d>255){
  key=toward;
  if(!a.cool&&random()<.22&&d<(a.id===0?440:650))key=S;
  else if(d<490&&random()<.20)key|=U
 }else{
  const p=random();
  if(p<.11)key=B;
  else if(p<.24)key=D|(random()>.55?K:P);
  else if(p<.38&&!a.cool)key=S;
  else if(p<.45+level*.15){const seq=cast[a.id].chain;key=seq[0]==='P'?P:K;cpu.plan=seq.slice(1);cpu.left=14}
  else key=d>205||random()<.48?K:P;
 }
 cpu.keys=key;return key;
}
