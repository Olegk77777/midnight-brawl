import test from 'node:test';
import assert from 'node:assert/strict';
import { Duel,cast,P,K,S,B,D,U,L,R,bot } from '../src/combat.js';
function play(i=0){
  const m=new Duel(i,(i+1)%4);
  m.skip();m.f[0].x=550;m.f[1].x=730;return m;
}
function frames(m,n,l=0,r=0){for(let i=0;i<n;i++)m.tick(l,r)}
test('Удар, блок, подсечка, приседание и прыжок',()=>{
 let m=play();frames(m,24,P);assert(m.f[1].hp<100);
 m=play();frames(m,24,P,B);assert.equal(m.f[1].hp,100);
 m=play();frames(m,28,D|K,B);assert(m.f[1].hp<100);
 m=play();frames(m,28,D|K,B|D);assert.equal(m.f[1].hp,100);
 m=play();frames(m,28,D|K,U);assert.equal(m.f[1].hp,100);
 m=play();frames(m,24,P,D);assert.equal(m.f[1].hp,100);
});
for(let id=0;id<4;id++){
 test('Фирменная связка и шкала — '+cast[id].name,()=>{
   let m=play(id),a=m.f[0];
   for(let key of cast[id].chain){frames(m,1,key==='P'?P:K);frames(m,24,R)}
   assert(a.best>=3);assert(a.rage>49);assert(m.eventsLog.includes('chain'));
   frames(m,55);a.rage=100;frames(m,1,S);assert.equal(a.rage,0);
 });
 test('Финальный удар — '+cast[id].name,()=>{
   let m=play(id);m.wins[0]=1;m.f[1].hp=1;frames(m,26,P);
   assert.equal(m.phase,'finish');frames(m,35,0,S);assert.equal(m.phase,'finish');
   frames(m,1,S);assert.equal(m.phase,'fatal');frames(m,m.ending.end-m.time);
   assert.equal(m.phase,'celebrate');frames(m,m.celebration.end);
   assert.equal(m.phase,'done');assert.equal(m.winner,0);assert(m.didFatal);
 });
}
test('По времени возможны ничья и победа, без зависания',()=>{
 let m=play();m.frames=2;frames(m,3);assert.equal(m.winner,-1);
 frames(m,220);m.skip();m.frames=2;m.f[0].hp=40;frames(m,3);assert.equal(m.winner,1);
});
test('Все пары и стороны способны завершить поединок',()=>{
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(i!==j){
   const m=new Duel(i,j);
   for(let t=0;t<20000&&m.phase!=='done';t++){
    m.tick(bot(m,0,1),bot(m,1,1));
    for(let f of m.f){assert(f.hp>=0&&f.hp<=100);assert(f.rage>=0&&f.rage<=100);assert(Number.isFinite(f.x+f.y))}
   }
   assert.equal(m.phase,'done');assert.equal(m.wins[m.winner],2);
 }
});

test('Бот отпускает кнопку силы после прерванной попытки',()=>{
 const m=play(1),cpu=m.f[1];
 cpu.held=S;cpu.rage=100;cpu.brain.keys=S;
 frames(m,1,0,bot(m,1,1,()=>.5));
 assert.equal(cpu.held&S,0);
 for(let t=0;t<28;t++)m.tick(0,bot(m,1,1,()=>.5));
 assert(m.eventsLog.includes('special'));
});
test('Таран выдерживает первый прямой удар, но захват его прерывает',()=>{
 let m=play(0);m.f[1].id=2;frames(m,6,S,P);
 assert(m.f[0].hp<100);assert.equal(m.f[0].move?.type,'ram');
 m=play(0);frames(m,9,S,S);assert(m.f[0].throwTime>0);
});
test('Удар в прыжке, если две кнопки пришли за один кадр',()=>{
 const m=play(3);m.tick(U|K);assert.equal(m.f[0].move?.type,'fly');assert(m.f[0].y>0)
});
test('Приёмы доступны и с правой стороны',()=>{
 for(const id of [0,1,2,3]){
  let m=play((id+3)%4);
  for(let key of cast[id].chain){frames(m,1,0,key==='P'?P:K);frames(m,24,0,L)}
  assert(m.eventsLog.includes('chain'),cast[id].name);
 }
});
test('Никакая комбинация не оглушает бойца навсегда',()=>{
 let seed=42;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 for(let id=0;id<4;id++)for(let level=0;level<3;level++){
  const m=play(id);
  for(let t=0;t<3000&&m.phase==='live';t++)m.tick(0,bot(m,1,level,rnd));
  assert.equal(m.f[0].hp,0);
 }
});


test('Мгновенное касание после нокаута засчитывается, удержание с прошлого удара — нет',()=>{
 const m=play(3);
 m.wins[0]=1;m.f[1].hp=1;frames(m,30,S);
 assert.equal(m.phase,'finish');frames(m,20,S);assert.equal(m.phase,'finish');
 frames(m,1);frames(m,1,S);assert.equal(m.phase,'fatal');
 const n=play(0);n.wins[0]=1;n.f[1].hp=0;n.over();n.tick(S);frames(n,30);
 assert.equal(n.phase,'fatal');
 const j=play(0);j.wins[0]=1;j.f[1].hp=0;j.over();frames(j,300);
 assert.equal(j.phase,'celebrate');frames(j,j.celebration.end);
 assert.equal(j.phase,'done');assert.equal(j.didFatal,false)
});
test('Компьютер может выполнить фаталити после последней атаки силой',()=>{
 const m=play(0);m.wins[1]=1;m.f[0].hp=0;m.f[1].held=S;m.over();
 for(let i=0;i<120;i++)m.tick(0,bot(m,1,1));
 assert.equal(m.phase,'fatal');
});
