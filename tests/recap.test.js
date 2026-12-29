import test from 'node:test';
import assert from 'node:assert/strict';
import {Duel,P,K,B,S,D,U} from '../src/combat.js';
import {Recap,capture} from '../src/recap.js';

function game(floor=null){
 const recap=new Recap();
 const m=new Duel(0,3,e=>recap.event(m,e),floor);
 const skip=()=>{m.skip();m.f[0].x=550;m.f[1].x=722};
 skip();
 const run=(n,l=0,r=0)=>{while(n-->0){
  const live=m.phase==='live';m.tick(l,r);
  if(live)recap.append(m)
 }};
 return {m,recap,skip,run}
}
test('Три концовки с правильным счётом, ограниченная память, исходный кадр не зависит от новых поз',()=>{
 const {m,recap,run,skip}=game();
 for(let round=1;round<=3;round++){
  const side=round===2?1:0;
  m.f[1-side].hp=2;run(440);
  assert.ok(recap.buffer.length<=180);
  run(10,side?0:P,side?K:0);
  const clip=recap.clips.at(-1),frame=clip.frames.at(-1);
  assert.equal(recap.clips.length,round);assert.equal(clip.round,round);
  assert.equal(clip.winner,side);
  assert.equal(frame.f[1-side].hp,0);
  assert.ok(frame.f[side].move);assert.equal(frame.blow.i,side);
  assert.equal(frame.events.filter(e=>e.type==='hit').length,1);
  assert.equal(clip.frames.length,180);
  if(round!==3){run(164);skip()}
 }
 assert.equal(m.phase,'finish');run(1,S);run(45);assert.equal(m.phase,'fatal');
 assert.deepEqual(recap.stats.map(s=>s.damage),[4,2]);
 assert.deepEqual(recap.stats.map(s=>s.hits),[2,1]);
 assert.equal(recap.clips[0].frames.at(-1).f[0].move.type,'jab');
 assert.equal(recap.clips[0].frames.at(-1).f[1].hp,0)
});
test('Урон через блок, точная защита и ответ учитываются раздельно',()=>{
 const {m,recap,run}=game();
 run(6,K);run(3,0,B);run(1,0,P);run(60);
 const [a,b]=recap.stats;
 assert.equal(a.damage,0);assert.equal(a.hits,0);
 assert.equal(b.damage,100-m.f[0].hp);assert.equal(b.parries,1);
 assert.equal(b.counters,1);assert.equal(b.guards,1);
 run(48,0,B|D);run(64,S,B|D);
 assert.equal(a.damage,100-m.f[1].hp);
 assert.equal(b.guards,2);assert.equal(b.parries,1)
});
test('Ничья не вытесняет победный повтор, истечение времени не придумывает нокаут',()=>{
 const {m,recap,run,skip}=game();
 m.frames=3;run(3);
 assert.equal(recap.clips.length,0);
 run(168);skip();m.f[0].hp=50;m.frames=4;run(4,U);
 const {frames,winner}=recap.clips[0];
 assert.equal(winner,1);assert.equal(frames.length,4);
 assert.equal(frames.at(-1).blow,undefined)
 assert.ok(frames.at(-1).f[0].y>0);assert.equal(m.f[0].y,0);
 assert.equal(m.choiceAt,0);
});
test('Парный караул сохраняет удары обоих соперников и начинает повтор со сменщика',()=>{
 const {m,run,recap}=game({foe:3,kind:'relay',partner:1,stage:4});
 m.f[1].hp=2;run(8,P);assert.equal(m.phase,'relay');
 run(80);m.f[1].hp=4;m.f[0].x=570;m.f[1].x=748;
 run(15,K);assert.equal(m.phase,'ko');
 assert.equal(recap.stats[0].hits,2);assert.equal(recap.clips.length,1);
 assert.ok(recap.clips[0].frames.every(f=>f.f[1].id===1))
});
test('Волна в повторе движется независимо от оригинала',()=>{
 const {m,run}=game();m.f[1].x=1140;run(23,D|S);
 const frame=capture(m),x=frame.shots[0].x,age=frame.shots[0].m.t;
 run(45);assert.equal(m.shots.length,0);
 assert.equal(frame.shots[0].x,x);assert.equal(frame.shots[0].m.t,age)
});
test('Начало ролика посреди взрыва и любая перемотка находятся не дальше 29 тиков от снимка эффектов',()=>{
 for(const n of [24,29,30,31,176,180,181,206,230,629,640]){
  const r=new Recap(),m=new Duel(0,3,e=>r.event(m,e));m.skip();
  m.f[0].hp=10;m.frames=n;
  while(m.phase==='live'){
   const view=r.checkpoint?{time:m.time}:null;
   m.tick();r.append(m,view)
  }
  const {frames}=r.clips[0];
  assert.equal(frames.length,Math.min(n,180));
  for(const f of frames){
   let p=f;
   while(p.previous){assert.equal(p.previous.time+1,p.time);p=p.previous}
   assert.ok(p.view);assert.ok(f.time-p.view.time<=30)
  }
 }
});
