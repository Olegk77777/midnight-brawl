import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Duel,cast,K,P,D,B,U,S,L,R,bot} from '../src/combat.js';

function duel(id=0,foe=3,range=173){
 const events=[];
 const m=new Duel(id,foe,e=>events.push(e));m.skip();
 m.f[0].x=640-range/2;m.f[1].x=640+range/2;
 const play=(n,a=0,b=0)=>{for(let i=0;i<n;i++)m.tick(a,b)};
 return {m,events,play,a:m.f[0],b:m.f[1]}
}
test('Точный блок длится шесть активных кадров. Удержание и частые нажатия его не продлевают',()=>{
 for(const frame of [1,3,4,7,9]){
  const {a,b,events,play}=duel();
  for(let i=1;i<=9;i++)play(1,K,i>=frame?B:0);
  const precise=frame>=4;
  assert.equal(events.find(e=>e.type==='block').perfect,precise,'блок на кадре '+frame);
  assert.equal(b.hp,100);
  assert.equal(!!b.riposte,precise);assert.equal(!!a.stun,precise);
  assert.equal(b.rage,precise?16:6)
 }
 const {play,events}=duel();
 for(let i=0;i<12;i++)play(1,K,i%2===0?B:0);
 assert.equal(events.find(e=>e.type==='block').perfect,false)
});
test('Ответ рукой или ногой проходит с обеих сторон, в стоп-кадре, даже если блок ещё зажат',()=>{
 for(const side of [0,1])for(const button of [P,K]){
  const {m,events}=duel();
  const step=(def,attack=0)=>side?m.tick(attack,def):m.tick(def,attack);
  for(let i=0;i<9;i++)step(i>=5?B:0,K);
  assert.ok(m.stop>0);assert.ok(m.f[side].riposte);
  step(B|button);for(let i=0;i<40;i++)step(B);
  assert.equal(m.f[side].hp,100);
  const hits=events.filter(e=>e.type==='hit');
  assert.equal(hits.length,1);assert.equal(hits[0].i,side);assert.ok(hits[0].counter);
  assert.equal(m.f[side].riposte,0);assert.equal(m.f[side].move,null)
 }
});
test('Точный блок не работает против захвата, пробоя и низкой атаки поверх высокого блока',()=>{
 for(const [id,key] of [[1,S],[0,L|S],[3,K|D]]){
  const {events,b,play}=duel(id,2);
  play(6,key);play(26,0,B);assert.ok(b.hp<100);
  assert.equal(events.some(e=>e.perfect),false)
 }
 const {play,events,b}=duel();play(6,K|D);play(20,0,D|B);
 assert.ok(events.some(e=>e.perfect));assert.equal(b.hp,100)
});
test('Отражение волны не оглушает дальнего стрелка, не наносит урон сквозь блок и не притягивает к нему',()=>{
 const {a,b,events,play}=duel(3,1,600);
 play(39,S);play(7,0,D|B);
 assert.ok(events.some(e=>e.perfect));assert.equal(a.stun,0);assert.equal(b.hp,100);
 play(1,0,P);play(32);assert.equal(a.hp,100);
 assert.ok(b.x-a.x>520)
});
test('Сбитая серия в воздухе заканчивается приземлением, окно ответа истекает',()=>{
 const {a,b,events,play}=duel(3,2,258);
 play(6,R|S);play(70,0,B);assert.equal(a.y,0);assert.equal(b.riposte,0);
 assert.ok(events.some(e=>e.perfect));assert.ok(events.some(e=>e.type==='land'));
 play(1,0,K);play(30);
 assert.equal(events.some(e=>e.counter),false)
});
test('На последнем попадании сохраняется контакт до сброса позы, урон ограничен остатком здоровья',()=>{
 for(let i=0;i<cast.length;i++){
  const {m,events,b,play}=duel(i,(i+1)%4);
  b.hp=1;play(15,U|K);
  assert.equal(m.phase,'ko');assert.equal(m.contact.f[0].move.type,'fly');
  assert.ok(m.contact.f[0].y>0);assert.equal(m.f[0].y,0);
  assert.equal(events.find(e=>e.type==='hit').damage,1);
  play(160);assert.equal(m.contact,null)
 }
});
test('Опытный соперник умеет контратаковать после отбоя, но ему тоже нужно время на реакцию',()=>{
 for(const level of [0,1,2]){
  const {m,events,play,b}=duel();
  play(6,K);play(3,K,B);
  assert.equal(b.riposte,25);
  b.brain.left=34;b.brain.keys=B;
  for(let i=0;i<34;i++){
   const reply=bot(m,1,level,()=>.23);
   if(i<=11)assert.equal(reply,B);
   m.tick(0,reply)
  }
  assert.equal(events.some(e=>e.counter),level>0)
 }
});
test('Крупный план не отнимает время у карточек добивания. Раннее нажатие тоже не пропадает',()=>{
 for(const early of [true,false]){
  const {m,b,play}=duel();
  b.hp=2;m.wins[0]=1;play(5,P);
  assert.equal(m.phase,'finish');assert.ok(m.choiceAt>0);
  if(early){
   play(1,S);play(m.choiceAt);
   assert.equal(m.phase,'fatal')
  }else{
   play(m.choiceAt+254);assert.equal(m.phase,'finish');
   play(1);assert.equal(m.phase,'ko')
  }
 }
});
